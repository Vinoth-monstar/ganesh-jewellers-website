import { createServerFn } from '@tanstack/react-start'
import { getDb } from '@/lib/db'
import { marketRateCache, shopRates } from '@/db/schema'
import { and, eq, lt } from 'drizzle-orm'
import { requireAdmin } from '@/lib/admin.server'
import { ratesInput } from '@/lib/inputs'
import { validateInput } from '@/lib/monstarx/validation'
import { z } from 'zod'

const CACHE_MS = 20 * 60 * 1000
const TROY_OUNCE_GRAMS = 31.1034768

type RateValues = { gold22: number; gold24: number; silver: number; updatedAt: string }
function validRates(value: { gold22: number | null; gold24: number | null; silver: number | null; updatedAt: string | null } | undefined): value is RateValues {
  return !!value && typeof value.gold22 === 'number' && typeof value.gold24 === 'number' && typeof value.silver === 'number' && [value.gold22, value.gold24, value.silver].every(n => Number.isSafeInteger(n) && n > 0) && value.gold24 >= value.gold22 && typeof value.updatedAt === 'string' && Number.isFinite(Date.parse(value.updatedAt))
}

// GoldAPI's price is a troy-ounce spot price; the 22K figure is the 22/24 purity equivalent, not a shop quote.
function parseQuote(raw: unknown, metal: 'XAU' | 'XAG'): { gram: number; timestamp: number } {
  if (!raw || typeof raw !== 'object') throw new Error('Invalid quote')
  const quote = raw as Record<string, unknown>
  if (quote.metal !== metal || quote.currency !== 'INR') throw new Error('Unexpected quote currency or metal')
  const perUnit = quote.price_per_unit && typeof quote.price_per_unit === 'object' ? quote.price_per_unit as Record<string, unknown> : null
  const gram = typeof perUnit?.gram === 'number' ? perUnit.gram : quote.unit === 'troy_ounce' && typeof quote.price === 'number' ? quote.price / TROY_OUNCE_GRAMS : NaN
  const timestamp = typeof quote.timestamp === 'number' ? quote.timestamp * 1000 : NaN
  if (!Number.isFinite(gram) || gram <= 0 || !Number.isFinite(timestamp) || timestamp <= 0 || timestamp > Date.now() + 5 * 60 * 1000) throw new Error('Invalid quote values')
  return { gram, timestamp }
}

export const getManualRates = createServerFn({ method: 'GET' }).handler(async () => {
  await requireAdmin()
  const db = await getDb()
  const rates = await db.select().from(shopRates).where(eq(shopRates.id, 'current')).get()
  return { saved: validRates(rates) ? { gold22: rates.gold22, gold24: rates.gold24, silver: rates.silver, updatedAt: rates.updatedAt } : null, configured: Boolean(process.env.GOLDAPI_API_KEY?.trim()) }
})

export const getRates = createServerFn({ method: 'GET' }).handler(async () => {
  try {
    const db = await getDb()
    const manual = await db.select().from(shopRates).where(eq(shopRates.id, 'current')).get()
    if (validRates(manual)) return { gold22: manual.gold22, gold24: manual.gold24, silver: manual.silver, updatedAt: manual.updatedAt, source: 'shop' as const, stale: false }

    await db.insert(marketRateCache).values({ id: 'current', fetchedAt: 0, attemptAt: 0 }).onConflictDoNothing()
    let cached = await db.select().from(marketRateCache).where(eq(marketRateCache.id, 'current')).get()
    const now = Date.now()
    const key = process.env.GOLDAPI_API_KEY
    // Claim refresh in the database so simultaneous visitors do not each use the provider quota.
    if (key && (!cached || now - cached.attemptAt >= CACHE_MS)) {
      const claim = await db.update(marketRateCache).set({ attemptAt: now }).where(and(eq(marketRateCache.id, 'current'), lt(marketRateCache.attemptAt, now - CACHE_MS))).returning({ id: marketRateCache.id })
      if (claim.length) {
        try {
          const fetchQuote = async (metal: 'XAU' | 'XAG') => {
            const response = await fetch(`https://www.goldapi.io/api/price/${metal}/INR`, { headers: { 'x-access-token': key }, signal: AbortSignal.timeout(6000) })
            if (!response.ok) throw new Error('Market quote unavailable')
            return parseQuote(await response.json(), metal)
          }
          const [gold, silver] = await Promise.all([fetchQuote('XAU'), fetchQuote('XAG')])
          const values = { gold24: Math.round(gold.gram * 100), gold22: Math.round(gold.gram * 22 / 24 * 100), silver: Math.round(silver.gram * 100), updatedAt: new Date(Math.min(gold.timestamp, silver.timestamp)).toISOString(), fetchedAt: Date.now() }
          if (!validRates(values)) throw new Error('Invalid calculated market rates')
          await db.update(marketRateCache).set(values).where(eq(marketRateCache.id, 'current'))
          cached = await db.select().from(marketRateCache).where(eq(marketRateCache.id, 'current')).get()
        } catch {
          // Keep the last valid cached quote; do not log provider responses or credentials.
          console.warn('GoldAPI market rates are temporarily unavailable')
        }
      }
    }
    // A shop rate entered while a quote was loading always takes precedence.
    const latestManual = await db.select().from(shopRates).where(eq(shopRates.id, 'current')).get()
    if (validRates(latestManual)) return { gold22: latestManual.gold22, gold24: latestManual.gold24, silver: latestManual.silver, updatedAt: latestManual.updatedAt, source: 'shop' as const, stale: false }
    if (validRates(cached)) return { gold22: cached.gold22, gold24: cached.gold24, silver: cached.silver, updatedAt: cached.updatedAt, source: 'market' as const, stale: Date.now() - cached.fetchedAt >= CACHE_MS }
    return null
  } catch {
    console.error('Rates are temporarily unavailable')
    return null
  }
})

export const saveRates = createServerFn({ method: 'POST' })
  .validator((input: unknown) => input)
  .handler(async ({ data }) => {
    const admin = await requireAdmin()
    const checked = validateInput(ratesInput, data)
    if (!checked.ok) return { error: checked.error }
    const { gold22, gold24, silver } = checked.data
    const values = { id: 'current', gold22: Math.round(Number(gold22) * 100), gold24: Math.round(Number(gold24) * 100), silver: Math.round(Number(silver) * 100), updatedAt: new Date().toISOString(), updatedBy: admin.id }
    try {
      const db = await getDb()
      await db.insert(shopRates).values(values).onConflictDoUpdate({ target: shopRates.id, set: values })
      return { saved: true, updatedAt: values.updatedAt }
    } catch {
      console.error('Rate save could not be confirmed')
      return { error: 'We could not confirm the saved rate. Check the saved rates below before submitting again.' }
    }
  })

export const clearManualRates = createServerFn({ method: 'POST' })
  .validator((input: unknown) => input)
  .handler(async ({ data }) => {
    await requireAdmin()
    const checked = validateInput(z.object({ updatedAt: z.string().min(1) }), data)
    if (!checked.ok) return { error: checked.error }
    try {
      const db = await getDb()
      const removed = await db.delete(shopRates).where(and(eq(shopRates.id, 'current'), eq(shopRates.updatedAt, checked.data.updatedAt))).returning({ id: shopRates.id })
      if (!removed.length) return { error: 'The saved shop rates have changed. Check the saved rates before trying again.' }
      return { cleared: true }
    } catch {
      console.error('Rate change could not be confirmed')
      return { error: 'We could not confirm the change. Check the saved rates before trying again.' }
    }
  })

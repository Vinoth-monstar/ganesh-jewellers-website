import { marketRateCache, shopRates } from '@/db/schema'
import type { AppDb } from './db'
import { and, eq, isNull, lte } from 'drizzle-orm'
import { siteFeatures } from '@/content/features'
import {
  isIndiaRateUpdateWindowOpen,
  RATE_RETRY_MS,
  rateIsStale,
  shopDay,
  validRates,
  type PublicRates,
} from './rate-policy'

const TROY_OUNCE_GRAMS = 31.1034768
export function parseMarketQuote(
  raw: unknown,
  metal: 'XAU' | 'XAG',
  now: number,
) {
  if (!raw || typeof raw !== 'object') throw new Error('Invalid quote')
  const quote = raw as Record<string, unknown>
  if (quote.metal !== metal || quote.currency !== 'INR')
    throw new Error('Unexpected quote currency or metal')
  const perUnit = quote.price_per_unit as Record<string, unknown> | undefined
  const melt = quote.melt_price_per_gram as Record<string, unknown> | undefined
  const gram =
    typeof perUnit?.gram === 'number'
      ? perUnit.gram
      : quote.unit === 'troy_ounce' && typeof quote.price === 'number'
        ? quote.price / TROY_OUNCE_GRAMS
        : NaN
  const timestamp =
    typeof quote.timestamp === 'number' ? quote.timestamp * 1000 : NaN
  if (
    !Number.isFinite(gram) ||
    gram <= 0 ||
    !Number.isFinite(timestamp) ||
    timestamp <= 0 ||
    timestamp > now + 60_000
  )
    throw new Error('Invalid quote values')
  const gold22 =
    metal === 'XAU' && typeof melt?.['22k'] === 'number'
      ? Number(melt['22k'])
      : (gram * 22) / 24
  if (
    !Number.isFinite(gold22) ||
    gold22 <= 0 ||
    (metal === 'XAU' && gold22 > gram)
  )
    throw new Error('Invalid purity price')
  const previousGram =
    quote.unit === 'troy_ounce' &&
    typeof quote.prev_close_price === 'number' &&
    quote.prev_close_price > 0
      ? quote.prev_close_price / TROY_OUNCE_GRAMS
      : null
  return { gram, gold22, timestamp, previousGram }
}

export async function refreshMarketRates(
  db: AppDb,
  key: string | undefined,
  now = Date.now(),
) {
  if (
    !siteFeatures.showRates ||
    !key?.trim() ||
    !isIndiaRateUpdateWindowOpen(now)
  )
    return false
  // Manual shop rates win, and pausing unused feed calls preserves the provider quota.
  const manual = await db
    .select()
    .from(shopRates)
    .where(eq(shopRates.id, 'current'))
    .get()
  if (validRates(manual)) return false
  await db
    .insert(marketRateCache)
    .values({ id: 'current', fetchedAt: 0, attemptAt: 0 })
    .onConflictDoNothing()
  const saved = await db
    .select()
    .from(marketRateCache)
    .where(eq(marketRateCache.id, 'current'))
    .get()
  // Quote age, not last fetch time, decides whether a provider request is needed.
  if (validRates(saved) && !rateIsStale(saved, now)) return false
  const claim = await db
    .update(marketRateCache)
    .set({ attemptAt: now })
    .where(
      and(
        eq(marketRateCache.id, 'current'),
        lte(marketRateCache.attemptAt, now - RATE_RETRY_MS),
        // Recheck the observed version atomically in case another visitor just refreshed it.
        saved?.updatedAt == null
          ? isNull(marketRateCache.updatedAt)
          : eq(marketRateCache.updatedAt, saved.updatedAt),
      ),
    )
    .returning({ id: marketRateCache.id })
  if (!claim.length) return false
  try {
    const fetchQuote = async (metal: 'XAU' | 'XAG') => {
      const response = await fetch(
        `https://www.goldapi.io/api/price/${metal}/INR`,
        {
          headers: { 'x-access-token': key.trim() },
          signal: AbortSignal.timeout(6000),
        },
      )
      if (!response.ok) throw new Error('Market quote unavailable')
      return parseMarketQuote(await response.json(), metal, now)
    }
    const [gold, silver] = await Promise.all([
      fetchQuote('XAU'),
      fetchQuote('XAG'),
    ])
    const updatedAt = new Date(
      Math.min(gold.timestamp, silver.timestamp),
    ).toISOString()
    const values = {
      gold24: Math.round(gold.gram * 100),
      gold22: Math.round(gold.gold22 * 100),
      silver: Math.round(silver.gram * 100),
      updatedAt,
      fetchedAt: now,
      change22:
        gold.previousGram === null
          ? null
          : Math.round((gold.gold22 - (gold.previousGram * 22) / 24) * 100),
    }
    if (!validRates(values)) throw new Error('Invalid calculated rates')
    const cached = await db
      .select()
      .from(marketRateCache)
      .where(eq(marketRateCache.id, 'current'))
      .get()
    // An old provider response must never overwrite a more recent good quote.
    if (
      validRates(cached) &&
      Date.parse(cached.updatedAt) > Date.parse(updatedAt)
    )
      return false
    await db
      .update(marketRateCache)
      .set(values)
      .where(eq(marketRateCache.id, 'current'))
    return true
  } catch {
    // Preserve the last good quote and its real timestamp. No provider response or key is logged.
    console.warn('GoldAPI market rates are temporarily unavailable')
    return false
  }
}
export async function readRates(
  db: AppDb,
  key: string | undefined,
  now = Date.now(),
): Promise<PublicRates | null> {
  if (!siteFeatures.showRates) return null
  await refreshMarketRates(db, key, now)
  const manual = await db
    .select()
    .from(shopRates)
    .where(eq(shopRates.id, 'current'))
    .get()
  if (validRates(manual))
    return {
      gold22: manual.gold22,
      gold24: manual.gold24,
      silver: manual.silver,
      updatedAt: manual.updatedAt,
      source: 'shop',
      stale: shopDay(Date.parse(manual.updatedAt)) !== shopDay(now),
      updateWindowOpen: isIndiaRateUpdateWindowOpen(now),
      change22: null,
    }
  const cached = await db
    .select()
    .from(marketRateCache)
    .where(eq(marketRateCache.id, 'current'))
    .get()
  if (!validRates(cached)) return null
  return {
    gold22: cached.gold22,
    gold24: cached.gold24,
    silver: cached.silver,
    updatedAt: cached.updatedAt,
    source: 'market',
    stale: rateIsStale(cached, now),
    updateWindowOpen: isIndiaRateUpdateWindowOpen(now),
    change22: cached.change22 ?? null,
  }
}

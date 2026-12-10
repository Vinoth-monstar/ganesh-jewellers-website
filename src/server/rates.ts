import { createServerFn } from '@tanstack/react-start'
import { getDb } from '@/lib/db'
import { shopRates } from '@/db/schema'
import { and, eq } from 'drizzle-orm'
import { requireAdmin } from '@/lib/admin.server'
import { ratesInput } from '@/lib/inputs'
import { validateInput } from '@/lib/monstarx/validation'
import { z } from 'zod'

import { hasIndiaRateCalendar, validRates } from '@/lib/rate-policy'
import { MARKET_CALENDAR_VALID_THROUGH } from '@/content/market-calendar'
import { readRates } from '@/lib/market-rates.server'
import { siteFeatures } from '@/content/features'

export const getManualRates = createServerFn({ method: 'GET' }).handler(
  async () => {
    await requireAdmin()
    const db = await getDb()
    const rates = await db
      .select()
      .from(shopRates)
      .where(eq(shopRates.id, 'current'))
      .get()
    return {
      saved: validRates(rates)
        ? {
            gold22: rates.gold22,
            gold24: rates.gold24,
            silver: rates.silver,
            updatedAt: rates.updatedAt,
          }
        : null,
      configured: Boolean(process.env.GOLDAPI_API_KEY?.trim()),
      calendarCurrent: hasIndiaRateCalendar(Date.now()),
      calendarValidThrough: MARKET_CALENDAR_VALID_THROUGH,
    }
  },
)

export const getRates = createServerFn({ method: 'GET' }).handler(async () => {
  if (!siteFeatures.showRates) return null
  try {
    return await readRates(await getDb(), process.env.GOLDAPI_API_KEY)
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
    const values = {
      id: 'current',
      gold22: Math.round(Number(gold22) * 100),
      gold24: Math.round(Number(gold24) * 100),
      silver: Math.round(Number(silver) * 100),
      updatedAt: new Date().toISOString(),
      updatedBy: admin.id,
    }
    try {
      const db = await getDb()
      await db
        .insert(shopRates)
        .values(values)
        .onConflictDoUpdate({ target: shopRates.id, set: values })
      return { saved: true, updatedAt: values.updatedAt }
    } catch {
      console.error('Rate save could not be confirmed')
      return {
        error:
          'We could not confirm the saved rate. Check the saved rates below before submitting again.',
      }
    }
  })

export const clearManualRates = createServerFn({ method: 'POST' })
  .validator((input: unknown) => input)
  .handler(async ({ data }) => {
    await requireAdmin()
    const checked = validateInput(
      z.object({ updatedAt: z.string().min(1) }),
      data,
    )
    if (!checked.ok) return { error: checked.error }
    try {
      const db = await getDb()
      const removed = await db
        .delete(shopRates)
        .where(
          and(
            eq(shopRates.id, 'current'),
            eq(shopRates.updatedAt, checked.data.updatedAt),
          ),
        )
        .returning({ id: shopRates.id })
      if (!removed.length)
        return {
          error:
            'The saved shop rates have changed. Check the saved rates before trying again.',
        }
      return { cleared: true }
    } catch {
      console.error('Rate change could not be confirmed')
      return {
        error:
          'We could not confirm the change. Check the saved rates before trying again.',
      }
    }
  })

import { createServerFn } from '@tanstack/react-start'
import { getDb } from '@/lib/db'
import { shopRates } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { requireAdmin } from '@/lib/admin.server'
import { ratesInput } from '@/lib/inputs'
import { validateInput } from '@/lib/monstarx/validation'
export const getRates = createServerFn({ method: 'GET' }).handler(async () => {
  const db = await getDb()
  const rates = await db.select({ gold22: shopRates.gold22, gold24: shopRates.gold24, silver: shopRates.silver, updatedAt: shopRates.updatedAt }).from(shopRates).where(eq(shopRates.id, 'current')).get()
  return rates ?? null
})
export const saveRates = createServerFn({ method: 'POST' }).validator((input: unknown) => input).handler(async ({ data }) => {
  const admin = await requireAdmin()
  const checked = validateInput(ratesInput, data)
  if (!checked.ok) return { error: checked.error }
  const { gold22, gold24, silver } = checked.data
  const values = { id: 'current', gold22: Math.round(Number(gold22) * 100), gold24: Math.round(Number(gold24) * 100), silver: Math.round(Number(silver) * 100), updatedAt: new Date().toISOString(), updatedBy: admin.id }
  try {
    const db = await getDb()
    await db.insert(shopRates).values(values).onConflictDoUpdate({ target: shopRates.id, set: values })
    return { saved: true, updatedAt: values.updatedAt }
  } catch (error) {
    console.error('Rate save could not be confirmed', error)
    return { error: 'We could not confirm the saved rate. Check the saved rates below before submitting again.' }
  }
})

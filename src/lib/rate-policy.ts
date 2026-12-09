export const RATE_REFRESH_MS = 15 * 60 * 1000
export const SHOP_TIME_ZONE = 'Asia/Kolkata'

const shopClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: SHOP_TIME_ZONE,
  weekday: 'short',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})
export function shopDateParts(at: number) {
  return Object.fromEntries(
    shopClock.formatToParts(at).map((part) => [part.type, part.value]),
  )
}
export function shopDay(at: number) {
  const parts = shopDateParts(at)
  return `${parts.year}-${parts.month}-${parts.day}`
}
export function isShopOpen(at: number) {
  const parts = shopDateParts(at)
  const minutes = Number(parts.hour) * 60 + Number(parts.minute)
  return parts.weekday !== 'Mon' && minutes >= 630 && minutes < 1260
}
export type RateValues = {
  gold22: number
  gold24: number
  silver: number
  updatedAt: string
}
export type PublicRates = RateValues & {
  source: 'shop' | 'market'
  stale: boolean
  marketOpen: boolean
  change22: number | null
}
export function validRates(value: unknown): value is RateValues {
  if (!value || typeof value !== 'object') return false
  const rates = value as RateValues
  return (
    [rates.gold22, rates.gold24, rates.silver].every(
      (n) => Number.isSafeInteger(n) && n > 0,
    ) &&
    rates.gold24 >= rates.gold22 &&
    typeof rates.updatedAt === 'string' &&
    Number.isFinite(Date.parse(rates.updatedAt))
  )
}
export function rateIsStale(rates: RateValues, now: number) {
  return now - Date.parse(rates.updatedAt) >= RATE_REFRESH_MS
}

import {
  INDIA_RATE_SESSION_OVERRIDES,
  MARKET_CALENDAR_YEARS,
} from '@/content/market-calendar'

export const RATE_MAX_AGE_MS = 4 * 60 * 60 * 1000
export const RATE_RETRY_MS = 15 * 60 * 1000
export const RATE_CHECK_MS = 15 * 60 * 1000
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
const newYorkClock = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York',
  timeZoneName: 'shortOffset',
})
export function hasIndiaRateCalendar(at: number) {
  return (MARKET_CALENDAR_YEARS as readonly string[]).includes(
    shopDateParts(at).year,
  )
}
export function isIndiaRateUpdateWindowOpen(at: number) {
  const parts = shopDateParts(at)
  // Fail closed instead of treating an unverified year's holidays as trading days.
  if (!hasIndiaRateCalendar(at)) return false
  const minutes = Number(parts.hour) * 60 + Number(parts.minute)
  const summer = newYorkClock
    .formatToParts(at)
    .some((part) => part.type === 'timeZoneName' && part.value === 'GMT-4')
  const close = summer ? 1410 : 1435 // 23:30 or 23:55 IST, from the US DST calendar
  const override = INDIA_RATE_SESSION_OVERRIDES[shopDay(at)]
  if (override)
    return override.some(
      ([start, end]) => minutes >= start && minutes < (end ?? close),
    )
  return (
    parts.weekday !== 'Sat' &&
    parts.weekday !== 'Sun' &&
    minutes >= 540 &&
    minutes < close
  )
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
  updateWindowOpen: boolean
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
  return now - Date.parse(rates.updatedAt) >= RATE_MAX_AGE_MS
}

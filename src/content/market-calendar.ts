// Website update windows for MCX bullion, verified 10 December 2026.
// This is a polling policy, not the trading status of GoldAPI's global spot feed.
// Annual sessions: https://www.mcxindia.com/market-operations/trading-surveillance/trading-holidays
// Regular hours/DST: https://www.mcxindia.com/faq/market-operations
// Additional sessions: MCX/TRD/017/2026 (15 Jan election morning closure),
// MCX/TRD/590/2026 (8 Nov Muhurat trading, 14:20–15:30 IST).
// Add the next official annual calendar before extending supported years.
export const MARKET_CALENDAR_YEARS = ['2026'] as const
export const MARKET_CALENDAR_VALID_THROUGH = '2026-12-31'

// Minutes since midnight IST; null ends at that day's DST-adjusted regular close.
type Session = readonly [start: number, end: number | null]
export const INDIA_RATE_SESSION_OVERRIDES: Record<string, readonly Session[]> =
  {
    '2026-01-01': [[540, 1020]], // New Year: morning only
    '2026-01-15': [[1020, null]], // Maharashtra municipal election
    '2026-01-26': [], // Republic Day
    '2026-03-03': [[1020, null]], // Holi
    '2026-03-26': [[1020, null]], // Shri Ram Navmi
    '2026-03-31': [[1020, null]], // Shri Mahavir Jayanti
    '2026-04-03': [], // Good Friday
    '2026-04-14': [[1020, null]], // Dr. Baba Saheb Ambedkar Jayanti
    '2026-05-01': [[1020, null]], // Maharashtra Day
    '2026-05-28': [[1020, null]], // Bakri Id
    '2026-06-26': [[1020, null]], // Moharram
    '2026-09-14': [[1020, null]], // Ganesh Chaturthi
    '2026-10-02': [], // Mahatma Gandhi Jayanti
    '2026-10-20': [[1020, null]], // Dassera
    '2026-11-08': [[860, 930]], // Sunday Muhurat trading (excludes order/correction sessions)
    '2026-11-10': [[1020, null]], // Diwali-Balipratipada
    '2026-11-24': [[1020, null]], // Guru Nanak Jayanti
    '2026-12-25': [], // Christmas
  }

import start from '@tanstack/react-start/server-entry'
import { getDb } from './lib/db'
import { refreshMarketRates } from './lib/market-rates.server'

export default {
  fetch(request: Request) {
    return start.fetch(request)
  },
  scheduled(
    controller: { scheduledTime: number },
    _env: unknown,
    context: { waitUntil(task: Promise<unknown>): void },
  ) {
    // UTC cron covers 10:30–21:00 IST; the shared policy excludes Mondays and closed hours.
    context.waitUntil(
      getDb().then((db) =>
        refreshMarketRates(
          db,
          process.env.GOLDAPI_API_KEY,
          controller.scheduledTime,
        ),
      ),
    )
  },
}

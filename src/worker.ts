import start from '@tanstack/react-start/server-entry'
import { getDb } from './lib/db'
import { refreshMarketRates } from './lib/market-rates.server'
import { siteFeatures } from './content/features'

export default {
  fetch(request: Request) {
    return start.fetch(request)
  },
  scheduled(
    controller: { scheduledTime: number },
    _env: unknown,
    context: { waitUntil(task: Promise<unknown>): void },
  ) {
    if (!siteFeatures.showRates) return
    // Wake-ups are cheap checks: the shared policy enforces four-hour quote age,
    // India trading sessions/holidays, manual overrides, and the retry cooldown.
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

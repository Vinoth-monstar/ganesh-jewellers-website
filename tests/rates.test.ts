import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { DatabaseSync } from 'node:sqlite'
import { drizzle } from 'drizzle-orm/sqlite-proxy'
import * as schema from '../src/db/schema'
import { eq } from 'drizzle-orm'
import {
  isIndiaRateUpdateWindowOpen,
  hasIndiaRateCalendar,
  RATE_MAX_AGE_MS,
  RATE_RETRY_MS,
  rateIsStale,
} from '../src/lib/rate-policy'
import {
  parseMarketQuote,
  readRates,
  refreshMarketRates,
} from '../src/lib/market-rates.server'
import type { AppDb } from '../src/lib/db'
import { siteFeatures } from '../src/content/features'

// Exercise the retained rate policy even while the public feature is paused.
const originalShowRates = siteFeatures.showRates
before(() => {
  siteFeatures.showRates = true
})
after(() => {
  siteFeatures.showRates = originalShowRates
})

const now = Date.parse('2026-12-08T12:00:00+05:30')
test('hiding rates prevents provider calls and preserves the cache; enabling restores refresh', async () => {
  const { db, sqlite } = database()
  const originalFetch = globalThis.fetch
  const previousShowRates = siteFeatures.showRates
  const oldTimestamp = now - 5 * 60 * 60 * 1000
  await seedCache(db, oldTimestamp)
  let calls = 0
  globalThis.fetch = async (url) => {
    calls++
    return Response.json(quote(String(url).includes('/XAU/') ? 'XAU' : 'XAG'))
  }
  try {
    siteFeatures.showRates = false
    assert.equal(await refreshMarketRates(db, 'test-key', now), false)
    assert.equal(await readRates(db, 'test-key', now), null)
    assert.equal(calls, 0)
    const cached = await db.select().from(schema.marketRateCache).get()
    assert.equal(cached?.updatedAt, new Date(oldTimestamp).toISOString())
    assert.equal(cached?.attemptAt, 0)

    siteFeatures.showRates = true
    const restored = await readRates(db, 'test-key', now)
    assert.equal(calls, 2)
    assert.equal(restored?.gold22, 916667)
    assert.equal(restored?.updatedAt, new Date(now).toISOString())
  } finally {
    siteFeatures.showRates = previousShowRates
    globalThis.fetch = originalFetch
    sqlite.close()
  }
})
function database() {
  const sqlite = new DatabaseSync(':memory:')
  sqlite.exec(
    `CREATE TABLE shop_rates(id TEXT PRIMARY KEY, gold_22 INTEGER NOT NULL, gold_24 INTEGER NOT NULL, silver INTEGER NOT NULL, updated_at TEXT NOT NULL, updated_by TEXT NOT NULL); CREATE TABLE market_rate_cache(id TEXT PRIMARY KEY, gold_22 INTEGER, gold_24 INTEGER, silver INTEGER, updated_at TEXT, fetched_at INTEGER NOT NULL DEFAULT 0, attempt_at INTEGER NOT NULL DEFAULT 0, change_22 INTEGER);`,
  )
  const db = drizzle(
    async (sql, params, method) => {
      const statement = sqlite.prepare(sql)
      if (method === 'run') {
        statement.run(...(params as never[]))
        return { rows: [] }
      }
      if (method === 'get') {
        const row = statement.get(...(params as never[]))
        return { rows: row ? Object.values(row) : [] }
      }
      return {
        rows: statement
          .all(...(params as never[]))
          .map((row) => Object.values(row)),
      }
    },
    { schema },
  ) as unknown as AppDb
  return { db, sqlite }
}
function quote(metal: 'XAU' | 'XAG', timestamp = now) {
  const gram = metal === 'XAU' ? 10000 : 150
  return {
    metal,
    currency: 'INR',
    unit: 'troy_ounce',
    timestamp: timestamp / 1000,
    price_per_unit: { gram },
    melt_price_per_gram: metal === 'XAU' ? { '22k': 9166.67 } : undefined,
    prev_close_price: metal === 'XAU' ? 9900 * 31.1034768 : 149 * 31.1034768,
  }
}
async function seedCache(db: AppDb, updatedAt = now, fetchedAt = updatedAt) {
  await db.insert(schema.marketRateCache).values({
    id: 'current',
    gold22: 916667,
    gold24: 1000000,
    silver: 15000,
    updatedAt: new Date(updatedAt).toISOString(),
    fetchedAt,
    attemptAt: 0,
  })
}
test('India update window uses weekdays and IST, independently of shop hours', () => {
  const open = (time: string) => isIndiaRateUpdateWindowOpen(Date.parse(time))
  assert.equal(open('2026-12-07T08:59:59+05:30'), false)
  assert.equal(open('2026-12-07T09:00:00+05:30'), true) // Monday, though the shop is closed
  assert.equal(open('2026-12-08T21:30:00+05:30'), true) // After shop closing
  assert.equal(open('2026-12-08T23:54:59+05:30'), true)
  assert.equal(open('2026-12-08T23:55:00+05:30'), false)
  assert.equal(open('2026-12-12T12:00:00+05:30'), false)
  assert.equal(open('2026-12-13T12:00:00+05:30'), false) // Sunday, though the shop is open
})
test('US daylight saving changes the India close automatically', () => {
  const open = (time: string) => isIndiaRateUpdateWindowOpen(Date.parse(time))
  assert.equal(open('2026-03-06T23:54:59+05:30'), true)
  assert.equal(open('2026-03-09T23:29:59+05:30'), true)
  assert.equal(open('2026-03-09T23:30:00+05:30'), false)
  assert.equal(open('2026-10-30T23:30:00+05:30'), false)
  assert.equal(open('2026-11-02T23:54:59+05:30'), true)
  assert.equal(open('2026-11-02T23:55:00+05:30'), false)
})
test('full holidays, partial holidays and special weekend sessions override regular hours', () => {
  const open = (time: string) => isIndiaRateUpdateWindowOpen(Date.parse(time))
  assert.equal(open('2026-12-25T12:00:00+05:30'), false)
  assert.equal(open('2026-12-25T19:00:00+05:30'), false)
  assert.equal(open('2026-01-26T19:00:00+05:30'), false)
  assert.equal(open('2026-01-01T16:59:59+05:30'), true)
  assert.equal(open('2026-01-01T17:00:00+05:30'), false)
  assert.equal(open('2026-01-15T16:59:59+05:30'), false)
  assert.equal(open('2026-01-15T17:00:00+05:30'), true)
  assert.equal(open('2026-03-03T16:59:59+05:30'), false)
  assert.equal(open('2026-03-03T17:00:00+05:30'), true)
  assert.equal(open('2026-11-08T14:19:59+05:30'), false)
  assert.equal(open('2026-11-08T14:20:00+05:30'), true)
  assert.equal(open('2026-11-08T15:30:00+05:30'), false)
})
test('unverified future calendar years pause automatic updates', () => {
  assert.equal(hasIndiaRateCalendar(now), true)
  const nextYear = Date.parse('2027-01-04T12:00:00+05:30')
  assert.equal(hasIndiaRateCalendar(nextYear), false)
  assert.equal(isIndiaRateUpdateWindowOpen(nextYear), false)
})
test('freshness uses the provider timestamp, not the time a response was fetched', () => {
  const rates = {
    gold22: 1,
    gold24: 2,
    silver: 1,
    updatedAt: new Date(now).toISOString(),
  }
  assert.equal(rateIsStale(rates, now + RATE_MAX_AGE_MS - 1), false)
  assert.equal(rateIsStale(rates, now + RATE_MAX_AGE_MS), true)
})
test('quote parsing rejects wrong currency, invalid values and future timestamps', () => {
  assert.throws(() =>
    parseMarketQuote({ ...quote('XAU'), currency: 'USD' }, 'XAU', now),
  )
  assert.throws(() =>
    parseMarketQuote(
      { ...quote('XAU'), price_per_unit: { gram: 0 } },
      'XAU',
      now,
    ),
  )
  assert.throws(() => parseMarketQuote(quote('XAU', now + 120000), 'XAU', now))
  assert.equal(parseMarketQuote(quote('XAU'), 'XAU', now).gold22, 9166.67)
})
test('simultaneous visitors share one refresh and preserve provider timestamps', async () => {
  const { db, sqlite } = database()
  const original = globalThis.fetch
  let calls = 0
  globalThis.fetch = async (url) => {
    calls++
    return Response.json(quote(String(url).includes('/XAU/') ? 'XAU' : 'XAG'))
  }
  try {
    await Promise.all([
      refreshMarketRates(db, 'test-key', now),
      refreshMarketRates(db, 'test-key', now),
    ])
    assert.equal(calls, 2)
    const result = await readRates(db, 'test-key', now)
    assert.equal(calls, 2)
    assert.equal(result?.gold22, 916667)
    assert.equal(result?.silver, 15000)
    assert.equal(result?.updatedAt, new Date(now).toISOString())
    assert.equal(result?.source, 'market')
    assert.equal(result?.stale, false)
    assert.equal(typeof result?.change22, 'number')
  } finally {
    globalThis.fetch = original
    sqlite.close()
  }
})
test('API failure or removing the key preserves the last good quote and marks it stale', async () => {
  const { db, sqlite } = database()
  const original = globalThis.fetch
  await db.insert(schema.marketRateCache).values({
    id: 'current',
    gold22: 916667,
    gold24: 1000000,
    silver: 15000,
    updatedAt: new Date(now).toISOString(),
    fetchedAt: now,
    attemptAt: now,
  })
  globalThis.fetch = async () => {
    throw new Error('Provider unavailable')
  }
  try {
    const failed = await readRates(db, 'test-key', now + RATE_MAX_AGE_MS)
    assert.equal(failed?.gold22, 916667)
    assert.equal(failed?.updatedAt, new Date(now).toISOString())
    assert.equal(failed?.stale, true)
    assert.equal(
      (await readRates(db, undefined, now + 2 * RATE_MAX_AGE_MS))?.gold22,
      916667,
    )
  } finally {
    globalThis.fetch = original
    sqlite.close()
  }
})
test('manual override wins, pauses provider calls, and recognises an older shop date', async () => {
  const { db, sqlite } = database()
  const original = globalThis.fetch
  await db.insert(schema.shopRates).values({
    id: 'current',
    gold22: 1200000,
    gold24: 1300000,
    silver: 17000,
    updatedAt: new Date(now).toISOString(),
    updatedBy: 'staff',
  })
  let calls = 0
  globalThis.fetch = async () => {
    calls++
    throw new Error('Must not call provider with manual override')
  }
  try {
    const result = await readRates(db, 'test-key', now)
    assert.equal(result?.source, 'shop')
    assert.equal(result?.gold22, 1200000)
    assert.equal(result?.change22, null)
    assert.equal(result?.stale, false)
    assert.equal(
      (await readRates(db, 'test-key', now + 24 * 3600000))?.stale,
      true,
    )
    assert.equal(calls, 0)
  } finally {
    globalThis.fetch = original
    sqlite.close()
  }
})
test('older upstream quotes cannot replace a newer cached quote when a refresh is due', async () => {
  const { db, sqlite } = database()
  const original = globalThis.fetch
  await db.insert(schema.marketRateCache).values({
    id: 'current',
    gold22: 916667,
    gold24: 1000000,
    silver: 15000,
    updatedAt: new Date(now).toISOString(),
    fetchedAt: now,
    attemptAt: now - RATE_MAX_AGE_MS,
  })
  globalThis.fetch = async (url) =>
    Response.json(
      quote(String(url).includes('/XAU/') ? 'XAU' : 'XAG', now - 3600000),
    )
  try {
    await refreshMarketRates(db, 'test-key', now + RATE_MAX_AGE_MS)
    const row = await db
      .select()
      .from(schema.marketRateCache)
      .where(eq(schema.marketRateCache.id, 'current'))
      .get()
    assert.equal(row?.updatedAt, new Date(now).toISOString())
  } finally {
    globalThis.fetch = original
    sqlite.close()
  }
})

test('page loads reuse a quote until four hours old, even when the previous API check was long ago', async () => {
  const { db, sqlite } = database()
  const original = globalThis.fetch
  await seedCache(db)
  let calls = 0
  const due = now + RATE_MAX_AGE_MS
  globalThis.fetch = async (url) => {
    calls++
    return Response.json(
      quote(String(url).includes('/XAU/') ? 'XAU' : 'XAG', due),
    )
  }
  try {
    for (const at of [now, now + 3600000, due - 1]) {
      const rates = await readRates(db, 'test-key', at)
      assert.equal(rates?.updatedAt, new Date(now).toISOString())
      assert.equal(rates?.stale, false)
    }
    assert.equal(calls, 0)
    const refreshed = await readRates(db, 'test-key', due)
    assert.equal(calls, 2) // One gold + one silver request, shared by all visitors
    assert.equal(refreshed?.updatedAt, new Date(due).toISOString())
    assert.equal(refreshed?.stale, false)
    await readRates(db, 'test-key', due + RATE_RETRY_MS)
    assert.equal(calls, 2)
  } finally {
    globalThis.fetch = original
    sqlite.close()
  }
})

test('recently fetching an old provider quote does not reset its four-hour age', async () => {
  const { db, sqlite } = database()
  const original = globalThis.fetch
  await seedCache(db, now - RATE_MAX_AGE_MS, now)
  let calls = 0
  globalThis.fetch = async (url) => {
    calls++
    return Response.json(quote(String(url).includes('/XAU/') ? 'XAU' : 'XAG'))
  }
  try {
    const refreshed = await readRates(db, 'test-key', now)
    assert.equal(calls, 2)
    assert.equal(refreshed?.updatedAt, new Date(now).toISOString())
  } finally {
    globalThis.fetch = original
    sqlite.close()
  }
})

test('closed India sessions never call the provider, for stale or missing caches', async () => {
  const original = globalThis.fetch
  let calls = 0
  globalThis.fetch = async () => {
    calls++
    assert.fail('Provider must not be called outside India update windows')
  }
  try {
    for (const time of [
      '2026-12-08T08:59:59+05:30',
      '2026-12-08T23:55:00+05:30',
      '2026-12-12T12:00:00+05:30',
      '2026-12-25T19:00:00+05:30',
      '2026-03-03T12:00:00+05:30',
      '2027-01-04T12:00:00+05:30',
    ]) {
      const { db, sqlite } = database()
      try {
        const closed = Date.parse(time)
        assert.equal(await readRates(db, 'test-key', closed), null)
        await seedCache(db, closed - 2 * RATE_MAX_AGE_MS)
        const rates = await readRates(db, 'test-key', closed)
        assert.equal(rates?.updateWindowOpen, false)
        assert.equal(rates?.stale, true)
        assert.equal(
          rates?.updatedAt,
          new Date(closed - 2 * RATE_MAX_AGE_MS).toISOString(),
        )
      } finally {
        sqlite.close()
      }
    }
    assert.equal(calls, 0)
  } finally {
    globalThis.fetch = original
  }
})

test('the first page load after a weekend refreshes the saved quote at Monday opening', async () => {
  const { db, sqlite } = database()
  const original = globalThis.fetch
  const friday = Date.parse('2026-12-04T21:00:00+05:30')
  const monday = Date.parse('2026-12-07T09:00:00+05:30')
  await seedCache(db, friday)
  let calls = 0
  globalThis.fetch = async (url) => {
    calls++
    return Response.json(
      quote(String(url).includes('/XAU/') ? 'XAU' : 'XAG', monday),
    )
  }
  try {
    const before = await readRates(db, 'test-key', monday - 1)
    assert.equal(calls, 0)
    assert.equal(before?.updatedAt, new Date(friday).toISOString())
    const open = await readRates(db, 'test-key', monday)
    assert.equal(calls, 2)
    assert.equal(open?.updatedAt, new Date(monday).toISOString())
    assert.equal(open?.updateWindowOpen, true)
    assert.equal(open?.stale, false)
  } finally {
    globalThis.fetch = original
    sqlite.close()
  }
})

test('a failed refresh has a shared fifteen-minute cooldown and then retries', async () => {
  const { db, sqlite } = database()
  const original = globalThis.fetch
  await seedCache(db, now - RATE_MAX_AGE_MS)
  let calls = 0
  globalThis.fetch = async () => {
    calls++
    throw new Error('Provider unavailable')
  }
  try {
    for (const at of [now, now + 1, now + RATE_RETRY_MS - 1]) {
      const rates = await readRates(db, 'test-key', at)
      assert.equal(
        rates?.updatedAt,
        new Date(now - RATE_MAX_AGE_MS).toISOString(),
      )
    }
    assert.equal(calls, 2)
    await readRates(db, 'test-key', now + RATE_RETRY_MS)
    assert.equal(calls, 4)
  } finally {
    globalThis.fetch = original
    sqlite.close()
  }
})

test('an unchanged old provider response retains its true time and cannot cause per-visitor retries', async () => {
  const { db, sqlite } = database()
  const original = globalThis.fetch
  const old = now - RATE_MAX_AGE_MS
  await seedCache(db, old)
  let calls = 0
  globalThis.fetch = async (url) => {
    calls++
    return Response.json(
      quote(String(url).includes('/XAU/') ? 'XAU' : 'XAG', old),
    )
  }
  try {
    const rates = await readRates(db, 'test-key', now)
    assert.equal(rates?.updatedAt, new Date(old).toISOString())
    assert.equal(rates?.stale, true)
    await readRates(db, 'test-key', now + RATE_RETRY_MS - 1)
    assert.equal(calls, 2)
    const row = await db.select().from(schema.marketRateCache).get()
    assert.equal(row?.fetchedAt, now)
    assert.equal(row?.attemptAt, now)
  } finally {
    globalThis.fetch = original
    sqlite.close()
  }
})

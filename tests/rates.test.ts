import assert from 'node:assert/strict'
import { test } from 'node:test'
import { DatabaseSync } from 'node:sqlite'
import { drizzle } from 'drizzle-orm/sqlite-proxy'
import * as schema from '../src/db/schema'
import { eq } from 'drizzle-orm'
import {
  isShopOpen,
  RATE_REFRESH_MS,
  rateIsStale,
} from '../src/lib/rate-policy'
import {
  parseMarketQuote,
  readRates,
  refreshMarketRates,
} from '../src/lib/market-rates.server'
import type { AppDb } from '../src/lib/db'

const now = Date.parse('2026-12-08T12:00:00+05:30')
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
test('shop-hour refresh boundaries use IST and exclude Mondays', () => {
  assert.equal(isShopOpen(Date.parse('2026-12-08T10:29:59+05:30')), false)
  assert.equal(isShopOpen(Date.parse('2026-12-08T10:30:00+05:30')), true)
  assert.equal(isShopOpen(Date.parse('2026-12-08T20:59:59+05:30')), true)
  assert.equal(isShopOpen(Date.parse('2026-12-08T21:00:00+05:30')), false)
  assert.equal(isShopOpen(Date.parse('2026-12-07T12:00:00+05:30')), false)
  assert.equal(isShopOpen(Date.parse('2026-12-13T12:00:00+05:30')), true)
})
test('freshness uses the provider timestamp, not the time a response was fetched', () => {
  const rates = {
    gold22: 1,
    gold24: 2,
    silver: 1,
    updatedAt: new Date(now).toISOString(),
  }
  assert.equal(rateIsStale(rates, now + RATE_REFRESH_MS - 1), false)
  assert.equal(rateIsStale(rates, now + RATE_REFRESH_MS), true)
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
  await db
    .insert(schema.marketRateCache)
    .values({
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
    const failed = await readRates(db, 'test-key', now + RATE_REFRESH_MS)
    assert.equal(failed?.gold22, 916667)
    assert.equal(failed?.updatedAt, new Date(now).toISOString())
    assert.equal(failed?.stale, true)
    assert.equal(
      (await readRates(db, undefined, now + 2 * RATE_REFRESH_MS))?.gold22,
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
  await db
    .insert(schema.shopRates)
    .values({
      id: 'current',
      gold22: 1200000,
      gold24: 1300000,
      silver: 17000,
      updatedAt: new Date(now).toISOString(),
      updatedBy: 'staff',
    })
  globalThis.fetch = async () => {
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
  } finally {
    globalThis.fetch = original
    sqlite.close()
  }
})
test('older upstream quotes cannot replace a newer cached quote', async () => {
  const { db, sqlite } = database()
  const original = globalThis.fetch
  await db
    .insert(schema.marketRateCache)
    .values({
      id: 'current',
      gold22: 916667,
      gold24: 1000000,
      silver: 15000,
      updatedAt: new Date(now).toISOString(),
      fetchedAt: now,
      attemptAt: now - RATE_REFRESH_MS,
    })
  globalThis.fetch = async (url) =>
    Response.json(
      quote(String(url).includes('/XAU/') ? 'XAU' : 'XAG', now - 3600000),
    )
  try {
    await refreshMarketRates(db, 'test-key', now)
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

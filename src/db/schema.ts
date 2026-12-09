export * from './auth-schema'
import { integer, sqliteTable, text, index } from 'drizzle-orm/sqlite-core'
export const shopRates = sqliteTable('shop_rates', {
  id: text('id').primaryKey(),
  gold22: integer('gold_22').notNull(),
  gold24: integer('gold_24').notNull(),
  silver: integer('silver').notNull(),
  updatedAt: text('updated_at').notNull(),
  updatedBy: text('updated_by').notNull(),
})
export const marketRateCache = sqliteTable('market_rate_cache', {
  id: text('id').primaryKey(),
  change22: integer('change_22'),
  gold22: integer('gold_22'),
  gold24: integer('gold_24'),
  silver: integer('silver'),
  updatedAt: text('updated_at'),
  fetchedAt: integer('fetched_at').notNull().default(0),
  attemptAt: integer('attempt_at').notNull().default(0),
})
export const enquiries = sqliteTable(
  'enquiries',
  {
    id: text('id').primaryKey(),
    receiptHash: text('receipt_hash').notNull(),
    name: text('name').notNull(),
    phone: text('phone').notNull(),
    lookingFor: text('looking_for').notNull(),
    message: text('message').notNull(),
    photos: text('photos').notNull().default('[]'),
    status: text('status').notNull().default('new'),
    notificationStatus: text('notification_status')
      .notNull()
      .default('not_configured'),
    createdAt: text('created_at').notNull(),
  },
  (t) => [index('enquiries_created_idx').on(t.createdAt)],
)
export const enquiryAttempts = sqliteTable('enquiry_attempts', {
  id: text('id').primaryKey(),
  receiptHash: text('receipt_hash').notNull(),
  state: text('state').notNull(),
  createdAt: text('created_at').notNull(),
})
export const enquiryLimits = sqliteTable('enquiry_limits', {
  id: text('id').primaryKey(),
  count: integer('count').notNull(),
  expiresAt: integer('expires_at').notNull(),
})
export type ShopRate = typeof shopRates.$inferSelect
export type Enquiry = typeof enquiries.$inferSelect

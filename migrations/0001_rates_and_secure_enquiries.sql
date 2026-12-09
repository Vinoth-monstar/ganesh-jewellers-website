CREATE TABLE IF NOT EXISTS shop_rates (id TEXT PRIMARY KEY, gold_22 INTEGER NOT NULL, gold_24 INTEGER NOT NULL, silver INTEGER NOT NULL, updated_at TEXT NOT NULL, updated_by TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS enquiries (id TEXT PRIMARY KEY, receipt_hash TEXT NOT NULL, name TEXT NOT NULL, phone TEXT NOT NULL, looking_for TEXT NOT NULL, message TEXT NOT NULL, photos TEXT NOT NULL DEFAULT '[]', status TEXT NOT NULL DEFAULT 'new', notification_status TEXT NOT NULL DEFAULT 'not_configured', created_at TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS enquiries_created_idx ON enquiries(created_at);
CREATE TABLE IF NOT EXISTS enquiry_attempts (id TEXT PRIMARY KEY, receipt_hash TEXT NOT NULL, state TEXT NOT NULL, created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS enquiry_limits (id TEXT PRIMARY KEY, count INTEGER NOT NULL, expires_at INTEGER NOT NULL);

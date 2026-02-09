-- Create all tables for the Revenue Intelligence Console
CREATE TABLE IF NOT EXISTS accounts (
  account_id VARCHAR(10) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  industry VARCHAR(50),
  segment VARCHAR(20)
);

CREATE TABLE IF NOT EXISTS reps (
  rep_id VARCHAR(5) PRIMARY KEY,
  name VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS deals (
  deal_id VARCHAR(10) PRIMARY KEY,
  account_id VARCHAR(10) REFERENCES accounts(account_id),
  rep_id VARCHAR(5) REFERENCES reps(rep_id),
  stage VARCHAR(20),
  amount DECIMAL(10,2),
  created_at DATE,
  closed_at DATE
);

CREATE TABLE IF NOT EXISTS activities (
  activity_id VARCHAR(10) PRIMARY KEY,
  deal_id VARCHAR(10) REFERENCES deals(deal_id),
  type VARCHAR(10),
  timestamp DATE
);

CREATE TABLE IF NOT EXISTS targets (
  month DATE PRIMARY KEY,
  target DECIMAL(10,2)
);

-- Performance indexes
CREATE INDEX IF NOT EXISTS idx_deals_account ON deals(account_id);
CREATE INDEX IF NOT EXISTS idx_deals_rep ON deals(rep_id);
CREATE INDEX IF NOT EXISTS idx_deals_stage ON deals(stage);
CREATE INDEX IF NOT EXISTS idx_deals_created ON deals(created_at);
CREATE INDEX IF NOT EXISTS idx_activities_deal ON activities(deal_id);
CREATE INDEX IF NOT EXISTS idx_activities_timestamp ON activities(timestamp);
CREATE INDEX IF NOT EXISTS idx_targets_month ON targets(month);
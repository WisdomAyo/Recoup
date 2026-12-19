-- RecoupOS — Production Relational PostgreSQL 16 Schema
-- One horizontal ACID financial ledger powering all 5 Nigerian Industry Packs.
-- All money values stored strictly in BIGINT kobo (₦1.00 = 100 kobo). Zero floats.

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('OPERATOR', 'CLIENT_OWNER')),
  pack_id TEXT,
  tenant_id TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_sessions (
  jti TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS workspaces (
  pack_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL UNIQUE,
  tenant_json JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS counterparties (
  pack_id TEXT NOT NULL REFERENCES workspaces(pack_id) ON DELETE CASCADE,
  id TEXT NOT NULL,
  tenant_id TEXT NOT NULL,
  name TEXT NOT NULL,
  role_label TEXT NOT NULL,
  email TEXT,
  whatsapp_phone TEXT,
  cutoff_day_of_month SMALLINT,
  avg_payout_days INTEGER NOT NULL DEFAULT 30,
  reliability_score SMALLINT NOT NULL DEFAULT 75 CHECK (reliability_score BETWEEN 0 AND 100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (pack_id, id)
);

CREATE TABLE IF NOT EXISTS rule_items (
  pack_id TEXT NOT NULL REFERENCES workspaces(pack_id) ON DELETE CASCADE,
  id TEXT NOT NULL,
  tenant_id TEXT NOT NULL,
  counterparty_id TEXT,
  code TEXT NOT NULL,
  label TEXT NOT NULL,
  agreed_price_kobo BIGINT NOT NULL CHECK (agreed_price_kobo >= 0),
  requires_auth_proof BOOLEAN NOT NULL DEFAULT FALSE,
  unit TEXT,
  max_allowed_variance_pct NUMERIC(6, 2),
  metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (pack_id, id)
);

CREATE TABLE IF NOT EXISTS obligations (
  pack_id TEXT NOT NULL REFERENCES workspaces(pack_id) ON DELETE CASCADE,
  id TEXT NOT NULL,
  tenant_id TEXT NOT NULL,
  counterparty_id TEXT NOT NULL,
  external_ref TEXT NOT NULL,
  subject_name TEXT NOT NULL,
  line_description TEXT NOT NULL,
  rule_code TEXT,
  service_date TEXT NOT NULL,
  due_date TEXT NOT NULL,
  expected_kobo BIGINT NOT NULL CHECK (expected_kobo >= 0),
  auth_code TEXT,
  metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (pack_id, id)
);

CREATE TABLE IF NOT EXISTS evidence_artifacts (
  pack_id TEXT NOT NULL REFERENCES workspaces(pack_id) ON DELETE CASCADE,
  id TEXT NOT NULL,
  tenant_id TEXT NOT NULL,
  obligation_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  reference_code TEXT,
  captured_at TEXT NOT NULL,
  sla_deadline_at TEXT,
  sla_breached BOOLEAN NOT NULL DEFAULT FALSE,
  summary TEXT NOT NULL,
  channel TEXT NOT NULL,
  PRIMARY KEY (pack_id, id)
);

CREATE TABLE IF NOT EXISTS settlements (
  pack_id TEXT NOT NULL REFERENCES workspaces(pack_id) ON DELETE CASCADE,
  id TEXT NOT NULL,
  tenant_id TEXT NOT NULL,
  counterparty_id TEXT,
  external_ref TEXT,
  payer_name TEXT NOT NULL,
  narration TEXT NOT NULL DEFAULT '',
  settled_date TEXT NOT NULL,
  paid_kobo BIGINT NOT NULL CHECK (paid_kobo >= 0),
  bank_session_id TEXT NOT NULL,
  bank_verified BOOLEAN NOT NULL DEFAULT FALSE,
  remittance_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (pack_id, id)
);

-- Strictly additive case status overrides: never overwrites original obligations
CREATE TABLE IF NOT EXISTS case_overrides (
  pack_id TEXT NOT NULL REFERENCES workspaces(pack_id) ON DELETE CASCADE,
  entry_id TEXT NOT NULL,
  status TEXT NOT NULL,
  approved_by TEXT,
  recovered_kobo BIGINT NOT NULL DEFAULT 0 CHECK (recovered_kobo >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (pack_id, entry_id)
);

-- Immutable NDPA 2023 & legal dispute audit trail
CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  actor_type TEXT NOT NULL CHECK (actor_type IN ('agent', 'human')),
  actor_name TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  detail TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Public Marketing Free-Audit Leads -> Operator Pipeline
CREATE TABLE IF NOT EXISTS audit_leads (
  id TEXT PRIMARY KEY,
  company_name TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  whatsapp_phone TEXT NOT NULL,
  email TEXT NOT NULL,
  pack_id TEXT NOT NULL,
  city TEXT NOT NULL,
  estimated_monthly_volume_m NUMERIC(12, 2) NOT NULL CHECK (estimated_monthly_volume_m >= 0),
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'AUDIT_IN_PROGRESS', 'REPORT_SENT')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Idempotent Webhook Deduplication Ledger (WhatsApp Cloud API / Paystack / Mono)
CREATE TABLE IF NOT EXISTS webhook_events (
  id TEXT PRIMARY KEY,
  provider TEXT NOT NULL,
  event_key TEXT NOT NULL UNIQUE,
  signature_valid BOOLEAN NOT NULL DEFAULT FALSE,
  payload_json JSONB NOT NULL,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- High-Performance Composite B-Tree Indexes
CREATE INDEX IF NOT EXISTS idx_users_email_lower ON users (LOWER(email));
CREATE INDEX IF NOT EXISTS idx_sessions_user_exp ON user_sessions (user_id, expires_at DESC);
CREATE INDEX IF NOT EXISTS idx_obligations_pack_cp ON obligations (pack_id, counterparty_id);
CREATE INDEX IF NOT EXISTS idx_obligations_pack_ref ON obligations (pack_id, external_ref);
CREATE INDEX IF NOT EXISTS idx_settlements_pack_session ON settlements (pack_id, bank_session_id);
CREATE INDEX IF NOT EXISTS idx_settlements_pack_cp ON settlements (pack_id, counterparty_id);
CREATE INDEX IF NOT EXISTS idx_evidence_pack_ob ON evidence_artifacts (pack_id, obligation_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_tenant_time ON audit_logs (tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_leads_status_time ON audit_leads (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_webhook_events_provider_time ON webhook_events (provider, processed_at DESC);

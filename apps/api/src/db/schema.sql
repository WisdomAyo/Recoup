-- RecoupOS — Universal Polymorphic PostgreSQL + pgvector Schema
-- One horizontal financial ledger powering all 5 Nigerian Industry Packs.
-- All money values stored strictly in BIGINT kobo (₦1.00 = 100 kobo).

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS industry_packs (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  subdomain TEXT NOT NULL UNIQUE,
  regulator_or_standard TEXT NOT NULL,
  default_recovery_fee_bps INTEGER NOT NULL CHECK (default_recovery_fee_bps BETWEEN 0 AND 10000),
  sla_hours INTEGER NOT NULL DEFAULT 24,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tenants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pack_id TEXT NOT NULL REFERENCES industry_packs(id),
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  recovery_fee_bps INTEGER NOT NULL,
  ongoing_fee_bps INTEGER NOT NULL DEFAULT 300,
  base_monthly_fee_kobo BIGINT NOT NULL DEFAULT 0,
  regulatory_registration_id TEXT,
  ndpa_dpa_signed_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS counterparties (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  role_label TEXT NOT NULL,
  email TEXT,
  whatsapp_phone TEXT,
  cutoff_day_of_month SMALLINT,
  avg_payout_days INTEGER NOT NULL DEFAULT 30,
  reliability_score SMALLINT NOT NULL DEFAULT 75 CHECK (reliability_score BETWEEN 0 AND 100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rule_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  counterparty_id UUID REFERENCES counterparties(id),
  code TEXT NOT NULL,
  label TEXT NOT NULL,
  agreed_price_kobo BIGINT NOT NULL,
  requires_auth_proof BOOLEAN NOT NULL DEFAULT FALSE,
  embedding vector(1536),
  metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  effective_from DATE NOT NULL DEFAULT CURRENT_DATE,
  effective_to DATE
);

CREATE TABLE IF NOT EXISTS obligations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  counterparty_id UUID NOT NULL REFERENCES counterparties(id),
  external_ref TEXT NOT NULL,
  subject_name TEXT NOT NULL,
  line_description TEXT NOT NULL,
  rule_code TEXT,
  service_date DATE NOT NULL,
  due_date DATE NOT NULL,
  expected_kobo BIGINT NOT NULL CHECK (expected_kobo >= 0),
  auth_code TEXT,
  metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS evidence_artifacts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  obligation_id UUID NOT NULL REFERENCES obligations(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  reference_code TEXT,
  storage_key TEXT,
  channel TEXT NOT NULL,
  captured_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  sla_deadline_at TIMESTAMPTZ,
  sla_breached BOOLEAN NOT NULL DEFAULT FALSE,
  summary TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS settlements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  counterparty_id UUID REFERENCES counterparties(id),
  external_ref TEXT,
  payer_name TEXT NOT NULL,
  narration TEXT NOT NULL DEFAULT '',
  settled_date DATE NOT NULL,
  paid_kobo BIGINT NOT NULL CHECK (paid_kobo >= 0),
  bank_session_id TEXT NOT NULL,
  bank_verified BOOLEAN NOT NULL DEFAULT FALSE,
  remittance_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Strictly append-only additive ledger: never overwrite original obligations
CREATE TABLE IF NOT EXISTS reconciliation_ledger (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  obligation_id UUID NOT NULL REFERENCES obligations(id),
  settlement_id UUID REFERENCES settlements(id),
  expected_kobo BIGINT NOT NULL,
  settled_kobo BIGINT NOT NULL,
  variance_kobo BIGINT NOT NULL,
  recoverable_kobo BIGINT NOT NULL,
  variance_category TEXT NOT NULL,
  match_confidence NUMERIC(4, 2) NOT NULL,
  needs_human_review BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'OPEN',
  recovered_kobo BIGINT NOT NULL DEFAULT 0,
  commission_kobo BIGINT NOT NULL DEFAULT 0,
  approved_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Immutable NDPA 2023 & legal dispute audit trail
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  actor_type TEXT NOT NULL CHECK (actor_type IN ('agent', 'human')),
  actor_name TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  detail TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_obligations_tenant_cp ON obligations (tenant_id, counterparty_id);
CREATE INDEX IF NOT EXISTS idx_settlements_tenant_session ON settlements (tenant_id, bank_session_id);
CREATE INDEX IF NOT EXISTS idx_reconciliation_tenant_status ON reconciliation_ledger (tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_audit_logs_tenant_time ON audit_logs (tenant_id, created_at DESC);

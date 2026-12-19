# RecoupOS — Multi-Industry Autonomous Revenue-Recovery GaaS OS (Nigeria)

> **The Exact Problem We Solve:** Nigerian businesses earn money on paper, then lose **15%–35%** of it in the messy gap between *work done / goods delivered* and *verified cash in the bank* (WhatsApp chaos, crooked PDFs, Excel tariffs, fake alerts, third-party cousin transfers, short-pays, and unchased deposits).

RecoupOS is architected as **One Shared Horizontal Core Engine (80%)** powering **Five Pluggable Nigerian Industry Packs (20%)**, backed by **PostgreSQL 16 ACID persistence**, **scrypt + revocable HS256 RBAC authentication**, **bounded read-through caching**, and **Gemini 4 Hydrogen (NDPA 2023 ZDR)** document extraction.

---

## Five Pluggable Nigerian Industry Packs

1. **Healthcare (`healthcare_hmo`)** — Private Hospitals, Labs & Pharmacies (HMO claims reconciliation, 60-min NHIA PA-code SLA, false missing-PA rebuttals, NHIA dossiers)
2. **Wholesale & FMCG (`wholesale_trade`)** — B2B Trade Credit, Fake WhatsApp Alert Shield, 3rd-Party OPay/Moniepoint Transfer Matching & Warehouse Credit Freeze
3. **Logistics & Ports (`logistics_ports`)** — Unclaimed Shipping-Line Container Deposits (Apapa/Tin Can), Truck Detention/Demurrage & Route Diesel Overbilling Audit
4. **Estates & Plazas (`estates_facilities`)** — Service-Charge Arrears, Band A Power/Diesel Splits & Cross-Estate Vendor Quote Benchmarks
5. **Microfinance, Asset-Finance & Schools (`credit_mfb`)** — Multilingual NPL & Tuition Restructuring with Hardcoded FCCPC / CBN Ethical Guardrails (08:00–20:00 WAT)

---

## Architecture & Production Hardening

- **Persistence & Scalability**: Pooled **PostgreSQL 16** (`pg`, ACID transactions, composite B-tree indexes, `BIGINT` kobo constraints, idempotent webhook ledger) with automatic schema migrations + async atomic JSON fallback when `DATABASE_URL` is unset.
- **API Speed & Caching**: Bounded LRU+TTL read-through cache with tag invalidation (`p50 < 1ms`, `p95 < 2ms` on cached portfolio reads), gzip/deflate compression, paginated & filterable `/entries` & `/leads` queries, and `Server-Timing` / `X-Response-Time` headers.
- **Security & RBAC**:
  - `crypto.scrypt` per-user salted password hashing + constant-time `timingSafeEqual`.
  - Signed HS256 JWT tokens backed by PostgreSQL `user_sessions` (instant server-side revocation on `/auth/logout` and `/auth/logout-all`) delivered via `HttpOnly; SameSite=Lax` cookies.
  - Strict Role-Based Access Control (`OPERATOR` vs. tenant-isolated `CLIENT_OWNER`).
  - Strict CORS origin allowlist, `helmet`, tiered rate limiting (auth, public lead form, general API), magic-byte binary upload validation (blocks disguised executables/scripts), and HMAC-SHA256 (WhatsApp) / HMAC-SHA512 (Paystack) webhook verification.
- **Observability & Operations**: Structured JSON request logs with `X-Request-Id` correlation IDs, `/api/v1/health`, `/api/v1/health/live`, `/api/v1/health/ready`, and graceful `SIGTERM`/`SIGINT` pool draining.

---

## Quick Start

```bash
# 1. Start PostgreSQL 16 via Docker
docker compose up -d

# 2. Install workspace dependencies
npm install

# 3. Run unit tests + live PostgreSQL security/RBAC/speed integration suite
npm test

# 4. Run full monorepo production build
npm run build

# 5. Start Control Plane API (port 4010) and Web App (port 3060)
npm run dev:api
npm run dev:web
```

### Seeded Sandbox Accounts (`/login`)

| Role | Email | Password | Access Scope |
| :--- | :--- | :--- | :--- |
| **Operator** | `admin@recoupos.ng` | `RecoupAdmin2026!` | Full Operator Console (all 5 packs, leads, uploads, system health) |
| **Hospital Client** | `cmd@lagosmetro.ng` | `ClientPass2026!` | Tenant-isolated `healthcare_hmo` Client Portal only |
| **Wholesale Client** | `md@danladidist.ng` | `ClientPass2026!` | Tenant-isolated `wholesale_trade` Client Portal only |

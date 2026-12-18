# RecoupOS — Multi-Industry Autonomous Revenue-Recovery GaaS OS (Nigeria)

> **The Exact Problem We Solve:** Nigerian businesses earn money on paper, then lose **15%–35%** of it in the messy gap between *work done / goods delivered* and *verified cash in the bank* (WhatsApp chaos, crooked PDFs, Excel tariffs, fake alerts, third-party cousin transfers, short-pays, and unchased deposits).

RecoupOS is architected as **One Shared Horizontal Core Engine (80%)** powering **Five Pluggable Nigerian Industry Packs (20%)**:

1. **Healthcare (`healthcare_hmo`)** — Private Hospitals, Labs & Pharmacies (HMO claims reconciliation, 60-min NHIA PA-code SLA, false missing-PA rebuttals, NHIA dossiers)
2. **Wholesale & FMCG (`wholesale_trade`)** — B2B Trade Credit, Fake WhatsApp Alert Shield, 3rd-Party OPay/Moniepoint Transfer Matching & Warehouse Credit Freeze
3. **Logistics & Ports (`logistics_ports`)** — Unclaimed Shipping-Line Container Deposits (Apapa/Tin Can), Truck Detention/Demurrage & Route Diesel Overbilling Audit
4. **Estates & Plazas (`estates_facilities`)** — Service-Charge Arrears, Band A Power/Diesel Splits & Cross-Estate Vendor Quote Benchmarks
5. **Microfinance, Asset-Finance & Schools (`credit_mfb`)** — Multilingual NPL & Tuition Restructuring with Hardcoded FCCPC / CBN Ethical Guardrails (08:00–20:00 WAT)

---

## Project Structure (Node.js + TypeScript + Next.js)

```text
RecoupOS/
├── RecoupOS.code-workspace        # Multi-folder VS Code workspace
├── docker-compose.yml             # Production PostgreSQL + pgvector & Redis
├── packages/
│   ├── core/                      # 80% Shared Horizontal Financial & Agent Engine
│   │   ├── src/kobo.ts            # Deterministic integer-kobo math (NEVER float, NEVER LLM math)
│   │   ├── src/entity-resolver.ts # Multi-signal Nigerian fuzzy name, ID & 3rd-party transfer matcher
│   │   ├── src/reconciler.ts      # Append-only additive reconciliation ledger engine
│   │   ├── src/fake-alert-guard.ts# Bank-feed cross-verifier detecting spoofed WhatsApp alerts
│   │   ├── src/sla-engine.ts      # NHIA 60-min PA timers & hardcoded FCCPC ethical guardrails
│   │   └── src/appeal-generator.ts# 2-Page Executive Leakage Report & Counterparty Appeal generator
│   └── packs/                     # 20% Pluggable Nigerian Industry Packs + realistic seed data
│       └── src/
│           ├── registry.ts        # IndustryPackRegistry
│           ├── healthcare-hmo.ts
│           ├── wholesale-trade.ts
│           ├── logistics-ports.ts
│           ├── estates-facilities.ts
│           └── credit-mfb.ts
└── apps/
    ├── api/                       # Node.js + Express Control Plane API (port 4010)
    │   └── src/
    │       ├── config/            # Typed environment settings
    │       ├── middleware/        # Error handler & request logger
    │       ├── db/schema.sql      # Production PostgreSQL + pgvector schema
    │       ├── repositories/      # Persistent workspace & NDPA audit-log store
    │       ├── agents/            # Gemini 4 Hydrogen (ZDR) extractor + WhatsApp agent runner
    │       ├── services/          # Audit & simulator business logic
    │       ├── controllers/       # Clean HTTP handlers with Zod validation
    │       └── routes/            # Versioned /api/v1 router
    └── web/                       # Next.js 15 + Tailwind Command Center UI (port 3060)
        └── src/
            ├── lib/               # Typed API client & Naira formatters
            ├── app/               # App Router pages & layout
            └── components/        # Modular CommandCenter, Sidebar, Ledger, LiveToolsPanel, Modals
```

---

## Quick Start

```bash
# 1. Install all workspace dependencies
npm install

# 2. Run deterministic core engine tests
npm test

# 3. Start API (http://localhost:4010) and Next.js Command Center (http://localhost:3060)
npm run dev:api
npm run dev:web
```

Optional: copy `.env.example` to `.env` and add `GEMINI_API_KEY` (Paid/ZDR tier) to switch the WhatsApp extractor from deterministic local parsing to live **Gemini 4 Hydrogen (`store: false`)**.

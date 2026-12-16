# IDShield Secure Identity Lab

React / Express / tRPC / Drizzle starter, adapted from the Sandbox web-db-user template.

- `pnpm dev`: development server; honors `PORT` (default 3000).
- `pnpm build` / `pnpm start`: build and serve `dist/index.js` and `dist/public/`.
- `pnpm db:migrate`: apply checked-in migrations. `pnpm db:push`: generate and apply new schema changes.
- `pnpm check` / `pnpm test`: types and application tests.

Start with the Webdev skill's default-template guide. Platform login, storage, payments and service contracts live in its shared references; read the relevant capability before extending its helper.

`server/_core/publicConfig.ts` exposes only named public runtime values. Private keys stay server-side. The platform serves managed `/manus-storage/` assets; the application does not register a second proxy.

Platform configuration is readable and editable through `webdev.config`. Default settings are initial values, not enforced constraints. The agent may modify the files, commands and configuration or follow the flexible guide for another stack.


## IDShield security lab

IDShield is a defensive cybersecurity portfolio project that demonstrates how a secure identity-authentication boundary can validate input, protect identity records, evaluate multiple factors, rate-limit repeated failures, and leave explainable audit evidence.

The project is intentionally **synthetic, non-production, and not affiliated with UIDAI**. It does not connect to Aadhaar services, accept real Aadhaar numbers, process biometrics, or store government identity data.

### Demonstrated controls

- Synthetic Aadhaar-like identifier verification with strict format validation.
- One-way identifier hashing and masked operator output.
- Constant-time comparison for demo PIN and MFA values.
- Allow, step-up, and deny risk decisions.
- In-memory repeated-failure throttling for the lab flow.
- Typed tRPC procedures with Zod validation at the API boundary.
- Drizzle schema for protected identity records, authentication events, audit logs, and security findings.
- A control matrix covering hashing, encryption, parameterized queries, audit integrity, rate limiting, and the intentional real-data block.

### Safe demo credentials

Use only the clearly synthetic values shown in the app:

- Mock identity: `4821-0937-6612`
- PIN: `1357`
- MFA code: `246810`

Any real identity number or biometric input is out of scope and should never be entered.

### Local development

```bash
pnpm install
pnpm check
pnpm test
pnpm build
pnpm dev
```

The database schema migration is generated in `drizzle/0001_abnormal_redwing.sql`. Do not run migrations against a shared production database without an isolated environment and a deliberate review of the schema.

### Security notes

The lab intentionally keeps the demo path self-contained so that a recruiter can inspect the control story without credentials or external identity services. The in-memory rate limiter is suitable only for demonstration; a production deployment would need a shared, durable limiter, secret-managed encryption keys, key rotation, secure session policy, independent audit storage, and a formal threat model.

### Portfolio positioning

> Built IDShield, a synthetic-data identity security lab demonstrating Zero Trust authentication, hashed identifiers, mock MFA, risk-based decisions, rate limiting, and tamper-evident audit evidence using React, TypeScript, Express, tRPC, Drizzle, and MySQL.

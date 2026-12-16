# IDShield Threat Model

## Scope

IDShield protects synthetic identity records and authentication decisions in a multi-tenant identity-security platform. The current build is a production-oriented reference implementation, not a certification or a UIDAI integration.

## Assets

- Hashed identity identifiers and encrypted profile payloads.
- Authentication factors and session claims.
- Tenant-scoped roles and permission decisions.
- Authentication events and append-only audit evidence.
- Security findings, remediation status, and operator exports.
- Database connection credentials and encryption keys.

## Trust boundaries

1. Browser to API: all input is untrusted and must pass schema validation.
2. API to policy engine: normalized identity context is evaluated server-side; client roles are never authoritative.
3. API to database: use ORM parameterization, tenant predicates, least-privilege credentials, and encrypted fields.
4. Operator to audit data: analysts receive masked data; administrators require explicit permission.
5. Application to infrastructure: secrets are runtime-only and never shipped to the browser bundle.

## Threats and controls

| Threat | Control | Residual risk |
|---|---|---|
| Credential stuffing | MFA, failure throttling, risk scoring, session revocation | Distributed attacks need a shared limiter and detection pipeline |
| Identifier enumeration | Uniform denial messages, masked output, hashed lookup boundary | Timing and traffic patterns need production telemetry review |
| SQL injection | Zod validation and Drizzle parameterization; no raw SQL from browser | Custom migrations still require review |
| Cross-tenant access | Tenant ID on protected records and backend policy checks | Every new query must include tenant scope |
| Audit tampering | Previous-hash and event-hash chain with independent verification | Production needs isolated append-only storage |
| Stolen session | Secure cookie contract, short-lived sessions, revocation, step-up | Platform/session configuration must be reviewed before launch |
| Secret leakage | Runtime secrets, redacted logs, no credentials in frontend | Key rotation and secret manager policy required |
| Excessive privilege | Role matrix, deny-by-default procedures, access review | Human provisioning remains an operational risk |
| Data exposure | Encryption at rest, masked UI/export, retention policy | Formal privacy review and deletion workflow required |

## Production gate

Before handling real personal data, complete an independent threat-model review, penetration test, dependency and container scan, key-management design, data-retention/deletion review, backup/restore exercise, incident-response drill, access review, and legal/privacy assessment. Never use real Aadhaar, biometric, or government identity data in this reference project without the required authorization.

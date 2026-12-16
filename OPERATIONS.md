# IDShield Operations Runbook

## Release gate

Run `pnpm check`, `pnpm test`, and `pnpm build`. Review migrations as additive changes, verify the health endpoint, inspect the security findings endpoint, and confirm that no secrets or real identity data are present in the diff. Publish only from a private canonical repository after an approved checkpoint.

## Runtime checks

The service exposes `/api/health` for process readiness. Production monitoring should also track authentication denial rate, step-up rate, rate-limit events, audit-chain verification failures, database connection failures, queue latency, and security-finding drift. Logs must contain request IDs and whitelisted error codes, never tokens, PINs, MFA codes, raw identifiers, SQL parameters, or full emails.

## Incident response

1. Contain: revoke affected sessions and API keys, disable the impacted tenant or integration, and preserve audit evidence.
2. Investigate: correlate request IDs, audit hashes, risk decisions, and deployment versions.
3. Eradicate: rotate compromised secrets and encryption keys, patch the vulnerable path, and review access grants.
4. Recover: restore from a verified backup, replay only reviewed migrations, and monitor for recurrence.
5. Learn: update the threat model, tests, detection rules, and operator runbook.

## Database changes

Use deterministic additive migrations. Never run destructive DDL or test writes against the shared managed database without an isolated environment and explicit review. A migration is complete only after it succeeds, its version is recorded, and application readiness confirms the expected schema.

# IDShield Secure Identity Lab — Requirements

## Product purpose

IDShield is a defensive cybersecurity portfolio project that demonstrates secure identity authentication and database-security controls using synthetic data only. It is an educational lab, not a production identity provider and not affiliated with UIDAI.

## Required capabilities

- Mock Aadhaar-like identity enrollment and lookup using clearly synthetic identifiers.
- Secure authentication simulation with password verification, mock MFA, session-safe behavior, failure states, and risk decisions.
- One-way hashed identifiers, encrypted-profile placeholders, and masked values in the interface.
- Role-aware views for administrator, security analyst, and standard user concepts.
- Parameterized-query and validated-input demonstrations; never accept raw SQL from the browser.
- Tamper-evident audit events with event hashes and previous-hash chaining.
- Repeated-failure rate-limiting demonstration.
- Database security checks for exposed fields, weak credentials, excessive permissions, unsafe queries, and missing audit coverage.
- Educational dashboard with control health, recent threat events, findings, and remediation guidance.
- Responsible-use copy stating that data is synthetic, defensive, non-production, and not a UIDAI integration.

## Safety boundaries

- Never collect, store, or transmit real Aadhaar numbers, biometric data, OTPs, government identity data, or UIDAI credentials.
- Use only clearly fake identifiers and demo credentials.
- Do not imply government affiliation, official verification, or production readiness.
- Keep all security claims framed as demonstrations and recommended controls.

## Success criteria

- A recruiter can understand the security story within one minute.
- The user can run a visible mock verification flow and see an allow/step-up/deny decision.
- The dashboard exposes why each decision happened without revealing sensitive values.
- The codebase shows security-minded schema, validation, logging, rate limiting, and documentation.
- The project builds successfully and exposes a valid `/manus-routes.json` manifest.

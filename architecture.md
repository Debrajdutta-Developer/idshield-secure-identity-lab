

## Production hardening layer

The hardened reference includes tenant ownership columns on protected data, a backend role-permission matrix, request IDs, baseline browser security headers, a deterministic additive migration, and a hash-chain utility that can be independently verified. The UI continues to show only masked synthetic values.

The role model is deny-by-default: administrators manage tenants and findings; security analysts verify identities and read findings; auditors read/export masked evidence; standard users can only run the permitted verification flow. Frontend role labels are informational; authorization belongs in backend procedures.

The operational boundary is explicit. Redis-backed distributed throttling, managed key storage, independent append-only audit storage, production session policy, external monitoring, formal privacy review, penetration testing, and backup/restore drills are launch gates rather than claims of the current demo. Real Aadhaar, biometrics, and UIDAI credentials are never accepted by this project.

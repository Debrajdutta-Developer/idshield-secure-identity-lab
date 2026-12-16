# Security Notes

IDShield is a controlled educational lab. The API accepts only a synthetic identifier format and validates it with Zod before any decision logic runs. It hashes the normalized identifier before comparison and masks the suffix in the returned response.

The demo PIN and MFA code are compared through a constant-time digest comparison. They are not secrets and must never be reused in a real system. The in-memory rate limiter demonstrates the control boundary but is not a distributed production implementation.

The database model is intentionally defensive: raw identifiers are not represented as a plaintext column, profile data is represented as an encrypted blob, and audit records have `prevHash` and `eventHash` fields for tamper-evidence checks. A production system would additionally require a key-management service, envelope encryption, independent audit storage, retention rules, access reviews, monitoring, and a formal privacy/legal review.

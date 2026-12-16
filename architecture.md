# IDShield Secure Identity Lab — Architecture & Design

## Architecture

- **Frontend:** React + TypeScript + Vite, using the initialized Webdev starter and local UI primitives.
- **API:** Express + tRPC with Zod input validation. The demo verification endpoint performs normalized-input validation, one-way identifier hashing, constant-time credential comparison, in-memory rate limiting, risk scoring, and audit-event generation.
- **Database:** Managed MySQL through Drizzle ORM. The schema models protected identity records, authentication events, tamper-evident audit logs, and security findings. Database writes are intentionally isolated from the public demo path until migration and test environments are configured.
- **Security boundary:** No real Aadhaar, biometric, UIDAI, or government authentication data is accepted. All demo identities are synthetic and masked.
- **Routes:** `/` is the dashboard; `/api/trpc/*` serves typed API procedures; `/api/health` is the readiness endpoint; `/manus-routes.json` is the route manifest.

## Design direction

Three possible styles considered:

1. **SOC command deck** — dark operational dashboard with crisp telemetry and alert accents (0.72).
2. **Government-service minimalism** — white compliance portal with formal blue and restrained tables (0.18).
3. **Research notebook** — warm off-white technical lab with annotations and dense evidence cards (0.10).

Chosen: **SOC command deck**.

### Design movement

Contemporary security operations interface: calm, high-signal, and evidence-led rather than theatrical “hacker” styling.

### Core principles

- Make security status legible at a glance.
- Use color only for state, severity, and action.
- Keep sensitive-looking values masked and explain the control behind them.
- Prefer evidence cards and short operator notes over decorative filler.

### Color philosophy

Deep navy and charcoal create a quiet operations-room base. Electric cyan marks verified controls and trusted flows. Amber signals review and step-up decisions. Coral-red is reserved for deny, failure, and unresolved findings. A muted lime accent marks healthy controls without making the interface feel gamified.

### Layout paradigm

A persistent left rail anchors the product identity while the main canvas behaves like a briefing wall: a compact command strip, a large verification surface, and a lower evidence band. The main action is always visible rather than hidden behind a centered card grid.

### Signature elements

- A slim “control health” rail with tiny status dots.
- Hash-chain and shield motifs paired with monospace metadata.
- A bright cyan verification trace that visually separates decision logic from raw identity input.

### Interaction philosophy

The interface should feel like a safe lab console. Every action returns a visible reason, trace ID, and control state. Demo credentials are shown as safe test values; nothing looks like a request for real government data.

### Animation

Use short 150–220ms ease-out transitions for cards, status changes, and tab movement. Avoid looping animation except a subtle pulse on the live lab indicator. No noisy scanning effects.

### Typography system

Use system sans for headings and body text, with a compact monospace face for hashes, IDs, timestamps, and code-like security labels. Headlines are sentence case, direct, and compact. Metadata is uppercase with increased tracking.

### Brand essence

A safe, explainable identity-security lab for demonstrating how authentication telemetry becomes a defensible decision. Personality: precise, calm, accountable.

### Brand voice

Direct and transparent. CTAs say what will happen, and security notes state what the product does not do.

- “Run a synthetic verification”
- “Every decision leaves evidence”

### Wordmark & logo

A compact shield outline intersected by a short hash-chain line; the wordmark uses “ID” in cyan and “Shield” in white. The first implementation uses the shield/hash visual language through icons and text.

### Signature brand color

Electric cyan `#57D9FF`, used sparingly for verified states, focus rings, and the active navigation edge.

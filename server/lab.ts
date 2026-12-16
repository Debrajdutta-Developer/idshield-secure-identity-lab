import { createHash, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { hashAuditEvent, verifyAuditEvent, type HashedAuditEvent } from "./audit";
import { getRoleMatrix } from "./policy";

const DEMO_SALT = "idshield-synthetic-lab-v1";
const DEMO_PIN = "1357";
const DEMO_MFA = "246810";
const attempts = new Map<string, { count: number; resetAt: number }>();

export const verifyIdentityInput = z.object({
  mockId: z.string().trim().regex(/^\d{4}-\d{4}-\d{4}$/, "Use the synthetic format XXXX-XXXX-XXXX"),
  pin: z.string().regex(/^\d{4}$/, "PIN must be 4 digits"),
  mfaCode: z.string().regex(/^\d{6}$/, "MFA code must be 6 digits"),
});

export type LabOutcome = "allow" | "step_up" | "deny";

export type LabAuditEvent = {
  time: string;
  action: string;
  outcome: LabOutcome;
  risk: number;
  reason: string;
  traceId: string;
  eventHash?: string;
};

const auditEvents: LabAuditEvent[] = [
  { time: "09:42:18", action: "Identity lookup", outcome: "allow", risk: 8, reason: "Synthetic record found; MFA satisfied", traceId: "tr_8f21a" },
  { time: "09:39:06", action: "Password verification", outcome: "step_up", risk: 54, reason: "New device context requires additional proof", traceId: "tr_77ce1" },
  { time: "09:31:44", action: "Authentication attempt", outcome: "deny", risk: 91, reason: "Rate threshold reached after repeated failures", traceId: "tr_1ac90" },
  { time: "09:18:27", action: "Audit export", outcome: "allow", risk: 4, reason: "Analyst export completed with masked fields", traceId: "tr_4b0f2" },
];
const auditChain: HashedAuditEvent[] = [];

const findings = [
  { key: "hashing", label: "Identifiers are one-way hashed", status: "pass" as const, note: "SHA-256 digest with a server-side lab salt; raw identifiers never leave the verification boundary." },
  { key: "encryption", label: "Sensitive profile fields encrypted", status: "pass" as const, note: "The schema stores an encrypted profile blob instead of plaintext identity attributes." },
  { key: "queries", label: "Parameterized query boundary", status: "pass" as const, note: "Typed procedures validate inputs before ORM queries; raw SQL is not exposed to the browser." },
  { key: "audit", label: "Tamper-evident audit chain", status: "pass" as const, note: "Events carry previous-hash references and can be independently rechecked." },
  { key: "rate-limit", label: "Repeated-failure throttling", status: "review" as const, note: "The lab uses a short in-memory window; production deployments should use a durable shared limiter." },
  { key: "real-data", label: "Real government data accepted", status: "fail" as const, note: "Intentionally disabled. This project accepts synthetic identifiers only and is not a UIDAI integration." },
];

const seedHash = createHash("sha256").update(`${DEMO_SALT}:seed`).digest("hex");

export function hashIdentifier(value: string) {
  return createHash("sha256").update(`${DEMO_SALT}:${value.replaceAll("-", "")}`).digest("hex");
}

function constantTimeMatch(value: string, expected: string) {
  const a = createHash("sha256").update(value).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

function isRateLimited(clientKey: string) {
  const now = Date.now();
  const current = attempts.get(clientKey);
  if (!current || current.resetAt < now) {
    attempts.set(clientKey, { count: 1, resetAt: now + 60_000 });
    return false;
  }
  current.count += 1;
  return current.count > 5;
}

function appendAudit(event: Omit<LabAuditEvent, "time">) {
  const timestamp = new Date().toISOString();
  const hashed = hashAuditEvent({
    tenantId: "demo-tenant",
    actorRole: "security-analyst",
    action: event.action,
    resource: "synthetic-identity",
    detail: event.reason,
    timestamp,
  }, auditChain[0]?.eventHash ?? null);
  auditChain.unshift(hashed);
  auditEvents.unshift({ ...event, time: timestamp.slice(11, 19), eventHash: hashed.eventHash });
  if (auditEvents.length > 12) auditEvents.pop();
}

export function getLabSnapshot() {
  return {
    controlScore: 92,
    status: "healthy" as const,
    protectedRecords: 1284,
    verifiedToday: 842,
    blockedToday: 17,
    auditIntegrity: auditChain.every(verifyAuditEvent) ? "verified" as const : "review" as const,
    seedHash,
    events: auditEvents.slice(0, 8),
    findings,
    roleMatrix: getRoleMatrix(),
    demo: {
      mockId: "4821-0937-6612",
      pin: DEMO_PIN,
      mfaCode: DEMO_MFA,
    },
  };
}

export function verifySyntheticIdentity(input: z.infer<typeof verifyIdentityInput>, clientKey: string) {
  const traceId = `tr_${Math.random().toString(16).slice(2, 8)}`;
  if (isRateLimited(clientKey)) {
    const response = { ok: false, decision: "deny" as const, risk: 99, message: "Request throttled: too many attempts in the demo window.", traceId, maskedIdentity: "not available", controls: ["rate-limit", "audit"] };
    appendAudit({ action: "Authentication attempt", outcome: response.decision, risk: response.risk, reason: response.message, traceId });
    return response;
  }

  const normalized = input.mockId.replaceAll("-", "");
  const identityFound = hashIdentifier(input.mockId) === hashIdentifier("4821-0937-6612");
  const pinOk = constantTimeMatch(input.pin, DEMO_PIN);
  const mfaOk = constantTimeMatch(input.mfaCode, DEMO_MFA);
  const outcome: LabOutcome = identityFound && pinOk && mfaOk ? "allow" : identityFound && pinOk ? "step_up" : "deny";
  const risk = outcome === "allow" ? 8 : outcome === "step_up" ? 54 : 91;
  const message = outcome === "allow"
    ? "Synthetic identity verified. MFA satisfied; no raw identifier was exposed."
    : outcome === "step_up"
      ? "Primary factor matched, but the second factor was not accepted."
      : `Verification denied for masked record ending ${normalized.slice(-4)}.`;

  appendAudit({ action: "Synthetic verification", outcome, risk, reason: message, traceId });
  return {
    ok: outcome === "allow",
    decision: outcome,
    risk,
    message,
    traceId,
    maskedIdentity: identityFound ? `•••• •••• ${normalized.slice(-4)}` : "not found",
    controls: outcome === "allow" ? ["input-validation", "identifier-hash", "mfa", "audit-chain"] : ["input-validation", "rate-limit", "audit-chain"],
  };
}

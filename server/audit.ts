import { createHash } from "node:crypto";

export type AuditPayload = {
  tenantId: string;
  actorRole: string;
  action: string;
  resource: string;
  detail: string;
  timestamp: string;
};

export type HashedAuditEvent = AuditPayload & {
  prevHash: string | null;
  eventHash: string;
};

export function hashAuditEvent(payload: AuditPayload, prevHash: string | null): HashedAuditEvent {
  const canonical = JSON.stringify({ ...payload, prevHash });
  const eventHash = createHash("sha256").update(canonical).digest("hex");
  return { ...payload, prevHash, eventHash };
}

export function verifyAuditEvent(event: HashedAuditEvent) {
  const { eventHash, ...payload } = event;
  return hashAuditEvent(payload, event.prevHash).eventHash === eventHash;
}

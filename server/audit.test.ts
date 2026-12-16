import { describe, expect, it } from "vitest";
import { hashAuditEvent, verifyAuditEvent } from "./audit";

describe("tamper-evident audit events", () => {
  it("links events to the previous hash and verifies the chain", () => {
    const first = hashAuditEvent({
      tenantId: "tenant-a",
      actorRole: "security_analyst",
      action: "identity.verify",
      resource: "synthetic-identity",
      detail: "allow",
      timestamp: "2026-01-01T00:00:00.000Z",
    }, null);
    const second = hashAuditEvent({
      tenantId: "tenant-a",
      actorRole: "security_analyst",
      action: "audit.read",
      resource: "audit-log",
      detail: "masked read",
      timestamp: "2026-01-01T00:01:00.000Z",
    }, first.eventHash);

    expect(first.prevHash).toBeNull();
    expect(second.prevHash).toBe(first.eventHash);
    expect(verifyAuditEvent(first)).toBe(true);
    expect(verifyAuditEvent(second)).toBe(true);
  });

  it("detects a changed audit detail", () => {
    const event = hashAuditEvent({
      tenantId: "tenant-a",
      actorRole: "auditor",
      action: "audit.export",
      resource: "audit-log",
      detail: "masked export",
      timestamp: "2026-01-01T00:00:00.000Z",
    }, null);

    expect(verifyAuditEvent({ ...event, detail: "raw export" })).toBe(false);
  });
});

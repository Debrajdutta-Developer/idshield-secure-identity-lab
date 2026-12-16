import { describe, expect, it } from "vitest";
import { can, getRoleMatrix } from "./policy";

describe("role permission policy", () => {
  it("keeps administrative permissions separate from analyst access", () => {
    expect(can("security_analyst", "identity:verify")).toBe(true);
    expect(can("security_analyst", "tenant:manage")).toBe(false);
    expect(can("admin", "tenant:manage")).toBe(true);
  });

  it("lets auditors read and export evidence without changing findings", () => {
    expect(can("auditor", "audit:read")).toBe(true);
    expect(can("auditor", "audit:export")).toBe(true);
    expect(can("auditor", "findings:write")).toBe(false);
  });

  it("exposes a reviewable matrix for the operator UI", () => {
    const matrix = getRoleMatrix();
    expect(matrix.map(entry => entry.role)).toEqual(["admin", "security_analyst", "auditor", "user"]);
    expect(matrix.find(entry => entry.role === "user")?.permissions).toEqual(["identity:verify"]);
  });
});

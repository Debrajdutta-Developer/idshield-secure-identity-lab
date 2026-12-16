import { describe, expect, it } from "vitest";
import { verifySyntheticIdentity } from "./lab";

describe("synthetic identity verification", () => {
  it("allows the documented safe demo credentials", () => {
    const result = verifySyntheticIdentity(
      { mockId: "4821-0937-6612", pin: "1357", mfaCode: "246810" },
      "test-allow",
    );

    expect(result.ok).toBe(true);
    expect(result.decision).toBe("allow");
    expect(result.risk).toBeLessThan(20);
    expect(result.maskedIdentity).toBe("•••• •••• 6612");
  });

  it("requires step-up when the primary factor matches but MFA fails", () => {
    const result = verifySyntheticIdentity(
      { mockId: "4821-0937-6612", pin: "1357", mfaCode: "000000" },
      "test-step-up",
    );

    expect(result.ok).toBe(false);
    expect(result.decision).toBe("step_up");
    expect(result.controls).toContain("audit-chain");
  });

  it("denies invalid identity input without exposing a raw record", () => {
    const result = verifySyntheticIdentity(
      { mockId: "1111-2222-3333", pin: "9999", mfaCode: "000000" },
      "test-deny",
    );

    expect(result.ok).toBe(false);
    expect(result.decision).toBe("deny");
    expect(result.maskedIdentity).toBe("not found");
    expect(result.message).toContain("3333");
  });
});

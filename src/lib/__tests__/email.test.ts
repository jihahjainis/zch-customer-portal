import { describe, expect, it } from "vitest";
import { maskEmail } from "@/lib/email";

describe("maskEmail", () => {
  it("replaces the local part with bullets, keeping the domain", () => {
    expect(maskEmail("janet.weaver@reqres.in")).toBe(
      "••••••••••••@reqres.in"
    );
  });

  it("masks the whole string when there's no @", () => {
    expect(maskEmail("notanemail")).toBe("•".repeat("notanemail".length));
  });
});

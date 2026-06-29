import { describe, expect, it } from "vitest";
import {
  getPasswordChecks,
  getPasswordStrength,
  isPasswordValid,
} from "@kawaii/core/auth/password-strength";

describe("password-strength", () => {
  it("validates password requirements", () => {
    expect(isPasswordValid("short")).toBe(false);
    expect(isPasswordValid("password")).toBe(false);
    expect(isPasswordValid("password1")).toBe(true);
  });

  it("reports strength levels", () => {
    expect(getPasswordStrength("")).toBe("empty");
    expect(getPasswordStrength("abc")).toBe("weak");
    expect(getPasswordStrength("password1")).toBe("fair");
    expect(getPasswordStrength("password12345")).toBe("strong");
  });

  it("tracks individual checks", () => {
    expect(getPasswordChecks("pass1")).toEqual({
      minLength: false,
      hasLetter: true,
      hasNumber: true,
    });
  });
});

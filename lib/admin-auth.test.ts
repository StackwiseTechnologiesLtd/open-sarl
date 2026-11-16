import { describe, expect, it, vi } from "vitest";
import { authenticator } from "otplib";
import { isAdminProtectedPath, safeAdminReturnPath } from "@/lib/admin-paths";
import { createAdminSessionValue, verifyAdminSessionValue } from "@/lib/admin-session";
import { verifyAdminOtp } from "@/lib/admin-totp";

describe("admin paths", () => {
  it("protects branding and documents", () => {
    expect(isAdminProtectedPath("/fr/branding")).toBe(true);
    expect(isAdminProtectedPath("/en/documents/compose")).toBe(true);
    expect(isAdminProtectedPath("/fr/portfolio")).toBe(false);
    expect(isAdminProtectedPath("/fr/admin/login")).toBe(false);
  });

  it("sanitizes return URLs", () => {
    expect(safeAdminReturnPath("/fr/branding#documents", "fr")).toBe("/fr/branding#documents");
    expect(safeAdminReturnPath("https://evil.test", "fr")).toBe("/fr/branding");
    expect(safeAdminReturnPath("/en/branding", "fr")).toBe("/fr/branding");
  });
});

describe("admin session", () => {
  it("creates and verifies a signed session", async () => {
    vi.stubEnv("ADMIN_SESSION_SECRET", "test-secret-minimum-32-characters-long");
    vi.stubEnv("NODE_ENV", "test");

    const token = await createAdminSessionValue();
    expect(token).toBeTruthy();
    if (!token) throw new Error("expected token");
    await expect(verifyAdminSessionValue(token)).resolves.toBe(true);
    await expect(verifyAdminSessionValue("bad.token")).resolves.toBe(false);

    vi.unstubAllEnvs();
  });
});

describe("admin totp", () => {
  it("accepts a valid code for the configured secret", () => {
    vi.stubEnv("ADMIN_TOTP_SECRET", "JBSWY3DPEHPK3PXP");
    const code = authenticator.generate("JBSWY3DPEHPK3PXP");
    expect(verifyAdminOtp(code)).toBe(true);
    expect(verifyAdminOtp("000000")).toBe(false);
    vi.unstubAllEnvs();
  });
});
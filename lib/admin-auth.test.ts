import { describe, expect, it, vi } from "vitest";
import { authenticator } from "otplib";
import { isAdminProtectedPath, safeAdminReturnPath } from "@/lib/admin-paths";
import { createAdminSessionValue, verifyAdminSessionValue } from "@/lib/admin-session";
import { verifyAdminOtp } from "@/lib/admin-totp";

describe("admin paths", () => {
  it("protects admin area except login", () => {
    expect(isAdminProtectedPath("/fr/admin/branding")).toBe(true);
    expect(isAdminProtectedPath("/en/admin/documents/compose")).toBe(true);
    expect(isAdminProtectedPath("/fr/admin")).toBe(true);
    expect(isAdminProtectedPath("/fr/portfolio")).toBe(false);
    expect(isAdminProtectedPath("/fr/branding")).toBe(false);
    expect(isAdminProtectedPath("/fr/admin/login")).toBe(false);
  });

  it("sanitizes return URLs", () => {
    expect(safeAdminReturnPath("/fr/admin/branding#documents", "fr")).toBe("/fr/admin/branding#documents");
    expect(safeAdminReturnPath("https://evil.test", "fr")).toBe("/fr/admin/branding");
    expect(safeAdminReturnPath("/en/admin/branding", "fr")).toBe("/fr/admin/branding");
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
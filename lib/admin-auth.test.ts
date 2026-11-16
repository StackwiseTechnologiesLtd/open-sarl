import { describe, expect, it, vi } from "vitest";
import { contactEmail } from "@/lib/site";
import { isAdminProtectedPath, safeAdminReturnPath } from "@/lib/admin-paths";
import { getAdminAllowedEmails, isAdminEmailAllowed, normalizeAdminEmail } from "@/lib/admin-allowlist";
import {
  createAdminOtpChallengeValue,
  verifyAdminOtpChallenge,
} from "@/lib/admin-email-otp";
import { createAdminSessionValue, verifyAdminSessionValue } from "@/lib/admin-session";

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

describe("admin allowlist", () => {
  it("normalizes and checks allowed emails", () => {
    vi.stubEnv("ADMIN_ALLOWED_EMAILS", "Team@Example.com, other@test.io");
    vi.stubEnv("NODE_ENV", "test");
    expect(normalizeAdminEmail("  Team@Example.com ")).toBe("team@example.com");
    expect(getAdminAllowedEmails()).toEqual(["team@example.com", "other@test.io"]);
    expect(isAdminEmailAllowed("team@example.com")).toBe(true);
    expect(isAdminEmailAllowed("nope@test.io")).toBe(false);
    vi.unstubAllEnvs();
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

describe("admin email otp", () => {
  it("issues and verifies a challenge for the same email and code", async () => {
    vi.stubEnv("ADMIN_SESSION_SECRET", "test-secret-minimum-32-characters-long");
    vi.stubEnv("ADMIN_ALLOWED_EMAILS", contactEmail);
    vi.stubEnv("NODE_ENV", "test");

    const code = "482910";
    const challenge = await createAdminOtpChallengeValue(contactEmail, code);
    expect(challenge).toBeTruthy();
    if (!challenge) throw new Error("expected challenge");

    await expect(verifyAdminOtpChallenge(challenge, contactEmail, code)).resolves.toBe(true);
    await expect(verifyAdminOtpChallenge(challenge, contactEmail, "000000")).resolves.toBe(false);
    await expect(verifyAdminOtpChallenge(challenge, "other@example.com", code)).resolves.toBe(false);

    vi.unstubAllEnvs();
  });
});
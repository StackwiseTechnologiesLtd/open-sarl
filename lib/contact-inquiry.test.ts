import { describe, expect, it } from "vitest";
import { parseContactInquiry } from "./contact-inquiry";

describe("parseContactInquiry", () => {
  const base = {
    locale: "fr",
    kind: "publicProgram",
    name: "Marie Kabila",
    organization: "Ministère",
    email: "marie@example.gov",
    phone: "+243",
    message: "Nous cherchons un appui pour structurer un programme corridor sur 18 mois.",
  };

  it("accepts valid payloads", () => {
    const result = parseContactInquiry(base);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.kind).toBe("publicProgram");
    }
  });

  it("rejects short messages", () => {
    const result = parseContactInquiry({ ...base, message: "too short" });
    expect(result).toEqual({ ok: false, error: "invalid_message" });
  });

  it("silently accepts honeypot spam", () => {
    const result = parseContactInquiry({ ...base, companyWebsite: "https://spam.test" });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.data.email).toBe("bot@invalid.invalid");
  });
});
import { describe, expect, it } from "vitest";
import { validateComposeFields } from "@/lib/mail/compose-validate";

describe("validateComposeFields", () => {
  it("requires valid recipients", () => {
    expect(validateComposeFields("", "Hello", "<p>Body</p>")).toBe("invalid_to");
    expect(validateComposeFields("bad", "Hello", "<p>Body</p>")).toBe("invalid_to");
  });

  it("requires subject and non-empty body", () => {
    expect(validateComposeFields("a@b.co", "", "<p>x</p>")).toBe("missing_subject");
    expect(validateComposeFields("a@b.co", "Hi", "<p></p>")).toBe("missing_body");
  });

  it("accepts a complete message", () => {
    expect(validateComposeFields("a@b.co", "Hi", "<p>Thanks</p>")).toBeNull();
  });
});
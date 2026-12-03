import { describe, expect, it } from "vitest";
import { defaultMailTemplates } from "@/lib/mail/templates";
import { isBuiltinSignatureId } from "@/lib/mail/signature-ids";

describe("mail signatures", () => {
  it("flags built-in signature ids", () => {
    expect(isBuiltinSignatureId("sig-open-fr")).toBe(true);
    expect(isBuiltinSignatureId("custom-id")).toBe(false);
  });

  it("ships default body templates", () => {
    const tpl = defaultMailTemplates.filter((t) => t.kind === "template");
    expect(tpl.length).toBeGreaterThan(0);
  });
});
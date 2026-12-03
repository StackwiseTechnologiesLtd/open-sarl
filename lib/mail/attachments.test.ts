import { describe, expect, it } from "vitest";
import { parseOutboundAttachments, validateAttachmentMeta } from "@/lib/mail/attachments";

describe("mail attachments", () => {
  it("accepts empty outbound list", () => {
    expect(parseOutboundAttachments(undefined)).toEqual([]);
  });

  it("rejects bad attachment payload", () => {
    expect(parseOutboundAttachments({})).toBeNull();
  });

  it("blocks dangerous extensions", () => {
    expect(validateAttachmentMeta("virus.exe", "application/octet-stream", 100)).toBe("extension_blocked");
  });
});
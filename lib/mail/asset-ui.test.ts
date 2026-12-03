import { describe, expect, it } from "vitest";
import {
  canQuickViewMailAsset,
  getMailAssetUiKind,
  isMailAttachmentRow,
  isMailGalleryImage,
} from "@/lib/mail/asset-ui";

describe("mail asset-ui", () => {
  it("classifies mime types", () => {
    expect(getMailAssetUiKind("application/pdf")).toBe("pdf");
    expect(getMailAssetUiKind("image/png")).toBe("image");
    expect(getMailAssetUiKind("video/mp4")).toBe("video");
    expect(getMailAssetUiKind("audio/mpeg")).toBe("audio");
    expect(getMailAssetUiKind("application/zip")).toBe("file");
  });

  it("splits gallery vs list", () => {
    const image = { mimeType: "image/jpeg", filename: "a.jpg" };
    const pdf = { mimeType: "application/pdf", filename: "b.pdf" };
    expect(isMailGalleryImage(image)).toBe(true);
    expect(isMailAttachmentRow(image)).toBe(false);
    expect(isMailGalleryImage(pdf)).toBe(false);
    expect(isMailAttachmentRow(pdf)).toBe(true);
  });

  it("quick view allowed kinds", () => {
    expect(canQuickViewMailAsset("image/png")).toBe(true);
    expect(canQuickViewMailAsset("application/zip")).toBe(false);
  });
});
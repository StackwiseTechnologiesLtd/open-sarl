export type MailAssetUiKind = "pdf" | "image" | "video" | "audio" | "file";

export type MailAssetLike = {
  mimeType: string;
  filename: string;
};

export function getMailAssetUiKind(contentType: string): MailAssetUiKind {
  const mime = (contentType || "").toLowerCase();
  if (mime === "application/pdf") return "pdf";
  if (mime.startsWith("image/")) return "image";
  if (mime.startsWith("video/")) return "video";
  if (mime.startsWith("audio/")) return "audio";
  return "file";
}

export function isMailGalleryImage(asset: MailAssetLike): boolean {
  return getMailAssetUiKind(asset.mimeType) === "image";
}

/** Row list: everything except images (images use the gallery strip). */
export function isMailAttachmentRow(asset: MailAssetLike): boolean {
  return !isMailGalleryImage(asset);
}

export function canQuickViewMailAsset(contentType: string): boolean {
  const k = getMailAssetUiKind(contentType);
  return k === "pdf" || k === "image" || k === "video" || k === "audio";
}

export function displayMailAssetName(filename: string): string {
  if (filename.length > 48) return `${filename.slice(0, 45)}…`;
  return filename;
}
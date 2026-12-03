export type MailAttachment = {
  filename: string;
  mimeType: string;
  size: number;
  contentBase64?: string;
};

export type OutboundAttachmentInput = {
  filename: string;
  mimeType: string;
  contentBase64: string;
};

/** Raw bytes cap per file when sending (Cloudflare total message ≤ 25 MiB). */
export const SEND_MAX_FILE_BYTES = 18 * 1024 * 1024;
export const SEND_MAX_ATTACHMENTS = 10;
export const STORE_MAX_INBOUND_BYTES = 4 * 1024 * 1024;

const DANGEROUS_EXT = [".exe", ".bat", ".cmd", ".scr", ".vbs", ".js", ".msi", ".com"];

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "application/pdf",
  "text/plain",
  "text/csv",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/zip",
  "application/octet-stream",
]);

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1);
  return `${parseFloat((bytes / k ** i).toFixed(1))} ${sizes[i]}`;
}

export function validateAttachmentMeta(filename: string, mimeType: string, size: number): string | null {
  const name = filename.trim();
  if (!name) return "empty_filename";
  if (size <= 0) return "empty_file";
  if (size > SEND_MAX_FILE_BYTES) return "file_too_large";
  const lower = name.toLowerCase();
  if (DANGEROUS_EXT.some((ext) => lower.endsWith(ext))) return "extension_blocked";
  const mime = (mimeType || "application/octet-stream").toLowerCase();
  if (!ALLOWED_MIME.has(mime)) return "mime_not_allowed";
  return null;
}

export function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64.replace(/\s/g, ""));
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

export function bytesToBase64(bytes: ArrayBuffer | Uint8Array): string {
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < view.length; i += chunk) {
    binary += String.fromCharCode(...view.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export function parseOutboundAttachments(raw: unknown): OutboundAttachmentInput[] | null {
  if (raw === undefined || raw === null) return [];
  if (!Array.isArray(raw)) return null;
  const out: OutboundAttachmentInput[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") return null;
    const o = item as Record<string, unknown>;
    const filename = typeof o.filename === "string" ? o.filename : "";
    const mimeType = typeof o.mimeType === "string" ? o.mimeType : "application/octet-stream";
    const contentBase64 = typeof o.contentBase64 === "string" ? o.contentBase64 : "";
    if (!filename || !contentBase64) return null;
    const err = validateAttachmentMeta(filename, mimeType, base64ByteLength(contentBase64));
    if (err) return null;
    out.push({ filename, mimeType, contentBase64 });
    if (out.length > SEND_MAX_ATTACHMENTS) return null;
  }
  return out;
}

function base64ByteLength(b64: string): number {
  const clean = b64.replace(/\s/g, "");
  const pad = clean.endsWith("==") ? 2 : clean.endsWith("=") ? 1 : 0;
  return Math.floor((clean.length * 3) / 4) - pad;
}

export function totalOutboundBytes(attachments: OutboundAttachmentInput[]): number {
  return attachments.reduce((n, a) => n + base64ByteLength(a.contentBase64), 0);
}

export function attachmentsForStorage(
  attachments: OutboundAttachmentInput[],
  keepContent: boolean,
): MailAttachment[] {
  return attachments.map((a) => {
    const size = base64ByteLength(a.contentBase64);
    return {
      filename: a.filename,
      mimeType: a.mimeType,
      size,
      contentBase64: keepContent ? a.contentBase64 : undefined,
    };
  });
}
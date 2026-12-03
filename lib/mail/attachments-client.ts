import {
  bytesToBase64,
  validateAttachmentMeta,
  SEND_MAX_ATTACHMENTS,
  SEND_MAX_FILE_BYTES,
  totalOutboundBytes,
  type OutboundAttachmentInput,
} from "@/lib/mail/attachments";

export async function fileToOutboundAttachment(
  file: File,
): Promise<OutboundAttachmentInput | { error: string }> {
  const err = validateAttachmentMeta(file.name, file.type || "application/octet-stream", file.size);
  if (err) return { error: err };
  const buffer = await file.arrayBuffer();
  return {
    filename: file.name,
    mimeType: file.type || "application/octet-stream",
    contentBase64: bytesToBase64(new Uint8Array(buffer)),
  };
}

export function canAddMoreAttachments(currentCount: number, adding: number): boolean {
  return currentCount + adding <= SEND_MAX_ATTACHMENTS;
}

export function attachmentsTotalValid(items: OutboundAttachmentInput[]): boolean {
  return totalOutboundBytes(items) <= SEND_MAX_FILE_BYTES;
}
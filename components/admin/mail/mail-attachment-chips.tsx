"use client";

import type { MailAttachment } from "@/lib/mail/attachments";
import { formatFileSize } from "@/lib/mail/attachments";
import type { MailUiCopy } from "@/lib/mail/ui-copy";

export type ComposeAttachmentDraft = {
  id: string;
  filename: string;
  mimeType: string;
  contentBase64: string;
  size: number;
};

type ChipListProps = {
  copy: MailUiCopy;
  items: ComposeAttachmentDraft[];
  onRemove?: (id: string) => void;
  variant?: "compose" | "read";
};

function downloadDataUrl(att: MailAttachment): string | null {
  if (!att.contentBase64) return null;
  const mime = att.mimeType || "application/octet-stream";
  return `data:${mime};base64,${att.contentBase64}`;
}

export function MailAttachmentChips({ copy, items, onRemove, variant = "compose" }: ChipListProps) {
  if (!items.length) return null;

  return (
    <ul className={`admin-mail-attachments admin-mail-attachments--${variant}`}>
      {items.map((item) => {
        const readItem = item as MailAttachment;
        const href = variant === "read" ? downloadDataUrl(readItem) : undefined;
        return (
          <li key={"id" in item ? item.id : `${item.filename}-${item.size}`} className="admin-mail-attachment-chip">
            {href ? (
              <a className="admin-mail-attachment-link" href={href} download={item.filename}>
                <span className="admin-mail-attachment-name">{item.filename}</span>
                <span className="admin-mail-attachment-size">{formatFileSize(item.size)}</span>
              </a>
            ) : (
              <span className="admin-mail-attachment-link admin-mail-attachment-link--static">
                <span className="admin-mail-attachment-name">{item.filename}</span>
                <span className="admin-mail-attachment-size">{formatFileSize(item.size)}</span>
              </span>
            )}
            {onRemove && "id" in item ? (
              <button
                type="button"
                className="admin-mail-attachment-remove"
                aria-label={`${copy.removeAttachment}: ${item.filename}`}
                onClick={() => onRemove(item.id)}
              >
                ×
              </button>
            ) : null}
            {variant === "read" && !href ? (
              <span className="admin-mail-attachment-muted">{copy.attachmentNotStored}</span>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
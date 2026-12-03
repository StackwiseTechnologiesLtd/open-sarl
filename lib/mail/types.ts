export const mailFolders = ["inbox", "sent", "drafts", "archive", "unread"] as const;
export type MailFolder = (typeof mailFolders)[number];

export type MailDirection = "in" | "out";

import type { MailAttachment } from "@/lib/mail/attachments";

export type { MailAttachment } from "@/lib/mail/attachments";

export type MailMessage = {
  id: string;
  threadId: string;
  direction: MailDirection;
  folder: MailFolder;
  from: string;
  to: string[];
  cc: string[];
  bcc: string[];
  subject: string;
  text: string;
  html: string;
  snippet: string;
  isRead: boolean;
  createdAt: string;
  /** Allowed admin address that sent (outbound audit). */
  sentByAdmin?: string;
  attachments?: MailAttachment[];
};

export type MailListQuery = {
  folder: MailFolder;
  limit?: number;
  cursor?: string;
};

export type MailListResult = {
  items: MailMessage[];
  nextCursor?: string;
};

export type ComposePayload = {
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  html: string;
  text: string;
  draftId?: string;
  templateId?: string;
  signatureId?: string;
};

export type MailTemplate = {
  id: string;
  kind: "template" | "signature";
  title: string;
  html: string;
  text: string;
};

export type MailAuditEvent = {
  id: string;
  action: string;
  messageId?: string;
  actor?: string;
  createdAt: string;
  detail?: string;
};
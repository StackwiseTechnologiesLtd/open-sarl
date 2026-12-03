"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Editor } from "@tiptap/react";
import { MailChipInput } from "@/components/admin/mail/mail-chip-input";
import { MailRichEditor } from "@/components/admin/mail/mail-rich-editor";
import {
  MailAttachmentChips,
  type ComposeAttachmentDraft,
} from "@/components/admin/mail/mail-attachment-chips";
import { attachmentsTotalValid, canAddMoreAttachments, fileToOutboundAttachment } from "@/lib/mail/attachments-client";
import type { OutboundAttachmentInput } from "@/lib/mail/attachments";
import { validateComposeFields, type ComposeValidationError } from "@/lib/mail/compose-validate";
import type { MailTemplate } from "@/lib/mail/types";
import type { MailUiCopy } from "@/lib/mail/ui-copy";
import { contactEmail } from "@/lib/site";

function errorMessage(copy: MailUiCopy, code: ComposeValidationError | string | undefined): string {
  switch (code) {
    case "invalid_to":
      return copy.invalidRecipients;
    case "missing_subject":
      return copy.missingSubject;
    case "missing_body":
      return copy.missingBody;
    case "invalid_attachments":
    case "attachments_too_large":
      return copy.attachmentTooLarge;
    case "too_many_attachments":
      return copy.attachmentTooMany;
    case "mime_not_allowed":
    case "extension_blocked":
      return copy.attachmentTypeBlocked;
    default:
      return copy.sendError;
  }
}

const fromDisplay = `OPEN <${contactEmail}>`;

export function MailComposeDialog({
  copy,
  open,
  onClose,
  onSent,
  replyTo,
  replySubject,
  replyBody,
  templates,
}: {
  copy: MailUiCopy;
  open: boolean;
  onClose: () => void;
  onSent: () => void;
  replyTo?: string;
  replySubject?: string;
  replyBody?: string;
  templates: MailTemplate[];
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [to, setTo] = useState(replyTo ?? "");
  const [cc, setCc] = useState("");
  const [bcc, setBcc] = useState("");
  const [showCc, setShowCc] = useState(false);
  const [subject, setSubject] = useState(replySubject ?? "");
  const [html, setHtml] = useState(replyBody ?? "");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [formatOpen, setFormatOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [attachments, setAttachments] = useState<ComposeAttachmentDraft[]>([]);

  const sigs = useMemo(() => templates.filter((t) => t.kind === "signature"), [templates]);
  const tpls = useMemo(() => templates.filter((t) => t.kind === "template"), [templates]);

  const canSend = useMemo(() => validateComposeFields(to, subject, html) === null, [to, subject, html]);

  const onEditorReady = useCallback((ed: Editor) => {
    setEditor(ed);
  }, []);

  useEffect(() => {
    if (!editor) return;
    const syncHistory = () => {
      setCanUndo(editor.can().undo());
      setCanRedo(editor.can().redo());
    };
    syncHistory();
    editor.on("transaction", syncHistory);
    return () => {
      editor.off("transaction", syncHistory);
    };
  }, [editor]);

  const send = useCallback(async () => {
    const localErr = validateComposeFields(to, subject, html);
    if (localErr) {
      setError(errorMessage(copy, localErr));
      return;
    }
    setSending(true);
    setError(null);
    const outbound: OutboundAttachmentInput[] = attachments.map((a) => ({
      filename: a.filename,
      mimeType: a.mimeType,
      contentBase64: a.contentBase64,
    }));
    if (outbound.length && !attachmentsTotalValid(outbound)) {
      setError(copy.attachmentTooLarge);
      setSending(false);
      return;
    }

    const res = await fetch("/api/admin/mail/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        to,
        cc,
        bcc,
        subject,
        html,
        attachments: outbound.length ? outbound : undefined,
      }),
    });
    setSending(false);
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setError(errorMessage(copy, data.error));
      return;
    }
    onSent();
    onClose();
  }, [attachments, bcc, cc, copy, html, onClose, onSent, subject, to]);

  async function onPickFiles(files: FileList | null) {
    if (!files?.length) return;
    if (!canAddMoreAttachments(attachments.length, files.length)) {
      setError(copy.attachmentTooMany);
      return;
    }
    const next: ComposeAttachmentDraft[] = [];
    for (const file of [...files]) {
      const parsed = await fileToOutboundAttachment(file);
      if ("error" in parsed) {
        setError(errorMessage(copy, parsed.error));
        return;
      }
      next.push({
        id: crypto.randomUUID(),
        filename: parsed.filename,
        mimeType: parsed.mimeType,
        contentBase64: parsed.contentBase64,
        size: file.size,
      });
    }
    const combined: OutboundAttachmentInput[] = [...attachments, ...next].map((a) => ({
      filename: a.filename,
      mimeType: a.mimeType,
      contentBase64: a.contentBase64,
    }));
    if (!attachmentsTotalValid(combined)) {
      setError(copy.attachmentTooLarge);
      return;
    }
    setAttachments((prev) => [...prev, ...next]);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  useEffect(() => {
    function onKey(ev: KeyboardEvent) {
      if (ev.key === "Escape" && !sending) onClose();
      if (ev.key === "Enter" && (ev.metaKey || ev.ctrlKey)) {
        ev.preventDefault();
        void send();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, send, sending]);

  useEffect(() => {
    function onPointer(ev: MouseEvent) {
      if (!moreOpen) return;
      const target = ev.target as Node;
      if (dialogRef.current?.querySelector(".admin-mail-compose-more")?.contains(target)) return;
      setMoreOpen(false);
    }
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, [moreOpen]);

  function applyTemplate(t: MailTemplate) {
    if (t.kind === "signature") {
      setHtml((h) => `${h}<br><br>${t.html}`);
    } else {
      setHtml(t.html);
      if (!subject.trim() && t.title) setSubject(t.title);
    }
    setMoreOpen(false);
  }

  function runUndo() {
    editor?.chain().focus().undo().run();
  }

  function runRedo() {
    editor?.chain().focus().redo().run();
  }

  const composeFields = (
    <div className="admin-mail-compose-fields admin-mail-compose-fields--icloud">
      <MailChipInput
        label={`${copy.to}:`}
        value={to}
        onChange={setTo}
        placeholder="name@example.com"
        autoFocus={!replyTo}
        layout="icloud"
      />

      <div className="admin-mail-compose-meta-row">
        <button
          type="button"
          className={`admin-mail-compose-meta-toggle${showCc ? " is-active" : ""}`}
          onClick={() => setShowCc((v) => !v)}
        >
          {copy.showCcBcc}
        </button>
        <span className="admin-mail-compose-meta-sep" aria-hidden="true">
          ,
        </span>
        <span className="admin-mail-compose-meta-from-label">{copy.from}:</span>
        <span className="admin-mail-compose-meta-from">{fromDisplay}</span>
      </div>

      {showCc ? (
        <>
          <MailChipInput label={`${copy.cc}:`} value={cc} onChange={setCc} layout="icloud" />
          <MailChipInput label={`${copy.bcc}:`} value={bcc} onChange={setBcc} layout="icloud" />
        </>
      ) : null}

      <label className="admin-mail-compose-row admin-mail-compose-row--icloud admin-mail-compose-row--subject">
        <span className="admin-mail-compose-row-label">{copy.subject}:</span>
        <input
          className="admin-mail-compose-subject-input"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          enterKeyHint="next"
        />
      </label>
    </div>
  );

  if (!open) return null;

  return (
    <div
      className="admin-mail-compose-backdrop"
      role="presentation"
      onClick={() => {
        if (!sending) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className={`admin-mail-compose${expanded ? " is-expanded" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-mail-compose-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="admin-mail-compose-chrome">
          <div className="admin-mail-compose-chrome-left">
            <button
              type="button"
              className="admin-mail-compose-icon"
              onClick={onClose}
              disabled={sending}
              aria-label={copy.close}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <path d="M2 2l10 10M12 2 2 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
            <button
              type="button"
              className="admin-mail-compose-icon admin-mail-compose-expand"
              onClick={() => setExpanded((v) => !v)}
              aria-label={expanded ? copy.composeCollapse : copy.composeExpand}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <path
                  d={expanded ? "M4.5 4.5h5v5M9.5 4.5v5h-5" : "M2 7.5h4V3.5h6v6H9v4H2V7.5z"}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <span className="admin-mail-compose-chrome-divider" aria-hidden="true" />
            <button
              type="button"
              className="admin-mail-compose-icon"
              disabled={!canUndo}
              aria-label="Undo"
              onClick={runUndo}
            >
              <svg width="15" height="15" viewBox="0 0 15 15" aria-hidden="true">
                <path
                  d="M4 5.5H9.5a3 3 0 1 1 0 6H7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                />
                <path d="M6 3.5 4 5.5l2 2" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
              </svg>
            </button>
            <button
              type="button"
              className="admin-mail-compose-icon"
              disabled={!canRedo}
              aria-label="Redo"
              onClick={runRedo}
            >
              <svg width="15" height="15" viewBox="0 0 15 15" aria-hidden="true">
                <path
                  d="M11 5.5H5.5a3 3 0 1 0 0 6H7.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                />
                <path d="M9 3.5 11 5.5 9 7.5" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <h2 id="admin-mail-compose-title" className="sr-only">
            {copy.compose}
          </h2>

          <div className="admin-mail-compose-chrome-right">
            <input
              ref={fileInputRef}
              type="file"
              className="sr-only"
              multiple
              accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.png,.jpg,.jpeg,.gif,.webp,.txt,.csv,.zip"
              onChange={(e) => void onPickFiles(e.target.files)}
            />
            <button
              type="button"
              className="admin-mail-compose-icon"
              title={copy.attachFiles}
              aria-label={copy.attachFiles}
              onClick={() => fileInputRef.current?.click()}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <path
                  d="M8.5 3.5 4.8 7.2a2.5 2.5 0 1 0 3.5 3.5l5.2-5.2a3.5 3.5 0 1 0-5-5L2.5 6.2"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                />
              </svg>
            </button>
            <button
              type="button"
              className={`admin-mail-compose-aa${formatOpen ? " is-active" : ""}`}
              aria-expanded={formatOpen}
              aria-label={copy.composeFormat}
              onClick={() => setFormatOpen((v) => !v)}
            >
              Aa
            </button>
            <div className="admin-mail-compose-more">
              <button
                type="button"
                className="admin-mail-compose-icon"
                aria-expanded={moreOpen}
                aria-label={copy.composeMore}
                onClick={() => setMoreOpen((v) => !v)}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                  <path
                    d="M5 4.5 8.5 8 12 4.5M5 11.5 8.5 8 12 11.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              {moreOpen ? (
                <div className="admin-mail-compose-more-menu" role="menu">
                  {tpls.length ? (
                    <>
                      <p className="admin-mail-compose-more-heading">{copy.templates}</p>
                      <ul>
                        {tpls.map((t) => (
                          <li key={t.id} role="none">
                            <button type="button" role="menuitem" onClick={() => applyTemplate(t)}>
                              {t.title}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : null}
                  {sigs.length ? (
                    <>
                      <p className="admin-mail-compose-more-heading">{copy.signatures}</p>
                      <ul>
                        {sigs.map((t) => (
                          <li key={t.id} role="none">
                            <button type="button" role="menuitem" onClick={() => applyTemplate(t)}>
                              {t.title}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : null}
                </div>
              ) : null}
            </div>
            <button
              type="button"
              className={`admin-mail-compose-send${sending ? " is-sending" : ""}`}
              disabled={sending || !canSend}
              aria-label={sending ? copy.sending : copy.send}
              title={copy.sendShortcut}
              onClick={() => void send()}
            >
              {sending ? (
                <span className="admin-mail-compose-send-spinner" aria-hidden="true" />
              ) : (
                <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                  <path
                    d="M9 15V4M9 4 5 8M9 4l4 4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </button>
          </div>
        </header>

        {error ? (
          <p className="admin-mail-compose-banner" role="alert">
            {error}
          </p>
        ) : null}

        <div className="admin-mail-compose-main">
          <MailAttachmentChips
            copy={copy}
            items={attachments}
            onRemove={(id) => setAttachments((prev) => prev.filter((a) => a.id !== id))}
            variant="compose"
          />
          <MailRichEditor
            copy={copy}
            html={html}
            onChange={setHtml}
            showToolbar={formatOpen}
            composeFields={composeFields}
            onEditorReady={onEditorReady}
          />
        </div>
      </div>
    </div>
  );
}
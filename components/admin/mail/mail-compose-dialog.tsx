"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MailChipInput } from "@/components/admin/mail/mail-chip-input";
import { MailRichEditor } from "@/components/admin/mail/mail-rich-editor";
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

  const sigs = useMemo(() => templates.filter((t) => t.kind === "signature"), [templates]);
  const tpls = useMemo(() => templates.filter((t) => t.kind === "template"), [templates]);

  const canSend = useMemo(() => validateComposeFields(to, subject, html) === null, [to, subject, html]);

  const send = useCallback(async () => {
    const localErr = validateComposeFields(to, subject, html);
    if (localErr) {
      setError(errorMessage(copy, localErr));
      return;
    }
    setSending(true);
    setError(null);
    const res = await fetch("/api/admin/mail/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ to, cc, bcc, subject, html }),
    });
    setSending(false);
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setError(errorMessage(copy, data.error));
      return;
    }
    onSent();
    onClose();
  }, [bcc, cc, copy, html, onClose, onSent, subject, to]);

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
                {expanded ? (
                  <path
                    d="M5 9H3V3h6v2M9 5v6H5V9"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ) : (
                  <path
                    d="M4 10V6h4V4h4v6H6v2H4zM4 4V2h2"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
              </svg>
            </button>
          </div>

          <h2 id="admin-mail-compose-title" className="sr-only">
            {copy.compose}
          </h2>

          <div className="admin-mail-compose-chrome-right">
            <button
              type="button"
              className="admin-mail-compose-icon"
              disabled
              title={copy.attachSoon}
              aria-label={copy.attachSoon}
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
                  <path d="M3 4h10M3 8h10M3 12h10" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
                </svg>
              </button>
              {moreOpen ? (
                <ul className="admin-mail-compose-more-menu" role="menu">
                  {tpls.map((t) => (
                    <li key={t.id} role="none">
                      <button type="button" role="menuitem" onClick={() => applyTemplate(t)}>
                        {t.title}
                      </button>
                    </li>
                  ))}
                  {sigs.map((t) => (
                    <li key={t.id} role="none">
                      <button type="button" role="menuitem" onClick={() => applyTemplate(t)}>
                        {t.title}
                      </button>
                    </li>
                  ))}
                  <li className="admin-mail-compose-more-hint" role="none">
                    {copy.attachSoon}
                  </li>
                </ul>
              ) : null}
            </div>
            <button
              type="button"
              className="admin-mail-compose-send"
              disabled={sending || !canSend}
              aria-label={sending ? copy.sending : copy.send}
              onClick={() => void send()}
            >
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
            </button>
          </div>
        </header>

        {error ? (
          <p className="admin-mail-compose-banner" role="alert">
            {error}
          </p>
        ) : null}

        <div className="admin-mail-compose-fields admin-mail-compose-fields--icloud">
          <MailChipInput
            label={`${copy.to}:`}
            value={to}
            onChange={setTo}
            placeholder="name@example.com"
            autoFocus={!replyTo}
            layout="icloud"
          />

          {showCc ? (
            <>
              <MailChipInput label={`${copy.cc}:`} value={cc} onChange={setCc} layout="icloud" />
              <MailChipInput label={`${copy.bcc}:`} value={bcc} onChange={setBcc} layout="icloud" />
            </>
          ) : null}

          <div className="admin-mail-compose-meta-row">
            <button type="button" className="admin-mail-compose-meta-toggle" onClick={() => setShowCc((v) => !v)}>
              {showCc ? copy.showCcBcc : copy.ccBccFrom}
            </button>
            <span className="admin-mail-compose-meta-from">{fromDisplay}</span>
          </div>

          <label className="admin-mail-compose-row admin-mail-compose-row--icloud">
            <span className="admin-mail-compose-row-label">{copy.subject}:</span>
            <input
              className="admin-mail-compose-subject-input"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              enterKeyHint="next"
            />
          </label>
        </div>

        <div className="admin-mail-compose-body">
          <MailRichEditor
            copy={copy}
            html={html}
            onChange={setHtml}
            showToolbar={formatOpen}
            toolbarClassName="admin-mail-editor-toolbar admin-mail-editor-toolbar--chrome"
          />
        </div>
      </div>
    </div>
  );
}
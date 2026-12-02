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
  const [templateOpen, setTemplateOpen] = useState<"template" | "signature" | null>(null);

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
      if (!templateOpen) return;
      const target = ev.target as Node;
      if (dialogRef.current?.querySelector(".admin-mail-compose-pickers")?.contains(target)) return;
      setTemplateOpen(null);
    }
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, [templateOpen]);

  function applyTemplate(t: MailTemplate) {
    if (t.kind === "signature") {
      setHtml((h) => `${h}<br><br>${t.html}`);
    } else {
      setHtml(t.html);
      if (!subject.trim() && t.title) setSubject(t.title);
    }
    setTemplateOpen(null);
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
        className="admin-mail-compose"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-mail-compose-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="admin-mail-compose-header">
          <div className="admin-mail-compose-header-main">
            <p className="admin-mail-compose-kicker">{contactEmail}</p>
            <h2 id="admin-mail-compose-title">{copy.compose}</h2>
          </div>
          <button
            type="button"
            className="admin-mail-compose-close"
            onClick={onClose}
            disabled={sending}
            aria-label={copy.close}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
          </button>
        </header>

        <div className="admin-mail-compose-fields">
          <div className="admin-mail-compose-row admin-mail-compose-row--from">
            <span className="admin-mail-compose-row-label">{copy.from}</span>
            <div className="admin-mail-compose-row-field">
              <span className="admin-mail-compose-from-value">{contactEmail}</span>
            </div>
          </div>

          <MailChipInput
            label={copy.to}
            value={to}
            onChange={setTo}
            placeholder="name@example.com"
            autoFocus={!replyTo}
            layout="inline"
          />

          {showCc ? (
            <>
              <MailChipInput label={copy.cc} value={cc} onChange={setCc} layout="inline" />
              <MailChipInput label={copy.bcc} value={bcc} onChange={setBcc} layout="inline" />
            </>
          ) : (
            <div className="admin-mail-compose-row admin-mail-compose-row--aux">
              <span className="admin-mail-compose-row-label" aria-hidden="true" />
              <button type="button" className="admin-mail-compose-text-btn" onClick={() => setShowCc(true)}>
                {copy.showCcBcc}
              </button>
            </div>
          )}

          <label className="admin-mail-compose-row admin-mail-compose-row--subject">
            <span className="admin-mail-compose-row-label">{copy.subject}</span>
            <input
              className="admin-mail-compose-subject-input"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="…"
              enterKeyHint="next"
            />
          </label>
        </div>

        <div className="admin-mail-compose-body">
          <MailRichEditor copy={copy} html={html} onChange={setHtml} />
        </div>

        <footer className="admin-mail-compose-footer">
          <div className="admin-mail-compose-meta">
            <div className="admin-mail-compose-pickers">
              {tpls.length ? (
                <div className="admin-mail-picker">
                  <button
                    type="button"
                    className="admin-mail-picker-trigger"
                    aria-expanded={templateOpen === "template"}
                    onClick={() => setTemplateOpen((v) => (v === "template" ? null : "template"))}
                  >
                    {copy.templates}
                  </button>
                  {templateOpen === "template" ? (
                    <ul className="admin-mail-picker-menu" role="menu">
                      {tpls.map((t) => (
                        <li key={t.id} role="none">
                          <button type="button" role="menuitem" onClick={() => applyTemplate(t)}>
                            {t.title}
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ) : null}
              {sigs.length ? (
                <div className="admin-mail-picker">
                  <button
                    type="button"
                    className="admin-mail-picker-trigger"
                    aria-expanded={templateOpen === "signature"}
                    onClick={() => setTemplateOpen((v) => (v === "signature" ? null : "signature"))}
                  >
                    {copy.signatures}
                  </button>
                  {templateOpen === "signature" ? (
                    <ul className="admin-mail-picker-menu" role="menu">
                      {sigs.map((t) => (
                        <li key={t.id} role="none">
                          <button type="button" role="menuitem" onClick={() => applyTemplate(t)}>
                            {t.title}
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ) : null}
            </div>
            <span className="admin-mail-compose-hint">{copy.attachSoon}</span>
          </div>

          <div className="admin-mail-compose-actions">
            {error ? (
              <p className="admin-mail-compose-error" role="alert">
                {error}
              </p>
            ) : null}
            <p className="admin-mail-compose-shortcut" aria-hidden="true">
              {copy.sendShortcut}
            </p>
            <div className="admin-mail-compose-action-row">
              <button type="button" className="admin-mail-ghost-btn" disabled={sending} onClick={onClose}>
                {copy.discard}
              </button>
              <button
                type="button"
                className="admin-mail-primary-btn"
                disabled={sending || !canSend}
                onClick={() => void send()}
              >
                {sending ? copy.sending : copy.send}
              </button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
"use client";

import { useEffect, useState } from "react";
import { MailChipInput } from "@/components/admin/mail/mail-chip-input";
import { MailRichEditor } from "@/components/admin/mail/mail-rich-editor";
import type { MailTemplate } from "@/lib/mail/types";
import type { MailUiCopy } from "@/lib/mail/ui-copy";
import { contactEmail } from "@/lib/site";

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
  const [to, setTo] = useState(replyTo ?? "");
  const [cc, setCc] = useState("");
  const [bcc, setBcc] = useState("");
  const [showCc, setShowCc] = useState(false);
  const [subject, setSubject] = useState(replySubject ?? "");
  const [html, setHtml] = useState(replyBody ?? "");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    function onKey(ev: KeyboardEvent) {
      if (ev.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function send() {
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
      setError(data.error === "invalid_to" ? copy.invalidRecipients : copy.sendError);
      return;
    }
    onSent();
    onClose();
  }

  function applyTemplate(t: MailTemplate) {
    if (t.kind === "signature") {
      setHtml((h) => `${h}<br><br>${t.html}`);
      return;
    }
    setHtml(t.html);
    if (!subject.trim() && t.title) setSubject(t.title);
  }

  if (!open) return null;

  const sigs = templates.filter((t) => t.kind === "signature");
  const tpls = templates.filter((t) => t.kind === "template");

  return (
    <div className="admin-mail-compose-backdrop" role="presentation" onClick={onClose}>
      <div
        className="admin-mail-compose"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-mail-compose-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="admin-mail-compose-header">
          <h2 id="admin-mail-compose-title">{copy.compose}</h2>
          <button type="button" className="admin-mail-icon-btn" onClick={onClose} aria-label={copy.close}>
            ×
          </button>
        </header>

        <div className="admin-mail-compose-fields">
          <div className="admin-mail-compose-from">
            <span>{copy.from}</span>
            <strong>{contactEmail}</strong>
          </div>
          <MailChipInput label={copy.to} value={to} onChange={setTo} placeholder="name@example.com" />
          <div className="admin-mail-compose-cc-toggle">
            {!showCc ? (
              <button type="button" onClick={() => setShowCc(true)}>
                {copy.cc} / {copy.bcc}
              </button>
            ) : null}
          </div>
          {showCc ? (
            <>
              <MailChipInput label={copy.cc} value={cc} onChange={setCc} />
              <MailChipInput label={copy.bcc} value={bcc} onChange={setBcc} />
            </>
          ) : null}
          <label className="admin-mail-compose-subject">
            <span>{copy.subject}</span>
            <input value={subject} onChange={(e) => setSubject(e.target.value)} />
          </label>
        </div>

        <div className="admin-mail-compose-body">
          <MailRichEditor copy={copy} html={html} onChange={setHtml} />
        </div>

        <footer className="admin-mail-compose-footer">
          <div className="admin-mail-compose-meta">
            <details className="admin-mail-template-menu">
              <summary>{copy.templates}</summary>
              <ul>
                {tpls.map((t) => (
                  <li key={t.id}>
                    <button type="button" onClick={() => applyTemplate(t)}>
                      {t.title}
                    </button>
                  </li>
                ))}
              </ul>
            </details>
            <details className="admin-mail-template-menu">
              <summary>{copy.signatures}</summary>
              <ul>
                {sigs.map((t) => (
                  <li key={t.id}>
                    <button type="button" onClick={() => applyTemplate(t)}>
                      {t.title}
                    </button>
                  </li>
                ))}
              </ul>
            </details>
            <span className="admin-mail-compose-hint">{copy.attachSoon}</span>
          </div>
          <div className="admin-mail-compose-actions">
            {error ? <p className="admin-mail-compose-error">{error}</p> : null}
            <button type="button" className="admin-mail-primary-btn" disabled={sending} onClick={() => void send()}>
              {sending ? copy.sending : copy.send}
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
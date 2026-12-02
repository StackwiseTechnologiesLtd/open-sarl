"use client";

import { useId, useRef, useState } from "react";
import { parseAddressList } from "@/lib/mail/addresses";

function formatChipLabel(email: string): string {
  const local = email.split("@")[0] ?? email;
  return local.replace(/[._-]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function MailChipInput({
  label,
  value,
  onChange,
  placeholder,
  autoFocus,
  layout = "stacked",
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  layout?: "stacked" | "inline" | "icloud";
}) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState("");
  const chips = parseAddressList(value);
  const pendingLooksInvalid = Boolean(draft.trim()) && parseAddressList(draft).length === 0;

  function commitDraft() {
    const extra = parseAddressList(draft);
    if (!extra.length) return;
    const merged = [...new Set([...chips, ...extra])].join(", ");
    onChange(merged);
    setDraft("");
  }

  function removeChip(email: string) {
    const next = chips.filter((c) => c !== email).join(", ");
    onChange(next);
    inputRef.current?.focus();
  }

  const field = (
    <div
      className={`admin-mail-chip-wrap${pendingLooksInvalid ? " is-invalid" : ""}`}
      onClick={() => inputRef.current?.focus()}
    >
      {chips.map((email) => (
        <span key={email} className="admin-mail-chip" title={email}>
          <span className="admin-mail-chip-label">{formatChipLabel(email)}</span>
          <button type="button" className="admin-mail-chip-remove" aria-label={`Remove ${email}`} onClick={() => removeChip(email)}>
            ×
          </button>
        </span>
      ))}
      <input
        ref={inputRef}
        id={id}
        autoFocus={autoFocus}
        value={draft}
        placeholder={chips.length ? "" : placeholder}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commitDraft}
        onKeyDown={(e) => {
          if (e.key === "Backspace" && !draft && chips.length) {
            removeChip(chips[chips.length - 1]!);
            return;
          }
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            commitDraft();
          }
        }}
        enterKeyHint="done"
        autoComplete="email"
        inputMode="email"
      />
    </div>
  );

  if (layout === "inline" || layout === "icloud") {
    return (
      <div className={`admin-mail-compose-row${layout === "icloud" ? " admin-mail-compose-row--icloud" : ""}`}>
        <span className="admin-mail-compose-row-label" id={`${id}-label`}>
          {label}
        </span>
        <div className="admin-mail-compose-row-field" aria-labelledby={`${id}-label`}>
          {field}
        </div>
      </div>
    );
  }

  return (
    <div className="admin-mail-chip-field">
      <label htmlFor={id}>{label}</label>
      {field}
    </div>
  );
}
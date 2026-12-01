"use client";

import { useId, useState } from "react";
import { parseAddressList } from "@/lib/mail/addresses";

export function MailChipInput({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
}) {
  const id = useId();
  const [draft, setDraft] = useState("");
  const chips = parseAddressList(value);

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
  }

  return (
    <div className="admin-mail-chip-field">
      <label htmlFor={id}>{label}</label>
      <div className="admin-mail-chip-wrap">
        {chips.map((email) => (
          <span key={email} className="admin-mail-chip">
            {email}
            <button type="button" aria-label={`Remove ${email}`} onClick={() => removeChip(email)}>
              ×
            </button>
          </span>
        ))}
        <input
          id={id}
          value={draft}
          placeholder={chips.length ? "" : placeholder}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commitDraft}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              commitDraft();
            }
          }}
        />
      </div>
    </div>
  );
}
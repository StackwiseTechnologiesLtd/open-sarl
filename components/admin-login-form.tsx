"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Dictionary } from "@/lib/i18n";

type Props = {
  dict: Dictionary;
  returnPath: string;
  configured: boolean;
};

export function AdminLoginForm({ dict, returnPath, configured }: Props) {
  const c = dict.adminAuth;
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (!configured) {
    return (
      <p className="admin-auth-alert" role="alert">
        {c.notConfigured}
      </p>
    );
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      const res = await fetch("/api/admin/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      if (!res.ok) {
        setError(c.invalidCode);
        setPending(false);
        return;
      }
      router.push(returnPath);
      router.refresh();
    } catch {
      setError(c.invalidCode);
      setPending(false);
    }
  }

  return (
    <form className="admin-auth-form" onSubmit={onSubmit}>
      <label className="admin-auth-label" htmlFor="admin-otp-code">
        {c.codeLabel}
      </label>
      <input
        id="admin-otp-code"
        className="admin-auth-input"
        name="code"
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]*"
        maxLength={8}
        required
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
        disabled={pending}
      />
      <p className="admin-auth-hint">{c.codeHint}</p>
      {error ? (
        <p className="admin-auth-error" role="alert">
          {error}
        </p>
      ) : null}
      <button type="submit" className="admin-auth-submit" disabled={pending || code.length < 6}>
        {pending ? c.submitting : c.submit}
      </button>
    </form>
  );
}
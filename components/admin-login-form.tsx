"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Dictionary } from "@/lib/i18n";
import { ADMIN_OTP_LENGTH, AdminOtpInput } from "@/components/admin/admin-otp-input";

type Props = {
  dict: Dictionary;
  returnPath: string;
  configured: boolean;
};

type Step = "email" | "code";

export function AdminLoginForm({ dict, returnPath, configured }: Props) {
  const c = dict.adminAuth;
  const router = useRouter();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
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

  async function requestCode(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      const res = await fetch("/api/admin/request-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) {
        setError(res.status === 400 ? c.invalidEmail : c.requestFailed);
        setPending(false);
        return;
      }
      setStep("code");
      setCode("");
      setPending(false);
    } catch {
      setError(c.requestFailed);
      setPending(false);
    }
  }

  async function verifyCode(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      const res = await fetch("/api/admin/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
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

  if (step === "email") {
    return (
      <form className="admin-auth-form" onSubmit={requestCode}>
        <label className="admin-auth-label" htmlFor="admin-email">
          {c.emailLabel}
        </label>
        <input
          id="admin-email"
          className="admin-auth-input admin-auth-input--text"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={pending}
        />
        <p className="admin-auth-hint">{c.emailHint}</p>
        {error ? (
          <p className="admin-auth-error" role="alert">
            {error}
          </p>
        ) : null}
        <button type="submit" className="admin-auth-submit" disabled={pending || !email.includes("@")}>
          {pending ? c.sendingCode : c.sendCode}
        </button>
      </form>
    );
  }

  return (
    <form className="admin-auth-form" onSubmit={verifyCode}>
      <p className="admin-auth-hint">{c.codeSentTo.replace("{email}", email)}</p>
      <span id="admin-otp-code-label" className="admin-auth-label">
        {c.codeLabel}
      </span>
      <AdminOtpInput
        value={code}
        onChange={setCode}
        disabled={pending}
        labelId="admin-otp-code-label"
        hintId="admin-otp-hint"
        error={Boolean(error)}
      />
      <input type="hidden" name="code" value={code} />
      <p id="admin-otp-hint" className="admin-auth-hint">
        {c.codeHint}
      </p>
      {error ? (
        <p className="admin-auth-error" role="alert">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        className="admin-auth-submit"
        disabled={pending || code.length < ADMIN_OTP_LENGTH}
      >
        {pending ? c.submitting : c.submit}
      </button>
      <button
        type="button"
        className="admin-auth-link admin-auth-change-email"
        disabled={pending}
        onClick={() => {
          setStep("email");
          setError(null);
          setCode("");
        }}
      >
        {c.changeEmail}
      </button>
    </form>
  );
}
"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { Button } from "@/components/button";
import { contactInquiryKinds, type ContactInquiryKind } from "@/lib/contact-inquiry";
import { mailHref, type Dictionary, type Locale } from "@/lib/i18n";
import { contactEmail } from "@/lib/site";

type FieldErrors = Partial<Record<"name" | "email" | "message" | "kind", boolean>>;

export function ContactForm({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const copy = dict.contactPage;
  const [kind, setKind] = useState<ContactInquiryKind>("project");
  const [name, setName] = useState("");
  const [organization, setOrganization] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<"validation" | "generic" | "unavailable" | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const mailFallback = useMemo(() => {
    const body = [
      copy.nameLabel + `: ${name}`,
      copy.organizationLabel + `: ${organization || "—"}`,
      copy.phoneLabel + `: ${phone || "—"}`,
      "",
      message,
    ].join("\n");
    return mailHref(locale, kind, body);
  }, [copy, kind, locale, message, name, organization, phone]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || sent) return;

    const nextErrors: FieldErrors = {};
    if (name.trim().length < 2) nextErrors.name = true;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) nextErrors.email = true;
    if (message.trim().length < 20) nextErrors.message = true;

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setError("validation");
      return;
    }

    setFieldErrors({});
    setError(null);
    setBusy(true);

    const form = event.currentTarget;
    const honeypot = new FormData(form).get("companyWebsite");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale,
          kind,
          name: name.trim(),
          organization: organization.trim(),
          email: email.trim(),
          phone: phone.trim(),
          message: message.trim(),
          companyWebsite: typeof honeypot === "string" ? honeypot : "",
        }),
      });

      if (res.ok) {
        setSent(true);
        return;
      }

      const payload = (await res.json().catch(() => null)) as { error?: string } | null;
      if (res.status === 503) {
        setError("unavailable");
      } else if (payload?.error?.startsWith("invalid_")) {
        setError("validation");
        const code = payload.error;
        if (code.includes("name")) setFieldErrors({ name: true });
        if (code.includes("email")) setFieldErrors({ email: true });
        if (code.includes("message")) setFieldErrors({ message: true });
      } else {
        setError("generic");
      }
    } catch {
      setError("generic");
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="contact-form-success editorial-card p-6 sm:p-8" role="status">
        <h2 className="font-headline-md text-xl font-semibold text-primary">{copy.successTitle}</h2>
        <p className="mt-3 text-sm leading-relaxed text-on-surface-variant sm:text-body-md">{copy.successBody}</p>
      </div>
    );
  }

  return (
    <form className="site-form contact-form" onSubmit={onSubmit} noValidate>
      <div className="site-form-field">
        <label htmlFor="contact-kind">{copy.inquiryLabel}</label>
        <select
          id="contact-kind"
          className={`site-form-control${fieldErrors.kind ? " site-form-control--error" : ""}`}
          value={kind}
          onChange={(event) => setKind(event.target.value as ContactInquiryKind)}
          required
        >
          {contactInquiryKinds.map((value) => (
            <option key={value} value={value}>
              {copy.inquiryOptions[value]}
            </option>
          ))}
        </select>
      </div>

      <div className="site-form-row">
        <div className="site-form-field">
          <label htmlFor="contact-name">{copy.nameLabel}</label>
          <input
            id="contact-name"
            type="text"
            autoComplete="name"
            className={`site-form-control${fieldErrors.name ? " site-form-control--error" : ""}`}
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </div>
        <div className="site-form-field">
          <label htmlFor="contact-organization">{copy.organizationLabel}</label>
          <input
            id="contact-organization"
            type="text"
            autoComplete="organization"
            className="site-form-control"
            value={organization}
            onChange={(event) => setOrganization(event.target.value)}
          />
        </div>
      </div>

      <div className="site-form-row">
        <div className="site-form-field">
          <label htmlFor="contact-email">{copy.emailLabel}</label>
          <input
            id="contact-email"
            type="email"
            autoComplete="email"
            className={`site-form-control${fieldErrors.email ? " site-form-control--error" : ""}`}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>
        <div className="site-form-field">
          <label htmlFor="contact-phone">{copy.phoneLabel}</label>
          <input
            id="contact-phone"
            type="tel"
            autoComplete="tel"
            className="site-form-control"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
        </div>
      </div>

      <div className="site-form-field">
        <label htmlFor="contact-message">{copy.messageLabel}</label>
        <textarea
          id="contact-message"
          rows={6}
          className={`site-form-control site-form-control--area${fieldErrors.message ? " site-form-control--error" : ""}`}
          placeholder={copy.messagePlaceholder}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          required
        />
      </div>

      <label className="contact-form-honeypot" aria-hidden="true">
        {copy.honeypotLabel}
        <input type="text" name="companyWebsite" tabIndex={-1} autoComplete="off" />
      </label>

      {error ? (
        <p className="site-form-error" role="alert">
          {error === "validation"
            ? copy.errorValidation
            : error === "unavailable"
              ? copy.errorUnavailable
              : copy.errorGeneric}{" "}
          {error === "unavailable" || error === "generic" ? (
            <a href={mailFallback} className="font-semibold text-primary underline-offset-2 hover:underline">
              {contactEmail}
            </a>
          ) : null}
        </p>
      ) : null}

      <div className="site-form-actions">
        <Button type="submit" variant="primary" size="lg" disabled={busy}>
          {busy ? copy.sending : copy.submit}
        </Button>
      </div>

      <p className="site-form-footnote text-on-surface-variant">
        {copy.privacyNote}{" "}
        <Link href={`/${locale}/confidentialite`} className="text-primary hover:underline">
          {copy.privacyLink}
        </Link>
        ).
      </p>
    </form>
  );
}
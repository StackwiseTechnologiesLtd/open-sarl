import type { Locale } from "@/lib/i18n";

export const contactInquiryKinds = [
  "publicProgram",
  "privateInvestment",
  "partner",
  "project",
  "recruitment",
] as const;

export type ContactInquiryKind = (typeof contactInquiryKinds)[number];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type ContactInquiryPayload = {
  locale: Locale;
  kind: ContactInquiryKind;
  name: string;
  organization: string;
  email: string;
  phone: string;
  message: string;
  companyWebsite?: string;
};

export function isContactInquiryKind(value: string): value is ContactInquiryKind {
  return (contactInquiryKinds as readonly string[]).includes(value);
}

export function parseContactInquiry(body: unknown): { ok: true; data: ContactInquiryPayload } | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "invalid_body" };
  }
  const raw = body as Record<string, unknown>;

  if (typeof raw.companyWebsite === "string" && raw.companyWebsite.trim().length > 0) {
    return {
      ok: true,
      data: {
        locale: "fr",
        kind: "project",
        name: "",
        organization: "",
        email: "bot@invalid.invalid",
        phone: "",
        message: "",
      },
    };
  }

  const locale = raw.locale === "en" || raw.locale === "fr" ? raw.locale : null;
  const kind = typeof raw.kind === "string" && isContactInquiryKind(raw.kind) ? raw.kind : null;
  const name = typeof raw.name === "string" ? raw.name.trim().slice(0, 120) : "";
  const organization = typeof raw.organization === "string" ? raw.organization.trim().slice(0, 120) : "";
  const email = typeof raw.email === "string" ? raw.email.trim().slice(0, 254) : "";
  const phone = typeof raw.phone === "string" ? raw.phone.trim().slice(0, 40) : "";
  const message = typeof raw.message === "string" ? raw.message.trim().slice(0, 5000) : "";

  if (!locale) return { ok: false, error: "invalid_locale" };
  if (!kind) return { ok: false, error: "invalid_kind" };
  if (name.length < 2) return { ok: false, error: "invalid_name" };
  if (!EMAIL_RE.test(email)) return { ok: false, error: "invalid_email" };
  if (message.length < 20) return { ok: false, error: "invalid_message" };

  return {
    ok: true,
    data: { locale, kind, name, organization, email, phone, message },
  };
}

export function isContactDeliveryConfigured() {
  if (process.env.NODE_ENV === "production") return true;
  return isContactDevLogEnabled();
}

export function isContactDevLogEnabled() {
  return process.env.CONTACT_DEV_LOG === "1" || process.env.ADMIN_EMAIL_DEV_LOG === "1";
}
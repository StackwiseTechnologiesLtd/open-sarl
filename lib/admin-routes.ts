import type { Locale } from "@/lib/i18n";

export function adminRootPath(locale: Locale) {
  return `/${locale}/admin`;
}

export function adminLoginPath(locale: Locale, next?: string) {
  const base = `/${locale}/admin/login`;
  if (!next) return base;
  return `${base}?next=${encodeURIComponent(next)}`;
}

export function adminBrandingPath(locale: Locale, hash?: string) {
  const h = hash?.replace(/^#/, "");
  return h ? `/${locale}/admin/branding#${h}` : `/${locale}/admin/branding`;
}

export function adminDocumentsPath(locale: Locale, segment = "") {
  const normalized = segment.replace(/^\//, "");
  return normalized ? `/${locale}/admin/documents/${normalized}` : `/${locale}/admin/documents`;
}

export function adminMailPath(locale: Locale) {
  return `/${locale}/admin/mail`;
}
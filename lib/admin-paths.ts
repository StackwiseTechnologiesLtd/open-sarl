import { isLocale, type Locale } from "@/lib/i18n";

const PROTECTED = /^\/(fr|en)\/(branding|documents)(\/|$)/;

export function isAdminProtectedPath(pathname: string): boolean {
  return PROTECTED.test(pathname);
}

export function isAdminLoginPath(pathname: string): boolean {
  return /^\/(fr|en)\/admin\/login\/?$/.test(pathname);
}

export function localeFromPath(pathname: string): Locale {
  const first = pathname.split("/")[1] ?? "";
  return isLocale(first) ? first : "fr";
}

export function safeAdminReturnPath(next: string | null, locale: Locale): string {
  if (!next || !next.startsWith("/")) return `/${locale}/branding`;
  const hashIndex = next.indexOf("#");
  const pathOnly = hashIndex === -1 ? next : next.slice(0, hashIndex);
  const hash = hashIndex === -1 ? "" : next.slice(hashIndex);
  if (!pathOnly.startsWith(`/${locale}/`)) return `/${locale}/branding`;
  if (isAdminLoginPath(pathOnly)) return `/${locale}/branding`;
  if (!isAdminProtectedPath(pathOnly)) return `/${locale}/branding`;
  return `${pathOnly}${hash}`;
}
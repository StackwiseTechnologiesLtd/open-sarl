import { adminBrandingPath } from "@/lib/admin-routes";
import { isLocale, type Locale } from "@/lib/i18n";

/** All `/[locale]/admin/*` routes except login. */
export function isAdminProtectedPath(pathname: string): boolean {
  if (!/^\/(fr|en)\/admin(\/|$)/.test(pathname)) return false;
  return !isAdminLoginPath(pathname);
}

export function isAdminLoginPath(pathname: string): boolean {
  return /^\/(fr|en)\/admin\/login\/?$/.test(pathname);
}

export function localeFromPath(pathname: string): Locale {
  const first = pathname.split("/")[1] ?? "";
  return isLocale(first) ? first : "fr";
}

export function safeAdminReturnPath(next: string | null, locale: Locale): string {
  const fallback = adminBrandingPath(locale);
  if (!next || !next.startsWith("/")) return fallback;
  const hashIndex = next.indexOf("#");
  const pathOnly = hashIndex === -1 ? next : next.slice(0, hashIndex);
  const hash = hashIndex === -1 ? "" : next.slice(hashIndex);
  if (!pathOnly.startsWith(`/${locale}/`)) return fallback;
  if (isAdminLoginPath(pathOnly)) return fallback;
  if (!isAdminProtectedPath(pathOnly)) return fallback;
  return `${pathOnly}${hash}`;
}

/** Map legacy public URLs to the admin area (for redirects). */
export function legacyAdminRedirectTarget(pathname: string, locale: Locale): string | null {
  const hashIndex = pathname.indexOf("#");
  const pathOnly = hashIndex === -1 ? pathname : pathname.slice(0, hashIndex);
  const hash = hashIndex === -1 ? "" : pathname.slice(hashIndex);
  if (pathOnly === `/${locale}/branding`) {
    return `${adminBrandingPath(locale)}${hash}`;
  }
  if (pathOnly === `/${locale}/documents` || pathOnly.startsWith(`/${locale}/documents/`)) {
    const rest = pathOnly.slice(`/${locale}/documents`.length);
    return `/${locale}/admin/documents${rest}${hash}`;
  }
  if (pathOnly === `/${locale}/brochure`) {
    return adminBrandingPath(locale, "documents-brochure");
  }
  return null;
}
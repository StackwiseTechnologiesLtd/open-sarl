"use client";

import Link from "next/link";
import { Logo } from "@/components/logo";
import { AdminSignOutButton } from "@/components/admin-sign-out-button";
import { adminBrandingPath, adminMailPath } from "@/lib/admin-routes";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { MailUiCopy } from "@/lib/mail/ui-copy";

export function AdminTopBar({
  locale,
  dict,
  mailCopy,
  active,
  layout = "bar",
}: {
  locale: Locale;
  dict: Dictionary;
  mailCopy: MailUiCopy;
  active: "branding" | "mail";
  layout?: "bar" | "rail";
}) {
  if (layout === "rail") {
    return (
      <header className="admin-mail-rail-head">
        <Link href={`/${locale}`} className="admin-mail-rail-brand">
          <Logo tone="brand" height={28} />
          <span className="admin-mail-rail-workspace">{mailCopy.workspaceShort}</span>
        </Link>
        <nav className="admin-mail-rail-nav" aria-label={mailCopy.title}>
          <Link
            href={adminBrandingPath(locale)}
            aria-current={active === "branding" ? "page" : undefined}
            className={active === "branding" ? "is-active" : undefined}
          >
            {mailCopy.navBranding}
          </Link>
          <Link
            href={adminMailPath(locale)}
            aria-current={active === "mail" ? "page" : undefined}
            className={active === "mail" ? "is-active" : undefined}
          >
            {mailCopy.navMail}
          </Link>
        </nav>
      </header>
    );
  }

  return (
    <header className="admin-mail-topbar">
      <Link href={`/${locale}`} className="admin-mail-topbar-brand">
        <Logo tone="brand" height={26} />
        <span className="admin-mail-topbar-title">{mailCopy.workspace}</span>
      </Link>
      <nav className="admin-mail-topbar-nav" aria-label={mailCopy.title}>
        <Link
          href={adminBrandingPath(locale)}
          aria-current={active === "branding" ? "page" : undefined}
          className={active === "branding" ? "is-active" : undefined}
        >
          {mailCopy.navBranding}
        </Link>
        <Link
          href={adminMailPath(locale)}
          aria-current={active === "mail" ? "page" : undefined}
          className={active === "mail" ? "is-active" : undefined}
        >
          {mailCopy.navMail}
        </Link>
      </nav>
      <AdminSignOutButton locale={locale} dict={dict} className="admin-mail-topbar-signout" />
    </header>
  );
}
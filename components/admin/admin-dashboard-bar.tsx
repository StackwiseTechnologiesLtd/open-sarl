"use client";

import Link from "next/link";
import { Logo } from "@/components/logo";
import { AdminSignOutButton } from "@/components/admin-sign-out-button";
import { adminBrandingPath, adminMailPath } from "@/lib/admin-routes";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { MailUiCopy } from "@/lib/mail/ui-copy";

export function AdminDashboardBar({
  locale,
  dict,
  copy,
  active,
}: {
  locale: Locale;
  dict: Dictionary;
  copy: MailUiCopy;
  active: "branding" | "mail";
}) {
  return (
    <header className="admin-dashboard-bar">
      <Link href={`/${locale}`} className="admin-dashboard-bar-brand">
        <Logo tone="brand" height={28} />
        <span className="admin-dashboard-bar-titles">
          <span className="admin-dashboard-bar-kicker">{copy.dashboardKicker}</span>
          <span className="admin-dashboard-bar-workspace">{copy.workspace}</span>
        </span>
      </Link>
      <nav className="admin-dashboard-bar-nav" aria-label={copy.dashboardNavLabel}>
        <Link
          href={adminBrandingPath(locale)}
          aria-current={active === "branding" ? "page" : undefined}
          className={active === "branding" ? "is-active" : undefined}
        >
          {copy.navBranding}
        </Link>
        <Link
          href={adminMailPath(locale)}
          aria-current={active === "mail" ? "page" : undefined}
          className={active === "mail" ? "is-active" : undefined}
        >
          {copy.navMail}
        </Link>
      </nav>
      <div className="admin-dashboard-bar-tools">
        <AdminSignOutButton locale={locale} dict={dict} className="admin-dashboard-bar-signout" />
      </div>
    </header>
  );
}
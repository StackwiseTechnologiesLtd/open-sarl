import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin-login-form";
import { Logo } from "@/components/logo";
import { isAdminAuthConfigured, isAdminAuthDisabled } from "@/lib/admin-config";
import { safeAdminReturnPath } from "@/lib/admin-paths";
import { getDictionary, isLocale, type Locale } from "@/lib/i18n";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    title: dict.adminAuth.metaTitle,
    robots: { index: false, follow: false },
  };
}

export default async function AdminLoginPage({ params, searchParams }: Props) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  const dict = getDictionary(locale);
  const { next } = await searchParams;
  const returnPath = safeAdminReturnPath(next ?? null, locale);

  if (isAdminAuthDisabled()) redirect(returnPath);

  const configured = isAdminAuthConfigured();

  return (
    <main className="admin-auth-page">
      <div className="admin-auth-card">
        <div className="admin-auth-brand">
          <Logo variant="full" tone="brand" height={36} />
        </div>
        <h1 className="admin-auth-title">{dict.adminAuth.title}</h1>
        <p className="admin-auth-lead">{dict.adminAuth.lead}</p>
        <AdminLoginForm dict={dict} returnPath={returnPath} configured={configured} />
        <p className="admin-auth-footer">
          <Link href={`/${locale}`} className="admin-auth-link">
            {dict.adminAuth.backHome}
          </Link>
        </p>
      </div>
    </main>
  );
}
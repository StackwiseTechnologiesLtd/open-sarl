import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MailApp } from "@/components/admin/mail/mail-app";
import { getDictionary, isLocale } from "@/lib/i18n";
import { mailUiCopy } from "@/lib/mail/ui-copy";
import "@/app/admin-mail.css";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const copy = mailUiCopy[locale];
  return {
    title: copy.metaTitle,
    robots: { index: false, follow: false },
    alternates: {
      languages: { fr: "/fr/admin/mail", en: "/en/admin/mail" },
    },
  };
}

export default async function AdminMailPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  return <MailApp locale={locale} dict={dict} />;
}
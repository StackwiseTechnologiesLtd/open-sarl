import { redirect } from "next/navigation";
import { adminBrandingPath, adminDocumentsPath } from "@/lib/admin-routes";
import { isLocale } from "@/lib/i18n";

type Props = { params: Promise<{ locale: string; legacy?: string[] }> };

/** @deprecated Use /[locale]/admin/documents */
export default async function LegacyDocumentsRedirect({ params }: Props) {
  const { locale, legacy } = await params;
  if (!isLocale(locale)) redirect("/fr/admin/branding#documents");

  if (!legacy?.length) {
    redirect(adminBrandingPath(locale, "documents"));
  }

  const rest = legacy.join("/");
  redirect(adminDocumentsPath(locale, rest));
}
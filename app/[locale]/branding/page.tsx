import { redirect } from "next/navigation";
import { adminBrandingPath } from "@/lib/admin-routes";
import { isLocale } from "@/lib/i18n";

type Props = { params: Promise<{ locale: string }> };

/** @deprecated Use /[locale]/admin/branding */
export default async function LegacyBrandingRedirect({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) redirect("/fr/admin/branding");
  redirect(adminBrandingPath(locale));
}
"use client";

import { useRouter } from "next/navigation";
import type { Dictionary, Locale } from "@/lib/i18n";

export function AdminSignOutButton({
  dict,
  locale,
  className = "",
}: {
  dict: Dictionary;
  locale: Locale;
  className?: string;
}) {
  const router = useRouter();

  async function signOut() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push(`/${locale}`);
    router.refresh();
  }

  return (
    <button type="button" className={className} onClick={() => void signOut()}>
      {dict.adminAuth.signOut}
    </button>
  );
}
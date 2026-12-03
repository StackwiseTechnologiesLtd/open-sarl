"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import type { Dictionary, Locale } from "@/lib/i18n";

export function AdminSignOutButton({
  dict,
  locale,
  className = "",
  iconOnly = false,
}: {
  dict: Dictionary;
  locale: Locale;
  className?: string;
  iconOnly?: boolean;
}) {
  const router = useRouter();

  async function signOut() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push(`/${locale}`);
    router.refresh();
  }

  return (
    <button
      type="button"
      className={className}
      onClick={() => void signOut()}
      aria-label={dict.adminAuth.signOut}
      title={dict.adminAuth.signOut}
    >
      {iconOnly ? (
        <LogOut className="h-[1.125rem] w-[1.125rem]" aria-hidden strokeWidth={1.75} />
      ) : (
        dict.adminAuth.signOut
      )}
    </button>
  );
}
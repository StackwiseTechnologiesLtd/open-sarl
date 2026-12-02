"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { adminLoginPath } from "@/lib/admin-routes";
import type { Locale } from "@/lib/i18n";
import { isAdminAuthDisabledClient } from "@/lib/admin-auth-client";

export function useAdminMailAuth(locale: Locale, returnPath: string) {
  const router = useRouter();
  const authBypass = isAdminAuthDisabledClient();
  const [authReady, setAuthReady] = useState(authBypass);
  const [authed, setAuthed] = useState(authBypass);

  useEffect(() => {
    if (authBypass) return;
    let cancelled = false;
    void (async () => {
      const res = await fetch("/api/admin/session", { credentials: "include" });
      const data = (await res.json()) as { authenticated?: boolean };
      if (cancelled) return;
      setAuthed(Boolean(data.authenticated));
      setAuthReady(true);
      if (!data.authenticated) router.replace(adminLoginPath(locale, returnPath));
    })();
    return () => {
      cancelled = true;
    };
  }, [authBypass, locale, returnPath, router]);

  return { authReady, authed };
}
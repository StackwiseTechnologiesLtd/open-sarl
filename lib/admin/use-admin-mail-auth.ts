"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { adminLoginPath } from "@/lib/admin-routes";
import type { Locale } from "@/lib/i18n";
import { isAdminAuthDisabledClient } from "@/lib/admin-auth-client";

export function useAdminMailAuth(locale: Locale, returnPath: string) {
  const router = useRouter();
  const [authReady, setAuthReady] = useState(false);
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    if (isAdminAuthDisabledClient()) {
      setAuthed(true);
      setAuthReady(true);
      return;
    }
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
  }, [locale, returnPath, router]);

  return { authReady, authed };
}
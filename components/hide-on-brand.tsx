"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

function hideSiteChrome(pathname: string | null) {
  if (!pathname) return false;
  if (pathname.includes("/admin/branding")) return true;
  if (pathname.includes("/admin/mail")) return true;
  if (pathname.includes("/admin/documents")) return true;
  if (pathname.includes("/share/")) return true;
  return false;
}

export function HideOnBrand({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (hideSiteChrome(pathname)) return null;
  return children;
}

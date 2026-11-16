import { NextResponse } from "next/server";
import { adminCookie } from "@/lib/admin-config";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(adminCookie.name, "", {
    httpOnly: adminCookie.httpOnly,
    secure: adminCookie.secure,
    sameSite: adminCookie.sameSite,
    path: adminCookie.path,
    maxAge: 0,
  });
  return res;
}
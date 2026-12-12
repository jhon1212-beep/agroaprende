import { createHmac, timingSafeEqual, createHash } from "crypto";
import { cookies } from "next/headers";
import { q } from "./db";

export const USER_COOKIE = "agro_s";
export const ADMIN_COOKIE = "agro_a";

function secret() {
  return (
    process.env.SESSION_SECRET ||
    createHash("sha256")
      .update("agroaprende:" + (process.env.ADMIN_PASSWORD || "") + (process.env.DATABASE_URL || ""))
      .digest("hex")
  );
}

export function sign(payload: Record<string, unknown>) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const mac = createHmac("sha256", secret()).update(body).digest("base64url");
  return `${body}.${mac}`;
}

export function verify<T = Record<string, unknown>>(token?: string | null): T | null {
  if (!token) return null;
  const [body, mac] = token.split(".");
  if (!body || !mac) return null;
  const expected = createHmac("sha256", secret()).update(body).digest("base64url");
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(body, "base64url").toString()) as T & { exp?: number };
    if (data.exp && Date.now() > data.exp) return null;
    return data;
  } catch {
    return null;
  }
}

export const cookieOpts = (maxAgeDays: number) => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: maxAgeDays * 86400,
});

export type SessionUser = { id: number; code: string; email: string; first_name: string; last_name: string };

export async function currentUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  const s = verify<{ uid: number }>(jar.get(USER_COOKIE)?.value);
  if (!s?.uid) return null;
  const rows = await q<SessionUser>(
    "SELECT id, code, email, first_name, last_name FROM users WHERE id = $1",
    [s.uid]
  );
  return rows[0] ?? null;
}

export async function isAdmin(): Promise<boolean> {
  const jar = await cookies();
  const s = verify<{ admin: boolean }>(jar.get(ADMIN_COOKIE)?.value);
  return !!s?.admin;
}

export function checkAdminPassword(pw: string) {
  const real = process.env.ADMIN_PASSWORD;
  if (!real) return false;
  const a = createHash("sha256").update(pw).digest();
  const b = createHash("sha256").update(real).digest();
  return timingSafeEqual(a, b);
}

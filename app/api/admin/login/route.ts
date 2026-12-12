import { ADMIN_COOKIE, checkAdminPassword, cookieOpts, sign } from "@/lib/auth";
import { body, fail, json } from "@/lib/http";

export async function POST(req: Request) {
  if (!process.env.ADMIN_PASSWORD) return fail("Configura la variable ADMIN_PASSWORD en el servidor.", 500);
  const { password } = await body<{ password: string }>(req);
  await new Promise((r) => setTimeout(r, 400)); // frena intentos por fuerza bruta
  if (!checkAdminPassword(String(password ?? ""))) return fail("Clave incorrecta.", 401);
  const res = json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, sign({ admin: true, exp: Date.now() + 7 * 86400_000 }), cookieOpts(7));
  return res;
}

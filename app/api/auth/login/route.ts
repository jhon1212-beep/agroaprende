import { q } from "@/lib/db";
import { sign, USER_COOKIE, cookieOpts } from "@/lib/auth";
import { body, fail, json, serverError } from "@/lib/http";

const clean = (s: unknown) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, 60);
const title = (s: string) => s.toLowerCase().replace(/(^|\s|-)\p{L}/gu, (m) => m.toUpperCase());

export async function POST(req: Request) {
  try {
    const b = await body(req);
    const email = clean(b.email).toLowerCase();
    const first = title(clean(b.firstName));
    const last = title(clean(b.lastName));
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return fail("Ingresa un correo válido.");
    if (first.length < 2) return fail("Ingresa tu nombre.");
    if (last.length < 2) return fail("Ingresa tu apellido.");

    const rows = await q<{ id: number; code: string | null }>(
      `INSERT INTO users (email, first_name, last_name, last_seen) VALUES ($1,$2,$3, now())
       ON CONFLICT (email) DO UPDATE SET first_name=EXCLUDED.first_name, last_name=EXCLUDED.last_name, last_seen=now()
       RETURNING id, code`,
      [email, first, last]
    );
    let { id, code } = rows[0];
    if (!code) {
      // Código correlativo sin saltos (AGRO-0001, AGRO-0002, ...)
      const r = await q<{ code: string }>(
        "UPDATE users SET code = 'AGRO-' || lpad(nextval('user_code_seq')::text, 4, '0') WHERE id=$1 AND code IS NULL RETURNING code",
        [id]
      );
      code = r[0]?.code ?? code;
    }
    const res = json({ ok: true, code });
    res.cookies.set(USER_COOKIE, sign({ uid: id, exp: Date.now() + 90 * 86400_000 }), cookieOpts(90));
    return res;
  } catch (e) {
    return serverError(e);
  }
}

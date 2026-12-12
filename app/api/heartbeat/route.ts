import { q, TODAY } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { fail, json, serverError } from "@/lib/http";

// El cliente envía un latido cada 30 s mientras la app está visible y en uso.
// El servidor suma el tiempo real transcurrido desde el último latido (de cualquier pestaña), así varias
// pestañas abiertas no duplican el tiempo. Si pasaron más de 90 s, se considera pausa y no suma.
export async function POST() {
  try {
    const u = await currentUser();
    if (!u) return fail("No autenticado", 401);
    const rows = await q<{ add: number }>(
      `WITH prev AS (SELECT last_beat FROM users WHERE id=$1),
       upd AS (UPDATE users SET last_beat=now(), last_seen=now() WHERE id=$1)
       SELECT CASE WHEN p.last_beat IS NULL THEN 0
                   WHEN now()-p.last_beat > interval '90 seconds' THEN 0
                   ELSE LEAST(35, GREATEST(0, EXTRACT(EPOCH FROM now()-p.last_beat)))::int END AS add
       FROM prev p`,
      [u.id]
    );
    const credit = rows[0]?.add ?? 0;
    const r = await q<{ seconds: number }>(
      `INSERT INTO usage_daily (user_id, day, seconds) VALUES ($1, ${TODAY}, $2)
       ON CONFLICT (user_id, day) DO UPDATE SET seconds = usage_daily.seconds + EXCLUDED.seconds
       RETURNING seconds`,
      [u.id, credit]
    );
    return json({ todaySec: r[0].seconds });
  } catch (e) {
    return serverError(e);
  }
}

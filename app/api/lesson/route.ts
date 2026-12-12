import { q } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { getCapsule } from "@/lib/content";
import { body, fail, json, serverError } from "@/lib/http";

export async function POST(req: Request) {
  try {
    const u = await currentUser();
    if (!u) return fail("No autenticado", 401);
    const { capsuleId } = await body<{ capsuleId: string }>(req);
    if (!getCapsule(capsuleId)) return fail("Cápsula no encontrada", 404);
    await q(
      `INSERT INTO capsule_progress (user_id, capsule_id, lesson_done) VALUES ($1,$2,true)
       ON CONFLICT (user_id, capsule_id) DO UPDATE SET lesson_done=true, updated_at=now()`,
      [u.id, capsuleId]
    );
    return json({ ok: true });
  } catch (e) {
    return serverError(e);
  }
}

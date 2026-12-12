import { q } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { getCapsule, type Question } from "@/lib/content";
import { body, fail, json, serverError } from "@/lib/http";

// Registra un intento. La calificación se calcula en el servidor.
export async function POST(req: Request) {
  try {
    const u = await currentUser();
    if (!u) return fail("No autenticado", 401);
    const b = await body<{ capsuleId: string; setId?: number; answers: Record<string, number> }>(req);
    const cap = getCapsule(b.capsuleId);
    if (!cap) return fail("Cápsula no encontrada", 404);
    const answers = b.answers && typeof b.answers === "object" ? b.answers : {};

    let questions: Question[] = cap.questions;
    let kind = "capsula";
    if (b.setId) {
      const set = await q<{ questions: Question[]; source: string }>(
        "SELECT questions, source FROM practice_sets WHERE id=$1 AND user_id=$2",
        [b.setId, u.id]
      );
      if (!set[0]) return fail("Práctica no encontrada", 404);
      questions = set[0].questions;
      kind = set[0].source === "ia" ? "refuerzo-ia" : "refuerzo";
    }
    const detail = questions.map((qq) => ({
      id: qq.id,
      q: qq.q,
      chosen: typeof answers[qq.id] === "number" ? answers[qq.id] : null,
      correct: answers[qq.id] === qq.answer,
    }));
    const correct = detail.filter((d) => d.correct).length;
    const total = questions.length;
    const pct = Math.round((correct / total) * 100);

    await q(
      "INSERT INTO attempts (user_id, capsule_id, module_id, kind, correct, total, pct, answers) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)",
      [u.id, cap.id, cap.moduleId, kind, correct, total, pct, JSON.stringify(detail)]
    );
    await q(
      `INSERT INTO capsule_progress (user_id, capsule_id, lesson_done, attempts, best_pct, last_pct) VALUES ($1,$2,true,1,$3,$3)
       ON CONFLICT (user_id, capsule_id) DO UPDATE SET attempts=capsule_progress.attempts+1,
         best_pct=GREATEST(COALESCE(capsule_progress.best_pct,0), EXCLUDED.best_pct), last_pct=EXCLUDED.last_pct, updated_at=now()`,
      [u.id, cap.id, pct]
    );
    return json({ correct, total, pct });
  } catch (e) {
    return serverError(e);
  }
}

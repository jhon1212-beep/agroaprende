import { q } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { getCapsule, type Question } from "@/lib/content";
import { aiEnabled, aiPractice, bankPractice } from "@/lib/ai";
import { body, fail, json, serverError } from "@/lib/http";

export const maxDuration = 60;

// Crea una práctica de refuerzo: generada por IA (si está disponible) o tomada del banco.
export async function POST(req: Request) {
  try {
    const u = await currentUser();
    if (!u) return fail("No autenticado", 401);
    const { capsuleId } = await body<{ capsuleId: string }>(req);
    const cap = getCapsule(capsuleId);
    if (!cap) return fail("Cápsula no encontrada", 404);

    // Preguntas falladas recientemente en esta cápsula (para orientar a la IA)
    const recent = await q<{ answers: { q: string; correct: boolean }[] }>(
      "SELECT answers FROM attempts WHERE user_id=$1 AND capsule_id=$2 ORDER BY created_at DESC LIMIT 3",
      [u.id, capsuleId]
    );
    const missed = [...new Set(recent.flatMap((r) => r.answers.filter((a) => !a.correct).map((a) => a.q)))].slice(0, 5);

    let questions: Question[];
    let source = "banco";
    if (aiEnabled()) {
      try {
        questions = await aiPractice(capsuleId, missed);
        source = "ia";
      } catch (e) {
        console.error("[practice] IA falló, uso banco:", e);
        questions = bankPractice(capsuleId);
      }
    } else {
      questions = bankPractice(capsuleId);
    }
    const rows = await q<{ id: number }>(
      "INSERT INTO practice_sets (user_id, capsule_id, source, questions) VALUES ($1,$2,$3,$4) RETURNING id",
      [u.id, capsuleId, source, JSON.stringify(questions)]
    );
    return json({ setId: rows[0].id, source, questions });
  } catch (e) {
    return serverError(e);
  }
}

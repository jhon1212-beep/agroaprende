import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { CAPSULES, getCapsule, getModule, type Question, PASS_PCT, DAILY_GOAL_MIN } from "./content";
import type { Progress } from "./stats";
import { examSimilarity, forbiddenScenarios, SIMILARITY_LIMIT } from "./similarity";

import { geminiJSON, geminiStream } from "./gemini";
export { basicReply } from "./tutor-basic";

export const MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-5-5";

// Proveedor de IA: Gemini (gratis) si hay GEMINI_API_KEY; Claude si hay ANTHROPIC_API_KEY.
// AI_PROVIDER=claude|gemini permite forzar uno cuando existen ambas claves.
export function provider(): "gemini" | "claude" | null {
  const g = !!process.env.GEMINI_API_KEY, c = !!process.env.ANTHROPIC_API_KEY;
  const pref = (process.env.AI_PROVIDER || "").toLowerCase();
  if (pref === "claude" && c) return "claude";
  if (pref === "gemini" && g) return "gemini";
  return g ? "gemini" : c ? "claude" : null;
}
export const aiEnabled = () => provider() !== null;

let _client: Anthropic | null = null;
function client() {
  if (!_client) _client = new Anthropic({ timeout: 60_000, maxRetries: 2 });
  return _client;
}

// Respaldo automático si el modelo principal rechaza una solicitud (solo modelos que lo admiten)
function fallbackParams() {
  const supports = /^claude-(opus-5|fable-5|sonnet-5-5)/.test(MODEL);
  return supports
    ? { betas: ["server-side-fallback-2026-07-01"] as Anthropic.Beta.AnthropicBeta[], fallbacks: "default" as const }
    : {};
}

export function learnerContext(name: string, p: Progress) {
  const mod = (id: string) => getModule(id)?.title ?? id;
  const weak = p.weak.length
    ? p.weak.map((w) => `- ${w.title} (${mod(w.moduleId)}): ${w.pct}%`).join("\n")
    : "- Ninguna por debajo del " + PASS_PCT + "% por ahora.";
  const mods = p.modules
    .map((m) => `- ${mod(m.id)}: ${m.done}/${m.total} cápsulas aprobadas, promedio ${m.avg ?? "sin datos"}%`)
    .join("\n");
  return `Participante (nombre de pila): ${name}
Uso hoy: ${Math.round(p.todaySec / 60)} min (meta ${DAILY_GOAL_MIN} min). Racha: ${p.streak} días.
Avance por módulo:
${mods}
Cápsulas que requieren refuerzo (último intento < ${PASS_PCT}%):
${weak}`;
}

const SYLLABUS = CAPSULES.map((c) => `- [${c.id}] ${c.title}: ${c.keyFact}`).join("\n");

const TUTOR_SYSTEM = () => `Eres "AgroTutor", el tutor de inteligencia artificial de AgroAprende, una app de microlearning para técnicos e ingenieros agroindustriales del Perú.
Áreas: (1) empaque e industrialización, (2) gestión térmica y cadena de frío, (3) higiene y seguridad en planta.

Cómo enseñas:
- Responde siempre en español claro y técnico, adecuado para personal con formación técnica o de ingeniería.
- Sé breve: entre 80 y 220 palabras salvo que pidan más detalle. Usa viñetas cortas y, cuando ayude, un mini caso de planta.
- Explica el "por qué" (mecanismo físico, químico o microbiológico) y la acción correcta en planta.
- Cita la base técnica cuando aporte (Codex CAC/RCP 23, FDA 21 CFR 113, HACCP RM 449-2006/MINSA, Ley 29783, DS 005-2012-TR, POES/DIGESA).
- Prioriza las cápsulas en las que el participante está por debajo del ${PASS_PCT}%.
- Cuando te pidan practicar, plantea UNA pregunta de opción múltiple nueva (A-D), espera la respuesta y luego retroalimenta.
- Si preguntan algo fuera de estas áreas, redirige amablemente al temario.
- Nunca inventes datos de normas; si no estás seguro, dilo.
- Cuando plantees preguntas de práctica, usa casos similares que desarrollen el principio, pero con otro producto, otro síntoma u otro ángulo (prevención, verificación, cálculo). No reproduzcas casos típicos de examen.
- No uses tablas grandes ni encabezados; usa texto simple con viñetas y **negritas** puntuales.

Temario de la app (cápsulas):
${SYLLABUS}

Escenarios de la prueba de evaluación que NO debes reproducir ni parafrasear en tus preguntas de práctica (sí puedes enseñar los principios técnicos que los explican, con otros casos):
${forbiddenScenarios()}`;

export type ChatMsg = { role: "user" | "assistant"; content: string };

export function tutorStream(contextText: string, history: ChatMsg[], fallbackText: string): ReadableStream<Uint8Array> {
  let sent = 0;
  const enc = new TextEncoder();
  return new ReadableStream({
    async start(controller) {
      try {
        if (provider() === "gemini") {
          for await (const t of geminiStream(TUTOR_SYSTEM() + "\n\nDatos actuales del participante:\n" + contextText, history)) {
            sent += t.length;
            controller.enqueue(enc.encode(t));
          }
          return;
        }
        const stream = client().beta.messages.stream({
          model: MODEL,
          max_tokens: 4000,
          output_config: { effort: "low" },
          system: [
            { type: "text", text: TUTOR_SYSTEM(), cache_control: { type: "ephemeral" } },
            { type: "text", text: "Datos actuales del participante:\n" + contextText },
          ],
          messages: history,
          ...fallbackParams(),
        });
        for await (const ev of stream) {
          if (ev.type === "content_block_delta" && ev.delta.type === "text_delta") {
            sent += ev.delta.text.length;
            controller.enqueue(enc.encode(ev.delta.text));
          }
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") {
          controller.enqueue(enc.encode("\n\nNo puedo ayudar con esa consulta. Probemos con un tema del temario."));
        }
      } catch (e) {
        console.error("[tutor] error IA:", e);
        // Si la IA no respondió (sin cupo gratuito, sin conexión, etc.), contesta el tutor básico
        controller.enqueue(
          enc.encode(sent ? "\n\n(Se interrumpió la respuesta de la IA. Inténtalo de nuevo.)" : fallbackText)
        );
      } finally {
        controller.close();
      }
    },
  });
}

// ───────── Generación de práctica de refuerzo ─────────
const PracticeSchema = z.object({
  questions: z
    .array(
      z.object({
        q: z.string().min(10),
        options: z.array(z.string().min(1)).length(4),
        answer: z.coerce.number().int().min(0).max(3),
        why: z.string().min(5),
      })
    )
    .min(3),
});

const PRACTICE_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["questions"],
  properties: {
    questions: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["q", "options", "answer", "why"],
        properties: {
          q: { type: "string", description: "Enunciado: un caso breve de planta" },
          options: { type: "array", items: { type: "string" }, description: "Exactamente 4 alternativas" },
          answer: { type: "integer", description: "Índice 0-3 de la alternativa correcta" },
          why: { type: "string", description: "Retroalimentación de 1-2 oraciones" },
        },
      },
    },
  },
};

function shuffle<T>(a: T[]) {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

export function bankPractice(capsuleId: string): Question[] {
  const cap = getCapsule(capsuleId)!;
  const same = cap.questions;
  const others = CAPSULES.filter((c) => c.moduleId === cap.moduleId && c.id !== cap.id).flatMap((c) => c.questions);
  return shuffle([...same, ...shuffle(others).slice(0, 1)]);
}

export async function aiPractice(capsuleId: string, missed: string[]): Promise<Question[]> {
  const cap = getCapsule(capsuleId)!;
  const prompt = `Genera 7 preguntas NUEVAS de opción múltiple para reforzar la cápsula "${cap.title}" (${getModule(cap.moduleId)?.title}).

Contenido de la cápsula:
${cap.points.map((x) => "- " + x).join("\n")}
Idea clave: ${cap.keyFact}
Error común: ${cap.commonError}
${missed.length ? `\nEl participante falló recientemente en estas preguntas (refuerza esos conceptos con escenarios DIFERENTES, sin copiarlas):\n${missed.map((m) => "- " + m).join("\n")}` : ""}

OBJETIVO PEDAGÓGICO: casos SIMILARES que desarrollen el mismo principio técnico, pero NUNCA idénticos a una prueba de evaluación. Los participantes rendirán después una prueba con los escenarios listados abajo; si tus preguntas se parecen a ellos se genera sesgo de memorización y se invalida la investigación.

Escenarios PROHIBIDOS (no los reproduzcas ni los parafrasees; no uses la misma combinación de producto + síntoma + pregunta):
${forbiddenScenarios()}

Cómo lograr casos similares pero distintos:
- Cambia el ángulo: prevención, verificación, registro, cálculo sencillo, interpretación de un dato, consecuencia de una desviación o qué hacer después; evita preguntar "¿cuál es la causa?" del mismo síntoma.
- Usa otros productos, equipos o etapas (p. ej. espárrago, alcachofa, mango, palta, pimiento, uva, néctares, salsas, pulpas congeladas).
- Nivel técnico/ingeniería, contexto de plantas agroindustriales del Perú.
- Exactamente 4 alternativas plausibles, una sola correcta; varía la posición de la correcta. Evita "todas las anteriores".
- Retroalimentación breve que explique el porqué.`;

  const parsed = PracticeSchema.parse(await generatePracticeJSON(prompt));
  // Filtro anti-sesgo: se descartan las preguntas demasiado parecidas a los casos del instrumento
  return filterSafe(parsed.questions);
}

async function generatePracticeJSON(prompt: string): Promise<unknown> {
  if (provider() === "gemini") {
    return geminiJSON(
      "Eres un diseñador instruccional experto en agroindustria. Respondes SOLO con JSON válido con esta forma: " +
        '{"questions":[{"q":"enunciado","options":["A","B","C","D"],"answer":0,"why":"retroalimentación"}]}. ' +
        "answer es el índice 0-3 de la alternativa correcta. Todo en español.",
      prompt
    );
  }
  const res = await client().beta.messages.create({
    model: MODEL,
    max_tokens: 10000,
    output_config: { effort: "low", format: { type: "json_schema", schema: PRACTICE_JSON_SCHEMA } },
    messages: [{ role: "user", content: prompt }],
    ...fallbackParams(),
  });
  if (res.stop_reason === "refusal" || res.stop_reason === "max_tokens") throw new Error("Respuesta IA incompleta");
  const text = res.content.map((b) => (b.type === "text" ? b.text : "")).join("");
  return JSON.parse(text);
}

function filterSafe(questions: z.infer<typeof PracticeSchema>["questions"]): Question[] {
  const safe = questions.filter((x) => {
    const sim = examSimilarity(x.q, x.options[x.answer]);
    if (sim.score >= SIMILARITY_LIMIT) console.warn(`[practice] descartada por parecido al caso ${sim.n} (${sim.score.toFixed(2)})`);
    return sim.score < SIMILARITY_LIMIT;
  });
  if (safe.length < 3) throw new Error("Muy pocas preguntas superaron el filtro anti-sesgo");
  return safe.slice(0, 5).map((x, i) => ({ id: `ai${i + 1}`, ...x }));
}

import { isAdmin } from "@/lib/auth";
import { provider, MODEL } from "@/lib/ai";
import { geminiPing } from "@/lib/gemini";
import { fail, json } from "@/lib/http";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

// Diagnóstico de la IA para el administrador: qué proveedor está activo y si responde.
export async function GET() {
  if (!(await isAdmin())) return fail("No autorizado", 401);
  const p = provider();
  const vars = {
    GEMINI_API_KEY: !!process.env.GEMINI_API_KEY,
    ANTHROPIC_API_KEY: !!process.env.ANTHROPIC_API_KEY,
  };
  if (!p)
    return json({ ok: false, provider: null, vars, message: "No hay ninguna clave de IA configurada en este despliegue. Agrega GEMINI_API_KEY en Vercel y haz Redeploy." });
  if (p === "claude") return json({ ok: true, provider: "claude", model: MODEL, vars, message: "Claude configurado." });
  const r = await geminiPing();
  return json({ provider: "gemini", vars, ...r });
}

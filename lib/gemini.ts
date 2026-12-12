// Cliente mínimo de Google Gemini (capa gratuita de Google AI Studio) usando su API REST.
// Clave gratis en https://aistudio.google.com/apikey → variable GEMINI_API_KEY

const BASE = "https://generativelanguage.googleapis.com/v1beta/models";

// Se prueba el modelo configurado y, si no existe, los siguientes de la lista.
function models() {
  const list = [process.env.GEMINI_MODEL, "gemini-flash-latest", "gemini-2.5-flash", "gemini-2.0-flash"];
  return [...new Set(list.filter(Boolean) as string[])];
}
let workingModel: string | null = null;

export type GMsg = { role: "user" | "assistant"; content: string };

function body(system: string, messages: GMsg[], json: boolean) {
  return JSON.stringify({
    systemInstruction: { parts: [{ text: system }] },
    contents: messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
    generationConfig: {
      temperature: json ? 0.8 : 0.6,
      maxOutputTokens: json ? 8192 : 2048,
      ...(json ? { responseMimeType: "application/json" } : {}),
    },
  });
}

async function call(path: string, payload: string, signal?: AbortSignal) {
  const key = process.env.GEMINI_API_KEY!;
  let lastErr = "";
  for (const m of workingModel ? [workingModel] : models()) {
    const r = await fetch(`${BASE}/${m}:${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: payload,
      signal,
    });
    if (r.ok) {
      workingModel = m;
      return r;
    }
    lastErr = `${r.status} ${(await r.text()).slice(0, 300)}`;
    if (r.status !== 404) break; // solo se cambia de modelo si este no existe
  }
  throw new Error("Gemini: " + lastErr);
}

// Respuesta en streaming (texto) para el chat
export async function* geminiStream(system: string, messages: GMsg[]): AsyncGenerator<string> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 55_000);
  try {
    const r = await call("streamGenerateContent?alt=sse", body(system, messages, false), ctrl.signal);
    const reader = r.body!.getReader();
    const dec = new TextDecoder();
    let buf = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let i;
      while ((i = buf.indexOf("\n")) >= 0) {
        const line = buf.slice(0, i).trim();
        buf = buf.slice(i + 1);
        if (!line.startsWith("data:")) continue;
        try {
          const d = JSON.parse(line.slice(5));
          const parts = d?.candidates?.[0]?.content?.parts ?? [];
          for (const p of parts) if (typeof p.text === "string" && !p.thought) yield p.text;
        } catch {
          /* fragmento incompleto */
        }
      }
    }
  } finally {
    clearTimeout(timer);
  }
}

// Respuesta completa en JSON (para generar prácticas)
export async function geminiJSON(system: string, prompt: string): Promise<unknown> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 55_000);
  try {
    const r = await call("generateContent", body(system, [{ role: "user", content: prompt }], true), ctrl.signal);
    const d = await r.json();
    const text = (d?.candidates?.[0]?.content?.parts ?? [])
      .filter((p: { thought?: boolean }) => !p.thought)
      .map((p: { text?: string }) => p.text ?? "")
      .join("");
    const clean = text.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "").trim();
    return JSON.parse(clean);
  } finally {
    clearTimeout(timer);
  }
}

// Prueba corta de conexión (para el panel de administrador)
export async function geminiPing(): Promise<{ ok: boolean; model?: string; message: string }> {
  try {
    const r = await call("generateContent", body("Responde solo: OK", [{ role: "user", content: "Prueba" }], false));
    const d = await r.json();
    const text = (d?.candidates?.[0]?.content?.parts ?? []).map((p: { text?: string }) => p.text ?? "").join("").trim();
    return { ok: true, model: workingModel ?? undefined, message: `Gemini responde correctamente (${workingModel}): "${text.slice(0, 40)}"` };
  } catch (e) {
    const msg = String((e as Error).message || e);
    let hint = msg;
    if (/API_KEY_INVALID|API key not valid|400/.test(msg)) hint = "La clave GEMINI_API_KEY no es válida. Revisa que la copiaste completa (empieza con AIza) y sin espacios.";
    else if (/429|RESOURCE_EXHAUSTED|quota/i.test(msg)) hint = "Se agotó el cupo gratuito por ahora (por minuto o por día). Se renueva solo; mientras tanto el tutor usa el modo básico.";
    else if (/403|PERMISSION_DENIED/.test(msg)) hint = "Google rechazó la clave (permiso denegado). Crea una nueva clave en aistudio.google.com/apikey.";
    else if (/404/.test(msg)) hint = "No se encontró el modelo. Borra la variable GEMINI_MODEL en Vercel o usa gemini-flash-latest.";
    return { ok: false, message: hint, detail: msg.slice(0, 300) } as { ok: boolean; message: string };
  }
}

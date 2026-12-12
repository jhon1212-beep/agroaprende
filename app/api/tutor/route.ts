import { q } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { getProgress } from "@/lib/stats";
import { aiEnabled, basicReply, learnerContext, tutorStream, type ChatMsg } from "@/lib/ai";
import { body, fail, json, serverError } from "@/lib/http";

export const maxDuration = 60;

export async function GET() {
  try {
    const u = await currentUser();
    if (!u) return fail("No autenticado", 401);
    const rows = await q<ChatMsg>(
      "SELECT role, content FROM (SELECT role, content, created_at, id FROM tutor_messages WHERE user_id=$1 ORDER BY id DESC LIMIT 40) t ORDER BY id",
      [u.id]
    );
    return json({ messages: rows, ai: aiEnabled() });
  } catch (e) {
    return serverError(e);
  }
}

export async function POST(req: Request) {
  try {
    const u = await currentUser();
    if (!u) return fail("No autenticado", 401);
    const { message } = await body<{ message: string }>(req);
    const text = String(message ?? "").trim().slice(0, 2000);
    if (!text) return fail("Escribe un mensaje.");

    await q("INSERT INTO tutor_messages (user_id, role, content) VALUES ($1,'user',$2)", [u.id, text]);
    const progress = await getProgress(u.id);

    const firstName = u.first_name.split(" ")[0];
    const last = await q<{ content: string }>(
      "SELECT content FROM tutor_messages WHERE user_id=$1 AND role='assistant' ORDER BY id DESC OFFSET 0 LIMIT 1",
      [u.id]
    );
    const basic = basicReply(text, progress, firstName, last[0]?.content ?? "");
    if (!aiEnabled()) {
      const reply = basic;
      await q("INSERT INTO tutor_messages (user_id, role, content) VALUES ($1,'assistant',$2)", [u.id, reply]);
      return new Response(reply, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
    }

    // Últimos mensajes como memoria de la conversación (deben alternar y empezar por el usuario)
    const hist = await q<ChatMsg>(
      "SELECT role, content FROM (SELECT id, role, content FROM tutor_messages WHERE user_id=$1 ORDER BY id DESC LIMIT 12) t ORDER BY id",
      [u.id]
    );
    const history: ChatMsg[] = [];
    for (const m of hist) {
      if (!m.content.trim()) continue;
      const last = history[history.length - 1];
      if (last && last.role === m.role) last.content += "\n\n" + m.content;
      else history.push({ role: m.role, content: m.content });
    }
    while (history.length && history[0].role !== "user") history.shift();

    const ctx = learnerContext(firstName, progress);
    const upstream = tutorStream(ctx, history, basic);
    // Guardamos la respuesta completa al terminar el streaming
    let full = "";
    const dec = new TextDecoder();
    const tap = new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        full += dec.decode(chunk, { stream: true });
        controller.enqueue(chunk);
      },
      async flush() {
        if (full.trim()) {
          await q("INSERT INTO tutor_messages (user_id, role, content) VALUES ($1,'assistant',$2)", [u.id, full]).catch(
            console.error
          );
        }
      },
    });
    return new Response(upstream.pipeThrough(tap), {
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-cache, no-transform" },
    });
  } catch (e) {
    return serverError(e);
  }
}

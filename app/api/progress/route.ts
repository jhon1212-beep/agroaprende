import { currentUser } from "@/lib/auth";
import { getProgress } from "@/lib/stats";
import { aiEnabled } from "@/lib/ai";
import { fail, json, serverError } from "@/lib/http";

export async function GET() {
  try {
    const u = await currentUser();
    if (!u) return fail("No autenticado", 401);
    return json({ user: u, progress: await getProgress(u.id), ai: aiEnabled() });
  } catch (e) {
    return serverError(e);
  }
}

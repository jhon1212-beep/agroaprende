import { isAdmin } from "@/lib/auth";
import { adminUserDetail } from "@/lib/admin";
import { fail, json, serverError } from "@/lib/http";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    if (!(await isAdmin())) return fail("No autorizado", 401);
    const { id } = await ctx.params;
    const d = await adminUserDetail(Number(id));
    if (!d) return fail("Usuario no encontrado", 404);
    return json(d);
  } catch (e) {
    return serverError(e);
  }
}

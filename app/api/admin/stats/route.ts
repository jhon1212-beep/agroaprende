import { isAdmin } from "@/lib/auth";
import { adminOverview } from "@/lib/admin";
import { fail, json, serverError } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    if (!(await isAdmin())) return fail("No autorizado", 401);
    return json(await adminOverview());
  } catch (e) {
    return serverError(e);
  }
}

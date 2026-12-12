import { isAdmin } from "@/lib/auth";
import { adminOverview } from "@/lib/admin";
import { q } from "@/lib/db";
import { fail, serverError } from "@/lib/http";

const esc = (v: unknown) => {
  const s = v === null || v === undefined ? "" : String(v);
  return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const csv = (rows: unknown[][]) => "﻿" + rows.map((r) => r.map(esc).join(",")).join("\r\n");

export async function GET(req: Request) {
  try {
    if (!(await isAdmin())) return fail("No autorizado", 401);
    const type = new URL(req.url).searchParams.get("tipo") ?? "usuarios";
    let content = "";
    if (type === "uso") {
      const r = await q<{ code: string; email: string; name: string; day: string; minutes: string }>(
        `SELECT u.code, u.email, u.first_name||' '||u.last_name AS name, to_char(d.day,'YYYY-MM-DD') AS day, ROUND(d.seconds/60.0,1) AS minutes
         FROM usage_daily d JOIN users u ON u.id=d.user_id ORDER BY d.day, u.code`
      );
      content = csv([["codigo", "correo", "nombre", "fecha", "minutos"], ...r.map((x) => [x.code, x.email, x.name, x.day, x.minutes])]);
    } else if (type === "intentos") {
      const r = await q<Record<string, unknown>>(
        `SELECT u.code, u.email, a.module_id, a.capsule_id, a.kind, a.correct, a.total, a.pct,
                to_char(a.created_at AT TIME ZONE 'America/Lima','YYYY-MM-DD HH24:MI') AS fecha
         FROM attempts a JOIN users u ON u.id=a.user_id ORDER BY a.created_at`
      );
      content = csv([
        ["codigo", "correo", "modulo", "capsula", "tipo", "correctas", "total", "porcentaje", "fecha"],
        ...r.map((x) => [x.code, x.email, x.module_id, x.capsule_id, x.kind, x.correct, x.total, x.pct, x.fecha]),
      ]);
    } else {
      const o = await adminOverview();
      content = csv([
        ["codigo", "nombre", "correo", "registro", "ultimo_acceso", "min_hoy", "min_total", "dias_activos", "dias_meta_15min",
          "prom_min_dia", "intentos", "consultas_ia", "empaque_%", "frio_%", "seguridad_%", "promedio_%", "temas_a_reforzar"],
        ...o.users.map((u) => [u.code, u.name, u.email, String(u.created_at).slice(0, 10), u.last_seen ? new Date(u.last_seen).toISOString().slice(0, 16).replace("T", " ") : "",
          u.todayMin, u.totalMin, u.daysActive, u.goalDays, u.avgMinPerDay, u.attempts, u.tutorMsgs,
          u.modules.empaque, u.modules.frio, u.modules.seguridad, u.overall, u.weak.join(" | ")]),
      ]);
    }
    return new Response(content, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="agroaprende-${type}.csv"`,
      },
    });
  } catch (e) {
    return serverError(e);
  }
}

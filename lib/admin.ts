import { q, TODAY } from "./db";
import { CAPSULES, MODULES, PASS_PCT, DAILY_GOAL_MIN, MIN_DAILY_MIN } from "./content";

const modOf = new Map(CAPSULES.map((c) => [c.id, c.moduleId]));

export type AdminUserRow = {
  id: number;
  code: string;
  email: string;
  name: string;
  created_at: string;
  last_seen: string | null;
  todayMin: number;
  totalMin: number;
  daysActive: number;
  goalDays: number;
  avgMinPerDay: number;
  attempts: number;
  tutorMsgs: number;
  modules: Record<string, number | null>;
  overall: number | null;
  weak: string[];
  status: "al-dia" | "bajo-uso" | "inactivo" | "refuerzo";
};

export async function adminOverview() {
  const [users, usage, caps, att, tut, todayRow] = await Promise.all([
    q<{ id: number; code: string; email: string; first_name: string; last_name: string; created_at: string; last_seen: string | null }>(
      "SELECT id, code, email, first_name, last_name, created_at, last_seen FROM users ORDER BY id"
    ),
    q<{ user_id: number; today: number; total: number; days: number; goal: number; minday: number }>(
      `SELECT user_id,
        COALESCE(SUM(seconds) FILTER (WHERE day=${TODAY}),0)::int AS today,
        SUM(seconds)::int AS total,
        COUNT(*) FILTER (WHERE seconds>0)::int AS days,
        COUNT(*) FILTER (WHERE seconds>=${DAILY_GOAL_MIN * 60})::int AS goal,
        COUNT(*) FILTER (WHERE seconds>=${MIN_DAILY_MIN * 60})::int AS minday
       FROM usage_daily GROUP BY user_id`
    ),
    q<{ user_id: number; capsule_id: string; last_pct: number | null; best_pct: number | null }>(
      "SELECT user_id, capsule_id, last_pct, best_pct FROM capsule_progress WHERE last_pct IS NOT NULL"
    ),
    q<{ user_id: number; n: number }>("SELECT user_id, COUNT(*)::int AS n FROM attempts GROUP BY user_id"),
    q<{ user_id: number; n: number }>(
      "SELECT user_id, COUNT(*)::int AS n FROM tutor_messages WHERE role='user' GROUP BY user_id"
    ),
    q<{ today: string }>(`SELECT to_char(${TODAY},'YYYY-MM-DD') AS today`),
  ]);

  const uMap = new Map(usage.map((x) => [x.user_id, x]));
  const aMap = new Map(att.map((x) => [x.user_id, x.n]));
  const tMap = new Map(tut.map((x) => [x.user_id, x.n]));
  const capsByUser = new Map<number, typeof caps>();
  for (const c of caps) {
    if (!capsByUser.has(c.user_id)) capsByUser.set(c.user_id, []);
    capsByUser.get(c.user_id)!.push(c);
  }

  const rows: AdminUserRow[] = users.map((u) => {
    const us = uMap.get(u.id);
    const list = capsByUser.get(u.id) ?? [];
    const modules: Record<string, number | null> = {};
    for (const m of MODULES) {
      const v = list.filter((c) => modOf.get(c.capsule_id) === m.id).map((c) => c.last_pct as number);
      modules[m.id] = v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null;
    }
    const all = list.map((c) => c.last_pct as number);
    const weak = list
      .filter((c) => (c.last_pct as number) < PASS_PCT)
      .map((c) => CAPSULES.find((k) => k.id === c.capsule_id)?.title ?? c.capsule_id);
    const daysSince = u.last_seen ? (Date.now() - new Date(u.last_seen).getTime()) / 86400_000 : 999;
    const todayMin = Math.round((us?.today ?? 0) / 60);
    let status: AdminUserRow["status"] = "al-dia";
    if (daysSince > 2) status = "inactivo";
    else if (weak.length) status = "refuerzo";
    else if (todayMin < MIN_DAILY_MIN) status = "bajo-uso";
    return {
      id: u.id,
      code: u.code,
      email: u.email,
      name: `${u.first_name} ${u.last_name}`,
      created_at: u.created_at,
      last_seen: u.last_seen,
      todayMin,
      totalMin: Math.round((us?.total ?? 0) / 60),
      daysActive: us?.days ?? 0,
      goalDays: us?.goal ?? 0,
      avgMinPerDay: us?.days ? Math.round((us.total / us.days / 60) * 10) / 10 : 0,
      attempts: aMap.get(u.id) ?? 0,
      tutorMsgs: tMap.get(u.id) ?? 0,
      modules,
      overall: all.length ? Math.round(all.reduce((a, b) => a + b, 0) / all.length) : null,
      weak,
      status,
    };
  });

  const capsuleStats = CAPSULES.map((c) => {
    const v = caps.filter((x) => x.capsule_id === c.id).map((x) => x.last_pct as number);
    return {
      id: c.id,
      moduleId: c.moduleId,
      title: c.title,
      n: v.length,
      avg: v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null,
      below: v.filter((x) => x < PASS_PCT).length,
    };
  });

  const moduleStats = MODULES.map((m) => {
    const v = rows.map((r) => r.modules[m.id]).filter((x): x is number => x !== null);
    return { id: m.id, title: m.title, avg: v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null, n: v.length };
  });

  const active = rows.filter((r) => r.daysActive > 0);
  return {
    today: todayRow[0].today,
    kpis: {
      users: rows.length,
      activeToday: rows.filter((r) => r.todayMin > 0).length,
      goalToday: rows.filter((r) => r.todayMin >= DAILY_GOAL_MIN).length,
      avgMinPerDay: active.length
        ? Math.round((active.reduce((a, r) => a + r.avgMinPerDay, 0) / active.length) * 10) / 10
        : 0,
      needReinforcement: rows.filter((r) => r.weak.length > 0).length,
    },
    users: rows,
    capsuleStats,
    moduleStats,
  };
}

export async function adminUserDetail(id: number) {
  const [user, usage, attempts, msgs] = await Promise.all([
    q("SELECT id, code, email, first_name, last_name, created_at, last_seen FROM users WHERE id=$1", [id]),
    q<{ day: string; seconds: number }>(
      "SELECT to_char(day,'YYYY-MM-DD') AS day, seconds FROM usage_daily WHERE user_id=$1 ORDER BY day DESC LIMIT 30",
      [id]
    ),
    q(
      "SELECT capsule_id, module_id, kind, correct, total, pct, created_at FROM attempts WHERE user_id=$1 ORDER BY created_at DESC LIMIT 50",
      [id]
    ),
    q(
      "SELECT role, content, created_at FROM tutor_messages WHERE user_id=$1 ORDER BY id DESC LIMIT 30",
      [id]
    ),
  ]);
  if (!user[0]) return null;
  return { user: user[0], usage, attempts, messages: msgs.reverse() };
}

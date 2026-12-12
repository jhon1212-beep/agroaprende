import { q, TODAY } from "./db";
import { CAPSULES, MODULES, PASS_PCT, MASTERY_PCT, MIN_DAILY_MIN, DAILY_GOAL_MIN } from "./content";

export type CapProgress = { lesson_done: boolean; attempts: number; best_pct: number | null; last_pct: number | null };
export type Progress = {
  capsules: Record<string, CapProgress>;
  todaySec: number;
  totalSec: number;
  streak: number;
  goalDays: number;
  xp: number;
  usage14: { day: string; seconds: number }[];
  modules: { id: string; done: number; total: number; avg: number | null }[];
  weak: { id: string; title: string; moduleId: string; pct: number }[];
  pending: { id: string; title: string; moduleId: string }[];
};

export function capStatus(p?: CapProgress) {
  if (!p || p.last_pct === null || p.last_pct === undefined) return p?.lesson_done ? "leida" : "nueva";
  if (p.last_pct >= MASTERY_PCT) return "dominada";
  if (p.last_pct >= PASS_PCT) return "progreso";
  return "refuerzo";
}

function computeStreak(days: { day: string; seconds: number }[], todayStr: string) {
  const ok = new Set(days.filter((d) => d.seconds >= MIN_DAILY_MIN * 60).map((d) => d.day));
  let streak = 0;
  const d = new Date(todayStr + "T12:00:00Z");
  if (!ok.has(todayStr)) d.setUTCDate(d.getUTCDate() - 1); // la racha sigue viva si aún no cumple hoy
  while (ok.has(d.toISOString().slice(0, 10))) {
    streak++;
    d.setUTCDate(d.getUTCDate() - 1);
  }
  return streak;
}

export async function getProgress(userId: number): Promise<Progress> {
  const [caps, usage, xpRows, todayRows] = await Promise.all([
    q<{ capsule_id: string } & CapProgress>(
      "SELECT capsule_id, lesson_done, attempts, best_pct, last_pct FROM capsule_progress WHERE user_id=$1",
      [userId]
    ),
    q<{ day: string; seconds: number }>(
      "SELECT to_char(day,'YYYY-MM-DD') AS day, seconds FROM usage_daily WHERE user_id=$1 ORDER BY day DESC LIMIT 120",
      [userId]
    ),
    q<{ xp: string }>("SELECT COALESCE(SUM(correct),0)*10 AS xp FROM attempts WHERE user_id=$1", [userId]),
    q<{ today: string }>(`SELECT to_char(${TODAY},'YYYY-MM-DD') AS today`),
  ]);
  const today = todayRows[0].today;
  const capsules: Record<string, CapProgress> = {};
  for (const c of caps) capsules[c.capsule_id] = c;

  const usage14: { day: string; seconds: number }[] = [];
  const map = new Map(usage.map((u) => [u.day, u.seconds]));
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today + "T12:00:00Z");
    d.setUTCDate(d.getUTCDate() - i);
    const k = d.toISOString().slice(0, 10);
    usage14.push({ day: k, seconds: map.get(k) ?? 0 });
  }

  const modules = MODULES.map((m) => {
    const list = CAPSULES.filter((c) => c.moduleId === m.id);
    const scored = list.map((c) => capsules[c.id]?.last_pct).filter((v): v is number => typeof v === "number");
    return {
      id: m.id,
      total: list.length,
      done: list.filter((c) => (capsules[c.id]?.last_pct ?? -1) >= PASS_PCT).length,
      avg: scored.length ? Math.round(scored.reduce((a, b) => a + b, 0) / scored.length) : null,
    };
  });

  const weak = CAPSULES.filter((c) => {
    const p = capsules[c.id];
    return p && p.last_pct !== null && p.last_pct < PASS_PCT;
  })
    .map((c) => ({ id: c.id, title: c.title, moduleId: c.moduleId, pct: capsules[c.id].last_pct as number }))
    .sort((a, b) => a.pct - b.pct);

  const pending = CAPSULES.filter((c) => capsules[c.id]?.last_pct == null).map((c) => ({
    id: c.id,
    title: c.title,
    moduleId: c.moduleId,
  }));

  return {
    capsules,
    todaySec: map.get(today) ?? 0,
    totalSec: usage.reduce((a, u) => a + u.seconds, 0),
    streak: computeStreak(usage, today),
    goalDays: usage.filter((u) => u.seconds >= DAILY_GOAL_MIN * 60).length,
    xp: Number(xpRows[0]?.xp ?? 0),
    usage14,
    modules,
    weak,
    pending,
  };
}

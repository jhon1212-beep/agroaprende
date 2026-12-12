"use client";
import Link from "next/link";
import { useApp, Loading } from "@/components/AppShell";
import { Ring, StatusBadge, UsageChart, pctColor } from "@/components/ui";
import { MODULES, DAILY_GOAL_MIN, capsulesOf } from "@/lib/content";

export default function ProgresoPage() {
  const { progress, user } = useApp();
  if (!progress) return <Loading />;
  const totalMin = Math.round(progress.totalSec / 60);
  return (
    <div className="stack">
      <div>
        <h1>📈 Mi progreso</h1>
        <p className="muted" style={{ margin: 0 }}>{user.first_name} {user.last_name} · {user.code}</p>
      </div>
      <div className="grid four">
        <div className="card stat"><b>{totalMin}</b><span>minutos totales</span></div>
        <div className="card stat"><b>🔥 {progress.streak}</b><span>días de racha</span></div>
        <div className="card stat"><b>{progress.goalDays}</b><span>días con meta cumplida</span></div>
        <div className="card stat"><b>⭐ {progress.xp}</b><span>puntos XP</span></div>
      </div>
      <div className="card">
        <h3>Uso diario (últimos 14 días)</h3>
        <UsageChart data={progress.usage14} goalMin={DAILY_GOAL_MIN} />
      </div>
      <div className="grid three">
        {MODULES.map((m) => {
          const mp = progress.modules.find((x) => x.id === m.id)!;
          return (
            <div key={m.id} className="card row">
              <Ring value={mp.avg ?? 0} max={100} label={mp.avg !== null ? `${mp.avg}%` : "—"} sub="promedio" color={pctColor(mp.avg)} size={84} />
              <div>
                <h3 style={{ marginBottom: 2 }}>{m.icon} {m.short}</h3>
                <p className="small muted" style={{ margin: 0 }}>{mp.done}/{mp.total} aprobadas</p>
              </div>
            </div>
          );
        })}
      </div>
      {MODULES.map((m) => (
        <div key={m.id} className="card">
          <h3>{m.icon} {m.title}</h3>
          {capsulesOf(m.id).map((c) => {
            const p = progress.capsules[c.id];
            return (
              <Link key={c.id} href={`/capsula/${c.id}`} className="row between" style={{ padding: "10px 0", borderBottom: "1px solid var(--line)" }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600 }}>{c.title}</div>
                  <div className="small muted">{p?.attempts ? `${p.attempts} intento(s) · mejor ${p.best_pct}%` : "Sin intentos"}</div>
                </div>
                <StatusBadge p={p} />
              </Link>
            );
          })}
        </div>
      ))}
    </div>
  );
}

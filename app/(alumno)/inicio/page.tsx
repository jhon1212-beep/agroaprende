"use client";
import Link from "next/link";
import { useApp, Loading } from "@/components/AppShell";
import { Ring } from "@/components/ui";
import { MODULES, DAILY_GOAL_MIN, getCapsule, getModule } from "@/lib/content";

export default function Inicio() {
  const { user, progress, todaySec } = useApp();
  if (!progress) return <Loading />;
  const min = Math.floor(todaySec / 60);
  const left = Math.max(0, DAILY_GOAL_MIN - min);
  const rec = progress.weak[0] ?? progress.pending[0];
  const recCap = rec ? getCapsule(rec.id) : null;
  const totalCaps = progress.modules.reduce((a, m) => a + m.total, 0);
  const doneCaps = progress.modules.reduce((a, m) => a + m.done, 0);
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Buenos días" : hour < 19 ? "Buenas tardes" : "Buenas noches";

  return (
    <div className="stack">
      <div className="hello">
        <div>
          <p className="muted" style={{ margin: 0 }}>{greet},</p>
          <h1>{user.first_name} 👋</h1>
          <span className="code-chip">Código: {user.code}</span>
        </div>
      </div>

      <div className="card row" style={{ gap: 18 }}>
        <Ring value={min} max={DAILY_GOAL_MIN} label={`${min}`} sub={`de ${DAILY_GOAL_MIN} min`} />
        <div className="grow">
          <h3>{left > 0 ? "Meta de hoy" : "¡Meta diaria cumplida! 🎉"}</h3>
          <p className="muted small" style={{ marginBottom: 8 }}>
            {left > 0
              ? `Te faltan ${left} min para completar tus ${DAILY_GOAL_MIN} minutos de hoy. ¡Una cápsula y listo!`
              : "Excelente constancia. Puedes seguir practicando o reforzar con el tutor IA."}
          </p>
          <div className="row small wrap" style={{ gap: 14 }}>
            <span>🔥 <b>{progress.streak}</b> días de racha</span>
            <span>⭐ <b>{progress.xp}</b> XP</span>
            <span>✅ <b>{doneCaps}/{totalCaps}</b> cápsulas</span>
          </div>
        </div>
      </div>

      {recCap && (
        <Link href={`/capsula/${recCap.id}`} className="card link" style={{ borderLeft: `5px solid ${progress.weak[0] ? "#e03131" : "#37b24d"}` }}>
          <div className="row between">
            <div>
              <span className={`badge ${progress.weak[0] ? "bad" : "ok"}`}>
                {progress.weak[0] ? `Refuerzo recomendado · ${progress.weak[0].pct}%` : "Siguiente cápsula"}
              </span>
              <h3 style={{ marginTop: 8 }}>{recCap.title}</h3>
              <p className="muted small" style={{ margin: 0 }}>
                {getModule(recCap.moduleId)?.icon} {getModule(recCap.moduleId)?.title} · {recCap.minutes} min
              </p>
            </div>
            <span style={{ fontSize: "1.6rem" }}>▶️</span>
          </div>
        </Link>
      )}

      <h2 style={{ marginTop: 24 }}>Módulos</h2>
      <div className="grid two">
        {MODULES.map((m) => {
          const mp = progress.modules.find((x) => x.id === m.id)!;
          return (
            <Link key={m.id} href={`/modulo/${m.id}`} className="card link module-card">
              <div className="icon-bubble" style={{ background: m.color + "1a" }}>{m.icon}</div>
              <div className="grow">
                <h3 style={{ marginBottom: 2 }}>{m.title}</h3>
                <p className="small muted" style={{ marginBottom: 8 }}>{mp.done}/{mp.total} aprobadas{mp.avg !== null ? ` · promedio ${mp.avg}%` : ""}</p>
                <div className="bar"><i style={{ width: `${(mp.done / mp.total) * 100}%`, background: m.color }} /></div>
              </div>
            </Link>
          );
        })}
        <Link href="/tutor" className="card link module-card">
          <div className="icon-bubble" style={{ background: "#7048e81a" }}>🤖</div>
          <div className="grow">
            <h3 style={{ marginBottom: 2 }}>Tutor IA de refuerzo</h3>
            <p className="small muted" style={{ margin: 0 }}>
              {progress.weak.length
                ? `Detectó ${progress.weak.length} tema(s) por reforzar. Practica con preguntas nuevas.`
                : "Pregunta tus dudas y genera prácticas personalizadas."}
            </p>
          </div>
        </Link>
      </div>
    </div>
  );
}

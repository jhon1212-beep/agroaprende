"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useApp } from "@/components/AppShell";
import Quiz from "@/components/Quiz";
import { StatusBadge } from "@/components/ui";
import { CAPSULES, getCapsule, getModule, PASS_PCT } from "@/lib/content";

export default function CapsulaPage() {
  const { id } = useParams<{ id: string }>();
  const { progress, refresh } = useApp();
  const cap = getCapsule(id);
  const [phase, setPhase] = useState<"leccion" | "quiz">("leccion");
  const [round, setRound] = useState(0);

  if (!cap) return <div className="card"><h2>Cápsula no encontrada</h2><Link className="btn" href="/inicio">Volver</Link></div>;
  const mod = getModule(cap.moduleId)!;
  const idx = CAPSULES.findIndex((c) => c.id === cap.id);
  const next = CAPSULES[idx + 1];

  async function startQuiz() {
    setPhase("quiz");
    window.scrollTo({ top: 0, behavior: "smooth" });
    fetch("/api/lesson", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ capsuleId: cap!.id }) }).catch(() => {});
  }

  async function finish(answers: Record<string, number>) {
    try {
      const r = await fetch("/api/attempt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ capsuleId: cap!.id, answers }),
      });
      if (!r.ok) return null;
      const d = await r.json();
      refresh();
      return d;
    } catch {
      return null;
    }
  }

  return (
    <div className="stack">
      <div className="row between wrap">
        <Link href={`/modulo/${mod.id}`} className="small muted">‹ {mod.icon} {mod.title}</Link>
        <StatusBadge p={progress?.capsules[cap.id]} />
      </div>
      <div>
        <h1>{cap.title}</h1>
        <p className="muted small">⏱️ {cap.minutes} min de lectura · {cap.questions.length} preguntas</p>
      </div>

      {phase === "leccion" ? (
        <>
          <div className="card">
            <p style={{ fontSize: "1.05rem", margin: 0 }}>{cap.intro}</p>
          </div>
          <div className="card">
            <h3>Lo esencial</h3>
            {cap.points.map((p, i) => (
              <div key={i} className="lesson-point">
                <span className="num">{i + 1}</span>
                <span>{p}</span>
              </div>
            ))}
          </div>
          <div className="grid two">
            <div className="card keyfact">
              <h3>💡 Idea clave</h3>
              <p style={{ margin: 0 }}>{cap.keyFact}</p>
            </div>
            <div className="card errorbox">
              <h3>⚠️ Error común en planta</h3>
              <p style={{ margin: 0 }}>{cap.commonError}</p>
            </div>
          </div>
          <button className="btn block" onClick={startQuiz}>Ir al cuestionario rápido →</button>
        </>
      ) : (
        <>
          <Quiz
            key={round}
            questions={cap.questions}
            onFinish={finish}
            onRetry={() => setRound((r) => r + 1)}
            extraActions={(pct) => (
              <>
                {pct < PASS_PCT && <Link className="btn" href={`/tutor?capsula=${cap.id}`}>🤖 Reforzar con el tutor IA</Link>}
                {pct >= PASS_PCT && next && <Link className="btn" href={`/capsula/${next.id}`}>Siguiente cápsula →</Link>}
                {pct >= PASS_PCT && <Link className="btn secondary" href={`/tutor?capsula=${cap.id}`}>Práctica extra</Link>}
              </>
            )}
          />
          <button className="btn ghost block" onClick={() => setPhase("leccion")}>‹ Volver a la lección</button>
        </>
      )}
    </div>
  );
}

"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useApp, Loading } from "@/components/AppShell";
import { StatusBadge } from "@/components/ui";
import { MODULES, capsulesOf, getModule, PASS_PCT } from "@/lib/content";

export default function ModuloPage() {
  const { id } = useParams<{ id: string }>();
  const { progress } = useApp();
  const mod = getModule(id);
  if (!mod) return <div className="card"><h2>Módulo no encontrado</h2><Link className="btn" href="/inicio">Volver al inicio</Link></div>;
  const caps = capsulesOf(mod.id);

  return (
    <div className="stack">
      <div className="tabs">
        {MODULES.map((m) => (
          <Link key={m.id} href={`/modulo/${m.id}`} className={`tab ${m.id === mod.id ? "active" : ""}`}>
            {m.icon} {m.short}
          </Link>
        ))}
      </div>
      <div className="card" style={{ background: `linear-gradient(135deg, ${mod.color}, ${mod.color}cc)`, color: "#fff" }}>
        <div style={{ fontSize: "2rem" }}>{mod.icon}</div>
        <h1 style={{ marginBottom: 4 }}>{mod.title}</h1>
        <p style={{ opacity: 0.92, margin: 0 }}>{mod.description}</p>
      </div>
      {!progress ? (
        <Loading />
      ) : (
        <div className="grid">
          {caps.map((c, i) => {
            const p = progress.capsules[c.id];
            const weak = p?.last_pct != null && p.last_pct < PASS_PCT;
            return (
              <Link key={c.id} href={`/capsula/${c.id}`} className="card link cap-item">
                <div className="num" style={{ background: mod.color + "1a", color: mod.color }}>{i + 1}</div>
                <div className="grow" style={{ minWidth: 0 }}>
                  <h3 style={{ marginBottom: 4 }}>{c.title}</h3>
                  <div className="row wrap" style={{ gap: 8 }}>
                    <span className="small muted">⏱️ {c.minutes} min · {c.questions.length} preguntas</span>
                    <StatusBadge p={p} />
                  </div>
                  {weak && <p className="small" style={{ color: "#c92a2a", margin: "6px 0 0" }}>El tutor IA te recomienda reforzar este tema.</p>}
                </div>
                <span className="muted">›</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

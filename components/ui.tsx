"use client";
import type { CapProgress } from "@/lib/stats";
import { MASTERY_PCT, PASS_PCT } from "@/lib/content";

export function Ring({ value, max, label, sub, color = "#37b24d", size = 96 }: { value: number; max: number; label: string; sub?: string; color?: string; size?: number }) {
  const r = (size - 12) / 2;
  const c = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(1, max ? value / max : 0));
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#e6ece3" strokeWidth="10" fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth="10" fill="none" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - p)} style={{ transition: "stroke-dashoffset .6s ease" }} />
      </svg>
      <div className="lbl"><div>{label}{sub && <small>{sub}</small>}</div></div>
    </div>
  );
}

export function StatusBadge({ p }: { p?: CapProgress }) {
  if (!p || p.last_pct === null || p.last_pct === undefined)
    return p?.lesson_done ? <span className="badge info">Leída</span> : <span className="badge">Nueva</span>;
  if (p.last_pct >= MASTERY_PCT) return <span className="badge ok">✓ Dominada {p.last_pct}%</span>;
  if (p.last_pct >= PASS_PCT) return <span className="badge warn">En progreso {p.last_pct}%</span>;
  return <span className="badge bad">Refuerzo {p.last_pct}%</span>;
}

export function pctColor(v: number | null | undefined) {
  if (v === null || v === undefined) return "#adb5bd";
  if (v >= MASTERY_PCT) return "#37b24d";
  if (v >= PASS_PCT) return "#f08c00";
  return "#e03131";
}

export function UsageChart({ data, goalMin }: { data: { day: string; seconds: number }[]; goalMin: number }) {
  const maxMin = Math.max(goalMin * 1.3, ...data.map((d) => d.seconds / 60));
  const dows = ["D", "L", "M", "M", "J", "V", "S"];
  return (
    <div>
      <div className="usage" role="img" aria-label="Minutos de uso por día, últimos 14 días">
        {data.map((d) => {
          const m = d.seconds / 60;
          const dow = new Date(d.day + "T12:00:00Z").getUTCDay();
          return (
            <div className="col" key={d.day} title={`${d.day}: ${Math.round(m)} min`}>
              <i className={m >= goalMin ? "goal" : ""} style={{ height: `${Math.max(2, (m / maxMin) * 100)}%` }} />
              <span>{dows[dow]}</span>
            </div>
          );
        })}
      </div>
      <div className="row small muted" style={{ marginTop: 8, gap: 16 }}>
        <span><i style={{ display: "inline-block", width: 10, height: 10, borderRadius: 3, background: "#37b24d" }} /> Cumplió meta ({goalMin} min)</span>
        <span><i style={{ display: "inline-block", width: 10, height: 10, borderRadius: 3, background: "#cfe9d5" }} /> Por debajo</span>
      </div>
    </div>
  );
}

// Formato muy simple para textos del tutor: **negrita** y viñetas
export function RichText({ text }: { text: string }) {
  const lines = text.split("\n").filter((l) => !/^(ref|tema):[a-z0-9]+$/.test(l.trim()));
  return (
    <>
      {lines.map((line, i) => {
        const parts = line.split(/(\*\*[^*]+\*\*)/g).map((seg, j) =>
          seg.startsWith("**") && seg.endsWith("**") && seg.length > 4 ? <b key={j}>{seg.slice(2, -2)}</b> : <span key={j}>{seg.replace(/^#{1,4}\s/, "")}</span>
        );
        return (
          <span key={i}>
            {parts}
            {i < lines.length - 1 ? "\n" : ""}
          </span>
        );
      })}
    </>
  );
}

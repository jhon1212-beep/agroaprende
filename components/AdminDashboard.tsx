"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { MODULES, DAILY_GOAL_MIN, PASS_PCT, getCapsule, getModule } from "@/lib/content";
import { pctColor, UsageChart, RichText } from "@/components/ui";
import type { AdminUserRow } from "@/lib/admin";

type Overview = {
  today: string;
  kpis: { users: number; activeToday: number; goalToday: number; avgMinPerDay: number; needReinforcement: number };
  users: AdminUserRow[];
  capsuleStats: { id: string; moduleId: string; title: string; n: number; avg: number | null; below: number }[];
  moduleStats: { id: string; title: string; avg: number | null; n: number }[];
};

const STATUS: Record<AdminUserRow["status"], { label: string; cls: string }> = {
  "al-dia": { label: "Al día", cls: "ok" },
  "bajo-uso": { label: "Bajo uso hoy", cls: "warn" },
  refuerzo: { label: "Requiere refuerzo", cls: "bad" },
  inactivo: { label: "Inactivo +2 días", cls: "" },
};

const fmtDate = (s: string | null) =>
  s ? new Date(s).toLocaleString("es-PE", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "—";

function AiStatus() {
  const [st, setSt] = useState<{ ok: boolean; provider: string | null; message: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const check = useCallback(async () => {
    setBusy(true);
    try {
      const r = await fetch("/api/admin/ai-check", { cache: "no-store" });
      setSt(await r.json());
    } catch {
      setSt({ ok: false, provider: null, message: "No se pudo verificar (sin conexión)." });
    } finally {
      setBusy(false);
    }
  }, []);
  useEffect(() => {
    check();
  }, [check]);
  return (
    <div className={`alert ${!st ? "info" : st.ok ? "ok" : "warn"} row between wrap`}>
      <span>
        🤖 <b>Estado de la IA:</b>{" "}
        {!st ? "verificando…" : `${st.provider ? (st.provider === "gemini" ? "Google Gemini" : "Claude") + " · " : ""}${st.message}`}
      </span>
      <button className="btn ghost sm" onClick={check} disabled={busy}>{busy ? "Probando…" : "Probar de nuevo"}</button>
    </div>
  );
}

function Pct({ v }: { v: number | null }) {
  return <b style={{ color: pctColor(v) }}>{v === null ? "—" : v + "%"}</b>;
}

export default function AdminDashboard() {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"participantes" | "temas" | "exportar">("participantes");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("todos");
  const [detail, setDetail] = useState<number | null>(null);

  const load = useCallback(async () => {
    setError("");
    try {
      const r = await fetch("/api/admin/stats", { cache: "no-store" });
      if (r.status === 401) return window.location.reload();
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Error al cargar.");
      setData(d);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, 60_000);
    return () => clearInterval(id);
  }, [load]);

  const users = useMemo(() => {
    if (!data) return [];
    const s = search.toLowerCase().trim();
    return data.users.filter(
      (u) =>
        (filter === "todos" || u.status === filter) &&
        (!s || u.name.toLowerCase().includes(s) || u.email.includes(s) || (u.code ?? "").toLowerCase().includes(s))
    );
  }, [data, search, filter]);

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/";
  }

  return (
    <div style={{ maxWidth: 1240, margin: "0 auto", padding: "16px 16px 40px" }}>
      <header className="row between wrap" style={{ marginBottom: 16 }}>
        <div>
          <div className="logo" style={{ color: "var(--brand)" }}>🌱&nbsp;Agro<b style={{ color: "var(--brand-2)" }}>Aprende</b> <span className="badge info">Administrador</span></div>
          <p className="muted small" style={{ margin: "4px 0 0" }}>Monitoreo de participantes{data ? ` · hoy ${data.today}` : ""}</p>
        </div>
        <div className="row">
          <button className="btn ghost sm" onClick={load}>↻ Actualizar</button>
          <button className="btn ghost sm" onClick={logout}>Salir</button>
        </div>
      </header>

      {error && <div className="alert error" style={{ marginBottom: 12 }}>{error}</div>}
      {!data ? (
        !error && <div className="spinner" />
      ) : (
        <div className="stack">
          <AiStatus />
          <div className="grid four" style={{ gridTemplateColumns: undefined }}>
            <div className="card stat"><b>{data.kpis.users}</b><span>participantes registrados</span></div>
            <div className="card stat"><b>{data.kpis.activeToday}</b><span>activos hoy</span></div>
            <div className="card stat"><b>{data.kpis.goalToday}</b><span>cumplieron {DAILY_GOAL_MIN} min hoy</span></div>
            <div className="card stat"><b>{data.kpis.avgMinPerDay}</b><span>min promedio por día activo</span></div>
          </div>
          <div className="grid three">
            {data.moduleStats.map((m) => (
              <div className="card" key={m.id}>
                <div className="row between">
                  <h3 style={{ margin: 0 }}>{getModule(m.id)?.icon} {getModule(m.id)?.short}</h3>
                  <Pct v={m.avg} />
                </div>
                <div className="bar" style={{ marginTop: 10 }}><i style={{ width: `${m.avg ?? 0}%`, background: pctColor(m.avg) }} /></div>
                <p className="small muted" style={{ margin: "6px 0 0" }}>Promedio grupal · {m.n} participante(s) evaluados</p>
              </div>
            ))}
          </div>

          <div className="tabs">
            <button className={`tab ${tab === "participantes" ? "active" : ""}`} onClick={() => setTab("participantes")}>👥 Participantes</button>
            <button className={`tab ${tab === "temas" ? "active" : ""}`} onClick={() => setTab("temas")}>📊 Dificultades por tema</button>
            <button className={`tab ${tab === "exportar" ? "active" : ""}`} onClick={() => setTab("exportar")}>⬇️ Exportar datos</button>
          </div>

          {tab === "participantes" && (
            <div className="card">
              <div className="row wrap" style={{ marginBottom: 12 }}>
                <input className="input grow" style={{ minWidth: 200 }} placeholder="Buscar por nombre, correo o código…" value={search} onChange={(e) => setSearch(e.target.value)} />
                <select className="input" style={{ width: "auto" }} value={filter} onChange={(e) => setFilter(e.target.value)}>
                  <option value="todos">Todos ({data.users.length})</option>
                  {Object.entries(STATUS).map(([k, v]) => (
                    <option key={k} value={k}>{v.label} ({data.users.filter((u) => u.status === k).length})</option>
                  ))}
                </select>
              </div>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Código</th><th>Participante</th><th>Estado</th><th>Hoy</th><th>Total</th><th>Días ≥{DAILY_GOAL_MIN}m</th>
                      {MODULES.map((m) => <th key={m.id}>{m.icon} {m.short}</th>)}
                      <th>Prom.</th><th>Consultas IA</th><th>Último acceso</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id} className="clickable" onClick={() => setDetail(u.id)}>
                        <td><code>{u.code}</code></td>
                        <td><div style={{ fontWeight: 600 }}>{u.name}</div><div className="small muted">{u.email}</div></td>
                        <td><span className={`badge ${STATUS[u.status].cls}`}>{STATUS[u.status].label}</span></td>
                        <td><b style={{ color: u.todayMin >= DAILY_GOAL_MIN ? "#2b8a3e" : u.todayMin > 0 ? "#e67700" : "#adb5bd" }}>{u.todayMin} min</b></td>
                        <td>{u.totalMin} min</td>
                        <td>{u.goalDays}</td>
                        {MODULES.map((m) => <td key={m.id}><Pct v={u.modules[m.id]} /></td>)}
                        <td><Pct v={u.overall} /></td>
                        <td>{u.tutorMsgs}</td>
                        <td className="small">{fmtDate(u.last_seen)}</td>
                      </tr>
                    ))}
                    {users.length === 0 && (
                      <tr><td colSpan={13} className="center muted" style={{ padding: 30 }}>Sin participantes para mostrar.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
              <p className="small muted" style={{ margin: "10px 0 0" }}>Toca una fila para ver el detalle. Se actualiza cada minuto.</p>
            </div>
          )}

          {tab === "temas" && (
            <div className="card">
              <p className="muted small">Promedio del último intento de cada participante por cápsula. En rojo, temas con dificultad (&lt; {PASS_PCT}%).</p>
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Módulo</th><th>Cápsula</th><th>Evaluados</th><th>Promedio</th><th>Bajo {PASS_PCT}%</th><th style={{ width: "30%" }}></th></tr></thead>
                  <tbody>
                    {[...data.capsuleStats].sort((a, b) => (a.avg ?? 101) - (b.avg ?? 101)).map((c) => (
                      <tr key={c.id}>
                        <td>{getModule(c.moduleId)?.icon} {getModule(c.moduleId)?.short}</td>
                        <td style={{ whiteSpace: "normal", minWidth: 220 }}>{c.title}</td>
                        <td>{c.n}</td>
                        <td><Pct v={c.avg} /></td>
                        <td>{c.below}</td>
                        <td><div className="bar"><i style={{ width: `${c.avg ?? 0}%`, background: pctColor(c.avg) }} /></div></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "exportar" && (
            <div className="grid three">
              {[
                ["usuarios", "Resumen por participante", "Código, uso, días con meta, promedios por módulo y temas a reforzar."],
                ["uso", "Uso diario", "Minutos de uso por participante y por día (control de 10–15 min diarios)."],
                ["intentos", "Intentos de cuestionarios", "Cada cuestionario y práctica de refuerzo con su puntaje y fecha."],
              ].map(([k, t, d]) => (
                <div className="card" key={k}>
                  <h3>{t}</h3>
                  <p className="small muted">{d}</p>
                  <a className="btn secondary block" href={`/api/admin/export?tipo=${k}`}>Descargar CSV (Excel)</a>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      {detail !== null && <UserDetail id={detail} onClose={() => setDetail(null)} />}
    </div>
  );
}

type Detail = {
  user: { code: string; email: string; first_name: string; last_name: string; created_at: string; last_seen: string | null };
  usage: { day: string; seconds: number }[];
  attempts: { capsule_id: string; module_id: string; kind: string; correct: number; total: number; pct: number; created_at: string }[];
  messages: { role: string; content: string; created_at: string }[];
};

function UserDetail({ id, onClose }: { id: number; onClose: () => void }) {
  const [d, setD] = useState<Detail | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    fetch(`/api/admin/user/${id}`)
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error);
        setD(j);
      })
      .catch((e) => setErr(e.message || "Error"));
  }, [id]);

  const usage14 = useMemo(() => {
    if (!d) return [];
    const map = new Map(d.usage.map((u) => [u.day, u.seconds]));
    const out = [];
    for (let i = 13; i >= 0; i--) {
      const t = new Date();
      t.setDate(t.getDate() - i);
      const k = t.toLocaleDateString("en-CA", { timeZone: "America/Lima" });
      out.push({ day: k, seconds: map.get(k) ?? 0 });
    }
    return out;
  }, [d]);

  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="row between" style={{ marginBottom: 12 }}>
          <h2 style={{ margin: 0 }}>{d ? `${d.user.first_name} ${d.user.last_name}` : "Participante"}</h2>
          <button className="btn ghost sm" onClick={onClose}>✕ Cerrar</button>
        </div>
        {err && <div className="alert error">{err}</div>}
        {!d && !err && <div className="spinner" />}
        {d && (
          <div className="stack">
            <div className="row wrap small">
              <span className="code-chip">{d.user.code}</span>
              <span className="muted">{d.user.email}</span>
              <span className="muted">Registro: {fmtDate(d.user.created_at)}</span>
            </div>
            <div className="card">
              <h3>Uso diario (14 días)</h3>
              <UsageChart data={usage14} goalMin={DAILY_GOAL_MIN} />
            </div>
            <div className="card">
              <h3>Últimos cuestionarios</h3>
              {d.attempts.length === 0 ? <p className="muted small">Sin intentos.</p> : (
                <div className="table-wrap">
                  <table className="table">
                    <thead><tr><th>Fecha</th><th>Cápsula</th><th>Tipo</th><th>Resultado</th></tr></thead>
                    <tbody>
                      {d.attempts.map((a, i) => (
                        <tr key={i}>
                          <td className="small">{fmtDate(a.created_at)}</td>
                          <td style={{ whiteSpace: "normal" }}>{getModule(a.module_id)?.icon} {getCapsule(a.capsule_id)?.title ?? a.capsule_id}</td>
                          <td><span className="badge">{a.kind === "capsula" ? "Cápsula" : a.kind === "refuerzo-ia" ? "Refuerzo IA" : "Refuerzo"}</span></td>
                          <td><Pct v={a.pct} /> <span className="small muted">({a.correct}/{a.total})</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            <div className="card">
              <h3>Conversación con el tutor IA (recientes)</h3>
              {d.messages.length === 0 ? <p className="muted small">Sin consultas.</p> : (
                <div className="chat">
                  {d.messages.map((m, i) => (
                    <div key={i} className={`msg ${m.role}`} style={{ fontSize: "0.88rem" }}><RichText text={m.content} /></div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

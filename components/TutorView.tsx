"use client";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useApp, Loading } from "@/components/AppShell";
import Quiz from "@/components/Quiz";
import { RichText } from "@/components/ui";
import { CAPSULES, DAILY_GOAL_MIN, PASS_PCT, getCapsule, getModule, type Question } from "@/lib/content";

type Msg = { role: "user" | "assistant"; content: string };

export default function TutorView() {
  const { progress, ai, refresh, todaySec, user } = useApp();
  const params = useSearchParams();
  const [tab, setTab] = useState<"diagnostico" | "chat" | "practica">(params.get("capsula") ? "practica" : "diagnostico");
  const [capsuleId, setCapsuleId] = useState<string>(params.get("capsula") ?? "");

  useEffect(() => {
    if (!capsuleId && progress) setCapsuleId(progress.weak[0]?.id ?? progress.pending[0]?.id ?? "e1");
  }, [progress, capsuleId]);

  if (!progress) return <Loading />;

  return (
    <div className="stack">
      <div>
        <h1>🤖 Tutor IA</h1>
        <p className="muted" style={{ margin: 0 }}>
          Detecta tus puntos débiles y te ayuda a reforzarlos con explicaciones y preguntas nuevas.
        </p>
        {!ai && (
          <div className="alert info small" style={{ marginTop: 10 }}>
            Modo básico: el tutor responde con el contenido de las cápsulas y el banco de preguntas. El administrador puede activar la IA completa.
          </div>
        )}
      </div>
      <div className="tabs">
        <button className={`tab ${tab === "diagnostico" ? "active" : ""}`} onClick={() => setTab("diagnostico")}>🩺 Diagnóstico</button>
        <button className={`tab ${tab === "chat" ? "active" : ""}`} onClick={() => setTab("chat")}>💬 Preguntar</button>
        <button className={`tab ${tab === "practica" ? "active" : ""}`} onClick={() => setTab("practica")}>🎯 Practicar</button>
      </div>
      {tab === "diagnostico" && (
        <Diagnostico
          todayMin={Math.floor(todaySec / 60)}
          name={user.first_name}
          onPractice={(id) => {
            setCapsuleId(id);
            setTab("practica");
          }}
          onAsk={() => setTab("chat")}
        />
      )}
      {tab === "chat" && <Chat />}
      {tab === "practica" && <Practica capsuleId={capsuleId} setCapsuleId={setCapsuleId} onDone={refresh} />}
    </div>
  );
}

function Diagnostico({ todayMin, name, onPractice, onAsk }: { todayMin: number; name: string; onPractice: (id: string) => void; onAsk: () => void }) {
  const { progress } = useApp();
  const p = progress!;
  const attempted = Object.values(p.capsules).filter((c) => c.last_pct != null).length;
  const tips: { tone: string; text: string }[] = [];
  if (todayMin < DAILY_GOAL_MIN) tips.push({ tone: "warn", text: `Hoy llevas ${todayMin} min. La meta es ${DAILY_GOAL_MIN} min diarios: completa una cápsula o una práctica.` });
  else tips.push({ tone: "ok", text: `¡Cumpliste tu meta de ${DAILY_GOAL_MIN} minutos hoy!` });
  if (attempted === 0) tips.push({ tone: "info", text: "Aún no tienes cuestionarios resueltos. Empieza por cualquier módulo para que pueda diagnosticarte." });
  const worstModule = [...p.modules].filter((m) => m.avg !== null).sort((a, b) => (a.avg ?? 0) - (b.avg ?? 0))[0];
  if (worstModule && (worstModule.avg ?? 100) < 80)
    tips.push({ tone: "warn", text: `Tu módulo con menor promedio es ${getModule(worstModule.id)?.title} (${worstModule.avg}%).` });

  return (
    <div className="stack">
      <div className="card">
        <h3>Hola {name}, este es tu diagnóstico</h3>
        {tips.map((t, i) => (
          <div key={i} className={`alert ${t.tone}`} style={{ marginBottom: 8 }}>{t.text}</div>
        ))}
      </div>
      <div className="card">
        <h3>Temas que requieren refuerzo (&lt; {PASS_PCT}%)</h3>
        {p.weak.length === 0 ? (
          <p className="muted" style={{ margin: 0 }}>
            {attempted ? "¡Ninguno! Todas tus cápsulas evaluadas están sobre el " + PASS_PCT + "%. 👏" : "Sin datos todavía."}
          </p>
        ) : (
          p.weak.map((w) => (
            <div key={w.id} className="row between" style={{ padding: "10px 0", borderBottom: "1px solid var(--line)" }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 600 }}>{w.title}</div>
                <div className="small muted">{getModule(w.moduleId)?.icon} {getModule(w.moduleId)?.short} · último resultado {w.pct}%</div>
              </div>
              <button className="btn sm" onClick={() => onPractice(w.id)}>Reforzar</button>
            </div>
          ))
        )}
      </div>
      <div className="grid two">
        <button className="card link" style={{ textAlign: "left", border: 0 }} onClick={onAsk}>
          <h3>💬 Pregunta tus dudas</h3>
          <p className="small muted" style={{ margin: 0 }}>Explicaciones técnicas, ejemplos de planta y normas aplicables.</p>
        </button>
        <Link className="card link" href={p.pending[0] ? `/capsula/${p.pending[0].id}` : "/progreso"}>
          <h3>📚 {p.pending.length ? `${p.pending.length} cápsulas pendientes` : "Todo evaluado"}</h3>
          <p className="small muted" style={{ margin: 0 }}>{p.pending[0] ? `Siguiente: ${p.pending[0].title}` : "Revisa tu progreso"}</p>
        </Link>
      </div>
    </div>
  );
}

function Chat() {
  const { progress } = useApp();
  const [msgs, setMsgs] = useState<Msg[] | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/tutor")
      .then((r) => (r.ok ? r.json() : { messages: [] }))
      .then((d) => setMsgs(d.messages ?? []))
      .catch(() => setMsgs([]));
  }, []);

  useEffect(() => {
    boxRef.current?.scrollTo({ top: boxRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs]);

  const weakTitle = progress?.weak[0]?.title;
  const suggestions = [
    weakTitle ? `Explícame de forma sencilla: ${weakTitle}` : "¿Por qué se forma el vacío en el llenado en caliente?",
    "Hazme una pregunta de práctica sobre mi tema más débil",
    "¿Qué hago si se rompe un frasco en la línea?",
    "Arma mi plan de estudio para esta semana",
  ];

  async function send(message: string) {
    const m = message.trim();
    if (!m || busy) return;
    setText("");
    setBusy(true);
    setMsgs((x) => [...(x ?? []), { role: "user", content: m }, { role: "assistant", content: "" }]);
    try {
      const r = await fetch("/api/tutor", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: m }) });
      if (!r.ok || !r.body) {
        const d = await r.json().catch(() => ({}));
        throw new Error(d.error || "No se pudo contactar al tutor.");
      }
      const reader = r.body.getReader();
      const dec = new TextDecoder();
      let acc = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        setMsgs((x) => {
          const c = [...(x ?? [])];
          c[c.length - 1] = { role: "assistant", content: acc };
          return c;
        });
      }
    } catch (e) {
      setMsgs((x) => {
        const c = [...(x ?? [])];
        c[c.length - 1] = { role: "assistant", content: "⚠️ " + ((e as Error).message || "Error de conexión.") };
        return c;
      });
    } finally {
      setBusy(false);
    }
  }

  if (!msgs) return <Loading />;
  return (
    <div className="card">
      <div className="chat-box" ref={boxRef}>
        <div className="chat">
          {msgs.length === 0 && (
            <div className="msg assistant">
              ¡Hola! Soy <b>AgroTutor</b>. Puedo explicarte cualquier tema de empaque, cadena de frío o higiene y seguridad, y hacerte preguntas de práctica. ¿Por dónde empezamos?
            </div>
          )}
          {msgs.map((m, i) => (
            <div key={i} className={`msg ${m.role}`}>
              {m.content ? <RichText text={m.content} /> : <span className="typing"><span /><span /><span /></span>}
            </div>
          ))}
        </div>
      </div>
      {msgs.length < 2 && (
        <div className="chips" style={{ marginTop: 10 }}>
          {suggestions.map((s) => (
            <button key={s} className="chip" onClick={() => send(s)} disabled={busy}>{s}</button>
          ))}
        </div>
      )}
      <form className="chat-input" onSubmit={(e) => { e.preventDefault(); send(text); }}>
        <textarea
          className="input grow"
          rows={1}
          placeholder="Escribe tu pregunta…"
          value={text}
          maxLength={2000}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(text);
            }
          }}
        />
        <button className="btn" disabled={busy || !text.trim()} aria-label="Enviar">➤</button>
      </form>
    </div>
  );
}

function Practica({ capsuleId, setCapsuleId, onDone }: { capsuleId: string; setCapsuleId: (id: string) => void; onDone: () => void }) {
  const { progress, ai } = useApp();
  const [set, setSet] = useState<{ setId: number; source: string; questions: Question[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const cap = getCapsule(capsuleId);

  async function generate() {
    setLoading(true);
    setError("");
    setSet(null);
    try {
      const r = await fetch("/api/practice", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ capsuleId }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "No se pudo generar la práctica.");
      setSet(d);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function finish(answers: Record<string, number>) {
    try {
      const r = await fetch("/api/attempt", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ capsuleId, setId: set!.setId, answers }) });
      if (!r.ok) return null;
      onDone();
      return await r.json();
    } catch {
      return null;
    }
  }

  return (
    <div className="stack">
      <div className="card">
        <label className="field" style={{ marginBottom: 12 }}>
          <span>Tema a reforzar</span>
          <select className="input" value={capsuleId} onChange={(e) => { setCapsuleId(e.target.value); setSet(null); }}>
            {CAPSULES.map((c) => {
              const p = progress?.capsules[c.id]?.last_pct;
              return (
                <option key={c.id} value={c.id}>
                  {getModule(c.moduleId)?.icon} {c.title}{p != null ? ` (${p}%)` : ""}{p != null && p < PASS_PCT ? " ⚠️" : ""}
                </option>
              );
            })}
          </select>
        </label>
        <p className="small muted">
          {ai
            ? "La IA creará preguntas nuevas con casos distintos, enfocadas en lo que fallaste."
            : "Se armará una práctica con preguntas del banco en orden aleatorio."}
        </p>
        <button className="btn block" onClick={generate} disabled={loading || !cap}>
          {loading ? "Generando preguntas…" : set ? "Generar otra práctica" : "🎯 Generar práctica"}
        </button>
        {error && <div className="alert error" style={{ marginTop: 10 }}>{error}</div>}
      </div>
      {loading && <Loading />}
      {set && (
        <Quiz
          key={set.setId}
          questions={set.questions}
          title={set.source === "ia" ? "Práctica generada por IA" : "Práctica de refuerzo"}
          onFinish={finish}
          extraActions={() => (
            <>
              <button className="btn" onClick={generate}>Nueva práctica</button>
              {cap && <Link className="btn secondary" href={`/capsula/${cap.id}`}>Repasar la cápsula</Link>}
            </>
          )}
        />
      )}
    </div>
  );
}

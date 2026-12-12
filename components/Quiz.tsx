"use client";
import { useMemo, useState } from "react";
import type { Question } from "@/lib/content";
import { PASS_PCT, MASTERY_PCT } from "@/lib/content";

type Props = {
  questions: Question[];
  title?: string;
  onFinish: (answers: Record<string, number>) => Promise<{ correct: number; total: number; pct: number } | null>;
  onRetry?: () => void;
  extraActions?: (pct: number) => React.ReactNode;
};

function shuffleIdx(n: number) {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function Quiz({ questions, title, onFinish, onRetry, extraActions }: Props) {
  // Orden aleatorio de preguntas y alternativas para evitar memorizar posiciones
  const order = useMemo(() => shuffleIdx(questions.length), [questions]);
  const optOrder = useMemo(() => questions.map((q) => shuffleIdx(q.options.length)), [questions]);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<{ correct: number; total: number; pct: number } | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const qi = order[step];
  const q = questions[qi];
  const letters = ["A", "B", "C", "D", "E"];
  const answered = picked !== null;

  async function next() {
    if (step + 1 < questions.length) {
      setStep(step + 1);
      setPicked(null);
      return;
    }
    setSaving(true);
    setError("");
    const r = await onFinish(answers);
    setSaving(false);
    if (r) setResult(r);
    else setError("No se pudo guardar tu resultado. Revisa tu conexión e inténtalo otra vez.");
  }

  if (result) {
    const color = result.pct >= MASTERY_PCT ? "#2b8a3e" : result.pct >= PASS_PCT ? "#e67700" : "#c92a2a";
    return (
      <div className="card center" style={{ padding: 28 }}>
        <div style={{ fontSize: "2.6rem" }}>{result.pct >= MASTERY_PCT ? "🏆" : result.pct >= PASS_PCT ? "👍" : "💪"}</div>
        <div className="result-big" style={{ color }}>{result.pct}%</div>
        <p className="muted">{result.correct} de {result.total} correctas · +{result.correct * 10} XP</p>
        <p>
          {result.pct >= MASTERY_PCT
            ? "¡Dominas este tema! Sigue con la siguiente cápsula."
            : result.pct >= PASS_PCT
              ? "Vas bien. Un repaso más y lo dominarás."
              : "Este tema necesita refuerzo. El tutor IA puede ayudarte con explicaciones y preguntas nuevas."}
        </p>
        <div className="row wrap" style={{ justifyContent: "center", marginTop: 12 }}>
          {extraActions?.(result.pct)}
          {onRetry && <button className="btn ghost" onClick={onRetry}>Repetir</button>}
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="quiz-head">
        <span className="small muted" style={{ fontWeight: 600 }}>{title ?? "Cuestionario rápido"}</span>
        <span className="badge">{step + 1} / {questions.length}</span>
      </div>
      <div className="bar" style={{ marginBottom: 16 }}><i style={{ width: `${(step / questions.length) * 100}%` }} /></div>
      <h3 style={{ marginBottom: 16, fontSize: "1.08rem" }}>{q.q}</h3>
      {optOrder[qi].map((oi, pos) => {
        let cls = "option";
        if (answered) {
          if (oi === q.answer) cls += " correct";
          else if (oi === picked) cls += " wrong";
        }
        return (
          <button
            key={oi}
            className={cls}
            disabled={answered}
            onClick={() => {
              setPicked(oi);
              setAnswers((a) => ({ ...a, [q.id]: oi }));
            }}
          >
            <span className="letter">{letters[pos]}</span>
            <span>{q.options[oi]}</span>
          </button>
        );
      })}
      {answered && (
        <div className={`feedback ${picked === q.answer ? "ok" : "bad"}`}>
          <b>{picked === q.answer ? "¡Correcto! " : "No es correcto. "}</b>
          {q.why}
        </div>
      )}
      {error && <div className="alert error" style={{ marginBottom: 10 }}>{error}</div>}
      <button className="btn block" disabled={!answered || saving} onClick={next}>
        {saving ? "Guardando…" : step + 1 < questions.length ? "Siguiente →" : "Ver resultado"}
      </button>
    </div>
  );
}

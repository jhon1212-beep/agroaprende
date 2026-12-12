"use client";
import { useState } from "react";
import Link from "next/link";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const r = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "No se pudo ingresar.");
      window.location.reload();
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  }
  return (
    <main style={{ minHeight: "100dvh", display: "grid", placeItems: "center", padding: 18 }}>
      <form className="card" style={{ width: "100%", maxWidth: 400, padding: 26 }} onSubmit={submit}>
        <div className="logo" style={{ color: "var(--brand)", marginBottom: 14 }}>🌱&nbsp;Agro<b style={{ color: "var(--brand-2)" }}>Aprende</b></div>
        <h2>Panel de administrador</h2>
        <p className="muted small">Monitoreo de uso, avances y dificultades de los participantes.</p>
        <label className="field">
          <span>Clave de administrador</span>
          <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" autoFocus />
        </label>
        {error && <div className="alert error" style={{ marginBottom: 12 }}>{error}</div>}
        <button className="btn block" disabled={loading || !password}>{loading ? "Verificando…" : "Ingresar"}</button>
        <p className="center small" style={{ marginTop: 16, marginBottom: 0 }}><Link href="/" className="muted">‹ Volver al inicio</Link></p>
      </form>
    </main>
  );
}

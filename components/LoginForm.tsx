"use client";
import { useState } from "react";
import Link from "next/link";

export default function LoginForm() {
  const [firstName, setFirst] = useState("");
  const [lastName, setLast] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const r = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, lastName, email }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "No se pudo ingresar.");
      window.location.href = "/inicio";
    } catch (err) {
      setError((err as Error).message || "Revisa tu conexión a internet.");
      setLoading(false);
    }
  }

  return (
    <div className="card">
      <h2>Ingresar</h2>
      <p className="muted small">
        Si es tu primera vez, se creará tu cuenta y un <b>código de participante</b>. Usa siempre el mismo correo.
      </p>
      <form onSubmit={submit} noValidate>
        <label className="field">
          <span>Nombre</span>
          <input className="input" value={firstName} onChange={(e) => setFirst(e.target.value)} autoComplete="given-name" placeholder="Ej. María" required />
        </label>
        <label className="field">
          <span>Apellido</span>
          <input className="input" value={lastName} onChange={(e) => setLast(e.target.value)} autoComplete="family-name" placeholder="Ej. Quispe" required />
        </label>
        <label className="field">
          <span>Correo electrónico</span>
          <input className="input" type="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="tucorreo@ejemplo.com" required />
        </label>
        {error && <div className="alert error" style={{ marginBottom: 12 }}>{error}</div>}
        <button className="btn block" disabled={loading}>
          {loading ? "Ingresando…" : "Comenzar a aprender →"}
        </button>
      </form>
      <p className="center small muted" style={{ marginTop: 18, marginBottom: 0 }}>
        <Link href="/admin" style={{ textDecoration: "underline" }}>Acceso administrador</Link>
      </p>
    </div>
  );
}

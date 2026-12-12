"use client";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const db = /DATABASE_URL|ECONNREFUSED|database|password authentication/i.test(error?.message ?? "");
  return (
    <main style={{ minHeight: "100dvh", display: "grid", placeItems: "center", padding: 20 }}>
      <div className="card center" style={{ maxWidth: 440 }}>
        <div style={{ fontSize: "2.4rem" }}>🛠️</div>
        <h2>Algo salió mal</h2>
        <p className="muted">
          {db
            ? "No pudimos conectar con la base de datos. Si eres el administrador, revisa la variable DATABASE_URL."
            : "Ocurrió un error inesperado. Inténtalo nuevamente."}
        </p>
        <div className="row" style={{ justifyContent: "center" }}>
          <button className="btn" onClick={reset}>Reintentar</button>
          <a className="btn ghost" href="/">Ir al inicio</a>
        </div>
      </div>
    </main>
  );
}

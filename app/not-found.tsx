import Link from "next/link";

export default function NotFound() {
  return (
    <main style={{ minHeight: "100dvh", display: "grid", placeItems: "center", padding: 20 }}>
      <div className="card center" style={{ maxWidth: 420 }}>
        <div style={{ fontSize: "2.4rem" }}>🌾</div>
        <h2>Página no encontrada</h2>
        <p className="muted">La página que buscas no existe.</p>
        <Link className="btn" href="/">Ir al inicio</Link>
      </div>
    </main>
  );
}

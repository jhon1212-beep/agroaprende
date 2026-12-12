import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import LoginForm from "@/components/LoginForm";

export const dynamic = "force-dynamic";

export default async function Home() {
  let user = null;
  try {
    user = await currentUser();
  } catch {
    user = null; // si la BD no responde, mostramos el login y el error aparecerá al ingresar
  }
  if (user) redirect("/inicio");
  return (
    <main className="auth">
      <section className="auth-hero">
        <div className="logo" style={{ marginBottom: 28 }}>
          🌱&nbsp;Agro<b>Aprende</b>
        </div>
        <span className="pill">Tu escuela agroindustrial en el bolsillo</span>
        <h1 style={{ marginTop: 14 }}>Aprende en 15 minutos al día</h1>
        <p style={{ opacity: 0.92, maxWidth: 520 }}>
          Microcápsulas y cuestionarios rápidos para técnicos e ingenieros de planta, con un tutor de inteligencia
          artificial que detecta tus puntos débiles y te ayuda a reforzarlos.
        </p>
        <ul>
          <li>📦 Empaque e industrialización</li>
          <li>❄️ Gestión térmica y cadena de frío</li>
          <li>🦺 Higiene y seguridad en planta</li>
          <li>🤖 Tutor IA de refuerzo personalizado</li>
        </ul>
      </section>
      <section className="auth-form">
        <LoginForm />
      </section>
    </main>
  );
}

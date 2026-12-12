"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { Progress } from "@/lib/stats";
import { DAILY_GOAL_MIN } from "@/lib/content";

type User = { id: number; code: string; email: string; first_name: string; last_name: string };
type Ctx = { user: User; progress: Progress | null; ai: boolean; refresh: () => Promise<void>; todaySec: number };
const AppCtx = createContext<Ctx | null>(null);
export const useApp = () => useContext(AppCtx)!;

const NAV = [
  { href: "/inicio", label: "Inicio", ico: "🏠" },
  { href: "/modulo/empaque", label: "Módulos", ico: "📚", match: ["/modulo", "/capsula"] },
  { href: "/tutor", label: "Tutor IA", ico: "🤖" },
  { href: "/progreso", label: "Progreso", ico: "📈" },
];

export default function AppShell({ user, children }: { user: User; children: React.ReactNode }) {
  const path = usePathname();
  const [progress, setProgress] = useState<Progress | null>(null);
  const [ai, setAi] = useState(false);
  const [todaySec, setTodaySec] = useState(0);
  const lastActive = useRef(Date.now());

  const refresh = useCallback(async () => {
    try {
      const r = await fetch("/api/progress", { cache: "no-store" });
      if (r.status === 401) {
        window.location.href = "/";
        return;
      }
      if (!r.ok) return;
      const d = await r.json();
      setProgress(d.progress);
      setAi(d.ai);
      setTodaySec(d.progress.todaySec);
    } catch {
      /* sin conexión: se reintenta en la próxima acción */
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Registro de tiempo de uso: latido cada 30 s si la app está visible y hubo actividad en los últimos 2 min
  useEffect(() => {
    const mark = () => (lastActive.current = Date.now());
    const evs = ["pointerdown", "keydown", "scroll", "touchstart", "mousemove"];
    evs.forEach((e) => window.addEventListener(e, mark, { passive: true }));
    const beat = async () => {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - lastActive.current > 120_000) return;
      try {
        const r = await fetch("/api/heartbeat", { method: "POST" });
        if (r.ok) setTodaySec((await r.json()).todaySec);
      } catch {}
    };
    beat();
    const id = setInterval(beat, 30_000);
    return () => {
      clearInterval(id);
      evs.forEach((e) => window.removeEventListener(e, mark));
    };
  }, []);

  const isActive = (n: (typeof NAV)[number]) =>
    n.match ? n.match.some((m) => path.startsWith(m)) : path === n.href || path.startsWith(n.href + "/");

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    window.location.href = "/";
  }

  const min = Math.floor(todaySec / 60);
  const pct = Math.min(100, (min / DAILY_GOAL_MIN) * 100);

  return (
    <AppCtx.Provider value={{ user, progress, ai, refresh, todaySec }}>
      <div className="shell">
        <aside className="sidebar">
          <div className="logo">🌱&nbsp;Agro<b>Aprende</b></div>
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={isActive(n) ? "active" : ""}>
              <span>{n.ico}</span> {n.label}
            </Link>
          ))}
          <div className="foot">
            <div className="card" style={{ padding: 12, marginBottom: 10 }}>
              <div className="small" style={{ fontWeight: 700 }}>{user.first_name} {user.last_name}</div>
              <div className="small muted">{user.code}</div>
            </div>
            <button className="btn ghost block sm" onClick={logout}>Cerrar sesión</button>
          </div>
        </aside>
        <div>
          <header className="topbar">
            <div className="logo">🌱&nbsp;Agro<b>Aprende</b></div>
            <div className="row" style={{ gap: 10 }}>
              <div className="mini-goal" title="Tiempo de uso hoy">
                ⏱️ {min}/{DAILY_GOAL_MIN} min
                <div className="bar" style={{ width: 60, height: 8 }}><i style={{ width: pct + "%" }} /></div>
              </div>
              <button className="btn ghost sm hide-desktop" onClick={logout} aria-label="Cerrar sesión">
                Salir
              </button>
            </div>
          </header>
          <main className="main">{children}</main>
        </div>
        <nav className="bottomnav">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={isActive(n) ? "active" : ""}>
              <span className="ico">{n.ico}</span>
              {n.label}
            </Link>
          ))}
        </nav>
      </div>
    </AppCtx.Provider>
  );
}

export function Loading() {
  return <div className="spinner" aria-label="Cargando" />;
}

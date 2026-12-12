import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AgroAprende · Microlearning agroindustrial",
  description:
    "Microcápsulas de aprendizaje con tutor de IA en empaque, cadena de frío e higiene y seguridad para técnicos e ingenieros agroindustriales.",
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#2b8a3e",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}

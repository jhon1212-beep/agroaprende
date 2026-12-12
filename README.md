# 🌱 AgroAprende — Microlearning agroindustrial con tutor IA

Aplicación web (móvil y PC) para técnicos e ingenieros agroindustriales. Tiene 3 módulos de microcápsulas
(Empaque · Cadena de frío · Higiene y seguridad) y un 4.º módulo: el **Tutor IA de refuerzo**.

## Funciones
- **Ingreso sin contraseña:** nombre, apellido y correo. Cada participante recibe un código (`AGRO-0001`…).
- **18 microcápsulas** (6 por módulo): lectura de 3–5 min + cuestionario rápido con retroalimentación inmediata.
  Las preguntas cubren las mismas competencias que el instrumento de la tesis, pero con **casos distintos**
  (no son las preguntas del pre/post test). Las preguntas y alternativas salen en orden aleatorio.
- **Tutor IA (Google Gemini gratis, o Claude):** diagnóstico de temas < 70 %, chat técnico y **prácticas nuevas generadas por IA**
  enfocadas en lo que el participante falló. Sin clave de IA funciona en "modo básico": arma planes de estudio,
  hace preguntas de práctica y las corrige, y responde dudas con el contenido de las cápsulas.
- **Registro de uso:** minutos reales por día (solo con la app visible y en uso), meta de 15 min/día, racha y XP.
- **Panel de administrador** (`/admin`): uso diario, cumplimiento de la meta, promedios por módulo,
  temas con dificultad, detalle por participante (incluidas sus consultas a la IA) y exportación a CSV/Excel.

## Tecnología
Next.js 16 (frontend + API en un solo proyecto) · PostgreSQL · Google Gemini (gratis) o Claude.
Las tablas se crean solas la primera vez que se usa la app.

## Probar en tu computadora
1. Instala Node.js 20 o más reciente.
2. Copia `.env.example` como `.env.local` y completa los valores.
3. Ejecuta:
   ```bash
   npm install
   npm run dev
   ```
4. Abre http://localhost:3000

## Despliegue
Paso a paso en **[DESPLIEGUE.md](DESPLIEGUE.md)**.

## Dónde cambiar cosas
| Qué | Archivo |
|---|---|
| Lecciones y preguntas | `lib/content.ts` |
| Meta diaria (15 min), umbrales 70 % / 80 % | `lib/content.ts` (constantes al inicio) |
| Comportamiento del tutor IA | `lib/ai.ts` |
| Colores y diseño | `app/globals.css` |

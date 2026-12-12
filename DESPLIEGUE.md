# 🚀 Cómo publicar AgroAprende (paso a paso)

**Opción recomendada: Vercel (la app) + Neon (la base de datos).** Ambos son gratis para este uso,
no se "duermen" y no piden tarjeta. Tiempo aproximado: 20 minutos.

Vas a necesitar **4 datos** (variables de entorno):

| Variable | Qué es | ¿Obligatoria? |
|---|---|---|
| `DATABASE_URL` | Dirección de la base de datos (te la da Neon) | Sí |
| `ADMIN_PASSWORD` | La clave que tú inventes para entrar a `/admin` | Sí |
| `SESSION_SECRET` | Un texto largo y aleatorio (40+ caracteres) | Sí |
| `GEMINI_API_KEY` | Clave **gratuita** de la IA de Google Gemini | Recomendada (sin IA, el tutor va en modo básico) |
| `ANTHROPIC_API_KEY` | Clave de Claude (de pago), alternativa a Gemini | Opcional |

---

## Paso 1 — Subir el código a GitHub
1. Crea una cuenta en https://github.com (si no tienes).
2. Arriba a la derecha: **+ → New repository**. Nombre: `agroaprende`. Déjalo en **Private**. Clic en **Create repository**.
3. En la página del repositorio vacío, clic en **"uploading an existing file"**.
4. Descomprime `agroaprende.zip` en tu PC, entra a la carpeta y **arrastra todo su contenido**
   (las carpetas `app`, `components`, `lib`, `public` y los archivos sueltos) a la página. Clic en **Commit changes**.
   > No subas la carpeta `node_modules` ni archivos `.env` (el zip ya no los trae).

## Paso 2 — Crear la base de datos en Neon
1. Entra a https://neon.tech y regístrate (puedes usar tu cuenta de GitHub).
2. **Create project** → nombre `agroaprende` → región **AWS US East (N. Virginia)** (la más cercana a Vercel) → **Create**.
3. En el panel del proyecto, botón **Connect**. Copia la **connection string**. Se ve así:
   `postgresql://neondb_owner:xxxx@ep-xxxx-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require`
4. Guárdala: es tu `DATABASE_URL`. **No tienes que crear tablas**: la app las crea sola.

## Paso 3 — Activar la IA GRATIS (Google Gemini)
1. Entra a https://aistudio.google.com/apikey con tu cuenta de Google (Gmail).
2. Acepta los términos y haz clic en **Create API key** (o "Crear clave de API"). Si te pide un proyecto, elige el que aparece o crea uno.
3. Copia la clave (empieza con `AIza...`). Es tu `GEMINI_API_KEY`. **No pide tarjeta.**
4. En Vercel: **Settings → Environment Variables** → agrega `GEMINI_API_KEY` con esa clave → **Save**.
5. Ve a **Deployments → ⋯ (del último) → Redeploy**. Listo: el aviso de "Modo básico" desaparece.

Datos útiles de la capa gratuita:
- Tiene un límite de consultas por minuto y por día. Si se alcanza, **la app no falla**: el tutor responde en modo básico y la práctica usa el banco de preguntas, hasta que se renueve el cupo.
- En la capa gratuita Google puede usar las conversaciones para mejorar sus productos. La app **no envía correos ni apellidos**, solo el nombre de pila y el avance.
- *Alternativa de pago:* Claude (`ANTHROPIC_API_KEY` desde https://console.anthropic.com). Si pones ambas claves, se usa Gemini salvo que definas `AI_PROVIDER=claude`.

## Paso 4 — Publicar en Vercel
1. Entra a https://vercel.com → **Sign Up** con tu cuenta de GitHub.
2. **Add New… → Project** → busca el repositorio `agroaprende` → **Import**.
3. Vercel detecta Next.js solo. No cambies nada de "Build settings".
4. Abre **Environment Variables** y agrega una por una:
   - `DATABASE_URL` → la de Neon
   - `ADMIN_PASSWORD` → la clave que inventes (ej. `Tesis-UPAO-2026!`)
   - `SESSION_SECRET` → un texto largo al azar (puedes generarlo en https://1password.com/password-generator, 40+ caracteres)
   - `GEMINI_API_KEY` → la de Google AI Studio (gratis)
5. Clic en **Deploy**. En 1–2 minutos te dará una dirección como `https://agroaprende.vercel.app`.

## Paso 5 — Verificar
1. Abre la dirección en el celular: ingresa con nombre, apellido y correo. Debe aparecer tu código `AGRO-0001`.
2. Haz una cápsula y su cuestionario.
3. Entra a `https://TU-DIRECCION/admin` con tu `ADMIN_PASSWORD`: debes verte en la tabla.
4. En **Tutor IA**: si ves el aviso "Modo básico", falta `GEMINI_API_KEY` (o no se volvió a desplegar después de agregarla).

> **Si cambias una variable en Vercel**, ve a **Deployments → ⋯ → Redeploy** para que tome efecto.

## Paso 6 — Compartir con los participantes
- Envía el enlace por WhatsApp. En el celular pueden usar **"Agregar a pantalla de inicio"** para tenerla como app.
- Pídeles que siempre usen **el mismo correo** (así conservan su código y su avance).
- El tiempo de uso se cuenta solo cuando la app está abierta en pantalla y en uso (cada 30 s).

---

## Opción B — Render (alternativa)
Sirve igual, pero en el plan gratis el servidor **se duerme tras 15 min sin uso** (la primera carga tarda ~1 minuto)
y su base de datos gratuita **vence a los 30 días**. Por eso, usa igualmente **Neon** para la base de datos.

1. Pasos 1, 2 y 3 iguales.
2. Entra a https://render.com con tu GitHub → **New → Blueprint** → elige el repositorio `agroaprende`.
   Render lee el archivo `render.yaml`.
3. Te pedirá `DATABASE_URL`, `ADMIN_PASSWORD`, `GEMINI_API_KEY` y `ANTHROPIC_API_KEY` (esta puedes dejarla vacía). `SESSION_SECRET` se genera solo.
4. **Apply**. Al terminar te da una dirección `https://agroaprende.onrender.com`.

---

## Datos para la tesis
En `/admin → Exportar datos` descargas en CSV (se abre en Excel):
- **Resumen por participante:** código, minutos totales, días que cumplieron 15 min, promedio por módulo y temas a reforzar.
- **Uso diario:** minutos por participante y por día.
- **Intentos:** cada cuestionario y práctica de refuerzo, con su puntaje y fecha.

## Problemas frecuentes
| Síntoma | Solución |
|---|---|
| "No pudimos conectar con la base de datos" | Revisa `DATABASE_URL` en Vercel (que termine en `?sslmode=require`) y vuelve a desplegar. |
| `/admin` dice "Configura la variable ADMIN_PASSWORD" | Agrega la variable y haz Redeploy. |
| Tutor en "modo básico" | Falta `GEMINI_API_KEY` (o no hiciste Redeploy después de agregarla). |
| A todos se les cerró la sesión | Cambiaste `SESSION_SECRET`. Es normal: vuelven a ingresar con su correo y conservan su avance. |

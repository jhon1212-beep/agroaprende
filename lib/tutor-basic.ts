// Tutor "modo básico": agente por reglas que funciona sin ninguna IA externa.
// Entiende: plan de estudio, preguntas de práctica (y corrige A/B/C/D), progreso, saludos y dudas por tema.
import { CAPSULES, getCapsule, getModule, PASS_PCT, DAILY_GOAL_MIN, type Capsule } from "./content";
import type { Progress } from "./stats";

const STOP = new Set(
  "que como cual cuales donde cuando porque para por con sin una uno unos unas los las del al el la de en y o es son me mi mis tu te se lo le les su sus este esta esto eso ese esa hay muy mas pero sobre entre tiene tengo puedo puede quiero quisiera saber explica explicame dime ayuda ayudame favor hola sobre tema temas".split(" ")
);
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const words = (s: string) =>
  norm(s).split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !STOP.has(w)).map((w) => w.replace(/(es|s)$/, ""));

const LETTERS = ["A", "B", "C", "D"];
const REF_RE = /ref:([a-z]\d+q\d+)/;

function pickCapsuleForPractice(p: Progress, exclude?: string): Capsule {
  const weak = p.weak.map((w) => getCapsule(w.id)!).filter((c) => c.id !== exclude);
  if (weak.length) return weak[0];
  const read = CAPSULES.filter((c) => p.capsules[c.id]?.lesson_done && c.id !== exclude);
  const pool = read.length ? read : CAPSULES;
  return pool[Math.floor(Math.random() * pool.length)];
}

function askQuestion(p: Progress, lastRef?: string, capsule?: Capsule) {
  const cap = capsule ?? pickCapsuleForPractice(p);
  const qs = cap.questions.filter((q) => q.id !== lastRef);
  const q = qs[Math.floor(Math.random() * qs.length)];
  return `🎯 **Pregunta de práctica** · ${getModule(cap.moduleId)?.icon} ${cap.title}\n\n${q.q}\n\n${q.options
    .map((o, i) => `**${LETTERS[i]})** ${o}`)
    .join("\n")}\n\nResponde solo con la letra (A, B, C o D).\nref:${q.id}`;
}

function checkAnswer(letter: string, ref: string, p: Progress) {
  const cap = CAPSULES.find((c) => c.questions.some((q) => q.id === ref));
  const q = cap?.questions.find((x) => x.id === ref);
  if (!cap || !q) return null;
  const idx = LETTERS.indexOf(letter.toUpperCase());
  const ok = idx === q.answer;
  return `${ok ? "✅ **¡Correcto!**" : `❌ **No es correcto.** La respuesta es **${LETTERS[q.answer]}) ${q.options[q.answer]}**`}\n\n**Por qué:** ${q.why}\n\n${
    ok ? "¡Bien! " : `Te conviene repasar la cápsula **${cap.title}**. `
  }Escribe **"otra"** para una nueva pregunta.${p.weak.length && ok ? "" : ""}`;
}

function studyPlan(p: Progress, name: string) {
  const order = [
    ...p.weak.map((w) => getCapsule(w.id)!),
    ...p.pending.map((x) => getCapsule(x.id)!),
    ...CAPSULES.filter((c) => (p.capsules[c.id]?.last_pct ?? 0) >= PASS_PCT && (p.capsules[c.id]?.last_pct ?? 0) < 80),
  ].filter((c, i, a) => a.findIndex((x) => x.id === c.id) === i);
  const days = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  if (!order.length)
    return `¡${name}, ya dominas todas las cápsulas! 🏆 Tu plan para esta semana: ${DAILY_GOAL_MIN} min diarios de **práctica de refuerzo** (pestaña 🎯 Practicar) alternando módulos para no olvidar.`;
  const lines = days.map((d, i) => {
    const a = order[(i * 2) % order.length];
    const b = order[(i * 2 + 1) % order.length];
    const items = a.id === b.id ? [a] : [a, b];
    return `**${d}:** ${items
      .map((c) => `${getModule(c.moduleId)?.icon} ${c.title}${p.weak.some((w) => w.id === c.id) ? " (refuerzo)" : ""}`)
      .join(" + ")}`;
  });
  return `📅 **Tu plan de estudio para esta semana, ${name}**\n\nCada día: ~${DAILY_GOAL_MIN} min (lee la cápsula ~5 min, resuelve el cuestionario y termina con una práctica).\n\n${lines.join(
    "\n"
  )}\n**Domingo:** repaso libre con preguntas de práctica (escribe "pregúntame").\n\n${
    p.weak.length ? `Empecé por tus temas más débiles (< ${PASS_PCT}%). ` : ""
  }¡Tú puedes! 💪`;
}

function progressSummary(p: Progress, name: string) {
  const mods = p.modules
    .map((m) => `${getModule(m.id)?.icon} **${getModule(m.id)?.short}:** ${m.done}/${m.total} aprobadas${m.avg !== null ? `, promedio ${m.avg}%` : ""}`)
    .join("\n");
  return `📈 **Tu avance, ${name}**\n\n${mods}\n\n⏱️ Hoy: ${Math.floor(p.todaySec / 60)}/${DAILY_GOAL_MIN} min · 🔥 Racha: ${p.streak} días · ⭐ ${p.xp} XP\n\n${
    p.weak.length
      ? `Temas a reforzar: ${p.weak.map((w) => `**${w.title}** (${w.pct}%)`).join(", ")}. Escribe "pregúntame" para practicar.`
      : p.pending.length
        ? `Te faltan ${p.pending.length} cápsulas. La siguiente: **${p.pending[0].title}**.`
        : "¡Vas excelente!"
  }`;
}

function topicAnswer(message: string) {
  const ws = words(message);
  if (!ws.length) return null;
  let best: { cap: Capsule; score: number } | null = null;
  for (const c of CAPSULES) {
    const title = new Set(words(c.title));
    const body = new Set(words([c.intro, ...c.points, c.keyFact, c.commonError, ...c.questions.map((q) => q.q)].join(" ")));
    let score = 0;
    for (const w of ws) score += (title.has(w) ? 3 : 0) + (body.has(w) ? 1 : 0);
    if (!best || score > best.score) best = { cap: c, score };
  }
  if (!best || best.score < 2) return null;
  const cap = best.cap;
  // Puntos de la lección más relacionados con la pregunta
  const ranked = cap.points
    .map((pt) => ({ pt, s: words(pt).filter((w) => ws.includes(w)).length }))
    .sort((a, b) => b.s - a.s);
  const top = (ranked[0].s > 0 ? ranked.slice(0, 3) : ranked.slice(0, 4)).map((x) => "• " + x.pt);
  return `📘 **${cap.title}** (${getModule(cap.moduleId)?.title})\n\n${top.join("\n")}\n\n💡 **Idea clave:** ${cap.keyFact}\n⚠️ **Error común:** ${cap.commonError}\n\n¿Practicamos? Escribe **"pregúntame sobre esto"**.\ntema:${cap.id}`;
}

const HELP = (name: string) =>
  `Hola ${name} 👋 Soy **AgroTutor**. Puedo ayudarte con:\n\n• 📅 **"Arma mi plan de estudio"**\n• 🎯 **"Pregúntame"**: te hago una pregunta de práctica y te corrijo\n• 📈 **"¿Cómo voy?"**: tu avance\n• 📘 Dudas de un tema, por ejemplo: **"punto de rocío"**, **"venteo del autoclave"**, **"LOTO"**, **"pectina y sinéresis"**`;

export function basicReply(message: string, p: Progress, name: string, lastAssistant = "") {
  const m = norm(message).trim();
  const lastRef = lastAssistant.match(REF_RE)?.[1];
  const lastTopic = lastAssistant.match(/tema:([a-z]\d+)/)?.[1];

  // 1) Respuesta a una pregunta de práctica
  const letter = m.match(/^(?:la\s+|opcion\s+|respuesta\s+)?([abcd])\s*[).]?\s*$/);
  if (letter && lastRef) return checkAnswer(letter[1], lastRef, p) ?? HELP(name);

  // 2) Pedir pregunta de práctica
  if (/(preguntame|pregunta|practica|practicar|evalua|examina|quiz|test|otra|siguiente|ponme|hazme)/.test(m)) {
    const cap = /(esto|este tema|sobre eso)/.test(m) && lastTopic ? getCapsule(lastTopic) : undefined;
    return askQuestion(p, lastRef, cap);
  }
  // 3) Plan de estudio
  if (/(plan|organiza|cronograma|horario|semana|por donde empiezo|que estudio|que deberia estudiar|recomienda)/.test(m))
    return studyPlan(p, name);
  // 4) Progreso
  if (/(como voy|progreso|avance|mis notas|mi nota|resultados|mi puntaje|desempeno)/.test(m)) return progressSummary(p, name);
  // 5) Saludos y cortesía
  if (/^(hola|buen[oa]s|hey|saludos)\b/.test(m) && m.split(/\s+/).length <= 4) return HELP(name);
  if (/^(gracias|ok|listo|entendido|genial|perfecto|vale)\b/.test(m))
    return `¡De nada, ${name}! 😊 ¿Seguimos? Escribe **"pregúntame"** o pregúntame por otro tema.`;
  // 6) Duda sobre un tema
  const t = topicAnswer(message);
  if (t) return t;
  return `No encontré ese tema en las cápsulas. 🤔\n\n${HELP(name)}`;
}

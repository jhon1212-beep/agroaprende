// Mide qué tan parecida es una pregunta a los casos del instrumento de evaluación.
// Se usa para descartar preguntas generadas por IA que podrían causar sesgo de memorización.
import { INSTRUMENTO } from "./instrumento";

const STOP = new Set(
  "el la los las un una unos unas de del al a en y o u que se su sus por para con sin es son lo le les como mas ya muy este esta estos estas ese esa eso cual que ante tras sobre entre hasta desde durante debe deben antes despues menos mismo cada otro otra no si ha han hay fue ser estar esta estan puede pueden causa tecnica principal probable inmediato corresponde".split(" ")
);
const norm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9° ]/g, " ");
const toks = (s: string) =>
  new Set(norm(s).split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w)).map((w) => w.replace(/(es|s)$/, "")));

const EXAM = INSTRUMENTO.map((e) => ({ n: e.n, stem: toks(e.stem), ans: toks(e.answer) }));

export const SIMILARITY_LIMIT = 0.25;

export function examSimilarity(question: string, correctOption: string) {
  const qs = toks(question);
  const all = new Set([...qs, ...toks(correctOption)]);
  let best = { n: 0, score: 0 };
  for (const e of EXAM) {
    let inter = 0;
    for (const x of qs) if (e.stem.has(x)) inter++;
    const stem = inter / (qs.size + e.stem.size - inter || 1); // Jaccard de enunciados
    let cov = 0;
    for (const x of e.ans) if (all.has(x)) cov++;
    const ans = cov / (e.ans.size || 1); // cuánto de la respuesta del examen aparece
    const score = 0.5 * stem + 0.5 * ans;
    if (score > best.score) best = { n: e.n, score };
  }
  return best;
}

// Escenarios del instrumento que la IA NO debe reproducir (solo la situación, sin la respuesta)
export function forbiddenScenarios() {
  return INSTRUMENTO.map((e) => "- " + e.stem.replace(/\s*¿[^?]*\?\s*$/, "").slice(0, 170)).join("\n");
}

// Prueba de legibilidad de TODOS los libros: portadas, lomos y dibujos. Falla si algo no se lee.
//   npm run comprobar
// Úsala después de tocar el catálogo, las paletas, los dibujos o las medidas del lomo.

import { readFileSync } from "node:fs";
import { composicionDe, DIBUJOS, disenoDe, PALETAS } from "../lib/disenos.ts";
import { AUTOR_LEGIBLE, autorDeLomo, grosorDe, repartir, TITULO_LEGIBLE } from "../lib/lomo.ts";
import { ANCHOS } from "../lib/pdf/anchos.ts";

const leer = (f: string) => JSON.parse(readFileSync(f, "utf8"));
const catalogo = leer("data/catalogo.json");
const ediciones = leer("data/ediciones.json");
const reales = leer("data/colores-portadas.json");
const casa = leer("data/casa.json");
const todos = [...leer("data/libros.json").map((l: any) => ({ ...l, en: casa[l.slug].en })), ...catalogo];

const errores: string[] = [];
const avisos: string[] = [];

// ── 1. Contraste (mínimo 4,5) ────────────────────────────────────────────────
const luz = (h: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contraste = (a: string, b: string) => (Math.max(luz(a), luz(b)) + 0.05) / (Math.min(luz(a), luz(b)) + 0.05);
const exigir = (que: string, a: string, b: string) => {
  const c = contraste(a, b);
  if (c < 4.5) errores.push(`${que}: contraste ${c.toFixed(2)}`);
};
for (const [tema, paletas] of Object.entries(PALETAS)) paletas.forEach(([fondo, tinta], i) => exigir(`paleta ${tema} ${i + 1}`, fondo, tinta));
for (const [slug, c] of Object.entries<any>(reales)) {
  exigir(`lomo de ${slug}`, c.fondo, c.texto);
  exigir(`número de ${slug}`, c.acento, c.textoAcento);
}

// ── 2. Dibujos: cada tema tiene uno para títulos largos, y los de números no salen fuera de su sitio ──
const DE_NUMEROS = ["economia", "negocios", "dinero", "estadistica", "finanzas", "matematicas", "problemas", "ciencia", "tecnologia", "programacion", "ia"];
for (const [tema, d] of Object.entries(DIBUJOS)) {
  if (!d.some((x) => x % 2)) errores.push(`${tema}: le falta un dibujo impar para los títulos largos`);
  if (!DE_NUMEROS.includes(tema) && d.some((x) => x === 3 || x === 7)) errores.push(`${tema}: lleva un dibujo que parece un gráfico`);
}

// ── 3. Portadas: el título y el autor caben en su mitad sin pisar el dibujo ──
const ancho = (t: string, letra: "negrita" | "libro", tam: number) => ([...t].reduce((s, x) => s + (ANCHOS[letra][x.charCodeAt(0) - 32] ?? 556), 0) / 1000) * tam * 1.12; // margen: la letra real es algo más ancha
const lineas = (t: string, letra: "negrita" | "libro", tam: number, hueco: number) => {
  let n = 1;
  let x = 0;
  for (const p of t.split(/\s+/)) {
    const w = ancho(p, letra, tam);
    if (w > hueco) return Infinity;
    if (x && x + ancho(" ", letra, tam) + w > hueco) (n++, (x = w));
    else x += (x ? ancho(" ", letra, tam) : 0) + w;
  }
  return n;
};
const altos: number[] = [];
const uso: Record<number, number> = {};
for (const l of todos) {
  for (const titulo of new Set([l.soloEn ? l.en : l.titulo, l.en].filter(Boolean))) {
    if (reales[l.slug] && titulo === l.titulo) continue;
    const diseno = disenoDe(l.slug, l.categoria, ediciones[l.slug]?.desde);
    const c = composicionDe({ ...l, titulo }, { diseno } as any);
    const alto = lineas(c.titulo, "negrita", c.tam, 84) * c.tam * 1.04 + 3.2 + lineas(l.autor, "negrita", 5, 84) * 6;
    const hueco = c.arriba ? 68 : 52;
    if (alto > hueco) errores.push(`portada «${titulo}»: el texto ocupa ${alto.toFixed(0)} y hay ${hueco}`);
    altos.push(alto / hueco);
    if (titulo !== l.en || l.soloEn) uso[c.plantilla] = (uso[c.plantilla] ?? 0) + 1;
  }
}

// ── 4. Lomos, en la pantalla más justa (portátil pequeño, libros de 230 px) ────────────────────
const ALTO = 230;
for (const l of todos) {
  const { titulo, t, a, autor } = repartir(l.soloEn ? l.en : l.titulo, autorDeLomo(l.autor), ALTO, Math.round(ALTO * grosorDe(l.semanas)), Math.round(ALTO * 0.11));
  // El título y el autor se ven completos debajo del libro: solo es un error si el lomo queda ilegible de verdad
  if (t.tam < 6.5) errores.push(`lomo «${l.titulo}»: título a ${t.tam.toFixed(1)} px`);
  else if (t.tam < TITULO_LEGIBLE * 0.8) avisos.push(`${titulo} (${t.tam.toFixed(1)} px)`);
  if (a.tam < 4.5) errores.push(`lomo «${l.titulo}»: autor a ${a.tam.toFixed(1)} px`);
  else if (a.tam < AUTOR_LEGIBLE * 0.8) avisos.push(`${autor} (${a.tam.toFixed(1)} px)`);
}

console.log(`${todos.length} libros · ${Object.values(PALETAS).flat().length} paletas · portada más llena al ${(Math.max(...altos) * 100).toFixed(0)} %`);
console.log("libros por dibujo:", Object.entries(uso).map(([d, n]) => `${d}→${n}`).join("  "));
if (avisos.length) console.log(`\nTítulos y autores con letra pequeña en el lomo, en la pantalla más justa (${new Set(avisos).size}):\n  ${[...new Set(avisos)].join("\n  ")}`);
if (errores.length) {
  console.error(`\n✗ ${errores.length} problemas:\n  ${errores.join("\n  ")}`);
  process.exit(1);
}
console.log("\n✓ Sin errores");

import type { AspectoLibro } from "@/lib/portadas";
import type { CategoriaId, Libro } from "@/lib/tipos";

// ─── Portadas diseñadas ───────────────────────────────────────────────────────
// Los libros sin portada real llevan una nuestra: una composición geométrica con los colores
// de su tema. Todo se calcula a partir del nombre del libro, así que cada uno tiene siempre
// la misma portada y nunca hay que dibujar nada a mano.

export type Paleta = [fondo: string, tinta: string, color1: string, color2: string];

export const PALETAS: Record<CategoriaId, Paleta[]> = {
  literatura: [["#7a1f2b", "#fbeee0", "#e8a87c", "#c94c4c"], ["#f3e9dc", "#3d1f1a", "#c0392b", "#e0a96d"], ["#2f3e46", "#f1ede2", "#e07a5f", "#81b29a"], ["#f7d9c4", "#3a1c2e", "#a63d57", "#f0997d"], ["#443850", "#f8ecdf", "#f2a65a", "#a26769"]],
  filosofia: [["#1f2a44", "#f2ede1", "#d9a441", "#5c7aa8"], ["#ebe6d9", "#1d2433", "#2f4b7c", "#d08c60"], ["#26404a", "#f3efe4", "#e9c46a", "#6a9fb5"], ["#d9e0e6", "#1b263b", "#415a77", "#e09f3e"]],
  historia: [["#955a1f", "#fff6e6", "#4a2c12", "#f0c987"], ["#efe2c6", "#3b2712", "#9c4a1a", "#c79a4b"], ["#4b3621", "#f7ead2", "#d99a3d", "#8a5a32"], ["#5b6b3f", "#f8f2df", "#dfb45b", "#2f3a22"]],
  psicologia: [["#b0472d", "#fff4ec", "#f6bd8b", "#7a2718"], ["#f9dcc9", "#4a1d17", "#e76f51", "#f4a261"], ["#2c5f5d", "#f5efe3", "#f4a57b", "#8cc0a8"], ["#f2e3e1", "#432534", "#c1666b", "#e4b7a0"]],
  politica: [["#38475a", "#f2f1ec", "#e0574a", "#8fa6bd"], ["#e9e7e1", "#222b36", "#c8412f", "#5d7389"], ["#8c1f28", "#fdf1e4", "#f0b67f", "#4a0f16"], ["#20343b", "#eef2ef", "#e6b34d", "#5f8a8b"]],
  economia: [["#24505a", "#eef4f0", "#f0a35e", "#6fa8a8"], ["#e6ebe4", "#17343b", "#d1603d", "#3f7f7a"], ["#7b2d26", "#fbeee2", "#f2b880", "#c8674f"], ["#f1dfb5", "#2c2a1e", "#2f6f73", "#d98032"]],
  negocios: [["#23364f", "#f3efe2", "#f2a541", "#54749c"], ["#eceae4", "#1b2736", "#e4572e", "#29527a"], ["#f3c74f", "#1f1d16", "#1f4e79", "#d1495b"], ["#5b2333", "#f9ede4", "#f7a072", "#a44a5f"]],
  dinero: [["#0f4d3a", "#f4f1de", "#d9b44a", "#2f8f6b"], ["#e9f0dc", "#143528", "#2f8f5b", "#e0a030"], ["#f6d6c8", "#3b2030", "#d8576b", "#2f7d6b"], ["#205c68", "#f2f6ea", "#f4c95d", "#6fb8a4"]],
  estadistica: [["#274c77", "#eef3f8", "#f6ae2d", "#6fa3d0"], ["#e8edf3", "#182a40", "#e2583e", "#3f76ab"], ["#343a5e", "#f1f1fa", "#5fd0b8", "#f08a7a"], ["#f4ead5", "#23303f", "#2a7f9e", "#e27d4b"]],
  problemas: [["#5c3270", "#f8effb", "#ffb454", "#a76bc4"], ["#f2e7f3", "#33203d", "#8a3fa0", "#f28a4b"], ["#f7cf5a", "#26203a", "#5b3fa0", "#e2574c"], ["#1f4f5c", "#edf7f5", "#ff9166", "#5fb0a8"]],
  "filosofia-practica": [["#4a5a3c", "#f6f4e6", "#e3b768", "#8fa674"], ["#ece8d8", "#2b3324", "#6b8050", "#c9783f"], ["#7d4a35", "#fbf0e4", "#efc08a", "#b57a58"], ["#dfe6dc", "#22342f", "#3f6f63", "#dd9a4a"]],
  "desarrollo-personal": [["#a8442a", "#fff4ec", "#f9c784", "#6d2616"], ["#fce3cd", "#4a2015", "#ec6b45", "#f3ab5e"], ["#2f6690", "#f1f7fb", "#ffc857", "#81b8d8"], ["#fbe38e", "#3a2a12", "#e8643c", "#3f8f82"]],
  finanzas: [["#16181b", "#f1e3b8", "#c9a24a", "#5b4d2a"], ["#0f4d3a", "#f4f1de", "#d9b44a", "#2f8f6b"], ["#eef0e6", "#143528", "#1f7a55", "#d0a63c"], ["#23364f", "#f3efe2", "#caa75a", "#54749c"]],
  ciencia: [["#0f4c75", "#eef6fb", "#5fc3e4", "#f6c667"], ["#e4f0f2", "#0b3142", "#1b8a9e", "#f28f5b"], ["#14323f", "#eaf6f3", "#4fc1a6", "#f2d06b"], ["#2a3d66", "#f0f3fa", "#f58f7c", "#7fb2e5"]],
  matematicas: [["#1f4d3a", "#f2f3e6", "#e3b23c", "#6fae8b"], ["#eef1e4", "#17382b", "#2e7d5b", "#e07b39"], ["#203a5b", "#f1f2ea", "#f0b341", "#79a7c9"], ["#f6e7b4", "#23311f", "#d1662f", "#3f7d58"]],
  derecho: [["#5e3b1f", "#f8eedd", "#d6a35c", "#93663a"], ["#eee4d2", "#35210f", "#8b4a22", "#c79a55"], ["#27303b", "#f3ece0", "#c78d4d", "#6b7a8a"]],
  biografia: [["#ece1cb", "#2b221a", "#b4552f", "#8b9a7b"], ["#3f4a3c", "#f5efe0", "#dba159", "#8fa283"], ["#dcd3c6", "#262a33", "#40587c", "#c9754b"], ["#5a3042", "#f9ece2", "#e8a598", "#a65d72"]],
  arte: [["#f4c542", "#1f1b12", "#d8402f", "#2458a5"], ["#f3efe6", "#1c1c1c", "#d8402f", "#2458a5"], ["#23427a", "#fbf3df", "#f2b632", "#e2583e"], ["#b93a24", "#fff5e8", "#fbd26a", "#27375b"]],
  tecnologia: [["#22253a", "#eef0fb", "#6c8cff", "#3ed6b5"], ["#e8ebf3", "#1c2036", "#4059d6", "#f0705a"], ["#0f2f33", "#e6f6f2", "#36d1a2", "#f2c14e"], ["#3b2a59", "#f3eefc", "#ff8f70", "#9a83e6"]],
  programacion: [["#17324d", "#eef5fb", "#4fd1a5", "#5b8fd1"], ["#e6edf2", "#14283a", "#1f6fb2", "#e8743b"], ["#20262e", "#eef1f4", "#ffb86b", "#6f8fb5"], ["#12433f", "#eaf7f3", "#f4cf5a", "#58b39c"]],
  ia: [["#41276b", "#f4eefc", "#ff9d6c", "#8f78d8"], ["#ece7f6", "#26183f", "#6b46c1", "#e8615a"], ["#10344a", "#e9f5fa", "#ffcb6b", "#46a3bf"], ["#5a1f4a", "#fdeef7", "#f7b267", "#b9609a"]],
  "ciencia-ficcion": [["#2c1a4d", "#f5ecff", "#ff7e6b", "#7a5cd6"], ["#0d2240", "#eaf2ff", "#ffb347", "#4a86c9"], ["#4a1942", "#ffeef3", "#ff9a5a", "#b04a8c"], ["#0e3b43", "#e9f7f4", "#f6ae5c", "#3fa39a"]],
  misterio: [["#1b1b1d", "#f4eee2", "#c8322b", "#5a5a5e"], ["#e6e0d4", "#1a1a1c", "#a92822", "#4d5a63"], ["#2d1517", "#f7e9e0", "#d6483b", "#7a3a35"], ["#1d2b33", "#edf0ec", "#d9a13b", "#54707d"]],
  salud: [["#1f6f5c", "#f0f7f2", "#f7b267", "#7cc5a8"], ["#e4f1ea", "#143d33", "#e4572e", "#4fa58a"], ["#f6d6c6", "#3c1d17", "#d64933", "#2f7f6d"], ["#173f5f", "#eef6f8", "#f6a65a", "#4e9bb5"]],
  naturaleza: [["#38562f", "#f2f5e8", "#e3b34c", "#8fb06c"], ["#ebeed9", "#26341c", "#6b8f3c", "#d07a3a"], ["#1f3d3a", "#eef5ee", "#a8c686", "#e8a55c"], ["#d8e2c4", "#22301a", "#3f6b3a", "#b8683a"]],
  viajes: [["#8a4b1f", "#fff3e4", "#f2c078", "#3f7d8c"], ["#f4e3c4", "#38230f", "#c8562b", "#3c7f8f"], ["#1c4e63", "#f2f6f3", "#f2a65a", "#7fb6c0"], ["#6e2f2a", "#fdf0e2", "#eeb868", "#a9605a"]],
  comunicacion: [["#8e2f4f", "#fdeff3", "#f6b26b", "#c9708d"], ["#f8dfe4", "#431727", "#c43e63", "#e8a13c"], ["#2b3a67", "#f1f3fb", "#f49d6e", "#7d8fce"], ["#fbe3a8", "#33230a", "#c0452f", "#3a5a8c"]],
  mitos: [["#3f2a5e", "#f5eefc", "#e6b450", "#8a6bbd"], ["#ece4f1", "#2a1a3f", "#7a4fa3", "#d18f2f"], ["#6b1f2a", "#fdf0e0", "#e9b44c", "#a6505a"], ["#1f3a4d", "#f3f0e4", "#e0a83e", "#6f97ab"]],
  "musica-cine": [["#241a2e", "#f6eef8", "#ef476f", "#6d4c91"], ["#f1e4ea", "#2d1526", "#d1345b", "#5b4b8a"], ["#5c1a33", "#fdeef0", "#ffb347", "#b0476b"], ["#132a3a", "#eef6fb", "#f25f5c", "#4a86a8"]],
  comic: [["#a92d26", "#fff5ee", "#ffd23f", "#5c120e"], ["#ffd84a", "#241a05", "#d7263d", "#1b6ca8"], ["#164b7a", "#f0f7ff", "#ffcf40", "#e4572e"], ["#f7ebdc", "#2a1712", "#e03c31", "#2176ae"]],
  humor: [["#f0b429", "#2a1c05", "#d1495b", "#7a4d08"], ["#fdeab8", "#33240a", "#ef6f3c", "#2a9d8f"], ["#c23b22", "#fff2e6", "#ffc857", "#7a1f10"], ["#1e6b74", "#effaf8", "#ffcb47", "#e76f51"]],
  especial: [["#f2c230", "#2a2008", "#c0392b", "#7a5a10"]],
};

// Qué dibujos puede llevar cada tema (los números son los de components/DibujoPortada.tsx).
// Barras (3) y trama de puntos (7) parecen gráficos: solo para temas de números.
// En cada tema tiene que haber al menos un impar: es donde caben los títulos largos.
export const DIBUJOS: Record<CategoriaId, number[]> = {
  literatura: [0, 1, 4, 5, 8, 9],
  filosofia: [1, 4, 6, 13],
  historia: [4, 6, 9, 13],
  psicologia: [1, 2, 5, 6],
  politica: [4, 6, 11, 13],
  economia: [3, 5, 6, 7],
  negocios: [2, 3, 6, 7],
  dinero: [2, 3, 7, 0],
  estadistica: [2, 3, 7, 10],
  problemas: [2, 6, 7, 10],
  "filosofia-practica": [0, 1, 5, 14],
  "desarrollo-personal": [0, 1, 6, 9],
  finanzas: [3, 5, 6, 7],
  ciencia: [1, 2, 7, 10],
  matematicas: [2, 6, 7, 10],
  derecho: [4, 6, 13, 15],
  biografia: [1, 4, 5, 6],
  arte: [1, 2, 4, 5, 6],
  tecnologia: [2, 6, 7, 10],
  programacion: [2, 6, 7, 11],
  ia: [1, 2, 7, 10],
  "ciencia-ficcion": [0, 1, 8, 9, 10],
  misterio: [4, 6, 8, 15],
  salud: [0, 5, 9, 14],
  naturaleza: [0, 5, 9, 14],
  viajes: [0, 5, 6, 9],
  comunicacion: [2, 4, 6, 11],
  mitos: [0, 5, 8, 13],
  "musica-cine": [2, 5, 6, 12, 15],
  comic: [2, 6, 11, 12],
  humor: [0, 1, 11, 12],
  especial: [1, 2],
};
// Los clásicos de letras (primera edición conocida hasta 1900) van más sobrios: inicial grande, sol, ondas o paisaje
const CLASICO = 1900;
const DIBUJOS_CLASICOS: Partial<Record<CategoriaId, number[]>> = { literatura: [4, 0, 5, 9], "ciencia-ficcion": [4, 8, 9], misterio: [4, 8, 15], humor: [4, 0, 1] };

/** Número estable (siempre el mismo) a partir de un texto. */
export function huella(texto: string): number {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 16777619);
  return (h ^ (h >>> 13)) >>> 0;
}

export function disenoDe(slug: string, tema: CategoriaId, desde?: number) {
  const h = huella(slug);
  const opciones = PALETAS[tema];
  const dibujos = (desde && desde <= CLASICO && DIBUJOS_CLASICOS[tema]) || DIBUJOS[tema];
  return { paleta: opciones[h % opciones.length], dibujos, semilla: h };
}

/** Colores, dibujo y tamaño del título (en % del ancho) de una portada diseñada. */
export function composicionDe(libro: Libro, aspecto: AspectoLibro) {
  const { paleta, dibujos, semilla } = aspecto.diseno!;
  const [fondo, tinta, c1, c2] = paleta;
  const titulo = libro.titulo.split(": ")[0];
  // Los textos largos necesitan más sitio: van siempre arriba, donde caben sin pisar el dibujo
  const largo = titulo.length + libro.autor.length > 40;
  const posibles = largo ? dibujos.filter((d) => d % 2) : dibujos;
  const plantilla = posibles[(semilla >>> 7) % posibles.length];
  // Las mayúsculas y la «m» y la «w» ocupan más que las demás
  const masLarga = Math.max(...titulo.split(/\s+/).map((p) => [...p].reduce((n, x) => n + (/[mwMW]/.test(x) ? 1.6 : /\p{Lu}/u.test(x) ? 1.3 : 1), 0)));
  // Letra grande para títulos cortos; ninguna palabra puede salirse
  const tam = Math.min(titulo.length < 12 ? 16 : titulo.length < 22 ? 13 : titulo.length < 42 ? 10.5 : 8.6, 124 / masLarga);
  return { fondo, tinta, c1, c2, plantilla, semilla, titulo, arriba: plantilla % 2 === 1, tam };
}

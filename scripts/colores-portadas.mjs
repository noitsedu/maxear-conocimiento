// Saca de cada portada los colores para diseñar su lomo y su proporción (ancho/alto).
// Resultado: data/colores-portadas.json
//
// Cuándo ejecutarlo: cada vez que cambies o añadas una portada en public/portadas/.
//   node scripts/colores-portadas.mjs
//
// Usa «sips», una herramienta que viene con macOS, para reducir cada imagen a 20×30 píxeles
// y leer sus colores. No necesita instalar nada.

import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { promisify } from "node:util";
import { join } from "node:path";

const DIR = "public/portadas";
const SALIDA = "data/colores-portadas.json";
const sips = promisify(execFile);
// Libros que solo se ofrecen en inglés: su portada es la inglesa
const soloEn = new Set(JSON.parse(readFileSync("data/catalogo.json", "utf8")).filter((l) => l.soloEn).map((l) => l.slug));
const anterior = existsSync(SALIDA) ? JSON.parse(readFileSync(SALIDA, "utf8")) : {};
const tmp = mkdtempSync(join(tmpdir(), "portadas-"));

/** Lee una imagen BMP de 24 bits (la que genera sips) y devuelve sus píxeles [r,g,b]. */
function leerBMP(ruta) {
  const b = readFileSync(ruta);
  const inicio = b.readUInt32LE(10);
  const ancho = b.readInt32LE(18);
  const alto = Math.abs(b.readInt32LE(22));
  const fila = Math.ceil((ancho * 3) / 4) * 4;
  const px = [];
  for (let y = 0; y < alto; y++)
    for (let x = 0; x < ancho; x++) {
      const i = inicio + y * fila + x * 3;
      px.push([b[i + 2], b[i + 1], b[i]]);
    }
  return px;
}

const hex = (c) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const saturacion = ([r, g, b]) => (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
function luminancia([r, g, b]) {
  const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
const contraste = (a, b) => {
  const [l1, l2] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};

/** Agrupa colores parecidos y devuelve los grupos ordenados por cantidad de píxeles. */
function grupos(px) {
  const mapa = new Map();
  for (const p of px) {
    const k = p.map((v) => Math.floor(v / 24)).join(",");
    const g = mapa.get(k) ?? { n: 0, suma: [0, 0, 0] };
    g.n++;
    p.forEach((v, i) => (g.suma[i] += v));
    mapa.set(k, g);
  }
  return [...mapa.values()]
    .map((g) => ({ n: g.n, color: g.suma.map((s) => s / g.n) }))
    .sort((a, b) => b.n - a.n);
}

const CLARO = [247, 244, 238];
const OSCURO = [24, 22, 20];
const resultado = {};
const letraPara = (c) => (contraste(c, CLARO) >= contraste(c, OSCURO) ? CLARO : OSCURO);
/** Si ninguna letra se lee bien encima (contraste 4,5), aparta el color poco a poco hasta que sí. */
function legible(c) {
  const letra = letraPara(c);
  while (contraste(c.map(Math.round), letra) < 4.6) c = c.map((v) => (letra === CLARO ? v * 0.98 : v + (255 - v) * 0.02));
  return c;
}

async function analizar(archivo) {
  const slug = archivo.replace(/\.jpg$/, "");
  const ruta = join(DIR, archivo);
  // Huella del archivo: cambia si cambias la imagen, para que nadie vea la portada antigua en caché
  const version = createHash("md5").update(readFileSync(ruta)).digest("hex").slice(0, 8);
  const ingles = soloEn.has(slug) || undefined;
  if (anterior[slug]?.version === version) return (resultado[slug] = { ...anterior[slug], ingles }); // sin cambios

  // Proporción original de la imagen
  const info = (await sips("sips", ["-g", "pixelWidth", "-g", "pixelHeight", ruta])).stdout;
  const ancho = Number(info.match(/pixelWidth: (\d+)/)[1]);
  const alto = Number(info.match(/pixelHeight: (\d+)/)[1]);

  // Imagen reducida para analizar colores
  const bmp = join(tmp, slug + ".bmp");
  await sips("sips", ["-s", "format", "bmp", "-z", "30", "20", ruta, "--out", bmp]);
  const gs = grupos(leerBMP(bmp));

  // Fondo del lomo: el color que más ocupa en la portada
  const fondo = legible(gs[0].color);
  // Acento (bloque del número): color abundante, distinto del fondo, con preferencia por los vivos
  const candidatos = gs.filter((g) => dist(g.color, fondo) > 90);
  const acento = legible(candidatos.length
    ? candidatos.sort((a, b) => b.n * (0.4 + saturacion(b.color)) - a.n * (0.4 + saturacion(a.color)))[0].color
    : fondo.map((v) => (luminancia(fondo) > 0.4 ? v * 0.7 : v + (255 - v) * 0.35)));

  resultado[slug] = {
    fondo: hex(fondo),
    texto: hex(letraPara(fondo)),
    acento: hex(acento),
    textoAcento: hex(letraPara(acento)),
    aspecto: Number((ancho / alto).toFixed(3)),
    version,
    ingles,
  };
}

// De cuatro en cuatro, para tardar menos sin ahogar el ordenador
const cola = readdirSync(DIR).filter((f) => f.endsWith(".jpg")).sort();
await Promise.all(Array.from({ length: 4 }, async () => { while (cola.length) await analizar(cola.shift()); }));

writeFileSync(SALIDA, JSON.stringify(Object.fromEntries(Object.entries(resultado).sort(([a], [b]) => (a < b ? -1 : 1))), null, 2) + "\n");
console.log(`✓ ${Object.keys(resultado).length} portadas analizadas → ${SALIDA}`);

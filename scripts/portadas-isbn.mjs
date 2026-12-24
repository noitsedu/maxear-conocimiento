// Segunda vuelta: portadas por ISBN para los libros que Open Library no resolvió.
//   node scripts/portadas-isbn.mjs     (y luego, con «ebooks» detrás, para los que aún falten; después: colores-portadas.mjs y hoja-portadas.mjs)
//
// 1) Casa del Libro publica un índice de su catálogo (sitemap) con título, ISBN y si hay portada.
//    Se casa el título y se abre la ficha para confirmar el AUTOR. Sin autor igual, no vale.
// 2) Si no está ahí: los ISBN españoles que Open Library tenga para ese título y autor.
// Rechazar una: igual que en portadas-catalogo.mjs («slug:isbn» en data/portadas-rechazadas.json).
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import { bajar, isbn10, MALA, preparar } from "./portadas-comun.mjs";

const leer = (f, si = []) => (existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : si);
const portadas = leer("data/portadas.json");
const NO_VALEN = new Set(leer("data/portadas-rechazadas.json"));
for (const [slug, p] of Object.entries(portadas))
  if (!p.isbn13 && [slug, `${slug}:${p.openLibraryId}`, `${slug}:${p.isbn}`].some((x) => NO_VALEN.has(x))) {
    rmSync(`public${p.archivo}`, { force: true });
    delete portadas[slug];
  }

const tmp = join(tmpdir(), "portadas-isbn");
mkdirSync(tmp, { recursive: true });
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const guion = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const VACIAS = new Set("el la los las un una unos unas de del al a y o e en con por para que se su tu the of and to in for".split(" "));
const palabras = (s) => guion(s).split("-").filter((p) => p && !VACIAS.has(p));

// ─── Índice de Casa del Libro (se guarda en una carpeta temporal: se descarga una vez)
const RAIZ = "https://www.casadellibro.com/";
const SOLO_MANO = process.argv.includes("a-mano"); // rápido: solo los de data/isbn-a-mano.json
const EBOOKS = process.argv.includes("ebooks"); // última vuelta: la cubierta del libro electrónico es la misma
const TIPO = EBOOKS ? "ebook" : "libro";
const cache = join(tmp, `indice-${TIPO}.json`);
let indice = leer(cache, null);
if (!indice) {
  const urls = (await (await fetch(`${RAIZ}sitemap-cdl-imagenes.xml`)).text()).match(new RegExp(`https:[^<]*imagenes-${TIPO}s[^<]*gz`, "g"));
  indice = [];
  for (const u of urls) {
    const xml = gunzipSync(Buffer.from(await (await fetch(u)).arrayBuffer())).toString();
    for (const m of xml.matchAll(/<loc>\S*?\/(?:libro|ebook)-([^/<]+?)(?:-ebook)?\/(\d{13})\/(\d+)<\/loc>\s*<image:image>\s*<image:loc>([^<]*)/g)) if (!m[4].includes("defecto")) indice.push([m[1], m[2], +m[3]]);
  }
  writeFileSync(cache, JSON.stringify(indice));
}
console.log(indice.length, "libros en el índice");

const ESPANOL = /^978(84|987|950|607|968|956|958)|^97913/;
function candidatos(l) {
  const titulo = l.soloEn ? l.en : l.titulo;
  const [todo, corto] = [guion(titulo), guion(titulo.split(/[:(]/)[0])];
  const mias = palabras(titulo.split(/[:(]/)[0]);
  const nota = (s) => {
    if (s === todo) return 0;
    if (s === corto) return 1;
    if (s.startsWith(`${todo}-`) || s.startsWith(`${corto}-`)) return 2;
    if (mias.length < 2) return 9;
    // Título parecido: casi todas sus palabras, y pocas de más
    const suyas = palabras(s);
    const comunes = mias.filter((p) => suyas.includes(p)).length;
    return comunes / mias.length >= 0.6 && comunes >= 2 && comunes / suyas.length >= 0.4 ? 4 - comunes / mias.length : 9;
  };
  return indice
    .filter(([, isbn]) => ESPANOL.test(isbn) !== Boolean(l.soloEn) && !NO_VALEN.has(`${l.slug}:${isbn}`))
    .map(([s, isbn, id]) => ({ s, isbn, id, n: nota(s) }))
    .filter((c) => c.n < 9)
    .sort((a, b) => a.n - b.n || b.id - a.id); // la edición más nueva primero
}

/** Autor y descripción de una ficha. Se corta la descarga en cuanto aparecen. */
async function ficha({ s, isbn, id }) {
  const corte = new AbortController();
  const r = await fetch(`${RAIZ}${TIPO}-${s}${EBOOKS ? "-ebook" : ""}/${isbn}/${id}`, { signal: AbortSignal.any([corte.signal, AbortSignal.timeout(20000)]) }).catch(() => null);
  if (!r?.ok) return null;
  let html = "";
  try {
    for await (const trozo of r.body) {
      html += Buffer.from(trozo).toString("utf8");
      if (html.includes("book:author") && html.indexOf(">", html.indexOf("book:author")) > 0) break;
    }
  } catch {}
  corte.abort();
  return { autor: html.match(/content="([^"]*)" property="book:author"/)?.[1] ?? "", texto: html.match(/name="description" content="([^"]*)"/)?.[1] ?? "" };
}

const apellidos = (autor) => autor.replace(/\(.*?\)|«.*?»/g, "").split(/,| y | e /).map((a) => guion(a.trim()).split("-").pop()).filter(Boolean);
const mismoAutor = (l, autor) => {
  const suyos = guion(autor).split("-");
  // Los nombres rusos o griegos cambian de grafía: basta con que empiecen igual (Dostoievski / Dostoyevski)
  return l.autor === "Anónimo" || apellidos(l.autor).some((a) => suyos.some((x) => x === a || (a.length > 5 && x.slice(0, 5) === a.slice(0, 5))));
};

async function portada(l, isbn, { recortar = false, soloAmazon = false, idioma } = {}) {
  const bruto = join(tmp, l.slug);
  const diez = isbn10(isbn);
  for (const [fuente, url] of [
    ["Casa del Libro (por ISBN)", `https://imagessl${isbn.at(-1)}.casadellibro.com/a/l/s7/${isbn.slice(-2)}/${isbn}.webp`],
    ["Open Library (por ISBN)", `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg?default=false`],
    ...(diez ? [["Amazon (por ISBN)", `https://images-na.ssl-images-amazon.com/images/P/${diez}.01.LZZZZZZZ.jpg`]] : []),
  ]) {
    if (soloAmazon && !fuente.startsWith("Amazon")) continue;
    if (!(await bajar(url, bruto))) continue;
    const anchoPx = preparar(bruto, `${bruto}.jpg`, recortar);
    if (!anchoPx) continue;
    renameSync(`${bruto}.jpg`, `public/portadas/${l.slug}.jpg`);
    portadas[l.slug] = { archivo: `/portadas/${l.slug}.jpg`, fuente, isbn, idioma: idioma ?? (l.soloEn ? "eng" : "spa"), anchoPx };
    writeFileSync("data/portadas.json", JSON.stringify(portadas, null, 2) + "\n");
    return true;
  }
}

// Open Library: una pregunta por segundo, que es un servicio gratuito
let cola = Promise.resolve();
// No basta el autor: «Steve Jobs» no es «Benjamin Franklin»
const parecido = (l, t) => [l.titulo, l.en].filter(Boolean).some((mio) => { const a = palabras(mio.split(/[:(]/)[0]); const b = palabras(t); return a.length && a.filter((x) => b.includes(x)).length / a.length >= 0.6; });
async function isbnsOpenLibrary(l) {
  const mio = cola;
  cola = cola.then(() => espera(1000));
  await mio;
  const q = `${(l.soloEn ? l.en : l.titulo).split(/[:(]/)[0]} ${apellidos(l.autor)[0]}`;
  const r = await fetch("https://openlibrary.org/search.json?" + new URLSearchParams({ q, limit: "5", fields: "title,author_name,isbn,editions,editions.title", lang: "es" }), { signal: AbortSignal.timeout(30000) }).then((x) => x.json()).catch(() => null);
  const docs = (r?.docs ?? []).filter((d) => mismoAutor(l, (d.author_name ?? []).join(" ")) && [d.title, ...(d.editions?.docs ?? []).map((e) => e.title), ""].some((t) => t && parecido(l, t)));
  return [...new Set(docs.flatMap((d) => d.isbn ?? []))].filter((x) => x.length === 13 && ESPANOL.test(x) !== Boolean(l.soloEn) && !NO_VALEN.has(`${l.slug}:${x}`));
}

// ISBN buscados a mano (título distinto en España, o fuera de los índices): van primero.
// «en:» delante = no hay foto de ninguna edición española y se usa la original en inglés.
// «az:» delante = la foto buena es la de Amazon (en Casa del Libro sale cortada).
const A_MANO = leer("data/isbn-a-mano.json", {});

async function resolver(l) {
  for (const x of A_MANO[l.slug] ?? []) {
    const isbn = x.replace(/^(en|az):/, "");
    const ops = { recortar: true, soloAmazon: x.startsWith("az:"), idioma: x.startsWith("en:") ? "eng" : undefined };
    if (!NO_VALEN.has(`${l.slug}:${isbn}`) && (await portada(l, isbn, ops))) return "mano";
  }
  if (SOLO_MANO) return;
  for (const c of candidatos(l).slice(0, 8)) {
    const f = await ficha(c);
    if (f && mismoAutor(l, f.autor) && !MALA.test(`${c.s} ${f.texto}`) && (await portada(l, c.isbn))) return "casa";
  }
  for (const isbn of (await isbnsOpenLibrary(l)).slice(0, 8)) if (await portada(l, isbn)) return "ol";
}

const faltan = leer("data/catalogo.json").filter((l) => !portadas[l.slug] && !NO_VALEN.has(l.slug));
const cuenta = { mano: 0, casa: 0, ol: 0, nada: 0 };
const pendientes = [...faltan];
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (pendientes.length) {
      const l = pendientes.shift();
      cuenta[(await resolver(l).catch(() => null)) ?? "nada"]++;
      if (pendientes.length % 50 === 0) console.log("quedan", pendientes.length, JSON.stringify(cuenta));
    }
  }),
);
writeFileSync("data/portadas.json", JSON.stringify(portadas, null, 2) + "\n");
console.log("✓", JSON.stringify(cuenta), "·", Object.keys(portadas).length, "portadas en total");

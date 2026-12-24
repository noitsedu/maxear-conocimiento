// Busca en Open Library la portada real de cada libro del catálogo y la guarda en public/portadas/.
//   node scripts/portadas-catalogo.mjs      (solo pregunta por los que faltan; se puede relanzar)
//   node scripts/colores-portadas.mjs       (después: saca de cada una los colores del lomo)
//
// · Libro en español → solo vale una edición en español. Libro que solo está en inglés → edición inglesa.
// · Si Open Library conoce la edición pero no tiene su foto, se prueba en Amazon con el ISBN.
// · La procedencia queda en data/portadas.json. Para rechazar una: apunta «slug:número» en
//   data/portadas-rechazadas.json (el número es su openLibraryId o su isbn) y relanza: se borra y se
//   prueba otra edición. Con «slug» a secas, ese libro se queda con su portada diseñada.
// Al que no aparece le queda su portada diseñada.
import { existsSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { bajar, isbn10, MALA, preparar } from "./portadas-comun.mjs";

const leer = (f) => JSON.parse(readFileSync(f, "utf8"));
const FICHERO = "data/portadas.json";
const VISTOS = "data/portadas-buscadas.json"; // ya preguntados y sin suerte: no se repiten
const NO_VALEN = new Set(existsSync("data/portadas-rechazadas.json") ? leer("data/portadas-rechazadas.json") : []); // «slug» o «slug:idDeOpenLibrary»

const portadas = leer(FICHERO);
// Fuera las rechazadas (las 52 de la casa, con isbn13, no se tocan)
for (const [slug, p] of Object.entries(portadas))
  if (!p.isbn13 && [slug, `${slug}:${p.openLibraryId}`, `${slug}:${p.isbn}`].some((x) => NO_VALEN.has(x))) {
    rmSync(`public${p.archivo}`, { force: true });
    delete portadas[slug];
  }
const buscados = new Set(existsSync(VISTOS) ? leer(VISTOS) : []);
const tmp = mkdtempSync(join(tmpdir(), "portadas-"));
const llano = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const corto = (s) => llano(s.split(/[:(/[]/)[0]).replace(/^(el|la|los|las|un|una|the|a|an) /, "");
const apellido = (autor) => llano(autor.replace(/\(.*?\)/g, "").split(/,| y | e /)[0]).split(" ").pop();
const frase = (s) => `"${s.split(/[:(]/)[0].replace(/["\\]/g, " ").trim()}"`;
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

async function portadaDe(l, docs, idioma) {
  const nombre = corto(l.titulo);
  const obras = docs.filter((d) => l.autor === "Anónimo" || (d.author_name ?? []).some((a) => llano(a).split(" ").includes(apellido(l.autor))));
  const probadas = new Set();
  const a = await elegir(l, idioma, nombre, obras.flatMap((d) => d.editions?.docs ?? []), probadas);
  if (a) return a;
  // La edición que da el buscador no sirve: se miran todas las de las dos obras principales
  const deEsta = obras.filter((d) => (d.editions?.docs ?? []).some((e) => corto(e.title) === nombre) || corto(d.title) === nombre);
  for (const o of (deEsta.length ? deEsta : obras).slice(0, 2)) {
    await turno();
    const r = await fetch(`https://openlibrary.org${o.key}/editions.json?limit=300`, { signal: AbortSignal.timeout(40000) }).then((x) => (x.ok ? x.json() : null)).catch(() => null);
    const eds = (r?.entries ?? []).map((e) => ({
      title: e.title ?? "",
      publisher: e.publishers,
      language: (e.languages ?? []).map((x) => x.key.split("/").pop()),
      cover_i: e.covers?.find((c) => c > 0),
      isbn: [...(e.isbn_13 ?? []), ...(e.isbn_10 ?? [])],
    }));
    const b = await elegir(l, idioma, nombre, eds, probadas);
    if (b) return b;
  }
}

// Una pregunta por segundo a Open Library: es un servicio gratuito
let cola = Promise.resolve();
const turno = () => {
  const mio = cola;
  cola = cola.then(() => espera(1000));
  return mio;
};

async function elegir(l, idioma, nombre, todas, probadas) {
  const eds = todas.filter((e) => !probadas.has(e.cover_i ?? e.isbn?.[0]) && e.language?.includes(idioma) && corto(e.title) === nombre && !MALA.test(`${e.title} ${e.publisher?.join(" ")}`) && ![e.cover_i, ...(e.isbn ?? [])].some((x) => NO_VALEN.has(`${l.slug}:${x}`)));
  // Primero las que tienen foto, y de ellas la más reciente en el catálogo
  eds.sort((a, b) => (b.cover_i ?? 0) - (a.cover_i ?? 0));
  const bruto = join(tmp, l.slug);
  const listo = `${bruto}.jpg`;
  for (const e of eds.slice(0, 5)) {
    probadas.add(e.cover_i ?? e.isbn?.[0]);
    const isbn = e.isbn?.find((x) => x.length === 13) ?? e.isbn?.[0];
    const datos = { editorial: e.publisher?.[0], isbn, idioma };
    if (e.cover_i > 0 && (await bajar(`https://covers.openlibrary.org/b/id/${e.cover_i}-L.jpg`, bruto))) {
      const anchoPx = preparar(bruto, listo);
      if (anchoPx) return { listo, dato: { fuente: "Open Library", openLibraryId: e.cover_i, ...datos, anchoPx } };
    }
    const diez = isbn10(isbn);
    if (diez && (await bajar(`https://images-na.ssl-images-amazon.com/images/P/${diez}.01.LZZZZZZZ.jpg`, bruto))) {
      const anchoPx = preparar(bruto, listo);
      if (anchoPx) return { listo, dato: { fuente: "Amazon (por ISBN)", ...datos, anchoPx } };
    }
  }
}

function guardar() {
  writeFileSync(FICHERO, JSON.stringify(portadas, null, 2) + "\n");
  writeFileSync(VISTOS, JSON.stringify([...buscados].sort()) + "\n");
}

const faltan = leer("data/catalogo.json").filter((l) => !portadas[l.slug] && !buscados.has(l.slug) && !NO_VALEN.has(l.slug));
let nuevas = 0;
let fallos = 0;
// Grupos de tres libros del mismo idioma
const grupos = [false, true].flatMap((ingles) => {
  const lista = faltan.filter((l) => l.soloEn === ingles || (!l.soloEn && !ingles));
  return Array.from({ length: Math.ceil(lista.length / 3) }, (_, i) => ({ idioma: ingles ? "eng" : "spa", lote: lista.slice(i * 3, i * 3 + 3) }));
});
const total = grupos.length;

async function resolver({ idioma, lote }) {
  const q = `(${lote.map((l) => (l.autor === "Anónimo" ? `(title:${frase(l.titulo)})` : `(title:${frase(l.titulo)} AND author:"${apellido(l.autor)}")`)).join(" OR ")}) AND language:${idioma}`;
  const url = "https://openlibrary.org/search.json?" + new URLSearchParams({ q, limit: "100", sort: "editions", lang: idioma === "spa" ? "es" : "en", fields: "key,title,author_name,editions,editions.title,editions.language,editions.cover_i,editions.isbn,editions.publisher" });
  await turno();
  const res = await fetch(url, { signal: AbortSignal.timeout(40000) }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  if (!res) {
    fallos++;
    return espera(5000);
  }
  await Promise.all(
    lote.map(async (l) => {
      const p = await portadaDe(l, res.docs, idioma).catch(() => null);
      if (!p) return buscados.add(l.slug);
      renameSync(p.listo, `public/portadas/${l.slug}.jpg`);
      portadas[l.slug] = { archivo: `/portadas/${l.slug}.jpg`, ...p.dato };
      nuevas++;
    }),
  );
  guardar();
}

// Varios grupos a la vez, pero todos hacen cola en `turno`: nunca más de una pregunta por segundo
await Promise.all(
  Array.from({ length: 6 }, async () => {
    while (grupos.length && fallos < 12) {
      await resolver(grupos.shift());
      if (grupos.length % 20 === 0) console.log(total - grupos.length, "de", total, "grupos ·", nuevas, "nuevas ·", fallos, "fallos");
    }
  }),
);
rmSync(tmp, { recursive: true });
console.log(`✓ ${nuevas} portadas nuevas; ${Object.keys(portadas).length} en total (${fallos} consultas fallidas)`);

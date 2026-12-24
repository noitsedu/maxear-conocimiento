// Busca en Open Library (catálogo público) las páginas y la primera edición registrada de cada libro.
// Resultado: data/ediciones.json. Solo pregunta por los libros que aún no están.
//   node scripts/datos-libros.mjs
//
// · paginas: mediana de todas las ediciones que conocen (orientativa).
// · desde:   año de la primera edición que conocen de la obra principal. En obras antiguas NO es el año en que se
//            escribieron (la Odisea sale con su primera edición impresa): sirve para distinguir clásicos,
//            no para enseñarlo en la web sin revisarlo.
// Lo que no se encuentra con seguridad se queda fuera: aquí no se inventa nada.

import { existsSync, readFileSync, writeFileSync } from "node:fs";

const SALIDA = "data/ediciones.json";
const leer = (f) => JSON.parse(readFileSync(f, "utf8"));
const casa = leer("data/casa.json");
const libros = [...leer("data/libros.json").map((l) => ({ ...l, en: casa[l.slug].en })), ...leer("data/catalogo.json")];
const hechos = existsSync(SALIDA) ? leer(SALIDA) : {};

const llano = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9ñ ]/g, " ").replace(/\s+/g, " ").trim();
const corto = (s) => llano(s.split(/[:(]/)[0]).replace(/^(el|la|los|las|un|una|the|a|an) /, "");
const apellido = (autor) => llano(autor.replace(/\(.*?\)/g, "").split(/,| y | e /)[0]).split(" ").pop();
const frase = (s) => `"${s.split(/[:(]/)[0].replace(/["\\]/g, " ").trim()}"`;

const pendientes = libros.filter((l) => !(l.slug in hechos));
// Libros del siglo XX o XXI con un año disparatado en Open Library: se descarta
const ANO_MALO = new Set(["lolita", "el-candor-del-padre-brown", "cartas-a-un-joven-poeta", "the-mother-tongue", "the-rise-and-fall-of-the-third-reich", "el-mono-desnudo", "salvaje"]);

const LOTE = 6;
let fallos = 0;
let siguiente = 0;
async function trabajar() {
 while (siguiente < pendientes.length && fallos <= 8) {
  const lote = pendientes.slice(siguiente, (siguiente += LOTE));
  const q = lote
    .map((l) => {
      const t = [l.titulo, l.en].filter(Boolean).map((x) => `title:${frase(x)} OR alternative_title:${frase(x)}`).join(" OR ");
      return l.autor === "Anónimo" ? `(${t})` : `((${t}) AND author:"${apellido(l.autor)}")`;
    })
    .join(" OR ");
  const url = "https://openlibrary.org/search.json?" + new URLSearchParams({ q, limit: "100", sort: "editions", fields: "title,alternative_title,author_name,first_publish_year,number_of_pages_median,edition_count" });
  const res = await fetch(url, { signal: AbortSignal.timeout(30000) }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  if (!res) {
    fallos++; // si falla mucho, se para y se puede volver a lanzar
    await new Promise((r) => setTimeout(r, 4000));
    continue;
  }
  for (const l of lote) {
    const nombres = new Set([l.titulo, l.en].filter(Boolean).map(corto));
    const suyos = res.docs.filter(
      (d) => [d.title, ...(d.alternative_title ?? [])].some((t) => nombres.has(corto(t))) && (l.autor === "Anónimo" || (d.author_name ?? []).some((a) => llano(a).split(" ").includes(apellido(l.autor)))),
    );
    if (!suyos.length) continue;
    const obra = suyos.sort((a, b) => b.edition_count - a.edition_count)[0]; // la más editada es la obra buena
    const dato = {};
    if (obra.number_of_pages_median > 20) dato.paginas = obra.number_of_pages_median;
    // El año solo vale si la obra tiene varias ediciones, y nunca si es redondo (1800, 1900…):
    // en este catálogo esos suelen significar «no se sabe»
    const ano = obra.first_publish_year;
    if (obra.edition_count >= 3 && ano > 1400 && ano % 100 && !ANO_MALO.has(l.slug)) dato.desde = ano;
    if (Object.keys(dato).length) hechos[l.slug] = dato;
  }
  writeFileSync(SALIDA, "{\n" + Object.keys(hechos).sort().map((k) => `  ${JSON.stringify(k)}: ${JSON.stringify(hechos[k])}`).join(",\n") + "\n}\n");
  await new Promise((r) => setTimeout(r, 600)); // sin prisas: es un servicio gratuito
 }
}
await Promise.all([trabajar(), trabajar(), trabajar()]);
console.log(`${Object.keys(hechos).length} de ${libros.length} libros con datos (${fallos} consultas fallidas)`);

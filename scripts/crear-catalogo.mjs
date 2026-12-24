// Convierte data/catalogo/*.txt (fáciles de editar a mano) en data/catalogo.json (lo que usa la web).
//   node scripts/crear-catalogo.mjs
// Cada línea: título|autor|tramo|semanas|segundo tema (o -)|título en inglés|gancho|por qué está aquí
//   título en inglés: «-» si no hay, «=» si el libro solo está en inglés. El nombre del archivo es el tema.
//   gancho: la frase que vende el libro (se ve grande); el «por qué» va debajo.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const DIR = "data/catalogo";
const casa = JSON.parse(readFileSync("data/libros.json", "utf8"));
const usados = new Set(casa.map((l) => l.slug));
const claves = new Set(casa.map((l) => l.titulo.toLowerCase()));
const slug = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const temas = readdirSync(DIR).filter((f) => f.endsWith(".txt")).map((f) => f.slice(0, -4));
const libros = [];

for (const categoria of temas)
  readFileSync(`${DIR}/${categoria}.txt`, "utf8").split("\n").forEach((linea, i) => {
    if (!linea.trim() || linea.startsWith("#")) return;
    const donde = `${categoria}.txt:${i + 1}`;
    const p = linea.split("|").map((x) => x.trim());
    if (p.length !== 8 || p.some((x) => !x)) throw new Error(`${donde}: deben ser 8 campos`);
    const [titulo, autor, tramo, semanas, tema2, ingles, gancho, porque] = p;
    if (!["1", "2", "3", "4"].includes(tramo) || !(Number(semanas) > 0)) throw new Error(`${donde}: tramo o semanas incorrectos`);
    if (tema2 !== "-" && (!temas.includes(tema2) || tema2 === categoria)) throw new Error(`${donde}: tema «${tema2}» incorrecto`);
    if (claves.has(titulo.toLowerCase())) throw new Error(`${donde}: «${titulo}» está repetido`);
    claves.add(titulo.toLowerCase());
    let s = slug(titulo);
    if (usados.has(s)) s = `${s}-${slug(autor).split("-").pop()}`;
    if (usados.has(s)) throw new Error(`${donde}: dirección repetida ${s}`);
    usados.add(s);
    libros.push({ slug: s, titulo, autor, tramo: +tramo, categoria, ...(tema2 !== "-" && { tema2 }), semanas: +semanas, ...(ingles === "=" ? { en: titulo, soloEn: true } : ingles !== "-" && { en: ingles }), gancho, porque });
  });

writeFileSync("data/catalogo.json", "[\n" + libros.map((l) => "  " + JSON.stringify(l)).join(",\n") + "\n]\n");
console.log(`✓ ${libros.length} libros nuevos + ${casa.length} de la casa = ${libros.length + casa.length}`);

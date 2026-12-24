// Rechaza portadas por su número en la hoja de revisión:  node scripts/rechazar-portadas.mjs 6 8 63
// Después, relanza portadas-catalogo.mjs (prueba otra edición), colores-portadas.mjs y hoja-portadas.mjs.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
const hoja = readFileSync("public/revision-catalogo.html", "utf8");
const lista = JSON.parse(hoja.match(/const L=(\[.*?\]),p=/s)[1]);
const portadas = JSON.parse(readFileSync("data/portadas.json", "utf8"));
const F = "data/portadas-rechazadas.json";
const no = new Set(existsSync(F) ? JSON.parse(readFileSync(F, "utf8")) : []);
for (const n of process.argv.slice(2)) {
  const [slug, titulo] = lista[n - 1];
  const id = portadas[slug].openLibraryId ?? portadas[slug].isbn;
  no.add(`${slug}:${id}`);
  console.log(n, titulo);
}
writeFileSync(F, JSON.stringify([...no].sort(), null, 1) + "\n");

import externos from "@/data/catalogo.json";
import { fichaDe } from "@/lib/fichas";
import { libros as casa } from "@/lib/libros";
import { aspectoDe, type AspectoLibro } from "@/lib/portadas";
import type { Ficha } from "@/lib/fichas";
import type { CategoriaId, Libro } from "@/lib/tipos";

// ─── El puente del catálogo ───────────────────────────────────────────────────
// Toda la web pide los libros aquí. Hoy salen de dos archivos: los 52 de la casa (con ficha larga
// y portada real) y data/catalogo.json (cientos más, con resumen y portada diseñada).
// Solo se usa en el servidor: al navegador llegan únicamente los libros que se van a ver.

export type LibroCatalogo = Libro & { resumen: string; deLaCasa: boolean };

/** Un libro listo para la estantería. */
export type Item = { libro: Libro; aspecto: AspectoLibro; ficha: Ficha; motivo?: string };

// Segundo tema de algunos libros de la casa, para que aparezcan también en listas vecinas
const TEMA2: Record<string, CategoriaId> = {
  "el-extranjero": "filosofia",
  siddhartha: "filosofia",
  "la-metamorfosis": "psicologia",
  "1984": "politica-economia",
  "el-proceso": "derecho",
  "matar-a-un-ruisenor": "literatura",
  niebla: "filosofia",
  "crimen-y-castigo": "psicologia",
  "el-arbol-de-la-ciencia": "filosofia",
  "momentos-estelares": "historia",
  napoleon: "historia",
  "prometeo-americano": "ciencia",
  "el-cisne-negro": "finanzas",
  "la-psicologia-del-dinero": "psicologia",
  "el-hombre-en-busca-de-sentido": "filosofia",
  "el-hombre-que-calculaba": "literatura",
  "justicia": "filosofia",
  sapiens: "ciencia",
};

export const catalogo: LibroCatalogo[] = [
  ...casa.map((l) => ({ ...l, tema2: TEMA2[l.slug], resumen: fichaDe(l.slug).subtitulo, deLaCasa: true })),
  ...(externos as Omit<LibroCatalogo, "n" | "deLaCasa">[]).map((l) => ({ ...l, n: 0, deLaCasa: false })),
];

const indice = new Map(catalogo.map((l) => [l.slug, l]));

/** Libros concretos, en el orden pedido y sin repetir. Los que no existen se omiten. */
export const porSlugs = (slugs: string[]) => [...new Set(slugs)].flatMap((s) => indice.get(s) ?? []);

/** Prepara libros para la estantería. Con «numerar», el número del lomo es su posición en la lista. */
export function aItems(libros: LibroCatalogo[], numerar = true): Item[] {
  return libros.map(({ resumen, deLaCasa, ...libro }, i) => ({
    libro: { ...libro, n: numerar ? i + 1 : libro.n },
    aspecto: aspectoDe(libro),
    ficha: deLaCasa ? fichaDe(libro.slug) : { subtitulo: resumen, texto: [] },
  }));
}

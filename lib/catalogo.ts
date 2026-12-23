import { categorias } from "@/data/categorias";
import { fichaDe } from "@/lib/fichas";
import { libros } from "@/lib/libros";
import type { Libro } from "@/lib/tipos";

// ─── El puente del catálogo ───────────────────────────────────────────────────
// La máquina de listas solo habla con este archivo, nunca con libros.json directamente.
// Hoy el catálogo son los 52 libros de la casa. El día que haya miles en una base de datos
// externa, se escribe otro «Catalogo» con estas mismas dos funciones y se cambia la última línea.

export type LibroCatalogo = Libro & {
  tema: string; // nombre visible de la categoría
  resumen: string; // una línea: de qué va
};

export type Catalogo = {
  /** Libros candidatos para una petición. Con un catálogo enorme, aquí se haría la búsqueda previa. */
  candidatos(peticion: string): Promise<LibroCatalogo[]>;
  /** Libros concretos, en el orden pedido. Los que no existen se omiten. */
  porSlugs(slugs: string[]): Promise<LibroCatalogo[]>;
};

const deLaCasa: LibroCatalogo[] = libros.map((l) => ({
  ...l,
  tema: categorias[l.categoria].nombre,
  resumen: fichaDe(l.slug).subtitulo,
}));

const catalogoLocal: Catalogo = {
  // Con 52 libros caben todos: se le enseñan enteros a la IA y elige ella
  // (menos los que aún no tienen ficha escrita: no se recomienda lo que no se puede explicar)
  candidatos: async () => deLaCasa.filter((l) => l.resumen),
  porSlugs: async (slugs) => slugs.flatMap((s) => deLaCasa.find((l) => l.slug === s) ?? []),
};

export const catalogo: Catalogo = catalogoLocal;

import datos from "@/data/libros.json";
import { categorias } from "@/data/categorias";
import type { Libro } from "@/lib/tipos";

// Carga los libros del JSON y comprueba que están bien escritos.
// Si algo falla (categoría mal escrita, número repetido…), la web avisa al arrancar
// en lugar de mostrar un libro roto.
function cargarLibros(): Libro[] {
  const libros = datos as Libro[];
  const slugs = new Set<string>();

  for (const libro of libros) {
    if (!categorias[libro.categoria]) {
      throw new Error(`Libro ${libro.n}: la categoría «${libro.categoria}» no existe en data/categorias.ts`);
    }
    if (![1, 2, 3, 4].includes(libro.tramo)) {
      throw new Error(`Libro ${libro.n}: el tramo debe ser 1, 2, 3 o 4`);
    }
    if (slugs.has(libro.slug)) {
      throw new Error(`Libro ${libro.n}: el slug «${libro.slug}» está repetido`);
    }
    slugs.add(libro.slug);
  }

  return [...libros].sort((a, b) => a.n - b.n);
}

export const libros: Libro[] = cargarLibros();

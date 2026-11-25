import colores from "@/data/colores-portadas.json";
import { categorias } from "@/data/categorias";
import type { Libro } from "@/lib/tipos";

// Aspecto visual de cada libro físico, sacado de su portada
// (lo genera scripts/colores-portadas.mjs).
export type AspectoLibro = {
  portada: string | null; // ruta de la imagen (null = aún sin portada: se dibuja una tipográfica)
  fondo: string; // color del lomo
  texto: string; // color del texto del lomo
  acento: string; // color del bloque del número
  textoAcento: string; // color del número
  aspecto: number; // ancho / alto de la portada
};

const tabla = colores as Record<string, Omit<AspectoLibro, "portada"> & { version: string }>;

export function aspectoDe(libro: Libro): AspectoLibro {
  const c = tabla[libro.slug];
  if (!c) {
    // Sin portada todavía: colores de su categoría y portada tipográfica provisional.
    // Para poner la real: public/portadas/<slug>.jpg y ejecutar node scripts/colores-portadas.mjs
    const cat = categorias[libro.categoria];
    return { portada: null, fondo: cat.color, texto: cat.texto, acento: cat.acento, textoAcento: cat.color, aspecto: 0.66 };
  }
  const { version, ...resto } = c;
  // «?v=» con la huella del archivo: si la imagen cambia, cambia la dirección y no se usa la copia antigua
  return { portada: `/portadas/${libro.slug}.jpg?v=${version}`, ...resto };
}

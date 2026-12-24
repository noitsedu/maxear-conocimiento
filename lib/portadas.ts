import colores from "@/data/colores-portadas.json";
import ediciones from "@/data/ediciones.json";
import { disenoDe } from "@/lib/disenos";
import type { Libro } from "@/lib/tipos";

// Aspecto visual de cada libro físico.
// · Con portada real: los colores salen de la imagen (scripts/colores-portadas.mjs).
// · Sin ella: portada diseñada, con la paleta de su tema (lib/disenos.ts).
export type AspectoLibro = {
  portada: string | null; // ruta de la imagen (null = portada diseñada)
  diseno?: ReturnType<typeof disenoDe>;
  fondo: string; // color del lomo
  texto: string; // color del texto del lomo
  acento: string; // color del bloque del número
  textoAcento: string; // color del número
  aspecto: number; // ancho / alto de la portada
};

const tabla = colores as Record<string, Omit<AspectoLibro, "portada" | "diseno"> & { version: string; ingles?: boolean }>;

export function aspectoDe(libro: Pick<Libro, "slug" | "categoria" | "enIngles">): AspectoLibro {
  // La portada real tiene que ser del idioma en que se enseña el libro; si no, va la diseñada
  const c = tabla[libro.slug];
  if (!c || Boolean(c.ingles) !== Boolean(libro.enIngles)) {
    const diseno = disenoDe(libro.slug, libro.categoria, (ediciones as Record<string, { desde?: number }>)[libro.slug]?.desde);
    const [fondo, tinta] = diseno.paleta;
    // Bloque del número con los colores invertidos: siempre se lee
    return { portada: null, diseno, fondo, texto: tinta, acento: tinta, textoAcento: fondo, aspecto: 0.66 };
  }
  const { version, ingles: _, ...resto } = c;
  // «?v=» con la huella del archivo: si la imagen cambia, cambia la dirección y no se usa la copia antigua
  return { portada: `/portadas/${libro.slug}.jpg?v=${version}`, ...resto };
}

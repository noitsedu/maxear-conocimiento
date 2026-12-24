// Medidas del lomo: grosor y tamaño de los textos. Las usan la estantería, el lomo
// y la prueba de legibilidad (scripts/comprobar-portadas.mts).

/** Grosor del lomo respecto al alto: crece con las semanas de lectura (1 → 0,13; 4 → 0,17; 16 → 0,24). */
export const grosorDe = (semanas: number) => 0.095 + 0.036 * Math.sqrt(Math.min(semanas, 16));

/**
 * Elige el tamaño de letra para que un texto vertical quepa en el lomo.
 * Primero intenta una sola línea; si quedaría demasiado pequeño, lo parte en dos.
 */
function ajustar(texto: string, largo: number, grosor: number, max: number, legible: number, porLetra = 0.56) {
  // porLetra: ancho medio de una letra respecto a su tamaño (más en mayúsculas espaciadas)
  const una = Math.min(max, grosor * 0.46, largo / (texto.length * porLetra));
  if (una >= legible) return { tam: una, lineas: 1 };
  // En dos líneas, además, la palabra más larga tiene que caber entera (p. ej. «Schopenhauer»)
  const palabraMasLarga = Math.max(...texto.split(/\s+|(?<=-)/).map((p) => p.length));
  // Con tres o cuatro palabras el corte nunca sale parejo: se deja algo de margen
  const reparto = [3, 4].includes(texto.split(/\s+/).length) ? 1.14 : 1;
  const dos = Math.min(max, grosor * 0.34, (largo * 2) / (texto.length * porLetra * reparto), largo / (palabraMasLarga * porLetra * 1.1));
  return dos > una ? { tam: dos, lineas: 2 } : { tam: una, lineas: 1 }; // si ninguna llega, la que quede más grande
}

/**
 * Autor tal y como cabe en un lomo real (el nombre completo se ve debajo del libro activo):
 *  · sin notas entre paréntesis: «Geronimo Stilton (adapt. de …)» → «Geronimo Stilton»
 *  · con dos autores, solo apellidos: «Daron Acemoglu y James A. Robinson» → «Acemoglu y Robinson»
 */
export function autorDeLomo(autor: string): string {
  const limpio = autor.replace(/\s*\(.*?\)\s*/g, " ").trim();
  // Tres autores o más: «Dmitri Fomin, Sergey Genkin e Ilia Itenberg» → «Fomin y otros»
  if (limpio.includes(", ")) return `${limpio.split(", ")[0].split(" ").pop()} y otros`;
  if (!limpio.includes(" y ")) return limpio;
  return limpio
    .split(" y ")
    .map((nombre) => nombre.trim().split(/\s+/).pop())
    .join(" y ");
}

/** Sin subtítulo, como en la portada: «1491: …» → «1491». Si lo primero es el autor (Geronimo Stilton), el resto. */
function tituloDeLomo(titulo: string, autor: string): string {
  const [primero, ...resto] = titulo.split(": ");
  return resto.length && primero === autor ? resto.join(": ") : primero;
}

/** «Gabriel García Márquez» → «G. García Márquez» */
const conInicial = (nombre: string) => (/^\p{Lu}\p{L}+ \S/u.test(nombre) ? nombre.replace(/^(\p{Lu})\p{L}+/u, "$1.") : nombre);

// Tamaños (px) a partir de los que título y autor se leen bien
export const TITULO_LEGIBLE = 10.5;
export const AUTOR_LEGIBLE = 9;

/**
 * Reparte el lomo entre título y autor. Empieza por el nombre completo y poco sitio para el autor;
 * si algo quedaría ilegible, prueba a darle más sitio o a abreviar el nombre de pila.
 */
export function repartir(completo: string, nombre: string, alto: number, grosor: number, bloque: number) {
  const titulo = tituloDeLomo(completo, nombre);
  const opciones = [...new Set([nombre, conInicial(nombre)])].flatMap((autor) =>
    [0.25, 0.3, 0.35].map((parte) => {
      const zonaAutor = alto * parte;
      const t = ajustar(titulo, alto - bloque - zonaAutor - alto * 0.1, grosor, alto * 0.05, Math.max(alto * 0.03, TITULO_LEGIBLE));
      const a = ajustar(autor, zonaAutor * 0.88, grosor, Math.max(alto * 0.033, AUTOR_LEGIBLE), Math.max(alto * 0.027, AUTOR_LEGIBLE), 0.72);
      return { t, a, autor, zonaAutor, nota: Math.min(1, t.tam / TITULO_LEGIBLE, a.tam / AUTOR_LEGIBLE) };
    }),
  );
  return { titulo, ...opciones.reduce((mejor, o) => (o.nota > mejor.nota + 0.001 ? o : mejor)) };
}

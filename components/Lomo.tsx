import type { CSSProperties } from "react";
import type { AspectoLibro } from "@/lib/portadas";
import type { Libro } from "@/lib/tipos";

// Cara del lomo de un libro: bloque de color con el número arriba,
// título en vertical en el centro y autor abajo en versalitas.
// Los colores salen de la portada de cada libro.

/**
 * Elige el tamaño de letra para que un texto vertical quepa en el lomo.
 * Primero intenta una sola línea; si quedaría demasiado pequeño, lo parte en dos.
 */
function ajustar(texto: string, largo: number, grosor: number, max: number, min: number, porLetra = 0.56) {
  // porLetra: ancho medio de una letra respecto a su tamaño (más en mayúsculas espaciadas)
  const una = Math.min(max, grosor * 0.46, largo / (texto.length * porLetra));
  if (una >= min) return { tam: una, lineas: 1 };
  // En dos líneas, además, la palabra más larga tiene que caber entera (p. ej. «Schopenhauer»)
  const palabraMasLarga = Math.max(...texto.split(/\s+/).map((p) => p.length));
  const dos = Math.min(max, grosor * 0.3, (largo * 2) / (texto.length * porLetra), largo / (palabraMasLarga * porLetra * 1.1));
  return { tam: dos, lineas: 2 };
}

/**
 * Autor tal y como cabe en un lomo real (el nombre completo se ve debajo del libro activo):
 *  · sin notas entre paréntesis: «Geronimo Stilton (adapt. de …)» → «Geronimo Stilton»
 *  · con dos autores, solo apellidos: «Daron Acemoglu y James A. Robinson» → «Acemoglu y Robinson»
 */
export function autorDeLomo(autor: string): string {
  const limpio = autor.replace(/\s*\(.*?\)\s*/g, " ").trim();
  if (!limpio.includes(" y ")) return limpio;
  return limpio
    .split(" y ")
    .map((nombre) => nombre.trim().split(/\s+/).pop())
    .join(" y ");
}

type Props = {
  libro: Libro;
  aspecto: AspectoLibro;
  alto: number; // alto del libro en px
  grosor: number; // ancho del lomo en px
};

export default function Lomo({ libro, aspecto, alto, grosor }: Props) {
  const bloque = Math.round(alto * 0.11);
  const zonaAutor = alto * 0.2;
  const zonaTitulo = alto - bloque - zonaAutor - alto * 0.1;

  const titulo = ajustar(libro.titulo, zonaTitulo, grosor, alto * 0.05, alto * 0.03);
  const nombreAutor = autorDeLomo(libro.autor);
  const autor = ajustar(nombreAutor, zonaAutor * 0.88, grosor, alto * 0.024, alto * 0.019, 0.74);

  const estilo: CSSProperties = {
    width: grosor,
    height: alto,
    color: aspecto.texto,
    // Volumen de lomo redondeado: bordes en sombra, un brillo estrecho y caída suave
    background: `linear-gradient(90deg, rgb(0 0 0 / .32), rgb(0 0 0 / .06) 7%, rgb(255 255 255 / .16) 20%, rgb(255 255 255 / .04) 34%, transparent 55%, rgb(0 0 0 / .1) 82%, rgb(0 0 0 / .3)), ${aspecto.fondo}`,
    // Hendiduras de las tapas duras a cada lado y un leve borde arriba y abajo (cabezadas)
    boxShadow: `inset 2px 0 0 rgb(0 0 0 / .18), inset -2px 0 0 rgb(0 0 0 / .18), inset 0 2px 0 rgb(255 255 255 / .14), inset 0 -2px 0 rgb(0 0 0 / .22)`,
  };
  // Filete fino del color del texto, como los de las encuadernaciones
  const filete: CSSProperties = { background: aspecto.texto, opacity: 0.35 };

  const vertical: CSSProperties = { writingMode: "vertical-rl" };

  return (
    <div className="flex flex-col items-center overflow-hidden rounded-l-[2px]" style={estilo}>
      {/* Bloque superior con el número de semana */}
      <div
        className="flex w-full shrink-0 items-center justify-center font-mono font-medium tracking-[0.04em] tabular-nums shadow-[inset_0_-1px_0_rgb(0_0_0/.18)]"
        style={{ height: bloque, background: aspecto.acento, color: aspecto.textoAcento, fontSize: Math.max(10, alto * 0.03) }}
      >
        {String(libro.n).padStart(2, "0")}
      </div>
      <span aria-hidden className="mt-[5%] h-px w-[62%] shrink-0" style={filete} />

      {/* Título en vertical */}
      <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden px-[2px] py-[6%]">
        <span
          className="block max-h-full overflow-hidden leading-[1.08] font-semibold tracking-[-0.01em]"
          style={{ ...vertical, fontSize: titulo.tam, whiteSpace: titulo.lineas === 1 ? "nowrap" : "normal", textWrap: "balance" }}
        >
          {libro.titulo}
        </span>
      </div>

      <span aria-hidden className="mb-[5%] h-px w-[62%] shrink-0" style={filete} />

      {/* Autor abajo, en versalitas */}
      <div className="flex shrink-0 items-start justify-center overflow-hidden pb-[8%]" style={{ height: zonaAutor }}>
        <span
          className="block max-h-full overflow-hidden leading-[1.15] tracking-[0.08em] uppercase opacity-80"
          style={{ ...vertical, fontSize: autor.tam, whiteSpace: autor.lineas === 1 ? "nowrap" : "normal", textWrap: "balance" }}
        >
          {nombreAutor}
        </span>
      </div>
    </div>
  );
}

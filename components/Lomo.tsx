import type { CSSProperties } from "react";
import { autorDeLomo, repartir } from "@/lib/lomo";
import type { AspectoLibro } from "@/lib/portadas";
import type { Libro } from "@/lib/tipos";

// Cara del lomo de un libro: bloque de color con el número arriba,
// título en vertical en el centro y autor abajo en versalitas.
// Los colores salen de la portada de cada libro.

type Props = {
  libro: Libro;
  aspecto: AspectoLibro;
  alto: number; // alto del libro en px
  grosor: number; // ancho del lomo en px
};

export default function Lomo({ libro, aspecto, alto, grosor }: Props) {
  const bloque = Math.round(alto * 0.11);
  const { titulo: textoTitulo, t: titulo, a: autor, autor: nombreAutor, zonaAutor } = repartir(libro.titulo, autorDeLomo(libro.autor), alto, grosor, bloque);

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
          style={{ ...vertical, fontSize: titulo.tam, textWrap: titulo.lineas === 1 ? "nowrap" : "balance" }}
        >
          {textoTitulo}
        </span>
      </div>

      <span aria-hidden className="mb-[5%] h-px w-[62%] shrink-0" style={filete} />

      {/* Autor abajo, en versalitas */}
      <div className="flex shrink-0 items-start justify-center overflow-hidden pb-[8%]" style={{ height: zonaAutor }}>
        <span
          className="block max-h-full overflow-hidden leading-[1.15] font-medium tracking-[0.03em] uppercase"
          style={{ ...vertical, fontSize: autor.tam, textWrap: autor.lineas === 1 ? "nowrap" : "balance" }}
        >
          {nombreAutor}
        </span>
      </div>
    </div>
  );
}

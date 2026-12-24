import Dibujo from "@/components/DibujoPortada";
import { composicionDe } from "@/lib/disenos";
import type { AspectoLibro } from "@/lib/portadas";
import type { Libro } from "@/lib/tipos";

// Portada diseñada en código para los libros sin portada real (ver lib/disenos.ts).
// El dibujo depende del género; ocupa una mitad y el texto la otra, para que siempre se lea bien.
// Las medidas del texto van en «cqw» (porcentaje del ancho de la portada): se ve igual a cualquier tamaño.

export default function PortadaDisenada({ libro, aspecto }: { libro: Libro; aspecto: AspectoLibro }) {
  const { fondo, tinta, c1, c2, plantilla, semilla, titulo, arriba, tam } = composicionDe(libro, aspecto);

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: fondo, color: tinta, containerType: "inline-size" }}>
      <svg aria-hidden viewBox="0 0 100 152" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
        <Dibujo plantilla={plantilla} semilla={semilla} fondo={fondo} tinta={tinta} c1={c1} c2={c2} letra={titulo.replace(/^[¿¡«]/, "")[0]} />
      </svg>
      <div className={`absolute inset-x-0 flex flex-col px-[8cqw] text-left ${arriba ? "top-[8cqw]" : "bottom-[8cqw]"}`}>
        <span className="font-serif leading-[1.04] font-bold tracking-[-0.015em] text-balance" style={{ fontSize: `${tam}cqw` }}>
          {titulo}
        </span>
        <span className="mt-[3.2cqw] font-sans leading-[1.2] font-semibold" style={{ fontSize: "5cqw" }}>
          {libro.autor}
        </span>
      </div>
    </div>
  );
}

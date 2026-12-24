"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { tramos } from "@/data/tramos";
import type { TramoId } from "@/lib/tipos";

// Barra de píldoras con los 4 tramos, encima de la estantería.
// · La píldora negra marca el tramo del libro que estás viendo y se desliza al cambiar.
// · Al pulsar un tramo, la estantería va al primer libro de ese tramo.

type Props = {
  actual: TramoId;
  alElegir: (tramo: TramoId) => void;
  presentes: TramoId[]; // tramos que hay en la lista (en una corta pueden faltar)
  duracion: number; // ms del deslizamiento (el mismo ritmo que la estantería)
};

export default function BarraTramos({ actual, alElegir, presentes, duracion }: Props) {
  const botones = useRef<Record<number, HTMLButtonElement | null>>({});
  const [pildora, setPildora] = useState<{ left: number; width: number } | null>(null);

  // Coloca la píldora negra debajo del tramo actual (y la recoloca si cambia el tamaño)
  useLayoutEffect(() => {
    const colocar = () => {
      const b = botones.current[actual];
      if (b) setPildora({ left: b.offsetLeft, width: b.offsetWidth });
    };
    colocar();
    document.fonts?.ready.then(colocar); // al cargar la tipografía cambian los anchos
    window.addEventListener("resize", colocar);
    return () => window.removeEventListener("resize", colocar);
  }, [actual]);

  return (
    // Si no cabe (móvil), la barra se desliza de lado en vez de cortarse
    <nav aria-label="Tramos del itinerario" className="flex w-full overflow-x-auto px-4 [scrollbar-width:none]">
      {/* Pista de cristal translúcido (estilo control segmentado de Apple) */}
      <div className="relative mx-auto flex shrink-0 rounded-full border border-linea bg-pista p-[3px] shadow-[0_8px_30px_-12px_rgb(0_0_0/.25)] backdrop-blur-2xl backdrop-saturate-150">
        {/* Píldora negra que se desliza */}
        {pildora && (
          <span
            aria-hidden
            className="absolute top-[3px] bottom-[3px] rounded-full bg-mando shadow-[0_3px_8px_rgb(0_0_0/.12),0_0_0_0.5px_rgb(0_0_0/.04)] transition-[left,width] ease-libro motion-reduce:transition-none"
            style={{ left: pildora.left, width: pildora.width, transitionDuration: `${duracion}ms` }}
          />
        )}
        {presentes.map((id) => {
          const esActual = id === actual;
          return (
            <button
              key={id}
              ref={(el) => {
                botones.current[id] = el;
              }}
              type="button"
              onClick={() => alElegir(id)}
              aria-current={esActual || undefined}
              title={tramos[id].descripcion}
              className={`relative z-10 min-h-11 rounded-full px-2.5 text-[13px] sm:px-3.5 font-semibold tracking-[-0.01em] whitespace-nowrap transition-colors duration-500 md:px-5 md:text-[15px] ${
                esActual ? "text-tinta" : "text-tinta-2 hover:text-tinta"
              }`}
            >
              {tramos[id].nombre}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

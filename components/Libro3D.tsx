import Image from "next/image";
import PortadaProvisional from "@/components/PortadaProvisional";
import Lomo from "@/components/Lomo";
import type { AspectoLibro } from "@/lib/portadas";
import type { Libro } from "@/lib/tipos";

// Un libro en 3D hecho solo con CSS: una «caja» centrada en su propio eje,
// de ancho = grosor del lomo, alto = alto del libro y fondo = ancho de la portada.
//
//   · Lomo          → cara delantera (la que se ve en la estantería).
//   · Portada       → cara derecha. Al girar la caja -90°, pasa a mirar de frente.
//   · Contraportada → cara izquierda.
//   · Canto         → cara de arriba, con las hojas.
//
// Este componente solo dibuja las caras. La posición y el giro de cada libro
// los calcula la estantería en cada fotograma (ver Estanteria3D.tsx).

type Props = {
  libro: Libro;
  aspecto: AspectoLibro;
  alto: number;
  grosor: number; // grosor del lomo
  ancho: number; // ancho de la portada (= fondo de la caja)
};

export default function Libro3D({ libro, aspecto, alto, grosor, ancho }: Props) {
  const cara = "absolute [backface-visibility:hidden]";
  return (
    <>
      {/* Lomo: se oscurece a medida que el libro gira (--sombra-lomo, 0 → 0,55) */}
      <div className={cara} style={{ left: -grosor / 2, top: -alto / 2, width: grosor, height: alto, transform: `translateZ(${ancho / 2}px)` }}>
        <Lomo libro={libro} aspecto={aspecto} alto={alto} grosor={grosor} />
        <div className="pointer-events-none absolute inset-0 bg-black" style={{ opacity: "var(--sombra-lomo, 0)" }} />
      </div>

      {/* Portada: algo oscura de lado y luminosa de frente (--sombra-portada, 0,5 → 0) */}
      <div
        className={`${cara} overflow-hidden rounded-r-[3px] bg-neutral-200`}
        style={{ left: -ancho / 2, top: -alto / 2, width: ancho, height: alto, transform: `rotateY(90deg) translateZ(${grosor / 2}px)` }}
      >
        {aspecto.portada ? (
          <Image src={aspecto.portada} alt={`Portada de «${libro.titulo}»`} fill sizes={`${Math.round(ancho * 2)}px`} className="object-cover" loading="eager" draggable={false} />
        ) : (
          <PortadaProvisional libro={libro} aspecto={aspecto} />
        )}
        {/* Pliegue junto al lomo y brillo suave, como papel impreso */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgb(0_0_0/.3),rgb(255_255_255/.16)_1.5%,rgb(0_0_0/.06)_3.5%,transparent_9%,transparent_88%,rgb(0_0_0/.06))]" />
        <div className="pointer-events-none absolute inset-0 bg-black" style={{ opacity: "var(--sombra-portada, .5)" }} />
      </div>

      {/* Contraportada */}
      <div
        className={cara}
        style={{
          left: -ancho / 2,
          top: -alto / 2,
          width: ancho,
          height: alto,
          transform: `rotateY(-90deg) translateZ(${grosor / 2}px)`,
          background: `linear-gradient(90deg, rgb(0 0 0 / .3), rgb(0 0 0 / .12)), ${aspecto.fondo}`,
        }}
      />

      {/* Canto superior: las hojas */}
      <div
        className={cara}
        style={{
          left: -grosor / 2,
          top: -ancho / 2,
          width: grosor,
          height: ancho,
          transform: `rotateX(90deg) translateZ(${alto / 2}px)`,
          background: "repeating-linear-gradient(90deg, #f3efe6 0 2px, #e4ddcd 2px 3px)",
        }}
      />
    </>
  );
}

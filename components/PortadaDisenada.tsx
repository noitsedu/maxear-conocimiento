import type { AspectoLibro } from "@/lib/portadas";
import type { Libro } from "@/lib/tipos";

// Portada diseñada en código para los libros sin portada real (ver lib/disenos.ts).
// Ocho composiciones; el dibujo ocupa una mitad y el texto la otra, para que siempre se lea bien.
// Las medidas del texto van en «cqw» (porcentaje del ancho de la portada): se ve igual a cualquier tamaño.

/** Números al azar pero siempre los mismos para el mismo libro. */
function azar(semilla: number) {
  let s = semilla || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}

// Plantillas que dibujan abajo y, por tanto, llevan el título arriba
const TITULO_ARRIBA = new Set([1, 3, 5, 7]);

export default function PortadaDisenada({ libro, aspecto }: { libro: Libro; aspecto: AspectoLibro }) {
  const { paleta, plantilla: base, semilla } = aspecto.diseno!;
  const [fondo, tinta, c1, c2] = paleta;
  const titulo = libro.titulo.split(": ")[0];
  // Los textos largos necesitan más sitio: van siempre arriba, donde caben sin pisar el dibujo
  const plantilla = titulo.length + libro.autor.length > 40 ? base | 1 : base;
  const arriba = TITULO_ARRIBA.has(plantilla);
  const masLarga = Math.max(...titulo.split(/\s+/).map((p) => p.length));
  // Letra grande para títulos cortos; ninguna palabra puede salirse
  const tam = Math.min(titulo.length < 12 ? 16 : titulo.length < 24 ? 13 : titulo.length < 42 ? 10.5 : 8.6, 124 / masLarga);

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

type DibujoProps = { plantilla: number; semilla: number; fondo: string; tinta: string; c1: string; c2: string; letra: string };

function Dibujo({ plantilla, semilla, fondo, tinta, c1, c2, letra }: DibujoProps) {
  const r = azar(semilla); // se crea aquí para que cada dibujo empiece siempre desde el mismo número
  switch (plantilla) {
    case 0: // Sol cortado por franjas
      return (
        <>
          <circle cx="50" cy="46" r="33" fill={c1} />
          {[52, 59, 66, 73].map((y, i) => (
            <rect key={y} x="0" y={y} width="100" height={1.6 + i * 1.3} fill={fondo} />
          ))}
          <circle cx={20 + r() * 60} cy={12 + r() * 8} r="3" fill={c2} />
        </>
      );
    case 1: // Arcos concéntricos desde abajo
      return [52, 43, 34, 25, 16, 7].map((radio, i) => <circle key={radio} cx="50" cy="152" r={radio * 1.25} fill={[c1, fondo, c2, fondo, c1, tinta][i]} />);
    case 2: // Mosaico de cuartos de círculo
      return Array.from({ length: 12 }, (_, i) => {
        const x = (i % 4) * 25;
        const y = Math.floor(i / 4) * 25;
        const giro = Math.floor(r() * 4) * 90;
        const color = [c1, c2, tinta][Math.floor(r() * 3)];
        return <path key={i} d={`M${x} ${y}h25a25 25 0 0 1-25 25z`} fill={color} transform={`rotate(${giro} ${x + 12.5} ${y + 12.5})`} />;
      });
    case 3: // Columnas de distinta altura
      return Array.from({ length: 10 }, (_, i) => {
        const h = 18 + r() * 52;
        return <rect key={i} x={i * 10 + 1} y={152 - h} width="8" height={h} fill={i % 3 === 1 ? c2 : c1} />;
      });
    case 4: // Inicial gigante
      return (
        <>
          <rect width="100" height="92" fill={c1} />
          <text x="50" y="84" textAnchor="middle" fontSize="112" fontWeight="700" fill={fondo} style={{ fontFamily: "var(--font-serif)" }}>
            {letra}
          </text>
          <rect y="92" width="100" height="2.5" fill={c2} />
        </>
      );
    case 5: // Ondas
      return Array.from({ length: 7 }, (_, i) => {
        const y = 88 + i * 11;
        const a = 5 + r() * 5;
        return <path key={i} d={`M-5 ${y}q13.75 ${-a * 2} 27.5 0t27.5 0t27.5 0t27.5 0V160H-5z`} fill={[c1, fondo, c2, fondo, c1, c2, fondo][i]} />;
      });
    case 6: // Planos en ángulo
      return (
        <>
          <path d={`M0 0H100V${28 + r() * 14}L0 ${72 + r() * 14}z`} fill={c1} />
          <path d={`M${34 + r() * 14} 0H100V${58 + r() * 10}z`} fill={c2} />
          <circle cx={24 + r() * 14} cy="26" r="10" fill={tinta} />
        </>
      );
    default: // Trama de puntos que crecen
      return Array.from({ length: 56 }, (_, i) => {
        const fila = Math.floor(i / 7);
        return <circle key={i} cx={9 + (i % 7) * 13.7} cy={76 + fila * 10.4} r={1 + fila * 0.72} fill={(i + fila) % 5 === 0 ? c2 : c1} />;
      });
  }
}

// Los dibujos de las portadas diseñadas (lienzo de 100×152). Pares: arriba, con el título abajo; impares: al revés.
// Qué género usa cada uno se decide en lib/disenos.ts. Los usan la web y la imagen para compartir.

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

type DibujoProps = { plantilla: number; semilla: number; fondo: string; tinta: string; c1: string; c2: string; letra: string };

export default function Dibujo({ plantilla, semilla, fondo, tinta, c1, c2, letra }: DibujoProps) {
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
    case 8: // Luna y noche
      return (
        <>
          {Array.from({ length: 16 }, (_, i) => (
            <circle key={i} cx={6 + r() * 88} cy={6 + r() * 78} r={0.6 + r() * 0.9} fill={tinta} />
          ))}
          <circle cx="54" cy="46" r="27" fill={c1} />
          <circle cx={64 + r() * 6} cy={36 + r() * 6} r="23" fill={fondo} />
          <circle cx={74 + r() * 10} cy={24 + r() * 26} r="2.6" fill={c2} />
        </>
      );
    case 9: { // Montañas en capas
      const cima = (y: number, alto: number) => {
        const p = Array.from({ length: 6 }, (_, i) => `L${i * 20 + (i % 2 ? r() * 8 - 4 : 0)} ${y - (i % 2 ? alto * (0.6 + r() * 0.4) : r() * alto * 0.2)}`);
        return `M-5 160${p.join("")}L105 ${y}V160z`;
      };
      return (
        <>
          <circle cx={22 + r() * 56} cy="84" r="9" fill={c1} />
          <path d={cima(118, 26)} fill={c2} />
          <path d={cima(134, 24)} fill={c1} />
          <path d={cima(148, 16)} fill={tinta} />
        </>
      );
    }
    case 10: { // Órbitas
      const giro = Math.floor(r() * 180);
      return (
        <>
          {[0, 60, 120].map((g, i) => (
            <ellipse key={g} cx="50" cy="46" rx="38" ry="14" fill="none" stroke={i === 1 ? c2 : c1} strokeWidth="2.4" transform={`rotate(${g + giro} 50 46)`} />
          ))}
          <circle cx="50" cy="46" r="8" fill={tinta} />
          <circle cx={50 + 38 * Math.cos((giro * Math.PI) / 180)} cy={46 + 38 * Math.sin((giro * Math.PI) / 180)} r="4" fill={c2} />
        </>
      );
    }
    case 11: { // Bocadillos de conversación
      const x = r() * 8;
      return (
        <>
          <path d={`M${8 + x} 80h44a7 7 0 0 1 7 7v14a7 7 0 0 1-7 7h-30l-9 9v-9h-5a7 7 0 0 1-7-7v-14a7 7 0 0 1 7-7z`} fill={c1} />
          <path d={`M${44 - x} 112h44a7 7 0 0 1 7 7v14a7 7 0 0 1-7 7h-4v9l-9-9h-31a7 7 0 0 1-7-7v-14a7 7 0 0 1 7-7z`} fill={c2} />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={20 + x + i * 10} cy="94" r="2.6" fill={fondo} />
          ))}
        </>
      );
    }
    case 12: { // Viñetas
      const a = 38 + r() * 24;
      const b = 34 + r() * 30;
      return (
        <>
          <rect x="6" y="6" width={a - 6} height="38" fill={c1} />
          <rect x={a + 4} y="6" width={90 - a} height="38" fill={c2} />
          <rect x="6" y="48" width={b - 6} height="38" fill={tinta} />
          <rect x={b + 4} y="48" width={90 - b} height="38" fill={c1} />
          <circle cx={(6 + a) / 2} cy="25" r="10" fill={fondo} />
          <path d={`M${b + 4} 86L${(b + 94) / 2} 58L94 86z`} fill={c2} />
        </>
      );
    }
    case 13: { // Columnas de un templo
      const n = 4 + Math.floor(r() * 2);
      const paso = 80 / n;
      return (
        <>
          <path d="M6 98L50 78L94 98z" fill={c1} />
          <rect x="8" y="100" width="84" height="4" fill={c2} />
          {Array.from({ length: n }, (_, i) => (
            <rect key={i} x={10 + paso * (i + 0.2)} y="106" width={paso * 0.6} height="34" fill={c1} />
          ))}
          <rect x="6" y="142" width="88" height="10" fill={c2} />
        </>
      );
    }
    case 14: { // Rama con hojas
      const lado = r() < 0.5 ? 1 : -1;
      return (
        <g transform={`rotate(${lado * (8 + r() * 14)} 50 90)`}>
          <path d="M50 88V8" stroke={c2} strokeWidth="2" fill="none" />
          {Array.from({ length: 8 }, (_, i) => {
            const y = 82 - Math.floor(i / 2) * 18 - (i % 2) * 7;
            const s = i % 2 ? 1 : -1;
            const l = 27 - Math.floor(i / 2) * 4;
            return <path key={i} d={`M50 ${y}q${s * l * 0.3} ${-l * 0.75} ${s * l} ${-l * 0.6}q${-s * l * 0.25} ${l * 0.75} ${-s * l} ${l * 0.6}z`} fill={i % 3 === 2 ? c2 : c1} />;
          })}
        </g>
      );
    }
    case 15: { // Luz por la persiana
      const x = 18 + r() * 24;
      return Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${x - i * 2.5} ${80 + i * 8}h${52 + i * 1.5}l-3 4.600h-${52 + i * 1.5}z`} fill={i === 4 ? c2 : c1} />);
    }
    default: // Trama de puntos que crecen
      return Array.from({ length: 56 }, (_, i) => {
        const fila = Math.floor(i / 7);
        return <circle key={i} cx={9 + (i % 7) * 13.7} cy={76 + fila * 10.4} r={1 + fila * 0.72} fill={(i + fila) % 5 === 0 ? c2 : c1} />;
      });
  }
}

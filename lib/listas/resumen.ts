import { APORTES } from "@/data/aportes";
import { categorias } from "@/data/categorias";
import { tramos } from "@/data/tramos";
import type { Item, LibroCatalogo } from "@/lib/catalogo";
import { matizDe } from "@/lib/listas/elegir";
import { TEMAS, type Respuestas } from "@/lib/listas/respuestas";
import type { CategoriaId, TramoId } from "@/lib/tipos";

// ─── El Resumen Editorial ─────────────────────────────────────────────────────
// Explica cada lista: por qué estos libros, por qué en este orden y qué cambia en las portadas.
// Todas las cifras se cuentan sobre la lista que se está viendo: nada está escrito a mano.

export type Resumen = {
  seleccion: { tesis: string; cobertura: string };
  orden: { entrada: string; tramos: { id: TramoId; nombre: string; funcion: string; medida: string }[] };
  portadas: { cambia: string; constante: string };
};

type Datos = { items: Item[]; catalogo: LibroCatalogo[]; respuestas?: Respuestas | null; deLaCasa?: boolean };

const FUNCION: Record<TramoId, string> = {
  1: "Coges ritmo. Se leen casi solos.",
  2: "Ya discuten contigo. Conviene ir más despacio.",
  3: "Piden lápiz y alguna relectura.",
  4: "Los que se recuerdan años. Aquí no hay prisa.",
};

const cifra = (n: number) => n.toLocaleString("es-ES", { useGrouping: "always" } as Intl.NumberFormatOptions);
const cuantos = (n: number) => `${cifra(n)} ${n === 1 ? "libro" : "libros"}`;
const nombreDe = (t: CategoriaId) => (TEMAS.find((x) => x.id === t)?.nombre ?? categorias[t].nombre).toLowerCase();
const mayuscula = (s: string) => s[0].toUpperCase() + s.slice(1);
const enumerar = (p: string[]) => (p.length < 2 ? p.join("") : `${p.slice(0, -1).join(", ")} y ${p[p.length - 1]}`);

function seleccionDe({ items, catalogo, respuestas, deLaCasa }: Datos): Resumen["seleccion"] {
  const libros = items.map((it) => it.libro);
  const cuenta = new Map<CategoriaId, number>();

  if (!respuestas) {
    for (const l of libros) cuenta.set(l.categoria, (cuenta.get(l.categoria) ?? 0) + 1);
    const temas = [...cuenta].sort((a, b) => b[1] - a[1]);
    const reparto = temas.slice(0, 4).map(([t, n]) => `${nombreDe(t)} (${n})`);
    return {
      tesis: deLaCasa
        ? "Volverse más culto no va de un solo tema: va de que un libro de matemáticas y una novela rusa acaben hablando entre ellos."
        : "Esta lista llegó sin formulario: son estos libros porque alguien los juntó así.",
      cobertura: `${cuantos(libros.length)} de los ${cifra(catalogo.length)} del catálogo. ${temas.length > 1 ? `Lo que más pesa: ${enumerar(reparto)}` : `Tema: ${nombreDe(temas[0][0])}`}.`,
    };
  }

  const { temas, idioma } = respuestas;
  // Cada libro cuenta una sola vez, en su tema principal si es de los elegidos
  for (const l of libros) {
    const t = temas.includes(l.categoria) ? l.categoria : l.tema2;
    if (t && temas.includes(t)) cuenta.set(t, (cuenta.get(t) ?? 0) + 1);
  }
  const candidatos = catalogo.filter(
    (l) => l.porque && (temas.includes(l.categoria) || (l.tema2 && temas.includes(l.tema2))) && (idioma === "es" ? !l.soloEn : idioma === "en" ? l.en : true),
  ).length;
  const conLibros = temas.filter((t) => libros.some((l) => l.categoria === t || l.tema2 === t));
  const sinLibros = temas.filter((t) => !conLibros.includes(t));
  // Solo se habla de los temas que de verdad están en la lista
  const partes = conLibros.map((t, i) => (i === 0 ? `${mayuscula(nombreDe(t))} pone ${APORTES[t]}` : `${nombreDe(t)}, ${APORTES[t]}`));
  const reparto = temas.filter((t) => cuenta.get(t)).map((t) => `${cuenta.get(t)} de ${nombreDe(t)}`);
  const matiz = matizDe(libros, respuestas);
  const falta = sinLibros.length ? ` De ${enumerar(sinLibros.map(nombreDe))} no hay ninguno que encajara con lo que pediste.` : "";
  return {
    tesis: `${partes.join("; ")}.`,
    cobertura: `En el catálogo hay ${cuantos(candidatos)} de tus temas${idioma === "ambos" ? "" : " en el idioma que pediste"}. Aquí ${libros.length === 1 ? "está uno" : `están ${libros.length}`}${reparto.length > 1 ? `: ${enumerar(reparto)}` : libros.length > 1 ? `, todos de ${nombreDe(temas.find((t) => cuenta.get(t))!)}` : ""}.${falta}${matiz && ` ${matiz}`}`,
  };
}

function ordenDe({ items }: Datos): Resumen["orden"] {
  const libros = items.map((it) => it.libro);
  const presentes = ([1, 2, 3, 4] as TramoId[]).filter((t) => libros.some((l) => l.tramo === t));
  const primero = libros[0].titulo;
  const ultimo = libros[libros.length - 1].titulo;
  return {
    entrada: libros.length > 1 ? `De menos a más difícil: abres con «${primero}» y cierras con «${ultimo}».` : `Un solo libro: «${primero}». El orden está fácil.`,
    tramos: presentes.map((id) => {
      const suyos = libros.filter((l) => l.tramo === id);
      const semanas = suyos.map((l) => l.semanas);
      const [min, max] = [Math.min(...semanas), Math.max(...semanas)];
      const tiempo = min === max ? `~${min} ${min === 1 ? "semana" : "semanas"}` : `~${min} a ${max} semanas`;
      return { id, nombre: tramos[id].nombre, funcion: FUNCION[id], medida: `${cuantos(suyos.length)}, ${tiempo}${suyos.length > 1 ? " cada uno" : ""}` };
    }),
  };
}

function portadasDe({ items, respuestas }: Datos): Resumen["portadas"] {
  const reales = items.filter((it) => it.aspecto.portada).length;
  const disenadas = items.length - reales;
  const color = !disenadas
    ? "Todas las portadas son de ediciones reales, y cada lomo toma sus colores."
    : `${reales ? `Hay ${reales} ${reales === 1 ? "portada real" : "portadas reales"} y ${disenadas} ${disenadas === 1 ? "diseñada" : "diseñadas"} aquí. En las diseñadas, el` : "El"} color sale del tema y el dibujo es abstracto: no intenta contar el argumento.`;
  return {
    cambia: `El libro del centro gira y enseña la portada; los demás esperan de lomo.${respuestas ? " Al barajar cambian los libros y su número." : ""}`,
    constante: `${color} Un mismo libro, en el mismo idioma, lleva siempre la misma portada, y un lomo más grueso significa más semanas de lectura.`,
  };
}

export const resumenDe = (d: Datos): Resumen => ({ seleccion: seleccionDe(d), orden: ordenDe(d), portadas: portadasDe(d) });

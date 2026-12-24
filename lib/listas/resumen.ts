import { APORTES } from "@/data/aportes";
import { categorias } from "@/data/categorias";
import { tramos } from "@/data/tramos";
import type { Item } from "@/lib/catalogo";
import { TEMAS, type Respuestas } from "@/lib/listas/respuestas";
import type { CategoriaId, Libro, TramoId } from "@/lib/tipos";

// ─── El Resumen Editorial ─────────────────────────────────────────────────────
// Dos bloques al final de cada lista: qué tienen estos libros y por qué van en este orden.
// Sin recuentos de candidatos ni de reparto: eso no le importa a quien va a leer.

export type Resumen = {
  seleccion: { temas: { id: CategoriaId; nombre: string; aporte: string; prueba: string }[]; aviso: string };
  orden: { id: TramoId; nombre: string; funcion: string; medida: string }[];
};

type Datos = { items: Item[]; respuestas?: Respuestas | null };

const cuantos = (n: number) => `${n} ${n === 1 ? "libro" : "libros"}`;
const nombreDe = (t: CategoriaId) => (TEMAS.find((x) => x.id === t)?.nombre ?? categorias[t].nombre);
const mayuscula = (s: string) => s[0].toUpperCase() + s.slice(1);
const enumerar = (p: string[]) => (p.length < 2 ? p.join("") : `${p.slice(0, -1).join(", ")} y ${p[p.length - 1]}`);

const MAX_TEMAS = 4; // en las listas sin formulario (los 52), los temas que más pesan

function seleccionDe({ items, respuestas }: Datos): Resumen["seleccion"] {
  const libros = items.map((it) => it.libro);
  // Cada libro cuenta una sola vez: en su tema principal o, si no se eligió, en el segundo
  const porTema = new Map<CategoriaId, Libro[]>();
  for (const l of libros) {
    const t = !respuestas || respuestas.temas.includes(l.categoria) ? l.categoria : l.tema2;
    if (t && t !== "especial" && (!respuestas || respuestas.temas.includes(t))) porTema.set(t, [...(porTema.get(t) ?? []), l]);
  }
  const temas = respuestas
    ? respuestas.temas.filter((t) => porTema.has(t))
    : [...porTema.keys()].sort((a, b) => porTema.get(b)!.length - porTema.get(a)!.length).slice(0, MAX_TEMAS);
  // El ejemplo de cada tema es uno del medio: ni el más fácil ni el más duro
  const ejemplo = (t: CategoriaId) => porTema.get(t)![Math.floor(porTema.get(t)!.length / 2)].titulo;

  const faltan = respuestas ? respuestas.temas.filter((t) => !libros.some((l) => l.categoria === t || l.tema2 === t)) : [];
  const avisos = [
    faltan.length ? `De ${enumerar(faltan.map((t) => nombreDe(t).toLowerCase()))} no había ninguno que encajara con lo que pediste.` : "",
    respuestas && libros.length < respuestas.cuantos ? "Has pedido más libros de los que hay de tus temas. Añade otro y la lista crece." : "",
  ];
  return {
    temas: temas.map((id) => ({ id, nombre: nombreDe(id), aporte: mayuscula(APORTES[id]), prueba: ejemplo(id) })),
    aviso: avisos.filter(Boolean).join(" "),
  };
}

function ordenDe({ items }: Datos): Resumen["orden"] {
  const libros = items.map((it) => it.libro);
  return ([1, 2, 3, 4] as TramoId[]).flatMap((id) => {
    const suyos = libros.filter((l) => l.tramo === id);
    if (!suyos.length) return [];
    const semanas = suyos.map((l) => l.semanas);
    const [min, max] = [Math.min(...semanas), Math.max(...semanas)];
    const tiempo = min === max ? `~${min} ${min === 1 ? "semana" : "semanas"}` : `~${min} a ${max} semanas`;
    return { id, nombre: tramos[id].nombre, funcion: tramos[id].descripcion, medida: `${cuantos(suyos.length)}, ${tiempo}${suyos.length > 1 ? " cada uno" : ""}` };
  });
}

export const resumenDe = (d: Datos): Resumen => ({ seleccion: seleccionDe(d), orden: ordenDe(d) });

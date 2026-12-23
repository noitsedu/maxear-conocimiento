import type { CategoriaId } from "@/lib/tipos";

// ─── Las preguntas del formulario ─────────────────────────────────────────────
// Para cambiar un texto o una opción, basta con tocar este archivo.

export const TEMAS: { id: CategoriaId; nombre: string }[] = [
  { id: "historia", nombre: "Historia" },
  { id: "filosofia", nombre: "Filosofía" },
  { id: "psicologia", nombre: "Psicología y hábitos" },
  { id: "politica-economia", nombre: "Política y economía" },
  { id: "finanzas", nombre: "Dinero y negocios" },
  { id: "ciencia", nombre: "Ciencia" },
  { id: "tecnologia", nombre: "Tecnología" },
  { id: "matematicas", nombre: "Matemáticas" },
  { id: "arte", nombre: "Arte" },
  { id: "derecho", nombre: "Derecho y justicia" },
  { id: "biografia", nombre: "Vidas reales" },
  { id: "literatura", nombre: "Literatura" },
  { id: "misterio", nombre: "Misterio y suspense" },
  { id: "ciencia-ficcion", nombre: "Ciencia ficción y fantasía" },
];

export const MAX_TEMAS = 3;
/** Temas que ya son novela: si solo se eligen estos, sobra preguntar «¿novela o no ficción?». */
export const DE_FICCION: CategoriaId[] = ["literatura", "misterio", "ciencia-ficcion"];

export const NIVELES = [
  { id: "nada", nombre: "Casi nada", nota: "Quiero engancharme de una vez" },
  { id: "algo", nombre: "Algún libro al año", nota: "Leo, pero poco" },
  { id: "bastante", nombre: "Leo a menudo", nota: "Un libro al mes, más o menos" },
  { id: "mucho", nombre: "Leo de todo", nota: "Dame libros que me exijan" },
] as const;

export const TIPOS = [
  { id: "ensayo", nombre: "No ficción", nota: "Ideas, hechos y explicaciones" },
  { id: "novela", nombre: "Novelas", nota: "Aprender a través de historias" },
  { id: "mezcla", nombre: "Un poco de cada", nota: "Que se alternen" },
] as const;

export const TIEMPOS = [
  { id: "poco", nombre: "Muy poco", nota: "Libros que se lean en una o dos semanas" },
  { id: "normal", nombre: "El normal", nota: "Alguno largo, si merece la pena" },
  { id: "mucho", nombre: "El que haga falta", nota: "No me asustan los libros gordos" },
] as const;

export const TAMANOS = [
  { id: "5", nombre: "5 libros", nota: "Para empezar" },
  { id: "10", nombre: "10 libros", nota: "Un buen recorrido" },
  { id: "20", nombre: "20 libros", nota: "Un año de lecturas" },
  { id: "52", nombre: "52 libros", nota: "Uno por semana, todo el año" },
] as const;

export type Respuestas = {
  temas: CategoriaId[];
  nivel: (typeof NIVELES)[number]["id"];
  tipo: (typeof TIPOS)[number]["id"];
  tiempo: (typeof TIEMPOS)[number]["id"];
  cuantos: number;
};

type Parametros = Record<string, string | string[] | undefined>;
const una = <T extends string>(opciones: readonly { id: T }[], v: unknown) => opciones.find((o) => o.id === v)?.id;

/** Lee las respuestas de la dirección. Devuelve null si falta algo o no es válido. */
export function leerRespuestas(p: Parametros): Respuestas | null {
  const temas = [...new Set(String(p.temas ?? "").split(","))].flatMap((t) => una(TEMAS, t) ?? []).slice(0, MAX_TEMAS);
  const nivel = una(NIVELES, p.nivel);
  const tipo = una(TIPOS, p.tipo);
  const tiempo = una(TIEMPOS, p.tiempo);
  const cuantos = una(TAMANOS, p.n);
  return temas.length && nivel && tipo && tiempo && cuantos ? { temas, nivel, tipo, tiempo, cuantos: Number(cuantos) } : null;
}

export const comoParametros = (r: Respuestas) =>
  new URLSearchParams({ temas: r.temas.join(","), nivel: r.nivel, tipo: r.tipo, tiempo: r.tiempo, n: String(r.cuantos) });

/** Título de la lista: «Filosofía, historia y ciencia». */
export function tituloDe({ temas }: Pick<Respuestas, "temas">): string {
  const nombres = temas.map((t) => TEMAS.find((x) => x.id === t)!.nombre);
  const resto = nombres.slice(1).map((n) => n[0].toLowerCase() + n.slice(1));
  // Con nombres que ya llevan «y», se separan con comas para que se entienda
  return resto.length ? `${[nombres[0], ...resto.slice(0, -1)].join(", ")}${nombres.some((n) => / y /.test(n)) ? ", " : " y "}${resto.at(-1)}` : nombres[0];
}

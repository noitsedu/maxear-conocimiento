import type { CategoriaId } from "@/lib/tipos";

// ─── Las preguntas del formulario ─────────────────────────────────────────────
// Para cambiar un texto o una opción, basta con tocar este archivo.

type Tema = { id: CategoriaId; nombre: string };

/** Los temas, agrupados como se ven en el formulario. */
export const GRUPOS: { nombre: string; temas: Tema[] }[] = [
  {
    nombre: "El dinero, en serio",
    temas: [
      { id: "dinero", nombre: "Educación financiera" },
      { id: "finanzas", nombre: "Finanzas técnicas" },
      { id: "economia", nombre: "Economía" },
      { id: "negocios", nombre: "Negocios" },
    ],
  },
  {
    nombre: "Pensar mejor",
    temas: [
      { id: "problemas", nombre: "Resolver problemas" },
      { id: "matematicas", nombre: "Matemáticas" },
      { id: "estadistica", nombre: "Estadística y datos" },
      { id: "filosofia", nombre: "Filosofía" },
      { id: "comunicacion", nombre: "Hablar y escribir bien" },
    ],
  },
  {
    nombre: "Vivir mejor",
    temas: [
      { id: "filosofia-practica", nombre: "Filosofía práctica" },
      { id: "desarrollo-personal", nombre: "Hábitos y desarrollo personal" },
      { id: "psicologia", nombre: "Psicología" },
      { id: "salud", nombre: "Salud y deporte" },
      { id: "biografia", nombre: "Vidas reales" },
    ],
  },
  {
    nombre: "Entender el mundo",
    temas: [
      { id: "historia", nombre: "Historia" },
      { id: "politica", nombre: "Política" },
      { id: "derecho", nombre: "Derecho y justicia" },
      { id: "ciencia", nombre: "Ciencia" },
      { id: "tecnologia", nombre: "Tecnología" },
      { id: "programacion", nombre: "Informática y programación" },
      { id: "ia", nombre: "Inteligencia artificial" },
      { id: "naturaleza", nombre: "Naturaleza y animales" },
      { id: "mitos", nombre: "Mitos y religiones" },
    ],
  },
  {
    nombre: "Por puro gusto",
    temas: [
      { id: "arte", nombre: "Arte" },
      { id: "musica-cine", nombre: "Música y cine" },
      { id: "viajes", nombre: "Viajes y aventura" },
    ],
  },
  {
    nombre: "Perderse en una historia",
    temas: [
      { id: "literatura", nombre: "Literatura" },
      { id: "misterio", nombre: "Misterio y suspense" },
      { id: "ciencia-ficcion", nombre: "Ciencia ficción y fantasía" },
      { id: "comic", nombre: "Cómic y novela gráfica" },
      { id: "humor", nombre: "Humor" },
    ],
  },
];
export const TEMAS = GRUPOS.flatMap((g) => g.temas);

export const MAX_TEMAS = 3;
/** Temas que ya son historias: si solo se eligen estos, sobra preguntar «¿novela o no ficción?». */
export const DE_FICCION: CategoriaId[] = ["literatura", "misterio", "ciencia-ficcion", "comic", "humor"];

export const TIPOS = [
  { id: "ensayo", nombre: "Directo al grano", nota: "No ficción: ideas, hechos y explicaciones" },
  { id: "novela", nombre: "Con una buena historia", nota: "Novelas: aprendes sin darte cuenta" },
  { id: "mezcla", nombre: "Un poco de todo", nota: "Hoy una idea, mañana un asesinato" },
] as const;

export const NIVELES = [
  { id: "nada", nombre: "Lo último fue una etiqueta de champú", nota: "Empezamos suave y enganchando" },
  { id: "algo", nombre: "Cae alguno al año", nota: "Normalmente en agosto y con arena" },
  { id: "bastante", nombre: "Leo a menudo", nota: "Uno al mes, y ya tengo confianza" },
  { id: "mucho", nombre: "Tengo un problema con los libros", nota: "Dame los difíciles, aguanto" },
] as const;

export const TIEMPOS = [
  { id: "poco", nombre: "Lo que dura un café", nota: "Libros de una o dos semanas" },
  { id: "normal", nombre: "Un rato casi todos los días", nota: "Alguno largo, si se lo gana" },
  { id: "mucho", nombre: "El que haga falta", nota: "Mil páginas no me asustan" },
] as const;

export const IDIOMAS = [
  { id: "es", nombre: "En español", nota: "Que para pensar ya tengo bastante" },
  { id: "ambos", nombre: "En español y en inglés", nota: "Te abre la puerta a los que no se traducen" },
  { id: "en", nombre: "Solo en inglés", nota: "Two birds, one stone" },
] as const;

export const TAMANOS = [
  { id: "5", nombre: "5 libros", nota: "Una primera cita" },
  { id: "10", nombre: "10 libros", nota: "La cosa va en serio" },
  { id: "20", nombre: "20 libros", nota: "Dentro de un año no te reconocen" },
  { id: "52", nombre: "52 libros", nota: "Uno por semana. Avisa a tu familia" },
] as const;

export type Respuestas = {
  temas: CategoriaId[];
  nivel: (typeof NIVELES)[number]["id"];
  tipo: (typeof TIPOS)[number]["id"];
  tiempo: (typeof TIEMPOS)[number]["id"];
  idioma: (typeof IDIOMAS)[number]["id"];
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
  const idioma = una(IDIOMAS, p.idioma);
  const cuantos = una(TAMANOS, p.n);
  return temas.length && nivel && tipo && tiempo && idioma && cuantos ? { temas, nivel, tipo, tiempo, idioma, cuantos: Number(cuantos) } : null;
}

export const comoParametros = (r: Respuestas) =>
  new URLSearchParams({ temas: r.temas.join(","), nivel: r.nivel, tipo: r.tipo, tiempo: r.tiempo, idioma: r.idioma, n: String(r.cuantos) });

/** Título de la lista: «Filosofía, historia y ciencia». */
export function tituloDe({ temas }: Pick<Respuestas, "temas">): string {
  const nombres = temas.map((t) => TEMAS.find((x) => x.id === t)!.nombre);
  const resto = nombres.slice(1).map((n) => n[0].toLowerCase() + n.slice(1));
  // Con nombres que ya llevan «y», se separan con comas para que se entienda
  return resto.length ? `${[nombres[0], ...resto.slice(0, -1)].join(", ")}${nombres.some((n) => / y /.test(n)) ? ", " : " y "}${resto.at(-1)}` : nombres[0];
}

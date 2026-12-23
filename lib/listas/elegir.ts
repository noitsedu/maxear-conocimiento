import type { LibroCatalogo } from "@/lib/catalogo";
import { DE_FICCION, TEMAS, type Respuestas } from "@/lib/listas/respuestas";
import type { TramoId } from "@/lib/tipos";

// ─── La máquina de listas ─────────────────────────────────────────────────────
// Convierte las respuestas del formulario en una lista ordenada de fácil a difícil.
// No usa IA: son reglas, así que no cuesta nada y siempre se puede saber por qué salió un libro.

// Qué parte de la lista viene de cada tramo, según cuánto lee la persona
const REPARTO: Record<Respuestas["nivel"], [number, number, number, number]> = {
  nada: [0.7, 0.3, 0, 0],
  algo: [0.4, 0.4, 0.2, 0],
  bastante: [0.2, 0.35, 0.3, 0.15],
  mucho: [0.1, 0.2, 0.35, 0.35],
};
// Semanas de lectura como máximo, según el tiempo disponible
const TOPE: Record<Respuestas["tiempo"], number> = { poco: 2, normal: 5, mucho: Infinity };

const esNovela = (l: LibroCatalogo) => DE_FICCION.includes(l.categoria) || ["stilton-isla-del-tesoro", "matar-a-un-ruisenor", "el-hombre-que-calculaba"].includes(l.slug);

export function elegir(r: Respuestas, catalogo: LibroCatalogo[], excluir: string[] = [], azar = Math.random): LibroCatalogo[] {
  const fuera = new Set(excluir);
  const encaja = (l: LibroCatalogo) => r.temas.includes(l.categoria) || (l.tema2 !== undefined && r.temas.includes(l.tema2));
  const soloFiccion = r.temas.every((t) => DE_FICCION.includes(t));
  const delTipo = (l: LibroCatalogo) => soloFiccion || r.tipo === "mezcla" || esNovela(l) === (r.tipo === "novela");

  // Cuanto más arriba, mejor: tema principal, ficha larga escrita y un poco de azar para que varíe
  const nota = new Map(catalogo.map((l) => [l, (r.temas.includes(l.categoria) ? 3 : 0) + (l.deLaCasa ? 0.8 : 0) + azar() * 3]));
  const posibles = catalogo.filter((l) => l.resumen && encaja(l)).sort((a, b) => nota.get(b)! - nota.get(a)!);

  // Rondas de más a menos exigentes: si no hay bastantes libros perfectos, se va cediendo
  const rondas = [
    posibles.filter((l) => !fuera.has(l.slug) && delTipo(l) && l.semanas <= TOPE[r.tiempo]),
    posibles.filter((l) => !fuera.has(l.slug) && delTipo(l)),
    posibles.filter((l) => !fuera.has(l.slug)),
    posibles, // incluye los de la lista anterior
  ];

  const reparto = REPARTO[r.nivel];
  const elegidos: LibroCatalogo[] = [];
  const porAutor = new Map<string, number>();
  const porTema = new Map<string, number>();
  const temaDe = (l: LibroCatalogo) => (r.temas.includes(l.categoria) ? l.categoria : l.tema2!);

  const coger = (de: LibroCatalogo[], cuantos: number) => {
    for (let i = 0; i < cuantos && elegidos.length < r.cuantos; i++) {
      // Entre los disponibles, primero el tema que lleva menos libros; como mucho 2 por autor
      const libres = de.filter((l) => !elegidos.includes(l) && (porAutor.get(l.autor) ?? 0) < 2);
      if (!libres.length) return;
      const minimo = Math.min(...libres.map((l) => porTema.get(temaDe(l)) ?? 0));
      const l = libres.find((x) => (porTema.get(temaDe(x)) ?? 0) === minimo)!;
      elegidos.push(l);
      porAutor.set(l.autor, (porAutor.get(l.autor) ?? 0) + 1);
      porTema.set(temaDe(l), (porTema.get(temaDe(l)) ?? 0) + 1);
    }
  };

  for (const ronda of rondas) {
    const faltan = r.cuantos - elegidos.length;
    if (faltan <= 0) break;
    // Primero lo que toca a cada tramo; el redondeo se completa con el tramo más fácil disponible
    reparto.forEach((parte, i) => coger(ronda.filter((l) => l.tramo === i + 1), Math.floor(parte * faltan)));
    const permitidos = ronda.filter((l) => reparto[l.tramo - 1] > 0);
    coger(permitidos, r.cuantos - elegidos.length);
  }
  coger(posibles, r.cuantos - elegidos.length); // último recurso: cualquier tramo

  return elegidos.sort((a, b) => a.tramo - b.tramo || a.semanas - b.semanas);
}

/** Si no había suficientes libros que cumplieran todo, se dice. */
export function avisoDe(lista: LibroCatalogo[], r: Respuestas): string {
  const soloFiccion = r.temas.every((t) => DE_FICCION.includes(t));
  if (lista.length < r.cuantos) return `De momento solo tengo ${lista.length} libros sobre esto. Añade otro tema y la lista crece.`;
  if (!soloFiccion && r.tipo === "novela" && lista.some((l) => !esNovela(l))) return "No tengo tantas novelas sobre esto, así que he completado con no ficción.";
  if (!soloFiccion && r.tipo === "ensayo" && lista.some(esNovela)) return "No tengo tanta no ficción sobre esto, así que he completado con novelas.";
  if (lista.some((l) => l.semanas > TOPE[r.tiempo])) return "Hay algún libro más largo de lo que pedías: no tengo tantos cortos sobre esto.";
  return "";
}

const RAZON_TRAMO: Record<TramoId, string> = {
  1: "Se lee con ganas y no te pide saber nada antes.",
  2: "Pide un poco más de atención, y a estas alturas de la lista ya la tienes.",
  3: "Es denso, así que llega cuando ya has cogido ritmo.",
  4: "Es de los exigentes de verdad. Ve sin prisa.",
};

/** Por qué está ese libro en esa lista. Se calcula con las respuestas: no hay texto inventado. */
export function motivoDe(l: LibroCatalogo, r: Respuestas, posicion: number, total: number): string {
  const nombre = (id?: string) => TEMAS.find((t) => t.id === id)?.nombre.toLowerCase() ?? "";
  const tema = r.temas.includes(l.categoria)
    ? `Lo pediste tú: ${nombre(l.categoria)}.`
    : esNovela(l)
      ? `Una historia para acercarte a otro de tus temas: ${nombre(l.tema2)}.`
      : `Conecta con uno de tus temas: ${nombre(l.tema2)}.`;
  const sitio = posicion === 0 ? "Va el primero para que arranques con buen pie." : posicion === total - 1 ? "Cierra la lista." : "";
  return [tema, RAZON_TRAMO[l.tramo], sitio].filter(Boolean).join(" ");
}

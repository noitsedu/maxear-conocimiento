import type { LibroCatalogo } from "@/lib/catalogo";
import type { CategoriaId } from "@/lib/tipos";
import type { PeticionLista, RespuestaLista } from "@/lib/listas/tipos";

// ─── Plan B: elegir libros sin IA ─────────────────────────────────────────────
// Se usa cuando no hay clave de Claude o cuando la IA falla. Busca temas y unas pocas
// instrucciones frecuentes en el texto. No entiende frases complejas; por eso es el plan B.

const PALABRAS: Record<CategoriaId, string[]> = {
  literatura: ["literatura", "novela", "ficcion", "narrativa", "clasicos"],
  filosofia: ["filosofia", "pensar", "sentido", "etica", "estoic", "existencia"],
  matematicas: ["matematica", "numero", "calculo", "logica", "estadistica", "ciencia"],
  historia: ["historia", "pasado", "roma", "guerra", "civilizacion"],
  "politica-economia": ["politica", "economia", "poder", "capitalismo", "pais", "sociedad"],
  derecho: ["derecho", "justicia", "ley", "abogad"],
  psicologia: ["psicologia", "mente", "felicidad", "habito", "persona", "emocion", "desarrollo personal"],
  finanzas: ["dinero", "finanza", "invertir", "inversion", "ahorr", "bolsa"],
  biografia: ["biografia", "vida de", "personaje"],
  arte: ["arte", "pintura", "museo", "cuadro"],
  especial: [],
};

// Temas vecinos, para completar la lista cuando faltan libros del tema pedido
const VECINOS: Partial<Record<CategoriaId, CategoriaId[]>> = {
  literatura: ["filosofia", "biografia"],
  filosofia: ["psicologia", "literatura"],
  matematicas: ["filosofia", "finanzas"],
  historia: ["politica-economia", "biografia"],
  "politica-economia": ["finanzas", "historia"],
  derecho: ["politica-economia", "filosofia"],
  psicologia: ["filosofia", "finanzas"],
  finanzas: ["politica-economia", "psicologia"],
  biografia: ["historia"],
  arte: ["historia", "literatura"],
};

const plano = (t: string) =>
  t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** ¿El texto rechaza este tema? («sin novelas», «nada de filosofía», «no quiero…») */
const rechaza = (texto: string, palabra: string) =>
  new RegExp(`\\b(sin|nada de|no quiero|menos|quita(?:r|me)?)\\s+(?:\\w+\\s+){0,2}${palabra}`).test(texto);

export function listaPorReglas(p: PeticionLista, libros: LibroCatalogo[]): RespuestaLista {
  const dichos = p.turnos.filter((t) => t.de === "persona").map((t) => plano(t.texto));
  const texto = dichos.join(" . ");
  const ultimo = dichos.at(-1) ?? "";

  const quiere = new Set<CategoriaId>();
  const noQuiere = new Set<CategoriaId>();
  for (const [cat, palabras] of Object.entries(PALABRAS) as [CategoriaId, string[]][])
    for (const palabra of palabras) {
      if (rechaza(texto, palabra)) noQuiere.add(cat);
      else if (new RegExp(`\\b${palabra}`).test(texto)) quiere.add(cat);
    }
  noQuiere.forEach((c) => quiere.delete(c));

  const vecinos = new Set([...quiere].flatMap((c) => VECINOS[c] ?? []));

  const pocoTiempo = /poco tiempo|cort[oa]s?\b|rapid|breve|facil/.test(texto);
  const empieza = /nunca|empez|principiante|desde cero|no se nada/.test(texto);

  // «cambia el 4»: ese libro sale y los demás se quedan
  const numero = Number(ultimo.match(/(?:cambia|quita|sustituye)\w*\s+(?:el|la)?\s*(?:libro\s+)?(\d+)/)?.[1]);
  const fuera = p.actual[numero - 1];
  const seQuedan = new Set(fuera ? p.actual.filter((s) => s !== fuera) : []);

  const candidatos = libros
    .filter((l) => l.slug !== fuera && !noQuiere.has(l.categoria))
    // «ya he leído Sapiens»: fuera los libros que se nombran junto a «leído»
    .filter((l) => !dichos.some((d) => /\b(leid|lei)\w*/.test(d) && d.includes(plano(l.titulo.split(":")[0]))))
    .map((l) => ({
      l,
      puntos:
        (seQuedan.has(l.slug) ? 1000 : 0) +
        (quiere.has(l.categoria) ? 100 : vecinos.has(l.categoria) ? 50 : 0) -
        (pocoTiempo ? l.semanas * 8 : 0) -
        (empieza ? l.tramo * 10 : 0) -
        l.n * 0.01, // a igualdad, el orden de la casa
    }));

  // Reparto: se va cogiendo el mejor, pero se penaliza repetir tramo para que haya progresión
  const usados: Record<number, number> = {};
  const elegidos: LibroCatalogo[] = [];
  const total = Math.min(p.cuantos, candidatos.length);
  while (elegidos.length < total) {
    const nota = (c: (typeof candidatos)[number]) => c.puntos - (usados[c.l.tramo] ?? 0) * 12;
    candidatos.sort((a, b) => nota(b) - nota(a));
    const { l } = candidatos.shift()!;
    usados[l.tramo] = (usados[l.tramo] ?? 0) + 1;
    elegidos.push(l);
  }

  const temas = [...new Set(libros.filter((l) => quiere.has(l.categoria)).map((l) => l.tema.toLowerCase()))];
  const NIVEL = { 1: "para entrar con ganas", 2: "para ir despertando", 3: "para exigirte un poco más", 4: "para cuando vayas en serio" };
  return {
    tipo: "lista",
    modo: "reglas",
    titulo: temas.length ? `Tu lista de ${temas.slice(0, 2).join(" y ")}` : "Una lista para abrir la mente",
    mensaje: temas.length
      ? "Ordenada de lo más accesible a lo más exigente."
      : "No he reconocido un tema concreto, así que te propongo un poco de todo. Prueba a nombrar uno: historia, dinero, filosofía…",
    libros: elegidos.map((l) => ({
      slug: l.slug,
      motivo: `${quiere.has(l.categoria) ? `Porque te interesa este tema: ${l.tema.toLowerCase()}` : `Para variar, algo de ${l.tema.toLowerCase()}`}. Es un libro ${NIVEL[l.tramo]}.`,
    })),
  };
}

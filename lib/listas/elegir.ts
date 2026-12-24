import type { LibroCatalogo } from "@/lib/catalogo";
import { DE_FICCION, TEMAS, type Respuestas } from "@/lib/listas/respuestas";
import type { Libro } from "@/lib/tipos";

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

const NOVELAS_DE_OTROS_TEMAS = new Set([
  "stilton-isla-del-tesoro", "matar-a-un-ruisenor", "el-hombre-que-calculaba", "a-sangre-fria", "tiempo-de-matar", "la-tapadera",
  "el-mundo-de-sofia", "zen-y-el-arte-del-mantenimiento-de-la-motocicleta", "la-nausea", "planilandia", "el-teorema-del-loro",
  "el-tio-petros-y-la-conjetura-de-goldbach", "el-diablo-de-los-numeros", "anhelo-de-vivir", "la-agonia-y-el-extasis",
  "la-joven-de-la-perla", "el-dia-que-nietzsche-lloro", "la-meta", "circe", "la-cancion-de-aquiles", "leyendas",
  "las-mil-y-una-noches", "mitos-nordicos", "metamorfosis", "el-clamor-de-los-bosques",
]);
export const esNovela = (l: Pick<LibroCatalogo, "slug" | "categoria" | "tema2">) => DE_FICCION.includes(l.categoria) || (l.categoria === "derecho" && l.tema2 === "literatura") || NOVELAS_DE_OTROS_TEMAS.has(l.slug);

/** «excluir»: libros ya vistos, del más antiguo al más reciente. */
export function elegir(r: Respuestas, catalogo: LibroCatalogo[], excluir: string[] = [], azar = Math.random): LibroCatalogo[] {
  const visto = new Map(excluir.map((slug, i) => [slug, i])); // cuanto más alto, más reciente
  const encaja = (l: LibroCatalogo) => r.temas.includes(l.categoria) || (l.tema2 !== undefined && r.temas.includes(l.tema2));
  const enIdioma = (l: LibroCatalogo) => (r.idioma === "es" ? !l.soloEn : r.idioma === "en" ? Boolean(l.en) : true);
  const soloFiccion = r.temas.every((t) => DE_FICCION.includes(t));
  const delTipo = (l: LibroCatalogo) => soloFiccion || r.tipo === "mezcla" || esNovela(l) === (r.tipo === "novela");

  // Cuanto más arriba, mejor: tema principal, ficha larga escrita y un poco de azar para que varíe
  const nota = new Map(catalogo.map((l) => [l, (r.temas.includes(l.categoria) ? 3 : 0) + (l.deLaCasa ? 0.8 : 0) + azar() * 3]));
  const posibles = catalogo.filter((l) => l.porque && enIdioma(l) && encaja(l)).sort((a, b) => nota.get(b)! - nota.get(a)!);

  // Rondas de más a menos exigentes: si no hay bastantes libros perfectos, se va cediendo.
  // Antes que cambiar de tipo se repite algún libro, empezando por el que hace más tiempo que se vio.
  const nuevos = posibles.filter((l) => !visto.has(l.slug));
  const repetidos = posibles.filter((l) => visto.has(l.slug)).sort((a, b) => visto.get(a.slug)! - visto.get(b.slug)!);
  const rondas = [
    nuevos.filter((l) => delTipo(l) && l.semanas <= TOPE[r.tiempo]),
    nuevos.filter(delTipo),
    repetidos.filter(delTipo),
    nuevos,
    repetidos,
  ];

  const reparto = REPARTO[r.nivel];
  const elegidos: LibroCatalogo[] = [];
  const porAutor = new Map<string, number>();
  const porTema = new Map<string, number>();
  const temaDe = (l: LibroCatalogo) => (r.temas.includes(l.categoria) ? l.categoria : l.tema2!);

  const coger = (de: LibroCatalogo[], cuantos: number) => {
    for (let i = 0; i < cuantos && elegidos.length < r.cuantos; i++) {
      // Entre los disponibles, primero el tema que lleva menos libros; como mucho 2 por autor
      const libres = de.filter((l) => !elegidos.includes(l) && (l.autor === "Anónimo" || (porAutor.get(l.autor) ?? 0) < 2));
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

  // Ningún tema elegido se queda sin sitio: cada uno tiene un mínimo (algo más de la mitad de su parte).
  // Si no llega, entra un libro suyo en lugar de uno del tema más repetido, y de dificultad parecida.
  const minimo = Math.max(1, Math.round((r.cuantos / r.temas.length) * 0.6));
  const porPreferencia = [...new Set(rondas.flat())];
  for (const tema of r.temas) {
    while ((porTema.get(tema) ?? 0) < minimo) {
      const sobra = [...porTema].filter(([t, n]) => t !== tema && n > minimo).sort((a, b) => b[1] - a[1])[0]?.[0];
      const libres = porPreferencia.filter((l) => temaDe(l) === tema && !elegidos.includes(l) && (l.autor === "Anónimo" || (porAutor.get(l.autor) ?? 0) < 2));
      const entra = libres.find((l) => reparto[l.tramo - 1] > 0 && l.semanas <= TOPE[r.tiempo]) ?? libres[0];
      if (!sobra || !entra) break;
      const sale = elegidos.filter((l) => temaDe(l) === sobra).sort((a, b) => Math.abs(a.tramo - entra.tramo) - Math.abs(b.tramo - entra.tramo))[0];
      elegidos[elegidos.indexOf(sale)] = entra;
      porAutor.set(sale.autor, porAutor.get(sale.autor)! - 1);
      porAutor.set(entra.autor, (porAutor.get(entra.autor) ?? 0) + 1);
      porTema.set(sobra, porTema.get(sobra)! - 1);
      porTema.set(tema, (porTema.get(tema) ?? 0) + 1);
    }
  }

  return elegidos.sort((a, b) => a.tramo - b.tramo || a.semanas - b.semanas);
}

/** Lo que la lista no cumple al pie de la letra, dicho con naturalidad. Sale en el Resumen Editorial. */
export function matizDe(lista: Libro[], r: Respuestas): string {
  const soloFiccion = r.temas.every((t) => DE_FICCION.includes(t));
  if (lista.length < r.cuantos) return `Son ${lista.length} y no ${r.cuantos}: es todo lo que hay de tus temas. Con un tema más, la lista crece.`;
  if (!soloFiccion && r.tipo !== "mezcla") {
    const cambiados = lista.filter((l) => esNovela(l) !== (r.tipo === "novela"));
    const temas = r.temas.filter((t) => cambiados.some((l) => (r.temas.includes(l.categoria) ? l.categoria : l.tema2) === t));
    const nombres = temas.map((t) => TEMAS.find((x) => x.id === t)!.nombre.toLowerCase()).join(", ");
    if (cambiados.length) return r.tipo === "novela" ? `Donde faltaban novelas (${nombres}), entra no ficción.` : `Donde faltaba no ficción (${nombres}), entran novelas.`;
  }
  if (lista.some((l) => !REPARTO[r.nivel][l.tramo - 1])) return "Alguno es más denso de lo que pedías: el tema viene así.";
  if (lista.some((l) => l.semanas > TOPE[r.tiempo])) return "Alguno es más largo de lo que pedías, pero se lo ha ganado.";
  return "";
}

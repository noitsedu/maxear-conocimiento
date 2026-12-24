import casaExtra from "@/data/casa.json";
import externos from "@/data/catalogo.json";
import { libros as casa } from "@/lib/libros";
import { aspectoDe, type AspectoLibro } from "@/lib/portadas";
import type { CategoriaId, Libro } from "@/lib/tipos";

// ─── El puente del catálogo ───────────────────────────────────────────────────
// Toda la web pide los libros aquí. Hoy salen de dos archivos: los 52 de la casa (con
// portada real) y data/catalogo.json (los demás, con portada diseñada). Todos llevan gancho y «por qué».
// Solo se usa en el servidor: al navegador llegan únicamente los libros que se van a ver.

export type LibroCatalogo = Libro & {
  gancho: string; // la frase que vende el libro
  porque: string; // por qué está aquí, con humor (casa: data/casa.json)
  en?: string; // título en inglés, si lo hay
  soloEn?: boolean; // no hay edición en español en el catálogo
  deLaCasa: boolean;
};

/** Un libro listo para la estantería. */
export type Item = { libro: Libro; aspecto: AspectoLibro; gancho?: string; motivo?: string };

// Segundo tema de algunos libros de la casa, para que aparezcan también en listas vecinas
const TEMA2: Record<string, CategoriaId> = {
  "el-extranjero": "filosofia",
  siddhartha: "filosofia",
  "la-metamorfosis": "psicologia",
  "1984": "politica",
  "el-proceso": "derecho",
  "matar-a-un-ruisenor": "literatura",
  niebla: "filosofia",
  "crimen-y-castigo": "psicologia",
  "el-arbol-de-la-ciencia": "filosofia",
  "momentos-estelares": "historia",
  napoleon: "historia",
  "prometeo-americano": "ciencia",
  "el-cisne-negro": "filosofia-practica",
  "la-psicologia-del-dinero": "psicologia",
  "el-inversor-inteligente": "dinero",
  "como-plantear-y-resolver-problemas": "matematicas",
  "el-arte-de-la-estadistica": "matematicas",
  "el-arte-de-tener-razon": "problemas",
  meditaciones: "filosofia",
  "las-preguntas-de-la-vida": "filosofia-practica",
  "etica-a-nicomaco": "filosofia-practica",
  "tropezar-con-la-felicidad": "desarrollo-personal",
  "como-ganar-amigos": "psicologia",
  protocolos: "salud",
  "el-animal-divino": "mitos",
  "don-quijote": "humor",
  "por-que-fracasan-los-paises": "politica",
  "camino-de-servidumbre": "politica",
  "el-capital": "politica",
  "el-hombre-en-busca-de-sentido": "filosofia-practica",
  "el-hombre-que-calculaba": "literatura",
  "justicia": "filosofia",
  sapiens: "ciencia",
};

const extra = casaExtra as Record<string, { en: string | null; gancho: string; porque: string }>;

export const catalogo: LibroCatalogo[] = [
  ...casa.map((l) => ({ ...l, tema2: TEMA2[l.slug], gancho: extra[l.slug].gancho, porque: extra[l.slug].porque, en: extra[l.slug].en ?? undefined, deLaCasa: true })),
  ...(externos as Omit<LibroCatalogo, "n" | "deLaCasa">[]).map((l) => ({ ...l, n: 0, deLaCasa: false })),
];

const indice = new Map(catalogo.map((l) => [l.slug, l]));

/** Libros concretos, en el orden pedido y sin repetir. Los que no existen se omiten. */
export const porSlugs = (slugs: string[]) => [...new Set(slugs)].flatMap((s) => indice.get(s) ?? []);

/**
 * Prepara libros para la estantería.
 * · numerar: el número del lomo es su posición en la lista
 * · enIngles: enseña el título original en inglés (y no usa la portada de la edición española)
 */
export function aItems(libros: LibroCatalogo[], { numerar = true, enIngles = false } = {}): Item[] {
  return libros.map(({ gancho, porque, deLaCasa: _,  en, soloEn, ...base }, i) => {
    const ingles = Boolean(soloEn || (enIngles && en));
    const libro: Libro = { ...base, titulo: ingles ? en! : base.titulo, n: numerar ? i + 1 : base.n, enIngles: ingles || undefined };
    return { libro, aspecto: aspectoDe(libro), gancho: gancho || undefined, motivo: porque || undefined };
  });
}

import { NextResponse } from "next/server";
import { catalogo } from "@/lib/catalogo";
import { hayIA, listaConIA } from "@/lib/listas/ia";
import { listaPorReglas } from "@/lib/listas/reglas";
import { MAX_TEXTO, MAX_TURNOS, TAMANOS, type PeticionLista } from "@/lib/listas/tipos";

// La máquina de listas: recibe lo que pide la persona y devuelve libros (o una pregunta).
export const maxDuration = 60;

// Freno de abusos: como mucho 12 listas cada 10 minutos por visitante.
// Vive en la memoria del servidor, así que es aproximado; el tope de gasto de verdad
// se pone en la consola de Claude.
const VENTANA = 10 * 60_000;
const LIMITE = 12;
const visitas = new Map<string, number[]>();

function demasiadas(ip: string): boolean {
  const ahora = Date.now();
  if (visitas.size > 5000) visitas.clear();
  const recientes = (visitas.get(ip) ?? []).filter((t) => ahora - t < VENTANA);
  visitas.set(ip, [...recientes, ahora]);
  return recientes.length >= LIMITE;
}

/** Comprueba y recorta lo que llega: nunca fiarse de lo que envía un navegador. */
function leer(d: unknown): PeticionLista | null {
  const { turnos, cuantos, actual } = (d ?? {}) as Record<string, unknown>;
  if (!Array.isArray(turnos) || !TAMANOS.some((t) => t === cuantos)) return null;
  const limpios = turnos.slice(-MAX_TURNOS).flatMap((t) =>
    t && typeof t.texto === "string" && t.texto.trim() && (t.de === "persona" || t.de === "maquina")
      ? [{ de: t.de as "persona" | "maquina", texto: t.texto.trim().slice(0, MAX_TEXTO) }]
      : [],
  );
  if (limpios.at(-1)?.de !== "persona") return null;
  return {
    turnos: limpios,
    cuantos: cuantos as number,
    actual: Array.isArray(actual) ? actual.filter((s): s is string => typeof s === "string").slice(0, 60) : [],
  };
}

export async function POST(req: Request) {
  const peticion = leer(await req.json().catch(() => null));
  if (!peticion) return NextResponse.json({ error: "Cuéntame qué te apetece aprender." }, { status: 400 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  if (demasiadas(ip)) return NextResponse.json({ error: "Has pedido muchas listas seguidas. Espera unos minutos y seguimos." }, { status: 429 });

  const candidatos = await catalogo.candidatos(peticion.turnos.map((t) => t.texto).join(" "));
  // La lista en pantalla solo puede contener libros que existen
  peticion.actual = (await catalogo.porSlugs(peticion.actual)).map((l) => l.slug);

  let respuesta = null;
  if (hayIA()) {
    try {
      respuesta = await listaConIA(peticion, candidatos);
    } catch (e) {
      console.error("La IA no ha respondido, se usan las reglas:", e instanceof Error ? e.message : e);
    }
  }
  respuesta ??= listaPorReglas(peticion, candidatos);

  // Orden definitivo de fácil a difícil (la barra de tramos lo necesita así)
  if (respuesta.tipo === "lista") {
    const tramo = new Map(candidatos.map((l) => [l.slug, l.tramo]));
    respuesta.libros.sort((a, b) => tramo.get(a.slug)! - tramo.get(b.slug)!);
  }
  return NextResponse.json(respuesta);
}

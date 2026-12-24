import { NextResponse } from "next/server";
import { catalogo } from "@/lib/catalogo";
import { elegir } from "@/lib/listas/elegir";
import { comoParametros, leerRespuestas } from "@/lib/listas/respuestas";

// Recibe las respuestas del formulario y devuelve la dirección de la lista ya hecha.
// Los libros elegidos quedan escritos en la dirección: al compartirla, todos ven los mismos.
export async function GET(req: Request) {
  const p = Object.fromEntries(new URL(req.url).searchParams);
  const respuestas = leerRespuestas(p);
  if (!respuestas) return NextResponse.json({ error: "Faltan respuestas" }, { status: 400 });
  const lista = elegir(respuestas, catalogo, p.no?.split(","));
  const parametros = comoParametros(respuestas);
  parametros.set("l", lista.map((l) => l.slug).join(","));
  const vistos = new Set(p.no?.split(","));
  return NextResponse.json({ url: `/lista?${parametros}`, todoVisto: lista.every((l) => vistos.has(l.slug)) });
}

import { aItems, porSlugs } from "@/lib/catalogo";
import { comoParametros, leerRespuestas, tituloDe } from "@/lib/listas/respuestas";
import { detalleDe, tituloGracioso } from "@/lib/listas/titulos";

// Reconstruye una lista a partir de su dirección. Lo usan la página, la imagen y el PDF,
// para que los tres enseñen exactamente los mismos libros.
export function leerLista(p: Record<string, string | string[] | undefined>) {
  const libros = porSlugs(String(p.l ?? "").split(",").slice(0, 60)).sort((a, b) => a.tramo - b.tramo);
  const respuestas = leerRespuestas(p);
  const slugs = libros.map((l) => l.slug).join(",");
  const parametros = respuestas ? comoParametros(respuestas).toString() : "";
  // El título solo promete los temas que de verdad están en la lista
  const presentes = respuestas?.temas.filter((t) => libros.some((l) => l.categoria === t || l.tema2 === t)) ?? [];
  const reales = respuestas && { ...respuestas, temas: presentes.length ? presentes : respuestas.temas };
  return {
    libros,
    respuestas,
    parametros, // solo las respuestas
    consulta: `${parametros && `${parametros}&`}l=${slugs}`, // respuestas y libros
    items: aItems(libros, { enIngles: respuestas?.idioma === "en" }),
    temas: reales ? tituloDe(reales) : "Del más fácil al más difícil",
    titulo: reales ? tituloGracioso(reales) : "Una lista con mucho peligro",
    detalle: reales ? detalleDe(reales, libros.length) : `${libros.length} ${libros.length === 1 ? "libro" : "libros"}, de menos a más difícil.`,
  };
}

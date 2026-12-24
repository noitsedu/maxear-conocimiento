import type { Libro } from "@/lib/tipos";

// Enlaces de compra. Se busca por título y autor, no por ISBN: así siempre aparece alguna
// edición disponible, aunque la nuestra esté agotada.
// Afiliados: cuando haya códigos, se añaden aquí y se aplican a toda la web.
export function enlacesDeCompra({ titulo, autor }: Libro) {
  const autorSimple = autor === "Anónimo" ? "" : autor.replace(/\s*\(.*?\)\s*/g, " ").split(" y ")[0].trim();
  const busqueda = encodeURIComponent(`${titulo.split(":")[0] === "Geronimo Stilton" ? "La isla del tesoro" : titulo.split(":")[0]} ${autorSimple}`.trim());
  return [
    { tienda: "Casa del Libro", url: `https://www.casadellibro.com/?query=${busqueda}` },
    { tienda: "Amazon", url: `https://www.amazon.es/s?k=${busqueda}&i=stripbooks` },
  ];
}

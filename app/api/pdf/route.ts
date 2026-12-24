import { TEXTOS } from "@/data/textos";
import { enlacesDeCompra } from "@/lib/compra";
import { leerLista } from "@/lib/listas/leer";
import { ALTO, ANCHO, Documento, enLineas } from "@/lib/pdf/documento";
import { TITULO, URL_SITIO } from "@/lib/sitio";

// La lista en PDF: cada libro con el gancho que lo vende y sus enlaces de compra.
const MARGEN = 48;
const TEXTO = MARGEN + 40; // donde empieza el texto, a la derecha del lomo
const HUECO = ANCHO - TEXTO - MARGEN;
const GRIS = "#6e6e73";

export async function GET(req: Request) {
  const { items, titulo, detalle, consulta } = leerLista(Object.fromEntries(new URL(req.url).searchParams));
  if (!items.length) return new Response("La lista está vacía", { status: 400 });

  const doc = new Documento();
  doc.nuevaPagina();
  let y = MARGEN + 26;
  for (const l of enLineas(titulo, "negrita", 24, ANCHO - MARGEN * 2)) {
    doc.texto(l, MARGEN, y, "negrita", 24);
    y += 29;
  }
  for (const l of enLineas(detalle, "normal", 11.5, ANCHO - MARGEN * 2)) {
    doc.texto(l, MARGEN, y, "normal", 11.5, GRIS);
    y += 16;
  }
  doc.enlace("Ver la estantería en la web", new URL(`/lista?${consulta}`, URL_SITIO).href, MARGEN, y + 6, 11);
  y += 40;

  for (const { libro, aspecto, gancho } of items) {
    const tituloL = enLineas(libro.titulo, "negrita", 14, HUECO);
    const autorL = enLineas(libro.autor + (libro.enIngles ? " · En inglés" : ""), "normal", 10.5, HUECO);
    const ganchoL = gancho ? enLineas(gancho, "libro", 12, HUECO) : [];
    const alto = tituloL.length * 17 + autorL.length * 14 + ganchoL.length * 15.5 + 30;
    // Un libro nunca se parte entre dos páginas
    if (y + alto > ALTO - MARGEN) {
      doc.nuevaPagina();
      y = MARGEN + 4;
    }
    // El lomo, con el color de su portada y su número
    doc.rectangulo(MARGEN, y - 10, 24, alto - 10, aspecto.fondo);
    const n = String(libro.n);
    doc.texto(n, MARGEN + 12 - n.length * 3.1, y + 4, "negrita", 11, aspecto.texto);

    let ly = y + 2;
    for (const l of tituloL) (doc.texto(l, TEXTO, ly, "negrita", 14), (ly += 17));
    for (const l of autorL) (doc.texto(l, TEXTO, ly - 2, "normal", 10.5, GRIS), (ly += 14));
    ly += 3;
    for (const l of ganchoL) (doc.texto(l, TEXTO, ly, "libro", 12), (ly += 15.5));
    let x = TEXTO;
    for (const { tienda, url } of enlacesDeCompra(libro)) x += doc.enlace(`${TEXTOS.ficha.tienda} ${tienda}`, url, x, ly + 3, 10.5) + 18;
    y += alto + 14;
  }

  return new Response(doc.terminar(`${titulo} · ${TITULO}`), {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": 'attachment; filename="mi-lista-de-libros.pdf"', "Cache-Control": "public, max-age=3600" },
  });
}

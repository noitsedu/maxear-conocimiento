import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import dibujo from "@/components/DibujoPortada";
import type { Item } from "@/lib/catalogo";
import { composicionDe } from "@/lib/disenos";
import { leerLista } from "@/lib/listas/leer";
import { TITULO, URL_SITIO } from "@/lib/sitio";

// La «captura» de una lista: vertical (1080×1350), que es como mejor se ve en el móvil y en redes.
const ANCHO = 1080;
const ALTO = 1350;
const LADO = 64; // margen a los lados
const ZONA = 880; // alto disponible para las portadas

/** El número de columnas con el que las portadas salen más grandes sin salirse. */
function rejilla(n: number) {
  let mejor = { w: 0, h: 0, hueco: 0 };
  for (let col = 1; col <= n; col++) {
    const filas = Math.ceil(n / col);
    const hueco = n > 20 ? 14 : 24;
    const w = Math.min((ANCHO - LADO * 2 - hueco * (col - 1)) / col, (ZONA - hueco * (filas - 1)) / filas / 1.5, 300);
    if (w > mejor.w) mejor = { w: Math.floor(w), h: Math.floor(w * 1.5), hueco };
  }
  return mejor;
}

async function Portada({ libro, aspecto }: Item, w: number, h: number) {
  const marco = { width: w, height: h, borderRadius: 4, boxShadow: "0 14px 24px -10px rgba(0,0,0,.4)" } as const;
  if (aspecto.portada) {
    const datos = await readFile(join(process.cwd(), "public/portadas", `${libro.slug}.jpg`));
    // eslint-disable-next-line @next/next/no-img-element
    return <img key={libro.slug} alt="" src={`data:image/jpeg;base64,${datos.toString("base64")}`} width={w} height={h} style={{ ...marco, objectFit: "cover" }} />;
  }
  const c = composicionDe(libro, aspecto);
  const inicial = c.titulo.replace(/^[¿¡«]/, "")[0];
  return (
    <div key={libro.slug} style={{ ...marco, display: "flex", position: "relative", overflow: "hidden", background: c.fondo, color: c.tinta }}>
      {c.plantilla === 4 ? (
        // La inicial gigante es texto, y aquí el dibujo no admite letras: se compone aparte
        <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h * 0.6, background: c.c1, color: c.fondo, display: "flex", alignItems: "center", justifyContent: "center", fontSize: w * 0.95 }}>{inicial}</div>
      ) : (
        <svg viewBox="0 0 100 152" width={w} height={Math.ceil(w * 1.52)} style={{ position: "absolute", left: 0, top: 0 }}>
          {dibujo({ ...c, letra: inicial })}
        </svg>
      )}
      <div style={{ position: "absolute", left: w * 0.08, width: w * 0.84, ...(c.arriba ? { top: w * 0.08 } : { bottom: w * 0.08 }), display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: (w * c.tam) / 100, lineHeight: 1.06, letterSpacing: -0.3 }}>{c.titulo}</div>
        <div style={{ marginTop: w * 0.03, fontSize: w * 0.05, lineHeight: 1.2 }}>{libro.autor}</div>
      </div>
    </div>
  );
}

export async function GET(req: Request) {
  const { items, titulo, temas } = leerLista(Object.fromEntries(new URL(req.url).searchParams));
  if (!items.length) return new Response("La lista está vacía", { status: 400 });
  const { w, h, hueco } = rejilla(items.length);
  const portadas = await Promise.all(items.map((it) => Portada(it, w, h)));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", background: "linear-gradient(#ffffff, #ececf1)", color: "#1d1d1f", padding: `60px ${LADO}px 44px` }}>
        <div style={{ display: "flex", fontSize: 26, color: "#6e6e73", textAlign: "center" }}>
          {temas} · {items.length} {items.length === 1 ? "libro" : "libros"}
        </div>
        <div style={{ display: "flex", marginTop: 14, fontSize: titulo.length > 60 ? 46 : 58, lineHeight: 1.08, letterSpacing: -2, textAlign: "center", textWrap: "balance" }}>{titulo}</div>
        <div style={{ flex: 1, display: "flex", flexWrap: "wrap", alignContent: "center", justifyContent: "center", gap: hueco, width: ANCHO - LADO * 2 }}>{portadas}</div>
        <div style={{ display: "flex", fontSize: 26 }}>
          {TITULO}
          <span style={{ marginLeft: 14, color: "#6e6e73" }}>{URL_SITIO.host}</span>
        </div>
      </div>
    ),
    { width: ANCHO, height: ALTO, headers: { "Cache-Control": "public, max-age=3600" } },
  );
}

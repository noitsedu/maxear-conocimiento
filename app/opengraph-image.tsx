import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { TEXTOS } from "@/data/textos";

// Imagen que aparece al compartir la web en X, WhatsApp, LinkedIn…
// 1200×628 px (proporción 1,91:1 que usa X en las tarjetas grandes).
//
// Zona segura: todo lo importante va centrado y la franja inferior (≈ 130 px) queda libre,
// porque X superpone ahí, abajo a la izquierda, el título y el dominio.

export const alt = "¿Cómo maxear tu conocimiento? Más de 1.400 libros, cero gurús.";
export const size = { width: 1200, height: 628 };
export const contentType = "image/png";

// Cinco portadas de la estantería para el escaparate de la imagen
const PORTADAS = ["sapiens", "meditaciones", "1984", "cien-anos-de-soledad", "don-quijote"];

async function portadaEnBase64(slug: string) {
  const datos = await readFile(join(process.cwd(), "public/portadas", `${slug}.jpg`));
  return `data:image/jpeg;base64,${datos.toString("base64")}`;
}

export default async function Imagen() {
  const portadas = await Promise.all(PORTADAS.map(portadaEnBase64));
  const alto = 230; // alto de cada portada
  const giro = [-8, -4, 0, 4, 8]; // pequeño abanico

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          // Fondo claro con un foco de luz suave, como el escaparate de la web
          background: "radial-gradient(60% 70% at 50% 42%, #ffffff 0%, #f1f1f4 70%, #e9e9ee 100%)",
          color: "#1d1d1f",
          paddingTop: 62,
        }}
      >
        <div style={{ fontSize: 22, letterSpacing: 3, color: "#6e6e73", textTransform: "uppercase" }}>{TEXTOS.imagenAlCompartir}</div>
        <div style={{ marginTop: 14, fontSize: 64, letterSpacing: -2.5, lineHeight: 1.05, textAlign: "center" }}>
          ¿Cómo maxear tu conocimiento?
        </div>

        {/* Abanico de portadas, centrado (queda por encima de la franja que tapa X) */}
        <div style={{ marginTop: 40, display: "flex", alignItems: "flex-end", gap: 22 }}>
          {portadas.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={i}
              src={src}
              alt=""
              height={alto}
              width={Math.round(alto * 0.66)}
              style={{
                objectFit: "cover",
                borderRadius: 4,
                transform: `rotate(${giro[i]}deg) translateY(${Math.abs(giro[i]) * 2}px)`,
                boxShadow: "0 24px 40px -18px rgba(0,0,0,0.45)",
              }}
            />
          ))}
        </div>
      </div>
    ),
    { ...size },
  );
}

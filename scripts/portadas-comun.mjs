// Lo que comparten los buscadores de portadas (portadas-catalogo.mjs y portadas-isbn.mjs)
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const ALTO = 640; // px: de sobra para la ficha y ligero para el móvil

// Autoediciones, audiolibros y adaptaciones: no son la portada que alguien reconocería
export const MALA = /independently|createspace|audio|tandem|large print|lulu|kindle|blackstone|brilliance|playaway|plutón|librivox|dramatizad|adaptad|resumen|summary|study guide|gu[ií]a de lectura|cuaderno|workbook/i;

export async function bajar(url, destino) {
  const r = await fetch(url, { signal: AbortSignal.timeout(30000) }).catch(() => null);
  if (!r?.ok) return false;
  const b = Buffer.from(await r.arrayBuffer());
  if (b.length < 6000) return false; // una imagen vacía o diminuta
  writeFileSync(destino, b);
  return true;
}

/** Comprueba tamaño y proporción, y la deja en JPG a 640 px de alto como mucho.
 *  `recortar`: el libro es casi cuadrado de verdad (comprobado a ojo) y se le quita margen a los lados. */
export function preparar(origen, destino, recortar = false) {
  try {
    const i = execFileSync("sips", ["-g", "pixelWidth", "-g", "pixelHeight", origen]).toString();
    let [w, h] = [/pixelWidth: (\d+)/, /pixelHeight: (\d+)/].map((x) => Number(i.match(x)[1]));
    if (recortar && w / h > 0.86 && w / h <= 1.02) {
      w = Math.floor(h * 0.86);
      execFileSync("sips", ["-c", String(h), String(w), "-s", "format", "jpeg", origen, "--out", `${origen}.rec`], { stdio: "ignore" });
      origen = `${origen}.rec`;
    }
    if (h < 320 || w / h < 0.55 || w / h > 0.86) return 0; // pequeña, cuadrada (audiolibro) o rara
    const alto = Math.min(h, ALTO);
    execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "70", "--resampleHeight", String(alto), origen, "--out", destino], { stdio: "ignore" });
    return Math.round((w * alto) / h);
  } catch {
    return 0;
  }
}

export const isbn10 = (x) => {
  if (x?.length === 10) return x;
  if (!/^978\d{10}$/.test(x ?? "")) return null;
  const n = x.slice(3, 12);
  const s = [...n].reduce((a, d, i) => a + d * (10 - i), 0);
  return n + ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "X"][(11 - (s % 11)) % 11];
};


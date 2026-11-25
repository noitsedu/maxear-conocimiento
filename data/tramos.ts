import type { Tramo, TramoId } from "@/lib/tipos";

// Los 4 tramos del itinerario (sección 1 del brief).
export const tramos: Record<TramoId, Tramo> = {
  1: { id: 1, nombre: "Para engancharte", descripcion: "Libros apetecibles y fáciles; despiertan curiosidad y te ponen a buscar patrones." },
  2: { id: 2, nombre: "Para despertar", descripcion: "Más exigentes; te hacen pensar más, pero cuestan algo más." },
  3: { id: 3, nombre: "Para exigirte", descripcion: "Difíciles, densos, con muchas páginas." },
  4: { id: 4, nombre: "Para los que van en serio", descripcion: "Complicados de verdad: manuales, obras magnas." },
};

/** Densidad en puntos: tramo 2 → «●●○○» */
export function densidad(tramo: TramoId): string {
  return "●".repeat(tramo) + "○".repeat(4 - tramo);
}

import type { Tramo, TramoId } from "@/lib/tipos";

// Los 4 tramos del itinerario (sección 1 del brief).
export const tramos: Record<TramoId, Tramo> = {
  1: { id: 1, nombre: "Sin excusas", descripcion: "Se leen casi solos." },
  2: { id: 2, nombre: "Con café", descripcion: "Ya te llevan la contraria." },
  3: { id: 3, nombre: "Con lápiz", descripcion: "Vas a subrayar. Y a releer." },
  4: { id: 4, nombre: "Con casco", descripcion: "De los que se citan mucho y se terminan poco." },
};

/** Densidad en puntos: tramo 2 → «●●○○» */
export function densidad(tramo: TramoId): string {
  return "●".repeat(tramo) + "○".repeat(4 - tramo);
}

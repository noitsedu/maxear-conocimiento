import datos from "@/data/fichas.json";

// Texto de la ficha de cada libro (data/fichas.json).
//   · subtitulo: una línea que resume el libro
//   · texto: de qué va el libro (o la sinopsis)
//   · gancho: la frase que engancha (se muestra destacada)
//   · venta: por qué leerlo, con storytelling
//   · borrador: true mientras el texto no esté revisado a mano
//   · revisar: true si hay dudas sobre el contenido
export type Ficha = {
  subtitulo: string;
  texto: string[];
  gancho?: string;
  venta?: string;
  borrador?: boolean;
  revisar?: boolean;
};

const tabla = datos as Record<string, Ficha>;

export function fichaDe(slug: string): Ficha {
  return tabla[slug] ?? { subtitulo: "", texto: [] };
}

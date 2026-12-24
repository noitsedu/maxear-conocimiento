// Tipos compartidos de toda la web.
// Un «tipo» describe la forma que tiene un dato, para que el editor avise si falta o sobra algo.

export type CategoriaId =
  | "literatura"
  | "filosofia"
  | "matematicas"
  | "historia"
  | "politica"
  | "economia"
  | "negocios"
  | "dinero"
  | "estadistica"
  | "problemas"
  | "filosofia-practica"
  | "desarrollo-personal"
  | "derecho"
  | "psicologia"
  | "finanzas"
  | "biografia"
  | "arte"
  | "ciencia"
  | "tecnologia"
  | "programacion"
  | "ia"
  | "ciencia-ficcion"
  | "misterio"
  | "salud"
  | "naturaleza"
  | "viajes"
  | "comunicacion"
  | "mitos"
  | "musica-cine"
  | "comic"
  | "humor"
  | "especial";

export type TramoId = 1 | 2 | 3 | 4;

/** Un libro tal y como está en data/libros.json */
export type Libro = {
  n: number; // orden en el itinerario (1–52) = semana
  slug: string; // identificador para la URL: /libro/<slug>
  titulo: string;
  autor: string;
  tramo: TramoId;
  categoria: CategoriaId;
  semanas: number; // tiempo de lectura orientativo
  tema2?: CategoriaId; // segundo tema que toca el libro
  enIngles?: boolean; // se está mostrando la edición en inglés
};

export type Categoria = {
  id: CategoriaId;
  nombre: string; // nombre visible
  emoji: string;
  color: string; // color base del lomo
  texto: string; // color del texto sobre el lomo
  acento: string; // color de los filetes y adornos
};

export type Tramo = {
  id: TramoId;
  nombre: string;
  descripcion: string;
};

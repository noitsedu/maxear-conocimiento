// Lo que viaja entre la caja de la web y la máquina de listas (app/api/lista).

export const TAMANOS = [5, 10, 20] as const; // cuántos libros se pueden pedir
export const MAX_TEXTO = 500; // caracteres por mensaje
export const MAX_TURNOS = 12; // mensajes de conversación que se tienen en cuenta

export type Turno = { de: "persona" | "maquina"; texto: string };

export type PeticionLista = {
  turnos: Turno[];
  cuantos: number;
  actual: string[]; // slugs de la lista que ya está en pantalla (vacío si es la primera)
};

export type Elegido = { slug: string; motivo: string };

export type RespuestaLista =
  | { tipo: "pregunta"; pregunta: string; opciones: string[] }
  | { tipo: "lista"; titulo: string; mensaje: string; libros: Elegido[]; modo: "ia" | "reglas" };

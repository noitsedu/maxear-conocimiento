import { TEMAS, type Respuestas } from "@/lib/listas/respuestas";
import type { CategoriaId } from "@/lib/tipos";

// ─── Los textos con guasa de cada lista ───────────────────────────────────────
// En qué te vas a convertir, según el tema. Sin masculino ni femenino, para que valga para cualquiera.
const PERSONAJE: Partial<Record<CategoriaId, string>> = {
  dinero: "hucha con patas",
  finanzas: "lobo de Wall Street",
  economia: "oráculo de la inflación",
  negocios: "imperio con sede en un garaje",
  problemas: "navaja suiza",
  matematicas: "calculadora con sentimientos",
  estadistica: "detector de trolas",
  filosofia: "Sócrates con wifi",
  comunicacion: "pico de oro",
  "filosofia-practica": "estoicismo con hipoteca",
  "desarrollo-personal": "máquina de madrugar",
  psicologia: "diván con ruedas",
  salud: "leyenda del chándal",
  biografia: "cotilleo con bibliografía",
  historia: "máquina del tiempo",
  politica: "tertulia con datos",
  derecho: "pesadilla del casero",
  ciencia: "Einstein sin peinar",
  tecnologia: "hacker con abuela",
  naturaleza: "pulpo superdotado",
  mitos: "divinidad del Olimpo",
  arte: "Picasso en prácticas",
  "musica-cine": "estrella de rock",
  viajes: "mochila sin billete de vuelta",
  literatura: "personaje de novela",
  misterio: "sospechoso habitual",
  "ciencia-ficcion": "mago con nave espacial",
  comic: "superhéroe en pijama",
  humor: "peligro en los funerales",
};

/** «Mitad lobo de Wall Street, mitad navaja suiza» */
export function tituloGracioso({ temas }: Pick<Respuestas, "temas">): string {
  const p = temas.map((t) => PERSONAJE[t]!);
  if (p.length === 1) return `Camino de ser ${p[0]}`;
  const parte = p.length === 2 ? "mitad" : "un tercio";
  const frase = p.map((x) => `${parte} ${x}`).join(", ");
  return frase[0].toUpperCase() + frase.slice(1);
}

const REMATE: Record<Respuestas["nivel"], string> = {
  nada: "El primero es tan fácil que te quedas sin excusas.",
  algo: "Empiezan dándote la mano y acaban echándote un pulso.",
  bastante: "Del aperitivo al chuletón, y sin relleno.",
  mucho: "Los últimos muerden. Tú lo has pedido.",
};

/** «20 libros de finanzas técnicas, tecnología y arte. Empiezan dándote…» */
export function detalleDe({ temas, nivel }: Pick<Respuestas, "temas" | "nivel">, cuantos: number): string {
  const nombres = temas.map((t) => TEMAS.find((x) => x.id === t)!.nombre.toLowerCase());
  return `${cuantos} libros: ${nombres.join(" + ")}. ${REMATE[nivel]}`;
}

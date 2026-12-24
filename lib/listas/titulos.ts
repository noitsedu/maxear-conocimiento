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
  programacion: "soporte técnico de la familia",
  ia: "robot con sentimientos",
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

/** «Lobo de Wall Street, navaja suiza y, con dos vinos, hacker con abuela». Sin fracciones: los temas no van a partes iguales. */
export function tituloGracioso({ temas }: Pick<Respuestas, "temas">): string {
  const [uno, dos, tres] = temas.map((t) => PERSONAJE[t]!);
  const frase = tres ? `${uno}, ${dos} y, con dos vinos, ${tres}` : dos ? `${uno} de día, ${dos} de noche` : `aspirante a ${uno}`;
  return frase[0].toUpperCase() + frase.slice(1);
}

const REMATE: Record<Respuestas["nivel"], string> = {
  nada: "El primero se lee casi solo. Los demás te necesitan a ti.",
  algo: "Empiezan de cañas y acaban pidiéndote explicaciones.",
  bastante: "Del aperitivo al chuletón.",
  mucho: "Suben hasta donde no llegan los resúmenes.",
};

/** «20 libros: finanzas técnicas + tecnología + arte. Del aperitivo al chuletón.» */
export function detalleDe({ temas, nivel }: Pick<Respuestas, "temas" | "nivel">, cuantos: number): string {
  const nombres = temas.map((t) => TEMAS.find((x) => x.id === t)!.nombre.toLowerCase());
  return `${cuantos} libros: ${nombres.join(" + ")}. ${REMATE[nivel]}`;
}

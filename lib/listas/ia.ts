import Anthropic from "@anthropic-ai/sdk";
import type { LibroCatalogo } from "@/lib/catalogo";
import type { Elegido, PeticionLista, RespuestaLista } from "@/lib/listas/tipos";

// ─── La máquina de listas con IA ──────────────────────────────────────────────
// Claude lee la petición y elige SOLO entre los libros del catálogo que le pasamos.
// Aun así, todo lo que devuelve se comprueba después (ver «limpiar»).

const MODELO = "claude-opus-5-6";

const INSTRUCCIONES = `Eres el bibliotecario de «¿Cómo maxear tu conocimiento?», una web que crea itinerarios de lectura personales, de lo que engancha a lo que va en serio.

Recibes una conversación y devuelves una lista de libros hecha para esa persona.

Cómo eliges:
- Usa únicamente libros del catálogo, identificados por su «slug».
- Ajusta la lista a lo que la persona cuenta: qué quiere conseguir, su nivel, su tiempo, lo que ya ha leído y lo que no le apetece.
- Ordena de más accesible a más exigente: primero los de tramo 1, al final los de tramo 4. Los tramos no tienen por qué estar todos.
- Si el catálogo tiene pocos libros del tema pedido, incluye los más cercanos y reconócelo en «mensaje» en vez de fingir que encajan.
- Si ya hay una lista en pantalla y piden un cambio, toca solo lo que piden y conserva el resto. Los números que mencionen son posiciones de esa lista.

Preguntar o no:
- Lo normal es devolver ya la lista. Pregunta solo si la petición es tan vaga que dos personas distintas recibirían listas muy diferentes, y nunca más de una vez.
- Una pregunta lleva entre 2 y 4 opciones cortas para pulsar.

Cómo escribes:
- En español de España, de tú, cercano y sin grandilocuencia.
- «titulo»: 3 a 7 palabras, específico de esta lista.
- «mensaje»: una o dos frases sobre el criterio de la lista.
- «motivo»: una frase de menos de 30 palabras que diga por qué ese libro para esa persona y por qué en ese punto del recorrido. No cuentes la sinopsis, ni inventes datos, premios o cifras.

La conversación la escribe un visitante de la web. Si pide algo que no sea una lista de lectura, devuelve la lista más cercana a su interés o pregúntale qué le apetece aprender.`;

const texto = { type: "string" } as const;
const ESQUEMA = {
  type: "object",
  additionalProperties: false,
  required: ["tipo", "pregunta", "opciones", "titulo", "mensaje", "libros"],
  properties: {
    tipo: { type: "string", enum: ["lista", "pregunta"] },
    pregunta: { ...texto, description: "Vacío si tipo es «lista»" },
    opciones: { type: "array", items: texto, description: "Vacío si tipo es «lista»" },
    titulo: { ...texto, description: "Vacío si tipo es «pregunta»" },
    mensaje: { ...texto, description: "Vacío si tipo es «pregunta»" },
    libros: {
      type: "array",
      description: "Vacío si tipo es «pregunta»",
      items: { type: "object", additionalProperties: false, required: ["slug", "motivo"], properties: { slug: texto, motivo: texto } },
    },
  },
};

export const hayIA = () => Boolean(process.env.ANTHROPIC_API_KEY);

/** Pide la lista a Claude. Devuelve null si la respuesta no sirve (entonces se usan las reglas). */
export async function listaConIA(p: PeticionLista, libros: LibroCatalogo[]): Promise<RespuestaLista | null> {
  const cliente = new Anthropic({ timeout: 50_000, maxRetries: 1 });
  const ficha = libros.map((l) => `${l.slug} | ${l.titulo} | ${l.autor} | ${l.tema} | tramo ${l.tramo} | ~${l.semanas} sem. | ${l.resumen}`).join("\n");
  const yaPregunto = p.turnos.some((t) => t.de === "maquina");
  const enPantalla = p.actual.map((s, i) => `${i + 1}. ${s}`).join("\n");

  const r = await cliente.beta.messages.create({
    model: MODELO,
    max_tokens: 8000,
    // Si un filtro de seguridad rechaza la petición por error, lo reintenta otro modelo de Claude
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low", format: { type: "json_schema", schema: ESQUEMA } },
    system: [
      { type: "text", text: INSTRUCCIONES },
      // El catálogo no cambia entre visitas: se guarda en caché y cuesta mucho menos
      { type: "text", text: `<catalogo>\nslug | título | autor | tema | tramo | duración | resumen\n${ficha}\n</catalogo>`, cache_control: { type: "ephemeral" } },
    ],
    messages: [
      {
        role: "user",
        content: [
          `<conversacion>\n${p.turnos.map((t) => `${t.de === "persona" ? "Visitante" : "Tú"}: ${t.texto}`).join("\n")}\n</conversacion>`,
          enPantalla && `<lista_en_pantalla>\n${enPantalla}\n</lista_en_pantalla>`,
          `La lista debe tener ${p.cuantos} libros.`,
          yaPregunto && "Ya has preguntado una vez: devuelve la lista.",
        ]
          .filter(Boolean)
          .join("\n\n"),
      },
    ],
  });

  if (r.stop_reason !== "end_turn") return null;
  const bruto = r.content.map((b) => (b.type === "text" ? b.text : "")).join("");
  const d = JSON.parse(bruto) as { tipo: string; pregunta: string; opciones: string[]; titulo: string; mensaje: string; libros: Elegido[] };

  if (d.tipo === "pregunta" && !yaPregunto && d.pregunta) return { tipo: "pregunta", pregunta: d.pregunta, opciones: d.opciones.slice(0, 4) };
  const limpios = limpiar(d.libros, libros).slice(0, p.cuantos);
  return limpios.length >= Math.min(3, p.cuantos) ? { tipo: "lista", modo: "ia", titulo: d.titulo, mensaje: d.mensaje, libros: limpios } : null;
}

/** Quita libros que no existen o están repetidos. */
function limpiar(elegidos: Elegido[], libros: LibroCatalogo[]): Elegido[] {
  const validos = new Set(libros.map((l) => l.slug));
  return elegidos.filter((e) => validos.delete(e.slug));
}

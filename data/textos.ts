// ─── Los textos de la app ─────────────────────────────────────────────────────
// Para cambiar una frase basta con tocar este archivo. Tono: vacile seco, sin insultar a quien lee.
// Otros textos: preguntas del formulario → lib/listas/respuestas.ts y components/Formulario.tsx;
// nombres de los tramos → data/tramos.ts; titulares → lib/listas/titulos.ts; resumen → lib/listas/resumen.ts.

export const TEXTOS = {
  fraseSuperior: "Maxear el conocimiento, sin gurús",
  listaDeLaCasa: "52 libros. El calendario lo pones tú.",
  imagenAlCompartir: "Más de 1.400 libros · Cero gurús",

  acciones: {
    compartir: "Compartir",
    barajar: "Barajar",
    barajarNota: "Otros libros, mismas manías",
    empezar: "Empezar de nuevo",
    empezarMovil: "De nuevo",
    crear: "Crear mi lista",
  },

  // Cada opción: [nombre, nota]
  menuCompartir: {
    titulo: "Presume de lista",
    enlace: ["Copiar enlace", "Para mandarlo sin que te lo pidan"],
    enlaceCopiado: ["Enlace copiado", "Pégalo donde más envidia dé"],
    enlaceMal: ["No me deja copiarlo", "Cópialo de la barra de arriba"],
    imagen: ["Compartir captura", "Todas las portadas, cero páginas leídas"],
    pdf: ["Descargar en PDF", "Con enlaces para buscar cada libro"],
  },

  ficha: {
    etiqueta: "Por qué te toca",
    primero: "Va primero para que no huyas.",
    ultimo: "Va el último porque de entrada te habría echado.",
    tienda: "Buscar en",
  },

  resumen: {
    seleccion: {
      titulo: "Elegidos para gastarse, no para posar",
      texto: "Hay libros que se compran para que salgan en la foto. Estos son para subrayarlos, doblarles las esquinas y mancharlos de café. Cada uno te deja algo que no cabe en un resumen de internet.",
      prueba: "La prueba:",
    },
    orden: {
      titulo: "Coge carrerilla",
      texto: "Nadie se estrena en el gimnasio con la barra de cien kilos. Aquí tampoco: primero le coges el gusto y luego le metes peso.",
      boton: "Empezar por el primero",
    },
  },

  portada: {
    sinDecidir: "Prefiero no decidir nada",
    sinDecidirNota: "Dame los 52 de la casa",
  },

  volver: "Inicio",

  estados: {
    creando: "Quitándole el polvo a tus libros…",
    colocando: "Colocando tus libros…",
    barajando: "Barajando…",
    todoVisto: "Ya los has visto todos. Toca repetir, como en Navidad.",
    errorBarajar: "Se me han caído las cartas. Prueba otra vez.",
    errorLista: "La lista no ha salido. Mira tu conexión y vuelve a elegir.",
    preparandoImagen: "Peinando los libros para la foto…",
    errorImagen: "La imagen se ha puesto tímida. Prueba con el enlace o el PDF.",
    preparandoPdf: "Preparando el PDF…",
    errorPdf: "El PDF se ha atascado. Prueba otra vez.",
    listaVacia: "Aquí no hay libros. Ni aquí ni en tu mesilla.",
  },
} as const;

// Libros en los que no se bromea con su puesto en la lista (guerras, Holocausto, enfermedad, textos sagrados).
export const SOBRIOS = new Set([
  "el-hombre-en-busca-de-sentido", "la-noche", "maus", "diario-de-ana-frank", "si-esto-es-un-hombre", "calle-este-oeste", "just-mercy",
  "el-emperador-de-todos-los-males", "la-enfermedad-y-sus-metaforas", "el-cuerpo-lleva-la-cuenta", "la-muerte-de-ivan-ilich",
  "voces-de-chernobil", "la-guerra-no-tiene-rostro-de-mujer", "la-gran-hambruna-en-la-china-de-mao", "archipielago-gulag", "stalingrado",
  "berlin-la-caida-1945", "la-guerra-civil-espanola", "la-segunda-guerra-mundial", "los-canones-de-agosto", "sonambulos", "postguerra",
  "a-sangre-y-fuego", "tierras-de-sangre", "koba-el-temible", "los-condenados-de-la-tierra", "hitler", "the-rise-and-fall-of-the-third-reich", "los-origenes-del-totalitarismo",
  "los-surcos-del-azar", "arrugas", "ante-todo-no-hagas-dano", "el-ultimo-dia-de-un-condenado", "los-girasoles-ciegos", "vida-y-destino", "beloved", "la-biblia", "el-coran", "dhammapada", "bhagavad-gita", "popol-vuh",
]);

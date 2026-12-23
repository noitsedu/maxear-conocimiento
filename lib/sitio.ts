// Datos generales de la web, usados en los metadatos para compartir (X, WhatsApp, LinkedIn…).

/**
 * Dirección pública de la web, siempre absoluta (https://…), para que las imágenes de las
 * tarjetas funcionen. Orden: SITIO_URL (si la defines en Vercel, p. ej. al tener dominio propio)
 * → dominio de producción que pone Vercel automáticamente → localhost mientras desarrollas.
 */
export const URL_SITIO = new URL(
  process.env.SITIO_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
);

export const TITULO = "¿Cómo maxear tu conocimiento?";
export const DESCRIPCION = "Contesta a seis preguntas y llévate una lista que sí vas a leer: por dónde empezar, qué va después y por qué.";

/** Tu usuario de X (con @). Vacío = no se añade la etiqueta twitter:site. */
export const USUARIO_X = "";

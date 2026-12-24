# ¿Cómo maxear tu conocimiento?

Contesta a seis preguntas y llévate una lista de libros que sí vas a leer: por dónde empezar, qué va después y por qué.

Más de 1.400 libros de 31 temas, en una estantería 3D hecha solo con CSS. Sin registro, sin base de datos y sin IA:
cada lista vive en su propia dirección, así que se comparte copiando el enlace.

## Ver la web en tu ordenador

Necesitas [Node.js](https://nodejs.org).

```bash
npm install   # solo la primera vez
npm run dev
```

Después abre http://localhost:3000.

## Qué tocar para cambiar cada cosa

| Quiero cambiar… | Archivo |
|---|---|
| La tienda donde se compran los libros | `lib/compra.ts` |
| Los textos de la web (botones, avisos, menús) | `data/textos.ts` |
| El título y la descripción al compartir | `lib/sitio.ts` |
| Los libros (un archivo por tema, una línea por libro) | `data/catalogo/*.txt` y después `node scripts/crear-catalogo.mjs` |
| La lista fija de los 52 | `data/libros.json` |
| Las preguntas del formulario | `lib/listas/respuestas.ts` |
| Cómo se eligen los libros | `lib/listas/elegir.ts` |
| Colores y tipografías | `app/globals.css` |

Después de tocar libros, portadas o colores: `npm run comprobar`.

## Cambiar una portada

1. Guarda la imagen como `public/portadas/<slug>.jpg`. El *slug* es el final de la dirección del libro: `/libro/<slug>`.
2. Ejecuta `node scripts/colores-portadas.mjs` para recalcular los colores del lomo.

## Publicar

Cada cambio que llega a la rama `main` se publica solo en Vercel en un par de minutos.

Con dominio propio, añade en Vercel la variable `SITIO_URL` (por ejemplo `https://midominio.com`) para que las tarjetas al compartir usen esa dirección.

## Licencia

El código es abierto, con [licencia MIT](LICENSE): puedes usarlo y modificarlo si mantienes el aviso de autoría.

La licencia **no incluye las portadas** (`public/portadas/`). Las portadas pertenecen a sus editoriales y se muestran solo para identificar cada libro.
Si alguna editorial lo solicita, se retira la imagen.

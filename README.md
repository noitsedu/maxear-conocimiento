# ¿Cómo maxear tu conocimiento?

52 libros, uno por semana. Entra por curiosidad y sal pensando distinto.

Una estantería 3D con un itinerario de lectura en cuatro tramos —de lo que engancha a lo que va en serio—,
una ficha para cada libro y cinco rutas temáticas para saber por dónde empezar.

## Ver la web en tu ordenador

```bash
npm install   # solo la primera vez
npm run dev
```

Después abre http://localhost:3000.

## Dónde está cada cosa

| Qué | Dónde |
|---|---|
| Los 52 libros (orden, tramo, semanas) | `data/libros.json` |
| Textos de cada ficha (de qué va, gancho y venta) | `data/fichas.json` |
| Rutas de «¿Por dónde empiezo?» | `data/rutas.json` |
| Portadas | `public/portadas/<slug>.jpg` (procedencia en `data/portadas.json`) |
| Estantería 3D | `components/Estanteria3D.tsx` y `components/Libro3D.tsx` |
| Ficha del libro | `components/FichaLibro.tsx` |
| Colores y tipografías | `app/globals.css` |

## Cambiar o añadir una portada

1. Guarda la imagen como `public/portadas/<slug>.jpg`.
2. Ejecuta `node scripts/colores-portadas.mjs` para recalcular los colores del lomo.

## Aviso

Las portadas pertenecen a sus editoriales y se muestran solo para identificar cada libro.
Si alguna editorial lo solicita, se retira la imagen.

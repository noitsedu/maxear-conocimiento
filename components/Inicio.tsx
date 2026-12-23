import Maquina, { type Lista } from "@/components/Maquina";
import rutasDatos from "@/data/rutas.json";
import { fichaDe } from "@/lib/fichas";
import { libros } from "@/lib/libros";
import { aspectoDe } from "@/lib/portadas";

// Página principal. La usan «/», «/libro/<slug>» (con ese libro abierto) y «/lista» (con una lista compartida).
export default function Inicio({ slugAbierto, compartida }: { slugAbierto?: string; compartida?: Lista }) {
  // Cada libro con su aspecto físico (portada y colores del lomo) y el texto de su ficha
  const items = libros.map((libro) => ({ libro, aspecto: aspectoDe(libro), ficha: fichaDe(libro.slug) }));
  const inicial = slugAbierto ? items.findIndex((it) => it.libro.slug === slugAbierto) : -1;
  // Rutas de lectura con la posición de cada libro en la estantería
  const rutas = rutasDatos.map(({ libros: slugs, ...r }) => ({
    ...r,
    indices: slugs.map((s) => {
      const i = items.findIndex((it) => it.libro.slug === s);
      if (i < 0) throw new Error(`data/rutas.json: el libro «${s}» no existe en data/libros.json`);
      return i;
    }),
  }));

  return (
    <main className="flex min-h-screen flex-col items-center pt-7 sm:pt-9">
      <Maquina items={items} rutas={rutas} inicial={inicial >= 0 ? inicial : undefined} compartida={compartida} />

      {/* Pie */}
      <footer className="mt-auto w-full px-6 pt-14 pb-8">
        <p className="mx-auto max-w-[60ch] border-t border-linea pt-5 text-center text-[13px] leading-relaxed text-pretty text-tinta-2">
          Algunas de estas obras, por su extensión y densidad, no se pueden leer en una semana, y tampoco deberían leerse así. No
          pasa nada: el objetivo no es correr, sino aprender, que es muy distinto. Tómate el tiempo que cada una necesite.
        </p>
      </footer>
    </main>
  );
}

import Estanteria3D from "@/components/Estanteria3D";
import rutasDatos from "@/data/rutas.json";
import { fichaDe } from "@/lib/fichas";
import { libros } from "@/lib/libros";
import { aspectoDe } from "@/lib/portadas";

// Página principal. La usan «/» y «/libro/<slug>» (esta última, con ese libro ya abierto).
export default function Inicio({ slugAbierto }: { slugAbierto?: string }) {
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
    <main className="flex min-h-screen flex-col items-center pt-8 sm:pt-11">
      {/* Cabecera */}
      <header className="px-6 text-center">
        <h1 className="text-[38px] leading-[1.05] font-semibold tracking-[-0.035em] text-balance text-tinta sm:text-[56px]">
          ¿Cómo maxear tu conocimiento?
        </h1>
        <p className="mx-auto mt-3 max-w-[34ch] text-[17px] leading-snug tracking-[-0.01em] text-balance text-tinta-2 sm:text-[21px]">
          52 libros, uno por semana. Entra por curiosidad y sal pensando distinto.
        </p>
      </header>

      <div className="mt-6 w-full sm:mt-7">
        <Estanteria3D items={items} inicial={inicial >= 0 ? inicial : undefined} rutas={rutas} />
      </div>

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

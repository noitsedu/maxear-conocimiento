import Link from "next/link";

// Lo que comparten todas las páginas menos la portada: enlace al inicio arriba y aviso abajo.
export default function Marco({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col items-center pt-4 sm:pt-5">
      <Link href="/" className="flex min-h-11 items-center rounded-full px-4 text-[14px] font-semibold tracking-[-0.01em] text-tinta-2 transition outline-none hover:text-tinta focus-visible:outline-2 focus-visible:outline-tinta">
        ¿Cómo maxear tu conocimiento?
      </Link>
      {children}
      <footer className="mt-auto w-full px-6 pt-14 pb-8">
        <p className="mx-auto max-w-[60ch] border-t border-linea pt-5 text-center text-[13px] leading-relaxed text-pretty text-tinta-2">
          Algunas de estas obras, por su extensión y densidad, no se pueden leer en una semana, y tampoco deberían leerse así. No
          pasa nada: el objetivo no es correr, sino aprender, que es muy distinto. Tómate el tiempo que cada una necesite.
        </p>
      </footer>
    </main>
  );
}

import Link from "next/link";
import { TEXTOS } from "@/data/textos";

// Lo que comparten todas las páginas menos la portada: el botón para volver al inicio
// (siempre a la vista, arriba a la izquierda) y la frase de la casa.
export default function Marco({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col items-center pt-4 pb-10 sm:pt-5">
      <div className="mb-2 flex min-h-11 w-full items-center justify-end px-4 sm:justify-center">
        <Link
          href="/"
          className="fixed top-4 left-4 z-[160] flex min-h-11 items-center gap-1 rounded-full border border-linea bg-mando/80 pr-4 pl-3 text-[15px] font-semibold text-tinta shadow-[0_8px_24px_-12px_rgb(0_0_0/.35)] backdrop-blur-xl backdrop-saturate-150 transition outline-none hover:bg-mando focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta active:scale-95 sm:top-5 sm:left-6"
        >
          <svg aria-hidden width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 5l-7 7 7 7" />
          </svg>
          {TEXTOS.volver}
        </Link>
        <p className="text-[13px] font-semibold tracking-[-0.01em] text-tinta-2 sm:text-[14px]">{TEXTOS.fraseSuperior}</p>
      </div>
      {children}
    </main>
  );
}

import Link from "next/link";
import { TEXTOS } from "@/data/textos";

// Lo que comparten todas las páginas menos la portada: el enlace al inicio, arriba.
export default function Marco({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col items-center pt-4 pb-10 sm:pt-5">
      <Link href="/" className="flex min-h-11 items-center rounded-full px-4 text-[14px] font-semibold tracking-[-0.01em] text-tinta-2 transition outline-none hover:text-tinta focus-visible:outline-2 focus-visible:outline-tinta">
        {TEXTOS.fraseSuperior}
      </Link>
      {children}
    </main>
  );
}

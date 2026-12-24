import Image from "next/image";
import Link from "next/link";
import { TEXTOS } from "@/data/textos";
import { aItems, porSlugs } from "@/lib/catalogo";

// «Prefiero no decidir nada»: lleva a los 52 de la casa. Las tres portadas se abren en abanico
// al pasar el ratón o al llegar con el teclado, y todo el botón se hunde un poco al pulsar.

const ABANICO = [
  { slug: "meditaciones", clase: "-rotate-6 -translate-x-2 group-hover:-rotate-12 group-hover:-translate-x-4 group-focus-visible:-rotate-12 group-focus-visible:-translate-x-4" },
  { slug: "cien-anos-de-soledad", clase: "rotate-6 translate-x-2 group-hover:rotate-12 group-hover:translate-x-4 group-focus-visible:rotate-12 group-focus-visible:translate-x-4" },
  { slug: "1984", clase: "group-hover:-translate-y-2 group-focus-visible:-translate-y-2" },
];

export default function BotonSinDecidir() {
  const portadas = aItems(porSlugs(ABANICO.map((a) => a.slug)));
  return (
    <Link
      href="/los-52"
      className="group flex w-full max-w-[460px] items-center gap-8 rounded-[26px] border border-linea bg-mando py-4 pr-5 pl-8 shadow-[0_18px_44px_-28px_rgb(0_0_0/.5)] transition duration-300 ease-libro outline-none hover:border-tinta-2 hover:shadow-[0_26px_54px_-28px_rgb(0_0_0/.6)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta active:scale-[0.98]"
    >
      <span aria-hidden className="relative h-[74px] w-[50px] shrink-0">
        {portadas.map(({ libro, aspecto }, i) => (
          <span key={libro.slug} className={`absolute inset-0 overflow-hidden rounded-[3px] shadow-[0_6px_14px_-5px_rgb(0_0_0/.5)] transition-transform duration-500 ease-libro motion-reduce:transition-none ${ABANICO[i].clase}`}>
            {aspecto.portada && <Image src={aspecto.portada} alt="" fill sizes="50px" className="object-cover" />}
          </span>
        ))}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[17px] leading-tight font-semibold text-balance tracking-[-0.01em] text-tinta sm:text-[19px]">{TEXTOS.portada.sinDecidir}</span>
        <span className="mt-1 block text-[15px] leading-snug text-tinta-2">{TEXTOS.portada.sinDecidirNota}</span>
      </span>
      <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-tinta-2 transition-transform duration-300 ease-libro group-hover:translate-x-1 motion-reduce:transition-none">
        <path d="M9 5l7 7-7 7" />
      </svg>
    </Link>
  );
}

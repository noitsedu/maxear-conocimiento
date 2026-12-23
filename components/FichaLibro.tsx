"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef } from "react";
import PortadaProvisional from "@/components/PortadaProvisional";
import { tramos } from "@/data/tramos";
import { enlacesDeCompra } from "@/lib/compra";
import type { Ficha } from "@/lib/fichas";
import type { AspectoLibro } from "@/lib/portadas";
import type { Libro } from "@/lib/tipos";

// Ficha de un libro a pantalla completa, al estilo de Apple Books.
//
// Animación propia: la portada «sale» de la estantería y vuela hasta su sitio en la ficha
// (enderezándose), mientras el fondo aparece por detrás y el texto llega desde un lado.
// Al cerrar, la portada vuelve volando a la estantería y el fondo se desvanece.

type Rect = { left: number; top: number; width: number; height: number };

type Props = {
  libro: Libro;
  aspecto: AspectoLibro;
  ficha: Ficha;
  motivo?: string; // por qué está en la lista de esta persona
  origen: Rect | null; // dónde estaba la portada en la estantería (null = sin animación)
  cerrando: boolean;
  alTerminarCierre: () => void;
  alPedirCierre: () => void;
  sinMovimiento: boolean;
};

const INCLINACION = 4; // la misma inclinación que el libro en la estantería
const CURVA = "cubic-bezier(0.32, 0.72, 0, 1)"; // arranque decidido y llegada muy suave

/** Transformación que lleva la portada desde su sitio en la ficha hasta «origen» (la estantería). */
function haciaOrigen(el: HTMLElement, origen: Rect) {
  const r = el.getBoundingClientRect();
  const dx = origen.left - r.left;
  const dy = origen.top - r.top;
  const sx = origen.width / r.width;
  const sy = origen.height / r.height;
  return `translate(${dx}px, ${dy}px) scale(${sx}, ${sy}) rotate(-${INCLINACION}deg)`;
}

export default function FichaLibro({ libro, aspecto, ficha, motivo, origen, cerrando, alTerminarCierre, alPedirCierre, sinMovimiento }: Props) {
  const fondo = useRef<HTMLDivElement>(null);
  const desplazable = useRef<HTMLDivElement>(null);
  const portada = useRef<HTMLDivElement>(null);
  const texto = useRef<HTMLDivElement>(null);
  const cerrar = useRef<HTMLButtonElement>(null);

  // ── Apertura ──────────────────────────────────────────────────────────────
  useLayoutEffect(() => {
    desplazable.current?.scrollTo(0, 0);
    cerrar.current?.focus({ preventScroll: true });
    const p = portada.current;
    if (sinMovimiento || !origen || !p) return;

    // 1) El fondo aparece por detrás (se sigue viendo la estantería un instante)
    fondo.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 520, easing: "ease-out", fill: "both" });
    // 2) La portada vuela desde la estantería hasta su sitio
    p.style.transformOrigin = "0 0";
    p.animate([{ transform: haciaOrigen(p, origen) }, { transform: "none" }], { duration: 900, easing: CURVA, fill: "both" });
    // 3) El texto llega desde la derecha, pieza a pieza
    texto.current?.querySelectorAll<HTMLElement>("[data-llega]").forEach((el, i) =>
      el.animate([{ transform: "translateX(32px)", opacity: 0 }, { transform: "none", opacity: 1 }], {
        duration: 700,
        delay: 360 + i * 60,
        easing: CURVA,
        fill: "both",
      }),
    );
  }, [libro.slug]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Cierre ────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!cerrando) return;
    const p = portada.current;
    if (sinMovimiento || !origen || !p) {
      alTerminarCierre();
      return;
    }
    texto.current?.querySelectorAll<HTMLElement>("[data-llega]").forEach((el) => {
      el.getAnimations().forEach((a) => a.cancel());
      el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: "ease-in", fill: "both" });
    });
    fondo.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 480, delay: 220, easing: "ease-in-out", fill: "both" });
    p.getAnimations().forEach((a) => a.cancel());
    p.style.transformOrigin = "0 0";
    const vuelta = p.animate([{ transform: "none" }, { transform: haciaOrigen(p, origen) }], { duration: 720, easing: CURVA, fill: "both" });
    // Se cierra al acabar la animación o, si el navegador la ha pausado (pestaña en segundo plano), por tiempo
    const terminar = () => {
      clearTimeout(seguro);
      vuelta.onfinish = null;
      alTerminarCierre();
    };
    const seguro = setTimeout(terminar, 1000);
    vuelta.onfinish = terminar;
    return () => clearTimeout(seguro);
  }, [cerrando]); // eslint-disable-line react-hooks/exhaustive-deps

  // Esc para cerrar y la página de detrás sin scroll mientras está abierta
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") alPedirCierre();
    };
    window.addEventListener("keydown", tecla);
    const html = document.documentElement;
    const antes = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", tecla);
      html.style.overflow = antes;
    };
  }, [alPedirCierre]);

  const etiqueta = `${String(libro.n).padStart(2, "0")} · ${tramos[libro.tramo].nombre}`;

  return (
    <div role="dialog" aria-modal="true" aria-label={libro.titulo} className="fixed inset-0 z-[200]">
      {/* Fondo de la ficha */}
      <div ref={fondo} className="absolute inset-0 bg-fondo" />

      {/* Cerrar: botón flotante de cristal */}
      <button
        ref={cerrar}
        type="button"
        onClick={alPedirCierre}
        className="fixed top-5 right-5 z-10 flex items-center gap-1.5 rounded-full border border-linea bg-pista px-4 py-2 text-[15px] font-semibold text-tinta shadow-[0_8px_24px_-10px_rgb(0_0_0/.35)] backdrop-blur-2xl backdrop-saturate-150 transition outline-none hover:bg-mando focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta active:scale-95 sm:top-7 sm:right-7"
      >
        <svg aria-hidden width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
        Cerrar
      </button>

      <div ref={desplazable} className="absolute inset-0 overflow-y-auto overscroll-contain">
        <div className="mx-auto grid max-w-[1120px] grid-cols-1 items-start gap-10 px-6 pt-20 pb-24 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16 md:pt-24">
          {/* Portada: en ordenador se queda fija a la izquierda mientras lees */}
          <div className="flex justify-center md:sticky md:top-24">
            <div
              ref={portada}
              className="relative overflow-hidden rounded-[4px] shadow-[0_40px_80px_-30px_rgb(0_0_0/.55),0_12px_28px_-12px_rgb(0_0_0/.3)]"
              style={{ height: "min(56vh, 540px)", aspectRatio: String(aspecto.aspecto) }}
            >
              {aspecto.portada ? (
                <Image src={aspecto.portada} alt={`Portada de «${libro.titulo}»`} fill sizes="(min-width: 768px) 380px, 70vw" className="object-cover" priority />
              ) : (
                <PortadaProvisional libro={libro} aspecto={aspecto} />
              )}
              {/* Pliegue del lomo, como en un libro de verdad */}
              <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgb(0_0_0/.25),rgb(255_255_255/.14)_1.5%,rgb(0_0_0/.05)_3.5%,transparent_9%)]" />
            </div>
          </div>

          {/* Texto */}
          <div ref={texto} className="max-w-[620px] md:pt-4">
            <p data-llega className="text-[13px] font-semibold tracking-[0.06em] text-tinta-2 uppercase">
              {etiqueta}
            </p>
            <h1 data-llega className="mt-3 font-serif text-[36px] leading-[1.06] font-bold tracking-[-0.015em] text-balance text-tinta sm:text-[48px]">
              {libro.titulo}
            </h1>
            <p data-llega className="mt-3 text-[17px] text-tinta-2 sm:text-[19px]">
              {libro.autor}
            </p>
            {ficha.subtitulo && (
              <p data-llega className="mt-7 text-[20px] leading-snug font-medium tracking-[-0.015em] text-balance text-tinta sm:text-[22px]">
                {ficha.subtitulo}
              </p>
            )}

            {/* En una lista a medida: por qué este libro, y por qué en este punto */}
            {motivo && (
              <div data-llega className="mt-7 rounded-[20px] bg-pista px-5 py-4">
                <p className="text-[13px] font-semibold text-tinta-2">Por qué está en tu lista</p>
                <p className="mt-1 text-[17px] leading-snug text-pretty text-tinta">{motivo}</p>
              </div>
            )}

            {/* Dónde comprarlo */}
            <div data-llega className="mt-7 flex flex-wrap items-center gap-2.5">
              {enlacesDeCompra(libro).map(({ tienda, url }) => (
                <a
                  key={tienda}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="flex min-h-11 items-center rounded-full border border-linea bg-mando px-5 text-[15px] font-semibold text-tinta shadow-[0_4px_14px_-8px_rgb(0_0_0/.3)] transition outline-none hover:bg-pista focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta active:scale-[0.97]"
                >
                  Buscar en {tienda}
                </a>
              ))}
            </div>

            {/* Cuerpo en serif, como la página de un libro */}
            <div className="mt-8 border-t border-linea pt-8 font-serif text-[19px] leading-[1.65] text-tinta/90 sm:text-[20px]">
              {ficha.texto.length ? (
                <>
                  {ficha.texto.map((p, i) => (
                    <p key={i} data-llega className="mb-5 text-pretty">
                      {p}
                    </p>
                  ))}
                  {/* Por qué leerlo: el gancho destacado y después el texto de venta */}
                  {ficha.gancho && (
                    <p data-llega className="mt-9 mb-4 text-[23px] leading-[1.3] font-semibold tracking-[-0.01em] text-balance text-tinta sm:text-[26px]">
                      {ficha.gancho}
                    </p>
                  )}
                  {ficha.venta && (
                    <p data-llega className="mb-5 text-pretty">
                      {ficha.venta}
                    </p>
                  )}
                </>
              ) : (
                <p data-llega className="text-tinta-2 italic">
                  Texto pendiente.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

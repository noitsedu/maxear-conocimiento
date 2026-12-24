"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { TEXTOS } from "@/data/textos";
import MenuCompartir from "@/components/MenuCompartir";

// Los tres botones de una lista: compartirla, barajar (otros libros,
// mismas respuestas) y empezar de nuevo. Solo «Barajar» lleva nota: es el único que no se explica solo.

const T = TEXTOS.acciones;
const MAX_VISTOS = 250; // para que la petición no se haga enorme

const BOTON =
  "flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-linea bg-pista px-3 text-[14px] font-semibold whitespace-nowrap text-tinta transition outline-none hover:bg-mando focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta active:scale-[0.97] disabled:opacity-50 sm:px-5 sm:text-[15px]";
const NOTA = "mt-1.5 px-1 text-center max-sm:-mx-16 text-[12px] leading-[1.3] text-balance text-tinta-2 sm:text-[13px]";

const Icono = ({ d, gira }: { d: string; gira?: boolean }) => (
  <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 max-[419px]:hidden ${gira ? "motion-safe:animate-spin" : ""}`}>
    <path d={d} />
  </svg>
);

export default function AccionesLista({ respuestas, consulta, titulo }: { respuestas: string; consulta: string; titulo: string }) {
  const router = useRouter();
  const [barajando, cambiar] = useTransition();
  const [nota, setNota] = useState<string>(T.barajarNota);
  const [compartiendo, setCompartiendo] = useState(false);

  // Otros libros con las mismas respuestas. «no» son los ya vistos en esta visita (del más antiguo al
  // más reciente), para que no vuelvan hasta que se acaben los nuevos.
  const barajar = () =>
    cambiar(async () => {
      const ahora = (new URLSearchParams(consulta).get("l") ?? "").split(",");
      const clave = `vistos:${respuestas}`;
      let vistos: string[] = [];
      try {
        vistos = JSON.parse(sessionStorage.getItem(clave) ?? "[]");
      } catch {} // sin almacenamiento, se evita solo la lista actual
      vistos = [...vistos.filter((s) => !ahora.includes(s)), ...ahora].slice(-MAX_VISTOS);
      try {
        sessionStorage.setItem(clave, JSON.stringify(vistos));
      } catch {}
      const res = await fetch(`/api/lista?${respuestas}&no=${vistos.join(",")}`).catch(() => null);
      const { url, todoVisto } = res?.ok ? await res.json() : {};
      setNota(!url ? TEXTOS.estados.errorBarajar : todoVisto ? TEXTOS.estados.todoVisto : T.barajarNota);
      if (url) router.push(url);
    });

  return (
    <div className={`mt-5 grid w-full gap-2 px-3 sm:gap-4 ${respuestas ? "max-w-[620px] grid-cols-3" : "max-w-[420px] grid-cols-2"}`}>
      <div>
        <button type="button" onClick={() => setCompartiendo(true)} aria-haspopup="dialog" className={BOTON}>
          <Icono d="M12 15V4M8 7.5L12 3.5l4 4M6 11H5v9h14v-9h-1" />
          {T.compartir}
        </button>
      </div>
      {respuestas && (
        <div>
          <button type="button" onClick={barajar} disabled={barajando} aria-describedby="nota-barajar" className={BOTON}>
            <Icono d="M3 7h3.5c5 0 6 10 11 10H21M3 17h3.5c1.6 0 2.8-1 3.8-2.5M13.2 9.5C14.300 8 15.600 7 17.500 7H21M18 4l3 3-3 3M18 14l3 3-3 3" />
            {barajando ? TEXTOS.estados.barajando : T.barajar}
          </button>
          <p id="nota-barajar" aria-live="polite" className={NOTA}>
            {nota}
          </p>
        </div>
      )}
      <div>
        <Link href="/" className={BOTON}>
          <Icono d="M4 5v5h5M4.500 10a8 8 0 1 1-.4 4" />
          {respuestas ? (
            <>
              <span className="sm:hidden">{T.empezarMovil}</span>
              <span className="max-sm:hidden">{T.empezar}</span>
            </>
          ) : (
            T.crear
          )}
        </Link>
      </div>
      <MenuCompartir consulta={consulta} titulo={titulo} abierto={compartiendo} alCerrar={() => setCompartiendo(false)} />
    </div>
  );
}

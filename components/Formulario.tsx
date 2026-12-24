"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { comoParametros, DE_FICCION, GRUPOS, IDIOMAS, MAX_TEMAS, NIVELES, TAMANOS, TIEMPOS, TIPOS, type Respuestas } from "@/lib/listas/respuestas";
import type { CategoriaId } from "@/lib/tipos";

// El formulario de la portada: una pregunta por pantalla. Al terminar, lleva a la estantería.

type Opcion = { id: string; nombre: string; nota: string };
type Paso = { clave: "nivel" | "tipo" | "tiempo" | "idioma" | "cuantos"; pregunta: string; apunte: string; opciones: readonly Opcion[] };

const PASOS: Paso[] = [
  { clave: "tipo", pregunta: "¿Cómo quieres que te lo cuenten?", apunte: "Hay quien quiere el dato y hay quien quiere el cotilleo. Y luego está quien pide las dos cosas, y postre.", opciones: TIPOS },
  { clave: "nivel", pregunta: "Sinceramente, ¿cuánto lees?", apunte: "No se lo voy a contar a nadie. Es para no darte a Kant de desayuno.", opciones: NIVELES },
  { clave: "tiempo", pregunta: "¿Cuánto tiempo le vas a dedicar?", apunte: "El de verdad, no el de los propósitos de enero.", opciones: TIEMPOS },
  { clave: "idioma", pregunta: "¿En qué idioma leemos?", apunte: "Algunos de los mejores sobre finanzas y estadística solo están en inglés.", opciones: IDIOMAS },
  { clave: "cuantos", pregunta: "Última: ¿cuántos libros quieres?", apunte: "Van en orden: cada uno te prepara para el siguiente.", opciones: TAMANOS },
];

export default function Formulario() {
  const router = useRouter();
  const [paso, setPaso] = useState(0); // 0 = temas; después, las preguntas de PASOS
  const [temas, setTemas] = useState<CategoriaId[]>([]);
  const [dichas, setDichas] = useState<Partial<Record<Paso["clave"], string>>>({});
  const [estado, setEstado] = useState<"" | "creando" | "error">("");
  const titulo = useRef<HTMLHeadingElement>(null);

  // Si solo hay temas de novela, no se pregunta «¿novela o no ficción?»
  const pasos = temas.length && temas.every((t) => DE_FICCION.includes(t)) ? PASOS.filter((p) => p.clave !== "tipo") : PASOS;
  const total = pasos.length + 1;
  const actual = paso ? pasos[paso - 1] : null;

  // Al cambiar de pregunta, el foco va a ella (teclado y lectores de pantalla)
  const primera = useRef(true);
  useEffect(() => {
    if (primera.current) primera.current = false;
    else titulo.current?.focus();
  }, [paso]);

  const alternar = (id: CategoriaId) => setTemas((t) => (t.includes(id) ? t.filter((x) => x !== id) : t.length < MAX_TEMAS ? [...t, id] : t));

  const crear = async (r: typeof dichas) => {
    setEstado("creando");
    const respuestas = { temas, tipo: r.tipo ?? "mezcla", nivel: r.nivel, tiempo: r.tiempo, idioma: r.idioma, cuantos: Number(r.cuantos) } as Respuestas;
    try {
      const res = await fetch(`/api/lista?${comoParametros(respuestas)}`);
      const { url } = await res.json();
      if (!url) throw new Error();
      router.push(url);
    } catch {
      setEstado("error");
    }
  };

  const responder = (clave: Paso["clave"], id: string) => {
    const nuevas = { ...dichas, [clave]: id };
    setDichas(nuevas);
    if (paso < pasos.length) setPaso(paso + 1);
    else crear(nuevas);
  };

  return (
    <section aria-label="Crea tu lista" className="flex w-full max-w-[720px] flex-col items-center">
      {/* Avance */}
      <div className="flex h-11 w-full items-center justify-between">
        <button
          type="button"
          onClick={() => {
            setPaso(paso - 1);
            setEstado("");
          }}
          className={`-ml-3 flex min-h-11 items-center gap-1 rounded-full px-3 text-[15px] font-medium text-tinta-2 transition outline-none hover:text-tinta focus-visible:outline-2 focus-visible:outline-tinta ${paso ? "" : "invisible"}`}
        >
          <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 5l-7 7 7 7" />
          </svg>
          Atrás
        </button>
        <div role="progressbar" aria-label="Preguntas respondidas" aria-valuemin={0} aria-valuemax={total} aria-valuenow={paso} className="flex gap-1.5">
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className={`h-1.5 rounded-full transition-all duration-500 ease-libro motion-reduce:transition-none ${i === paso ? "w-6 bg-tinta" : i < paso ? "w-1.5 bg-tinta" : "w-1.5 bg-tinta-3"}`} />
          ))}
        </div>
      </div>

      <h2 ref={titulo} tabIndex={-1} className="mt-3 text-center font-serif text-[28px] leading-[1.12] font-semibold tracking-[-0.015em] text-balance text-tinta outline-none sm:text-[36px]">
        {actual?.pregunta ?? "¿Qué te gustaría entender de una vez?"}
      </h2>
      <p className="mt-2 max-w-[48ch] text-center text-[15px] leading-snug text-balance text-tinta-2 sm:text-[17px]">
        {actual?.apunte ?? `Elige hasta ${MAX_TEMAS} temas. Para ser experto en todo ya haremos otra lista.`}
      </p>

      {actual ? (
        <div key={actual.clave} className="mt-7 grid w-full gap-3 sm:grid-cols-2">
          {actual.opciones.map((o) => (
            <button
              key={o.id}
              type="button"
              disabled={estado === "creando"}
              onClick={() => responder(actual.clave, o.id)}
              aria-pressed={dichas[actual.clave] === o.id}
              className={`rounded-[22px] border bg-mando px-5 py-4 text-left shadow-[0_12px_30px_-24px_rgb(0_0_0/.5)] transition outline-none last:odd:sm:col-span-2 hover:border-tinta-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta active:scale-[0.985] disabled:opacity-50 ${dichas[actual.clave] === o.id ? "border-tinta" : "border-linea"}`}
            >
              <span className="block text-[17px] font-semibold tracking-[-0.01em] text-tinta sm:text-[19px]">{o.nombre}</span>
              <span className="mt-0.5 block text-[15px] leading-snug text-tinta-2">{o.nota}</span>
            </button>
          ))}
        </div>
      ) : (
        <>
          <div className="mt-7 flex w-full flex-col gap-6">
            {GRUPOS.map((g) => (
              <div key={g.nombre} role="group" aria-label={g.nombre}>
                <p className="mb-2.5 text-center text-[14px] font-medium text-tinta-2">{g.nombre}</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {g.temas.map((t) => {
              const puesto = temas.includes(t.id);
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => alternar(t.id)}
                  aria-pressed={puesto}
                  disabled={!puesto && temas.length >= MAX_TEMAS}
                  className={`min-h-11 rounded-full border px-4 text-[15px] font-medium transition outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta active:scale-[0.97] disabled:opacity-40 sm:text-[16px] ${
                    puesto ? "border-tinta bg-tinta text-fondo" : "border-linea bg-mando text-tinta enabled:hover:border-tinta-2"
                  }`}
                >
                  {t.nombre}
                </button>
              );
                  })}
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            disabled={!temas.length}
            onClick={() => setPaso(1)}
            className="sticky bottom-5 z-10 mt-8 min-h-12 rounded-full bg-tinta px-8 text-[17px] font-semibold text-fondo transition outline-none hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta active:scale-[0.97] disabled:invisible"
          >
            Vamos
          </button>
        </>
      )}

      <p aria-live="polite" className="mt-6 min-h-6 text-[15px] text-tinta-2">
        {estado === "creando" ? "Quitándole el polvo a tus libros…" : estado === "error" ? "No he podido crear la lista. Comprueba tu conexión y vuelve a elegir." : ""}
      </p>
    </section>
  );
}

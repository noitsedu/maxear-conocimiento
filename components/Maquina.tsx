"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Estanteria3D, { type Item } from "@/components/Estanteria3D";
import type { Ruta } from "@/components/RutasLectura";
import { TAMANOS, MAX_TEXTO, type Elegido, type RespuestaLista, type Turno } from "@/lib/listas/tipos";

// ─── La máquina de listas ─────────────────────────────────────────────────────
// Cabecera con la caja de petición + la estantería. La respuesta no es un texto: es la estantería.
//   · Sin lista: se ven los 52 libros de la casa.
//   · Con lista: la misma estantería, solo con los libros elegidos y numerados desde el 1.
// La lista vive en la dirección (/lista?t=título&l=libros), por eso se puede compartir sin base de datos.

export type Lista = { titulo: string; mensaje: string; libros: Elegido[] };

type Props = {
  items: Item[]; // los 52
  rutas: Ruta[];
  inicial?: number; // libro abierto al entrar por /libro/<slug>
  compartida?: Lista; // lista recibida al entrar por /lista
};

const TITULO_WEB = "¿Cómo maxear tu conocimiento?";
const EJEMPLOS = [
  "Quiero entender la economía desde cero",
  "Novelas que me cambien la cabeza",
  "Filosofía, pero tengo poco tiempo",
];
const RETOQUES = ["Más fácil", "Cambia el 2", "Sin novelas"];

const direccion = (l: Lista) => `/lista?${new URLSearchParams({ t: l.titulo, l: l.libros.map((x) => x.slug).join(",") })}`;

export default function Maquina({ items, rutas, inicial, compartida }: Props) {
  const [lista, setLista] = useState<Lista | null>(compartida ?? null);
  const [turnos, setTurnos] = useState<Turno[]>([]);
  const [cuantos, setCuantos] = useState<number>(10);
  const [texto, setTexto] = useState("");
  const [pregunta, setPregunta] = useState<{ texto: string; opciones: string[] } | null>(null);
  const [pensando, setPensando] = useState(false);
  const [error, setError] = useState("");
  const campo = useRef<HTMLTextAreaElement>(null);
  const vistas = useRef(new Map<string, Lista>()); // listas ya creadas, para el botón «atrás»

  // Libros de la lista, con su número dentro de ella y el motivo de cada uno
  const itemsLista = useMemo(
    () =>
      lista?.libros.flatMap(({ slug, motivo }, i) => {
        const it = items.find((x) => x.libro.slug === slug);
        return it ? [{ ...it, libro: { ...it.libro, n: i + 1 }, motivo }] : [];
      }),
    [lista, items],
  );

  const pedir = useCallback(
    async (peticion: string) => {
      const limpio = peticion.trim();
      if (!limpio || pensando) return;
      const conversacion: Turno[] = [...turnos, { de: "persona", texto: limpio }];
      setPensando(true);
      setError("");
      setPregunta(null);
      try {
        const r = await fetch("/api/lista", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ turnos: conversacion, cuantos, actual: lista?.libros.map((l) => l.slug) ?? [] }),
        });
        const d = (await r.json()) as RespuestaLista | { error: string };
        if ("error" in d) throw new Error(d.error);
        setTexto("");
        if (d.tipo === "pregunta") {
          setTurnos([...conversacion, { de: "maquina", texto: d.pregunta }]);
          setPregunta({ texto: d.pregunta, opciones: d.opciones });
          campo.current?.focus();
        } else {
          const nueva = { titulo: d.titulo, mensaje: d.mensaje, libros: d.libros };
          setTurnos(conversacion);
          setLista(nueva);
          vistas.current.set(direccion(nueva), nueva);
          window.history.pushState(null, "", direccion(nueva));
          window.scrollTo({ top: 0 });
        }
      } catch (e) {
        // Los fallos de red llegan en inglés: se cambian por un mensaje claro
        setError(e instanceof TypeError || e instanceof SyntaxError ? "No he podido crear la lista. Comprueba tu conexión e inténtalo otra vez." : (e as Error).message);
        setTexto(limpio);
      } finally {
        setPensando(false);
      }
    },
    [cuantos, lista, pensando, turnos],
  );

  const verTodos = () => {
    setLista(null);
    setTurnos([]);
    setPregunta(null);
    setError("");
    window.history.pushState(null, "", "/");
  };

  // Botón «atrás» del navegador: vuelve a la lista anterior o a los 52
  useEffect(() => {
    if (compartida) vistas.current.set(window.location.pathname + window.location.search, compartida);
    const pop = () => {
      const { pathname, search } = window.location;
      if (pathname === "/") {
        setLista(null);
        setTurnos([]);
      } else if (pathname === "/lista") setLista((l) => vistas.current.get(pathname + search) ?? l);
    };
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, [compartida]);

  const tituloPagina = lista ? `${lista.titulo} · ${TITULO_WEB}` : TITULO_WEB;
  useEffect(() => {
    if (window.location.pathname.startsWith("/libro/")) return; // la ficha abierta pone su propio título
    document.title = tituloPagina;
  }, [tituloPagina]);

  return (
    <>
      <header className="flex w-full flex-col items-center px-5 text-center sm:px-6">
        {lista ? (
          <>
            <p className="text-[13px] font-semibold tracking-[0.06em] text-tinta-2 uppercase">Lista de {lista.libros.length} libros</p>
            <h1 className="mt-1.5 max-w-[20ch] font-serif text-[32px] leading-[1.08] font-semibold tracking-[-0.02em] text-balance text-tinta sm:max-w-none sm:text-[44px]">
              {lista.titulo}
            </h1>
            {lista.mensaje && <p className="mt-2 max-w-[60ch] text-[15px] leading-snug text-balance text-tinta-2 sm:text-[17px]">{lista.mensaje}</p>}
          </>
        ) : (
          <>
            <h1 className="text-[36px] leading-[1.05] font-semibold tracking-[-0.035em] text-balance text-tinta sm:text-[52px]">{TITULO_WEB}</h1>
            <p className="mt-2.5 text-[17px] leading-snug tracking-[-0.01em] text-balance text-tinta-2 sm:text-[20px]">
              Dime qué quieres aprender y te monto tu estantería.
            </p>
          </>
        )}

        {/* ── Caja de petición ── */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            pedir(texto);
          }}
          className="mt-5 w-full max-w-[680px] rounded-[26px] border border-linea bg-mando p-2 text-left shadow-[0_18px_50px_-28px_rgb(0_0_0/.4)] focus-within:border-tinta-2"
        >
          <label htmlFor="peticion" className="sr-only">
            {lista ? "Cambios para tu lista" : "Qué quieres aprender"}
          </label>
          <textarea
            id="peticion"
            ref={campo}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => {
              // Intro envía; Mayús + Intro hace un salto de línea
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                pedir(texto);
              }
            }}
            rows={1}
            maxLength={MAX_TEXTO}
            placeholder={pregunta ? "Escribe tu respuesta…" : lista ? "Pide un cambio: más corta, cambia el 4…" : "Quiero entender el dinero y nunca he leído nada…"}
            className="block max-h-40 w-full resize-none bg-transparent px-3 pt-2 pb-1 text-[17px] leading-snug text-tinta outline-none [field-sizing:content] placeholder:text-tinta-2"
          />
          <div className="flex items-center justify-between gap-2 pt-1 pl-1">
            {/* Cuántos libros */}
            <fieldset className="flex items-center rounded-full bg-pista p-[3px]">
              <legend className="sr-only">Cuántos libros</legend>
              {TAMANOS.map((t) => (
                <label
                  key={t}
                  className="cursor-pointer rounded-full px-3 py-1.5 text-[13px] font-semibold text-tinta-2 transition has-checked:bg-mando has-checked:text-tinta has-checked:shadow-[0_2px_6px_rgb(0_0_0/.14)] has-focus-visible:outline-2 has-focus-visible:outline-tinta"
                >
                  <input type="radio" name="cuantos" value={t} checked={cuantos === t} onChange={() => setCuantos(t)} className="sr-only" />
                  {t}
                  <span className="sr-only"> libros</span>
                </label>
              ))}
              <span aria-hidden className="pr-3 pl-1 text-[13px] text-tinta-2">libros</span>
            </fieldset>
            <button
              type="submit"
              disabled={pensando || !texto.trim()}
              className="min-h-10 rounded-full bg-tinta px-5 text-[15px] font-semibold text-fondo transition outline-none hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta active:scale-[0.97] disabled:opacity-35"
            >
              {lista ? "Cambiar lista" : "Crear mi lista"}
            </button>
          </div>
        </form>

        {/* ── Debajo de la caja: estado, pregunta o sugerencias ── */}
        <div aria-live="polite" className="flex min-h-[52px] w-full flex-col items-center justify-center pt-3">
          {pensando ? (
            <p className="animate-pulse text-[15px] text-tinta-2 motion-reduce:animate-none">Eligiendo tus libros…</p>
          ) : error ? (
            <p className="text-[15px] font-medium text-tinta">{error}</p>
          ) : (
            <>
              {pregunta && <p className="mb-2.5 text-[17px] font-semibold text-balance text-tinta">{pregunta.texto}</p>}
              <div className="flex max-w-full gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] sm:flex-wrap sm:justify-center">
                {(pregunta ? pregunta.opciones : lista && turnos.length ? RETOQUES : lista ? [] : EJEMPLOS).map((s) => (
                  <Pastilla key={s} alPulsar={() => pedir(s)}>
                    {s}
                  </Pastilla>
                ))}
                {lista && !pregunta && (
                  <>
                    <Compartir />
                    <Pastilla alPulsar={verTodos}>Ver los 52 libros</Pastilla>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </header>

      <div className={`mt-3 w-full transition-opacity duration-500 ${pensando ? "opacity-40" : ""}`}>
        {itemsLista?.length ? (
          // «key»: cada lista estrena estantería y empieza por su primer libro
          <Estanteria3D key={itemsLista.map((i) => i.libro.slug).join()} items={itemsLista} tituloPagina={tituloPagina} />
        ) : (
          <Estanteria3D key="todos" items={items} rutas={rutas} inicial={inicial} tituloPagina={tituloPagina} />
        )}
      </div>
    </>
  );
}

function Pastilla({ alPulsar, children }: { alPulsar: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={alPulsar}
      className="shrink-0 rounded-full border border-linea bg-pista px-3.5 py-2 text-[14px] font-medium whitespace-nowrap text-tinta transition outline-none hover:bg-mando focus-visible:outline-2 focus-visible:outline-tinta active:scale-[0.97]"
    >
      {children}
    </button>
  );
}

/** Comparte la dirección de la lista: menú del móvil si lo hay; si no, la copia. */
function Compartir() {
  const [estado, setEstado] = useState<"" | "ok" | "mal">("");
  const compartir = async () => {
    const url = window.location.href;
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      await navigator.share({ title: document.title, url }).catch(() => {}); // si la persona cancela, no pasa nada
      return;
    }
    setEstado(await navigator.clipboard.writeText(url).then(() => "ok" as const, () => "mal" as const));
    setTimeout(() => setEstado(""), 2500);
  };
  return <Pastilla alPulsar={compartir}>{estado === "ok" ? "Enlace copiado" : estado === "mal" ? "Cópialo de la barra de arriba" : "Compartir lista"}</Pastilla>;
}

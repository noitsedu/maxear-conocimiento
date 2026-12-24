"use client";

import { useEffect, useRef, useState } from "react";
import { TEXTOS } from "@/data/textos";

const T = TEXTOS.menuCompartir;

// Ventana de «Compartir»: copiar el enlace, compartir la imagen de la lista o bajarla en PDF.
// Usa la ventana nativa del navegador (<dialog>): Esc, foco y fondo ya vienen resueltos.

type Props = { consulta: string; titulo: string; abierto: boolean; alCerrar: () => void };

const FILA =
  "flex min-h-[68px] w-full items-center gap-4 rounded-[18px] px-4 text-left transition outline-none hover:bg-pista focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-tinta active:scale-[0.99] disabled:opacity-50";

function Fila({ icono, textos: [nombre, nota] }: { icono: string; textos: readonly [string, string] }) {
  return (
    <>
      <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-pista text-tinta">
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d={icono} />
        </svg>
      </span>
      <span>
        <span className="block text-[16px] font-semibold tracking-[-0.01em] text-tinta">{nombre}</span>
        <span className="block text-[14px] leading-snug text-tinta-2">{nota}</span>
      </span>
    </>
  );
}

function descargar(url: string, nombre: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = nombre;
  a.click();
}

export default function MenuCompartir({ consulta, titulo, abierto, alCerrar }: Props) {
  const ventana = useRef<HTMLDialogElement>(null);
  const [copiado, setCopiado] = useState<"" | "ok" | "mal">("");
  const [pdf, setPdf] = useState<"" | "bajando" | "error">("");
  const [imagen, setImagen] = useState<{ archivo: File; url: string } | "error" | null>(null);

  useEffect(() => {
    if (abierto) ventana.current?.showModal();
    else ventana.current?.close();
  }, [abierto]);

  // La imagen se prepara al abrir: así, al pulsar, el móvil la comparte sin esperas
  useEffect(() => {
    if (!abierto) return;
    let vivo = true;
    let url = "";
    fetch(`/api/imagen?${consulta}`)
      .then((r) => (r.ok ? r.blob() : Promise.reject()))
      .then((b) => {
        if (!vivo) return;
        url = URL.createObjectURL(b);
        setImagen({ archivo: new File([b], "mi-lista-de-libros.png", { type: "image/png" }), url });
      })
      .catch(() => vivo && setImagen("error"));
    return () => {
      vivo = false;
      if (url) URL.revokeObjectURL(url);
      setImagen(null);
      setCopiado("");
      setPdf("");
    };
  }, [abierto, consulta]);

  const copiar = async () => {
    setCopiado(await navigator.clipboard.writeText(window.location.href).then(() => "ok" as const, () => "mal" as const));
  };

  const lista = imagen !== null && imagen !== "error";
  const compartirImagen = async () => {
    if (!lista) return;
    const datos = { files: [imagen.archivo], title: titulo };
    // En el móvil, el menú de compartir del teléfono; en el ordenador, se descarga
    if (window.matchMedia("(pointer: coarse)").matches && navigator.canShare?.(datos)) {
      await navigator.share(datos).catch(() => {}); // si la persona cancela, no pasa nada
      return;
    }
    descargar(imagen.url, imagen.archivo.name);
  };

  // Se pide primero y se guarda después: así, si falla, se puede decir
  const bajarPdf = async () => {
    setPdf("bajando");
    const archivo = await fetch(`/api/pdf?${consulta}`).then((r) => (r.ok ? r.blob() : null), () => null);
    if (!archivo) return setPdf("error");
    const url = URL.createObjectURL(archivo);
    descargar(url, "mi-lista-de-libros.pdf");
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    setPdf("");
  };

  return (
    <dialog
      ref={ventana}
      onClose={alCerrar}
      onClick={(e) => e.target === e.currentTarget && alCerrar()} // clic fuera
      aria-labelledby="titulo-compartir"
      className="m-auto w-[min(420px,calc(100vw-24px))] overflow-y-auto rounded-[28px] border border-linea bg-fondo p-0 text-tinta shadow-[0_40px_100px_-30px_rgb(0_0_0/.6)] backdrop:bg-black/40 backdrop:backdrop-blur-sm"
    >
      <div className="p-3">
        <div className="flex items-center justify-between py-1 pr-1 pl-4">
          <h2 id="titulo-compartir" className="font-serif text-[22px] font-semibold tracking-[-0.015em]">
            {T.titulo}
          </h2>
          <button type="button" onClick={alCerrar} aria-label="Cerrar" className="grid size-11 place-items-center rounded-full text-tinta-2 transition outline-none hover:bg-pista hover:text-tinta focus-visible:outline-2 focus-visible:outline-tinta">
            <svg aria-hidden width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        {/* Vista previa de la imagen */}
        <div className="mx-auto my-3 grid aspect-[4/5] h-[min(34vh,300px)] place-items-center overflow-hidden rounded-[14px] border border-linea bg-pista">
          {lista ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imagen.url} alt={`Imagen de la lista «${titulo}»`} className="size-full object-cover" />
          ) : (
            <span className="px-6 text-center text-[14px] text-tinta-2">{imagen ? TEXTOS.estados.errorImagen : TEXTOS.estados.preparandoImagen}</span>
          )}
        </div>

        <button type="button" onClick={copiar} className={FILA}>
          <Fila
            icono="M10 14a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.5 1.5M14 10a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7L12 18"
            textos={copiado === "ok" ? T.enlaceCopiado : copiado === "mal" ? T.enlaceMal : T.enlace}
          />
        </button>
        <button type="button" onClick={compartirImagen} disabled={!lista} className={FILA}>
          <Fila icono="M4 16l4.5-4.5a2 2 0 0 1 2.8 0L18 18M14 14l1.5-1.5a2 2 0 0 1 2.8 0L20 14M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM15 8.5h.01" textos={T.imagen} />
        </button>
        <button type="button" onClick={bajarPdf} disabled={pdf === "bajando"} className={FILA}>
          <Fila icono="M12 4v11M7 10.5l5 5 5-5M5 20h14" textos={[T.pdf[0], pdf === "bajando" ? TEXTOS.estados.preparandoPdf : pdf === "error" ? TEXTOS.estados.errorPdf : T.pdf[1]]} />
        </button>
        <p aria-live="polite" className="sr-only">
          {copiado === "ok" ? T.enlaceCopiado[0] : pdf === "error" ? TEXTOS.estados.errorPdf : ""}
        </p>
      </div>
    </dialog>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

// Botones de una lista: otra distinta con las mismas respuestas, compartir y volver a empezar.

const PASTILLA =
  "flex min-h-10 shrink-0 items-center rounded-full border border-linea bg-pista px-3 text-[13px] sm:px-4 sm:text-[14px] font-medium whitespace-nowrap text-tinta transition outline-none hover:bg-mando focus-visible:outline-2 focus-visible:outline-tinta active:scale-[0.97] disabled:opacity-50";

export default function AccionesLista({ respuestas, slugs }: { respuestas: string; slugs: string[] }) {
  const router = useRouter();
  const [cambiando, cambiar] = useTransition();
  const [copiado, setCopiado] = useState<"" | "ok" | "mal">("");

  const otra = () =>
    cambiar(async () => {
      const res = await fetch(`/api/lista?${respuestas}&no=${slugs.join(",")}`).catch(() => null);
      const url = res?.ok && (await res.json()).url;
      if (url) router.push(url);
    });

  const compartir = async () => {
    const url = window.location.href;
    // En el móvil, el menú de compartir; en el ordenador, se copia
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      await navigator.share({ title: document.title, url }).catch(() => {}); // si la persona cancela, no pasa nada
      return;
    }
    setCopiado(await navigator.clipboard.writeText(url).then(() => "ok" as const, () => "mal" as const));
    setTimeout(() => setCopiado(""), 2500);
  };

  return (
    <div className="mt-4 flex max-w-full gap-1.5 overflow-x-auto px-2 sm:gap-2 pb-1 [scrollbar-width:none]">
      <button type="button" onClick={compartir} className={PASTILLA}>
        <span aria-live="polite">{copiado === "ok" ? "Enlace copiado" : copiado === "mal" ? "Cópialo de la barra de arriba" : "Compartir"}</span>
      </button>
      {respuestas && (
        <button type="button" onClick={otra} disabled={cambiando} className={PASTILLA}>
          {cambiando ? "Buscando otros…" : "Otros libros"}
        </button>
      )}
      <Link href="/" className={PASTILLA}>
        {respuestas ? "Cambiar respuestas" : "Crear mi lista"}
      </Link>
    </div>
  );
}

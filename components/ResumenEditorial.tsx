import type { Resumen } from "@/lib/listas/resumen";

// Resumen Editorial: tres bloques al final de cada lista. Los textos llegan hechos
// desde lib/listas/resumen.ts; aquí solo se colocan.

const TITULO = "font-serif text-[20px] leading-tight font-semibold tracking-[-0.01em] text-balance text-tinta";
const TEXTO = "mt-3 text-[15px] leading-relaxed text-pretty text-tinta-2";

export default function ResumenEditorial({ seleccion, orden, portadas }: Resumen) {
  return (
    <section aria-label="Resumen editorial" className="mx-auto mt-20 grid w-full max-w-[1080px] gap-12 px-6 pb-16 md:grid-cols-3 md:gap-10">
      <div>
        <h2 className={TITULO}>Por qué estos y no otros</h2>
        <p className={`${TEXTO} text-tinta!`}>{seleccion.tesis}</p>
        <p className={TEXTO}>{seleccion.cobertura}</p>
      </div>
      <div>
        <h2 className={TITULO}>Por qué en este orden</h2>
        <p className={`${TEXTO} text-tinta!`}>{orden.entrada}</p>
        <dl className="mt-3 space-y-3 text-[15px] leading-relaxed">
          {orden.tramos.map((t) => (
            <div key={t.id}>
              <dt className="font-semibold text-tinta">{t.nombre}</dt>
              <dd className="text-pretty text-tinta-2">
                {t.funcion} {t.medida}.
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div>
        <h2 className={TITULO}>Por qué tienen esa pinta</h2>
        <p className={`${TEXTO} text-tinta!`}>{portadas.cambia}</p>
        <p className={TEXTO}>{portadas.constante}</p>
      </div>
    </section>
  );
}

"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import BarraTramos from "@/components/BarraTramos";
import FichaLibro from "@/components/FichaLibro";
import Libro3D from "@/components/Libro3D";
import { ABRIR_PRIMERO } from "@/components/ResumenEditorial";
import RutasLectura, { type Ruta } from "@/components/RutasLectura";
import { SOBRIOS, TEXTOS } from "@/data/textos";
import type { Item } from "@/lib/catalogo";
import { grosorDe } from "@/lib/lomo";
import type { TramoId } from "@/lib/tipos";

// ─── Estantería 3D ────────────────────────────────────────────────────────────
// Funciona como una cinta continua, no como diapositivas:
//
//   · «posicion» es un número con decimales (3,4 = entre el libro 4 y el 5).
//   · «objetivo» es adonde queremos ir. El trackpad, el ratón, el dedo, las flechas…
//     solo mueven el objetivo.
//   · En cada fotograma la posición se acerca al objetivo con un frenado suave
//     (rápido al principio, lento al final), y cada libro se coloca y gira
//     según lo cerca que esté del centro. Por eso el movimiento sigue a los dedos
//     y nunca da tirones, aunque pases muy deprisa.
//   · Al soltar, el objetivo se redondea al libro más cercano y la cinta se asienta.

type Rect = { left: number; top: number; width: number; height: number };

// Ritmo (constantes de frenado; más alto = llega antes)
const SEGUIMIENTO = 5.2; // normal: se asienta en ~0,6 s
const SEGUIMIENTO_ARRASTRE = 18; // mientras arrastras: casi pegado al dedo
const ESPERA_ASENTAR = 160; // ms sin moverse el trackpad para asentar en un libro
const SENSIBILIDAD_TRACKPAD = 0.5; // libros por cada «lomo» de desplazamiento del trackpad

// Postura del libro activo
const INCLINACION = 4; // grados de inclinación lateral del libro que te enseñan
const PERSPECTIVA = 2200; // px

// Composición vertical del escenario (en «altos de libro»)
const CENTRO = 0.58; // dónde está el centro de los libros
const ALTO_ESCENARIO = 1.22; // alto total de la zona de la estantería

/** Curva suave entre 0 y 1 (empieza y acaba despacio). */
const suave = (x: number) => x * x * (3 - 2 * x);

type Props = {
  items: Item[];
  inicial?: number; // libro abierto al entrar directamente por /libro/<slug>
  rutas?: Ruta[]; // rutas de lectura («¿Por dónde empiezo?»); solo con los 52
  tituloPagina: string; // título de la pestaña cuando no hay ficha abierta
  esLista?: boolean; // una lista con principio y final (en /libro/<slug> solo hay libros vecinos)
  urlCierre: string; // dirección de esta estantería, al cerrar una ficha a la que se entró directamente
};

export default function Estanteria3D({ items, inicial, rutas, tituloPagina, urlCierre, esLista = false }: Props) {
  const total = items.length;
  const escenario = useRef<HTMLDivElement>(null);
  const libros = useRef<(HTMLButtonElement | null)[]>([]);
  const sombras = useRef<(HTMLSpanElement | null)[]>([]);
  const [alto, setAlto] = useState(420);
  const [activo, setActivo] = useState(inicial ?? 0); // libro más cercano al centro (para textos y barra)
  // Ficha abierta: qué libro, desde dónde se abrió (para la animación) y si se está cerrando
  const [abierto, setAbierto] = useState<number | null>(inicial ?? null);
  const [origen, setOrigen] = useState<Rect | null>(null);
  const [cerrando, setCerrando] = useState(false);
  const abiertoRef = useRef(abierto);
  abiertoRef.current = abierto;
  const historia = useRef({ empujado: false, saltarPop: false });
  const etiquetaAbrir = useRef<HTMLSpanElement>(null);
  const sinMovimiento = useReducirMovimiento();

  // Estado de la animación: vive fuera de React para poder cambiarlo 60 veces por segundo
  const m = useRef({
    posicion: inicial ?? 0,
    objetivo: inicial ?? 0,
    arrastrando: false,
    raton: { x: 0, y: 0, dentro: false },
    zonaPortada: { x: 0, y: 0, ancho: 0, alto: 0 }, // dónde está la portada de frente (en px de pantalla)
    inclinacion: { x: 0, y: 0 },
    encima: -1, // libro bajo el ratón
    elevacion: new Array<number>(total).fill(0),
    despertar: () => {},
  });

  // ── Tamaños ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    const medir = () => {
      const w = window.innerWidth;
      // Alto del libro: lo que quede libre en la pantalla tras cabecera, barra y título
      // (así en un portátil se ve todo sin bajar), entre 230 y 470 px, y que la portada quepa a lo ancho
      // Se mide dónde empieza de verdad la estantería (la cabecera ocupa más o menos según el ancho)
      const arriba = escenario.current ? escenario.current.getBoundingClientRect().top + window.scrollY : 300;
      const libre = (window.innerHeight - arriba - 132) / ALTO_ESCENARIO; // 132 = línea del año + título y autor + margen

      setAlto(Math.round(Math.max(230, Math.min(470, libre, (w * 0.74) / 0.68))));
    };
    medir();
    window.addEventListener("resize", medir);
    return () => window.removeEventListener("resize", medir);
  }, []);

  // Medidas fijas de cada libro para este tamaño
  const medidas = useMemo(() => {
    const hueco = alto * 0.03; // separación entre lomos
    const grosor = items.map(({ libro }) => Math.round(alto * grosorDe(libro.semanas)));
    const ancho = items.map(({ aspecto }) => Math.round(alto * aspecto.aspecto));
    // Centro de cada lomo sobre la balda, como si todos estuvieran de lomo
    const centro: number[] = [];
    let x = 0;
    grosor.forEach((g, i) => {
      centro[i] = x + g / 2;
      x += g + hueco;
    });
    const espacioMedio = x / total; // lo que ocupa de media un lomo + hueco
    return { hueco, grosor, ancho, centro, espacioMedio };
  }, [items, alto, total]);

  const limitar = useCallback((v: number) => Math.max(0, Math.min(total - 1, v)), [total]);

  /** Ir a un libro concreto (botones, teclado, clic, barra de tramos) */
  const ir = useCallback(
    (i: number) => {
      m.current.objetivo = limitar(Math.round(i));
      m.current.despertar();
    },
    [limitar],
  );

  // ── Abrir y cerrar la ficha ────────────────────────────────────────────────
  /** Rectángulo en pantalla de la portada del libro i (punto de partida de la animación) */
  const rectPortada = (i: number): Rect | null => {
    const portada = libros.current[i]?.children[1] as HTMLElement | undefined;
    if (!portada) return null;
    const r = portada.getBoundingClientRect();
    return { left: r.left, top: r.top, width: r.width, height: r.height };
  };

  const abrir = useCallback(
    (i: number, conHistoria = true, desde?: Rect) => {
      // La ficha nace desde la portada pulsada (estantería o rutas)
      setOrigen(desde ?? rectPortada(i));
      setCerrando(false);
      setAbierto(i);
      libros.current.forEach((el, j) => el && (el.style.opacity = j === i ? "0" : ""));
      document.title = `${items[i].libro.titulo} · ¿Cómo maxear tu conocimiento?`;
      if (conHistoria) {
        window.history.pushState({ libro: items[i].libro.slug }, "", `/libro/${items[i].libro.slug}`);
        historia.current.empujado = true;
      }
    },
    [items],
  );

  const pedirCierre = useCallback(
    (conHistoria = true) => {
      if (abiertoRef.current === null) return;
      if (conHistoria) {
        if (historia.current.empujado) {
          // Volver atrás en el historial deja la URL como estaba antes de abrir
          historia.current.empujado = false;
          historia.current.saltarPop = true;
          window.history.back();
        } else window.history.replaceState(null, "", urlCierre);
      }
      // Si se entró directamente por la URL, la portada de origen es la del libro en la estantería
      setOrigen((o) => o ?? rectPortada(abiertoRef.current!));
      setCerrando(true);
    },
    [urlCierre],
  );

  const terminarCierre = useCallback(() => {
    setAbierto(null);
    setCerrando(false);
    libros.current.forEach((el) => el && (el.style.opacity = ""));
    document.title = tituloPagina;
    m.current.despertar();
  }, [tituloPagina]);

  // Botón «atrás» / «adelante» del navegador
  useEffect(() => {
    const pop = () => {
      if (historia.current.saltarPop) {
        historia.current.saltarPop = false;
        return;
      }
      const slug = window.location.pathname.match(/^\/libro\/([^/]+)/)?.[1];
      const i = slug ? items.findIndex((it) => it.libro.slug === slug) : -1;
      if (i >= 0) {
        m.current.objetivo = m.current.posicion = i;
        m.current.despertar();
        abrir(i, false);
      } else pedirCierre(false);
    };
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, [items, abrir, pedirCierre]);

  // ── Bucle de animación ─────────────────────────────────────────────────────
  useEffect(() => {
    const e = m.current;
    const { hueco, grosor, ancho, centro } = medidas;
    const anchoMax = Math.max(...ancho);
    let raf = 0;
    let anterior = performance.now();
    let activoMostrado = -1;

    const fotograma = (ahora: number) => {
      const dt = Math.min(0.05, (ahora - anterior) / 1000);
      anterior = ahora;

      // 1) La posición persigue al objetivo con frenado exponencial
      if (sinMovimiento) e.posicion = e.objetivo;
      else {
        const k = e.arrastrando ? SEGUIMIENTO_ARRASTRE : SEGUIMIENTO;
        e.posicion += (e.objetivo - e.posicion) * (1 - Math.exp(-k * dt));
        if (Math.abs(e.objetivo - e.posicion) < 1e-4) e.posicion = e.objetivo;
      }
      const s = e.posicion;

      // Libro más cercano al centro → textos de abajo y barra de tramos
      const cercano = limitar(Math.round(s));
      if (cercano !== activoMostrado) {
        activoMostrado = cercano;
        setActivo(cercano);
      }

      // 2) Medidas «interpoladas» entre los dos libros que rodean la posición
      const a = Math.floor(s);
      const b = Math.min(total - 1, a + 1);
      const f = s - a;
      const centroS = centro[a] + (centro[b] - centro[a]) * f;
      const anchoS = ancho[a] + (ancho[b] - ancho[a]) * f;
      const grosorS = grosor[a] + (grosor[b] - grosor[a]) * f;
      const extra = anchoS - grosorS + 1.6 * hueco; // sitio extra que necesita la portada abierta

      // 3) Inclinación con el ratón sobre la portada (efecto «lo tienes en la mano»)
      const caja = escenario.current?.getBoundingClientRect();
      const cx = caja ? caja.left + caja.width / 2 : 0;
      const cy = caja ? caja.top + alto * CENTRO : 0;
      e.zonaPortada = { x: cx, y: cy, ancho: anchoS, alto };
      const sobrePortada =
        e.raton.dentro && Math.abs(e.raton.x - cx) < anchoS * 0.55 && Math.abs(e.raton.y - cy) < alto * 0.55 && Math.abs(e.objetivo - s) < 0.3;
      let objY = 0;
      let objX = 0;
      if (!sinMovimiento && caja) {
        if (sobrePortada) {
          objY = ((e.raton.x - cx) / (anchoS * 0.55)) * 9;
          objX = (-(e.raton.y - cy) / (alto / 2)) * 6;
        } else if (e.raton.dentro) objY = ((e.raton.x - cx) / caja.width) * 5;
      }
      // Etiqueta «Abrir» que sigue al ratón sobre la portada
      const etiqueta = etiquetaAbrir.current;
      if (etiqueta && caja) {
        const verla = sobrePortada && abiertoRef.current === null;
        etiqueta.style.opacity = verla ? "1" : "0";
        etiqueta.style.transform = `translate(${e.raton.x - caja.left}px, ${e.raton.y - caja.top}px) translate(-50%, -50%) scale(${verla ? 1 : 0.6})`;
        escenario.current!.style.cursor = verla ? "none" : "";
      }
      const kInc = 1 - Math.exp(-7 * dt);
      e.inclinacion.y += (objY - e.inclinacion.y) * kInc;
      e.inclinacion.x += (objX - e.inclinacion.x) * kInc;

      // 4) Colocar cada libro
      const limite = (caja?.width ?? window.innerWidth) / 2 + anchoMax;
      const kElev = sinMovimiento ? 1 : 1 - Math.exp(-12 * dt);
      let enReposo = s === e.objetivo && Math.abs(e.inclinacion.y - objY) < 0.01 && Math.abs(e.inclinacion.x - objX) < 0.01;

      for (let i = 0; i < total; i++) {
        const el = libros.current[i];
        const sombra = sombras.current[i];
        if (!el || !sombra) continue;
        const c = i - s; // distancia al centro, en libros
        // Al acercarse al centro, los vecinos se apartan para dejar sitio a la portada
        const apartar = Math.abs(c) < 1 ? (c + Math.sin(Math.PI * c) / Math.PI) / 2 : 0.5 * Math.sign(c);
        const x = centro[i] - centroS + extra * apartar;

        const objElev = e.encima === i && Math.abs(c) > 0.5 ? 1 : 0;
        e.elevacion[i] += (objElev - e.elevacion[i]) * kElev;
        if (Math.abs(objElev - e.elevacion[i]) > 0.001) enReposo = false;

        if (Math.abs(x) > limite) {
          el.style.visibility = sombra.style.visibility = "hidden";
          continue;
        }
        el.style.visibility = sombra.style.visibility = "";

        const d = suave(Math.max(0, 1 - Math.abs(c))); // 1 = de frente, 0 = de lomo
        const y = -0.025 * d * alto - 0.045 * e.elevacion[i] * alto;
        const z = 0.2 * d * alto;
        el.style.transform =
          `perspective(${PERSPECTIVA}px) translate3d(${x}px, ${y}px, ${z}px) ` +
          `rotateZ(${-INCLINACION * d}deg) rotateX(${e.inclinacion.x * d}deg) rotateY(${-90 * d + e.inclinacion.y * d}deg)`;
        el.style.zIndex = String(Math.round(100 - 4 * Math.abs(c)));
        el.style.setProperty("--sombra-lomo", (0.55 * d).toFixed(3));
        el.style.setProperty("--sombra-portada", ((1 - d) * 0.5).toFixed(3));

        // Sombra en el suelo: del ancho del lomo al de la portada
        const anchoSombra = grosor[i] + (ancho[i] - grosor[i]) * d;
        sombra.style.transform = `translateX(${x - anchoSombra / 2}px)`;
        sombra.style.width = `${anchoSombra}px`;
        sombra.style.opacity = String(0.55 + 0.45 * d);
      }

      // 5) Si todo está quieto, se para el bucle (ahorra batería) hasta el próximo gesto
      if (enReposo && !e.arrastrando) raf = 0;
      else raf = requestAnimationFrame(fotograma);
    };

    e.despertar = () => {
      if (!raf) {
        anterior = performance.now();
        raf = requestAnimationFrame(fotograma);
      }
    };
    raf = requestAnimationFrame(fotograma);
    return () => {
      cancelAnimationFrame(raf);
      raf = 0;
      e.despertar = () => {};
    };
  }, [medidas, alto, total, limitar, sinMovimiento]);

  // ── Entradas: trackpad / rueda, arrastre, teclado ───────────────────────────
  useEffect(() => {
    const el = escenario.current;
    if (!el) return;
    const e = m.current;
    let asentar: ReturnType<typeof setTimeout>;

    // Trackpad (dos dedos de lado) o Mayús + rueda: mueve la cinta de forma continua.
    // El gesto vertical se deja en paz para que la página baje con normalidad.
    // La dirección se decide al empezar el gesto y se mantiene hasta que termina,
    // para que un dedo algo torcido no salte de una cosa a otra.
    let direccion: "lado" | "vertical" | null = null;
    let finGesto: ReturnType<typeof setTimeout>;
    const rueda = (ev: WheelEvent) => {
      if (ev.ctrlKey || abiertoRef.current !== null) return; // pellizco para zoom o ficha abierta: no tocar
      clearTimeout(finGesto);
      finGesto = setTimeout(() => (direccion = null), ESPERA_ASENTAR);
      direccion ??= ev.shiftKey || Math.abs(ev.deltaX) > Math.abs(ev.deltaY) ? "lado" : "vertical";
      if (direccion === "vertical") return;
      ev.preventDefault();
      const delta = ev.deltaX || (ev.shiftKey ? ev.deltaY : 0);
      e.objetivo = limitar(e.objetivo + (delta / medidas.espacioMedio) * SENSIBILIDAD_TRACKPAD);
      e.despertar();
      clearTimeout(asentar);
      asentar = setTimeout(() => {
        e.objetivo = Math.round(e.objetivo);
        e.despertar();
      }, ESPERA_ASENTAR);
    };

    // Arrastrar con el ratón o con el dedo
    let inicio: { x: number; objetivo: number; id: number } | null = null;
    let bloquearClic = false;
    const pulsar = (ev: PointerEvent) => {
      if (ev.button !== 0 || abiertoRef.current !== null) return;
      inicio = { x: ev.clientX, objetivo: e.objetivo, id: ev.pointerId };
    };
    const mover = (ev: PointerEvent) => {
      const caja = el.getBoundingClientRect();
      e.raton = {
        x: ev.clientX,
        y: ev.clientY,
        dentro: ev.pointerType === "mouse" && ev.clientX >= caja.left && ev.clientX <= caja.right && ev.clientY >= caja.top && ev.clientY <= caja.bottom,
      };
      if (inicio && ev.pointerId === inicio.id) {
        const dx = ev.clientX - inicio.x;
        if (!e.arrastrando && Math.abs(dx) > 6) e.arrastrando = true;
        if (e.arrastrando) e.objetivo = limitar(inicio.objetivo - dx / medidas.espacioMedio);
      }
      e.despertar();
    };
    const soltar = () => {
      if (e.arrastrando) {
        e.arrastrando = false;
        e.objetivo = Math.round(e.objetivo);
        bloquearClic = true; // el clic que llega al soltar no debe elegir un lomo
        setTimeout(() => (bloquearClic = false), 0);
      }
      inicio = null;
      e.despertar();
    };
    const clicCaptura = (ev: MouseEvent) => {
      if (bloquearClic) {
        ev.stopPropagation();
        ev.preventDefault();
        return;
      }
      // La portada girada en 3D no siempre recibe el clic del navegador,
      // así que se comprueba por posición: si el clic cae sobre ella, se abre el libro.
      const z = e.zonaPortada;
      const asentado = Math.abs(e.objetivo - e.posicion) < 0.3;
      if (abiertoRef.current === null && asentado && Math.abs(ev.clientX - z.x) < z.ancho / 2 && Math.abs(ev.clientY - z.y) < z.alto / 2) {
        ev.stopPropagation();
        ev.preventDefault();
        abrir(Math.round(e.objetivo));
      }
    };
    const salir = () => {
      e.raton.dentro = false;
      e.encima = -1;
      e.despertar();
    };

    // Flechas del teclado (sin robarlas si estás escribiendo)
    const tecla = (ev: KeyboardEvent) => {
      if (ev.metaKey || ev.ctrlKey || ev.altKey || abiertoRef.current !== null) return;
      if (ev.target instanceof Element && ev.target.closest("input, textarea, select, [contenteditable]")) return;
      if (ev.key === "ArrowRight") {
        ev.preventDefault();
        ir(Math.round(e.objetivo) + 1);
      }
      if (ev.key === "ArrowLeft") {
        ev.preventDefault();
        ir(Math.round(e.objetivo) - 1);
      }
      // Intro abre el libro que tienes delante (si el foco no está en otro botón)
      if (ev.key === "Enter" && (document.activeElement === document.body || !document.activeElement)) {
        ev.preventDefault();
        abrir(Math.round(e.objetivo));
      }
    };

    el.addEventListener("wheel", rueda, { passive: false });
    el.addEventListener("pointerdown", pulsar);
    el.addEventListener("pointerleave", salir);
    el.addEventListener("click", clicCaptura, true);
    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", soltar);
    window.addEventListener("keydown", tecla);
    return () => {
      clearTimeout(asentar);
      clearTimeout(finGesto);
      el.removeEventListener("wheel", rueda);
      el.removeEventListener("pointerdown", pulsar);
      el.removeEventListener("pointerleave", salir);
      el.removeEventListener("click", clicCaptura, true);
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerup", soltar);
      window.removeEventListener("pointercancel", soltar);
      window.removeEventListener("keydown", tecla);
    };
  }, [medidas, limitar, ir, abrir]);

  const { libro } = items[activo];
  const presentes = [...new Set(items.map((it) => it.libro.tramo))];
  // Botón «Empezar por el primero» del resumen: se vuelve arriba y, ya allí, se abre el primer libro
  useEffect(() => {
    let espera = 0;
    const empezar = () => {
      m.current.objetivo = m.current.posicion = 0;
      m.current.despertar();
      window.scrollTo({ top: 0, behavior: sinMovimiento ? "auto" : "smooth" });
      const limite = performance.now() + 1500;
      const mirar = () => {
        if (window.scrollY > 4 && performance.now() < limite) espera = requestAnimationFrame(mirar);
        else abrir(0);
      };
      cancelAnimationFrame(espera);
      espera = requestAnimationFrame(() => (espera = requestAnimationFrame(mirar)));
    };
    window.addEventListener(ABRIR_PRIMERO, empezar);
    return () => {
      cancelAnimationFrame(espera);
      window.removeEventListener(ABRIR_PRIMERO, empezar);
    };
  }, [abrir, sinMovimiento]);

  const irATramo = (tramo: TramoId) => ir(items.findIndex((it) => it.libro.tramo === tramo));

  return (
    <section aria-label="Estantería de libros" className="flex w-full flex-col items-center">
      <BarraTramos actual={libro.tramo} alElegir={irATramo} presentes={presentes} duracion={600} />

      {/* Escenario: cada libro se coloca desde su centro */}
      <div
        ref={escenario}
        className="relative w-full cursor-grab touch-pan-y overflow-hidden select-none active:cursor-grabbing"
        style={{ height: alto * ALTO_ESCENARIO, background: "radial-gradient(55% 70% at 50% 52%, var(--foco), transparent 72%), linear-gradient(to bottom, transparent 42%, var(--suelo) 78%, transparent)" }}
      >
        {/* Etiqueta «Leer» que sigue al ratón cuando estás sobre la portada */}
        <span
          ref={etiquetaAbrir}
          aria-hidden
          className="pointer-events-none absolute top-0 left-0 z-[150] flex items-center gap-1.5 rounded-full border border-linea bg-mando/75 px-3.5 py-2 text-[13px] font-semibold whitespace-nowrap text-tinta opacity-0 shadow-[0_10px_30px_-10px_rgb(0_0_0/.45)] backdrop-blur-xl backdrop-saturate-150 transition-[opacity] duration-200"
        >
          <svg aria-hidden width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 5.5C4.5 4 8 4 12 6c4-2 7.5-2 10-.5V19c-2.5-1.5-6-1.5-10 .5-4-2-7.5-2-10-.5z" />
            <path d="M12 6v13.5" />
          </svg>
          Leer
        </span>

        {/* Sombras en el suelo (capa plana, por debajo de los libros) */}
        <div className="pointer-events-none absolute left-1/2" style={{ top: alto * CENTRO + alto / 2 + alto * 0.03 }}>
          {items.map((item, i) => (
            <span
              key={item.libro.slug}
              ref={(el) => {
                sombras.current[i] = el;
              }}
              className="absolute top-0 left-0 h-[14px] rounded-[50%] bg-[radial-gradient(closest-side,rgb(0_0_0/.22),transparent)] blur-[3px]"
              style={{ visibility: "hidden" }}
            />
          ))}
        </div>

        {items.map((item, i) => (
          <button
            key={item.libro.slug}
            ref={(el) => {
              libros.current[i] = el;
            }}
            type="button"
            onClick={() => {
              // Clic en el libro de frente (ya asentado) → se abre; en otro → se trae al centro
              const e = m.current;
              if (i === Math.round(e.objetivo) && Math.abs(e.objetivo - e.posicion) < 0.3) abrir(i);
              else ir(i);
            }}
            onPointerEnter={(ev) => {
              if (ev.pointerType === "mouse") m.current.encima = i;
            }}
            onPointerLeave={() => {
              if (m.current.encima === i) m.current.encima = -1;
            }}
            aria-label={i === activo ? `Abrir «${item.libro.titulo}», de ${item.libro.autor}` : `Ver «${item.libro.titulo}»`}
            aria-current={i === activo || undefined}
            tabIndex={Math.abs(i - activo) <= 3 ? 0 : -1}
            className="absolute left-1/2 size-0 transform-3d outline-none focus-visible:[&>div:first-child]:outline-2 focus-visible:[&>div:first-child]:outline-offset-4 focus-visible:[&>div:first-child]:outline-tinta"
            style={{ top: alto * CENTRO, visibility: "hidden" }}
          >
            <Libro3D libro={item.libro} aspecto={item.aspecto} alto={alto} grosor={medidas.grosor[i]} ancho={medidas.ancho[i]} />
          </button>
        ))}
      </div>

      {/* Línea del año: 52 marcas, iluminadas hasta el libro actual (decorativa) */}
      <div aria-hidden className="-mt-2 mb-4 flex h-[18px] items-end gap-[3px]">
        {items.map((it, i) => {
          const inicioTramo = i === 0 || items[i - 1].libro.tramo !== it.libro.tramo;
          return (
            <span
              key={it.libro.slug}
              className={`w-[3px] rounded-full transition-[height,background-color] duration-500 ease-libro ${i <= activo ? "bg-tinta" : "bg-tinta-3"}`}
              style={{ height: i === activo ? 18 : inicioTramo ? 12 : 7 }}
            />
          );
        })}
      </div>

      {/* Libro activo (título y autor) con las flechas a los lados */}
      <div className="grid w-full max-w-[760px] grid-cols-[44px_1fr_44px] items-center gap-3 px-4 sm:px-6">
        <BotonFlecha direccion="anterior" desactivado={activo === 0} alPulsar={() => ir(Math.round(m.current.objetivo) - 1)} />
        <div className="flex min-h-[72px] flex-col items-center justify-center text-center" aria-live="polite">
          <h2 className="font-serif text-[24px] leading-tight font-semibold tracking-[-0.01em] text-balance text-tinta sm:text-[30px]">
            {libro.titulo}
          </h2>
          <p className="mt-1 text-[15px] text-tinta-2 sm:text-[17px]">{libro.autor}</p>
        </div>
        <BotonFlecha direccion="siguiente" desactivado={activo === total - 1} alPulsar={() => ir(Math.round(m.current.objetivo) + 1)} />
      </div>
      {/* Rutas de lectura: al pulsar una portada, la estantería se coloca en ese libro y se abre su ficha */}
      {rutas && (
        <RutasLectura
          rutas={rutas}
          items={items}
          alAbrir={(i, desde) => {
            m.current.objetivo = m.current.posicion = i;
            m.current.despertar();
            abrir(i, true, desde);
          }}
        />
      )}

      {/* Ficha del libro abierto */}
      {abierto !== null && (
        <FichaLibro
          libro={items[abierto].libro}
          aspecto={items[abierto].aspecto}
          gancho={items[abierto].gancho}
          motivo={items[abierto].motivo}
          puesto={esLista ? puestoDe(items, abierto) : undefined}
          origen={origen}
          cerrando={cerrando}
          alPedirCierre={() => pedirCierre()}
          alTerminarCierre={terminarCierre}
          sinMovimiento={sinMovimiento}
        />
      )}
    </section>
  );
}

/** Por qué va el primero o el último. Solo si es verdad: el primero es de los fáciles y el último, de los duros. */
function puestoDe(items: Item[], i: number): string | undefined {
  if (items.length < 2 || SOBRIOS.has(items[i].libro.slug)) return;
  if (i === 0 && items[i].libro.tramo === 1) return TEXTOS.ficha.primero;
  if (i === items.length - 1 && items[i].libro.tramo >= 3) return TEXTOS.ficha.ultimo;
}

/** Botón redondo de cristal con chevron, estilo Apple. */
function BotonFlecha({ direccion, desactivado, alPulsar }: { direccion: "anterior" | "siguiente"; desactivado: boolean; alPulsar: () => void }) {
  return (
    <button
      type="button"
      onClick={alPulsar}
      disabled={desactivado}
      aria-label={direccion === "anterior" ? "Libro anterior" : "Libro siguiente"}
      className="flex size-11 items-center justify-center rounded-full border border-linea bg-pista text-tinta shadow-[0_4px_14px_-6px_rgb(0_0_0/.25)] backdrop-blur-xl backdrop-saturate-150 transition hover:bg-mando active:scale-95 disabled:opacity-30 disabled:hover:bg-pista"
    >
      <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
        <path d={direccion === "anterior" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
      </svg>
    </button>
  );
}

/** true si la persona tiene activado «Reducir movimiento» en su sistema. */
function useReducirMovimiento() {
  const [reducir, setReducir] = useState(false);
  useEffect(() => {
    const consulta = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducir(consulta.matches);
    const cambio = () => setReducir(consulta.matches);
    consulta.addEventListener("change", cambio);
    return () => consulta.removeEventListener("change", cambio);
  }, []);
  return reducir;
}

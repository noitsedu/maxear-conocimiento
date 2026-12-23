import Link from "next/link";
import Formulario from "@/components/Formulario";

// Portada: solo el formulario. La estantería aparece al terminarlo.
export default function PaginaInicio() {
  return (
    <main className="flex min-h-screen flex-col items-center px-5 pt-10 pb-8 sm:px-6 sm:pt-16">
      <header className="text-center">
        <h1 className="text-[38px] leading-[1.05] font-semibold tracking-[-0.035em] text-balance text-tinta sm:text-[60px]">¿Cómo maxear tu conocimiento?</h1>
        <p className="mx-auto mt-3 max-w-[46ch] text-[17px] leading-snug tracking-[-0.01em] text-balance text-tinta-2 sm:text-[21px]">
          Seguro que tienes una nota llena de libros que «ya leerás». Contesta a seis preguntas y te doy una lista que sí vas a leer: por dónde
          empezar, qué va después y por qué.
        </p>
        <p className="mt-4 text-[14px] font-medium text-tinta-2 sm:text-[15px]">Más de 1.100 libros. Un minuto. Gratis.</p>
      </header>
      <div className="mt-8 flex w-full justify-center sm:mt-12">
        <Formulario />
      </div>
      <Link
        href="/los-52"
        className="mt-auto flex min-h-11 items-center rounded-full px-4 text-[15px] font-medium text-tinta-2 underline decoration-tinta-3 underline-offset-4 transition outline-none hover:text-tinta focus-visible:outline-2 focus-visible:outline-tinta"
      >
        ¿Prefieres no decidir nada? Aquí tienes 52, uno por semana
      </Link>
    </main>
  );
}

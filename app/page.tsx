import BotonSinDecidir from "@/components/BotonSinDecidir";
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
        <p className="mt-4 text-[14px] font-medium text-tinta-2 sm:text-[15px]">Más de 1.400 libros. Un minuto. Gratis.</p>
      </header>
      <div className="mt-8 flex w-full justify-center sm:mt-12">
        <Formulario />
      </div>
      <div className="mt-auto flex w-full justify-center pt-14 pb-4">
        <BotonSinDecidir />
      </div>
    </main>
  );
}

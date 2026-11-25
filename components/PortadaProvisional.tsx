import type { AspectoLibro } from "@/lib/portadas";
import type { Libro } from "@/lib/tipos";

// Portada tipográfica para los libros que todavía no tienen imagen.
export default function PortadaProvisional({ libro, aspecto }: { libro: Libro; aspecto: AspectoLibro }) {
  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-between p-[9%] text-center"
      style={{ background: aspecto.fondo, color: aspecto.texto, containerType: "size" }}
    >
      <span className="h-px w-1/3 opacity-60" style={{ background: aspecto.acento }} />
      <span className="text-[11cqw] leading-[1.05] font-semibold tracking-[-0.02em] text-balance">{libro.titulo}</span>
      <span className="text-[5cqw] tracking-[0.12em] uppercase opacity-80">{libro.autor}</span>
    </div>
  );
}

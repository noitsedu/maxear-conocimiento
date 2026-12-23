import type { Categoria, CategoriaId } from "@/lib/tipos";

// Colores de lomo por categoría (sección 4 del brief).
// - color: fondo del lomo
// - texto: color de título, autor y número
// - acento: filetes y franjas decorativas
const ORO = "#c9a24a";

export const categorias: Record<CategoriaId, Categoria> = {
  literatura: { id: "literatura", nombre: "Literatura", emoji: "📖", color: "#7a1f2b", texto: "#f4ece0", acento: ORO },
  filosofia: { id: "filosofia", nombre: "Filosofía", emoji: "💭", color: "#1f2a44", texto: "#eef0f5", acento: ORO },
  matematicas: { id: "matematicas", nombre: "Matemáticas", emoji: "🔢", color: "#1f4d3a", texto: "#eef3ee", acento: ORO },
  historia: { id: "historia", nombre: "Historia", emoji: "🏛", color: "#b0802f", texto: "#2b1d08", acento: "#5c3d0e" }, // texto oscuro: el claro no se leía bien sobre ocre
  "politica-economia": { id: "politica-economia", nombre: "Política y economía", emoji: "🌐", color: "#3e4a59", texto: "#eef1f4", acento: ORO },
  derecho: { id: "derecho", nombre: "Derecho", emoji: "⚖️", color: "#6b4423", texto: "#f6eee4", acento: ORO },
  psicologia: { id: "psicologia", nombre: "Psicología y hábitos", emoji: "🧠", color: "#b5532f", texto: "#fff6f0", acento: "#f1d9a6" },
  finanzas: { id: "finanzas", nombre: "Dinero y negocios", emoji: "💰", color: "#151515", texto: ORO, acento: ORO },
  biografia: { id: "biografia", nombre: "Biografías", emoji: "👤", color: "#ece4d3", texto: "#2a2420", acento: "#8a6a2f" },
  arte: { id: "arte", nombre: "Arte", emoji: "🎨", color: "#2f4f6f", texto: "#f1ede4", acento: ORO },
  ciencia: { id: "ciencia", nombre: "Ciencia", emoji: "🔬", color: "#12496b", texto: "#eef4f8", acento: ORO },
  tecnologia: { id: "tecnologia", nombre: "Tecnología", emoji: "💻", color: "#2b2d42", texto: "#eef0f5", acento: ORO },
  "ciencia-ficcion": { id: "ciencia-ficcion", nombre: "Ciencia ficción y fantasía", emoji: "🚀", color: "#3a1f5c", texto: "#f3eef9", acento: ORO },
  misterio: { id: "misterio", nombre: "Misterio y suspense", emoji: "🔎", color: "#1c1c1e", texto: "#f5f1e8", acento: ORO },
  especial: { id: "especial", nombre: "Especial (Stilton)", emoji: "🧀", color: "#f2c230", texto: "#2a2008", acento: "#7a5a10" },
};

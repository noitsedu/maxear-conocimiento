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
  politica: { id: "politica", nombre: "Política", emoji: "🌐", color: "#3e4a59", texto: "#eef1f4", acento: ORO },
  economia: { id: "economia", nombre: "Economía", emoji: "📈", color: "#24505a", texto: "#eef4f4", acento: ORO },
  negocios: { id: "negocios", nombre: "Negocios", emoji: "💼", color: "#23364f", texto: "#f3efe2", acento: ORO },
  dinero: { id: "dinero", nombre: "Educación financiera", emoji: "🐖", color: "#0f4d3a", texto: "#f4f1de", acento: ORO },
  estadistica: { id: "estadistica", nombre: "Estadística y datos", emoji: "📊", color: "#274c77", texto: "#eef3f8", acento: ORO },
  problemas: { id: "problemas", nombre: "Resolver problemas", emoji: "🧩", color: "#6b3a7d", texto: "#f7effa", acento: ORO },
  "filosofia-practica": { id: "filosofia-practica", nombre: "Filosofía práctica", emoji: "🏺", color: "#4a5a3c", texto: "#f3f3e6", acento: ORO },
  "desarrollo-personal": { id: "desarrollo-personal", nombre: "Hábitos y desarrollo personal", emoji: "🌱", color: "#a8442a", texto: "#fff4ec", acento: "#f1d9a6" },
  derecho: { id: "derecho", nombre: "Derecho y justicia", emoji: "⚖️", color: "#6b4423", texto: "#f6eee4", acento: ORO },
  psicologia: { id: "psicologia", nombre: "Psicología", emoji: "🧠", color: "#b5532f", texto: "#fff6f0", acento: "#f1d9a6" },
  finanzas: { id: "finanzas", nombre: "Finanzas técnicas", emoji: "💰", color: "#151515", texto: ORO, acento: ORO },
  biografia: { id: "biografia", nombre: "Vidas reales", emoji: "👤", color: "#ece4d3", texto: "#2a2420", acento: "#8a6a2f" },
  arte: { id: "arte", nombre: "Arte", emoji: "🎨", color: "#2f4f6f", texto: "#f1ede4", acento: ORO },
  ciencia: { id: "ciencia", nombre: "Ciencia", emoji: "🔬", color: "#12496b", texto: "#eef4f8", acento: ORO },
  programacion: { id: "programacion", nombre: "Informática y programación", emoji: "⌨️", color: "#17324d", texto: "#eef5fb", acento: ORO },
  ia: { id: "ia", nombre: "Inteligencia artificial", emoji: "🤖", color: "#41276b", texto: "#f4eefc", acento: ORO },
  tecnologia: { id: "tecnologia", nombre: "Tecnología", emoji: "💻", color: "#2b2d42", texto: "#eef0f5", acento: ORO },
  "ciencia-ficcion": { id: "ciencia-ficcion", nombre: "Ciencia ficción y fantasía", emoji: "🚀", color: "#3a1f5c", texto: "#f3eef9", acento: ORO },
  misterio: { id: "misterio", nombre: "Misterio y suspense", emoji: "🔎", color: "#1c1c1e", texto: "#f5f1e8", acento: ORO },
  salud: { id: "salud", nombre: "Salud y deporte", emoji: "🏃", color: "#1f6f5c", texto: "#f0f7f2", acento: ORO },
  naturaleza: { id: "naturaleza", nombre: "Naturaleza y animales", emoji: "🌿", color: "#38562f", texto: "#f2f5e8", acento: ORO },
  viajes: { id: "viajes", nombre: "Viajes y aventura", emoji: "🧭", color: "#8a4b1f", texto: "#fff3e4", acento: ORO },
  comunicacion: { id: "comunicacion", nombre: "Hablar y escribir bien", emoji: "🎤", color: "#8e2f4f", texto: "#fdeff3", acento: ORO },
  mitos: { id: "mitos", nombre: "Mitos y religiones", emoji: "🏛️", color: "#3f2a5e", texto: "#f5eefc", acento: ORO },
  "musica-cine": { id: "musica-cine", nombre: "Música y cine", emoji: "🎬", color: "#241a2e", texto: "#f6eef8", acento: ORO },
  comic: { id: "comic", nombre: "Cómic y novela gráfica", emoji: "💬", color: "#b3322b", texto: "#fff5ee", acento: ORO },
  humor: { id: "humor", nombre: "Humor", emoji: "😄", color: "#f0b429", texto: "#2a1c05", acento: "#7a4d08" },
  especial: { id: "especial", nombre: "Especial (Stilton)", emoji: "🧀", color: "#f2c230", texto: "#2a2008", acento: "#7a5a10" },
};

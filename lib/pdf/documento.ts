import { ANCHOS } from "@/lib/pdf/anchos";

// Un generador de PDF mínimo, sin librerías: texto, rectángulos de color y enlaces.
// Usa las letras que todos los lectores de PDF traen de serie (Helvetica y Times).
// Las coordenadas van en puntos y desde arriba a la izquierda, como en una web.

export type Letra = keyof typeof ANCHOS;
const FUENTES: Record<Letra, [id: string, nombre: string]> = {
  normal: ["F1", "Helvetica"],
  negrita: ["F2", "Helvetica-Bold"],
  libro: ["F3", "Times-Roman"],
};
export const ANCHO = 595; // A4
export const ALTO = 842;

// Las letras de serie solo entienden 256 signos (Windows-1252). Lo que no esté, pierde el acento («ć» → «c»).
const TABLA = new Map([...new TextDecoder("windows-1252").decode(Uint8Array.from({ length: 256 }, (_, i) => i))].map((c, i) => [c, i]));
const codigos = (texto: string) =>
  [...texto.normalize("NFC")].map((c) => TABLA.get(c) ?? TABLA.get({ ł: "l", Ł: "L", đ: "d" }[c] ?? c.normalize("NFD")[0]) ?? 63);

export const medir = (texto: string, letra: Letra, tam: number) => (codigos(texto).reduce((s, c) => s + (ANCHOS[letra][c - 32] ?? 0), 0) * tam) / 1000;

/** Corta un texto en líneas que caben en «ancho». */
export function enLineas(texto: string, letra: Letra, tam: number, ancho: number): string[] {
  const lineas: string[] = [];
  let actual = "";
  for (const palabra of texto.split(/\s+/)) {
    const probar = actual ? `${actual} ${palabra}` : palabra;
    if (actual && medir(probar, letra, tam) > ancho) {
      lineas.push(actual);
      actual = palabra;
    } else actual = probar;
  }
  return actual ? [...lineas, actual] : lineas;
}

const color = (hex: string) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(3)).join(" ");
const cadena = (texto: string) => `(${codigos(texto).map((c) => (c < 32 || c > 126 || c === 40 || c === 41 || c === 92 ? `\\${c.toString(8).padStart(3, "0")}` : String.fromCharCode(c))).join("")})`;

export class Documento {
  private paginas: { dibujo: string[]; enlaces: string[] }[] = [];
  private get pagina() {
    return this.paginas[this.paginas.length - 1];
  }
  nuevaPagina() {
    this.paginas.push({ dibujo: [], enlaces: [] });
  }
  texto(t: string, x: number, y: number, letra: Letra, tam: number, tinta = "#1d1d1f") {
    this.pagina.dibujo.push(`BT /${FUENTES[letra][0]} ${tam} Tf ${color(tinta)} rg ${x.toFixed(1)} ${(ALTO - y).toFixed(1)} Td ${cadena(t)} Tj ET`);
  }
  rectangulo(x: number, y: number, ancho: number, alto: number, relleno: string) {
    this.pagina.dibujo.push(`${color(relleno)} rg ${x.toFixed(1)} ${(ALTO - y - alto).toFixed(1)} ${ancho.toFixed(1)} ${alto.toFixed(1)} re f`);
  }
  /** Texto subrayado que abre una dirección. Devuelve cuánto ocupa. */
  enlace(t: string, url: string, x: number, y: number, tam: number, tinta = "#0b57d0") {
    const w = medir(t, "negrita", tam);
    this.texto(t, x, y, "negrita", tam, tinta);
    this.rectangulo(x, y + 2, w, 0.6, tinta);
    // encodeURI ya deja la dirección sin signos raros; solo hay que proteger los paréntesis
    const uri = url.replace(/\(/g, "%28").replace(/\)/g, "%29");
    this.pagina.enlaces.push(`<</Type/Annot/Subtype/Link/Border[0 0 0]/Rect[${[x - 2, ALTO - y - 5, x + w + 2, ALTO - y + tam].map((v) => v.toFixed(1)).join(" ")}]/A<</S/URI/URI(${uri})>>>>`);
    return w;
  }

  terminar(titulo: string): Uint8Array<ArrayBuffer> {
    const objetos: string[] = [];
    const nuevo = (o: string) => objetos.push(o); // devuelve su número
    nuevo("<</Type/Catalog/Pages 2 0 R/Lang(es-ES)>>");
    nuevo(""); // índice de páginas: se rellena al final
    const fuentes = Object.values(FUENTES).map(([id, nombre]) => `/${id} ${nuevo(`<</Type/Font/Subtype/Type1/BaseFont/${nombre}/Encoding/WinAnsiEncoding>>`)} 0 R`);
    const hojas = this.paginas.map(({ dibujo, enlaces }) => {
      const contenido = dibujo.join("\n");
      const c = nuevo(`<</Length ${contenido.length}>>\nstream\n${contenido}\nendstream`);
      return `${nuevo(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${ANCHO} ${ALTO}]/Resources<</Font<<${fuentes.join("")}>>>>/Contents ${c} 0 R/Annots[${enlaces.join("")}]>>`)} 0 R`;
    });
    objetos[1] = `<</Type/Pages/Kids[${hojas.join(" ")}]/Count ${hojas.length}>>`;
    const info = nuevo(`<</Title${cadena(titulo)}>>`);

    // Todo es ASCII, así que un carácter = un byte y las posiciones cuadran
    let pdf = "%PDF-1.4\n";
    const posiciones = objetos.map((o, i) => {
      const p = pdf.length;
      pdf += `${i + 1} 0 obj\n${o}\nendobj\n`;
      return p;
    });
    const tabla = pdf.length;
    pdf += `xref\n0 ${objetos.length + 1}\n0000000000 65535 f \n${posiciones.map((p) => `${String(p).padStart(10, "0")} 00000 n \n`).join("")}`;
    pdf += `trailer\n<</Size ${objetos.length + 1}/Root 1 0 R/Info ${info} 0 R>>\nstartxref\n${tabla}\n%%EOF\n`;
    return new TextEncoder().encode(pdf);
  }
}

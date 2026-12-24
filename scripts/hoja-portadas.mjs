// Hoja para revisar a ojo las portadas del catálogo → public/revision-catalogo.html (no se publica)
//   node scripts/hoja-portadas.mjs   y abrir http://localhost:3000/revision-catalogo.html?p=1
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
const leer = (f) => JSON.parse(readFileSync(f, "utf8"));
const portadas = leer("data/portadas.json");
// Con «sin-guardar», solo las que aún no están en Git. Con «nuevas», solo las de los libros a los que ya se rechazó alguna
const guardadas = process.argv[2] === "sin-guardar" ? JSON.parse(execSync("git show HEAD:data/portadas.json", { maxBuffer: 1e8 })) : null;
const repesca = process.argv[2] === "nuevas" ? new Set(leer("data/portadas-rechazadas.json").map((x) => x.split(":")[0])) : null;
const libros = leer("data/catalogo.json").filter((l) => portadas[l.slug] && !portadas[l.slug].isbn13 && (!repesca || repesca.has(l.slug)) && (!guardadas || !guardadas[l.slug])).map((l) => [l.slug, l.soloEn ? l.en : l.titulo, l.autor]);
writeFileSync("public/revision-catalogo.html", `<!doctype html><meta charset="utf-8"><title>Revisión de portadas</title>
<style>body{margin:6px;font:11px/1.15 system-ui;background:#fff}main{display:grid;grid-template-columns:repeat(18,1fr);gap:6px}img{width:100%;height:118px;object-fit:contain;background:#ddd}b{display:block;height:25px;overflow:hidden;font-weight:500}</style><main></main>
<script>const L=${JSON.stringify(libros)},p=+(new URLSearchParams(location.search).get("p")||1),N=90;document.querySelector("main").innerHTML=L.slice((p-1)*N,p*N).map(([s,t,a],i)=>'<div title="'+s+'"><img src="/portadas/'+s+'.jpg"><b>'+((p-1)*N+i+1)+' '+t+' · '+a+'</b></div>').join("")</script>`);
console.log(`${libros.length} portadas en ${Math.ceil(libros.length / 90)} páginas`);

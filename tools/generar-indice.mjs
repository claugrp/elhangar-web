#!/usr/bin/env node
/* Regenera assets/js/search-index.js escaneando noticias/, guias/ y lore/.
   Uso (desde la raíz del repo):  node tools/generar-indice.mjs [--check]
   - Título: <h1> si existe; si no, <title> sin el sufijo «— El Hangar».
   - Resumen: <meta name="description">; si falta, primer <p class="standfirst">.
   - Fecha: <time datetime="AAAA-MM-DD"> si existe (noticias diarias).
   - Etiquetas: <meta name="keywords"> separadas por comas, si existe.
   Sin dependencias. --check no escribe: falla si el índice está desactualizado. */
import { readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SECTIONS = { noticias: "noticia", guias: "guia", lore: "lore" };
const SKIP = new Set(["plantilla-noticia-diaria.html"]);

const strip = (s) => (s || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
  .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'");
const pick = (html, re) => { const m = html.match(re); return m ? strip(m[1]) : ""; };

const entries = [];
for (const [dir, type] of Object.entries(SECTIONS)) {
  const abs = join(root, dir);
  if (!existsSync(abs)) continue;
  for (const file of readdirSync(abs).filter((f) => f.endsWith(".html") && !SKIP.has(f)).sort()) {
    const html = readFileSync(join(abs, file), "utf8");
    const title = pick(html, /<h1[^>]*>([\s\S]*?)<\/h1>/i) ||
      pick(html, /<title>([\s\S]*?)<\/title>/i).replace(/\s*[—|-]\s*(Lore\s+)?El Hangar\s*$/i, "");
    const excerpt = pick(html, /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) ||
      pick(html, /<p[^>]+class=["'][^"']*standfirst[^"']*["'][^>]*>([\s\S]*?)<\/p>/i);
    const date = pick(html, /<time[^>]+datetime=["'](\d{4}-\d{2}-\d{2})["']/i);
    const keywords = pick(html, /<meta[^>]+name=["']keywords["'][^>]+content=["']([^"']*)["']/i);
    if (!title) { console.error(`AVISO: sin título, se salta ${dir}/${file}`); continue; }
    const entry = { type, ...(date ? { date } : {}), title, excerpt,
      tags: keywords ? keywords.split(",").map((t) => t.trim()).filter(Boolean) : [],
      url: `${dir}/${file}` };
    entries.push(entry);
  }
}
entries.sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")) ||
  a.type.localeCompare(b.type) || a.title.localeCompare(b.title, "es"));

const out = `/* Índice de búsqueda de El Hangar: noticias, guías y lore.
   GENERADO por tools/generar-indice.mjs — no editar a mano.
   Tras crear una noticia/guía/lore: node tools/generar-indice.mjs */
window.ELHANGAR_SEARCH_INDEX = ${JSON.stringify(entries, null, 2)};
`;
const target = join(root, "assets/js/search-index.js");
if (process.argv.includes("--check")) {
  const current = existsSync(target) ? readFileSync(target, "utf8") : "";
  if (current !== out) { console.error("search-index.js desactualizado: ejecuta node tools/generar-indice.mjs"); process.exit(1); }
  console.log(`Índice al día: ${entries.length} entradas.`);
} else {
  writeFileSync(target, out);
  console.log(`Índice regenerado: ${entries.length} entradas -> assets/js/search-index.js`);
}

# El Hangar — Star Citizen en español

Web estática (HTML/CSS/JS, sin build) desplegada en Cloudflare Pages:
<https://elhangar-web.pages.dev/>

## Estructura

- `index.html` — portada (noticias, guías, lore, randomizador de referidos).
- `buscar.html` — buscador de noticias, guías y lore, sin dependencias:
  insensible a acentos, AND entre términos, filtros por tipo y `?q=`
  compatible. Índice en `assets/js/search-index.js`
  (regenerar con `node tools/generar-indice.mjs`).
- `noticias/` — noticias (plantilla en `noticias/plantilla-noticia-diaria.html`).
- `guias/` — guías: empezar en Star Citizen, PTU vs Live, código de
  referido, StarDeck, elegir nave y profesiones. Hub comparativo de naves
  starter en `guias/naves-starter.html` (Aurora MR, Mustang Alpha, Cutter,
  Pisces, Avenger Titan y 100i).
- `lore/` — trasfondo del verso.
- `assets/` — CSS, JS (`data.js`, `main.js`, buscador) e imágenes.
- `functions/api/referrals.js` — randomizador de códigos de referido:
  `GET`/`POST /api/referrals` sobre Cloudflare D1 (binding `DB`,
  base `elhangar-referrals`, ver `wrangler.toml`).
- `functions/api/health.js` — `GET /api/health`: 200 si D1 responde.
- `migrations/` — migraciones D1 (tabla `referral_codes` e índice).
- `sitemap.xml` / `robots.txt` — mapa del sitio (23 URL) y reglas para
  rastreadores; actualizar el sitemap al añadir páginas.
- `wrangler.toml` — configuración de Cloudflare Pages + D1.
  No sustituir el `database_id` por placeholders.

## Desarrollo

Sin build: servir la carpeta con cualquier servidor estático, o
`npm run dev` (wrangler) para probar también `/api/*` con D1.

## Noticias diarias

1. Copiar `noticias/plantilla-noticia-diaria.html` a
   `noticias/AAAA-MM-DD-slug.html`, rellenar y quitar `noindex`.
2. Tarjeta nueva primera en `news` de `assets/js/data.js` + fecha `updated`.
3. Regenerar el índice del buscador: `node tools/generar-indice.mjs`.

Fan site no oficial. Star Citizen® y Squadron 42® son marcas de
Cloud Imperium Rights LLC / Cloud Imperium Rights Ltd.

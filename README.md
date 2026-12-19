# El Hangar — buscador + noticias diarias + Cloudflare (paquete listo para aplicar)

Paquete preparado el 2026-12-19 sobre la estructura real del repo
`claugrp/elhangar-web` (portada con `assets/js/data.js` + `main.js`,
`noticias/` 4, `guias/` 4, `lore/` 4, randomizador con
`functions/api/referrals.js`, `wrangler.toml` con D1 `DB` ya conectado y
`migrations/0001_referral_codes.sql`). **Todavía no aplicado al repo ni a
la web en vivo**: falta aprobación para procesar el clon (edición/pruebas/
subida). Nada de esto toca `styles.css`, `main.js` ni `data.js`: solo
archivos nuevos y un enlace en la navegación.

## Qué trae

| Archivo | Qué hace |
|---|---|
| `buscar.html` | Página de buscador (misma cabecera/pie/clases que la portada). |
| `assets/js/search-index.js` | Índice cliente con las 12 piezas actuales: 4 noticias, 4 guías, 4 lore (título, resumen, etiquetas, fecha, URL). |
| `assets/js/search.js` | Buscador sin dependencias: insensible a acentos, AND entre términos, ranking título > etiquetas > resumen, filtro Noticias/Guías/Lore, `?q=` compartible, tecla `/` enfoca, `Esc` limpia. Resultados con `textContent` (sin `innerHTML` con datos). |
| `assets/css/search.css` | Estilos del buscador en archivo aparte, reutilizando variables negro/amarillo. No modifica `styles.css`. |
| `tools/generar-indice.mjs` | Regenera el índice escaneando `noticias/ guias/ lore/` (h1, meta description, `<time datetime>`, meta keywords). `--check` avisa si está desactualizado. Excluye la plantilla. |
| `noticias/plantilla-noticia-diaria.html` | Estructura de noticia diaria con checklist: titular directo sin etiquetas Hecho/Declaración/Opinión, standfirst, «Lo esencial en 30 segundos», imagen oficial CIG con crédito, fuente oficial al final, referido aditivo, JSON-LD `NewsArticle`, meta keywords para el buscador. |
| `functions/api/health.js` | `GET /api/health`: `{ok, service, db}`; 200 si D1 responde, 503 si no. Para verificar despliegues sin exponer datos. |
| `migrations/0002_referral_codes_index.sql` | Índice por `created_at` para `GET /api/referrals`. Idempotente, no toca datos. |
| `_headers` | Cabeceras Cloudflare conservadoras (sin CSP, para no romper iframes de YouTube). GitHub Pages lo ignora. |
| `package.json` | Scripts `dev` / `deploy` / `db:migrate:*` / `indice` con `npx wrangler`. Sin dependencias ni build. |
| `.gitignore` | `.wrangler/`, `.dev.vars*`, `node_modules/`. |
| `wrangler.toml` | **Solo referencia. NO copiar encima**: el del repo ya lleva el `database_id` real de D1. Este añade `migrations_dir = "migrations"` como única mejora sugerida. |

## Aplicación (cuando se apruebe, ~10 min)

1. Copiar al repo todo lo anterior **excepto** `wrangler.toml` (y este README
   puede ir como `docs/buscador-cloudflare.md` o no subirse).
2. En `index.html`, añadir un enlace en `.links` tras Lore:
   `<a href="buscar.html">Buscar</a>` — único cambio sobre archivo existente.
3. Opcional en `wrangler.toml` del repo: añadir `migrations_dir = "migrations"`
   bajo `[[d1_databases]]`, sin tocar binding ni `database_id`.
4. Verificar en local o en preview: portada, `buscar.html`,
   `buscar.html?q=genesis`, `buscar.html?q=vanduul` + filtro Lore,
   una noticia, el randomizador. En GitHub Pages el buscador funciona igual
   (es cliente); `/api/*` solo existe en Cloudflare, como hasta ahora.

## Noticias diarias (rutina)

1. Copiar `noticias/plantilla-noticia-diaria.html` a
   `noticias/AAAA-MM-DD-slug.html` y rellenar (checklist dentro del archivo).
   Quitar la línea `noindex`.
2. Imagen oficial CIG nueva y nítida en `assets/img/` (naves en acción antes
   que render quieto), crédito CIG/RSI.
3. Tarjeta nueva primera en `news` de `assets/js/data.js` + fecha `updated`.
4. Índice: `node tools/generar-indice.mjs` (o `npm run indice`).
   ⚠️ La primera regeneración sustituye las etiquetas escritas a mano del
   índice inicial por las `meta keywords` de cada artículo: antes de
   regenerar, añadir `meta keywords` a las 12 piezas actuales (las etiquetas
   del índice actual sirven tal cual) o seguir editando el índice a mano.
5. Publicar y verificar portada + artículo + `buscar.html?q=<tema>`.

## Cloudflare (cuando se migre de GitHub Pages)

Ya está casi todo: Pages sirve la raíz (`pages_build_output_dir = "."`),
`functions/api/referrals.js` + D1 `elhangar-referrals` con binding `DB`.
Queda:

```bash
npx wrangler d1 migrations apply elhangar-referrals --remote   # aplica 0001+0002
npx wrangler pages deploy .                                    # o conectar el repo en el panel
curl https://<proyecto>.pages.dev/api/health                   # {"ok":true,...,"db":true}
curl https://<proyecto>.pages.dev/api/referrals                # lista de códigos
```

Dominio propio: se conecta después en Cloudflare Pages sin cambiar código.
El buscador no necesita backend: seguirá funcionando igual tras migrar.

## Verificación hecha (sobre el paquete, no sobre el repo)

- `node --check` en `search.js`, `search-index.js`, `generar-indice.mjs`: OK.
- Búsqueda sobre el índice real de 12 entradas: `genesis` (sin acento) →
  Alpha 5.0 Live; `alpha live` (AND) → 1 resultado; `vanduul` + Lore → 1;
  `referido` + Guías → 2; término inexistente → 0; vacío → 12.
- Generador sobre fixture propio: extrae título/resumen/fecha/keywords,
  excluye la plantilla y `--check` pasa tras regenerar.
- `health.js` ejecutado con env simulado: sin DB → 503 `db:false`;
  con DB → 200 `db:true`.
- No verificado en navegador ni contra el repo en vivo (pendiente de
  aprobación para procesar el clon y desplegar).

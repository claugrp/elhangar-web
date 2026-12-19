# El Hangar — web
Web estática profesional (HTML/CSS/JS) lista para GitHub Pages. Sin Command Uplink.
Publicada en https://claugrp.github.io/elhangar-web/ · Repo `claugrp/elhangar-web`.

## Diseño (reglas de Claudio, 19 dic 2026)
- Títulos contenidos: h1 portada máx. ~3.9rem, h1 artículo máx. ~2.7rem, h2 máx. ~2.1rem. Nada de titulares que tapen el texto.
- Layout ancho: contenedor 1440px con padding fluido; artículos hasta 1160px con texto a 76ch.
- Responsive real: nav con enlaces desplazables en móvil, rejillas 3→2→1, tablas con scroll horizontal, sin overflow-x.
- Noticias con contenido rico: standfirst, caja «Lo esencial en 30 segundos», secciones, hecho/opinión separados, fuentes oficiales. Plantilla: `noticias/alpha-5-0-rc1-vr.html`.
- Guía de inicio completa con índice lateral (`.guide-layout` + `.toc`).

## Actualización diaria
1. Editar `assets/js/data.js`: fecha, noticias (tarjeta con resumen rico) y vídeos.
2. Crear artículo en `noticias/` o guía en `guias/` copiando una existente (misma estructura y clases).
3. Imagen oficial CIG nueva y nítida en `assets/img/`, crédito CIG/RSI; naves en acción antes que renders quietos.
4. Referido STAR-RC3B-2NZY siempre aditivo al final, sin borrar contenido existente.
5. Subir cambios al repo y verificar la URL pública (portada + artículo).

## Secciones
- Noticias: `noticias/` · Guías: `guias/` · Lore: `lore/` (adaptado de publicaciones oficiales CIG, con fuentes en cada artículo).

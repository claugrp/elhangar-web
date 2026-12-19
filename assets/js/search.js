/* Buscador cliente de El Hangar: sin dependencias, sin servidor.
   Lee window.ELHANGAR_SEARCH_INDEX (assets/js/search-index.js).
   Funciona en GitHub Pages y en Cloudflare Pages por igual.
   - Insensible a acentos y mayúsculas ("genesis" encuentra "Génesis").
   - Todos los términos deben aparecer (AND); título > etiquetas > resumen.
   - Filtro por tipo (noticia/guía/lore), ?q= en la URL, tecla "/" enfoca.
   - Resultados construidos con textContent: sin innerHTML con datos. */
(function () {
  "use strict";
  var fold = function (s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  };
  var terms = function (q) { return fold(q).split(/[^a-z0-9]+/).filter(Boolean); };

  function score(entry, ts) {
    var title = fold(entry.title), tags = fold((entry.tags || []).join(" ")),
        body = fold(entry.excerpt) + " " + fold(entry.type);
    var total = 0;
    for (var i = 0; i < ts.length; i++) {
      var t = ts[i], s = 0;
      if (title.indexOf(t) === 0) s += 12;
      else if (title.indexOf(t) !== -1) s += 8;
      if (tags.indexOf(t) !== -1) s += 5;
      if (body.indexOf(t) !== -1) s += 2;
      if (!s) return 0; /* AND: un término ausente descarta */
      total += s;
    }
    return total;
  }

  function search(index, query, type) {
    var ts = terms(query);
    return (index || [])
      .filter(function (e) { return !type || type === "todo" || e.type === type; })
      .map(function (e) { return { entry: e, score: ts.length ? score(e, ts) : 1 }; })
      .filter(function (r) { return r.score > 0; })
      .sort(function (a, b) {
        return b.score - a.score ||
          String(b.entry.date || "").localeCompare(String(a.entry.date || "")) ||
          a.entry.title.localeCompare(b.entry.title, "es");
      })
      .map(function (r) { return r.entry; });
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { fold: fold, terms: terms, score: score, search: search };
  }
  if (typeof document === "undefined") return;

  var input = document.getElementById("search-input");
  var results = document.getElementById("search-results");
  var status = document.getElementById("search-status");
  var filters = document.querySelectorAll("[data-search-filter]");
  if (!input || !results) return;

  var LABELS = { noticia: "Noticia", guia: "Guía", lore: "Lore" };
  var activeType = "todo";

  function render() {
    var found = search(window.ELHANGAR_SEARCH_INDEX || [], input.value, activeType);
    results.textContent = "";
    found.forEach(function (e) {
      var card = document.createElement("article"); card.className = "card guide";
      var tag = document.createElement("span"); tag.className = "tag";
      tag.textContent = (LABELS[e.type] || e.type) + (e.date ? " · " + e.date : "");
      var h = document.createElement("h3");
      var a = document.createElement("a"); a.href = e.url; a.textContent = e.title;
      h.appendChild(a);
      var p = document.createElement("p"); p.textContent = e.excerpt || "";
      card.appendChild(tag); card.appendChild(h); card.appendChild(p);
      results.appendChild(card);
    });
    if (status) {
      status.textContent = found.length
        ? found.length + (found.length === 1 ? " resultado" : " resultados")
        : "Sin resultados. Prueba con menos palabras: «PTU», «referido», «Vanduul»…";
    }
    try {
      var url = new URL(location.href);
      if (input.value.trim()) url.searchParams.set("q", input.value.trim());
      else url.searchParams.delete("q");
      history.replaceState(null, "", url);
    } catch (_) {}
  }

  input.addEventListener("input", render);
  filters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeType = btn.getAttribute("data-search-filter") || "todo";
      filters.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("primary", on); b.classList.toggle("ghost", !on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      render();
    });
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
      ev.preventDefault(); input.focus();
    }
    if (ev.key === "Escape" && document.activeElement === input) {
      input.value = ""; render();
    }
  });

  var initial = new URLSearchParams(location.search).get("q");
  if (initial) input.value = initial;
  render();
})();

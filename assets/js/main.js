const d=window.ELHANGAR;
document.querySelectorAll('[data-updated]').forEach(e=>e.textContent=d.updated);
const news=document.getElementById('news-grid');
const parseSpanishDate=value=>{const months={ene:0,feb:1,mar:2,abr:3,may:4,jun:5,jul:6,ago:7,sep:8,oct:9,nov:10,dic:11};const match=String(value||'').trim().toLowerCase().match(/^(\d{1,2})\s+([a-z]+)\.?\s+(\d{4})/);if(!match||months[match[2].slice(0,3)]===undefined)return 0;return Date.UTC(+match[3],months[match[2].slice(0,3)],+match[1]);};const sortedNews=[...(d.news||[])].sort((a,b)=>parseSpanishDate(b.date)-parseSpanishDate(a.date));if(news)news.innerHTML=sortedNews.map(n=>`<article class="card"><a href="${n.url}"><img src="${n.img}" alt=""><div class="card-body"><span class="tag">${n.tag}</span><h3>${n.title}</h3><p>${n.text}</p><span class="meta">${n.date} · Leer en El Hangar →</span></div></a></article>`).join('');
const videos=document.getElementById('video-grid');
if(videos)videos.innerHTML=d.videos.map(v=>`<div><div class="video"><iframe loading="lazy" src="https://www.youtube-nocookie.com/embed/${v.id}" title="${v.title}" allowfullscreen></iframe></div><h3>${v.title}</h3></div>`).join('');
async function copyCode(){await navigator.clipboard.writeText('STAR-RC3B-2NZY');const b=document.getElementById('copy');if(b)b.textContent='Código copiado ✓'}

/* Randomizador de referidos: API Cloudflare Pages + D1; respaldo local honesto en hosting estático. */
(() => {
  const seed = 'STAR-RC3B-2NZY';
  const codeEl = document.getElementById('random-code');
  if (!codeEl) return;
  const linkEl = document.getElementById('random-link');
  const statusEl = document.getElementById('randomizer-status');
  const messageEl = document.getElementById('randomizer-message');
  const form = document.getElementById('randomizer-form');
  const input = document.getElementById('referral-code');
  const valid = code => /^STAR-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code);
  const normalize = value => String(value || '').trim().toUpperCase();
  let pool = [seed];
  let apiOnline = false;
  try {
    const local = JSON.parse(localStorage.getItem('elhangar-referral-codes') || '[]').map(normalize).filter(valid);
    pool = [...new Set([seed, ...local])];
  } catch (_) {}
  function show(code) {
    codeEl.textContent = code;
    linkEl.href = `https://www.robertsspaceindustries.com/enlist?referral=${encodeURIComponent(code)}`;
  }
  function pick() { show(pool[Math.floor(Math.random() * pool.length)] || seed); }
  function status() {
    statusEl.textContent = apiOnline
      ? `${pool.length} código${pool.length === 1 ? '' : 's'} en el randomizador comunitario.`
      : `${pool.length} código${pool.length === 1 ? '' : 's'} disponible${pool.length === 1 ? '' : 's'}. La lista compartida se activa al conectar Cloudflare; hasta entonces, los códigos añadidos quedan en este navegador.`;
  }
  async function load() {
    try {
      const res = await fetch('/api/referrals', { headers: { accept: 'application/json' } });
      if (!res.ok) throw new Error('api');
      const data = await res.json();
      const codes = (data.codes || []).map(normalize).filter(valid);
      if (codes.length) pool = [...new Set(codes)];
      apiOnline = true;
    } catch (_) { apiOnline = false; }
    pick(); status();
  }
  document.getElementById('random-again').addEventListener('click', pick);
  document.getElementById('copy-random').addEventListener('click', async event => {
    await navigator.clipboard.writeText(codeEl.textContent.trim());
    event.currentTarget.textContent = 'Código copiado ✓';
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const code = normalize(input.value);
    messageEl.className = 'randomizer-message';
    if (!valid(code)) {
      messageEl.textContent = 'Ese código no tiene formato STAR-XXXX-XXXX.';
      messageEl.classList.add('error'); return;
    }
    if (apiOnline) {
      try {
        const res = await fetch('/api/referrals', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code }) });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || 'No se pudo añadir.');
        if (!pool.includes(code)) pool.push(code);
        messageEl.textContent = data.created ? 'Código añadido al randomizador.' : 'Ese código ya estaba en el randomizador.';
      } catch (error) {
        messageEl.textContent = error.message || 'No se pudo añadir ahora.';
        messageEl.classList.add('error'); return;
      }
    } else {
      if (!pool.includes(code)) pool.push(code);
      try { localStorage.setItem('elhangar-referral-codes', JSON.stringify(pool.filter(c => c !== seed))); } catch (_) {}
      messageEl.textContent = 'Código guardado en este navegador hasta activar la lista compartida de Cloudflare.';
    }
    messageEl.classList.add('ok'); input.value = ''; show(code); status();
  });
  load();
})();

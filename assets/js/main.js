const d=window.ELHANGAR;
document.querySelectorAll('[data-updated]').forEach(e=>e.textContent=d.updated);
const news=document.getElementById('news-grid');
if(news)news.innerHTML=d.news.map(n=>`<article class="card"><a href="${n.url}"><img src="${n.img}" alt=""><div class="card-body"><span class="tag">${n.tag}</span><h3>${n.title}</h3><p>${n.text}</p><span class="meta">${n.date} · Leer en El Hangar →</span></div></a></article>`).join('');
const videos=document.getElementById('video-grid');
if(videos)videos.innerHTML=d.videos.map(v=>`<div><div class="video"><iframe loading="lazy" src="https://www.youtube-nocookie.com/embed/${v.id}" title="${v.title}" allowfullscreen></iframe></div><h3>${v.title}</h3></div>`).join('');
async function copyCode(){await navigator.clipboard.writeText('STAR-RC3B-2NZY');const b=document.getElementById('copy');if(b)b.textContent='Código copiado ✓'}

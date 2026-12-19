const CODE_RE = /^STAR-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});
const normalize = value => String(value || '').trim().toUpperCase();

export async function onRequestGet({ env }) {
  if (!env.DB) return json({ error: 'Falta conectar la base D1.' }, 503);
  const { results } = await env.DB.prepare(
    'SELECT code FROM referral_codes ORDER BY created_at ASC'
  ).all();
  return json({ codes: results.map(row => row.code) });
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: 'Falta conectar la base D1.' }, 503);
  let payload;
  try { payload = await request.json(); } catch { return json({ error: 'Código no válido.' }, 400); }
  const code = normalize(payload.code);
  if (!CODE_RE.test(code)) return json({ error: 'El código debe tener formato STAR-XXXX-XXXX.' }, 400);
  const result = await env.DB.prepare(
    'INSERT OR IGNORE INTO referral_codes (code) VALUES (?)'
  ).bind(code).run();
  return json({ code, created: result.meta.changes > 0 }, result.meta.changes > 0 ? 201 : 200);
}

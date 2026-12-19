/* GET /api/health — comprobación rápida de despliegue Cloudflare.
   No expone datos: solo si la función vive y si el binding D1 responde.
   En GitHub Pages esta ruta no existe (404): es lo esperado. */
const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});

export async function onRequestGet({ env }) {
  let db = false;
  if (env.DB) {
    try {
      await env.DB.prepare("SELECT 1 FROM referral_codes LIMIT 1").first();
      db = true;
    } catch (_) { db = false; }
  }
  return json({ ok: true, service: "elhangar-web", db }, db ? 200 : 503);
}

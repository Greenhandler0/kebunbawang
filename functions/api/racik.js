// Daftar racikan dan harga bahan. Hanya admin yang bisa membaca dan menyimpan.
const J = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const res = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: J });
const isAdmin = (req, env) => !!env.ADMIN_PASSWORD && req.headers.get('Authorization') === 'Bearer ' + env.ADMIN_PASSWORD;
export async function onRequestGet({ request, env }) {
  if (!isAdmin(request, env)) return res({ error: 'unauthorized' }, 401);
  return res(JSON.parse((await env.DATA.get('racik')) || 'null'));
}
export async function onRequestPost({ request, env }) {
  if (!isAdmin(request, env)) return res({ error: 'unauthorized' }, 401);
  const t = await request.text();
  if (t.length > 50000) return res({ error: 'too large' }, 413);
  let d;
  try { d = JSON.parse(t); } catch { return res({ error: 'bad json' }, 400); }
  if (!Array.isArray(d)) return res({ error: 'data tidak valid' }, 400);
  await env.DATA.put('racik', JSON.stringify(d));
  return res({ ok: true });
}

// Foto progres. Unggah/hapus: admin. Lihat: admin atau investor pemilik petaknya.
const J = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const res = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: J });
const isAdmin = (req, env) => !!env.ADMIN_PASSWORD && req.headers.get('Authorization') === 'Bearer ' + env.ADMIN_PASSWORD;
export async function onRequestGet({ request, env }) {
  const q = new URL(request.url).searchParams, id = q.get('id') || '', kode = q.get('kode');
  if (!isAdmin(request, env)) {
    const petak = JSON.parse((await env.DATA.get('petak')) || '[]');
    if (!kode || !petak.some((o) => (o.kode === kode && (o.foto || []).some((f) => f.id === id)) || (o.riwayat || []).some((r) => r.kode === kode && r.bukti === id))) return res({ error: 'unauthorized' }, 401);
  }
  const data = await env.DATA.get('foto:' + id);
  return data ? res({ data }) : res({ error: 'tidak ada' }, 404);
}
export async function onRequestPost({ request, env }) {
  if (!isAdmin(request, env)) return res({ error: 'unauthorized' }, 401);
  const hapus = new URL(request.url).searchParams.get('hapus');
  if (hapus) { await env.DATA.delete('foto:' + hapus); return res({ ok: true }); }
  const t = await request.text();
  if (t.length > 700000 || !t.startsWith('data:image/jpeg;base64,')) return res({ error: 'foto tidak valid' }, 400);
  const id = crypto.randomUUID();
  await env.DATA.put('foto:' + id, t);
  return res({ id });
}

// 9 petak. Admin: semua data. Investor (?kode=): detail petaknya sendiri. Publik: hanya nomor & jadwal.
const J = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const res = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: J });
const isAdmin = (req, env) => !!env.ADMIN_PASSWORD && req.headers.get('Authorization') === 'Bearer ' + env.ADMIN_PASSWORD;
const load = async (env) => JSON.parse((await env.DATA.get('petak')) || '[]');
export async function onRequestGet({ request, env }) {
  if (request.headers.get('Authorization')) return isAdmin(request, env) ? res(await load(env)) : res({ error: 'unauthorized' }, 401);
  const kode = new URL(request.url).searchParams.get('kode');
  return res((await load(env)).map((o) => {
    // Riwayat panen hanya untuk investor yang tercatat di musim itu, walau pemilik petak sudah ganti.
    const riwayat = kode ? (o.riwayat || []).filter((r) => r.kode === kode) : [];
    if (kode && o.kode === kode) return { ...o, riwayat };
    return { tanam: o.tanam, lama: o.lama, progres: o.progres, aksi: o.aksi, ...(riwayat.length && { riwayat }) };
  }));
}
export async function onRequestPost({ request, env }) {
  if (!isAdmin(request, env)) return res({ error: 'unauthorized' }, 401);
  const t = await request.text();
  if (t.length > 500000) return res({ error: 'too large' }, 413);
  let d;
  try { d = JSON.parse(t); } catch { return res({ error: 'bad json' }, 400); }
  if (!Array.isArray(d) || d.length !== 9) return res({ error: 'data tidak valid' }, 400);
  await env.DATA.put('petak', JSON.stringify(d));
  return res({ ok: true });
}

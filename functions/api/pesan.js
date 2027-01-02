// Pesan semangat dari investor. Investor hanya bisa menulis untuk petaknya sendiri (?kode=).
const J = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const res = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: J });
const isAdmin = (req, env) => !!env.ADMIN_PASSWORD && req.headers.get('Authorization') === 'Bearer ' + env.ADMIN_PASSWORD;
const baca = async (env, k, kosong) => JSON.parse((await env.DATA.get(k)) || kosong);
const milik = async (request, env) => {
  const kode = new URL(request.url).searchParams.get('kode');
  return kode ? (await baca(env, 'petak', '[]')).map((o, i) => (o.kode === kode ? i : -1)).filter((i) => i >= 0) : [];
};
// Semua ucapan disimpan, satu kunci per petak (pesan:0 .. pesan:8) agar investor lain tidak saling menimpa.
// Kunci lama 'pesan' (hanya ucapan terakhir) tetap dibaca sampai petaknya punya daftar sendiri.
const daftar = async (env, i) => {
  const baru = await env.DATA.get('pesan:' + i);
  if (baru) return JSON.parse(baru);
  const lama = (await baca(env, 'pesan', '{}'))[i];
  return lama ? [lama] : [];
};
// Investor hanya menerima ucapan terakhirnya sendiri. Daftar lengkap hanya untuk admin.
const punyaSaya = (a, kode) => a.filter((p) => (p.kode ? p.kode === kode : Date.now() - p.waktu < 7 * 864e5)).slice(-1);
export async function onRequestGet({ request, env }) {
  const adm = isAdmin(request, env), kode = new URL(request.url).searchParams.get('kode');
  const idx = adm ? [...Array(9).keys()] : await milik(request, env);
  const isi = await Promise.all(idx.map(async (i) => {
    const a = await daftar(env, i);
    return [i, adm ? a : punyaSaya(a, kode)];
  }));
  return res(Object.fromEntries(isi.filter(([, a]) => a.length)));
}
export async function onRequestPost({ request, env }) {
  const t = await request.text();
  if (t.length > 1000) return res({ error: 'too large' }, 413);
  let d;
  try { d = JSON.parse(t); } catch { return res({ error: 'bad json' }, 400); }
  const teks = String((d && d.teks) || '').trim().slice(0, 40);
  if (!teks || !(await milik(request, env)).includes(d.petak)) return res({ error: 'unauthorized' }, 401);
  const kode = new URL(request.url).searchParams.get('kode');
  const { pemilik } = (await baca(env, 'petak', '[]'))[d.petak];
  const a = await daftar(env, d.petak);
  a.push({ teks, waktu: Date.now(), kode, pemilik });
  await env.DATA.put('pesan:' + d.petak, JSON.stringify(a));
  return res(punyaSaya(a, kode));
}

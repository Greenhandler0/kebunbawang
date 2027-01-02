// Permainan kecil: rawat kebun, tebak panen, jejak kunjungan. Disimpan per petak per musim tanam.
const J = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const res = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: J });
const isAdmin = (req, env) => !!env.ADMIN_PASSWORD && req.headers.get('Authorization') === 'Bearer ' + env.ADMIN_PASSWORD;
const baca = async (env, k, kosong) => JSON.parse((await env.DATA.get(k)) || kosong);
const milik = (petak, request) => {
  const kode = new URL(request.url).searchParams.get('kode');
  return petak.map((o, i) => (kode && o.kode === kode ? i : -1)).filter((i) => i >= 0);
};
// tebakan lawan disembunyikan sampai kita sendiri sudah menebak
function saring(g, saya, petak) {
  const hasil = {};
  for (const [m, v] of Object.entries(g || {})) {
    const selesai = (petak.riwayat || []).some((r) => r.tanam === m);
    const buka = (t) => (selesai || (t || {})[saya] ? t || {} : {});
    hasil[m] = { ...v, tebak: buka(v.tebak), harga: buka(v.harga) };
  }
  return hasil;
}
async function lihat(request, env) {
  const petak = await baca(env, 'petak', '[]'), semua = await baca(env, 'game', '{}'), adm = isAdmin(request, env);
  const idx = adm ? petak.map((_, i) => i) : milik(petak, request);
  return Object.fromEntries(idx.map((i) => [i, saring(semua[i], adm ? 'adm' : 'inv', petak[i])]));
}
export async function onRequestGet({ request, env }) {
  return res(await lihat(request, env));
}
export async function onRequestPost({ request, env }) {
  let d;
  try { d = await request.json(); } catch { return res({ error: 'bad json' }, 400); }
  const petak = await baca(env, 'petak', '[]'), adm = isAdmin(request, env), o = petak[d.petak];
  if (!o || !(adm || milik(petak, request).includes(d.petak))) return res({ error: 'unauthorized' }, 401);
  if (!o.tanam) return res({ error: 'belum tanam' }, 400);
  const semua = await baca(env, 'game', '{}');
  const g = (((semua[d.petak] ||= {})[o.tanam]) ||= { hari: [], siram: [], ulat: [], tebak: {} });
  const hariIni = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10); // WIB
  if (d.aksi === 'tebak' || d.aksi === 'tebakHarga') {
    const harga = d.aksi === 'tebakHarga', nilai = +(harga ? d.harga : d.kg), siapa = adm ? 'adm' : 'inv';
    const umur = Math.floor((Date.now() - new Date(o.tanam + 'T00:00+07:00')) / 864e5);
    const t = harga ? (g.harga ||= {}) : g.tebak;
    if (!(nilai > 0 && nilai < (harga ? 1000000 : 100000)) || t[siapa] || umur >= (o.lama || 60) - 7) return res({ error: 'tebakan ditutup' }, 400);
    t[siapa] = nilai;
  } else if (!adm && ['kunjung', 'siram', 'hujan', 'pupuk', 'semprot', 'ulat', 'gulma'].includes(d.aksi)) {
    const k = d.aksi === 'kunjung' ? 'hari' : d.aksi;
    g.rawat ||= hariIni; // sejak hari ini tanaman di permainan perlu dirawat
    if (!(g[k] ||= []).includes(hariIni)) g[k].push(hariIni);
  } else return res({ error: 'aksi tidak dikenal' }, 400);
  await env.DATA.put('game', JSON.stringify(semua));
  return res(await lihat(request, env));
}

// Ucapan di video dan kartu cerita. Bisa diubah investor (petaknya sendiri, ?kode=) dan admin.
// Satu kunci per petak (doa:0 .. doa:8). Terikat pada kode investor, jadi pemilik baru mulai dari kalimat bawaan.
const J = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const res = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: J });
const isAdmin = (req, env) => !!env.ADMIN_PASSWORD && req.headers.get('Authorization') === 'Bearer ' + env.ADMIN_PASSWORD;
const baca = async (env, k, kosong) => JSON.parse((await env.DATA.get(k)) || kosong);
// nomor petak yang boleh dilihat dan diubah oleh peminta
const boleh = (request, env, petak) => {
  if (isAdmin(request, env)) return petak.map((_, i) => i);
  const kode = new URL(request.url).searchParams.get('kode');
  return petak.map((o, i) => (kode && o.kode === kode ? i : -1)).filter((i) => i >= 0);
};
export async function onRequestGet({ request, env }) {
  const petak = await baca(env, 'petak', '[]');
  const isi = await Promise.all(boleh(request, env, petak).map(async (i) => {
    const d = await baca(env, 'doa:' + i, 'null');
    return [i, d && d.kode === (petak[i].kode || '') ? d.teks : ''];
  }));
  // kalimat bawaan buatan admin, hanya untuk admin dan investor
  if (isi.length) isi.push(['bawaan', (await env.DATA.get('doa:bawaan')) || '']);
  return res(Object.fromEntries(isi.filter(([, t]) => t)));
}
export async function onRequestPost({ request, env }) {
  const t = await request.text();
  if (t.length > 1000) return res({ error: 'too large' }, 413);
  let d;
  try { d = JSON.parse(t); } catch { return res({ error: 'bad json' }, 400); }
  if (d && 'bawaan' in d) { // dari Pengaturan massal
    if (!isAdmin(request, env)) return res({ error: 'unauthorized' }, 401);
    const bawaan = String(d.bawaan || '').trim().slice(0, 80); // kosong = kalimat asli aplikasi
    if (bawaan) await env.DATA.put('doa:bawaan', bawaan);
    else await env.DATA.delete('doa:bawaan');
    return res({ teks: bawaan });
  }
  const petak = await baca(env, 'petak', '[]');
  if (!d || !boleh(request, env, petak).includes(d.petak)) return res({ error: 'unauthorized' }, 401);
  const teks = String(d.teks || '').trim().slice(0, 80); // kosong = kembali ke kalimat bawaan
  if (teks) await env.DATA.put('doa:' + d.petak, JSON.stringify({ teks, kode: petak[d.petak].kode || '' }));
  else await env.DATA.delete('doa:' + d.petak);
  return res({ teks });
}

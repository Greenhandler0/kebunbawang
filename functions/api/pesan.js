// Pesan semangat dari investor. Investor hanya bisa menulis untuk petaknya sendiri (?kode=).
const J = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const res = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: J });
const isAdmin = (req, env) => !!env.ADMIN_PASSWORD && req.headers.get('Authorization') === 'Bearer ' + env.ADMIN_PASSWORD;
const baca = async (env, k, kosong) => JSON.parse((await env.DATA.get(k)) || kosong);
const milik = async (request, env) => {
  const kode = new URL(request.url).searchParams.get('kode');
  return kode ? (await baca(env, 'petak', '[]')).map((o, i) => (o.kode === kode ? i : -1)).filter((i) => i >= 0) : [];
};
export async function onRequestGet({ request, env }) {
  const semua = await baca(env, 'pesan', '{}');
  if (isAdmin(request, env)) return res(semua);
  const punya = await milik(request, env);
  return res(Object.fromEntries(punya.filter((i) => semua[i]).map((i) => [i, semua[i]])));
}
export async function onRequestPost({ request, env }) {
  const t = await request.text();
  if (t.length > 1000) return res({ error: 'too large' }, 413);
  let d;
  try { d = JSON.parse(t); } catch { return res({ error: 'bad json' }, 400); }
  const teks = String((d && d.teks) || '').trim().slice(0, 40);
  if (!teks || !(await milik(request, env)).includes(d.petak)) return res({ error: 'unauthorized' }, 401);
  const semua = await baca(env, 'pesan', '{}');
  semua[d.petak] = { teks, waktu: Date.now() };
  await env.DATA.put('pesan', JSON.stringify(semua));
  return res(semua[d.petak]);
}

// Cuaca lokasi ladang dan nomor WhatsApp pengelola. Diatur lewat Variables: LOKASI, WA_NOMOR.
// Koordinat ladang tidak dikirim ke pengunjung. Data cuaca: MET Norway (CC BY 4.0).
export async function onRequestGet({ request, env }) {
  const wa = String(env.WA_NOMOR || '').replace(/\D/g, '').replace(/^0/, '62');
  let hujan = false, cuaca = false, data = {};
  const [lat, lon] = String(env.LOKASI || '-7.3305,110.5084') // bawaan: Salatiga
    .split(',').map((v) => (v.trim() ? Number(v) : NaN));
  if (Number.isFinite(lat) && Number.isFinite(lon)) {
    try {
      const r = await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${lat.toFixed(4)}&lon=${lon.toFixed(4)}`, {
        headers: { 'User-Agent': `kebun-bawang/1.0 ${new URL(request.url).origin}` },
        cf: { cacheTtl: 900, cacheEverything: true },
      });
      if (r.ok) {
        const kini = (await r.json()).properties.timeseries[0].data;
        const jam = kini.next_1_hours, a = kini.instant.details;
        data = { kode: jam.summary.symbol_code, suhu: a.air_temperature, lembap: a.relative_humidity, angin: a.wind_speed * 3.6, mm: jam.details.precipitation_amount };
        hujan = /rain|sleet/.test(jam.summary.symbol_code);
        cuaca = true;
      }
    } catch (_) { /* cuaca tidak tersedia: animasi tampil tanpa hujan */ }
  }
  return new Response(JSON.stringify({ hujan, cuaca, wa, ...data }), {
    headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=600' },
  });
}

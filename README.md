# Kebun Bawang 9 Petak

Halaman untuk memantau ladang bawang merah: progres 9 petak, foto, perkiraan untung, dan riwayat panen untuk investor.

## Isi folder

```
public/index.html        tampilan web
functions/api/petak.js   simpan dan baca data petak
functions/api/foto.js    simpan dan baca foto serta bukti transfer
functions/api/info.js    cuaca dan nomor WhatsApp
README.md
```

## 1. Upload ke GitHub

1. Ekstrak file zip.
2. Buat repository baru (disarankan **Private**).
3. Pilih **Add file > Upload files**, lalu seret folder `public`, folder `functions`, dan `README.md`.
4. Klik **Commit changes**.

Folder `public` dan `functions` harus berada di bagian paling atas repository.

## 2. Hubungkan ke Cloudflare Pages

1. Di dashboard Cloudflare, buka **Workers & Pages** dan buat proyek **Pages** (bukan Worker) dari repository GitHub ini.
2. Pengaturan build:
   - Framework preset: **None**
   - Build command: kosongkan
   - Build output directory: `public`
3. Deploy. Alamatnya berakhiran `.pages.dev`.

## 3. Siapkan penyimpanan dan password

Langkah ini wajib.

1. Buat KV namespace (**Storage & Databases > Workers KV**), misalnya bernama `ladang`.
2. Di proyek Pages: **Settings > Bindings > Add > KV namespace**. Variable name `DATA`, pilih `ladang`.
3. **Settings > Variables and Secrets > Add**: Name `ADMIN_PASSWORD`, type **Secret**, isi password yang panjang.
4. Deploy ulang agar pengaturan berlaku.

Jangan menulis password di file mana pun di GitHub.

### Cuaca dan WhatsApp (opsional)

Tambahkan di **Settings > Variables and Secrets**, lalu deploy ulang:

| Name | Contoh isi | Fungsi |
| --- | --- | --- |
| `LOKASI` | `-6.8700,109.0400` | lokasi cuaca; kalau tidak diisi memakai pusat Salatiga |
| `WA_NOMOR` | `081234567890` | tombol "Tanya pengelola" |

Data cuaca dari [MET Norway](https://docs.api.met.no/doc/TermsOfService). Baca ketentuannya sebelum dipakai.

Jam siang dan malam memakai WIB. Untuk WITA atau WIT, ganti `ZONA` di `public/index.html`.

## 4. Cara memakai

| Alamat | Untuk |
| --- | --- |
| `https://NAMA-PROYEK.pages.dev/` | Melihat kebun (hanya baca) |
| `https://NAMA-PROYEK.pages.dev/?kode=...` | Investor melihat petaknya |
| `https://NAMA-PROYEK.pages.dev/admin` | Admin mengisi data |

**Admin**
1. Buka `/admin`, masukkan password.
2. Pilih petak, ketuk **Edit petak**, isi pemilik dan data tanam, lalu **Simpan**.
3. Salin **Tautan investor** di bagian bawah dan kirim ke pemilik petak.

**Investor**
Cukup buka tautan yang dikirim admin. Siapa pun yang memegang tautan itu bisa melihat datanya, jadi jangan disebar.

**Panen**
Ketuk **Catat panen**, isi hasilnya, simpan, lalu unggah bukti transfer di **Riwayat musim**.

## 5. Tes setelah dipasang

- Tidak ada tulisan "Mode contoh".
- Login admin berhasil.
- Simpan data satu petak, muat ulang halaman, datanya masih ada.
- Unggah satu foto.
- Buka tautan investor di mode penyamaran: hanya petak miliknya yang terlihat.

## Kalau ada masalah

| Gejala | Yang perlu dicek |
| --- | --- |
| Muncul "Mode contoh" | Deploy gagal, binding `DATA` belum ada, atau koneksi bermasalah. **Angka di mode ini palsu.** |
| "Password salah" | `ADMIN_PASSWORD` belum dibuat atau belum deploy ulang. |
| Log deploy menjalankan `npx wrangler deploy` | Proyeknya Worker, bukan Pages. Buat proyek Pages. |
| Perubahan belum muncul di HP lain | Tunggu sekitar 1 menit lalu muat ulang. |

## Catatan

- Perkiraan biaya per kg bibit ada di `public/index.html`, cari `const BIAYA`.
- Semua angka untung sebelum panen adalah perkiraan.
- Hindari dua admin menyimpan bersamaan, karena perubahan bisa saling menimpa.
- Foto dibatasi 40 per petak.

## Memperbarui web

Upload file yang berubah ke GitHub. Cloudflare akan deploy otomatis. Data di KV tidak terhapus.

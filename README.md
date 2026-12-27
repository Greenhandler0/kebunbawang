# Kebun Bawang 9 Petak

Halaman untuk memantau ladang bawang merah: progres 9 petak, foto, perkiraan untung, dan riwayat panen untuk investor.

## Isi folder

```
public/investor.html     tampilan web
functions/api/petak.js   simpan dan baca data petak
functions/api/foto.js    simpan dan baca foto serta bukti transfer
README.md
```

## 1. Upload ke GitHub

1. Ekstrak file zip.
2. Buat repository baru (disarankan **Private**).
3. Pilih **Add file > Upload files**, lalu seret folder `public`, folder `functions`, dan `README.md`.
4. Klik **Commit changes**.

Folder `public` dan `functions` harus berada di bagian paling atas repository.

## 2. Hubungkan ke Cloudflare Pages

1. Di dashboard Cloudflare, buka **Workers & Pages**.
2. Buat aplikasi **Pages** baru dengan menyambungkan repository GitHub tadi.
3. Isi pengaturan build:
   - Framework preset: **None**
   - Build command: kosongkan
   - Build output directory: `public`
4. Deploy.

Gunakan **Pages**, bukan Workers, karena folder `functions` dibuat untuk Pages.

## 3. Siapkan penyimpanan dan password

Langkah ini wajib.

1. Buat KV namespace (menu **Storage & Databases > Workers KV**), misalnya bernama `ladang`.
2. Buka proyek Pages, lalu **Settings > Bindings > Add > KV namespace**.
   - Variable name: `DATA` (huruf besar semua)
   - KV namespace: `ladang`
3. Buka **Settings > Variables and Secrets > Add**.
   - Name: `ADMIN_PASSWORD`
   - Type: **Secret**
   - Value: password yang panjang dan sulit ditebak
4. **Deploy ulang** (menu **Deployments > Retry deployment**) agar pengaturan berlaku.

Jangan menulis password di file mana pun di GitHub.

## 4. Cara memakai

Alamat web: `https://NAMA-PROYEK.pages.dev/investor`

Alamat utama tanpa `/investor` tidak menampilkan apa-apa.

**Admin**
1. Buka alamat web, gulir panel bawah, masukkan password.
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
| Muncul "Mode contoh" | Binding `DATA` belum ada, belum deploy ulang, folder `functions` tidak terupload, atau koneksi bermasalah. **Angka di mode ini palsu.** |
| "Password salah" | `ADMIN_PASSWORD` belum dibuat atau belum deploy ulang. |
| Halaman tidak ditemukan | Alamat harus diakhiri `/investor`, dan output directory harus `public`. |
| Perubahan belum muncul di HP lain | Tunggu sekitar 1 menit lalu muat ulang. |

## Catatan

- Perkiraan biaya per kg bibit ada di `public/investor.html`, cari `const BIAYA`.
- Semua angka untung sebelum panen adalah perkiraan.
- Hindari dua admin menyimpan bersamaan, karena perubahan bisa saling menimpa.
- Foto dibatasi 12 per petak.

## Memperbarui web

Upload file yang berubah ke GitHub. Cloudflare akan deploy otomatis. Data di KV tidak terhapus.

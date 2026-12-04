# Genius Kids Lab

Aplikasi pendamping 250 eksperimen sains berbahasa Indonesia. Versi ini berjalan **tanpa server API dan tanpa database**: seluruh aplikasi berupa file statis.

## Cara kerja akun

- Orang tua masuk dengan **nama (opsional) dan email**. Tidak ada password, pendaftaran, konfirmasi email, atau admin.
- Email hanya dipakai sebagai **identitas** untuk memisahkan data tiap keluarga di browser yang sama. Data disimpan di `localStorage` dengan kunci `genius-kids-lab-v1:<email>`.
- Email yang pernah masuk muncul di halaman login sebagai pilihan **Lanjutkan sebagai** agar bisa berpindah akun dengan cepat.
- **Keluar / ganti akun** hanya menghapus sesi. Data akun tetap tersimpan di perangkat.

Konsekuensinya:

- Data **tidak tersinkron antarperangkat**. Gunakan **Ekspor semua jurnal** lalu **Pulihkan cadangan** di Area orang tua untuk memindahkan data.
- Membersihkan data browser akan menghapus jurnal. Ekspor cadangan secara berkala.
- Karena tidak ada password, siapa pun yang memakai browser yang sama dapat masuk dengan email mana pun. Email bukan pengaman, hanya penanda.

## Menjalankan lokal

Membutuhkan Node.js 22 atau lebih baru. Tidak perlu `npm install` atau file `.env`.

```bash
npm run dev          # http://localhost:5173 dari source
npm run build        # menyalin file statis ke dist/
npm start            # menyajikan dist/
```

## Deploy

Unggah isi `dist/` ke hosting statis apa pun (Vercel, Netlify, GitHub Pages, Cloudflare Pages). Di Vercel, `vercel.json` sudah mengatur `npm run build` dengan output `dist`. Environment variable tidak diperlukan.

## Struktur

- `index.html`, `style.css`, `app.js`: antarmuka dan logika aplikasi.
- `auth.js`: login berbasis email lokal dan sesi di `localStorage`.
- `family-data.js`: validasi data keluarga dan file cadangan.
- `experiments.json`, `assets/`: materi 250 misi dan gambar.
- `sw.js`, `manifest.webmanifest`: PWA dan cache offline.
- `serve.js`: server statis untuk pengembangan lokal.

## Migrasi dari versi Supabase

Data versi sebelumnya disimpan di Supabase per ID akun, bukan per email. Data itu tidak terbaca otomatis oleh versi ini. Untuk memindahkannya:

1. Buka versi lama, masuk, lalu **Ekspor semua jurnal** dari Area orang tua.
2. Buka versi baru, masuk dengan email Anda, lalu **Pulihkan cadangan** dari file tersebut.

Data dari versi sebelum fitur akun (kunci `genius-kids-lab-v1`) masih dapat diunduh lewat **Unduh cadangan versi lama** di Area orang tua.

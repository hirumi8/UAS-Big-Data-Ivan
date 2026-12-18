# Sapa — Asisten Belajar Berbasis AI

Ivan Hilmi Hersony • NIM 251011701273 • Kelas 03SIFE001 • Universitas Pamulang
Tugas UAS Pengantar Big Data

Sapa adalah chatbot asisten belajar berbahasa Indonesia. Pengguna mengetik pertanyaan,
lalu model AI dari OpenRouter menjawab: penjelasan materi kuliah, tips belajar,
motivasi, atau contoh soal.

## Isi proyek

```
uas-ivan/
├── index.html     Halaman chat yang dilihat pengguna
├── style.css      Tampilan, mode terang dan gelap
├── chatbot.js     Mengirim pesan ke /api/chat dan menampilkan jawaban
├── api/
│   └── chat.js    Fungsi server Vercel yang memanggil OpenRouter
└── aset/          Logo, ilustrasi, font Plus Jakarta Sans dan lisensinya
```

## Cara kerja

1. Pengguna mengetik pesan di `index.html`.
2. `chatbot.js` mengirim riwayat percakapan (maksimal 10 pesan terakhir) ke `/api/chat`.
3. `api/chat.js` berjalan di server Vercel, menambahkan prompt sistem, lalu memanggil
   `https://openrouter.ai/api/v1/chat/completions` memakai `OPENROUTER_API_KEY`
   dan `OPENROUTER_MODEL` dari Environment Variables.
4. Jawaban model dikirim balik ke browser dan ditampilkan sebagai balon chat.

API key tidak pernah ada di kode atau di browser.

## Deploy

1. Buat repositori GitHub `uas-ivan` dan unggah semua isi folder ini (pastikan folder `api` ikut).
2. Di Vercel: Add New → Project → pilih repositori `uas-ivan` → Import.
3. Nama proyek: `uas-ivan`.
4. Environment Variables:
   - `OPENROUTER_API_KEY` = API key dari openrouter.ai/keys
   - `OPENROUTER_MODEL` = ID model gratis, misalnya yang berakhiran `:free`
5. Klik Deploy. Kalau env var diubah setelahnya, jalankan Redeploy.

Catatan: halaman ini tidak bisa lagi dibuka dengan klik dua kali `index.html`,
karena jawaban datang dari `/api/chat` di server Vercel.

## Prompt sistem

Prompt lengkap ada di konstanta `PROMPT_SISTEM` dalam `api/chat.js`. Intinya:
Sapa berperan sebagai asisten belajar mahasiswa, menjawab dalam bahasa Indonesia
yang santai tapi sopan, singkat (maksimal 3 paragraf atau 5 poin), memberi contoh
sehari-hari, tanpa format Markdown, dan jujur bila tidak tahu.

# Corak Crochet

Sistem web untuk crochet:

- **Jana pattern**: upload sampai 3 gambar hasil crochet atau carta simbol. AI (Claude) akan tulis pattern step by step dengan carta simbol, dan pusingan yang sedang dibuat akan menyala dalam carta. Lepas tu boleh "Betulkan pattern" dengan arahan biasa.
- **Koleksi**: simpan pattern, tanda langkah yang dah siap, dan sambung semula bila-bila masa. Data disimpan dalam browser, dan boleh dieksport atau diimport sebagai fail JSON.
- **Belajar**: asas jahitan (slip knot, ch, sc, hdc, dc, tr, magic ring, inc, dec dan lain-lain), singkatan, cara baca pattern dan carta, terma US dan UK, serta masalah biasa.

## Keperluan

- Node.js 22 atau lebih baru
- Kunci API Anthropic, untuk ciri jana pattern

## Mula

```bash
npm install
cp .env.example .env    # kemudian isi ANTHROPIC_API_KEY
npm run dev             # http://localhost:5173
```

Halaman Belajar, Koleksi dan contoh pattern strawberi boleh digunakan tanpa kunci API.

## Produksi

```bash
npm run build
npm start               # http://localhost:3000 (tukar dengan PORT=...)
```

`npm start` jalankan [server/index.js](server/index.js). Fail ini hidangkan folder `dist/` dan endpoint `/api/pattern`.

### Vercel

Projek ni dah sedia untuk Vercel. [api/pattern.js](api/pattern.js) jadi fungsi serverless, dan [vercel.json](vercel.json) beri masa sehingga 300 saat. Tetapkan `ANTHROPIC_API_KEY` dalam Environment Variables projek Vercel.

## Tetapan (.env)

| Pembolehubah        | Keterangan                                                                                     |
| ------------------- | ---------------------------------------------------------------------------------------------- |
| `ANTHROPIC_API_KEY` | Wajib untuk jana pattern.                                                                      |
| `APP_PASSWORD`      | Pilihan. Kalau diisi, pengguna perlu masukkan kata laluan ini sebelum guna AI.                 |
| `ANTHROPIC_MODEL`   | Pilihan. Lalai: `claude-opus-5-5`.                                                             |

Kalau website ni dibuka kepada umum, tetapkan `APP_PASSWORD`. Tanpanya, sesiapa saja boleh guna kredit API kau.

## Struktur

```
src/
  App.jsx               laluan (#utama, #jana, #koleksi, #belajar-…) dan keadaan aplikasi
  components/           Sidebar, Home, Generate (wizard), PatternView, Collection, Learn
  lib/chart.js          penjana carta simbol SVG daripada token "carta" (cth "(sc inc)*6")
  lib/ai.js             panggil /api/pattern dan baca jawapan yang distrim
  lib/storage.js        koleksi dalam localStorage, eksport dan import
  data/                 kandungan Belajar dan contoh pattern
server/
  pattern.js            prompt, pengesahan input, dan panggilan Claude (strim)
  index.js              server Node untuk produksi
api/pattern.js          fungsi Vercel
```

Prompt AI dibina di server, bukan di browser. Jadi endpoint ni hanya boleh digunakan untuk jana pattern crochet, bukan sebagai proksi Claude untuk tujuan lain.

Pattern yang dijana AI ialah anggaran. Semak dulu sebelum mula mengait.

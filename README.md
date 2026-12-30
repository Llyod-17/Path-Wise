# PathWise — Langkah Dunia (`The Unconventional Atlas`)

Aplikasi utama **PathWise: Langkah Dunia** untuk anggota **Young Explorers Network (YEN)**, dibangun menggunakan **SvelteKit + Svelte 5 (Runes) + TypeScript + Tailwind CSS v4**. Pengguna menjelajahi misi lintas **Teknologi, Bahasa, dan Kepemimpinan** di berbagai negara dan kota, menyelesaikannya secara berurutan, lalu mengumpulkan poin, stempel paspor, dan kartu budaya.

## Tautan Publik

- **Repository GitHub:** https://github.com/Llyod-17/Path-Wise
- **Website Live:** https://pathwise.synchronizeteams.com/

## Fitur Utama

- **Ekspedisi Negara & Kota Berurutan** — 6 negara, 10 kota, dan 22 misi dengan sistem unlock berurutan per kota dan per misi.
- **Detail Misi 6 Tahap** — Briefing & Tujuan, Langkah Pengerjaan, Konteks Budaya, Mini Quest, Fokus & Refleksi, serta Verifikasi & Stempel.
- **Mode Preview Misi Terkunci** — misi yang belum terbuka tetap dapat dibaca, tetapi seluruh tombol dan interaksi dinonaktifkan.
- **Adaptive Journey** — rekomendasi misi berbobot berdasarkan minat (35%), waktu (25%), progres (25%), dan komunitas (15%).
- **Mini Quest Interaktif** — kuis, mitos vs realita, dan flashcards.
- **Konteks Budaya & Audio** — kartu budaya tiap kota dengan pelafalan dan contoh penggunaan.
- **Focus Timer & Planner** — timer fokus, jadwal misi harian, dan rencana belajar mingguan.
- **Paspor Digital** — stempel, poin, progres kategori, riwayat kontribusi, koleksi budaya, serta ekspor/cetak PDF.
- **Tim & Leaderboard** — bergabung dengan crew YEN melalui kode tim atau daftar tim.
- **Bilingual ID/EN** — seluruh antarmuka dan konten tersedia dalam Bahasa Indonesia dan Inggris.
- **Penyimpanan Lokal** — progres tersimpan di `localStorage` browser (`version: 2`).

## Teknologi

- [Svelte 5](https://svelte.dev/) + [SvelteKit](https://svelte.dev/docs/kit) (runes)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [Bun](https://bun.sh/)
- [Zod](https://zod.dev/) untuk validasi state lokal
- Font: Bebas Neue, Space Grotesk, IBM Plex Mono

## Quick Start

Pastikan Bun sudah terpasang, lalu jalankan:

```bash
bun install
bun run dev
```

Buka `http://localhost:5173` di browser.

## Scripts

| Perintah          | Keterangan                                                                             |
| :---------------- | :------------------------------------------------------------------------------------- |
| `bun run dev`     | Menjalankan dev server lokal di `http://localhost:5173`                                |
| `bun run test`    | Menjalankan 8 automated unit test (`adaptive-journey.test.ts` & `progression.test.ts`) |
| `bun run check`   | Menjalankan `svelte-kit sync` & `svelte-check`                                         |
| `bun run lint`    | Menjalankan pemeriksaan format `prettier` dan `eslint`                                 |
| `bun run format`  | Memformat seluruh kode menggunakan Prettier                                            |
| `bun run build`   | Membangun bundle produksi SvelteKit                                                    |
| `bun run preview` | Menjalankan pratinjau hasil build produksi                                             |

## Struktur Singkat

```text
src/
├── lib/
│   ├── assets/         # Aset aplikasi (logo/favicon)
│   ├── components/     # Komponen UI & domain (tiket misi, peta, timer, dll.)
│   ├── data/           # Data negara, kota, misi, kartu budaya, tim
│   ├── i18n/           # Kamus bilingual Indonesia & Inggris
│   ├── scoring/        # Mesin rekomendasi Adaptive Journey & unit test
│   ├── storage/        # Persistensi localStorage
│   ├── stores/         # State Svelte (expedition, audio, toast)
│   └── types/          # Tipe domain TypeScript
└── routes/
    ├── +page.svelte              # Landing page
    ├── onboarding/               # Onboarding explorer
    └── (app)/                    # Halaman aplikasi: dashboard, explore,
                                  # countries, missions/[id], journey,
                                  # passport, teams, planner, settings, about
```

## Dokumentasi Tambahan

- `konsep-desain-halaman.txt` — konsep desain setiap halaman
- `kebutuhan-fungsional.txt` — tabel kebutuhan fungsional aplikasi

## Deployment

Aplikasi produksi di-deploy di:

**https://pathwise.synchronizeteams.com/**

Build produksi dapat dibuat dengan `bun run build`. Konfigurasi deployment produksi menggunakan `@sveltejs/adapter-node` dan PM2 (`ecosystem.config.cjs`).

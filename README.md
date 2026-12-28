# PathWise Web Application (`apps/web`)

Aplikasi utama **PathWise: Langkah Dunia** (_The Unconventional Atlas_) dibangun menggunakan **SvelteKit + Svelte 5 (Runes) + TypeScript + Tailwind CSS v4**.

Untuk gambaran lengkap proyek, struktur repository, dan proposal final _IDN International Festival 2026_, lihat [README utama di root repository](../../README.md).

## Quick Start

```bash
bun install
bun run dev
```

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

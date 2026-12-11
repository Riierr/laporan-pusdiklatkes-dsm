# DESIGN.md — Warm Daylight Editorial Desk (PUSDIKLATKES DSM)

## 1. Philosophy: Crafted Document Authoring (Anti-Generic UI)
Desain aplikasi dibuat menyerupai meja penyusunan naskah cetak yang bersih, terang, dan manusiawi—menghindari pola generik AI seperti kotak kartu bertumpuk 3–4 lapis, tab ikon kotak mengambang, maupun latar titik-titik/gradasi mencolok.

## 2. Color System
- **Studio Surfaces (Warm Daylight Alabaster & Linen)**:
  - `--color-bg-app`: `#F7F5F0`
  - `--color-bg-surface`: `#FFFFFF` (area penyuntingan aktif)
  - `--color-bg-subtle`: `#F5F3EE` (kontrol sekunder & strip sub-navigasi)
  - `--color-bg-desk`: `#EFECE5` (alas meja pratinjau kertas A4/F4 tanpa pola noise)
- **Ink Hierarchy (Warm Charcoal)**:
  - `--color-ink-primary`: `#1C1917` (judul & teks utama UI, kontras WCAG AA+)
  - `--color-ink-secondary`: `#44403C` (label & isi form)
  - `--color-ink-muted`: `#78716C` (petunjuk & metadata sekunder)
- **DSM-Harmonized Accents (Restrained Natural Saturation)**:
  - `--color-accent`: `#1B5E3F` (Forest Pine — selaras hijau logo DSM, saturasi alami & tenang)
  - `--color-accent-soft`: `#EEF5F0`, `--color-accent-border`: `#C5DDD0`
  - `--color-secondary`: `#234B8A` (Ink Cobalt — selaras biru logo DSM untuk penanda informasional)
- **Print Fidelity (Tetap Formal)**:
  - `--doc-paper`: `#FFFFFF` dan `--doc-ink`: `#000000` dipertahankan 100% agar cetakan PDF, Print browser, dan Word `.docx` identik dengan standar naskah resmi instansi.

## 3. Typography & Hierarchy
- **UI Sans**: `Plus Jakarta Sans` (`400`, `500`, `600`, `700`) — keterbacaan bersih untuk formulir bahasa Indonesia.
- **Technical Mono**: `JetBrains Mono` (`400`, `500`) dengan `font-variant-numeric: tabular-nums` untuk nomor langkah (`01`–`05`), jumlah halaman, sesi, JPL, slot foto (`0/2`–`2/2`), dan persentase zoom.
- **Document Serif**: `Times New Roman` khusus di dalam lembar pratinjau/cetak formal (`.a4-sheet`, `.btcls-sheet`, `.st-sheet`).

## 4. Layout & Restraint
- **Single-Level Hierarchy**: Gunakan garis pembatas tipis (`border-top: 1px solid var(--color-border)`) dan indentasi garis tepi kiri (`border-left`) alih-alih menumpuk kartu berbingkai di dalam kartu.
- **Clean Navigation**: Tab tahapan menggunakan strip teks bernomor monospace dengan indikator garis bawah aktif, bukan blok ikon kotak seragam.
- **Accessibility & Tactile Controls**: Seluruh tombol memakai `touch-action: manipulation`, `:focus-visible` ring 2px, serta keterhubungan `<label htmlFor>` pada isian utama.

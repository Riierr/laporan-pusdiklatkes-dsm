# PUSDIKLATKES DARUSSALAM SEPAKAT MANDIRI — Penyusun Dokumen Laporan & Surat Tugas

Aplikasi web untuk menyusun **Dokumen Laporan Pelatihan** (format **BTCLS** dan **KKMN**), serta **Surat Tugas Fasilitator**, lengkap dengan pratinjau halaman otomatis (*Times New Roman*, teks hitam formal di atas kertas putih), cetak langsung browser, ekspor **PDF (`.pdf`)**, dan ekspor **Word (`.docx`)**.

## Format Dokumen yang Didukung

1. **Laporan BTCLS (*Basic Trauma Cardiac Life Support*)**
   - Cover resmi, Kata Pengantar, Daftar Isi/Daftar Tabel/Daftar Lampiran otomatis (penomoran halaman Romawi & Arab), BAB I–VI, Tabel 2.1 Struktur Program BTCLS, pelaksanaan Daring & 10 Skill Station Luring (maksimal **2 foto** per skill station/sesi), Penyekat Lampiran, Tabel Nilai Peserta (termasuk tempel data dari Excel), Berita Acara Serah Terima, serta halaman `-TERIMAKASIH-`.
2. **Laporan KKMN (*Kewaspadaan Kegawatdaruratan Maternal dan Neonatal*)**
   - Struktur laporan lengkap identik dengan format BTCLS yang telah disesuaikan dengan kurikulum Ditmutu Nakes Kemenkes RI, narasi BAB I–VI maternal & neonatal, skill station luring KKMN (maksimal **2 foto** per skill station/sesi), serta Berita Acara Serah Terima KKMN.
3. **Surat Tugas Fasilitator + Jadwal Pelatihan**
   - Penyusunan surat tugas formal beserta tabel jadwal pengajaran (JPL Teori, Praktik, Jumlah) dan pengesahan tanda tangan.

## Fitur Utama

- **4 Pilihan Ukuran Kertas:** A4 (210 × 297 mm), F4/Folio (215 × 330 mm), Letter (216 × 279 mm), dan Legal (216 × 356 mm).
- **Ekspor Fleksibel:** Cetak langsung (`@media print`), unduh **PDF (`.pdf`)**, dan unduh **Microsoft Word (`.docx`)**.
- **Penyimpanan Draft Otomatis (`localStorage`):** Mendukung banyak draft dengan kompresi gambar otomatis di browser.

## Menjalankan Secara Lokal & Build Produksi

```bash
npm install
npm run dev
```

Untuk build produksi (siap deploy di Vercel dengan Output Directory `dist`):

```bash
npm run build
```

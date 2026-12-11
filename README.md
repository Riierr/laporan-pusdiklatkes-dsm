# LAPORAN PUSDIKLATKES DARUSSALAM SEPAKAT MANDIRI — Pembuat Laporan Pelaksanaan Kegiatan (Multi-Skill & Dokumentasi PDF/Word)

Aplikasi web untuk menyusun laporan pelaksanaan kegiatan — termasuk laporan pelatihan dengan banyak skill/kegiatan (misal 10 skill kegawatdaruratan) di mana setiap kegiatan memiliki keterangan singkat, status pelaksanaan, serta foto dokumentasi langsung di bawahnya, lalu diekspor ke PDF ukuran A4 dengan pagination otomatis.

## Fitur Utama

1. **Daftar Kegiatan / Skill Terstruktur (Multi-Kegiatan + Foto per Skill):**
   - Mendukung banyak kegiatan/skill dalam satu laporan (tambah, ubah urutan, hapus).
   - Tiap skill menampilkan **Nama Kegiatan**, **Keterangan Singkat**, dan **Keterangan Pelaksanaan** (contoh: *Terlaksana tepat waktu*) secara berdampingan, diikuti langsung oleh **Foto Dokumentasi** kegiatan tersebut di bawahnya (mendukung 1 hingga maksimal 3 foto per kegiatan dengan drag & drop, caption, dan pengaturan urutan).
   - Dilengkapi tombol **Preset 10 Skill** (*Bantuan Hidup Dasar*, *Triase*, *Resusitasi Cairan*, *Bantuan Hidup Dasar Bayi dan Anak*, *Airways & Breathing Management*, *Initial Assessment*, *Bidai*, *Transport dan Evakuasi*, plus 2 slot tambahan yang bisa disesuaikan).
2. **Pagination A4 Otomatis Anti-Terpotong:**
   - Pratinjau otomatis membagi halaman A4 berdasarkan tinggi tiap blok kegiatan sehingga kartu skill dan foto tidak pernah terpotong di batas halaman.
3. **Format Laporan Formal (Teks Hitam) & 4 Ukuran Kertas:**
   - Tata letak formal dengan font serif (*Times New Roman*) dan seluruh tulisan berwarna hitam (`#000000`), tersedia mode **Formal Standar** dan **Formal Ringkas**, lengkap dengan upload logo instansi dan gambar tanda tangan.
   - Pilihan ukuran kertas: **A4 (210 × 297 mm)**, **F4 / Folio (215 × 330 mm)**, **Letter (216 × 279 mm)**, dan **Legal (216 × 356 mm)** yang otomatis menyesuaikan pratinjau, pagination, cetak, PDF, dan Word.
4. **Penyimpanan Draft Otomatis (`localStorage`):**
   - Mendukung banyak draft sekaligus dengan auto-save dan kompresi gambar otomatis.
5. **Pilihan Ekspor PDF, Word (`.docx`), & Cetak:**
   - **Format PDF (`.pdf`):** Menghasilkan file PDF rapi sesuai ukuran kertas yang dipilih.
   - **Format Word (`.docx`):** Menghasilkan file Microsoft Word asli lengkap dengan kop, tabel rincian skill, dan foto dokumentasi di bawah masing-masing kegiatan.
   - **Cetak:** Dukungan `@media print` untuk cetak fisik atau simpan PDF vektor lewat dialog cetak browser.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Untuk build produksi:

```bash
npm run build
```

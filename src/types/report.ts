export type ReportTemplate = 'formal' | 'compact';

export type DocumentKind =
  | 'laporan-kegiatan'
  | 'laporan-kkmn'
  | 'laporan-arsip-kkmn'
  | 'surat-tugas-fasil';

export type PaperSize = 'a4' | 'f4' | 'letter' | 'legal';

export type PhotoLayout = 'grid-2' | 'list-1' | 'single-page';

export const MAX_PHOTOS_PER_SKILL = 2;

export interface RundownItem {
  id: string;
  waktu: string;
  kegiatan: string;
  keterangan: string;
}

export interface ReportPhoto {
  id: string;
  dataUrl: string;
  caption: string;
  fileName: string;
  sizeLabel: string;
}

export interface ActivitySkillItem {
  id: string;
  namaKegiatan: string;
  deskripsiSingkat: string;
  statusPelaksanaan: string;
  photos: ReportPhoto[];
}

export interface Signatory {
  jabatan: string;
  nama: string;
  nip: string;
  signatureDataUrl: string;
}

/* ============================================================================
   DOKUMEN LAPORAN PELATIHAN (FORMAT BTCLS / SKILL STATION, MAKS 2 FOTO)
   ============================================================================ */

export type CurriculumCategory = 'dasar' | 'inti' | 'penunjang';

export interface CurriculumItem {
  id: string;
  kategori: CurriculumCategory;
  materi: string;
  waktuT: string;
  waktuP: string;
  waktuPL: string;
}

export interface TrainingSessionItem {
  id: string;
  judulMateri: string;
  waktu: string;
  fasilitator: string;
  deskripsi: string;
  ketepatanWaktu: string;
  sistematika: string;
  metode: string;
  alatBantu: string;
  kegiatanFasilitator: string;
  kegiatanPeserta: string;
  photos: ReportPhoto[]; // Maksimal 2 foto per sesi / skill station
}

export interface TrainingSessionTable {
  id: string;
  bannerTitle: string;
  sessions: TrainingSessionItem[];
}

export interface TrainingDayLog {
  id: string;
  judulHari: string;
  deskripsiHari: string;
  fotoSuasana: ReportPhoto[]; // Opsional, maks 2 foto suasana/safety briefing sebelum tabel
  fotoSuasanaCaption: string;
  tables: TrainingSessionTable[];
}

export interface TrainingBatch {
  id: string;
  namaAngkatan: string;
  days: TrainingDayLog[];
  tampilkanPenutupanFoto: boolean;
  judulPenutupanFoto: string;
  penutupanPhotos: ReportPhoto[]; // Opsional, maks 2 foto
}

export interface ParticipantScoreRow {
  id: string;
  nama: string;
  kemajuan: string;
  nilaiPreTest: string;
  penilaianPraktik: string;
  nilaiFinalQuiz: string;
  nilaiAkhir: string;
  statusKelulusan: string;
}

export interface AppendixDividerItem {
  id: string;
  judulDaftar: string;
  judulHalaman: string;
  subJudulHalaman: string;
  enabled: boolean;
  photos: ReportPhoto[]; // Opsional, misalnya foto Rapat Persiapan (maks 2 foto)
  photoCaption: string;
}

export interface BeritaAcaraData {
  kopInstansi: string;
  kopAlamat: string;
  kopKontak: string;
  judulBaris1: string;
  judulBaris2: string;
  judulBaris3: string;
  judulBaris4: string;
  judulBaris5: string;
  paragrafPembuka: string;
  namaPenyerah: string;
  jabatanPenyerah: string;
  tempatPelatihan: string;
  tanggalPelatihan: string;
  paragrafPenerima: string;
  paragrafPenutup: string;
  kotaTanggal: string;
  instansiPenutup: string;
  dibuatOlehLabel: string;
  dibuatOlehNama: string;
  dibuatOlehJabatan: string;
  disetujuiOlehLabel: string;
  disetujuiOlehNama: string;
  disetujuiOlehJabatan: string;
  diterimaOlehLabel: string;
  diterimaOlehNama: string;
  diterimaOlehJabatan: string;
}

export interface TrainingReportData {
  // Halaman Judul (Cover) & Identitas Lembaga
  tampilkanCover: boolean;
  coverLabel: string;
  coverJudulPelatihan: string;
  coverMitra: string;
  coverGelombang: string;
  coverTanggal: string;
  akreditasiLabel: string;
  emailInstansi: string;
  telpInstansi: string;
  footerProgramCode: string;

  // Kata Pengantar & Daftar Isi
  tampilkanKataPengantar: boolean;
  kataPengantarIsi: string;
  kataPengantarKotaTanggal: string;
  kataPengantarInstansi: string;
  kataPengantarNama: string;
  kataPengantarJabatan: string;
  kataPengantarTtdDataUrl: string;
  tampilkanDaftarIsi: boolean;

  // BAB I Pendahuluan
  bab1LatarBelakang: string;
  bab1TujuanUmum: string;
  bab1TujuanKhusus: string[];
  bab1TujuanPenulisan: string[];

  // BAB II Persiapan Pelatihan
  bab2PersiapanTeknisIntro: string;
  bab2PersiapanTeknisList: string[];
  bab2JudulTabelProgram: string;
  bab2StrukturProgram: CurriculumItem[];
  bab2PersiapanAdminIntro: string;
  bab2PersiapanAdminList: string[];
  bab2PersiapanSaranaList: string[];

  // BAB III Pelaksanaan Pelatihan (Umum + Pra-pelatihan + Pembukaan + Multi-Angkatan)
  bab3Peserta: string;
  bab3JumlahPeserta: string;
  bab3FasilitatorIntro: string;
  bab3FasilitatorList: string[];
  bab3WaktuPenyelenggaraan: string;
  bab3AlatBantu: string;
  bab3Biaya: string;

  tampilkanPraPelatihan: boolean;
  praPelatihanJudul: string;
  praPelatihanIntro: string;
  praPelatihanSession: TrainingSessionItem;

  tampilkanPembukaan: boolean;
  pembukaanJudul: string;
  pembukaanIntro: string;
  pembukaanSession: TrainingSessionItem;

  pembelajaranJudul: string;
  batches: TrainingBatch[];

  // BAB IV Evaluasi Hasil Pembelajaran & Penyelenggaraan
  bab4EvaluasiPeserta: string;
  bab4EvaluasiFasilitator: string;
  bab4EvaluasiPenyelenggara: string;

  // BAB V Kesimpulan dan Saran
  bab5KesimpulanIntro: string;
  bab5KesimpulanList: string[];
  bab5Saran: string;

  // BAB VI Penutup
  bab6Penutup: string;

  // Lampiran-Lampiran & Halaman Penutup
  tampilkanLampiran: boolean;
  lampiranDividers: AppendixDividerItem[];
  tampilkanTabelNilai: boolean;
  pesertaNilaiTitle: string;
  pesertaNilaiList: ParticipantScoreRow[];
  tampilkanBeritaAcara: boolean;
  beritaAcara: BeritaAcaraData;
  tampilkanHalamanTerimakasih: boolean;
  taglineInstansi: string;
}

/* ============================================================================
   SURAT TUGAS FASILITATOR (TIDAK DIUBAH)
   ============================================================================ */

export interface SuratTugasAssignee {
  id: string;
  nama: string;
  jabatan: string;
  tanggalPenugasan: string;
  metode: string;
}

export interface ScheduleSessionRow {
  id: string;
  waktu: string;
  materi: string;
  jplT: string;
  jplP: string;
  jplJlm: string;
  fasilitator: string;
  isBreak?: boolean;
}

export interface ScheduleDay {
  id: string;
  hariLabel: string;
  tanggalLabel: string;
  inlineSingleRow?: boolean;
  metodeVertikal: string;
  sessions: ScheduleSessionRow[];
  subtotalLabel: string;
}

export interface SuratTugasData {
  kopNamaPerusahaan: string;
  kopTagline: string;
  kopAktaNotaris: string;
  kopMenkumham: string;
  kopNpwp: string;
  kopAlamat: string;
  kopKontak: string;
  kopLogoDataUrl: string;
  kopImageDataUrl?: string;
  watermarkDataUrl: string;
  tampilkanWatermark: boolean;

  judulSurat: string;
  nomorSurat: string;
  paragrafPembuka: string;
  assignees: SuratTugasAssignee[];
  paragrafTugas: string;
  detailTanggal: string;
  detailWaktu: string;
  detailTempat: string;
  kalimatPenutup: string;

  kotaTanggalTtd: string;
  instansiTtdBaris1: string;
  instansiTtdBaris2: string;
  namaDirektur: string;
  jabatanDirektur: string;
  stempelDataUrl: string;
  ttdDataUrl: string;

  tampilkanJadwal: boolean;
  jadwalJudul1: string;
  jadwalJudul2: string;
  jadwalJudul3: string;
  jadwalDays: ScheduleDay[];
}

export interface ActivityReport {
  id: string;
  updatedAt: string;
  docType: DocumentKind;
  template: ReportTemplate;
  paperSize: PaperSize;

  // Identitas & Kop
  namaInstansi: string;
  subHeaderInstansi: string;
  alamatInstansi: string;
  logoDataUrl: string;
  nomorSurat: string;
  judulKegiatan: string;
  tanggalPelaksanaan: string;
  waktuPelaksanaan: string;
  lokasiPelaksanaan: string;
  penanggungJawab: string;
  sasaranPeserta: string;

  // Rincian Multi-Kegiatan / Per-Skill (dipertahankan untuk kompatibilitas draft lama)
  kegiatanSectionTitle: string;
  kegiatanItems: ActivitySkillItem[];

  // Narasi & Rundown Tambahan (Opsional)
  latarBelakang: string;
  tujuanKegiatan: string;
  uraianPelaksanaan: string;
  rundown: RundownItem[];
  hasilEvaluasi: string;
  penutup: string;

  // Pengesahan
  kotaPengesahan: string;
  tanggalPengesahan: string;
  pihak1: Signatory;
  tampilkanPihak2: boolean;
  pihak2: Signatory;

  // Lampiran Foto Tambahan (Opsional)
  photos: ReportPhoto[];
  photoLayout: PhotoLayout;
  photoPageTitle: string;

  // Data Dokumen Laporan Pelatihan Lengkap (Format BTCLS & Format KKMN)
  trainingReport: TrainingReportData;
  kkmnReport: TrainingReportData;

  // Data Laporan Arsipan Perusahaan (Format Kelas A / KKMN)
  archiveReport: ArchiveReportData;

  // Data Template Surat Tugas Fasilitator + Jadwal
  suratTugas: SuratTugasData;
}

export interface ArchivePanitiaRow {
  id: string;
  nama: string;
  jabatan: string;
  kehadiran: string[];
}

export interface ArchiveScoreRow {
  id: string;
  nama: string;
  nilaiPreTest: string;
  nilaiPostTest: string;
  nilaiAkhir: string;
  statusKelulusan: string;
}

export interface ArchiveReportData {
  // Cover
  coverBaris1: string;
  coverBaris2: string;
  coverAngkatan: string;
  coverKerjasama1: string;
  coverKerjasama2: string;
  coverKerjasama3: string;
  logoLeftDataUrl: string;
  logoRightDataUrl: string;
  coverTahun: string;

  // Kata Pengantar
  kataPengantarParagraf1: string;
  kataPengantarParagraf2: string;
  kataPengantarParagraf3: string;
  pengesahanTanggal: string;
  pengesahanNama: string;
  pengesahanJabatan: string;

  // BAB I - Persiapan Pelatihan
  bab1AdminIntro: string;
  bab1AdminList: string[];
  bab1TeknisIntro: string;
  bab1TeknisList: string[];

  // BAB II - Pelaksanaan Pelatihan
  bab2PesertaText: string;
  bab2FasilitatorIntro: string;
  bab2FasilitatorList: string[];
  bab2HariKegiatan: string;
  bab2TanggalDaring: string;
  bab2TanggalLuring: string;
  bab2TempatPelaksanaan: string;
  bab2MetodeText: string;
  bab2PembiayaanText: string;

  // BAB III - Evaluasi Pelatihan
  bab3EvaluasiParagraf1: string;
  bab3EvaluasiParagraf2: string;

  // BAB IV - Lampiran - Lampiran
  tampilkanSlotKosong: boolean;
  lampiranAHeading: string;

  mouLink: string;
  mouImages: ReportPhoto[];
  suratPermohonanImages: ReportPhoto[];
  suratTugasLpkbnImages: ReportPhoto[];

  rapat1UndanganZoomUrl: string;
  rapat1MeetingId: string;
  rapat1Passcode: string;
  rapat1UndanganImages: ReportPhoto[];
  rapat1AbsensiImages: ReportPhoto[];
  notulen1Tanggal: string;
  notulen1Items: string[];

  suratNarasumberImages: ReportPhoto[];
  kakLink: string;
  kakImages: ReportPhoto[];
  captureWaBahanAjarImages: ReportPhoto[];
  suratRegistrasiImages: ReportPhoto[];
  capturePlataranTerbitImages: ReportPhoto[];

  rapat2UndanganImages: ReportPhoto[];
  rapat2AbsensiImages: ReportPhoto[];
  notulen2Tanggal: string;
  notulen2Items: string[];

  rapat3UndanganImages: ReportPhoto[];
  rapat3WaPmpImages: ReportPhoto[];
  rapat3ZoomAbsensiImages: ReportPhoto[];
  notulen3Tanggal: string;
  notulen3Agenda: string[];
  notulen3PembahasanIntro: string[];
  notulen3PembahasanPlataran: string[];
  notulen3PembahasanAkhir: string;
  notulen3Keputusan: string[];
  notulen3TindakLanjut: string[];
  notulen3Penutup: string;

  // Dokumentasi & Evaluasi (a - g)
  fotoRuangKelasImages: ReportPhoto[];
  fotoPreTestImages: ReportPhoto[];
  fotoMateriSkillImages: ReportPhoto[];
  absenPesertaImages: ReportPhoto[];
  absenPenyelenggaraImages: ReportPhoto[];

  // Tabel Daftar Hadir Panitia
  panitiaJudul: string;
  panitiaNamaPelatihan: string;
  panitiaKerjasama: string;
  panitiaTempatWaktu: string;
  panitiaTanggalCols: string[];
  panitiaRows: ArchivePanitiaRow[];
  panitiaManagerLabel: string;
  panitiaManagerNama: string;
  panitiaManagerNirp: string;

  fotoPostTestImages: ReportPhoto[];
  nilaiPesertaRows: ArchiveScoreRow[];
  surveyLink: string;
  surveyImages: ReportPhoto[];
}

export interface ReportDraftMeta {
  id: string;
  judulKegiatan: string;
  namaInstansi: string;
  updatedAt: string;
  photoCount: number;
  skillCount: number;
}

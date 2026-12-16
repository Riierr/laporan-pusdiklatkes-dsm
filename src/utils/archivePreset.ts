import logoDsmDataUrl from '../assets/logo-dsm.png?inline';
import logoLpkbnDataUrl from '../assets/logo-lpkbn.jpg?inline';
import {
  ArchivePanitiaRow,
  ArchiveReportData,
  ArchiveScoreRow,
  ReportPhoto,
} from '../types/report';

function gid(prefix = 'ar'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

const DEFAULT_PANITIA_TANGGAL = ['07-16', '07-17', '07-18', '07-19', '07-20', '07-21'];

function makeDefaultPanitiaRows(): ArchivePanitiaRow[] {
  const rows: Array<[string, string]> = [
    ['Ns. Ester Winerungan, S.Kep', 'Ketua'],
    ['Ns. Asty Kumontoy, S.Kep', 'Sekretaris'],
    ['Ns. Garchia Rosaline, S.Kep', 'Pengelola Sistem Informasi (PSI)'],
    ['Ns. Ester Grace Piay, S.Kep', 'Pengelola Sistem Informasi (PSI)'],
  ];
  return rows.map(([nama, jabatan], idx) => ({
    id: `panitia_${idx + 1}`,
    nama,
    jabatan,
    kehadiran: DEFAULT_PANITIA_TANGGAL.map(() => 'Hadir'),
  }));
}

function makeDefaultScoreRows(): ArchiveScoreRow[] {
  const raw: Array<[string, string, string, string, string]> = [
    ['MUSLEM NOERMAN', '75', '80', '82,5', 'Lulus'],
    ['T NAZRUL BRAYSYAH PUTRA', '85', '80', '82,5', 'Lulus'],
    ['NURATUDDINIAH', '70', '80', '83,75', 'Lulus'],
    ['MUHAMMAD ALFIAN', '20', '85', '86,25', 'Lulus'],
    ['HENDRI', '40', '80', '82,5', 'Lulus'],
    ['APRIADI', '70', '85', '86,25', 'Lulus'],
    ['ZAHARA SUKMA', '55', '80', '83,75', 'Lulus'],
    ['DESI MARIZA', '45', '90', '88,25', 'Lulus'],
    ['MARTUNIS', '25', '80', '82,5', 'Lulus'],
    ['ABDULLAH', '20', '85', '85,75', 'Lulus'],
    ['HAFIDHUR RIZKAN', '45', '85', '87', 'Lulus'],
    ['JALALUDDIN', '60', '80', '83,75', 'Lulus'],
    ['ISLAHUDDIN', '85', '80', '82,5', 'Lulus'],
    ['ELLIZA PURNAMAWATI', '70', '85', '86,5', 'Lulus'],
    ['ZULKARNAINI', '20', '80', '83,5', 'Lulus'],
    ['ZULKHAIRI', '35', '90', '88,75', 'Lulus'],
    ['HUMAIRA', '40', '80', '84,25', 'Lulus'],
    ['ZULFIKAR', '10', '80', '84', 'Lulus'],
    ['ISTAN SARA', '70', '80', '84,75', 'Lulus'],
    ['MUKHLIS', '80', '80', '83,75', 'Lulus'],
    ['JURAINA', '85', '80', '82,5', 'Lulus'],
    ['SURYANI', '20', '80', '83,75', 'Lulus'],
    ['HALIMAH', '60', '80', '83,75', 'Lulus'],
    ['MAULIDA', '50', '80', '82,5', 'Lulus'],
    ['RAUDHANNA HILDA', '20', '80', '85', 'Lulus'],
  ];
  return raw.map(([nama, nilaiPreTest, nilaiPostTest, nilaiAkhir, statusKelulusan], idx) => ({
    id: `nilai_${idx + 1}`,
    nama,
    nilaiPreTest,
    nilaiPostTest,
    nilaiAkhir,
    statusKelulusan,
  }));
}

export function createDefaultArchiveKkmnData(withScoresAndPlaceholders = true): ArchiveReportData {
  return {
    coverBaris1: 'LAPORAN KEGIATAN PELATIHAN',
    coverBaris2: 'KEWASPADAAN KEGAWATDARURATAN MATERNAL DAN NEONATAL',
    coverAngkatan: 'ANGKATAN 34 KELAS A',
    coverKerjasama1: 'KERJASAMA LEMBAGA PELATIHAN KESEHATAN',
    coverKerjasama2: 'BESTARI NUSANTARA MANADO DENGAN LPKBN',
    coverKerjasama3: 'WILAYAH ACEH',
    logoLeftDataUrl: logoLpkbnDataUrl,
    logoRightDataUrl: logoDsmDataUrl,
    coverTahun: 'TAHUN 2026',

    kataPengantarParagraf1:
      'Puji syukur kami panjatkan Kehadirat Tuhan Yang Maha Esa, atas segala limpahan Rahmat-Nya, Panitia dapat menyelesaikan Laporan Pelatihan KEWASPADAAN KEGAWATDARURATAN MATERNAL DAN NEONATAL (KKMN) Angkatan 34 Kelas A. Laporan pelatihan ini disusun dengan tujuan untuk mempertanggung jawabkan Kegiatan yang sudah dilakukan selama 6 hari mulai tanggal 16 s.d 21 Juli 2026.',
    kataPengantarParagraf2:
      'Ucapan terima kasih dan penghargaan disampaikan kepada tim panitia atas tenaga dan pikiran yang dicurahkan untuk mewujudkan Laporan Pelatihan ini. Penyempurnaan dimasa mendatang senantiasa terbuka dan dimungkinkan untuk perbaikan laporan pelatihan ini.',
    kataPengantarParagraf3:
      'Harapan kami Laporan pelatihan ini dapat diterima dan bermanfaat bagi kita semua.',
    pengesahanTanggal: 'Aceh, 21 Juli 2026',
    pengesahanNama: 'Ns. Azhari, S.Kep',
    pengesahanJabatan: 'Course Director',

    bab1AdminIntro:
      'Persiapan Administrasi Pelatihan Kewaspadaan Kegawatdaruratan Maternal dan Neonatal sebagai berikut :',
    bab1AdminList: [
      'Menyiapkan dokumen MOU',
      'Mengajukan permohonan dan registrasi kegiatan pelatihan',
      'Penetapan Panitia Penyelenggara dan atau Pengendali Mutu Pelatihan dan atau Tim Audit Mutu Internal dan atau Pengelola Sistem Informasi',
    ],
    bab1TeknisIntro:
      'Pelatihan ini, diawali dengan rapat untuk persiapan yang dilaksanakan secara daring dan hasil rapat terlampir dalam notulen rapat dalam laporan ini. Adapun rapat yang dilaksanakan ini dilakukan sebanyak 3 kali, terdiri dari :',
    bab1TeknisList: [
      'Rapat persiapan pertama diikuti oleh Tim Pelatihan LPKBN Bersama mitra kerjasama LPKBN Wilayah Aceh, panitia penyelenggara, pengendali mutu pelatihan, PSI dan atau AMI.',
      'Rapat persiapan kedua dipimpin oleh panitia penyelenggara dan diikuti oleh mitra Kerjasama LPKBN Wilayah Aceh, Tim Bapelkes Aceh, pengendali mutu pelatihan, dan narasumber',
      'Rapat persiapan ketiga (rapat terakhir sebelum pelatihan) dipimpin oleh panitia penyelenggara dan diikuti mitra kerjasama LPKBN Wilayah Aceh, pengendali mutu pelatihan, dan peserta',
      'Rapat persiapan keempat, dilaksanakan sebagai koordinasi akhir antara Lembaga Pelatihan Kesehatan Bestari Nusantara (LPKBN) dengan PT. Darussalam Sepakat Mandiri selaku mitra kerja sama dalam penyelenggaraan kegiatan pelatihan KKMN. Rapat ini membahas kesiapan teknis dan administratif pelaksanaan pelatihan, koordinasi panitia, kesiapan peserta dan narasumber, serta memastikan seluruh kebutuhan kegiatan telah dipersiapkan dengan baik sebelum pelatihan dilaksanakan.',
    ],

    bab2PesertaText:
      'Peserta yang mengikuti pelatihan ini berdasarkan kriteria peserta yang ditentukan kurikulum pelatihan Kewaspadaan Kegawatdaruratan Maternal dan Neonatal sebanyak 25 peserta. Nama-nama peserta pelatihan sudah terlampir dalam absensi peserta dalam laporan ini.',
    bab2FasilitatorIntro: 'Pengajar/ Fasilitator dalam pelatihan ini Adalah',
    bab2FasilitatorList: [
      'Hj. Suwarni, SKM. MPH',
      'Ns. Soewandi Indrak Luneto,S.Kep.M.Kes',
      'Ns. Zuheri,S.Kep.,M.Kes',
      'Ns. Azhari,S.Kep',
      'Ns. Yuswar,S.Kep',
      'Ns. Dedi Satria,S.Kep',
      'Ns. Satria Darma Putra, S.Kep',
    ],
    bab2HariKegiatan: 'Kamis s/d Selasa',
    bab2TanggalDaring: 'Daring 16-18 Juli 2026',
    bab2TanggalLuring: 'Luring 19-21 Juli 2026',
    bab2TempatPelaksanaan: 'Aula Yayasan Pendidikan Darussalam, Lhokseumawe, Aceh',
    bab2MetodeText: 'Pelatihan ini dilakukan menggunakan secara Blended Learning',
    bab2PembiayaanText: 'Biaya pelatihan ini dibebankan kepada DPA Balai Pelatihan Kesehatan Provinsi Aceh',

    bab3EvaluasiParagraf1:
      'Evaluasi peserta dilakukan melalui PreTest, Kehadiran dan Post Test. PreTest dilakukan untuk mengetahui tingkat pengetahuan awal peserta terhadap materi yang akan diberikan sedangkan Post Test dilakukan untuk mengetahui penyerapan materi yang telah diberikan pada saat proses belajar mengajar, kehadiran peserta dapat diketahui melalui absen yang diisi setiap hari dan dilaporkan bahwa seluruh peserta selalu hadir mengikuti setiap kegiatan.',
    bab3EvaluasiParagraf2:
      'Rekapitulasi nilai pre dan post test peserta dalam pelatihan ini telah dilampirkan dalam laporan.',

    tampilkanSlotKosong: withScoresAndPlaceholders,
    lampiranAHeading: 'A. Lampiran Dokumen Penyelenggaraan Kegiatan',

    mouLink: 'https://drive.google.com/file/d/1A5SFuv9M4gwr7W0rsimHj2ar6pOjXprP/view?usp=sharing',
    mouImages: [],
    suratPermohonanImages: [],
    suratTugasLpkbnImages: [],

    rapat1UndanganZoomUrl:
      'https://us05web.zoom.us/j/86405203866?pwd=vK84fY5aASq9xiyQ3cBtAV7z7GrFXL.1',
    rapat1MeetingId: '864 0520 3866',
    rapat1Passcode: 'LPKBN',
    rapat1UndanganImages: [],
    rapat1AbsensiImages: [],
    notulen1Tanggal: 'Rapat Persiapan Pertama : 26 Juni 2026',
    notulen1Items: [
      'Kegiatan Dilaksanakan Pada Tanggal 16 – 30 Juli 2026',
      'Kegiatan Dilaksanakan Di Aula Serbaguna STIkes Darussalam Lhokseumawe',
      'Ns. Zuheri H. Ilyas Diberikan Kuasa Sebagai Koordinator wilayah Aceh',
      'Peserta Pelatihan Dibagi Menjadi 4 Angkatan',
      'Setiap Angkatan Dibagi Menjadi 4 Kelas',
      'Jadwal Dibuat Terpisah Untuk Setiap Kelas',
      'Untuk Teknis Kegiatan Akan Disiapkan Dan Diawasi Oleh LPKBN Wilayah Aceh',
      'Untuk Kaos Dan Seminar Kit Disediakan Oleh LPKBN Wilayah Aceh',
      'Absensi Narsum dan Peserta di siapkan Oleh LPKBN Wilayah Aceh',
      'Pengendali Pelatihan Berasal dari LPKBN Wilayah Aceh dan BAPELKES Provinsi Aceh',
    ],

    suratNarasumberImages: [],
    kakLink: '',
    kakImages: [],
    captureWaBahanAjarImages: [],
    suratRegistrasiImages: [],
    capturePlataranTerbitImages: [],

    rapat2UndanganImages: [],
    rapat2AbsensiImages: [],
    notulen2Tanggal: 'Rapat Persiapan Kedua : 11 Juli 2026',
    notulen2Items: [
      'Persiapan teknis pelaksanaan KKMN Aceh Utara, Kegiatan dilaksanakan Pada tanggal 16 – 30 Juli 2026',
      'Ns. Azhari, S.Kep Bertanggung jawab untuk Pembagian tugas panitia dan instruktur',
      'Ns. Feandi Putera .,M.Kep Melakukan Evaluasi harian dilakukan sebagai koordinator instruktur',
      'Muharrir mengarahkan Panitia untuk wajib menyiapkan registrasi online & manual',
      'Instruktur menyusun jadwal modul sesuai kurikulum KKMN.',
      'Sauqi Koordinasi logistik, fasilitas, dan kebutuhan peserta.',
      'Muhammad Syukran Tj Untuk Evaluasi kesiapan STIKes Darussalam sebagai lokasi.',
      'Kegiatan dilaksanakan di Aula Serbaguna STIkes Darussalam Lhokseumawe',
      'Instruktur Daring dapat mendownload Materi pada link yang disediakan',
      'Instruktur Luring agar dapat hadir H-1 Pelatihan untuk Setting Ruangan dan Persiapan Alat dan Bahan Pelatihan',
      'Pelatihan dilaksanakan dalam Ruang Kelas dengan 10 Lokal.',
      'Tim logistik menyiapkan alat pelatihan minimal H-3.',
      'Pelatihan dilaksanakan di STIKes Darussalam dengan kapasitas 378 peserta.',
      'Rapat ditutup dengan komitmen bersama untuk menyukseskan KKMN Aceh Utara, demi peningkatan kompetensi tenaga kesehatan di wilayah Aceh.',
    ],

    rapat3UndanganImages: [],
    rapat3WaPmpImages: [],
    rapat3ZoomAbsensiImages: [],
    notulen3Tanggal: 'Rapat Persiapan Ketiga : 12 Juli 2026',
    notulen3Agenda: [
      'Sosialisasi Tata tertib Pelatihan Oleh Ners Azhari dan teknis pelaksanaan KKMN.',
      'Penjelasan sistem registrasi dan monitoring melalui Plataran Sehat oleh Ners Garcia Rosaline, S.Kep sebagai Penanggung Jawab Pengelola Sistem Informasi',
      'Koordinasi peran Dinas Kesehatan Aceh Utara.',
      'Tata tertib peserta selama pelatihan.',
      'Mekanisme Pre Test dan Post test serta evaluasi Praktek dan sertifikat',
    ],
    notulen3PembahasanIntro: [
      'Panitia Pelatihan: Menyampaikan rundown kegiatan, pembagian kelas, serta fasilitas yang disediakan.',
      'Dinas Kesehatan Aceh Utara: Menekankan pentingnya standar mutu pelatihan sesuai regulasi kesehatan daerah.',
    ],
    notulen3PembahasanPlataran: [
      'Menjelaskan sistem registrasi online dan Penginputan peserta.',
      'Monitoring kehadiran dan progres pelatihan berbasis aplikasi.',
      'Integrasi data peserta dengan sistem nasional pelatihan kesehatan.',
    ],
    notulen3PembahasanAkhir:
      'Peserta KKMN: Mendapat arahan teknis mengenai jadwal, aturan, dan penggunaan sistem Plataran Sehat.',
    notulen3Keputusan: [
      'Peserta Memastikan Akun Plataran Sehat nya sudah tertaut dengan Satu Sehat',
      'Dinas Kesehatan Aceh Utara melakukan supervisi langsung selama pelatihan.',
      'Peserta wajib hadir sesuai jadwal dengan kehadiran 100 % baik Daring Maupun Luring.',
      'Sertifikat KKMN akan diterbitkan melalui integrasi Plataran Sehat.',
    ],
    notulen3TindakLanjut: [
      'Panitia menyiapkan simulasi penggunaan aplikasi sebelum hari H.',
      'Dinas Kesehatan Aceh Utara menugaskan tim monitoring.',
      'Pengelola Plataran Sehat membuka helpdesk untuk peserta.',
      'Peserta diminta melengkapi data pribadi di aplikasi maksimal H-2.',
    ],
    notulen3Penutup:
      'Rapat ditutup dengan komitmen bersama untuk menyukseskan KKMN Aceh Utara dengan dukungan penuh dari Panitia, Dinas Kesehatan, Plataran Sehat, dan seluruh peserta.',

    fotoRuangKelasImages: [],
    fotoPreTestImages: [],
    fotoMateriSkillImages: [],
    absenPesertaImages: [],
    absenPenyelenggaraImages: [],

    panitiaJudul: 'Daftar Hadir Panitia',
    panitiaNamaPelatihan: 'Pelatihan Kewaspadaan Kegawatdaruratan Maternal dan Neonatal',
    panitiaKerjasama: 'Kerjasama PT. Darussalam Sepakat Mandiri',
    panitiaTempatWaktu: 'Aceh Utara 16-21 Juli 2026',
    panitiaTanggalCols: [...DEFAULT_PANITIA_TANGGAL],
    panitiaRows: makeDefaultPanitiaRows(),
    panitiaManagerLabel: 'Manager Pelatihan',
    panitiaManagerNama: 'Berty J. Kitong',
    panitiaManagerNirp: 'NIRP . 24060000007',

    fotoPostTestImages: [],
    nilaiPesertaRows: withScoresAndPlaceholders ? makeDefaultScoreRows() : [],
    surveyLink: 'https://evaluasilms.kemkes.go.id/',
    surveyImages: [],
  };
}

function normalizePhotoList(raw: unknown): ReportPhoto[] {
  return Array.isArray(raw) ? (raw as ReportPhoto[]) : [];
}

function normalizeStringList(raw: unknown, fallback: string[]): string[] {
  return Array.isArray(raw) ? raw.map((x) => String(x ?? '')) : fallback;
}

export function normalizeArchiveReportData(raw?: Partial<ArchiveReportData>): ArchiveReportData {
  const def = createDefaultArchiveKkmnData(true);
  if (!raw) return def;

  const panitiaTanggalCols =
    Array.isArray(raw.panitiaTanggalCols) && raw.panitiaTanggalCols.length > 0
      ? raw.panitiaTanggalCols.map((c) => String(c ?? ''))
      : def.panitiaTanggalCols;

  const panitiaRows = Array.isArray(raw.panitiaRows)
    ? raw.panitiaRows.map((r, idx) => ({
        id: r.id || gid(`p${idx}`),
        nama: String(r.nama ?? ''),
        jabatan: String(r.jabatan ?? ''),
        kehadiran: panitiaTanggalCols.map((_, ci) =>
          Array.isArray(r.kehadiran) ? String(r.kehadiran[ci] ?? 'Hadir') : 'Hadir'
        ),
      }))
    : def.panitiaRows;

  const nilaiPesertaRows = Array.isArray(raw.nilaiPesertaRows)
    ? raw.nilaiPesertaRows.map((r, idx) => ({
        id: r.id || gid(`n${idx}`),
        nama: String(r.nama ?? ''),
        nilaiPreTest: String(r.nilaiPreTest ?? ''),
        nilaiPostTest: String(r.nilaiPostTest ?? ''),
        nilaiAkhir: String(r.nilaiAkhir ?? ''),
        statusKelulusan: String(r.statusKelulusan ?? 'Lulus'),
      }))
    : def.nilaiPesertaRows;

  return {
    ...def,
    ...raw,
    logoRightDataUrl:
      typeof raw.logoRightDataUrl === 'string' && raw.logoRightDataUrl.startsWith('data:')
        ? raw.logoRightDataUrl
        : def.logoRightDataUrl,
    logoLeftDataUrl:
      typeof raw.logoLeftDataUrl === 'string' && raw.logoLeftDataUrl.startsWith('data:')
        ? raw.logoLeftDataUrl
        : def.logoLeftDataUrl,
    bab1AdminList: normalizeStringList(raw.bab1AdminList, def.bab1AdminList),
    bab1TeknisList: normalizeStringList(raw.bab1TeknisList, def.bab1TeknisList),
    bab2FasilitatorList: normalizeStringList(raw.bab2FasilitatorList, def.bab2FasilitatorList),
    notulen1Items: normalizeStringList(raw.notulen1Items, def.notulen1Items),
    notulen2Items: normalizeStringList(raw.notulen2Items, def.notulen2Items),
    notulen3Agenda: normalizeStringList(raw.notulen3Agenda, def.notulen3Agenda),
    notulen3PembahasanIntro: normalizeStringList(
      raw.notulen3PembahasanIntro,
      def.notulen3PembahasanIntro
    ),
    notulen3PembahasanPlataran: normalizeStringList(
      raw.notulen3PembahasanPlataran,
      def.notulen3PembahasanPlataran
    ),
    notulen3Keputusan: normalizeStringList(raw.notulen3Keputusan, def.notulen3Keputusan),
    notulen3TindakLanjut: normalizeStringList(raw.notulen3TindakLanjut, def.notulen3TindakLanjut),
    mouImages: normalizePhotoList(raw.mouImages),
    suratPermohonanImages: normalizePhotoList(raw.suratPermohonanImages),
    suratTugasLpkbnImages: normalizePhotoList(raw.suratTugasLpkbnImages),
    rapat1UndanganImages: normalizePhotoList(raw.rapat1UndanganImages),
    rapat1AbsensiImages: normalizePhotoList(raw.rapat1AbsensiImages),
    suratNarasumberImages: normalizePhotoList(raw.suratNarasumberImages),
    kakImages: normalizePhotoList(raw.kakImages),
    captureWaBahanAjarImages: normalizePhotoList(raw.captureWaBahanAjarImages),
    suratRegistrasiImages: normalizePhotoList(raw.suratRegistrasiImages),
    capturePlataranTerbitImages: normalizePhotoList(raw.capturePlataranTerbitImages),
    rapat2UndanganImages: normalizePhotoList(raw.rapat2UndanganImages),
    rapat2AbsensiImages: normalizePhotoList(raw.rapat2AbsensiImages),
    rapat3UndanganImages: normalizePhotoList(raw.rapat3UndanganImages),
    rapat3WaPmpImages: normalizePhotoList(raw.rapat3WaPmpImages),
    rapat3ZoomAbsensiImages: normalizePhotoList(raw.rapat3ZoomAbsensiImages),
    fotoRuangKelasImages: normalizePhotoList(raw.fotoRuangKelasImages),
    fotoPreTestImages: normalizePhotoList(raw.fotoPreTestImages),
    fotoMateriSkillImages: normalizePhotoList(raw.fotoMateriSkillImages),
    absenPesertaImages: normalizePhotoList(raw.absenPesertaImages),
    absenPenyelenggaraImages: normalizePhotoList(raw.absenPenyelenggaraImages),
    fotoPostTestImages: normalizePhotoList(raw.fotoPostTestImages),
    surveyImages: normalizePhotoList(raw.surveyImages),
    panitiaTanggalCols,
    panitiaRows,
    nilaiPesertaRows,
  };
}

export function countArchiveReportPhotos(ar: ArchiveReportData): number {
  return (
    ar.mouImages.length +
    ar.suratPermohonanImages.length +
    ar.suratTugasLpkbnImages.length +
    ar.rapat1UndanganImages.length +
    ar.rapat1AbsensiImages.length +
    ar.suratNarasumberImages.length +
    ar.kakImages.length +
    ar.captureWaBahanAjarImages.length +
    ar.suratRegistrasiImages.length +
    ar.capturePlataranTerbitImages.length +
    ar.rapat2UndanganImages.length +
    ar.rapat2AbsensiImages.length +
    ar.rapat3UndanganImages.length +
    ar.rapat3WaPmpImages.length +
    ar.rapat3ZoomAbsensiImages.length +
    ar.fotoRuangKelasImages.length +
    ar.fotoPreTestImages.length +
    ar.fotoMateriSkillImages.length +
    ar.absenPesertaImages.length +
    ar.absenPenyelenggaraImages.length +
    ar.fotoPostTestImages.length +
    ar.surveyImages.length
  );
}

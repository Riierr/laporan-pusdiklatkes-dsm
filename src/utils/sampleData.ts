import logoDsmCubeDataUrl from '../assets/logo-dsm-cube.png?inline';
import {
  ActivityReport,
  ActivitySkillItem,
  DocumentKind,
  MAX_PHOTOS_PER_SKILL,
} from '../types/report';
import { createDefaultArchiveKkmnData } from './archivePreset';
import { createDefaultKkmnReportData } from './kkmnPreset';
import {
  createDefaultTrainingReportData,
  createEmptyBatch,
} from './reportPreset';
import { createDefaultSuratTugasData } from './suratTugasPreset';

export function generateId(prefix = 'item'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function getTodayIndonesian(): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date());
  } catch {
    return '';
  }
}

export function createEmptySkillItem(namaKegiatan = ''): ActivitySkillItem {
  return {
    id: generateId('sk'),
    namaKegiatan,
    deskripsiSingkat: '',
    statusPelaksanaan: 'Terlaksana tepat waktu',
    photos: [],
  };
}

export function createEmptyReport(docType: DocumentKind = 'laporan-kegiatan'): ActivityReport {
  const emptyTraining = createDefaultTrainingReportData(false);
  // Untuk dokumen baru kosongkan isi angkatan jadi 1 sesi kosong agar ringkas untuk mulai mengisi
  emptyTraining.batches = [createEmptyBatch('a. Gelombang I Angkatan 1')];
  emptyTraining.tampilkanPraPelatihan = false;
  emptyTraining.tampilkanPembukaan = false;
  emptyTraining.pesertaNilaiList = [];

  const emptyKkmn = createDefaultKkmnReportData(false);
  emptyKkmn.batches = [createEmptyBatch('a. Gelombang I Angkatan 1')];
  emptyKkmn.tampilkanPraPelatihan = false;
  emptyKkmn.tampilkanPembukaan = false;
  emptyKkmn.pesertaNilaiList = [];

  return {
    id: generateId('rpt'),
    updatedAt: new Date().toISOString(),
    docType,
    template: 'formal',
    paperSize: 'a4',

    namaInstansi: 'PUSDIKLATKES DARUSSALAM SEPAKAT MANDIRI',
    subHeaderInstansi: 'LEMBAGA PELATIHAN KESEHATAN',
    alamatInstansi:
      'Dusun A Blok. 00 No. 00 Desa Batuphat Timur, Muara Satu Kota Lhokseumawe, Aceh 24353',
    logoDataUrl: logoDsmCubeDataUrl,
    nomorSurat: '',
    judulKegiatan:
      docType === 'laporan-kkmn' || docType === 'laporan-arsip-kkmn'
        ? 'PELATIHAN KEWASPADAAN KEGAWATDARURATAN MATERNAL DAN NEONATAL (KKMN)'
        : 'PELATIHAN BASIC TRAUMA CARDIAC LIFE SUPPORT (BTCLS)',
    tanggalPelaksanaan: '',
    waktuPelaksanaan: '',
    lokasiPelaksanaan: 'Aula Pusdiklatkes Darussalam Sepakat Mandiri, Lhokseumawe',
    penanggungJawab: '',
    sasaranPeserta: '',

    kegiatanSectionTitle: 'Rincian Pelaksanaan Kegiatan / Skill',
    kegiatanItems: [createEmptySkillItem('')],

    latarBelakang: '',
    tujuanKegiatan: '',
    uraianPelaksanaan: '',
    rundown: [],
    hasilEvaluasi: '',
    penutup: '',

    kotaPengesahan: 'Lhokseumawe',
    tanggalPengesahan: getTodayIndonesian(),
    pihak1: {
      jabatan: 'Direktur / Penanggung Jawab Pelatihan',
      nama: 'Ns. Zuheri, S.Kep., M.Kes',
      nip: '',
      signatureDataUrl: '',
    },
    tampilkanPihak2: false,
    pihak2: {
      jabatan: 'Mengetahui, Pimpinan',
      nama: '',
      nip: '',
      signatureDataUrl: '',
    },

    photos: [],
    photoLayout: 'grid-2',
    photoPageTitle: 'Lampiran Dokumentasi Tambahan',

    trainingReport: emptyTraining,
    kkmnReport: emptyKkmn,
    archiveReport: createDefaultArchiveKkmnData(true),
    suratTugas: createDefaultSuratTugasData(),
  };
}

function createDemoPhotoDataUrl(title: string, subtitle: string, accentHex: string): string {
  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 300;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, canvas.width, 10);

  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 24, canvas.width - 40, canvas.height - 48);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 20px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, canvas.width / 2, canvas.height / 2 - 10);

  ctx.fillStyle = '#475569';
  ctx.font = '14px system-ui, -apple-system, sans-serif';
  ctx.fillText(subtitle, canvas.width / 2, canvas.height / 2 + 20);

  return canvas.toDataURL('image/jpeg', 0.72);
}

const TEN_SKILLS_TEMPLATE: Array<{
  nama: string;
  deskripsi: string;
  status: string;
  accent: string;
}> = [
  {
    nama: 'Bantuan Hidup Dasar (BHD)',
    deskripsi:
      'Praktik tindakan pertolongan pertama pada henti jantung/napas meliputi pengecekan kesadaran, aktivasi sistem gawat darurat, serta kompresi dada dan ventilasi sesuai prosedur.',
    status: 'Terlaksana tepat waktu',
    accent: '#1e3a5f',
  },
  {
    nama: 'Triase',
    deskripsi:
      'Simulasi pemilahan dan pengelompokan pasien gawat darurat berdasarkan tingkat kegawatan dan prioritas penanganan klinis secara cepat dan tepat.',
    status: 'Terlaksana tepat waktu',
    accent: '#0f766e',
  },
  {
    nama: 'Resusitasi Cairan',
    deskripsi:
      'Latihan penilaian tanda syok serta pemberian terapi cairan intravena secara terukur untuk menjaga stabilitas hemodinamik pasien.',
    status: 'Terlaksana tepat waktu',
    accent: '#1e3a5f',
  },
  {
    nama: 'Bantuan Hidup Dasar Bayi dan Anak',
    deskripsi:
      'Praktik teknik resusitasi jantung paru khusus pasien pediatrik dan bayi dengan penyesuaian kedalaman kompresi, rasio ventilasi, dan penanganan sumbatan jalan napas.',
    status: 'Terlaksana tepat waktu',
    accent: '#0f766e',
  },
  {
    nama: 'Airways & Breathing Management',
    deskripsi:
      'Keterampilan pembebasan jalan napas manual maupun dengan alat bantu sederhana, pemasangan OPA/NPA, serta pemberian oksigenasi dan ventilasi.',
    status: 'Terlaksana tepat waktu',
    accent: '#1e3a5f',
  },
  {
    nama: 'Initial Assessment',
    deskripsi:
      'Simulasi pengkajian awal pasien trauma maupun non-trauma secara sistematis melalui primary survey (ABCDE) dan secondary survey.',
    status: 'Terlaksana tepat waktu',
    accent: '#0f766e',
  },
  {
    nama: 'Bidai (Pembidaian)',
    deskripsi:
      'Praktik imobilisasi ekstremitas pada dugaan fraktur atau dislokasi menggunakan bidai untuk mencegah cedera lanjutan dan mengurangi nyeri.',
    status: 'Terlaksana tepat waktu',
    accent: '#1e3a5f',
  },
  {
    nama: 'Transport dan Evakuasi',
    deskripsi:
      'Latihan teknik pengangkatan, pemindahan, fiksasi pada tandu/long spine board, serta evakuasi pasien secara aman dengan prinsip ergonomi tim.',
    status: 'Terlaksana tepat waktu',
    accent: '#0f766e',
  },
  {
    nama: 'EKG (Elektrokardiografi)',
    deskripsi:
      'Praktik pemasangan sadapan dan interpretasi irama jantung normal maupun aritmia.',
    status: 'Terlaksana tepat waktu',
    accent: '#1e3a5f',
  },
  {
    nama: 'Team Initial Assessment',
    deskripsi:
      'Simulasi kolaborasi tim dalam penanganan kasus trauma gawat darurat secara terstruktur.',
    status: 'Terlaksana tepat waktu',
    accent: '#0f766e',
  },
];

export function createTenSkillsPreset(withDemoPhotos = false): ActivitySkillItem[] {
  return TEN_SKILLS_TEMPLATE.map((item, idx) => ({
    id: generateId('sk'),
    namaKegiatan: item.nama,
    deskripsiSingkat: item.deskripsi,
    statusPelaksanaan: item.status,
    photos: withDemoPhotos
      ? [
          {
            id: generateId('ph'),
            dataUrl: createDemoPhotoDataUrl(
              `Dokumentasi ${idx + 1}: ${item.nama}`,
              'Sesi praktik keterampilan peserta (maks. 2 foto)',
              item.accent
            ),
            caption: `Dokumentasi praktik ${item.nama}.`,
            fileName: `contoh-skill-${idx + 1}.jpg`,
            sizeLabel: 'Contoh',
          },
        ].slice(0, MAX_PHOTOS_PER_SKILL)
      : [],
  }));
}

export function createSampleReport(
  existingId?: string,
  docType: DocumentKind = 'laporan-kegiatan'
): ActivityReport {
  const sampleTraining = createDefaultTrainingReportData(true);
  const sampleKkmn = createDefaultKkmnReportData(true);
  const isKkmn = docType === 'laporan-kkmn' || docType === 'laporan-arsip-kkmn';

  return {
    id: existingId ?? generateId('rpt'),
    updatedAt: new Date().toISOString(),
    docType,
    template: 'formal',
    paperSize: 'a4',

    namaInstansi: 'PUSDIKLATKES DARUSSALAM SEPAKAT MANDIRI',
    subHeaderInstansi: 'Integrated Training Solutions for Excellent',
    alamatInstansi:
      'Dusun A Blok. 00 No. 00 Desa Batuphat Timur, Muara Satu Kota Lhokseumawe, Aceh 24353',
    logoDataUrl: logoDsmCubeDataUrl,
    nomorSurat: isKkmn ? '024/LAP-KKMN/VII/2026' : '024/LAP-BTCLS/VII/2026',
    judulKegiatan: isKkmn
      ? 'PELATIHAN KEWASPADAAN KEGAWATDARURATAN MATERNAL DAN NEONATAL (KKMN)'
      : 'PELATIHAN BASIC TRAUMA CARDIAC LIFE SUPPORT (BTCLS)',
    tanggalPelaksanaan: '16 s.d 21 Juli 2026',
    waktuPelaksanaan: '07.30 – 18.30 WIB',
    lokasiPelaksanaan: 'Aula Pusdiklatkes Darussalam Sepakat Mandiri, Lhokseumawe',
    penanggungJawab: 'Ns. Zuheri, S.Kep., M.Kes',
    sasaranPeserta: '25 Peserta Pelatihan (Terbagi dalam 5 Kelompok Praktik)',

    kegiatanSectionTitle: 'Rincian Pelaksanaan 10 Skill Kegiatan',
    kegiatanItems: createTenSkillsPreset(false),

    latarBelakang: '',
    tujuanKegiatan: '',
    uraianPelaksanaan: '',
    rundown: [],
    hasilEvaluasi: '',
    penutup: '',

    kotaPengesahan: 'Lhokseumawe',
    tanggalPengesahan: '21 Juli 2026',
    pihak1: {
      jabatan: 'PUSDIKLATKES DARUSSALAM SEPAKAT MANDIRI',
      nama: 'Ns. Zuheri, S.Kep., M.Kes',
      nip: 'Pengendali Mutu / Koordinator Pelatihan',
      signatureDataUrl: '',
    },
    tampilkanPihak2: false,
    pihak2: {
      jabatan: 'Mengetahui, Direktur',
      nama: 'Muhammad Syukran',
      nip: '',
      signatureDataUrl: '',
    },

    photos: [],
    photoLayout: 'grid-2',
    photoPageTitle: 'Lampiran Dokumentasi Tambahan',

    trainingReport: sampleTraining,
    kkmnReport: sampleKkmn,
    archiveReport: createDefaultArchiveKkmnData(true),
    suratTugas: createDefaultSuratTugasData(),
  };
}

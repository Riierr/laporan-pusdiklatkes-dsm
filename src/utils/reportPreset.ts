import logoDsmCubeDataUrl from '../assets/logo-dsm-cube.png?inline';
import {
  ActivityReport,
  AppendixDividerItem,
  BeritaAcaraData,
  CurriculumCategory,
  CurriculumItem,
  DocumentKind,
  MAX_PHOTOS_PER_SKILL,
  ParticipantScoreRow,
  ReportPhoto,
  TrainingBatch,
  TrainingDayLog,
  TrainingReportData,
  TrainingSessionItem,
  TrainingSessionTable,
} from '../types/report';

function genId(prefix = 'tr'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createEmptySessionItem(judulMateri = ''): TrainingSessionItem {
  return {
    id: genId('ses'),
    judulMateri,
    waktu: '',
    fasilitator: '',
    deskripsi: '',
    ketepatanWaktu: 'Tepat',
    sistematika: 'Terarah',
    metode: 'Ceramah, Demonstrasi & Review, diskusi tanya jawab',
    alatBantu: '',
    kegiatanFasilitator: '',
    kegiatanPeserta:
      'Peserta memperhatikan penyampaian materi dan praktik yang dilakukan fasilitator serta berperan aktif dalam diskusi dan tanya jawab.',
    photos: [],
  };
}

export function createEmptyDayLog(
  judulHari = 'Pembelajaran Hari Ke-1',
  bannerTitle = 'PEMBELAJARAN HARIAN'
): TrainingDayLog {
  return {
    id: genId('day'),
    judulHari,
    deskripsiHari: '',
    fotoSuasana: [],
    fotoSuasanaCaption: '',
    tables: [
      {
        id: genId('tbl'),
        bannerTitle,
        sessions: [createEmptySessionItem('Materi 1')],
      },
    ],
  };
}

export function createEmptyBatch(namaAngkatan = 'a. Gelombang I Angkatan 1'): TrainingBatch {
  return {
    id: genId('bat'),
    namaAngkatan,
    days: [createEmptyDayLog('1) Pembelajaran hari ke-1', 'PEMBELAJARAN DARING ANGKATAN 1')],
    tampilkanPenutupanFoto: false,
    judulPenutupanFoto: '7) Evaluasi dan Penutupan Pelaksanaan Pembelajaran',
    penutupanPhotos: [],
  };
}

export function createDefaultCurriculum(): CurriculumItem[] {
  return [
    // A. Mata Pelatihan Dasar
    {
      id: genId('cur'),
      kategori: 'dasar',
      materi: 'Etik dan Aspek Legal Keperawatan Gawat Darurat',
      waktuT: '2',
      waktuP: '0',
      waktuPL: '0',
    },
    {
      id: genId('cur'),
      kategori: 'dasar',
      materi: 'Sistem Penanggulangan Gawat Darurat Terpadu (SPGDT)',
      waktuT: '2',
      waktuP: '0',
      waktuPL: '0',
    },
    // B. Mata Pelatihan Inti
    {
      id: genId('cur'),
      kategori: 'inti',
      materi: 'Bantuan Hidup Dasar (BHD)',
      waktuT: '2',
      waktuP: '6',
      waktuPL: '0',
    },
    {
      id: genId('cur'),
      kategori: 'inti',
      materi: 'Triage Pasien',
      waktuT: '1',
      waktuP: '2',
      waktuPL: '0',
    },
    {
      id: genId('cur'),
      kategori: 'inti',
      materi: 'Penilaian dan Penatalaksanaan Awal (Initial Assessment)',
      waktuT: '2',
      waktuP: '4',
      waktuPL: '0',
    },
    {
      id: genId('cur'),
      kategori: 'inti',
      materi: 'Penatalaksanaan Pasien dengan Gangguan Jalan Napas dan Pernapasan (Airway and Breathing)',
      waktuT: '2',
      waktuP: '4',
      waktuPL: '0',
    },
    {
      id: genId('cur'),
      kategori: 'inti',
      materi: 'Penatalaksanaan Pasien Akibat Trauma Kepala dan Spinal, Thorak dan Abdomen, Musculoskeletal dan Luka Bakar',
      waktuT: '5',
      waktuP: '4',
      waktuPL: '0',
    },
    {
      id: genId('cur'),
      kategori: 'inti',
      materi: 'Penatalaksanaan Pasien dengan Gangguan Sirkulasi',
      waktuT: '1',
      waktuP: '2',
      waktuPL: '0',
    },
    {
      id: genId('cur'),
      kategori: 'inti',
      materi: 'Penatalaksanaan Kegawatdaruratan Kardiovaskuler',
      waktuT: '3',
      waktuP: '4',
      waktuPL: '0',
    },
    {
      id: genId('cur'),
      kategori: 'inti',
      materi: 'Transportasi dan Evakuasi',
      waktuT: '1',
      waktuP: '4',
      waktuPL: '0',
    },
    // C. Materi Penunjang
    {
      id: genId('cur'),
      kategori: 'penunjang',
      materi: 'Membangun Komitmen Belajar (Building Learning Commitment / BLC)',
      waktuT: '0',
      waktuP: '2',
      waktuPL: '0',
    },
    {
      id: genId('cur'),
      kategori: 'penunjang',
      materi: 'Anti Korupsi',
      waktuT: '2',
      waktuP: '0',
      waktuPL: '0',
    },
  ];
}

export function parseCurriculumNumber(val: string): number {
  const num = Number(String(val ?? '').trim().replace(',', '.'));
  return Number.isFinite(num) ? num : 0;
}

export function sumCurriculumByCategory(
  items: CurriculumItem[],
  kategori?: CurriculumCategory
): { t: number; p: number; pl: number; jml: number } {
  const filtered = kategori ? items.filter((i) => i.kategori === kategori) : items;
  let t = 0;
  let p = 0;
  let pl = 0;
  for (const item of filtered) {
    t += parseCurriculumNumber(item.waktuT);
    p += parseCurriculumNumber(item.waktuP);
    pl += parseCurriculumNumber(item.waktuPL);
  }
  return { t, p, pl, jml: t + p + pl };
}

export function createDemoPhoto(
  title: string,
  subtitle: string,
  accentHex = '#0369a1'
): ReportPhoto {
  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 300;
  const ctx = canvas.getContext('2d');
  let dataUrl = '';
  if (ctx) {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 0, canvas.width, 10);

    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 22, canvas.width - 36, canvas.height - 44);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 19px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title.slice(0, 42), canvas.width / 2, canvas.height / 2 - 12);

    ctx.fillStyle = '#475569';
    ctx.font = '14px system-ui, -apple-system, sans-serif';
    ctx.fillText(subtitle.slice(0, 52), canvas.width / 2, canvas.height / 2 + 18);

    ctx.fillStyle = '#64748b';
    ctx.font = '12px system-ui, -apple-system, sans-serif';
    ctx.fillText(
      'Contoh foto (maks. 2 foto per skill station) — unggah foto asli di editor',
      canvas.width / 2,
      canvas.height - 38
    );

    dataUrl = canvas.toDataURL('image/jpeg', 0.7);
  }

  return {
    id: genId('ph'),
    dataUrl,
    caption: '',
    fileName: `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.jpg`,
    sizeLabel: 'Contoh',
  };
}

export function twoDemoPhotos(
  skillTitle: string,
  withDemoPhotos: boolean,
  accentHex = '#0369a1'
): ReportPhoto[] {
  if (!withDemoPhotos) return [];
  return [
    createDemoPhoto(`${skillTitle} (Foto 1)`, 'Sesi demonstrasi & penyampaian materi', accentHex),
    createDemoPhoto(`${skillTitle} (Foto 2)`, 'Sesi praktik keterampilan peserta', accentHex),
  ].slice(0, MAX_PHOTOS_PER_SKILL);
}

export function createBtclsSkillDay4(
  angkatanNum = 1,
  tanggalLabel = '19 Juli 2026',
  withDemoPhotos = false
): TrainingDayLog {
  const skills: Array<{
    judul: string;
    waktu: string;
    deskripsi: string;
    alat: string;
    fasilitatorText: string;
  }> = [
    {
      judul: 'Refleksi',
      waktu: '07.30 – 08.00 WIB',
      deskripsi:
        'Dalam refleksi ini diisi dengan peserta melakukan review materi yang sudah diterima di hari sebelumnya.',
      alat: 'Laptop, Mikrofon, Speaker',
      fasilitatorText:
        'Fasilitator membuka pelatihan dengan doa dan dilanjutkan review materi bersama peserta sebagai kontrol kolektif.',
    },
    {
      judul: 'Materi: EKG',
      waktu: '08.00 – 09.52 WIB',
      deskripsi: 'Materi ini membahas tentang aktivitas listrik jantung dan interpretasi dasar EKG.',
      alat: 'Set alat EKG, Probandus',
      fasilitatorText:
        'Fasilitator menyampaikan materi tentang penggunaan alat EKG serta praktik perekaman dan pembacaan irama jantung.',
    },
    {
      judul: 'Materi: Resusitasi Cairan',
      waktu: '09.52 – 11.45 WIB',
      deskripsi:
        'Materi ini membahas tentang penanganan cairan tubuh yang hilang dengan cepat dan manajemen syok.',
      alat: 'Papan tulis, Spidol, Set infus & manekin lengan',
      fasilitatorText:
        'Fasilitator menyampaikan materi tentang kebutuhan cairan tubuh dan praktik cara mengatasi kekurangan cairan.',
    },
    {
      judul: 'Materi: Initial Assessment',
      waktu: '12.45 – 14.35 WIB',
      deskripsi:
        'Materi ini membahas tentang penilaian awal secara cepat dan tepat dalam menentukan prioritas penanganan.',
      alat: 'Set Instrumen Initial Assessment, manekin, Probandus',
      fasilitatorText:
        'Fasilitator menyampaikan materi penilaian awal kondisi gawat darurat serta praktik pelaksanaan primary dan secondary survey.',
    },
    {
      judul: 'Materi: RJP Anak-Bayi',
      waktu: '14.35 – 16.27 WIB',
      deskripsi:
        'Materi ini membahas tentang pertolongan pertama pada henti jantung atau henti napas pada anak dan bayi.',
      alat: 'Manekin anak & bayi, Bag Valve Mask (BVM), AED, Matras',
      fasilitatorText:
        'Fasilitator menyampaikan materi tindakan pertolongan pertama pada anak/bayi dan memandu praktik RJP anak.',
    },
    {
      judul: 'Materi: Balut Bidai',
      waktu: '16.45 – 18.37 WIB',
      deskripsi:
        'Materi ini membahas tentang imobilisasi pergerakan pada area yang dicurigai mengalami fraktur atau dislokasi.',
      alat: 'Set bidai, elastis verban, kain segitiga (mitela), Probandus',
      fasilitatorText:
        'Fasilitator menyampaikan materi cara melakukan imobilisasi pergerakan serta praktik pemasangan bidai.',
    },
  ];

  return {
    id: genId('day'),
    judulHari: `4) Pembelajaran hari ke-4 (${tanggalLabel})`,
    deskripsiHari:
      'Pada hari ke-4 merupakan hari pertama pelaksanaan pelatihan secara luring atau peserta hadir di tempat pelatihan. Kegiatan ini dimulai pukul 07.30 WIB dimana peserta melakukan registrasi, dilanjutkan berdoa bersama, penyampaian safety briefing sesi luring, dan refleksi pagi. Pukul 08.00 WIB peserta memulai praktik keterampilan sesi pertama sesuai kelompok (perbandingan 1:5 per kelompok dengan satu fasilitator per skill station): EKG, Resusitasi Cairan, Initial Assessment, RJP Anak-Bayi, dan Balut Bidai.',
    fotoSuasana: withDemoPhotos
      ? [
          createDemoPhoto('Safety Briefing Luring (Foto 1)', 'Pembukaan & pengarahan kelas luring', '#0f766e'),
          createDemoPhoto('Safety Briefing Luring (Foto 2)', 'Persiapan peserta menuju skill station', '#0f766e'),
        ]
      : [],
    fotoSuasanaCaption: 'Safety Briefing Sesi Luring',
    tables: [
      {
        id: genId('tbl'),
        bannerTitle: `PEMBELAJARAN LURING ANGKATAN ${angkatanNum}`,
        sessions: skills.map((sk) => ({
          id: genId('ses'),
          judulMateri: sk.judul,
          waktu: sk.waktu,
          fasilitator: '',
          deskripsi: sk.deskripsi,
          ketepatanWaktu: 'Tepat',
          sistematika: 'Terarah',
          metode:
            sk.judul === 'Refleksi'
              ? 'Ceramah, energizer, diskusi'
              : 'Ceramah, Demonstrasi & Review, diskusi tanya jawab',
          alatBantu: sk.alat,
          kegiatanFasilitator: sk.fasilitatorText,
          kegiatanPeserta:
            sk.judul === 'Refleksi'
              ? 'Peserta ikut berperan aktif dalam refleksi dan melaksanakan komitmen kelas bersama.'
              : 'Peserta memperhatikan penyampaian materi dan praktik yang dilakukan fasilitator serta berperan aktif dalam proses pembelajaran sehingga terjadi diskusi dan tanya jawab.',
          photos: twoDemoPhotos(sk.judul.replace(/^Materi:\s*/i, ''), withDemoPhotos),
        })),
      },
    ],
  };
}

export function createBtclsSkillDay5(
  angkatanNum = 1,
  tanggalLabel = '20 Juli 2026',
  withDemoPhotos = false
): TrainingDayLog {
  const skills: Array<{
    judul: string;
    waktu: string;
    deskripsi: string;
    alat: string;
    fasilitatorText: string;
  }> = [
    {
      judul: 'Refleksi',
      waktu: '07.30 – 08.00 WIB',
      deskripsi:
        'Dalam refleksi ini diisi dengan peserta melakukan review materi yang sudah diterima pada hari sebelumnya.',
      alat: 'Mikrofon, Speaker',
      fasilitatorText:
        'Fasilitator membuka pelatihan dengan doa dan dilanjutkan review materi oleh peserta sebagai kontrol kolektif.',
    },
    {
      judul: 'Materi: AB Manajemen',
      waktu: '08.00 – 09.52 WIB',
      deskripsi:
        'Materi ini membahas tentang teknik membebaskan jalan napas (airway) dan bantuan napas (breathing).',
      alat: 'Set instrument Airway Breathing, manekin AB',
      fasilitatorText:
        'Fasilitator menyampaikan materi cara membebaskan jalan napas dan bantuan napas serta memandu praktik pada manekin.',
    },
    {
      judul: 'Materi: Triage',
      waktu: '09.52 – 11.45 WIB',
      deskripsi:
        'Materi ini membahas tentang pemilahan prioritas pasien dalam penanganan gawat darurat.',
      alat: 'Papan tulis, Spidol, Kartu kasus triage',
      fasilitatorText:
        'Fasilitator menyampaikan materi cara memilah pasien berdasarkan tingkat keparahan untuk mendapatkan penanganan gawat darurat.',
    },
    {
      judul: 'Materi: Team Initial Assessment',
      waktu: '12.45 – 14.35 WIB',
      deskripsi:
        'Materi ini membahas tentang penilaian awal secara cepat dan tepat dalam menentukan prioritas penanganan secara tim.',
      alat: 'Set Instrumen Initial Assessment, manekin, Probandus',
      fasilitatorText:
        'Fasilitator menyampaikan materi penilaian awal pada kondisi gawat darurat dan memimpin praktik tim secara langsung.',
    },
    {
      judul: 'Materi: RJP Dewasa',
      waktu: '14.35 – 16.27 WIB',
      deskripsi:
        'Materi ini membahas tentang pertolongan pertama pada henti jantung atau henti napas pada pasien dewasa.',
      alat: 'Manekin Dewasa, Bag Valve Mask (BVM), AED, Matras',
      fasilitatorText:
        'Fasilitator menyampaikan materi tindakan pertolongan pertama pada henti jantung serta memandu praktik RJP Dewasa dan penggunaan AED.',
    },
    {
      judul: 'Materi: Transportasi dan Evakuasi',
      waktu: '16.45 – 18.37 WIB',
      deskripsi:
        'Materi ini membahas tentang cara memindahkan dan mengevakuasi korban dari lokasi berbahaya ke fasilitas medis secara aman dan benar.',
      alat: 'Long spine board, Scoop Stretcher, Basket Stretcher, Neck Collar, Probandus',
      fasilitatorText:
        'Fasilitator menyampaikan materi proses pemindahan pasien/korban dan mempraktikkannya langsung bersama peserta.',
    },
  ];

  return {
    id: genId('day'),
    judulHari: `5) Pembelajaran hari ke-5 (${tanggalLabel})`,
    deskripsiHari:
      'Pada hari ke-5 peserta hadir di tempat pelatihan pukul 07.30 WIB, kegiatan diawali dengan doa bersama dan refleksi pagi hingga pukul 08.00 WIB. Selanjutnya peserta berkumpul sesuai kelompok masing-masing (perbandingan 1:5 per kelompok) untuk mengikuti praktik keterampilan sesi kedua secara bergantian pada setiap skill station: AB Management, Triage, Team Initial Assessment, RJP Dewasa, serta Transportasi dan Evakuasi.',
    fotoSuasana: [],
    fotoSuasanaCaption: '',
    tables: [
      {
        id: genId('tbl'),
        bannerTitle: `PEMBELAJARAN LURING ANGKATAN ${angkatanNum}`,
        sessions: skills.map((sk) => ({
          id: genId('ses'),
          judulMateri: sk.judul,
          waktu: sk.waktu,
          fasilitator: '',
          deskripsi: sk.deskripsi,
          ketepatanWaktu: 'Tepat',
          sistematika: 'Terarah',
          metode:
            sk.judul === 'Refleksi'
              ? 'Ceramah, energizer, diskusi'
              : 'Ceramah, Demonstrasi & Review, diskusi tanya jawab',
          alatBantu: sk.alat,
          kegiatanFasilitator: sk.fasilitatorText,
          kegiatanPeserta:
            sk.judul === 'Refleksi'
              ? 'Peserta ikut berperan aktif dalam refleksi dan melaksanakan komitmen bersama.'
              : 'Peserta memperhatikan penyampaian materi dan praktik yang dilakukan fasilitator serta berperan aktif dalam diskusi dan tanya jawab.',
          photos: twoDemoPhotos(sk.judul.replace(/^Materi:\s*/i, ''), withDemoPhotos, '#0f766e'),
        })),
      },
    ],
  };
}

export function createBtclsFullAngkatanPreset(
  angkatanNum = 1,
  withDemoPhotos = false
): TrainingBatch {
  const day1: TrainingDayLog = {
    id: genId('day'),
    judulHari: '1) Pembelajaran hari ke-1 (16 Juli 2026)',
    deskripsiHari:
      'Pada hari ke-1 registrasi dimulai pukul 07.30 s.d 08.00 WIB, dilanjutkan mengerjakan pre-test secara mandiri melalui akun LMS Plataran Sehat masing-masing peserta pukul 08.00 s.d 08.30 WIB, dan Pembukaan kegiatan pelatihan. Selanjutnya pukul 09.15 s.d 16.30 WIB peserta mengikuti pembelajaran daring dengan materi Building Learning Commitment (BLC), Sistem Penanggulangan Gawat Darurat Terpadu (SPGDT), Etik dan Aspek Legal Keperawatan Gawat Darurat, serta Bantuan Hidup Dasar (BHD).',
    fotoSuasana: [],
    fotoSuasanaCaption: '',
    tables: [
      {
        id: genId('tbl'),
        bannerTitle: `PEMBELAJARAN DARING ANGKATAN ${angkatanNum}`,
        sessions: [
          {
            id: genId('ses'),
            judulMateri: 'Materi 1: Building Learning Commitment (BLC)',
            waktu: '09.15 – 10.45 WIB',
            fasilitator: '',
            deskripsi:
              'BLC disampaikan oleh pengendali diklat dengan membangun komitmen pembelajaran yang berisi perkenalan, game, pemilihan pengurus kelas, serta menyusun komitmen dan harapan pelatihan.',
            ketepatanWaktu: 'Tepat',
            sistematika: 'Terarah',
            metode: 'Ceramah, game, energizer, diskusi',
            alatBantu: 'Laptop, headset, jaringan internet',
            kegiatanFasilitator:
              'Fasilitator memperkenalkan diri, menyampaikan pengantar materi BLC, memandu pemilihan ketua kelas dan sekretaris untuk menyusun komitmen serta kontrol kolektif.',
            kegiatanPeserta:
              'Peserta ikut berperan secara aktif dalam pemilihan pengurus kelas dan game energizer.',
            photos: twoDemoPhotos('Materi 1: BLC', withDemoPhotos),
          },
          {
            id: genId('ses'),
            judulMateri: 'Materi 2: Sistem Penanggulangan Gawat Darurat Terpadu (SPGDT)',
            waktu: '10.45 – 12.15 WIB',
            fasilitator: '',
            deskripsi:
              'Materi ini membahas tentang sistem penanganan gawat darurat terpadu termasuk sistem rujukan pasien gawat darurat.',
            ketepatanWaktu: 'Tepat',
            sistematika: 'Terarah',
            metode: 'Ceramah, Tanya jawab',
            alatBantu: 'Laptop, headset, jaringan internet',
            kegiatanFasilitator:
              'Fasilitator memperkenalkan diri dilanjutkan menyampaikan materi tentang pengertian SPGDT, jenis-jenis SPGDT, aspek legal sistem SPGDT, dan tanya jawab.',
            kegiatanPeserta:
              'Peserta memperhatikan penyampaian materi dan berperan aktif melalui pertanyaan dan jawaban saat diskusi.',
            photos: twoDemoPhotos('Materi 2: SPGDT', withDemoPhotos),
          },
          {
            id: genId('ses'),
            judulMateri: 'Materi 3: Etik dan Aspek Legal Keperawatan Gawat Darurat',
            waktu: '13.30 – 15.00 WIB',
            fasilitator: '',
            deskripsi:
              'Materi ini membahas tentang aspek legal praktik keperawatan gawat darurat berdasarkan kode etik profesi.',
            ketepatanWaktu: 'Tepat',
            sistematika: 'Terarah',
            metode: 'Ceramah, diskusi Tanya jawab',
            alatBantu: 'Laptop, headset, jaringan internet',
            kegiatanFasilitator:
              'Fasilitator menyampaikan materi tentang aspek legal praktik keperawatan gawat darurat, diakhiri dengan diskusi tanya jawab.',
            kegiatanPeserta:
              'Peserta memperhatikan penyampaian materi dari fasilitator dan berperan aktif dalam diskusi.',
            photos: twoDemoPhotos('Materi 3: Etik & Legal', withDemoPhotos),
          },
          {
            id: genId('ses'),
            judulMateri: 'Materi 4: Bantuan Hidup Dasar (BHD)',
            waktu: '15.00 – 16.30 WIB',
            fasilitator: '',
            deskripsi:
              'Materi ini membahas tentang pentingnya BHD, prinsip-prinsip BHD, cara melakukan CPR yang berkualitas, komplikasi CPR, dan indikasi dihentikannya CPR.',
            ketepatanWaktu: 'Tepat',
            sistematika: 'Terarah',
            metode: 'Ceramah, diskusi Tanya jawab',
            alatBantu: 'Laptop, headset, jaringan internet',
            kegiatanFasilitator:
              'Fasilitator menyampaikan materi tentang kasus cardiac arrest, prinsip CPR berkualitas, komplikasi, dan diskusi tanya jawab.',
            kegiatanPeserta:
              'Peserta memperhatikan penyampaian materi dan aktif mengajukan pertanyaan selama sesi berlangsung.',
            photos: twoDemoPhotos('Materi 4: BHD Daring', withDemoPhotos),
          },
        ],
      },
    ],
  };

  const day2: TrainingDayLog = {
    id: genId('day'),
    judulHari: '2) Pembelajaran hari ke-2 (17 Juli 2026)',
    deskripsiHari:
      'Pada hari pembelajaran ke-2 secara daring pukul 07.30 s.d 08.00 WIB peserta melakukan kegiatan refleksi sebelum memulai pembelajaran. Selanjutnya pukul 08.00 s.d 16.30 WIB peserta mengikuti materi Triage Pasien, Penilaian Awal (Initial Assessment), Penatalaksanaan Pasien dengan Gangguan Jalan Napas dan Pernapasan, Trauma Kepala dan Spinal, Trauma Thorak dan Abdomen, serta Gangguan Sirkulasi.',
    fotoSuasana: [],
    fotoSuasanaCaption: '',
    tables: [
      {
        id: genId('tbl'),
        bannerTitle: `PEMBELAJARAN DARING ANGKATAN ${angkatanNum}`,
        sessions: [
          {
            id: genId('ses'),
            judulMateri: 'Materi 1: Triage Pasien',
            waktu: '08.00 – 08.45 WIB',
            fasilitator: '',
            deskripsi:
              'Materi ini membahas tentang triage bencana di luar rumah sakit (disaster) dan triage di dalam rumah sakit.',
            ketepatanWaktu: 'Tepat',
            sistematika: 'Terarah',
            metode: 'Ceramah, diskusi tanya jawab',
            alatBantu: 'Laptop, headset, jaringan internet',
            kegiatanFasilitator:
              'Fasilitator menyapa peserta, dilanjutkan menyampaikan materi triage di luar RS dan di dalam RS.',
            kegiatanPeserta:
              'Peserta memperhatikan penyampaian materi dan berperan aktif menjawab pertanyaan diskusi.',
            photos: twoDemoPhotos('Triage Pasien Daring', withDemoPhotos),
          },
          {
            id: genId('ses'),
            judulMateri: 'Materi 2: Penilaian Awal (Initial Assessment)',
            waktu: '08.45 – 10.30 WIB',
            fasilitator: '',
            deskripsi:
              'Materi ini membahas tentang konsep penilaian awal korban trauma secara menyeluruh beserta prioritas penatalaksanaannya.',
            ketepatanWaktu: 'Tepat',
            sistematika: 'Terarah',
            metode: 'Ceramah, diskusi tanya jawab',
            alatBantu: 'Laptop, headset, jaringan internet',
            kegiatanFasilitator:
              'Fasilitator menyampaikan materi penilaian awal korban dan penatalaksanaannya diakhiri tanya jawab.',
            kegiatanPeserta:
              'Peserta aktif berdiskusi dan mengajukan pertanyaan terkait studi kasus penilaian awal.',
            photos: twoDemoPhotos('Initial Assessment Daring', withDemoPhotos),
          },
          {
            id: genId('ses'),
            judulMateri: 'Materi 3: Gangguan Jalan Napas, Trauma & Sirkulasi',
            waktu: '10.30 – 16.30 WIB',
            fasilitator: '',
            deskripsi:
              'Materi membahas manajemen airway & breathing, trauma kepala dan spinal, trauma thorak dan abdomen, serta gangguan sirkulasi.',
            ketepatanWaktu: 'Tepat',
            sistematika: 'Terarah',
            metode: 'Ceramah, diskusi tanya jawab',
            alatBantu: 'Laptop, headset, jaringan internet',
            kegiatanFasilitator:
              'Fasilitator menyampaikan materi klasifikasi, tanda gejala, serta penatalaksanaan trauma dan syok.',
            kegiatanPeserta:
              'Peserta aktif menyimak dan berdiskusi sepanjang sesi pembelajaran daring.',
            photos: twoDemoPhotos('Airway, Trauma & Sirkulasi', withDemoPhotos),
          },
        ],
      },
    ],
  };

  const day3: TrainingDayLog = {
    id: genId('day'),
    judulHari: '3) Pembelajaran hari ke-3 (18 Juli 2026)',
    deskripsiHari:
      'Pada hari pembelajaran ke-3 secara daring pukul 07.30 s.d 08.00 WIB peserta melakukan kegiatan refleksi materi hari sebelumnya. Selanjutnya pukul 08.00 s.d 16.45 WIB peserta mengikuti pembelajaran materi Trauma Luka Bakar, Trauma Musculoskeletal, Kegawatdaruratan Kardiovaskuler (EKG, ACS, Defibrilasi), Transportasi dan Evakuasi, serta Anti Korupsi.',
    fotoSuasana: [],
    fotoSuasanaCaption: '',
    tables: [
      {
        id: genId('tbl'),
        bannerTitle: `PEMBELAJARAN DARING ANGKATAN ${angkatanNum}`,
        sessions: [
          {
            id: genId('ses'),
            judulMateri: 'Materi: Luka Bakar & Trauma Musculoskeletal',
            waktu: '08.00 – 09.30 WIB',
            fasilitator: '',
            deskripsi:
              'Membahas klasifikasi luka bakar, resusitasi cairan, serta penanganan trauma otot dan tulang (musculoskeletal).',
            ketepatanWaktu: 'Tepat',
            sistematika: 'Terarah',
            metode: 'Ceramah, diskusi tanya jawab',
            alatBantu: 'Laptop, headset, jaringan internet',
            kegiatanFasilitator:
              'Fasilitator memaparkan studi kasus resusitasi cairan luka bakar dan stabilisasi trauma musculoskeletal.',
            kegiatanPeserta: 'Peserta memperhatikan materi dan aktif dalam sesi tanya jawab.',
            photos: twoDemoPhotos('Luka Bakar & Musculoskeletal', withDemoPhotos),
          },
          {
            id: genId('ses'),
            judulMateri: 'Materi: Kardiovaskuler (EKG, ACS, Defibrilasi)',
            waktu: '09.45 – 12.00 WIB',
            fasilitator: '',
            deskripsi:
              'Membahas interpretasi gambaran EKG normal dan aritmia, sindrom koroner akut (ACS), serta prinsip dan indikasi defibrilasi.',
            ketepatanWaktu: 'Tepat',
            sistematika: 'Terarah',
            metode: 'Ceramah, diskusi tanya jawab',
            alatBantu: 'Laptop, headset, jaringan internet',
            kegiatanFasilitator:
              'Fasilitator menjelaskan gambaran EKG, cara menghitung heart rate, gejala serangan jantung, dan indikasi defibrilasi.',
            kegiatanPeserta: 'Peserta aktif berlatih membaca kurva EKG dan berdiskusi.',
            photos: twoDemoPhotos('Kardiovaskuler & EKG Daring', withDemoPhotos),
          },
          {
            id: genId('ses'),
            judulMateri: 'Materi: Transportasi/Evakuasi & Anti Korupsi',
            waktu: '13.30 – 15.45 WIB',
            fasilitator: '',
            deskripsi:
              'Membahas persiapan, proses, dan teknik evakuasi/rujukan pasien gawat darurat serta integritas pelayanan bebas gratifikasi.',
            ketepatanWaktu: 'Tepat',
            sistematika: 'Terarah',
            metode: 'Ceramah, diskusi tanya jawab',
            alatBantu: 'Laptop, headset, jaringan internet',
            kegiatanFasilitator:
              'Fasilitator menjelaskan prosedur rujukan aman dan prinsip pencegahan korupsi serta gratifikasi.',
            kegiatanPeserta: 'Peserta mengikuti sesi dengan aktif dan tertib.',
            photos: twoDemoPhotos('Evakuasi & Anti Korupsi', withDemoPhotos),
          },
        ],
      },
    ],
  };

  const day4 = createBtclsSkillDay4(angkatanNum, '19 Juli 2026', withDemoPhotos);
  const day5 = createBtclsSkillDay5(angkatanNum, '20 Juli 2026', withDemoPhotos);

  const day6: TrainingDayLog = {
    id: genId('day'),
    judulHari: '6) Pembelajaran hari ke-6 (21 Juli 2026)',
    deskripsiHari:
      'Pada hari ke-6 atau hari terakhir pelatihan peserta hadir pukul 07.30 WIB, kegiatan diawali dengan doa bersama dan dilanjutkan Ujian Praktikum (Team Initial Assessment dan RJP Dewasa), serta Post Test pada pukul 14.00 s.d 15.00 WIB melalui akun LMS Plataran Sehat masing-masing peserta, kemudian ditutup dengan acara Penutupan Pelatihan.',
    fotoSuasana: [],
    fotoSuasanaCaption: '',
    tables: [
      {
        id: genId('tbl'),
        bannerTitle: `POST TEST ANGKATAN ${angkatanNum}`,
        sessions: [
          {
            id: genId('ses'),
            judulMateri: 'Post Test: 14.00 – 15.00 WIB',
            waktu: '14.00 – 15.00 WIB',
            fasilitator: '',
            deskripsi:
              'Post test dilaksanakan secara langsung melalui akun LMS Plataran Sehat masing-masing peserta dan dilakukan secara serentak.',
            ketepatanWaktu: 'Tepat',
            sistematika: 'Terarah',
            metode: 'Ujian Online',
            alatBantu: 'Smartphone, Laptop, Tablet',
            kegiatanFasilitator: 'Fasilitator membimbing dan mengawasi jalannya ujian.',
            kegiatanPeserta: 'Peserta mengerjakan ujian menggunakan perangkat masing-masing dengan tertib.',
            photos: twoDemoPhotos('Post Test LMS Plataran Sehat', withDemoPhotos),
          },
        ],
      },
      {
        id: genId('tbl'),
        bannerTitle: `UJIAN KETERAMPILAN ANGKATAN ${angkatanNum}`,
        sessions: [
          {
            id: genId('ses'),
            judulMateri: 'Ujian 1: Team Initial Assessment',
            waktu: '08.00 – 10.15 WIB',
            fasilitator: '',
            deskripsi:
              'Penilaian langsung kemampuan teknis peserta secara tim untuk memastikan kompetensi sesuai standar.',
            ketepatanWaktu: 'Tepat',
            sistematika: 'Terarah',
            metode: 'Simulasi Berbasis Skenario',
            alatBantu: 'Set Instrumen Initial Assessment, manekin, Probandus',
            kegiatanFasilitator:
              'Fasilitator memberikan skenario kasus, memperhatikan serta menilai proses pelaksanaan ujian praktik.',
            kegiatanPeserta:
              'Peserta kelompok 1 s.d 5 melaksanakan ujian praktik secara langsung di bawah pengawasan fasilitator.',
            photos: twoDemoPhotos('Ujian Team Initial Assessment', withDemoPhotos, '#0f766e'),
          },
          {
            id: genId('ses'),
            judulMateri: 'Ujian 2: RJP Dewasa',
            waktu: '10.30 – 12.00 WIB',
            fasilitator: '',
            deskripsi:
              'Penilaian langsung kemampuan teknis peserta dalam melakukan RJP Dewasa sesuai standar kompetensi.',
            ketepatanWaktu: 'Tepat',
            sistematika: 'Terarah',
            metode: 'Simulasi Berbasis Skenario',
            alatBantu: 'Manekin Dewasa, Bag Valve Mask (BVM), AED, Matras',
            kegiatanFasilitator:
              'Fasilitator memberikan skenario kasus, memperhatikan serta menilai proses pelaksanaan ujian praktik.',
            kegiatanPeserta:
              'Peserta melaksanakan ujian praktik secara langsung dan diawasi oleh fasilitator.',
            photos: twoDemoPhotos('Ujian RJP Dewasa', withDemoPhotos, '#0f766e'),
          },
        ],
      },
    ],
  };

  return {
    id: genId('bat'),
    namaAngkatan: `a. Gelombang I Angkatan ${angkatanNum}`,
    days: [day1, day2, day3, day4, day5, day6],
    tampilkanPenutupanFoto: true,
    judulPenutupanFoto: '7) Evaluasi dan Penutupan Pelaksanaan Pembelajaran',
    penutupanPhotos: withDemoPhotos
      ? [
          createDemoPhoto(
            `Foto Bersama Penutupan Angkatan ${angkatanNum}`,
            'Evaluasi & Penutupan Pelaksanaan Pembelajaran',
            '#0369a1'
          ),
        ]
      : [],
  };
}

export function createDefaultDividers(): AppendixDividerItem[] {
  return [
    {
      id: genId('div'),
      judulDaftar: 'Rapat Persiapan Pelatihan',
      judulHalaman: 'LAMPIRAN\nRAPAT PERSIAPAN PELATIHAN',
      subJudulHalaman: '',
      enabled: true,
      photos: [],
      photoCaption: '(Rapat Persiapan)',
    },
    {
      id: genId('div'),
      judulDaftar: 'SK Penyelenggara, Fasilitator, dan Pengendali Mutu Pelatihan',
      judulHalaman:
        'LAMPIRAN\nSK PANITIA PENYELENGGARA, FASILITATOR,\nPENGENDALI MUTU PELATIHAN / MOT\nPELATIHAN BASIC TRAUMA CARDIAC LIFE SUPPORT',
      subJudulHalaman: '',
      enabled: true,
      photos: [],
      photoCaption: '',
    },
    {
      id: genId('div'),
      judulDaftar: 'SK Registrasi Kemenkes RI',
      judulHalaman: 'LAMPIRAN SK REGISTRASI\nDITMUTU NAKES KEMENKES RI',
      subJudulHalaman: '',
      enabled: true,
      photos: [],
      photoCaption: '',
    },
    {
      id: genId('div'),
      judulDaftar: 'Jadwal Pelatihan',
      judulHalaman: 'LAMPIRAN\nJADWAL PELATIHAN',
      subJudulHalaman: '',
      enabled: true,
      photos: [],
      photoCaption: '',
    },
    {
      id: genId('div'),
      judulDaftar: 'Absensi Peserta',
      judulHalaman: 'ABSENSI PESERTA PELATIHAN',
      subJudulHalaman: '',
      enabled: true,
      photos: [],
      photoCaption: '',
    },
    {
      id: genId('div'),
      judulDaftar: 'Evaluasi Trainer/Fasilitator, Evaluasi Materi, dan Evaluasi Penyelenggara',
      judulHalaman:
        'LAMPIRAN\nEVALUASI TRAINER/FASILITATOR, EVALUASI MATERI,\nDAN EVALUASI PENYELENGGARA',
      subJudulHalaman: '',
      enabled: true,
      photos: [],
      photoCaption: '',
    },
  ];
}

export function createDefaultBeritaAcara(): BeritaAcaraData {
  return {
    kopInstansi: 'PUSDIKLATKES DARUSSALAM SEPAKAT MANDIRI',
    kopAlamat:
      'Dusun A Blok. 00 No. 00 Desa Batuphat Timur, Muara Satu Kota Lhokseumawe, Aceh 24353',
    kopKontak: 'darussalammandiri01@gmail.com ; Telp/HP : 085373330907',
    judulBaris1: 'BERITA ACARA SERAH TERIMA',
    judulBaris2: 'LAPORAN PELATIHAN BTCLS',
    judulBaris3: '(BASIC TRAUMA CARDIAC LIFE SUPPORT)',
    judulBaris4: 'PUSDIKLATKES DARUSSALAM SEPAKAT MANDIRI',
    judulBaris5: '16–21 JULI 2026',
    paragrafPembuka:
      'Pada hari ini, Rabu tanggal 22 Juli 2026 telah diserahkan dokumen Laporan Pelatihan Basic Trauma Cardiac Life Support (BTCLS) oleh:',
    namaPenyerah: 'Ners. Azhari, S.Kep',
    jabatanPenyerah: 'Course Director',
    tempatPelatihan: 'Aula Pusdiklatkes Darussalam Sepakat Mandiri, Lhokseumawe',
    tanggalPelatihan: '16 s.d 21 Juli 2026',
    paragrafPenerima:
      'Kepada Pimpinan / Koordinator Pelatihan Pusdiklatkes Darussalam Sepakat Mandiri.',
    paragrafPenutup:
      'Demikian berita serah terima ini dibuat dan dapat dipertanggungjawabkan sebagaimana mestinya. Terima kasih.',
    kotaTanggal: 'Lhokseumawe, 21 Juli 2026',
    instansiPenutup: 'PUSDIKLATKES DARUSSALAM SEPAKAT MANDIRI',
    dibuatOlehLabel: 'Dibuat Oleh,',
    dibuatOlehNama: 'Ners. Azhari, S.Kep',
    dibuatOlehJabatan: 'Course Director',
    disetujuiOlehLabel: 'Disetujui Oleh,',
    disetujuiOlehNama: 'Ns. Zuheri, S.Kep., M.Kes',
    disetujuiOlehJabatan: 'Pengendali Mutu Pelatihan',
    diterimaOlehLabel: 'Diterima Oleh,',
    diterimaOlehNama: 'Muhammad Syukran',
    diterimaOlehJabatan: 'Direktur Pusdiklatkes DSM',
  };
}

export function createDefaultParticipantScores(): ParticipantScoreRow[] {
  const sampleNames = [
    ['MAWARDI', '100', '20,00', '85,00', '80,00', '86,60', 'Lulus'],
    ['MUHAMMAD', '100', '36,00', '85,00', '84,00', '87,20', 'Lulus'],
    ['MUHAMMAD DANIL', '100', '68,00', '85,00', '84,00', '86,60', 'Lulus'],
    ['MUJIBBUR RAHMAN', '100', '48,00', '100,00', '80,00', '90,90', 'Lulus'],
    ['MULTAZA', '100', '52,00', '85,00', '80,00', '85,50', 'Lulus'],
    ['MULYADI', '100', '56,00', '95,00', '80,00', '88,10', 'Lulus'],
    ['MUNIRA', '100', '28,00', '90,00', '80,00', '87,10', 'Lulus'],
    ['MUSFIRAH', '100', '56,00', '90,00', '84,00', '87,90', 'Lulus'],
    ['NADILA ULFA', '100', '44,00', '90,00', '80,00', '87,20', 'Lulus'],
    ['NANA WARHAMNA', '100', '84,00', '92,00', '92,00', '91,70', 'Lulus'],
    ['NAZIA', '100', '72,00', '85,00', '80,00', '84,90', 'Lulus'],
    ['NISA RIFKA AFIFAH', '100', '88,00', '95,00', '92,00', '93,60', 'Lulus'],
  ];

  return sampleNames.map(([nama, kemajuan, nilaiPreTest, penilaianPraktik, nilaiFinalQuiz, nilaiAkhir, statusKelulusan]) => ({
    id: genId('ps'),
    nama,
    kemajuan,
    nilaiPreTest,
    penilaianPraktik,
    nilaiFinalQuiz,
    nilaiAkhir,
    statusKelulusan,
  }));
}

export function createDefaultTrainingReportData(withDemoPhotos = false): TrainingReportData {
  return {
    tampilkanCover: true,
    coverLabel: 'DOKUMEN LAPORAN',
    coverJudulPelatihan: 'PELATIHAN BASIC TRAUMA CARDIAC LIFE SUPPORT (BTCLS)',
    coverMitra: 'PUSDIKLATKES DARUSSALAM SEPAKAT MANDIRI',
    coverGelombang: 'GELOMBANG I (ANGKATAN 1)',
    coverTanggal: '16 S.D 21 JULI 2026',
    akreditasiLabel: '(LEMBAGA PELATIHAN KESEHATAN TERAKREDITASI)',
    emailInstansi: 'darussalammandiri01@gmail.com',
    telpInstansi: '085373330907',
    footerProgramCode: 'B T C L S',

    tampilkanKataPengantar: true,
    kataPengantarIsi:
      'Puji syukur kami panjatkan ke hadirat Allah SWT atas rahmat dan ridho-Nya sehingga penyusunan dokumen Laporan Pelatihan Basic Trauma Cardiac Life Support (BTCLS) dapat diselesaikan dengan baik.\n' +
      'Kondisi gawat darurat merupakan keadaan yang dapat mengancam keselamatan jiwa dan dapat terjadi kapan saja serta kepada siapa saja. Oleh karena itu, tenaga kesehatan, khususnya perawat, perlu memiliki pengetahuan, keterampilan, dan kompetensi dalam pelayanan kegawatdaruratan agar mampu memberikan pertolongan secara cepat dan tepat kepada pasien.\n' +
      'Sebagai garda terdepan dalam pelayanan kesehatan, perawat perlu senantiasa meningkatkan profesionalisme yang meliputi pengetahuan, keterampilan, dan sikap. Sesuai dengan konsep Pengembangan Keprofesian Berkelanjutan (PKB), peningkatan kompetensi dan profesionalisme dapat dilakukan melalui praktik profesional, kegiatan ilmiah, peningkatan pengetahuan, serta pengabdian kepada masyarakat.\n' +
      'Pelatihan BTCLS merupakan salah satu bentuk kegiatan Pengembangan Keprofesian Berkelanjutan (PKB) yang dapat memberikan manfaat bagi perawat, rumah sakit, maupun pasien. Pelatihan ini diharapkan dapat mendukung peningkatan kompetensi perawat sekaligus memperkuat penerapan keselamatan pasien dalam pelayanan kesehatan.\n' +
      'Kami menyadari bahwa penyusunan laporan ini masih memiliki kekurangan dan belum sepenuhnya sempurna. Oleh karena itu, kritik dan saran yang membangun sangat kami harapkan sebagai bahan evaluasi dan perbaikan untuk penyelenggaraan kegiatan serupa pada masa mendatang. Semoga dokumen ini dapat memberikan manfaat bagi seluruh pihak yang terlibat dalam pelaksanaan Pelatihan BTCLS.',
    kataPengantarKotaTanggal: 'Lhokseumawe, 24 Juli 2026',
    kataPengantarInstansi: 'PUSDIKLATKES DARUSSALAM SEPAKAT MANDIRI',
    kataPengantarNama: 'Ns. Zuheri, S.Kep., M.Kes',
    kataPengantarJabatan: 'Pengendali Mutu / Koordinator Pelatihan',
    kataPengantarTtdDataUrl: '',
    tampilkanDaftarIsi: true,

    bab1LatarBelakang:
      'Kecelakaan dan bencana dapat terjadi kapan saja dan di mana saja, seperti kecelakaan lalu lintas, rumah tangga, maupun kerja. Perawat sebagai tenaga kesehatan di lini terdepan pelayanan gawat darurat dituntut mampu memberikan penanganan secara cepat dan tepat. Penanganan dilakukan melalui asuhan keperawatan yang mencakup aspek bio-psiko-sosio-kultural dan spiritual. Oleh karena itu, perawat perlu memiliki kompetensi dalam menangani kegawatdaruratan akibat trauma dan gangguan kardiovaskuler. Peningkatan kompetensi tersebut dapat dilakukan melalui pelatihan kegawatdaruratan.\n' +
      'Basic Trauma Cardiac Life Support (BTCLS) merupakan pelatihan dasar bagi perawat dalam menangani kegawatdaruratan akibat trauma dan gangguan kardiovaskuler. Pelatihan ini bertujuan meningkatkan kemampuan dalam memberikan bantuan hidup dasar kepada penderita. Penanganan yang tepat diharapkan dapat menyelamatkan jiwa, meminimalkan kerusakan organ, serta mengurangi risiko kematian dan kecacatan.\n' +
      'Pelaksanaan Pelatihan BTCLS perlu disesuaikan dengan kebutuhan dunia kerja agar kompetensi yang diberikan relevan dengan pelayanan kegawatdaruratan. Oleh karena itu, pelatihan menggunakan pendekatan andragogik dan berbasis kompetensi atau Competency Based Training (CBT). Pendekatan tersebut diarahkan untuk meningkatkan pengetahuan dan keterampilan peserta sesuai dengan kompetensi yang dibutuhkan.\n' +
      'Berdasarkan hal tersebut, Pusdiklatkes Darussalam Sepakat Mandiri sebagai lembaga pendidikan dan pelatihan kesehatan menyelenggarakan Pelatihan Basic Trauma Cardiac Life Support (BTCLS) untuk meningkatkan kemampuan tenaga kesehatan dalam memberikan bantuan hidup dasar pada penderita yang mengalami kegawatan akibat trauma dan gangguan kardiovaskuler.',
    bab1TujuanUmum:
      'Setelah mengikuti pelatihan, peserta mampu melakukan penatalaksanaan kegawatdaruratan akibat trauma dan gangguan kardiovaskuler.',
    bab1TujuanKhusus: [
      'Melakukan Bantuan Hidup Dasar (BHD).',
      'Melakukan Penilaian Awal (Initial Assessment).',
      'Melakukan penatalaksanaan pasien dengan gangguan pernafasan dan jalan nafas (airway and breathing).',
      'Melakukan penatalaksanaan pasien akibat trauma: kepala dan spinal, thorak dan abdomen, musculoskeletal dan luka bakar.',
      'Melakukan penatalaksanaan pasien dengan gangguan sirkulasi.',
      'Melakukan penatalaksanaan kegawatdaruratan kardiovaskuler.',
      'Melakukan penatalaksanaan proses rujukan.',
      'Melakukan triage pasien.',
    ],
    bab1TujuanPenulisan: [
      'Sebagai bahan pertanggungjawaban penyelenggara pelatihan kepada pimpinan.',
      'Memberikan informasi tentang penyelenggaraan pelatihan BTCLS dari mulai persiapan, pelaksanaan, hingga evaluasi dan penutup.',
      'Sebagai bahan kajian untuk penyelenggaraan pelatihan sejenis di masa mendatang.',
    ],

    bab2PersiapanTeknisIntro:
      'Persiapan teknis penyelenggaraan Pelatihan Basic Trauma Cardiac Life Support dilaksanakan secara terstruktur dengan tahapan sebagai berikut:',
    bab2PersiapanTeknisList: [
      'Melakukan pertemuan dan koordinasi dengan pihak-pihak terkait baik internal maupun eksternal.',
      'Rapat persiapan dilakukan untuk membicarakan simulasi persiapan pembukaan pelatihan, penanggung jawab pembukaan, KIT pelatihan dan persiapan peserta, persiapan fasilitator, serta persiapan konsumsi.',
      'Menelaah kurikulum dan struktur program pelatihan yang dibuat. Berikut Struktur Program Pelatihan BTCLS:',
    ],
    bab2JudulTabelProgram: 'Struktur Program Pelatihan BTCLS',
    bab2StrukturProgram: createDefaultCurriculum(),
    bab2PersiapanAdminIntro:
      'Penyelenggaraan Pelatihan Basic Trauma Cardiac Life Support (BTCLS) dilaksanakan berdasarkan Surat Keputusan Direktur Pusdiklatkes Darussalam Sepakat Mandiri. Persiapan secara administratif dilaksanakan dengan kegiatan sebagai berikut:',
    bab2PersiapanAdminList: [
      'Menyiapkan Kerangka Acuan dan Jadwal Pelatihan.',
      'Membuat susunan panitia penyelenggara yang ditetapkan dengan Surat Keputusan Direktur tentang Penyelenggaraan Pelatihan dan Pengendali Mutu Pelatihan.',
      'Permohonan Akreditasi Pelatihan kepada Ditmutu Nakes Kemenkes RI.',
      'Pengadaan alat tulis dan modul/bahan ajar.',
      'Membuat grup peserta untuk memudahkan koordinasi mulai dari persiapan hingga penutupan, mempersiapkan akun peserta pada Aplikasi LMS Plataran Sehat, serta menyiapkan bahan pembelajaran seperti jadwal dan modul.',
    ],
    bab2PersiapanSaranaList: [
      'Mempersiapkan ruangan belajar serta alat bantu pelatihan di dalam kelas untuk memantau peserta dan proses pembelajaran selama berlangsungnya kelas.',
      'Mempersiapkan alat praktikum dan seluruh perangkat skill station.',
    ],

    bab3Peserta:
      'Peserta merupakan tenaga kesehatan / perawat yang berasal dari berbagai fasilitas layanan kesehatan dan instansi terkait yang mengikuti pelatihan sesuai ketentuan penyelenggara.',
    bab3JumlahPeserta:
      'Jumlah peserta sebanyak 25 orang pada Angkatan 1 (atau sesuaikan dengan jumlah peserta dan angkatan masing-masing).',
    bab3FasilitatorIntro:
      'Fasilitator pada pelatihan BTCLS ini mengacu pada kurikulum yang disusun oleh Ditmutu Nakes Kemenkes RI:',
    bab3FasilitatorList: [
      'Fasilitator yang telah mengikuti TOT/TPPK/TPK.',
      'Fasilitator yang mempunyai Surat Tanda Registrasi (STR).',
      'Fasilitator yang telah berpengalaman di Rumah Sakit di ruang UGD/ICU/HCU minimal 2 tahun.',
      'Fasilitator menguasai materi yang dilatihkan baik dalam teori maupun praktik keterampilan.',
    ],
    bab3WaktuPenyelenggaraan:
      'Pelatihan diselenggarakan selama 6 hari efektif pembelajaran secara blended learning (3 hari online/daring dan 3 hari klasikal/luring).',
    bab3AlatBantu:
      'Selama pelatihan alat bantu yang dipergunakan pada saat klasikal meliputi modul pelatihan, LCD, sound system, laptop, printer, kertas flipchart, spidol, alat praktikum berupa manekin, set skill station, dan alat kesehatan lainnya.',
    bab3Biaya: 'Sumber biaya pelatihan bersumber dari biaya mandiri peserta / instansi pengirim.',

    tampilkanPraPelatihan: true,
    praPelatihanJudul: '1. Simulasi Apersepsi Pra Pelatihan dan Safety Briefing',
    praPelatihanIntro:
      'Simulasi Apersepsi Pra Pelatihan secara daring dilaksanakan pada malam sebelum hari pertama pelatihan mulai pukul 20.00 s.d 21.30 WIB.',
    praPelatihanSession: {
      id: genId('pra'),
      judulMateri: 'Apersepsi Pra Pelatihan',
      waktu: '20.00 – 21.30 WIB',
      fasilitator: '',
      deskripsi: 'Apersepsi Pra Pelatihan disampaikan oleh Penyelenggara Pelatihan.',
      ketepatanWaktu: 'Tepat',
      sistematika: 'Terarah',
      metode: 'Ceramah, energizer, diskusi',
      alatBantu: 'Laptop, headset, jaringan internet',
      kegiatanFasilitator:
        'Fasilitator menjelaskan tentang safety briefing sesi online, teknis pelatihan, peraturan pelatihan, serta mengarahkan peserta untuk memastikan akun Plataran Sehat siap digunakan.',
      kegiatanPeserta:
        'Peserta memperhatikan penyampaian tata laksana, peraturan, dan mekanisme pelatihan.',
      photos: twoDemoPhotos('Simulasi Apersepsi Pra Pelatihan', withDemoPhotos),
    },

    tampilkanPembukaan: true,
    pembukaanJudul: '2. Pembukaan Pelatihan BTCLS',
    pembukaanIntro:
      'Pembukaan Pelatihan BTCLS dilakukan secara daring pada hari pertama pukul 08.30 s.d 09.30 WIB.',
    pembukaanSession: {
      id: genId('open'),
      judulMateri: 'Pembukaan Pelatihan',
      waktu: '08.30 – 09.30 WIB',
      fasilitator: '',
      deskripsi: 'Acara pembukaan pelatihan dilaksanakan secara daring.',
      ketepatanWaktu: 'Tepat',
      sistematika: 'Terarah',
      metode: 'Seremonial, sambutan, pembukaan resmi',
      alatBantu: 'Laptop, headset, jaringan internet',
      kegiatanFasilitator:
        'Pembawa acara membacakan susunan acara, dilanjutkan pembacaan ayat suci Al-Quran, menyanyikan lagu Indonesia Raya, sambutan Direktur & Koordinator Wilayah, sambutan pembukaan resmi, doa, penutup, dan foto bersama.',
      kegiatanPeserta: 'Peserta mengikuti rangkaian acara pembukaan dengan tertib dan khidmat.',
      photos: twoDemoPhotos('Pembukaan Pelatihan BTCLS', withDemoPhotos, '#0f766e'),
    },

    pembelajaranJudul: '3. Pelaksanaan Proses Pembelajaran',
    batches: [createBtclsFullAngkatanPreset(1, withDemoPhotos)],

    bab4EvaluasiPeserta:
      'Peserta tampak antusias dan semangat dalam mengikuti pelatihan terutama saat praktikum skill station, hal ini dapat dilihat dari hasil penilaian yang dilakukan. Evaluasi peserta dilakukan melalui pre-test, post-test tulis, dan evaluasi keterampilan praktik menggunakan LMS Plataran Sehat. Seluruh peserta mengikuti ujian dengan hasil memuaskan, Nilai Terlampir.',
    bab4EvaluasiFasilitator:
      'Berdasarkan hasil evaluasi dari peserta dan pengendali mutu pelatihan terlihat semua fasilitator/trainer telah menyampaikan materi sesuai tanggung jawabnya. Fasilitator merupakan tim teaching yang menguasai seluruh materi. Evaluasi terhadap fasilitator dilakukan oleh peserta setiap selesai pemberian materi sesuai standar kurikulum Ditmutu Nakes Kemenkes RI, Evaluasi Terlampir.',
    bab4EvaluasiPenyelenggara:
      'Berdasarkan hasil evaluasi dari peserta terlihat bahwa penyelenggara pelatihan sudah melaksanakan tugas dan tanggung jawabnya dengan sangat baik serta menyediakan fasilitas pelatihan yang memadai. Secara umum penyelenggaraan pelatihan ini dinilai baik dan memuaskan oleh keseluruhan peserta, Evaluasi Terlampir.',

    bab5KesimpulanIntro: 'Penyelenggaraan pelatihan ini diselenggarakan berdasarkan:',
    bab5KesimpulanList: [
      'Surat Keputusan Direktur tentang Penyelenggaraan Pelatihan, Pengendali Mutu Pelatihan, dan Fasilitator/Trainer.',
      'Materi pelajaran teori dan praktik skill station secara umum memberikan manfaat nyata bagi peningkatan kompetensi peserta.',
      'Seluruh peserta dinyatakan lulus serta berhak mendapatkan sertifikat resmi dari Kemenkes RI.',
    ],
    bab5Saran:
      'Saran-saran beserta catatan masukan selama pelaksanaan pelatihan dijadikan bahan evaluasi dan perbaikan berkesinambungan untuk penyelenggaraan pelatihan di masa yang akan datang.',

    bab6Penutup:
      'Demikian laporan ini kami buat sebagai wujud pertanggungjawaban kami atas tugas yang diberikan pada pelatihan ini mulai dari persiapan, pelaksanaan hingga evaluasi dan penutup serta sebagai bahan kajian untuk penyelenggaraan pelatihan sejenis di masa yang akan datang. Mohon maaf atas segala kekurangan dan terima kasih atas semua dukungan. Semoga bermanfaat. Aamiin.',

    tampilkanLampiran: true,
    lampiranDividers: createDefaultDividers(),
    tampilkanTabelNilai: true,
    pesertaNilaiTitle: 'LAMPIRAN DATA PESERTA\nDAN HASIL PROSES PEMBELAJARAN PESERTA',
    pesertaNilaiList: createDefaultParticipantScores(),
    tampilkanBeritaAcara: true,
    beritaAcara: createDefaultBeritaAcara(),
    tampilkanHalamanTerimakasih: true,
    taglineInstansi: 'Integrated Training Solutions for Excellent',
  };
}

export function createQuickDayWithTenSkills(
  angkatanNum = 1,
  withDemoPhotos = false
): { day4: TrainingDayLog; day5: TrainingDayLog } {
  return {
    day4: createBtclsSkillDay4(angkatanNum, 'Hari Ke-4 (Luring Sesi I)', withDemoPhotos),
    day5: createBtclsSkillDay5(angkatanNum, 'Hari Ke-5 (Luring Sesi II)', withDemoPhotos),
  };
}

export function countTrainingReportPhotos(tr: TrainingReportData): number {
  let count = 0;
  if (tr.tampilkanPraPelatihan) count += tr.praPelatihanSession.photos.length;
  if (tr.tampilkanPembukaan) count += tr.pembukaanSession.photos.length;
  for (const batch of tr.batches) {
    if (batch.tampilkanPenutupanFoto) count += batch.penutupanPhotos.length;
    for (const day of batch.days) {
      count += day.fotoSuasana.length;
      for (const tbl of day.tables) {
        for (const ses of tbl.sessions) {
          count += ses.photos.length;
        }
      }
    }
  }
  for (const div of tr.lampiranDividers) {
    if (div.enabled) count += div.photos.length;
  }
  return count;
}

export function countTrainingReportSessions(tr: TrainingReportData): number {
  let count = 0;
  for (const batch of tr.batches) {
    for (const day of batch.days) {
      for (const tbl of day.tables) {
        count += tbl.sessions.length;
      }
    }
  }
  return count;
}

export function clampSessionPhotos(session: TrainingSessionItem): TrainingSessionItem {
  return {
    ...session,
    photos: Array.isArray(session.photos) ? session.photos.slice(0, MAX_PHOTOS_PER_SKILL) : [],
  };
}

export function isTrainingReportDocType(docType: DocumentKind): boolean {
  return docType === 'laporan-kegiatan' || docType === 'laporan-kkmn';
}

export function getActiveTrainingReport(report: ActivityReport): TrainingReportData {
  return report.docType === 'laporan-kkmn' ? report.kkmnReport : report.trainingReport;
}

export function normalizeTrainingReportData(
  raw: Partial<TrainingReportData> | undefined,
  defaultsOverride?: TrainingReportData
): TrainingReportData {
  const defaults = defaultsOverride ?? createDefaultTrainingReportData(false);
  if (!raw) return defaults;

  const normalizeTable = (tbl: Partial<TrainingSessionTable>): TrainingSessionTable => ({
    id: tbl.id || genId('tbl'),
    bannerTitle: tbl.bannerTitle ?? 'PEMBELAJARAN PELATIHAN',
    sessions: Array.isArray(tbl.sessions)
      ? tbl.sessions.map((s) =>
          clampSessionPhotos({ ...createEmptySessionItem(), ...s })
        )
      : [],
  });

  const normalizeDay = (d: Partial<TrainingDayLog>): TrainingDayLog => ({
    id: d.id || genId('day'),
    judulHari: d.judulHari ?? 'Pembelajaran Harian',
    deskripsiHari: d.deskripsiHari ?? '',
    fotoSuasana: Array.isArray(d.fotoSuasana)
      ? d.fotoSuasana.slice(0, MAX_PHOTOS_PER_SKILL)
      : [],
    fotoSuasanaCaption: d.fotoSuasanaCaption ?? '',
    tables: Array.isArray(d.tables) ? d.tables.map(normalizeTable) : [],
  });

  const normalizeBatch = (b: Partial<TrainingBatch>): TrainingBatch => ({
    id: b.id || genId('bat'),
    namaAngkatan: b.namaAngkatan ?? 'Angkatan 1',
    days: Array.isArray(b.days) ? b.days.map(normalizeDay) : [],
    tampilkanPenutupanFoto: b.tampilkanPenutupanFoto ?? false,
    judulPenutupanFoto:
      b.judulPenutupanFoto ?? '7) Evaluasi dan Penutupan Pelaksanaan Pembelajaran',
    penutupanPhotos: Array.isArray(b.penutupanPhotos)
      ? b.penutupanPhotos.slice(0, MAX_PHOTOS_PER_SKILL)
      : [],
  });

  return {
    ...defaults,
    ...raw,
    bab1TujuanKhusus: Array.isArray(raw.bab1TujuanKhusus)
      ? raw.bab1TujuanKhusus
      : defaults.bab1TujuanKhusus,
    bab1TujuanPenulisan: Array.isArray(raw.bab1TujuanPenulisan)
      ? raw.bab1TujuanPenulisan
      : defaults.bab1TujuanPenulisan,
    bab2PersiapanTeknisList: Array.isArray(raw.bab2PersiapanTeknisList)
      ? raw.bab2PersiapanTeknisList
      : defaults.bab2PersiapanTeknisList,
    bab2StrukturProgram: Array.isArray(raw.bab2StrukturProgram)
      ? raw.bab2StrukturProgram
      : defaults.bab2StrukturProgram,
    bab2PersiapanAdminList: Array.isArray(raw.bab2PersiapanAdminList)
      ? raw.bab2PersiapanAdminList
      : defaults.bab2PersiapanAdminList,
    bab2PersiapanSaranaList: Array.isArray(raw.bab2PersiapanSaranaList)
      ? raw.bab2PersiapanSaranaList
      : defaults.bab2PersiapanSaranaList,
    bab3FasilitatorList: Array.isArray(raw.bab3FasilitatorList)
      ? raw.bab3FasilitatorList
      : defaults.bab3FasilitatorList,
    praPelatihanSession: raw.praPelatihanSession
      ? clampSessionPhotos({ ...defaults.praPelatihanSession, ...raw.praPelatihanSession })
      : defaults.praPelatihanSession,
    pembukaanSession: raw.pembukaanSession
      ? clampSessionPhotos({ ...defaults.pembukaanSession, ...raw.pembukaanSession })
      : defaults.pembukaanSession,
    batches: Array.isArray(raw.batches)
      ? raw.batches.map(normalizeBatch)
      : defaults.batches,
    bab5KesimpulanList: Array.isArray(raw.bab5KesimpulanList)
      ? raw.bab5KesimpulanList
      : defaults.bab5KesimpulanList,
    lampiranDividers: Array.isArray(raw.lampiranDividers)
      ? raw.lampiranDividers.map((div) => ({
          ...div,
          photos: Array.isArray(div.photos) ? div.photos.slice(0, MAX_PHOTOS_PER_SKILL) : [],
          photoCaption: div.photoCaption ?? '',
        }))
      : defaults.lampiranDividers,
    pesertaNilaiList: Array.isArray(raw.pesertaNilaiList)
      ? raw.pesertaNilaiList
      : defaults.pesertaNilaiList,
    beritaAcara: raw.beritaAcara
      ? { ...defaults.beritaAcara, ...raw.beritaAcara }
      : defaults.beritaAcara,
  };
}

export { logoDsmCubeDataUrl };

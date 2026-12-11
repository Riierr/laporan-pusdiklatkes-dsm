import {
  AppendixDividerItem,
  BeritaAcaraData,
  CurriculumItem,
  TrainingBatch,
  TrainingDayLog,
  TrainingReportData,
} from '../types/report';
import {
  createDefaultParticipantScores,
  createDemoPhoto,
  twoDemoPhotos,
} from './reportPreset';

function genId(prefix = 'kkmn'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createDefaultKkmnCurriculum(): CurriculumItem[] {
  return [
    // A. Mata Pelatihan Dasar
    {
      id: genId('cur'),
      kategori: 'dasar',
      materi: 'Kebijakan Pelayanan Kesehatan Ibu dan Bayi Baru Lahir dalam Sistem Kesehatan',
      waktuT: '2',
      waktuP: '0',
      waktuPL: '0',
    },
    {
      id: genId('cur'),
      kategori: 'dasar',
      materi: 'Konsep Dasar Kegawatdaruratan Maternal dan Neonatal',
      waktuT: '2',
      waktuP: '0',
      waktuPL: '0',
    },
    // B. Mata Pelatihan Inti
    {
      id: genId('cur'),
      kategori: 'inti',
      materi: 'Pencegahan Infeksi dan Keselamatan Pasien di Ruang Bersalin dan NICU',
      waktuT: '1',
      waktuP: '2',
      waktuPL: '0',
    },
    {
      id: genId('cur'),
      kategori: 'inti',
      materi: 'Tatalaksana Kegawatdaruratan Kehamilan Muda (Abortus, KET, Mola Hidatidosa)',
      waktuT: '2',
      waktuP: '2',
      waktuPL: '0',
    },
    {
      id: genId('cur'),
      kategori: 'inti',
      materi: 'Tatalaksana Perdarahan Antepartum dan Pascapersalinan (HPP)',
      waktuT: '3',
      waktuP: '6',
      waktuPL: '0',
    },
    {
      id: genId('cur'),
      kategori: 'inti',
      materi: 'Tatalaksana Preeklamsia Berat, Eklamsia, dan Hipertensi dalam Kehamilan',
      waktuT: '2',
      waktuP: '4',
      waktuPL: '0',
    },
    {
      id: genId('cur'),
      kategori: 'inti',
      materi: 'Tatalaksana Persalinan Macet, Distosia Bahu, dan Ekstraksi Vakum',
      waktuT: '2',
      waktuP: '4',
      waktuPL: '0',
    },
    {
      id: genId('cur'),
      kategori: 'inti',
      materi: 'Resusitasi Neonatus, Asfiksia, BBLR, Hipotermia, dan Sepsis Neonatorum',
      waktuT: '3',
      waktuP: '6',
      waktuPL: '0',
    },
    {
      id: genId('cur'),
      kategori: 'inti',
      materi: 'Stabilisasi dan Rujukan Kegawatdaruratan Maternal dan Neonatal',
      waktuT: '2',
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
    {
      id: genId('cur'),
      kategori: 'penunjang',
      materi: 'Rencana Tindak Lanjut (RTL)',
      waktuT: '1',
      waktuP: '1',
      waktuPL: '0',
    },
  ];
}

export function createKkmnSkillDay4(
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
        'Peserta melakukan review materi kegawatdaruratan maternal dan neonatal yang telah dipelajari pada sesi sebelumnya.',
      alat: 'Laptop, Mikrofon, Speaker',
      fasilitatorText:
        'Fasilitator membuka kegiatan dengan doa bersama dan memandu refleksi materi bersama peserta.',
    },
    {
      judul: 'Materi: Penilaian Awal Kegawatdaruratan Maternal',
      waktu: '08.00 – 09.52 WIB',
      deskripsi:
        'Materi ini membahas deteksi dini tanda bahaya ibu hamil/bersalin, stabilisasi airway-breathing-circulation, serta prioritas triase maternal.',
      alat: 'Set Instrumen Penilaian Awal Maternal, Tensimeter, Oksimeter, Probandus',
      fasilitatorText:
        'Fasilitator menjelaskan teknik pengkajian cepat kegawatdaruratan obstetri serta memandu simulasi deteksi dini tanda bahaya ibu.',
    },
    {
      judul: 'Materi: Manajemen Perdarahan Pascapersalinan (HPP)',
      waktu: '09.52 – 11.45 WIB',
      deskripsi:
        'Materi ini membahas penatalaksanaan atonia uteri, Kompresi Bimanual Interna (KBI), Kompresi Bimanual Eksterna (KBE), pemasangan tampon balon kondom, dan pemberian uterotonika.',
      alat: 'Phantom Pelvis & Uterus Atonia, Kateter Folley, Kondom, Set Infus, Obat Uterotonika',
      fasilitatorText:
        'Fasilitator mendemonstrasikan langkah KBI, KBE, serta pemasangan tampon kondom kateter sesuai algoritme penanganan HPP.',
    },
    {
      judul: 'Materi: Tatalaksana Preeklamsia Berat & Eklamsia',
      waktu: '12.45 – 14.35 WIB',
      deskripsi:
        'Materi ini membahas pencegahan dan pengendalian kejang pada eklamsia, protokol loading dan maintenance MgSO4, kontrol tekanan darah, serta pengawasan toksisitas magnesium.',
      alat: 'Set Infus, Spuit 20 cc, Ampul MgSO4 & Kalsium Glukonas, Palu Refleks, Manekin Lengan',
      fasilitatorText:
        'Fasilitator memandu perhitungan dosis serta praktik penyiapan dan pemberian regimen MgSO4 secara aman.',
    },
    {
      judul: 'Materi: BHD & Resusitasi Ibu Hamil',
      waktu: '14.35 – 16.27 WIB',
      deskripsi:
        'Materi ini membahas modifikasi Bantuan Hidup Dasar pada ibu hamil (left uterine displacement) serta tatalaksana henti napas dan henti jantung maternal.',
      alat: 'Manekin Dewasa/Ibu Hamil, Bag Valve Mask (BVM), AED, Matras',
      fasilitatorText:
        'Fasilitator memandu praktik kompresi dada berkualitas dan pergeseran uterus ke kiri pada skenario henti jantung ibu hamil.',
    },
    {
      judul: 'Materi: Stabilisasi & Rujukan Maternal Aman',
      waktu: '16.45 – 18.37 WIB',
      deskripsi:
        'Materi ini membahas prinsip BAKSOKUDA, persiapan prarujukan, komunikasi rujukan terpadu (Sijariemas/SPGDT), dan pemantauan kondisi ibu selama transportasi.',
      alat: 'Brankar Ambulans, Tabung Oksigen Portabel, Form Rujukan, Set Oksitosin/MgSO4',
      fasilitatorText:
        'Fasilitator menjelaskan daftar tilik stabilisasi prarujukan serta memandu simulasi timbang terima kasus obstetri antar fasilitas.',
    },
  ];

  return {
    id: genId('day'),
    judulHari: `4) Pembelajaran hari ke-4 (${tanggalLabel})`,
    deskripsiHari:
      'Pada hari ke-4 merupakan hari pertama pelaksanaan pelatihan KKMN secara luring. Kegiatan dimulai pukul 07.30 WIB dengan registrasi, doa bersama, safety briefing sesi luring, dan refleksi pagi. Selanjutnya pukul 08.00 WIB peserta dibagi ke dalam kelompok praktik (rasio 1:5 dengan satu fasilitator per skill station) untuk mengikuti praktik Penilaian Awal Maternal, Manajemen Perdarahan Pascapersalinan (HPP), Tatalaksana PEB & Eklamsia, BHD Ibu Hamil, serta Stabilisasi & Rujukan Maternal.',
    fotoSuasana: withDemoPhotos
      ? [
          createDemoPhoto('Safety Briefing Luring KKMN (Foto 1)', 'Pengarahan peserta sebelum skill station', '#1b5e3f'),
          createDemoPhoto('Safety Briefing Luring KKMN (Foto 2)', 'Pembagian kelompok praktik maternal-neonatal', '#1b5e3f'),
        ]
      : [],
    fotoSuasanaCaption: 'Safety Briefing Sesi Luring KKMN',
    tables: [
      {
        id: genId('tbl'),
        bannerTitle: `PEMBELAJARAN LURING KKMN ANGKATAN ${angkatanNum}`,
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
              : 'Peserta memperhatikan demonstrasi fasilitator serta aktif berlatih secara bergantian di setiap skill station.',
          photos: twoDemoPhotos(sk.judul.replace(/^Materi:\s*/i, ''), withDemoPhotos, '#1b5e3f'),
        })),
      },
    ],
  };
}

export function createKkmnSkillDay5(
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
        'Peserta mereview kembali keterampilan penanganan perdarahan pascapersalinan, PEB/Eklamsia, dan stabilisasi rujukan.',
      alat: 'Mikrofon, Speaker',
      fasilitatorText:
        'Fasilitator membuka pembelajaran dengan doa bersama dan review pembelajaran hari ke-4.',
    },
    {
      judul: 'Materi: Penanganan Distosia Bahu & Persalinan Macet',
      waktu: '08.00 – 09.52 WIB',
      deskripsi:
        'Materi ini membahas penatalaksanaan distosia bahu dengan manuver McRoberts, penekanan suprapubik, manuver Rubin/Woods, serta evaluasi kemajuan persalinan (partograf).',
      alat: 'Phantom Ibu Bersalin & Boneka Janin, Partograf, Papan Tulis',
      fasilitatorText:
        'Fasilitator mendemonstrasikan langkah sistematis manuver ALARM/McRoberts dalam menangani distosia bahu.',
    },
    {
      judul: 'Materi: Resusitasi Neonatus (Langkah Awal & VTP)',
      waktu: '09.52 – 11.45 WIB',
      deskripsi:
        'Materi ini membahas langkah awal resusitasi bayi baru lahir, pengisapan lendir, Ventilasi Tekanan Positif (VTP) yang efektif, koreksi MR SOPA, dan kompresi dada neonatus.',
      alat: 'Phantom Bayi Baru Lahir, Infant Warmer, Balon Sungkup Neonatus, Pengisap Lendir DeLee, Stetoskop Bayi',
      fasilitatorText:
        'Fasilitator mendemonstrasikan algoritma resusitasi neonatus dalam 60 detik emas (Golden Minute) serta membimbing praktik VTP dan kompresi dada.',
    },
    {
      judul: 'Materi: Penanganan Asfiksia, Hipotermia & BBLR (PMK)',
      waktu: '12.45 – 14.35 WIB',
      deskripsi:
        'Materi ini membahas pencegahan hipotermia rantai hangat (warm chain), stabilisasi bayi dengan Bayi Berat Lahir Rendah (BBLR), pemantauan hipoglikemia, dan Perawatan Metode Kanguru (PMK).',
      alat: 'Boneka Neonatus BBLR, Selimut/Topi Hangat, Kain Gendong PMK, Termometer Digital',
      fasilitatorText:
        'Fasilitator menjelaskan prinsip stabilisasi termoregulasi dan memandu praktik posisi Perawatan Metode Kanguru bersama peserta.',
    },
    {
      judul: 'Materi: Manajemen Syok Obstetri & Terapi Cairan',
      waktu: '14.35 – 16.27 WIB',
      deskripsi:
        'Materi ini membahas identifikasi derajat syok hemoragik dan septik pada ibu, pemasangan akses intravena dua jalur (double IV line), resusitasi kristaloid, serta manajemen Non-Pneumatic Anti-Shock Garment (NASG).',
      alat: 'Manekin Lengan Infus, Abocath 16G/18G, Cairan Kristaloid, Tensimeter, Stetoskop',
      fasilitatorText:
        'Fasilitator memandu peserta dalam tatalaksana cepat syok hipovolemik obstetri dan pemantauan respons hemodinamik.',
    },
    {
      judul: 'Materi: Simulasi Tim Tanggap Darurat Maternal & Neonatal',
      waktu: '16.45 – 18.37 WIB',
      deskripsi:
        'Simulasi tim kolaboratif dokter, bidan, dan perawat dalam merespons kegawatdaruratan ibu dan bayi baru lahir secara simultan (Code Blue Obstetri & Neonatus).',
      alat: 'Set Lengkap Skill Station Maternal & Neonatus, Troli Emergensi Obstetri',
      fasilitatorText:
        'Fasilitator memberikan skenario kasus terintegrasi dan mengevaluasi pembagian peran serta komunikasi tim peserta.',
    },
  ];

  return {
    id: genId('day'),
    judulHari: `5) Pembelajaran hari ke-5 (${tanggalLabel})`,
    deskripsiHari:
      'Pada hari ke-5 peserta hadir pukul 07.30 WIB, diawali doa bersama dan refleksi pagi hingga pukul 08.00 WIB. Selanjutnya peserta berlatih keterampilan sesi kedua pada setiap skill station secara bergantian: Penanganan Distosia Bahu & Persalinan Macet, Resusitasi Neonatus (Langkah Awal, VTP & Kompresi Dada), Asfiksia/Hipotermia/BBLR (PMK), Manajemen Syok Obstetri, serta Simulasi Tim Tanggap Darurat Maternal dan Neonatal.',
    fotoSuasana: [],
    fotoSuasanaCaption: '',
    tables: [
      {
        id: genId('tbl'),
        bannerTitle: `PEMBELAJARAN LURING KKMN ANGKATAN ${angkatanNum}`,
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
              : 'Peserta berlatih aktif secara tim pada setiap skill station sesuai skenario kasus maternal dan neonatal.',
          photos: twoDemoPhotos(sk.judul.replace(/^Materi:\s*/i, ''), withDemoPhotos, '#234b8a'),
        })),
      },
    ],
  };
}

export function createKkmnFullAngkatanPreset(
  angkatanNum = 1,
  withDemoPhotos = false
): TrainingBatch {
  const day1: TrainingDayLog = {
    id: genId('day'),
    judulHari: '1) Pembelajaran hari ke-1 (16 Juli 2026)',
    deskripsiHari:
      'Pada hari ke-1 registrasi dimulai pukul 07.30 s.d 08.00 WIB, dilanjutkan mengerjakan pre-test mandiri melalui LMS Plataran Sehat pukul 08.00 s.d 08.30 WIB dan Pembukaan Pelatihan KKMN. Selanjutnya peserta mengikuti pembelajaran daring dengan materi Building Learning Commitment (BLC), Kebijakan Pelayanan Kesehatan Ibu dan Bayi Baru Lahir, serta Konsep Dasar Kegawatdaruratan Maternal dan Neonatal.',
    fotoSuasana: [],
    fotoSuasanaCaption: '',
    tables: [
      {
        id: genId('tbl'),
        bannerTitle: `PEMBELAJARAN DARING KKMN ANGKATAN ${angkatanNum}`,
        sessions: [
          {
            id: genId('ses'),
            judulMateri: 'Materi 1: Building Learning Commitment (BLC)',
            waktu: '09.15 – 10.45 WIB',
            fasilitator: '',
            deskripsi:
              'Pengendali diklat memandu perkenalan, pembentukan pengurus kelas, penyusunan komitmen belajar, serta kontrak aturan pelatihan KKMN.',
            ketepatanWaktu: 'Tepat',
            sistematika: 'Terarah',
            metode: 'Ceramah, game, energizer, diskusi',
            alatBantu: 'Laptop, headset, jaringan internet',
            kegiatanFasilitator:
              'Fasilitator memfasilitasi penyusunan tata tertib dan komitmen belajar kolektif kelas.',
            kegiatanPeserta: 'Peserta berpartisipasi aktif dalam pemilihan pengurus kelas dan diskusi komitmen.',
            photos: twoDemoPhotos('BLC Pelatihan KKMN', withDemoPhotos, '#1b5e3f'),
          },
          {
            id: genId('ses'),
            judulMateri: 'Materi 2: Kebijakan Pelayanan Kesehatan Ibu dan Bayi Baru Lahir',
            waktu: '10.45 – 12.15 WIB',
            fasilitator: '',
            deskripsi:
              'Membahas kebijakan nasional penurunan AKI dan AKB, penguatan PONED/PONEK, serta standar pelayanan maternal dan neonatal.',
            ketepatanWaktu: 'Tepat',
            sistematika: 'Terarah',
            metode: 'Ceramah, Tanya jawab',
            alatBantu: 'Laptop, headset, jaringan internet',
            kegiatanFasilitator:
              'Fasilitator memaparkan arah kebijakan KIA Kemenkes RI dan mekanisme audit maternal perinatal.',
            kegiatanPeserta: 'Peserta menyimak dan mendiskusikan tantangan pelayanan di fasilitas masing-masing.',
            photos: twoDemoPhotos('Kebijakan KIA & BBL', withDemoPhotos, '#1b5e3f'),
          },
          {
            id: genId('ses'),
            judulMateri: 'Materi 3: Konsep Dasar & Pencegahan Infeksi di Ruang Bersalin/NICU',
            waktu: '13.30 – 15.45 WIB',
            fasilitator: '',
            deskripsi:
              'Membahas alur kewaspadaan kegawatdaruratan obstetri-neonatal, kewaspadaan standar, dan pencegahan infeksi nosokomial di kamar bersalin serta ruang perinatologi.',
            ketepatanWaktu: 'Tepat',
            sistematika: 'Terarah',
            metode: 'Ceramah, diskusi Tanya jawab',
            alatBantu: 'Laptop, headset, jaringan internet',
            kegiatanFasilitator:
              'Fasilitator menyampaikan prinsip pencegahan infeksi dan identifikasi dini komplikasi kehamilan.',
            kegiatanPeserta: 'Peserta mencatat langkah kewaspadaan dini dan aktif bertanya saat diskusi.',
            photos: twoDemoPhotos('Pencegahan Infeksi Maternal-Neonatal', withDemoPhotos, '#1b5e3f'),
          },
        ],
      },
    ],
  };

  const day2: TrainingDayLog = {
    id: genId('day'),
    judulHari: '2) Pembelajaran hari ke-2 (17 Juli 2026)',
    deskripsiHari:
      'Pada hari ke-2 secara daring peserta melaksanakan refleksi pagi pukul 07.30 s.d 08.00 WIB, dilanjutkan penyampaian materi Tatalaksana Kegawatdaruratan Kehamilan Muda, Perdarahan Antepartum dan Pascapersalinan (HPP), serta Preeklamsia Berat dan Eklamsia.',
    fotoSuasana: [],
    fotoSuasanaCaption: '',
    tables: [
      {
        id: genId('tbl'),
        bannerTitle: `PEMBELAJARAN DARING KKMN ANGKATAN ${angkatanNum}`,
        sessions: [
          {
            id: genId('ses'),
            judulMateri: 'Materi 1: Kegawatdaruratan Kehamilan Muda (Abortus, KET, Mola)',
            waktu: '08.00 – 09.30 WIB',
            fasilitator: '',
            deskripsi:
              'Membahas diagnosis banding perdarahan pada trimester awal, tatalaksana abortus inkomplit, kehamilan ektopik terganggu (KET), serta mola hidatidosa.',
            ketepatanWaktu: 'Tepat',
            sistematika: 'Terarah',
            metode: 'Ceramah, diskusi studi kasus',
            alatBantu: 'Laptop, headset, jaringan internet',
            kegiatanFasilitator:
              'Fasilitator menguraikan tanda klinis kegawatan kehamilan muda dan indikasi rujukan segera.',
            kegiatanPeserta: 'Peserta membahas studi kasus kehamilan muda secara aktif.',
            photos: twoDemoPhotos('Kegawatdaruratan Kehamilan Muda', withDemoPhotos, '#1b5e3f'),
          },
          {
            id: genId('ses'),
            judulMateri: 'Materi 2: Tatalaksana Perdarahan Antepartum & Pascapersalinan (HPP)',
            waktu: '09.45 – 12.15 WIB',
            fasilitator: '',
            deskripsi:
              'Membahas manajemen aktif kala III, deteksi faktor risiko perdarahan obstetri (4T: Tone, Trauma, Tissue, Thrombin), serta algoritme penanganan HPP.',
            ketepatanWaktu: 'Tepat',
            sistematika: 'Terarah',
            metode: 'Ceramah, video demonstrasi, diskusi',
            alatBantu: 'Laptop, headset, jaringan internet',
            kegiatanFasilitator:
              'Fasilitator menjelaskan tatalaksana 4T dan langkah kritis penyelamatan pada kasus HPP masif.',
            kegiatanPeserta: 'Peserta menyimak algoritme penanganan HPP dan mendiskusikan langkah intervensinya.',
            photos: twoDemoPhotos('Tatalaksana HPP Daring', withDemoPhotos, '#1b5e3f'),
          },
          {
            id: genId('ses'),
            judulMateri: 'Materi 3: Tatalaksana Preeklamsia Berat (PEB) & Eklamsia',
            waktu: '13.30 – 16.00 WIB',
            fasilitator: '',
            deskripsi:
              'Membahas patofisiologi hipertensi kehamilan, kriteria PEB, pemberian MgSO4 dosis awal dan pemeliharaan, antihipertensi, serta pemantauan ibu dan janin.',
            ketepatanWaktu: 'Tepat',
            sistematika: 'Terarah',
            metode: 'Ceramah, diskusi kasus',
            alatBantu: 'Laptop, headset, jaringan internet',
            kegiatanFasilitator:
              'Fasilitator memaparkan protokol MgSO4 dan syarat mutlak sebelum pemberian ulangan.',
            kegiatanPeserta: 'Peserta berlatih menghitung dosis serta mengevaluasi tanda keracunan MgSO4.',
            photos: twoDemoPhotos('Tatalaksana PEB & Eklamsia', withDemoPhotos, '#1b5e3f'),
          },
        ],
      },
    ],
  };

  const day3: TrainingDayLog = {
    id: genId('day'),
    judulHari: '3) Pembelajaran hari ke-3 (18 Juli 2026)',
    deskripsiHari:
      'Pada hari ke-3 secara daring peserta memulai dengan refleksi pagi pukul 07.30 WIB, dilanjutkan materi Tatalaksana Persalinan Macet & Distosia Bahu, Resusitasi & Kegawatdaruratan Neonatus, Stabilisasi dan Rujukan Maternal-Neonatal, serta Anti Korupsi.',
    fotoSuasana: [],
    fotoSuasanaCaption: '',
    tables: [
      {
        id: genId('tbl'),
        bannerTitle: `PEMBELAJARAN DARING KKMN ANGKATAN ${angkatanNum}`,
        sessions: [
          {
            id: genId('ses'),
            judulMateri: 'Materi 1: Persalinan Macet, Distosia Bahu & Resusitasi Neonatus',
            waktu: '08.00 – 12.15 WIB',
            fasilitator: '',
            deskripsi:
              'Membahas pemanfaatan partograf, deteksi persalinan lama, penatalaksanaan distosia bahu, serta langkah awal dan VTP pada resusitasi bayi baru lahir.',
            ketepatanWaktu: 'Tepat',
            sistematika: 'Terarah',
            metode: 'Ceramah, studi kasus, tanya jawab',
            alatBantu: 'Laptop, headset, jaringan internet',
            kegiatanFasilitator:
              'Fasilitator menyampaikan langkah intervensi intrapartum dan alur golden minute resusitasi neonatus.',
            kegiatanPeserta: 'Peserta memperhatikan algoritme resusitasi neonatus dan aktif berdiskusi.',
            photos: twoDemoPhotos('Persalinan Macet & Resusitasi Neonatus', withDemoPhotos, '#1b5e3f'),
          },
          {
            id: genId('ses'),
            judulMateri: 'Materi 2: Stabilisasi Rujukan Maternal-Neonatal & Anti Korupsi',
            waktu: '13.30 – 16.30 WIB',
            fasilitator: '',
            deskripsi:
              'Membahas sistem rujukan maternal-neonatal terencana serta penanaman nilai integritas dan pencegahan tindak pidana korupsi di layanan kesehatan.',
            ketepatanWaktu: 'Tepat',
            sistematika: 'Terarah',
            metode: 'Ceramah, diskusi',
            alatBantu: 'Laptop, headset, jaringan internet',
            kegiatanFasilitator:
              'Fasilitator menjelaskan komponen stabilisasi prarujukan serta prinsip integritas layanan publik.',
            kegiatanPeserta: 'Peserta mengikuti sesi penutupan materi daring dengan aktif dan tertib.',
            photos: twoDemoPhotos('Rujukan Maternal-Neonatal & Anti Korupsi', withDemoPhotos, '#1b5e3f'),
          },
        ],
      },
    ],
  };

  const day4 = createKkmnSkillDay4(angkatanNum, '19 Juli 2026', withDemoPhotos);
  const day5 = createKkmnSkillDay5(angkatanNum, '20 Juli 2026', withDemoPhotos);

  const day6: TrainingDayLog = {
    id: genId('day'),
    judulHari: '6) Pembelajaran hari ke-6 (21 Juli 2026)',
    deskripsiHari:
      'Pada hari ke-6 atau hari terakhir pelatihan peserta hadir pukul 07.30 WIB, kegiatan diawali dengan doa bersama dilanjutkan Ujian Praktikum (Penanganan Kegawatdaruratan Maternal HPP/PEB dan Resusitasi Neonatus), penyusunan Rencana Tindak Lanjut (RTL), serta Post Test melalui akun LMS Plataran Sehat masing-masing peserta, lalu ditutup dengan acara Penutupan Pelatihan KKMN.',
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
              'Post test dilaksanakan secara serentak melalui akun LMS Plataran Sehat masing-masing peserta untuk mengevaluasi pencapaian pengetahuan klinis KKMN.',
            ketepatanWaktu: 'Tepat',
            sistematika: 'Terarah',
            metode: 'Ujian Online',
            alatBantu: 'Smartphone, Laptop, Tablet',
            kegiatanFasilitator: 'Fasilitator dan pengendali mutu mengawasi pelaksanaan post test.',
            kegiatanPeserta: 'Peserta mengerjakan soal post test menggunakan perangkat masing-masing dengan tertib.',
            photos: twoDemoPhotos('Post Test KKMN LMS Plataran Sehat', withDemoPhotos, '#1b5e3f'),
          },
        ],
      },
      {
        id: genId('tbl'),
        bannerTitle: `UJIAN KETERAMPILAN KKMN ANGKATAN ${angkatanNum}`,
        sessions: [
          {
            id: genId('ses'),
            judulMateri: 'Ujian 1: Tatalaksana Kegawatdaruratan Maternal (HPP & PEB)',
            waktu: '08.00 – 10.15 WIB',
            fasilitator: '',
            deskripsi:
              'Ujian praktik penanganan perdarahan pascapersalinan serta manajemen preeklamsia berat/eklamsia secara terstruktur dalam tim.',
            ketepatanWaktu: 'Tepat',
            sistematika: 'Terarah',
            metode: 'Simulasi Berbasis Skenario',
            alatBantu: 'Phantom Pelvis & Uterus, Set HPP, Regimen MgSO4, Oksimeter',
            kegiatanFasilitator:
              'Fasilitator memberikan skenario kasus emergensi obstetri serta menilai ketepatan prosedur peserta.',
            kegiatanPeserta:
              'Peserta melaksanakan ujian praktik penanganan kasus kegawatan ibu sesuai daftar tilik.',
            photos: twoDemoPhotos('Ujian Kegawatdaruratan Maternal', withDemoPhotos, '#234b8a'),
          },
          {
            id: genId('ses'),
            judulMateri: 'Ujian 2: Resusitasi Neonatus',
            waktu: '10.30 – 12.00 WIB',
            fasilitator: '',
            deskripsi:
              'Ujian praktik resusitasi bayi baru lahir mencakup langkah awal, evaluasi pernapasan-frekuensi jantung, VTP, dan stabilisasi pascaresusitasi.',
            ketepatanWaktu: 'Tepat',
            sistematika: 'Terarah',
            metode: 'Simulasi Berbasis Skenario',
            alatBantu: 'Phantom Bayi Baru Lahir, Infant Warmer, Balon Sungkup Neonatus, Stetoskop Bayi',
            kegiatanFasilitator:
              'Fasilitator menguji kecepatan dan ketepatan peserta dalam melakukan langkah resusitasi neonatus.',
            kegiatanPeserta:
              'Peserta menjalankan simulasi resusitasi neonatus di bawah pengawasan dan penilaian fasilitator.',
            photos: twoDemoPhotos('Ujian Resusitasi Neonatus', withDemoPhotos, '#234b8a'),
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
            `Foto Bersama Penutupan KKMN Angkatan ${angkatanNum}`,
            'Evaluasi & Penutupan Pelaksanaan Pembelajaran KKMN',
            '#1b5e3f'
          ),
        ]
      : [],
  };
}

export function createQuickKkmnDayWithSkills(
  angkatanNum = 1,
  withDemoPhotos = false
): { day4: TrainingDayLog; day5: TrainingDayLog } {
  return {
    day4: createKkmnSkillDay4(angkatanNum, 'Hari Ke-4 (Luring Sesi I)', withDemoPhotos),
    day5: createKkmnSkillDay5(angkatanNum, 'Hari Ke-5 (Luring Sesi II)', withDemoPhotos),
  };
}

export function createDefaultKkmnDividers(): AppendixDividerItem[] {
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
        'LAMPIRAN\nSK PANITIA PENYELENGGARA, FASILITATOR,\nPENGENDALI MUTU PELATIHAN / MOT\nPELATIHAN KEWASPADAAN KEGAWATDARURATAN MATERNAL DAN NEONATAL (KKMN)',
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

export function createDefaultKkmnBeritaAcara(): BeritaAcaraData {
  return {
    kopInstansi: 'PUSDIKLATKES DARUSSALAM SEPAKAT MANDIRI',
    kopAlamat:
      'Dusun A Blok. 00 No. 00 Desa Batuphat Timur, Muara Satu Kota Lhokseumawe, Aceh 24353',
    kopKontak: 'darussalammandiri01@gmail.com ; Telp/HP : 085373330907',
    judulBaris1: 'BERITA ACARA SERAH TERIMA',
    judulBaris2: 'LAPORAN PELATIHAN KKMN',
    judulBaris3: '(KEWASPADAAN KEGAWATDARURATAN MATERNAL DAN NEONATAL)',
    judulBaris4: 'PUSDIKLATKES DARUSSALAM SEPAKAT MANDIRI',
    judulBaris5: '16–21 JULI 2026',
    paragrafPembuka:
      'Pada hari ini, Rabu tanggal 22 Juli 2026 telah diserahkan dokumen Laporan Pelatihan Kewaspadaan Kegawatdaruratan Maternal dan Neonatal (KKMN) oleh:',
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

export function createDefaultKkmnReportData(withDemoPhotos = false): TrainingReportData {
  return {
    tampilkanCover: true,
    coverLabel: 'DOKUMEN LAPORAN',
    coverJudulPelatihan: 'PELATIHAN KEWASPADAAN KEGAWATDARURATAN MATERNAL DAN NEONATAL (KKMN)',
    coverMitra: 'PUSDIKLATKES DARUSSALAM SEPAKAT MANDIRI',
    coverGelombang: 'GELOMBANG I (ANGKATAN 1)',
    coverTanggal: '16 S.D 21 JULI 2026',
    akreditasiLabel: '(LEMBAGA PELATIHAN KESEHATAN TERAKREDITASI)',
    emailInstansi: 'darussalammandiri01@gmail.com',
    telpInstansi: '085373330907',
    footerProgramCode: 'K K M N',

    tampilkanKataPengantar: true,
    kataPengantarIsi:
      'Puji syukur kami panjatkan ke hadirat Allah SWT atas rahmat dan ridho-Nya sehingga penyusunan dokumen Laporan Pelatihan Kewaspadaan Kegawatdaruratan Maternal dan Neonatal (KKMN) dapat diselesaikan dengan baik.\n' +
      'Angka Kematian Ibu (AKI) dan Angka Kematian Bayi (AKB) masih menjadi tantangan prioritas dalam pelayanan kesehatan di Indonesia, yang sebagian besar disebabkan oleh keterlambatan dalam deteksi dini, pengambilan keputusan klinis, serta stabilisasi kegawatdaruratan obstetri dan neonatal. Oleh sebab itu, dokter umum, bidan, dan perawat di fasilitas pelayanan kesehatan tingkat pertama maupun rumah sakit perlu memiliki kesiapsiagaan serta kompetensi klinis yang terstandar.\n' +
      'Pelatihan Kewaspadaan Kegawatdaruratan Maternal dan Neonatal (KKMN) merupakan bagian dari Pengembangan Keprofesian Berkelanjutan (PKB) guna meningkatkan kewaspadaan, keterampilan tatalaksana awal, serta kerja sama tim lintas profesi demi memperkuat keselamatan ibu dan bayi baru lahir.\n' +
      'Kami menyadari penyusunan laporan ini masih memiliki kekurangan dan belum sepenuhnya sempurna. Kritik serta saran yang membangun sangat kami harapkan sebagai bahan evaluasi dan perbaikan untuk penyelenggaraan kegiatan serupa pada masa mendatang. Semoga laporan ini bermanfaat bagi seluruh pihak yang terlibat dalam pelaksanaan Pelatihan KKMN.',
    kataPengantarKotaTanggal: 'Lhokseumawe, 24 Juli 2026',
    kataPengantarInstansi: 'PUSDIKLATKES DARUSSALAM SEPAKAT MANDIRI',
    kataPengantarNama: 'Ns. Zuheri, S.Kep., M.Kes',
    kataPengantarJabatan: 'Pengendali Mutu / Koordinator Pelatihan',
    kataPengantarTtdDataUrl: '',
    tampilkanDaftarIsi: true,

    bab1LatarBelakang:
      'Kegawatdaruratan maternal dan neonatal merupakan kondisi klinis yang mengancam jiwa ibu hamil, bersalin, nifas, maupun bayi baru lahir dan membutuhkan intervensi cepat, tepat, serta terkoordinasi. Sebagian besar kasus komplikasi seperti perdarahan pascapersalinan, preeklamsia berat dan eklamsia, persalinan macet, asfiksia neonatus, serta infeksi berat sebenarnya dapat dicegah kematian dan kecacatannya apabila tenaga kesehatan memiliki kompetensi kewaspadaan yang memadai.\n' +
      'Pelatihan Kewaspadaan Kegawatdaruratan Maternal dan Neonatal (KKMN) dirancang khusus untuk membekali tenaga kesehatan—terutama dokter umum, bidan, dan perawat—dengan keterampilan pengenalan dini tanda bahaya, tatalaksana kegawatdaruratan obstetri dan bayi baru lahir berbasis tim, serta stabilisasi sebelum proses rujukan terencana.\n' +
      'Pelaksanaan Pelatihan KKMN menggunakan pendekatan pembelajaran andragogik dan berbasis kompetensi (Competency Based Training / CBT) melalui kombinasi sesi teori daring, simulasi skill station luring, dan evaluasi terstandar.\n' +
      'Berdasarkan hal tersebut, Pusdiklatkes Darussalam Sepakat Mandiri menyelenggarakan Pelatihan Kewaspadaan Kegawatdaruratan Maternal dan Neonatal (KKMN) guna meningkatkan kesiapan serta mutu layanan kegawatdaruratan maternal dan neonatal di fasilitas pelayanan kesehatan.',
    bab1TujuanUmum:
      'Setelah mengikuti pelatihan, peserta mampu melakukan penatalaksanaan kewaspadaan dan penanganan awal kegawatdaruratan maternal dan neonatal sesuai kewenangan klinis secara tepat dan kolaboratif.',
    bab1TujuanKhusus: [
      'Menjelaskan kebijakan pelayanan kesehatan ibu dan bayi baru lahir serta konsep kewaspadaan kegawatdaruratan maternal dan neonatal.',
      'Menerapkan prinsip pencegahan infeksi dan keselamatan pasien di kamar bersalin dan unit neonatal.',
      'Melakukan tatalaksana kegawatdaruratan pada kehamilan muda (abortus, kehamilan ektopik terganggu, dan mola hidatidosa).',
      'Melakukan tatalaksana perdarahan antepartum dan pascapersalinan (HPP) termasuk KBI, KBE, serta pemasangan tampon balon.',
      'Melakukan tatalaksana preeklamsia berat, eklamsia, dan hipertensi dalam kehamilan termasuk pemberian regimen MgSO4.',
      'Melakukan tatalaksana persalinan macet dan distosia bahu sesuai algoritme emergensi obstetri.',
      'Melakukan resusitasi neonatus serta tatalaksana awal asfiksia, hipotermia, BBLR, dan sepsis neonatorum.',
      'Melakukan stabilisasi kondisi ibu dan bayi baru lahir serta sistem rujukan maternal dan neonatal yang aman.',
    ],
    bab1TujuanPenulisan: [
      'Sebagai bahan pertanggungjawaban penyelenggara pelatihan kepada pimpinan dan pemangku kepentingan.',
      'Memberikan dokumentasi lengkap tentang penyelenggaraan pelatihan KKMN mulai dari tahap persiapan, pelaksanaan, evaluasi hingga penutup.',
      'Sebagai bahan kajian untuk peningkatan mutu penyelenggaraan pelatihan sejenis di masa mendatang.',
    ],

    bab2PersiapanTeknisIntro:
      'Persiapan teknis penyelenggaraan Pelatihan Kewaspadaan Kegawatdaruratan Maternal dan Neonatal (KKMN) dilaksanakan secara terstruktur dengan tahapan sebagai berikut:',
    bab2PersiapanTeknisList: [
      'Melakukan pertemuan dan koordinasi internal panitia maupun tim pengajar/fasilitator maternal dan neonatal.',
      'Rapat persiapan guna menyusun simulasi pembukaan pelatihan, penyiapan perangkat skill station obstetri dan neonatus, KIT peserta, serta dukungan logistik pelatihan.',
      'Menelaah kurikulum dan struktur program pelatihan yang telah ditetapkan. Berikut Struktur Program Pelatihan KKMN:',
    ],
    bab2JudulTabelProgram: 'Struktur Program Pelatihan KKMN',
    bab2StrukturProgram: createDefaultKkmnCurriculum(),
    bab2PersiapanAdminIntro:
      'Penyelenggaraan Pelatihan Kewaspadaan Kegawatdaruratan Maternal dan Neonatal (KKMN) dilaksanakan berdasarkan Surat Keputusan Direktur Pusdiklatkes Darussalam Sepakat Mandiri. Persiapan secara administratif meliputi kegiatan sebagai berikut:',
    bab2PersiapanAdminList: [
      'Menyusun Kerangka Acuan Pelatihan (KAK) dan Jadwal Pelatihan KKMN.',
      'Menetapkan susunan panitia penyelenggara, pengendali mutu pelatihan, dan tim fasilitator melalui Surat Keputusan Direktur.',
      'Pengajuan registrasi/akreditasi pelatihan kepada Ditmutu Nakes Kemenkes RI melalui sistem resmi.',
      'Pengadaan modul pelatihan, lembar balik/partograf, daftar tilik ujian praktik, serta ATK peserta.',
      'Membentuk grup koordinasi peserta, memverifikasi akun peserta pada Aplikasi LMS Plataran Sehat, serta mendistribusikan bahan ajar dan jadwal pembelajaran.',
    ],
    bab2PersiapanSaranaList: [
      'Mempersiapkan ruang kelas klasikal, perangkat audio visual, serta zona praktik keterampilan terpisah untuk skenario maternal dan neonatal.',
      'Mempersiapkan manekin pelvis obstetri, manekin resusitasi neonatus, infant warmer, set HPP, regimen MgSO4 praktik, balon sungkup neonatus, serta alat kesehatan pendukung lainnya.',
    ],

    bab3Peserta:
      'Peserta merupakan tenaga kesehatan yang terdiri atas dokter umum, bidan, dan perawat dari fasilitas layanan kesehatan tingkat pertama (Puskesmas/Klinik) maupun rumah sakit yang memenuhi persyaratan penyelenggara.',
    bab3JumlahPeserta:
      'Jumlah peserta sebanyak 25 orang pada Angkatan 1 (atau disesuaikan dengan jumlah peserta masing-masing angkatan).',
    bab3FasilitatorIntro:
      'Fasilitator pada pelatihan KKMN ini mengacu pada kualifikasi tenaga pengajar sesuai kurikulum Ditmutu Nakes Kemenkes RI:',
    bab3FasilitatorList: [
      'Tim fasilitator terdiri atas Dokter Spesialis Obstetri & Ginekologi (Sp.OG), Dokter Spesialis Anak (Sp.A), dokter umum, bidan, dan/atau perawat yang telah mengikuti TOT/TPPK KKMN.',
      'Fasilitator memiliki Surat Tanda Registrasi (STR) yang masih berlaku.',
      'Berpengalaman aktif di pelayanan kesehatan maternal dan neonatal (VK/PONEK/PONED/NICU/Perinatologi) minimal 2 tahun.',
      'Menguasai substansi materi teori serta keterampilan praktik klinis di setiap skill station KKMN.',
    ],
    bab3WaktuPenyelenggaraan:
      'Pelatihan diselenggarakan selama 6 hari efektif pembelajaran secara blended learning (3 hari online/daring dan 3 hari klasikal/luring).',
    bab3AlatBantu:
      'Selama pelatihan alat bantu yang dipergunakan pada saat klasikal meliputi modul KKMN, LCD, sound system, laptop, printer, kertas flipchart, partograf, serta phantom maternal-neonatal dan set alat praktik skill station.',
    bab3Biaya: 'Sumber biaya pelatihan bersumber dari biaya mandiri peserta / instansi pengirim.',

    tampilkanPraPelatihan: true,
    praPelatihanJudul: '1. Simulasi Apersepsi Pra Pelatihan dan Safety Briefing',
    praPelatihanIntro:
      'Simulasi Apersepsi Pra Pelatihan secara daring dilaksanakan pada malam sebelum hari pertama pelatihan mulai pukul 20.00 s.d 21.30 WIB.',
    praPelatihanSession: {
      id: genId('pra'),
      judulMateri: 'Apersepsi Pra Pelatihan KKMN',
      waktu: '20.00 – 21.30 WIB',
      fasilitator: '',
      deskripsi: 'Apersepsi Pra Pelatihan KKMN disampaikan oleh Penyelenggara dan Pengendali Mutu.',
      ketepatanWaktu: 'Tepat',
      sistematika: 'Terarah',
      metode: 'Ceramah, energizer, diskusi',
      alatBantu: 'Laptop, headset, jaringan internet',
      kegiatanFasilitator:
        'Fasilitator menjelaskan tata tertib pembelajaran daring-luring, safety briefing, alur praktik maternal-neonatal, serta memastikan kesiapan akun Plataran Sehat peserta.',
      kegiatanPeserta:
        'Peserta menyimak penjelasan tata laksana pelatihan dan memastikan kelengkapan perangkat serta akun LMS.',
      photos: twoDemoPhotos('Simulasi Apersepsi Pra Pelatihan KKMN', withDemoPhotos, '#1b5e3f'),
    },

    tampilkanPembukaan: true,
    pembukaanJudul: '2. Pembukaan Pelatihan KKMN',
    pembukaanIntro:
      'Pembukaan Pelatihan Kewaspadaan Kegawatdaruratan Maternal dan Neonatal (KKMN) dilakukan secara daring pada hari pertama pukul 08.30 s.d 09.30 WIB.',
    pembukaanSession: {
      id: genId('open'),
      judulMateri: 'Pembukaan Pelatihan KKMN',
      waktu: '08.30 – 09.30 WIB',
      fasilitator: '',
      deskripsi: 'Acara pembukaan Pelatihan KKMN dilaksanakan secara daring bersama panitia dan tamu undangan.',
      ketepatanWaktu: 'Tepat',
      sistematika: 'Terarah',
      metode: 'Seremonial, sambutan, pembukaan resmi',
      alatBantu: 'Laptop, headset, jaringan internet',
      kegiatanFasilitator:
        'Pembawa acara memandu susunan acara pembukaan, pembacaan ayat suci Al-Quran, menyanyikan lagu Indonesia Raya, sambutan Direktur & Pengendali Mutu, doa, dan sesi foto bersama.',
      kegiatanPeserta: 'Peserta mengikuti rangkaian pembukaan Pelatihan KKMN dengan tertib dan khidmat.',
      photos: twoDemoPhotos('Pembukaan Pelatihan KKMN', withDemoPhotos, '#1b5e3f'),
    },

    pembelajaranJudul: '3. Pelaksanaan Proses Pembelajaran',
    batches: [createKkmnFullAngkatanPreset(1, withDemoPhotos)],

    bab4EvaluasiPeserta:
      'Peserta menunjukkan antusiasme serta kerja sama tim yang sangat baik selama sesi teori maupun praktik skill station maternal dan neonatal. Evaluasi peserta dilakukan melalui pre-test, post-test tulis di LMS Plataran Sehat, serta ujian praktik menggunakan daftar tilik resusitasi neonatus dan kegawatdaruratan obstetri dengan hasil memuaskan, Nilai Terlampir.',
    bab4EvaluasiFasilitator:
      'Berdasarkan evaluasi peserta dan pengawasan pengendali mutu pelatihan, seluruh tim fasilitator telah menyampaikan materi teori dan membimbing praktik klinis maternal-neonatal sesuai kurikulum Ditmutu Nakes Kemenkes RI, Evaluasi Terlampir.',
    bab4EvaluasiPenyelenggara:
      'Berdasarkan hasil umpan balik peserta, penyelenggara pelatihan dinilai sangat baik dalam memfasilitasi jalannya kelas daring maupun penyediaan phantom serta peralatan praktik luring yang memadai, Evaluasi Terlampir.',

    bab5KesimpulanIntro: 'Penyelenggaraan Pelatihan KKMN ini disimpulkan sebagai berikut:',
    bab5KesimpulanList: [
      'Pelaksanaan mengacu pada Surat Keputusan Direktur tentang Penyelenggaraan Pelatihan, Pengendali Mutu Pelatihan, dan Tim Fasilitator KKMN.',
      'Pembelajaran teori serta praktik skill station kegawatdaruratan maternal dan neonatal memberikan penguatan kompetensi klinis dan kolaborasi tim peserta.',
      'Seluruh peserta dinyatakan lulus sesuai kriteria kelulusan dan berhak memperoleh sertifikat resmi Kemenkes RI.',
    ],
    bab5Saran:
      'Saran dan masukan peserta maupun tim pengajar selama pelaksanaan pelatihan KKMN akan dijadikan dasar perbaikan berkelanjutan pada penyelenggaraan pelatihan angkatan berikutnya.',

    bab6Penutup:
      'Demikian laporan pelaksanaan Pelatihan Kewaspadaan Kegawatdaruratan Maternal dan Neonatal (KKMN) ini kami susun sebagai bentuk pertanggungjawaban penyelenggaraan mulai dari persiapan, pelaksanaan, evaluasi, hingga penutup. Mohon maaf atas segala kekurangan dan terima kasih kepada seluruh pihak yang mendukung kelancaran kegiatan ini.',

    tampilkanLampiran: true,
    lampiranDividers: createDefaultKkmnDividers(),
    tampilkanTabelNilai: true,
    pesertaNilaiTitle: 'LAMPIRAN DATA PESERTA\nDAN HASIL PROSES PEMBELAJARAN PESERTA',
    pesertaNilaiList: createDefaultParticipantScores(),
    tampilkanBeritaAcara: true,
    beritaAcara: createDefaultKkmnBeritaAcara(),
    tampilkanHalamanTerimakasih: true,
    taglineInstansi: 'Integrated Training Solutions for Excellent',
  };
}

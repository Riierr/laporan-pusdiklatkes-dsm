import kopSuratDsmDataUrl from '../assets/kop-surat-dsm.png?inline';
import logoDsmCubeDataUrl from '../assets/logo-dsm-cube.png?inline';
import logoDsmFullDataUrl from '../assets/logo-dsm.png?inline';
import { ScheduleDay, SuratTugasData } from '../types/report';

function id(prefix: string, n: number): string {
  return `${prefix}_preset_${n}`;
}

export function createDefaultSuratTugasData(): SuratTugasData {
  const days: ScheduleDay[] = [
    {
      id: id('day', 0),
      hariLabel: 'HARI KE 0',
      tanggalLabel: '',
      inlineSingleRow: true,
      metodeVertikal: 'Daring',
      subtotalLabel: '',
      sessions: [
        {
          id: id('s0', 1),
          waktu: '',
          materi: 'Registrasi',
          jplT: '',
          jplP: '',
          jplJlm: '',
          fasilitator: 'Administrator',
        },
      ],
    },
    {
      id: id('day', 1),
      hariLabel: 'HARI KE 1',
      tanggalLabel: 'Sabtu, 31 Oktober 2026',
      metodeVertikal: 'DARING',
      subtotalLabel: 'Jumlah JPL Hari 1',
      sessions: [
        { id: id('s1', 1), waktu: '07.30 – 08.00', materi: 'Tutorial LMS', jplT: '', jplP: '', jplJlm: '', fasilitator: 'Administrator/PMP' },
        { id: id('s1', 2), waktu: '08.00 – 08.45', materi: 'Pre test', jplT: '', jplP: '', jplJlm: '', fasilitator: 'Administrator/PMP' },
        { id: id('s1', 3), waktu: '08.45 – 09.30', materi: 'Pembukaan', jplT: '', jplP: '', jplJlm: '', fasilitator: 'Panitia' },
        { id: id('s1', 4), waktu: '09.30 – 09.45', materi: 'Coffee Break', jplT: '', jplP: '', jplJlm: '', fasilitator: 'Panitia', isBreak: true },
        { id: id('s1', 5), waktu: '09.45 – 11.15', materi: 'Membangun Komitmen Belajar (BLC)', jplT: '0', jplP: '2', jplJlm: '2', fasilitator: 'PMP/ Azhari' },
        { id: id('s1', 6), waktu: '11.15 – 12.45', materi: 'Etik dan Legal Aspek Keperawatan Gawat Darurat', jplT: '2', jplP: '0', jplJlm: '2', fasilitator: 'Azhari' },
        { id: id('s1', 7), waktu: '12.45 – 13.45', materi: 'ISHOMA', jplT: '', jplP: '', jplJlm: '', fasilitator: 'Panitia', isBreak: true },
        { id: id('s1', 8), waktu: '13.45 – 15.15', materi: 'Sistem Penanggulangan Gawat Darurat Terpadu (SPGDT)', jplT: '2', jplP: '0', jplJlm: '2', fasilitator: 'Syukran' },
        { id: id('s1', 9), waktu: '15.15 – 16.00', materi: 'Bantuan Hidup Dasar (BHD)', jplT: '1', jplP: '0', jplJlm: '1', fasilitator: 'Syukran' },
        { id: id('s1', 10), waktu: '16.00 – 16.30', materi: 'Coffee Break', jplT: '', jplP: '', jplJlm: '', fasilitator: 'Panitia', isBreak: true },
        { id: id('s1', 11), waktu: '16.30 – 17.15', materi: 'Bantuan Hidup Dasar (BHD)', jplT: '1', jplP: '0', jplJlm: '1', fasilitator: 'Syukran' },
      ],
    },
    {
      id: id('day', 2),
      hariLabel: 'HARI KE 2',
      tanggalLabel: 'Minggu, 01 November 2026',
      metodeVertikal: 'DARING',
      subtotalLabel: 'Jumlah JPL Hari 2',
      sessions: [
        { id: id('s2', 1), waktu: '07.30 – 08.00', materi: 'Refleksi', jplT: '', jplP: '', jplJlm: '', fasilitator: 'PMP/ Azhari' },
        { id: id('s2', 2), waktu: '08.00 – 08.45', materi: 'Triage Pasien', jplT: '1', jplP: '0', jplJlm: '1', fasilitator: 'Syukran' },
        { id: id('s2', 3), waktu: '08.45 – 09.30', materi: 'Penilaian awal (initial assessment)', jplT: '1', jplP: '0', jplJlm: '1', fasilitator: 'Syukran' },
        { id: id('s2', 4), waktu: '09.30 – 09.45', materi: 'Coffee Break', jplT: '', jplP: '', jplJlm: '', fasilitator: 'Panitia', isBreak: true },
        { id: id('s2', 5), waktu: '09.45 – 10.30', materi: 'Penilaian awal (initial assessment)', jplT: '1', jplP: '0', jplJlm: '1', fasilitator: 'Syukran' },
        { id: id('s2', 6), waktu: '10.30 – 12.00', materi: 'Penatalaksanaan pasien akibat trauma: kepala dan spinal', jplT: '2', jplP: '0', jplJlm: '2', fasilitator: 'Syukran' },
        { id: id('s2', 7), waktu: '12.00 – 13.00', materi: 'ISHOMA', jplT: '', jplP: '', jplJlm: '', fasilitator: 'Panitia', isBreak: true },
        { id: id('s2', 8), waktu: '13.00 – 14.30', materi: 'Penatalaksanaan pasien dengan gangguan jalan Napas dan Pernapasan', jplT: '2', jplP: '0', jplJlm: '2', fasilitator: 'Marlisa' },
        { id: id('s2', 9), waktu: '14.30 – 15.15', materi: 'Penatalaksanaan kegawatdaruratan kardiovaskuler', jplT: '1', jplP: '0', jplJlm: '1', fasilitator: 'Marlisa' },
        { id: id('s2', 10), waktu: '15.15 – 15.30', materi: 'Coffee Break', jplT: '', jplP: '', jplJlm: '', fasilitator: 'Panitia', isBreak: true },
        { id: id('s2', 11), waktu: '15.30 – 16.15', materi: 'Penatalaksanaan kegawatdaruratan kardiovaskuler', jplT: '1', jplP: '0', jplJlm: '1', fasilitator: 'Marlisa' },
        { id: id('s2', 12), waktu: '16.15 – 17.00', materi: 'Penatalaksanaan kegawatdaruratan kardiovaskuler', jplT: '1', jplP: '0', jplJlm: '1', fasilitator: 'Marlisa' },
      ],
    },
    {
      id: id('day', 3),
      hariLabel: 'HARI KE 3',
      tanggalLabel: 'Senin, 02 November 2026',
      metodeVertikal: 'DARING',
      subtotalLabel: 'Jumlah JPL Hari 3',
      sessions: [
        { id: id('s3', 1), waktu: '07.30 – 08.00', materi: 'Refleksi', jplT: '', jplP: '', jplJlm: '', fasilitator: 'PMP/ Azhari' },
        { id: id('s3', 2), waktu: '08.00 – 08.45', materi: 'Penatalaksanaan pasien akibat trauma: Thorak dan Abdomen', jplT: '1', jplP: '0', jplJlm: '1', fasilitator: 'Zuheri' },
        { id: id('s3', 3), waktu: '08.45 – 09.30', materi: 'Penatalaksanaan pasien akibat trauma: musculoskeletal', jplT: '1', jplP: '0', jplJlm: '1', fasilitator: 'Zuheri' },
        { id: id('s3', 4), waktu: '09.30 – 10.15', materi: 'Penatalaksanaan pasien dengan gangguan sirkulasi', jplT: '1', jplP: '0', jplJlm: '1', fasilitator: 'Zuheri' },
        { id: id('s3', 5), waktu: '10.15 – 10.30', materi: 'Coffee Break', jplT: '', jplP: '', jplJlm: '', fasilitator: 'Panitia', isBreak: true },
        { id: id('s3', 6), waktu: '10.30 – 11.15', materi: 'Penatalaksanaan pasien akibat trauma: luka bakar', jplT: '1', jplP: '0', jplJlm: '1', fasilitator: 'Azhari' },
        { id: id('s3', 7), waktu: '11.15 – 12.00', materi: 'Evakuasi dan Transportasi', jplT: '1', jplP: '0', jplJlm: '1', fasilitator: 'Azhari' },
        { id: id('s3', 8), waktu: '12.00 – 13.00', materi: 'ISHOMA', jplT: '', jplP: '', jplJlm: '', fasilitator: 'Panitia', isBreak: true },
        { id: id('s3', 9), waktu: '13.00 – 14.30', materi: 'Anti Korupsi', jplT: '2', jplP: '0', jplJlm: '2', fasilitator: 'WI/ Azhari' },
        { id: id('s3', 10), waktu: '14.30 – 16.00', materi: 'Tugas Mandiri', jplT: '2', jplP: '0', jplJlm: '2', fasilitator: 'PMP' },
      ],
    },
    {
      id: id('day', 4),
      hariLabel: 'HARI KE 4',
      tanggalLabel: 'Selasa, 03 November 2026',
      metodeVertikal: 'KLASIKAL',
      subtotalLabel: 'Jumlah JPL Hari 4',
      sessions: [
        { id: id('s4', 1), waktu: '07.30 – 08.00', materi: 'Refleksi', jplT: '', jplP: '', jplJlm: '', fasilitator: 'PMP/ Zuheri' },
        {
          id: id('s4', 2),
          waktu: '08.00 – 09.52',
          materi: 'Skill Station Sesi I Putaran Pertama:\n• RJP Dewasa\n• RJP Anak\n• Initial Assessment\n• Airway & Breathing Management\n• Triage',
          jplT: '0',
          jplP: '2,5',
          jplJlm: '2,5',
          fasilitator: 'Tim Fasilitator',
        },
        {
          id: id('s4', 3),
          waktu: '09.52 – 11.45',
          materi: 'Skill Station Sesi I Putaran Kedua:\n• RJP Anak\n• Initial Assessment\n• Airway & Breathing Management\n• Triage\n• RJP Dewasa',
          jplT: '0',
          jplP: '2,5',
          jplJlm: '2,5',
          fasilitator: 'Tim Fasilitator',
        },
        { id: id('s4', 4), waktu: '11.45 – 12.45', materi: 'ISHOMA', jplT: '', jplP: '', jplJlm: '', fasilitator: 'Panitia', isBreak: true },
        {
          id: id('s4', 5),
          waktu: '12.45 – 14.35',
          materi: 'Skill Station Sesi I Putaran Ketiga:\n• Initial Assessment\n• Airway & Breathing Management\n• Triage\n• RJP Dewasa\n• RJP Anak',
          jplT: '0',
          jplP: '2,5',
          jplJlm: '2,5',
          fasilitator: 'Tim Fasilitator',
        },
        {
          id: id('s4', 6),
          waktu: '14.35 – 16.27',
          materi: 'Skill Station Sesi I Putaran Keempat:\n• Airway & Breathing Management\n• Triage\n• RJP Dewasa\n• RJP Anak\n• Initial Assessment',
          jplT: '0',
          jplP: '2,5',
          jplJlm: '2,5',
          fasilitator: 'Tim Fasilitator',
        },
        { id: id('s4', 7), waktu: '16.27 – 16.45', materi: 'Coffee Break', jplT: '', jplP: '', jplJlm: '', fasilitator: 'Panitia', isBreak: true },
        {
          id: id('s4', 8),
          waktu: '16.45 – 18.37',
          materi: 'Skill Station Sesi I Putaran Kelima:\n• Triage\n• RJP Dewasa\n• RJP Anak\n• Airway & Breathing Management\n• Initial Assessment',
          jplT: '0',
          jplP: '2,5',
          jplJlm: '2,5',
          fasilitator: 'Tim Fasilitator',
        },
      ],
    },
    {
      id: id('day', 5),
      hariLabel: 'HARI KE 5',
      tanggalLabel: 'Rabu, 04 November 2026',
      metodeVertikal: 'KLASIKAL',
      subtotalLabel: 'Jumlah JPL Hari 5',
      sessions: [
        { id: id('s5', 1), waktu: '07.30 – 08.00', materi: 'Refleksi', jplT: '', jplP: '', jplJlm: '', fasilitator: 'PMP/ Zuheri' },
        {
          id: id('s5', 2),
          waktu: '08.00 – 09.52',
          materi: 'Skill Station Sesi II Putaran Pertama:\n• EKG\n• Resusitasi Cairan\n• Team Initial Assessment\n• Transportasi dan Evakuasi\n• Balut Bidai',
          jplT: '0',
          jplP: '2,5',
          jplJlm: '2,5',
          fasilitator: 'Tim Fasilitator',
        },
        {
          id: id('s5', 3),
          waktu: '09.52 – 11.45',
          materi: 'Skill Station Sesi II Putaran Kedua:\n• Resusitasi Cairan\n• Team Initial Assessment\n• Transportasi dan Evakuasi\n• Balut Bidai\n• EKG',
          jplT: '0',
          jplP: '2,5',
          jplJlm: '2,5',
          fasilitator: 'Tim Fasilitator',
        },
        { id: id('s5', 4), waktu: '11.45 – 12.45', materi: 'ISHOMA', jplT: '', jplP: '', jplJlm: '', fasilitator: 'Panitia', isBreak: true },
        {
          id: id('s5', 5),
          waktu: '12.45 – 14.35',
          materi: 'Skill Station Sesi II Putaran Ketiga:\n• Team Initial Assessment\n• Transportasi dan Evakuasi\n• Balut Bidai\n• EKG\n• Resusitasi Cairan',
          jplT: '0',
          jplP: '2,5',
          jplJlm: '2,5',
          fasilitator: 'Tim Fasilitator',
        },
        {
          id: id('s5', 6),
          waktu: '14.35 – 16.27',
          materi: 'Skill Station Sesi II Putaran Keempat:\n• Transportasi dan Evakuasi\n• Balut Bidai\n• EKG\n• Resusitasi Cairan\n• Team Initial Assessment',
          jplT: '0',
          jplP: '2,5',
          jplJlm: '2,5',
          fasilitator: 'Tim Fasilitator',
        },
        { id: id('s5', 7), waktu: '16.27 – 16.45', materi: 'Coffee Break', jplT: '', jplP: '', jplJlm: '', fasilitator: 'Panitia', isBreak: true },
        {
          id: id('s5', 8),
          waktu: '16.45 – 18.37',
          materi: 'Skill Station Sesi II Putaran Kelima:\n• Balut Bidai\n• EKG\n• Resusitasi Cairan\n• Team Initial Assessment\n• Transportasi dan Evakuasi',
          jplT: '0',
          jplP: '2,5',
          jplJlm: '2,5',
          fasilitator: 'Tim Fasilitator',
        },
      ],
    },
    {
      id: id('day', 6),
      hariLabel: 'HARI KE 6',
      tanggalLabel: 'Kamis, 05 November 2026',
      metodeVertikal: 'KLASIKAL',
      subtotalLabel: 'Jumlah JPL Hari 6',
      sessions: [
        { id: id('s6', 1), waktu: '07.30 – 08.00', materi: 'Refleksi', jplT: '', jplP: '', jplJlm: '', fasilitator: 'PMP/ Zuheri' },
        { id: id('s6', 2), waktu: '08.00 – 10.15', materi: 'Ujian Praktek', jplT: '0', jplP: '3', jplJlm: '3', fasilitator: 'Tim Fasilitator' },
        { id: id('s6', 3), waktu: '10.15 – 10.30', materi: 'Coffee Break', jplT: '', jplP: '', jplJlm: '', fasilitator: 'Panitia', isBreak: true },
        { id: id('s6', 4), waktu: '10.30 – 12.00', materi: 'Ujian Praktek', jplT: '0', jplP: '2', jplJlm: '2', fasilitator: 'Tim Fasilitator' },
        { id: id('s6', 5), waktu: '12.00 – 13.00', materi: 'ISHOMA', jplT: '', jplP: '', jplJlm: '', fasilitator: 'Panitia', isBreak: true },
        { id: id('s6', 6), waktu: '13.00 – 13.45', materi: 'Post test', jplT: '', jplP: '', jplJlm: '', fasilitator: 'PMP/ Zuheri' },
        { id: id('s6', 7), waktu: '13.45 – 14.00', materi: 'Evaluasi Penyelenggaraan', jplT: '', jplP: '', jplJlm: '', fasilitator: 'Tim Fasilitator/ PMP' },
        { id: id('s6', 8), waktu: '14.00 – 15.00', materi: 'Penutup', jplT: '', jplP: '', jplJlm: '', fasilitator: 'Panitia' },
      ],
    },
  ];

  return {
    kopNamaPerusahaan: 'PT. DARUSSALAM SEPAKAT MANDIRI',
    kopTagline: 'Integrated Training Solutions for Excellent',
    kopAktaNotaris: 'Akta Notaris Nomor : 85 Tanggal 13 Januari 2024',
    kopMenkumham: 'Keputusan Menkumham RI Nomor : AHU-0005077.AH.01.01. TAHUN 2024',
    kopNpwp: '99.982.255.4-102.000',
    kopAlamat: 'Alamat : Dusun A Blok. 00 No. 00 Desa Batuphat Timur, Muara Satu Kota Lhokseumawe, Aceh 24353',
    kopKontak: 'Telp/HP : 085373330907, Email : darussalammandiri01@gmail.com',
    kopLogoDataUrl: logoDsmCubeDataUrl,
    kopImageDataUrl: kopSuratDsmDataUrl,
    watermarkDataUrl: logoDsmFullDataUrl,
    tampilkanWatermark: true,

    judulSurat: 'SURAT TUGAS',
    nomorSurat: '692/ DSM / X/ 2026',
    paragrafPembuka:
      'Sehubungan dengan pelaksanaan Pelatihan Basic Trauma Cardiac Life Support (BTCLS) di Aula Pusdiklatkes Darussalam Sepakat Mandiri/ STIKes Darussalam, Lhokseumawe, Aceh, pada tanggal 31 Oktober s.d. 05 November 2026. Maka kami menugaskan kepada :',
    assignees: [
      { id: id('as', 1), nama: 'Zuheri', jabatan: 'PMP/ Fasilitator', tanggalPenugasan: '31 Okt – 05 Nov 2026', metode: 'Daring & Luring' },
      { id: id('as', 2), nama: 'Azhari', jabatan: 'PMP/ Fasilitator', tanggalPenugasan: '31 Okt – 05 Nov 2026', metode: 'Daring & Luring' },
      { id: id('as', 3), nama: 'Muhammad Syukran', jabatan: 'Fasilitator', tanggalPenugasan: '31 Okt – 01 Nov 2026', metode: 'Daring' },
      { id: id('as', 4), nama: 'Marlisa', jabatan: 'Fasilitator', tanggalPenugasan: '02 November 2026', metode: 'Daring' },
      { id: id('as', 5), nama: 'Zoel Hafiqi', jabatan: 'Fasilitator', tanggalPenugasan: '03 – 05 November 2026', metode: 'Luring' },
      { id: id('as', 6), nama: 'Muharir Rajudin', jabatan: 'PSI', tanggalPenugasan: '31 Okt – 05 Nov 2026', metode: 'Daring & Luring' },
    ],
    paragrafTugas:
      'Untuk melaksanakan tugas masing-masing sebagai Pengendali Mutu Pelatihan dan Fasilitator pelatihan Basic Trauma Cardiac Life Support (BTCLS), pada :',
    detailTanggal: '(Sesuai tanggal penugasan, dan jadwal terlampir)',
    detailWaktu: '07.30 WIB s.d. Selesai',
    detailTempat: 'Aula Pusdiklatkes Darussalam Sepakat Mandiri/ STIKes Darussalam, Lhokseumawe',
    kalimatPenutup:
      'Demikian Surat Tugas ini dibuat, untuk dapat dilaksanakan dengan penuh tanggung jawab.',

    kotaTanggalTtd: 'Lhokseumawe, 29 Oktober 2026',
    instansiTtdBaris1: 'Pusdiklatkes',
    instansiTtdBaris2: 'Darussalam Sepakat Mandiri',
    namaDirektur: 'Muhammad Syukran',
    jabatanDirektur: 'Direktur',
    stempelDataUrl: logoDsmCubeDataUrl,
    ttdDataUrl: '',

    tampilkanJadwal: true,
    jadwalJudul1: 'JADWAL PELATIHAN BASIC TRAUMA - CARDIAC LIFE SUPPORT (BTCLS)',
    jadwalJudul2: 'AULA PUSDIKLATKES DARUSSALAM SEPAKAT MANDIRI',
    jadwalJudul3: 'TANGGAL, 31 OKTOBER s.d. 05 NOVEMBER 2026',
    jadwalDays: days,
  };
}

export function parseJplNumber(raw: string): number {
  const normalized = raw.trim().replace(',', '.');
  if (!normalized) return 0;
  const val = Number(normalized);
  return Number.isFinite(val) ? val : 0;
}

export function formatJplNumber(n: number): string {
  if (n === 0) return '0';
  return Number.isInteger(n) ? String(n) : String(n).replace('.', ',');
}

export function sumDayJpl(day: ScheduleDay): { t: number; p: number; jlm: number } {
  let t = 0;
  let p = 0;
  for (const row of day.sessions) {
    t += parseJplNumber(row.jplT);
    p += parseJplNumber(row.jplP);
  }
  return { t, p, jlm: t + p };
}

export function sumAllDaysJpl(days: ScheduleDay[]): { t: number; p: number; jlm: number } {
  let t = 0;
  let p = 0;
  for (const day of days) {
    const sub = sumDayJpl(day);
    t += sub.t;
    p += sub.p;
  }
  return { t, p, jlm: t + p };
}

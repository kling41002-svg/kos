import type { LightingKey } from './lights';

export const FPS = 30;
export const TOTAL_FRAMES = 3360;

export interface ShotDef {
  id: string;
  start: number;
  end: number;
  lighting: LightingKey;
  mode: 'kos' | 'diagram_slice' | 'diagram_bep' | 'diagram_scale';
  cutaway?: boolean;
  hasFloor2?: boolean;
  hasParking?: boolean;
  hasLaundry?: boolean;
  hudTitle: string;
  hudMain: string;
  hudSub: string;
  badge?: { text: string; color: string };
  subtitle: string;
}

export const SHOTS: ShotDef[] = [
  {
    id: 'modal_awal',
    start: 0,
    end: 300,
    lighting: 'morning',
    mode: 'kos',
    hudTitle: 'MODAL & ASET AWAL',
    hudMain: 'Rp800 jt • 8 Kamar',
    hudSub: 'Sewa Rp800 rb / bulan',
    subtitle: 'Kamu punya modal delapan ratus juta, beli rumah tua dekat kampus, sekat jadi delapan kamar.',
  },
  {
    id: 'masalah_1',
    start: 300,
    end: 630,
    lighting: 'morning',
    mode: 'kos',
    cutaway: true,
    hudTitle: 'MASALAH 1: PANAS & ANTRE',
    hudMain: 'Terisi 4 / 8 Kamar',
    hudSub: 'Omzet Rp3,2 jt / bulan',
    badge: { text: 'PANAS & ANTRE!', color: '#d9534f' },
    subtitle: 'Kamarnya panas, kamar mandi di luar, tiap pagi antre. Akhirnya cuma empat kamar yang laku.',
  },
  {
    id: 'upgrade_1',
    start: 630,
    end: 1020,
    lighting: 'day',
    mode: 'kos',
    cutaway: true,
    hudTitle: 'UPGRADE 1: AC + KM DALAM',
    hudMain: '8 / 8 Penuh • Rp12 jt',
    hudSub: 'Sewa naik jadi Rp1,5 jt / bulan',
    badge: { text: 'PENUH!', color: '#2b8a3e' },
    subtitle: 'Atap dibuka, pasang AC dan kamar mandi dalam. Sewa naik satu koma lima juta, langsung penuh.',
  },
  {
    id: 'upgrade_2',
    start: 1020,
    end: 1410,
    lighting: 'day',
    mode: 'kos',
    hasFloor2: true,
    hudTitle: 'UPGRADE 2: LANTAI DUA',
    hudMain: '16 Kamar • Rp24 jt',
    hudSub: 'Antre 30 orang → +8 kamar baru',
    subtitle: 'Peminat tiga puluh orang, jadi kamu bangun lantai dua. Total enam belas kamar, omzet dua puluh empat juta.',
  },
  {
    id: 'masalah_3_parkir',
    start: 1410,
    end: 1860,
    lighting: 'blueHour',
    mode: 'kos',
    hasFloor2: true,
    hasParking: true,
    hudTitle: 'UPGRADE 3: PARKIR & KARTU',
    hudMain: '16 Motor Aman',
    hudSub: 'Kanopi parkir + pintu akses kartu',
    badge: { text: 'AMAN!', color: '#2b8a3e' },
    subtitle: 'Motor numpuk bikin tetangga protes. Halaman dibongkar jadi parkiran berkanopi dan akses kartu.',
  },
  {
    id: 'upgrade_4_laundry',
    start: 1860,
    end: 2280,
    lighting: 'golden',
    mode: 'kos',
    hasFloor2: true,
    hasParking: true,
    hasLaundry: true,
    hudTitle: 'UPGRADE 4: LAUNDRY & F&B',
    hudMain: 'Omzet Rp48 jt / bln',
    hudSub: 'Laundry koin + frozen food 24 jam',
    subtitle: 'Taruh mesin laundry koin, kulkas frozen food, dan microwave. Omzet tembus empat puluh delapan juta.',
  },
  {
    id: 'potongan_biaya',
    start: 2280,
    end: 2760,
    lighting: 'day',
    mode: 'diagram_slice',
    hudTitle: 'HITUNGAN 1 BULAN',
    hudMain: '48 jt - 24 jt = 24 jt',
    hudSub: 'Listrik -8 • Penjaga -4 • Sabun -3 • Stok -6 • Net -1 • Pajak -2',
    subtitle: 'Dari empat puluh delapan juta dipotong semua biaya operasional, sisa dua puluh empat juta bersih.',
  },
  {
    id: 'hitung_bep',
    start: 2760,
    end: 3030,
    lighting: 'day',
    mode: 'diagram_bep',
    hudTitle: 'BALIK MODAL (BEP)',
    hudMain: 'Rp1,5 M ÷ Rp24 jt',
    hudSub: 'Balik modal ± Tahun ke-5',
    badge: { text: 'BELUM UNTUNG', color: '#e67700' },
    subtitle: 'Total modal satu koma lima miliar dibagi dua puluh empat juta, baru balik modal di tahun kelima.',
  },
  {
    id: 'timbangan_cta',
    start: 3030,
    end: TOTAL_FRAMES,
    lighting: 'golden',
    mode: 'diagram_scale',
    hudTitle: 'INSIGHT PENUTUP',
    hudMain: 'Biaya 24 jt = Laundry 24 jt',
    hudSub: 'Sewa kamar utuh masuk kantong!',
    badge: { text: 'MILIK KAMU!', color: '#1864ab' },
    subtitle: 'Biaya operasional seimbang sama laundry dan jajan. Kalau kamu punya modal segitu, mau buka di kota mana?',
  },
];

export const getShotAt = (frame: number): ShotDef => {
  for (const s of SHOTS) {
    if (frame >= s.start && frame < s.end) return s;
  }
  return SHOTS[SHOTS.length - 1];
};

export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

export const smootherstep = (t: number): number => {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
};

export const easeOutBack = (t: number): number => {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

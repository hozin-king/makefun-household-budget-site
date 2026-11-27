// data.js — data contoh situs Rumah Tangga.
//
// Keluarga contohnya fiktif (keluarga empat orang di Yogyakarta), tapi semua
// angka konsisten: ringkasan, grafik, dan tabel dihitung dari daftar transaksi
// yang sama di bawah ini, bukan angka yang ditulis terpisah. Pemasukan dan
// pengeluaran berulang (gaji, tagihan, cicilan) didefinisikan sekali lalu
// dikembangkan per bulan; pengeluaran harian ditulis eksplisit per bulan.

export const HOUSEHOLD = {
  name: 'Keluarga Rahma',
  members: 'Ayah, Ibu, dan dua anak',
  city: 'Yogyakarta',
  currency: 'IDR',
};

export const MONTHS = [
  { key: '2026-09', label: 'September 2026' },
  { key: '2026-10', label: 'Oktober 2026' },
  { key: '2026-11', label: 'November 2026' },
];

export const CURRENT_MONTH = '2026-11';

// Kategori pengeluaran, lengkap dengan warna dan anggaran bulanan (Rp).
export const CATEGORIES = [
  { id: 'belanja', label: 'Belanja Harian', color: '#1b6b3a', budget: 2000000 },
  { id: 'makan', label: 'Makan & Jajan', color: '#c2410c', budget: 1200000 },
  { id: 'transport', label: 'Transportasi', color: '#1d4ed8', budget: 800000 },
  { id: 'tagihan', label: 'Tagihan & Utilitas', color: '#7c3aed', budget: 1500000 },
  { id: 'pendidikan', label: 'Pendidikan', color: '#0e7490', budget: 1000000 },
  { id: 'kesehatan', label: 'Kesehatan', color: '#be185d', budget: 500000 },
  { id: 'hiburan', label: 'Hiburan', color: '#b45309', budget: 600000 },
  { id: 'cicilan', label: 'Cicilan', color: '#475569', budget: 1850000 },
  { id: 'lainnya', label: 'Lainnya', color: '#78716c', budget: 400000 },
];

export const INCOME_CATEGORIES = [
  { id: 'gaji', label: 'Gaji' },
  { id: 'usaha', label: 'Usaha Sampingan' },
  { id: 'lainnya-masuk', label: 'Pemasukan Lain' },
];

// Pemasukan & pengeluaran yang terjadi setiap bulan pada tanggal yang sama.
const RECURRING = [
  { day: 1, type: 'in', category: 'gaji', note: 'Gaji Ayah — staf gudang', amount: 8500000 },
  { day: 5, type: 'in', category: 'gaji', note: 'Gaji Ibu — admin toko', amount: 3500000 },
  { day: 15, type: 'in', category: 'usaha', note: 'Usaha sampingan — jual kue', amount: 1000000 },
  { day: 2, type: 'out', category: 'cicilan', note: 'Cicilan motor', amount: 850000 },
  { day: 3, type: 'out', category: 'pendidikan', note: 'SPP sekolah anak', amount: 600000 },
  { day: 5, type: 'out', category: 'tagihan', note: 'Listrik PLN', amount: 420000 },
  { day: 7, type: 'out', category: 'tagihan', note: 'Internet rumah', amount: 350000 },
  { day: 8, type: 'out', category: 'tagihan', note: 'Air PDAM', amount: 180000 },
  { day: 10, type: 'out', category: 'tagihan', note: 'Iuran RT & kebersihan', amount: 150000 },
  { day: 12, type: 'out', category: 'cicilan', note: 'Cicilan laptop', amount: 950000 },
  { day: 20, type: 'out', category: 'pendidikan', note: 'Les bahasa Inggris anak', amount: 350000 },
  { day: 25, type: 'out', category: 'kesehatan', note: 'Iuran BPJS Kesehatan', amount: 350000 },
];

// Pengeluaran harian yang ditulis eksplisit, per bulan.
const EXTRAS = {
  '2026-09': [
    [1, 'belanja', 'Pasar pagi — sayur & lauk', 175000],
    [2, 'makan', 'Makan siang keluarga', 110000],
    [3, 'transport', 'Bensin motor', 60000],
    [4, 'belanja', 'Belanja mingguan supermarket', 405000],
    [6, 'hiburan', 'Nonton bioskop', 135000],
    [8, 'belanja', 'Beras 10 kg', 145000],
    [9, 'makan', 'Jajan anak sekolah', 40000],
    [11, 'belanja', 'Pasar pagi', 155000],
    [13, 'kesehatan', 'Obat & vitamin', 70000],
    [14, 'makan', 'Makan malam di luar', 185000],
    [16, 'transport', 'Bensin motor', 60000],
    [17, 'belanja', 'Belanja mingguan supermarket', 390000],
    [19, 'makan', 'Kopi & camilan', 65000],
    [21, 'belanja', 'Pasar pagi', 160000],
    [23, 'makan', 'Pesan antar makan malam', 120000],
    [24, 'belanja', 'Belanja mingguan supermarket', 375000],
    [26, 'transport', 'Parkir & tol', 45000],
    [28, 'lainnya', 'Servis kipas angin', 90000],
  ],
  '2026-10': [
    [1, 'belanja', 'Pasar pagi — sayur & lauk', 180000],
    [2, 'makan', 'Makan siang keluarga', 125000],
    [3, 'transport', 'Bensin motor', 60000],
    [5, 'belanja', 'Belanja mingguan supermarket', 415000],
    [7, 'hiburan', 'Langganan streaming', 54000],
    [8, 'belanja', 'Beras 10 kg', 145000],
    [10, 'makan', 'Jajan anak sekolah', 45000],
    [12, 'belanja', 'Pasar pagi', 170000],
    [14, 'kesehatan', 'Periksa gigi anak', 250000],
    [15, 'makan', 'Makan malam di luar', 195000],
    [17, 'transport', 'Servis motor ringan', 160000],
    [18, 'belanja', 'Belanja mingguan supermarket', 380000],
    [20, 'hiburan', 'Buku anak', 85000],
    [22, 'makan', 'Kopi & camilan', 70000],
    [24, 'belanja', 'Pasar pagi', 150000],
    [25, 'transport', 'Bensin motor', 60000],
    [27, 'makan', 'Pesan antar makan malam', 128000],
    [29, 'belanja', 'Belanja mingguan supermarket', 395000],
    [30, 'lainnya', 'Kado pernikahan saudara', 150000],
  ],
  '2026-11': [
    [1, 'belanja', 'Pasar pagi — sayur & lauk', 185000],
    [2, 'makan', 'Makan siang keluarga', 120000],
    [3, 'transport', 'Bensin motor', 60000],
    [4, 'belanja', 'Belanja mingguan supermarket', 420000],
    [6, 'hiburan', 'Nonton bioskop', 150000],
    [8, 'belanja', 'Beras 10 kg', 145000],
    [9, 'makan', 'Jajan anak sekolah', 45000],
    [11, 'belanja', 'Pasar pagi', 165000],
    [13, 'kesehatan', 'Obat flu & vitamin', 85000],
    [14, 'makan', 'Makan malam di luar', 210000],
    [16, 'transport', 'Servis motor ringan', 175000],
    [17, 'belanja', 'Belanja mingguan supermarket', 385000],
    [18, 'hiburan', 'Langganan streaming', 54000],
    [19, 'makan', 'Kopi & camilan', 78000],
    [21, 'belanja', 'Pasar pagi', 150000],
    [22, 'transport', 'Bensin motor', 60000],
    [23, 'makan', 'Pesan antar makan malam', 132000],
    [24, 'belanja', 'Belanja mingguan supermarket', 395000],
    [25, 'lainnya', 'Hadiah ulang tahun tetangga', 100000],
    [26, 'makan', 'Jajan anak sekolah', 50000],
    [27, 'belanja', 'Pasar pagi', 140000],
  ],
};

// Target tabungan keluarga (saldo = tabungan terkumpul sampai akhir November).
export const GOALS = [
  { id: 'darurat', name: 'Dana Darurat', target: 20000000, saved: 12400000, monthly: 1000000, note: 'Enam bulan pengeluaran pokok, untuk jaga-jaga.' },
  { id: 'motor', name: 'DP Motor Baru', target: 15000000, saved: 6750000, monthly: 500000, note: 'Ganti motor lama yang sudah sering mogok.' },
  { id: 'liburan', name: 'Liburan Keluarga', target: 5000000, saved: 2100000, monthly: 500000, note: 'Liburan akhir tahun ke pantai.' },
  { id: 'sekolah', name: 'Pendidikan Anak', target: 10000000, saved: 3200000, monthly: 300000, note: 'Biaya masuk sekolah tahun depan.' },
];

/** Bangun daftar transaksi lengkap dari RECURRING + EXTRAS. */
export function seedTransactions() {
  const list = [];
  let n = 0;
  for (const month of MONTHS) {
    const key = month.key;
    for (const r of RECURRING) {
      n += 1;
      list.push({
        id: `seed-${n}`, date: `${key}-${String(r.day).padStart(2, '0')}`,
        type: r.type, category: r.category, note: r.note, amount: r.amount,
      });
    }
    for (const [day, category, note, amount] of EXTRAS[key]) {
      n += 1;
      list.push({
        id: `seed-${n}`, date: `${key}-${String(day).padStart(2, '0')}`,
        type: 'out', category, note, amount,
      });
    }
  }
  return list.sort((a, b) => (a.date < b.date ? 1 : -1));
}

/** Anggaran awal per kategori (Rp per bulan). */
export function seedBudgets() {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = c.budget;
  return out;
}

/** Target tabungan awal. */
export function seedGoals() {
  return GOALS.map((g) => ({ ...g }));
}

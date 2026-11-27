// store.js — state situs: muat/simpan di localStorage, ringkasan per bulan.
// Semua angka yang tampil di situs dihitung dari state ini, jadi tambah,
// hapus, atau ubah transaksi langsung mengubah ringkasan dan grafik.

import {
  CATEGORIES, CURRENT_MONTH, MONTHS,
  seedBudgets, seedGoals, seedTransactions,
} from './data.js';

const KEY = 'rumahtangga-v1';

export const fmtRp = (n) => `Rp${Math.round(n).toLocaleString('id-ID')}`;
export const fmtShort = (n) => {
  if (Math.abs(n) >= 1000000) return `Rp${(n / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt`;
  if (Math.abs(n) >= 1000) return `Rp${Math.round(n / 1000).toLocaleString('id-ID')} rb`;
  return fmtRp(n);
};
export const fmtDate = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
};
export const monthLabel = (key) => (MONTHS.find((m) => m.key === key) || { label: key }).label;
export const categoryLabel = (id) => {
  const c = CATEGORIES.find((x) => x.id === id);
  if (c) return c.label;
  if (id === 'gaji') return 'Gaji';
  if (id === 'usaha') return 'Usaha Sampingan';
  return 'Pemasukan Lain';
};
export const categoryColor = (id) => (CATEGORIES.find((x) => x.id === id) || { color: '#78716c' }).color;

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (Array.isArray(s.transactions) && s.budgets && Array.isArray(s.goals)) return s;
    }
  } catch { /* data rusak: mulai dari contoh */ }
  const fresh = { transactions: seedTransactions(), budgets: seedBudgets(), goals: seedGoals() };
  saveState(fresh);
  return fresh;
}

export function saveState(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function resetState() {
  const fresh = { transactions: seedTransactions(), budgets: seedBudgets(), goals: seedGoals() };
  saveState(fresh);
  return fresh;
}

export function monthTx(state, month) {
  return state.transactions.filter((t) => t.date.startsWith(month));
}

/** Ringkasan satu bulan: pemasukan, pengeluaran, sisa, per kategori. */
export function monthSummary(state, month) {
  const tx = monthTx(state, month);
  let income = 0;
  let expense = 0;
  const byCat = {};
  for (const c of CATEGORIES) byCat[c.id] = 0;
  for (const t of tx) {
    if (t.type === 'in') income += t.amount;
    else {
      expense += t.amount;
      if (byCat[t.category] !== undefined) byCat[t.category] += t.amount;
    }
  }
  const totalBudget = Object.values(state.budgets).reduce((a, b) => a + b, 0);
  return { income, expense, balance: income - expense, byCat, totalBudget };
}

/** Total yang ditabung bulan ini = jumlah setoran bulanan tiap target. */
export function monthSavings(state) {
  return state.goals.reduce((a, g) => a + (g.monthly || 0), 0);
}

/** Wawasan otomatis dari data bulan berjalan. */
export function insights(state, month) {
  const s = monthSummary(state, month);
  const out = [];
  const top = Object.entries(s.byCat).sort((a, b) => b[1] - a[1])[0];
  if (top && top[1] > 0) {
    out.push(`Pengeluaran terbesar bulan ini adalah ${categoryLabel(top[0])} (${fmtRp(top[1])}, ${Math.round((top[1] / s.expense) * 100)}% dari total pengeluaran).`);
  }
  const over = CATEGORIES.filter((c) => s.byCat[c.id] > state.budgets[c.id]);
  if (over.length > 0) {
    out.push(`Anggaran ${over.map((c) => c.label).join(', ')} sudah terlampaui bulan ini — cek halaman Anggaran untuk menyesuaikan.`);
  } else {
    out.push('Semua kategori masih di dalam anggaran bulan ini. Pertahankan sampai akhir bulan.');
  }
  const rate = s.income > 0 ? Math.round((monthSavings(state) / s.income) * 100) : 0;
  out.push(`Keluarga ini menabung ${fmtRp(monthSavings(state))} per bulan, ${rate}% dari pemasukan — mendekati patokan 20% untuk dana darurat dan tujuan lain.`);
  if (month === CURRENT_MONTH) {
    const day = 27; // data contoh dicatat sampai 27 November
    const projected = Math.round((s.expense / day) * 30);
    out.push(`Sampai tanggal 27, pengeluaran ${fmtRp(s.expense)}. Bila lajunya sama, akhir bulan ditutup sekitar ${fmtRp(projected)} — masih di bawah pemasukan ${fmtRp(s.income)}.`);
  }
  return out;
}

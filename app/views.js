// views.js — tiap halaman situs. Satu fungsi per halaman; semuanya dirender
// dari state (store.js), jadi tidak ada angka yang hanya hidup di HTML.

import { CATEGORIES, CURRENT_MONTH, GOALS, INCOME_CATEGORIES, MONTHS } from './data.js';
import { donutChart, hbarList, pairedBarChart } from './charts.js';
import {
  categoryColor, categoryLabel, fmtDate, fmtRp, fmtShort,
  insights, monthLabel, monthSavings, monthSummary, monthTx, saveState,
} from './store.js';

function h(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

function pageHead(title, sub) {
  const wrap = h('div', 'page-head');
  wrap.appendChild(h('h1', null, title));
  if (sub) wrap.appendChild(h('p', 'muted', sub));
  return wrap;
}

function monthSelect(ui, rerender) {
  const wrap = h('label', 'month-pick', 'Bulan: ');
  const sel = document.createElement('select');
  sel.setAttribute('aria-label', 'Pilih bulan');
  for (const m of MONTHS) {
    const opt = document.createElement('option');
    opt.value = m.key;
    opt.textContent = m.label;
    if (m.key === ui.month) opt.selected = true;
    sel.appendChild(opt);
  }
  sel.addEventListener('change', () => { ui.month = sel.value; rerender(); });
  wrap.appendChild(sel);
  return wrap;
}

function kpi(value, label, note, tone) {
  const d = h('div', `kpi${tone ? ` ${tone}` : ''}`);
  d.appendChild(h('div', 'kpi-value', value));
  d.appendChild(h('div', 'kpi-label', label));
  if (note) d.appendChild(h('div', 'kpi-note', note));
  return d;
}

function section(title, sub) {
  const s = h('section', 'card');
  s.appendChild(h('h2', null, title));
  if (sub) s.appendChild(h('p', 'muted', sub));
  return s;
}

function progressBar(pct, over) {
  const track = h('div', 'bar-track');
  const fill = h('div', `bar-fill${over ? ' over' : ''}`);
  fill.style.width = `${Math.min(100, Math.max(2, pct))}%`;
  track.appendChild(fill);
  return track;
}

/* ---------------- Dasbor ---------------- */

export function dashboardView(state, ui, rerender) {
  const root = document.createElement('div');
  root.appendChild(pageHead(`Dasbor — ${monthLabel(ui.month)}`, 'Ringkasan uang Keluarga Rahma bulan ini: pemasukan, pengeluaran, anggaran, dan tabungan.'));
  root.appendChild(monthSelect(ui, rerender));

  const s = monthSummary(state, ui.month);
  const saved = monthSavings(state);
  const grid = h('div', 'kpi-grid');
  grid.appendChild(kpi(fmtRp(s.income), 'Pemasukan', 'Gaji + usaha sampingan'));
  grid.appendChild(kpi(fmtRp(s.expense), 'Pengeluaran', `${monthTx(state, ui.month).filter((t) => t.type === 'out').length} transaksi keluar`));
  grid.appendChild(kpi(fmtRp(s.balance), 'Sisa', s.balance >= 0 ? 'Pemasukan dikurangi pengeluaran' : 'Pengeluaran melebihi pemasukan!', s.balance < 0 ? 'bad' : 'good'));
  grid.appendChild(kpi(fmtRp(saved), 'Ditabung bulan ini', `${Math.round((saved / s.income) * 100)}% dari pemasukan`, 'good'));
  root.appendChild(grid);

  const two = h('div', 'two-col');
  const donutCard = section('Pengeluaran per kategori', 'Ke mana uang keluar bulan ini.');
  const slices = CATEGORIES.map((c) => ({ label: c.label, value: s.byCat[c.id], color: c.color })).filter((x) => x.value > 0);
  const donutWrap = h('div', 'donut-wrap');
  donutWrap.appendChild(donutChart(slices, { size: 240 }));
  const legend = h('ul', 'legend');
  slices.sort((a, b) => b.value - a.value).forEach((x) => {
    const li = document.createElement('li');
    const dot = h('span', 'dot');
    dot.style.background = x.color;
    li.appendChild(dot);
    li.appendChild(document.createTextNode(`${x.label} — ${fmtRp(x.value)} (${Math.round((x.value / s.expense) * 100)}%)`));
    legend.appendChild(li);
  });
  donutWrap.appendChild(legend);
  donutCard.appendChild(donutWrap);
  two.appendChild(donutCard);

  const trendCard = section('Pemasukan vs pengeluaran', 'Tiga bulan terakhir, dihitung dari transaksi.');
  const points = MONTHS.map((m) => {
    const ms = monthSummary(state, m.key);
    return { label: m.label.split(' ')[0].slice(0, 3), income: ms.income, expense: ms.expense };
  });
  trendCard.appendChild(pairedBarChart(points, { width: 560, height: 260 }));
  const leg = h('p', 'chart-legend');
  leg.innerHTML = '<span class="sw in"></span> Pemasukan &nbsp; <span class="sw out"></span> Pengeluaran';
  trendCard.appendChild(leg);
  two.appendChild(trendCard);
  root.appendChild(two);

  const budgetCard = section('Anggaran bulan ini', 'Kategori dengan pemakaian anggaran terbesar.');
  const rows = CATEGORIES.map((c) => ({ label: c.label, value: s.byCat[c.id], color: c.color }))
    .sort((a, b) => b.value - a.value).slice(0, 5);
  budgetCard.appendChild(hbarList(rows, { valueLabel: (v) => fmtRp(v) }));
  const budgetNote = h('p', 'muted', `Total anggaran ${fmtRp(s.totalBudget)} dari pemasukan ${fmtRp(s.income)} — sisanya ${fmtRp(s.income - s.totalBudget)} untuk tabungan dan jaga-jaga. `);
  const link = document.createElement('a');
  link.href = '#/anggaran';
  link.textContent = 'Lihat semua anggaran →';
  budgetNote.appendChild(link);
  budgetCard.appendChild(budgetNote);
  root.appendChild(budgetCard);

  const recentCard = section('Transaksi terakhir', 'Lima transaksi terbaru bulan ini.');
  const recent = monthTx(state, ui.month).slice(0, 5);
  const ul = h('ul', 'tx-list');
  for (const t of recent) {
    const li = document.createElement('li');
    li.appendChild(h('span', 'tx-date', fmtDate(t.date)));
    li.appendChild(h('span', 'tx-note', t.note));
    li.appendChild(h('span', `tx-amount ${t.type === 'in' ? 'in' : 'out'}`, `${t.type === 'in' ? '+' : '−'} ${fmtRp(t.amount)}`));
    ul.appendChild(li);
  }
  recentCard.appendChild(ul);
  const allLink = h('p', null, '');
  const a = document.createElement('a');
  a.href = '#/transaksi';
  a.textContent = 'Lihat semua transaksi →';
  allLink.appendChild(a);
  recentCard.appendChild(allLink);
  root.appendChild(recentCard);

  const saveCard = section('Tabungan keluarga', 'Empat tujuan yang sedang dikejar.');
  const totalSaved = state.goals.reduce((x, g) => x + g.saved, 0);
  const totalTarget = state.goals.reduce((x, g) => x + g.target, 0);
  saveCard.appendChild(h('p', 'big-line', `${fmtRp(totalSaved)} dari ${fmtRp(totalTarget)} terkumpul (${Math.round((totalSaved / totalTarget) * 100)}%).`));
  saveCard.appendChild(progressBar((totalSaved / totalTarget) * 100, false));
  const saveLink = h('p', null, '');
  const a2 = document.createElement('a');
  a2.href = '#/tabungan';
  a2.textContent = 'Lihat target tabungan →';
  saveLink.appendChild(a2);
  saveCard.appendChild(saveLink);
  root.appendChild(saveCard);

  const insightCard = section('Yang perlu diperhatikan', 'Dihitung otomatis dari data bulan ini.');
  const il = h('ul', 'insights');
  for (const line of insights(state, ui.month)) {
    il.appendChild(h('li', null, line));
  }
  insightCard.appendChild(il);
  root.appendChild(insightCard);

  return root;
}

/* ---------------- Transaksi ---------------- */

export function transactionsView(state, ui, rerender) {
  const root = document.createElement('div');
  root.appendChild(pageHead('Transaksi', 'Catat pemasukan dan pengeluaran. Semua yang ditambahkan tersimpan di browser ini dan langsung mengubah ringkasan.'));
  root.appendChild(monthSelect(ui, rerender));

  const s = monthSummary(state, ui.month);
  const sumLine = h('p', 'sum-line', `Bulan ini: ${monthTx(state, ui.month).length} transaksi · masuk ${fmtRp(s.income)} · keluar ${fmtRp(s.expense)} · sisa ${fmtRp(s.balance)}.`);
  root.appendChild(sumLine);

  // Formulir tambah transaksi.
  const formCard = section('Tambah transaksi', 'Isi lalu tekan "Simpan transaksi".');
  const form = document.createElement('form');
  form.className = 'tx-form';
  const dateInput = document.createElement('input');
  dateInput.type = 'date';
  dateInput.value = `${ui.month}-27`;
  dateInput.required = true;
  dateInput.setAttribute('aria-label', 'Tanggal');
  const typeSel = document.createElement('select');
  typeSel.setAttribute('aria-label', 'Jenis');
  typeSel.innerHTML = '<option value="out">Pengeluaran</option><option value="in">Pemasukan</option>';
  const catSel = document.createElement('select');
  catSel.setAttribute('aria-label', 'Kategori');
  const fillCats = () => {
    catSel.innerHTML = '';
    const list = typeSel.value === 'in' ? INCOME_CATEGORIES : CATEGORIES;
    for (const c of list) {
      const o = document.createElement('option');
      o.value = c.id;
      o.textContent = c.label;
      catSel.appendChild(o);
    }
  };
  fillCats();
  typeSel.addEventListener('change', fillCats);
  const noteInput = document.createElement('input');
  noteInput.type = 'text';
  noteInput.placeholder = 'Keterangan, mis. Belanja sayur di pasar';
  noteInput.required = true;
  noteInput.maxLength = 80;
  noteInput.setAttribute('aria-label', 'Keterangan');
  const amountInput = document.createElement('input');
  amountInput.type = 'number';
  amountInput.min = '1000';
  amountInput.step = '1000';
  amountInput.placeholder = 'Jumlah (Rp)';
  amountInput.required = true;
  amountInput.setAttribute('aria-label', 'Jumlah rupiah');
  const submitBtn = document.createElement('button');
  submitBtn.type = 'submit';
  submitBtn.className = 'btn primary';
  submitBtn.textContent = 'Simpan transaksi';
  const done = h('p', 'form-done', '');
  form.append(dateInput, typeSel, catSel, noteInput, amountInput, submitBtn);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const amount = Math.round(Number(amountInput.value));
    if (!amount || amount <= 0) { done.textContent = 'Jumlah harus lebih dari Rp0.'; return; }
    const tx = {
      id: `user-${Date.now()}`,
      date: dateInput.value,
      type: typeSel.value,
      category: catSel.value,
      note: noteInput.value.trim(),
      amount,
    };
    state.transactions.push(tx);
    state.transactions.sort((a, b) => (a.date < b.date ? 1 : -1));
    saveState(state);
    ui.month = tx.date.slice(0, 7);
    rerender();
  });
  formCard.appendChild(form);
  formCard.appendChild(done);
  root.appendChild(formCard);

  // Filter.
  const filters = h('div', 'filters');
  const fType = document.createElement('select');
  fType.setAttribute('aria-label', 'Saring jenis');
  fType.innerHTML = '<option value="">Semua jenis</option><option value="in">Pemasukan</option><option value="out">Pengeluaran</option>';
  const fCat = document.createElement('select');
  fCat.setAttribute('aria-label', 'Saring kategori');
  fCat.innerHTML = '<option value="">Semua kategori</option>' + [...INCOME_CATEGORIES, ...CATEGORIES].map((c) => `<option value="${c.id}">${c.label}</option>`).join('');
  const fSearch = document.createElement('input');
  fSearch.type = 'search';
  fSearch.placeholder = 'Cari keterangan…';
  fSearch.setAttribute('aria-label', 'Cari transaksi');
  filters.append(fType, fCat, fSearch);
  root.appendChild(filters);

  const tableCard = h('section', 'card');
  const renderTable = () => {
    tableCard.innerHTML = '';
    let list = monthTx(state, ui.month);
    if (fType.value) list = list.filter((t) => t.type === fType.value);
    if (fCat.value) list = list.filter((t) => t.category === fCat.value);
    if (fSearch.value.trim()) {
      const q = fSearch.value.trim().toLowerCase();
      list = list.filter((t) => t.note.toLowerCase().includes(q));
    }
    tableCard.appendChild(h('h2', null, `Daftar transaksi — ${monthLabel(ui.month)} (${list.length})`));
    if (list.length === 0) {
      tableCard.appendChild(h('p', 'muted', 'Tidak ada transaksi yang cocok dengan filter.'));
      return;
    }
    const table = document.createElement('table');
    table.className = 'tx-table';
    table.innerHTML = '<thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th><th></th></tr></thead>';
    const tbody = document.createElement('tbody');
    for (const t of list) {
      const tr = document.createElement('tr');
      const tdDate = h('td', null, fmtDate(t.date));
      const tdNote = h('td', null, t.note);
      const tdCat = h('td', null, categoryLabel(t.category));
      const tdAmt = h('td', `num ${t.type === 'in' ? 'in' : 'out'}`, `${t.type === 'in' ? '+' : '−'} ${fmtRp(t.amount)}`);
      const tdDel = document.createElement('td');
      const del = document.createElement('button');
      del.className = 'btn danger small';
      del.textContent = 'Hapus';
      del.addEventListener('click', () => {
        if (window.confirm(`Hapus transaksi "${t.note}" (${fmtRp(t.amount)})?`)) {
          state.transactions = state.transactions.filter((x) => x.id !== t.id);
          saveState(state);
          rerender();
        }
      });
      tdDel.appendChild(del);
      tr.append(tdDate, tdNote, tdCat, tdAmt, tdDel);
      tbody.appendChild(tr);
    }
    table.appendChild(tbody);
    tableCard.appendChild(table);
  };
  fType.addEventListener('change', renderTable);
  fCat.addEventListener('change', renderTable);
  fSearch.addEventListener('input', renderTable);
  renderTable();
  root.appendChild(tableCard);
  return root;
}

/* ---------------- Anggaran ---------------- */

export function budgetsView(state, ui, rerender) {
  const root = document.createElement('div');
  root.appendChild(pageHead('Anggaran', 'Batas belanja tiap kategori per bulan. Ubah angkanya, tekan simpan, dan pemakaian anggaran langsung terhitung ulang.'));
  root.appendChild(monthSelect(ui, rerender));
  const s = monthSummary(state, ui.month);
  root.appendChild(h('p', 'sum-line', `Total anggaran ${fmtRp(s.totalBudget)} dari pemasukan ${fmtRp(s.income)} bulan ini — ${fmtRp(s.income - s.totalBudget)} disisihkan untuk tabungan dan jaga-jaga.`));

  const grid = h('div', 'budget-grid');
  for (const c of CATEGORIES) {
    const spent = s.byCat[c.id];
    const budget = state.budgets[c.id];
    const pct = budget > 0 ? (spent / budget) * 100 : 0;
    const over = spent > budget;
    const card = h('div', `card budget-card${over ? ' over-card' : ''}`);
    const head = h('div', 'budget-head');
    const dot = h('span', 'dot');
    dot.style.background = c.color;
    head.appendChild(dot);
    head.appendChild(h('h3', null, c.label));
    card.appendChild(head);
    card.appendChild(h('p', 'budget-nums', `${fmtRp(spent)} dari ${fmtRp(budget)}`));
    card.appendChild(progressBar(pct, over));
    card.appendChild(h('p', over ? 'budget-status bad' : 'budget-status', over
      ? `Terlampaui ${fmtRp(spent - budget)} (${Math.round(pct)}% terpakai)`
      : `Sisa ${fmtRp(budget - spent)} (${Math.round(pct)}% terpakai)`));
    const edit = h('div', 'budget-edit');
    const input = document.createElement('input');
    input.type = 'number';
    input.min = '0';
    input.step = '50000';
    input.value = String(budget);
    input.setAttribute('aria-label', `Anggaran ${c.label}`);
    const saveBtn = document.createElement('button');
    saveBtn.className = 'btn small';
    saveBtn.textContent = 'Simpan';
    const msg = h('span', 'form-done', '');
    saveBtn.addEventListener('click', () => {
      const v = Math.round(Number(input.value));
      if (!Number.isFinite(v) || v < 0) { msg.textContent = 'Masukkan angka yang valid.'; return; }
      state.budgets[c.id] = v;
      saveState(state);
      rerender();
    });
    edit.append(input, saveBtn, msg);
    card.appendChild(edit);
    grid.appendChild(card);
  }
  root.appendChild(grid);

  const tip = section('Patokan 50/30/20', 'Cara sederhana membagi pemasukan yang dipakai keluarga ini sebagai acuan.');
  tip.appendChild(h('p', null, 'Sekitar 50% untuk kebutuhan (belanja, tagihan, transportasi, cicilan), 30% untuk keinginan (makan di luar, hiburan), dan 20% untuk tabungan dan dana darurat. Anggaran di atas mengikuti patokan itu: kebutuhan sekitar Rp7,35 juta, keinginan Rp1,8 juta, dan tabungan Rp2,3 juta dari pemasukan Rp13 juta.'));
  root.appendChild(tip);
  return root;
}

/* ---------------- Tabungan ---------------- */

export function savingsView(state, ui, rerender) {
  const root = document.createElement('div');
  root.appendChild(pageHead('Target Tabungan', 'Empat tujuan keluarga ini. Tambah setoran kapan saja — progresnya tersimpan di browser.'));
  const totalSaved = state.goals.reduce((x, g) => x + g.saved, 0);
  const totalTarget = state.goals.reduce((x, g) => x + g.target, 0);
  const totalMonthly = state.goals.reduce((x, g) => x + (g.monthly || 0), 0);
  root.appendChild(h('p', 'sum-line', `Terkumpul ${fmtRp(totalSaved)} dari ${fmtRp(totalTarget)} (${Math.round((totalSaved / totalTarget) * 100)}%). Setoran rutin gabungan ${fmtRp(totalMonthly)} per bulan.`));

  const grid = h('div', 'budget-grid');
  for (const g of state.goals) {
    const pct = Math.round((g.saved / g.target) * 100);
    const card = h('div', 'card goal-card');
    card.appendChild(h('h3', null, g.name));
    card.appendChild(h('p', 'muted', g.note));
    card.appendChild(h('p', 'budget-nums', `${fmtRp(g.saved)} dari ${fmtRp(g.target)}`));
    card.appendChild(progressBar(pct, false));
    card.appendChild(h('p', 'budget-status', `${pct}% tercapai · kurang ${fmtRp(g.target - g.saved)} · setoran rutin ${fmtRp(g.monthly || 0)}/bulan`));
    const add = h('div', 'budget-edit');
    const input = document.createElement('input');
    input.type = 'number';
    input.min = '1000';
    input.step = '10000';
    input.placeholder = 'Setoran (Rp)';
    input.setAttribute('aria-label', `Setoran untuk ${g.name}`);
    const btn = document.createElement('button');
    btn.className = 'btn primary small';
    btn.textContent = 'Tambah setoran';
    const msg = h('span', 'form-done', '');
    btn.addEventListener('click', () => {
      const v = Math.round(Number(input.value));
      if (!Number.isFinite(v) || v <= 0) { msg.textContent = 'Masukkan jumlah setoran.'; return; }
      g.saved += v;
      saveState(state);
      rerender();
    });
    add.append(input, btn, msg);
    card.appendChild(add);
    grid.appendChild(card);
  }
  root.appendChild(grid);

  const note = section('Cara keluarga ini menabung', 'Bayar diri sendiri dulu.');
  note.appendChild(h('p', null, 'Setiap tanggal 1, begitu gaji masuk, setoran tabungan dipindah dulu sebelum belanja — Rp1.000.000 ke dana darurat, Rp500.000 ke DP motor, Rp500.000 ke liburan, dan Rp300.000 ke pendidikan anak. Sisanya yang dipakai belanja. Dana darurat ditargetkan cukup untuk enam bulan pengeluaran pokok, baru setelah itu setoran dialihkan ke tujuan lain.'));
  root.appendChild(note);
  return root;
}

/* ---------------- Laporan ---------------- */

export function reportsView(state, ui, rerender) {
  const root = document.createElement('div');
  root.appendChild(pageHead('Laporan', 'Perbandingan tiga bulan terakhir dan rincian per kategori, plus unduh data sebagai CSV.'));
  root.appendChild(monthSelect(ui, rerender));

  const cmp = section('Perbandingan bulanan', 'Pemasukan, pengeluaran, dan sisa tiap bulan.');
  const table = document.createElement('table');
  table.className = 'tx-table';
  table.innerHTML = '<thead><tr><th>Bulan</th><th class="num">Pemasukan</th><th class="num">Pengeluaran</th><th class="num">Sisa</th><th class="num">Ditabung</th></tr></thead>';
  const tbody = document.createElement('tbody');
  for (const m of MONTHS) {
    const s = monthSummary(state, m.key);
    const tr = document.createElement('tr');
    tr.appendChild(h('td', null, m.label));
    tr.appendChild(h('td', 'num', fmtRp(s.income)));
    tr.appendChild(h('td', 'num out', fmtRp(s.expense)));
    tr.appendChild(h('td', `num ${s.balance >= 0 ? 'in' : 'out'}`, fmtRp(s.balance)));
    tr.appendChild(h('td', 'num', fmtRp(monthSavings(state))));
    tbody.appendChild(tr);
  }
  table.appendChild(tbody);
  cmp.appendChild(table);
  const trendNote = h('p', 'muted', 'Pengeluaran turun dari September ke November karena biaya servis motor dan periksa gigi hanya terjadi sekali, sementara pemasukan stabil Rp13.000.000 tiap bulan.');
  cmp.appendChild(trendNote);
  root.appendChild(cmp);

  const s = monthSummary(state, ui.month);
  const catCard = section(`Rincian kategori — ${monthLabel(ui.month)}`, 'Diurutkan dari yang terbesar.');
  const rows = CATEGORIES.map((c) => ({ label: c.label, value: s.byCat[c.id], color: c.color }))
    .sort((a, b) => b.value - a.value);
  catCard.appendChild(hbarList(rows, { valueLabel: (v) => `${fmtRp(v)} · ${Math.round((v / s.expense) * 100)}%` }));
  root.appendChild(catCard);

  const ins = section('Wawasan', 'Dihitung otomatis dari data bulan yang dipilih.');
  const il = h('ul', 'insights');
  for (const line of insights(state, ui.month)) il.appendChild(h('li', null, line));
  ins.appendChild(il);
  root.appendChild(ins);

  const exp = section('Unduh data', 'Bawa pulang transaksi bulan yang dipilih sebagai file CSV.');
  const btn = document.createElement('button');
  btn.className = 'btn primary';
  btn.textContent = `Unduh CSV ${monthLabel(ui.month)}`;
  btn.addEventListener('click', () => {
    const list = monthTx(state, ui.month);
    const lines = ['Tanggal,Keterangan,Kategori,Jenis,Jumlah (Rp)'];
    for (const t of list) {
      lines.push([t.date, `"${t.note.replace(/"/g, '""')}"`, categoryLabel(t.category), t.type === 'in' ? 'Pemasukan' : 'Pengeluaran', t.amount].join(','));
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `transaksi-${ui.month}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  });
  exp.appendChild(btn);
  exp.appendChild(h('p', 'muted', 'File CSV bisa dibuka di spreadsheet apa pun. Data aslinya tetap tersimpan di browser.'));
  root.appendChild(exp);
  return root;
}

/* ---------------- Tentang ---------------- */

export function aboutView(state, ui, rerender) {
  const root = document.createElement('div');
  root.appendChild(pageHead('Tentang Rumah Tangga', 'Situs anggaran rumah tangga yang jalan sepenuhnya di browser — tanpa akun, tanpa server, tanpa biaya.'));
  const what = section('Apa ini?', null);
  what.appendChild(h('p', null, 'Rumah Tangga membantu keluarga mencatat pemasukan dan pengeluaran, menjaga anggaran tiap kategori, dan mengejar target tabungan — semuanya dari satu situs yang bisa dibuka di laptop maupun HP. Data contohnya milik Keluarga Rahma, keluarga empat orang di Yogyakarta dengan pemasukan Rp13.000.000 per bulan.'));
  what.appendChild(h('p', null, 'Semua halaman bisa dibuka lewat tautan: Dasbor, Transaksi, Anggaran, Tabungan, Laporan, dan halaman ini. Tambah transaksi, ubah anggaran, atau tambah setoran tabungan — ringkasan dan grafik langsung mengikuti.'));
  root.appendChild(what);

  const how = section('Cara memakai', null);
  const ol = document.createElement('ol');
  ol.className = 'how-list';
  for (const step of [
    'Lihat Dasbor untuk posisi uang bulan ini sekilas: sisa, anggaran yang hampir habis, dan progres tabungan.',
    'Catat setiap pemasukan dan pengeluaran di Transaksi — pakai filter dan pencarian untuk menemukan yang lama.',
    'Atur batas belanja tiap kategori di Anggaran. Kategori yang terlampaui ditandai merah.',
    'Tentukan tujuan di Tabungan dan tambah setoran kapan saja; progresnya tersimpan otomatis.',
    'Bandingkan bulan demi bulan dan unduh CSV di Laporan.',
  ]) ol.appendChild(h('li', null, step));
  how.appendChild(ol);
  root.appendChild(how);

  const priv = section('Privasi', null);
  priv.appendChild(h('p', null, 'Tidak ada data yang dikirim ke mana pun. Semua transaksi, anggaran, dan target tabungan tersimpan di localStorage browser perangkat ini saja, dan situs ini tidak memuat apa pun dari internet. Menghapus data browser akan mengembalikan data contoh.'));
  const resetBtn = document.createElement('button');
  resetBtn.className = 'btn danger';
  resetBtn.textContent = 'Kembalikan data contoh';
  resetBtn.addEventListener('click', () => {
    if (window.confirm('Kembalikan semua data ke contoh awal? Perubahan Anda akan hilang.')) {
      localStorage.removeItem('rumahtangga-v1');
      window.location.hash = '#/';
      window.location.reload();
    }
  });
  priv.appendChild(resetBtn);
  root.appendChild(priv);
  return root;
}

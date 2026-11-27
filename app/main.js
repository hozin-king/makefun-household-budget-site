// main.js — router hash dan navigasi. Setiap halaman punya alamat sendiri
// (#/, #/transaksi, #/anggaran, #/tabungan, #/laporan, #/tentang), jadi
// tautan di situs selalu membawa ke halaman yang dimaksud.

import { CURRENT_MONTH } from './data.js';
import { loadState } from './store.js';
import {
  aboutView, budgetsView, dashboardView, reportsView, savingsView, transactionsView,
} from './views.js';

const ROUTES = {
  '/': { title: 'Dasbor', render: dashboardView },
  '/transaksi': { title: 'Transaksi', render: transactionsView },
  '/anggaran': { title: 'Anggaran', render: budgetsView },
  '/tabungan': { title: 'Tabungan', render: savingsView },
  '/laporan': { title: 'Laporan', render: reportsView },
  '/tentang': { title: 'Tentang', render: aboutView },
};

const NAV = [
  ['#/', 'Dasbor'],
  ['#/transaksi', 'Transaksi'],
  ['#/anggaran', 'Anggaran'],
  ['#/tabungan', 'Tabungan'],
  ['#/laporan', 'Laporan'],
  ['#/tentang', 'Tentang'],
];

const state = loadState();
const ui = { month: CURRENT_MONTH };
const app = document.getElementById('app');
const nav = document.getElementById('nav');

for (const [href, label] of NAV) {
  const a = document.createElement('a');
  a.href = href;
  a.textContent = label;
  a.dataset.route = href.slice(1);
  nav.appendChild(a);
}

function currentPath() {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  return ROUTES[raw] ? raw : '/';
}

function render() {
  const path = currentPath();
  const route = ROUTES[path];
  document.title = `Rumah Tangga — ${route.title} | Anggaran Keluarga`;
  nav.querySelectorAll('a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === path);
  });
  app.innerHTML = '';
  app.appendChild(route.render(state, ui, render));
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', render);
render();

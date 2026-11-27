# Rumah Tangga — Household Budget Site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/hozin-king/makefun-household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/hozin-king/makefun-household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Rumah Tangga adalah situs anggaran rumah tangga yang jalan offline dari file statis: catat pemasukan dan pengeluaran, jaga anggaran tiap kategori, kejar target tabungan, dan bandingkan bulan demi bulan — semuanya dengan angka yang konsisten dan semua kontrol yang berfungsi.

## Yang ada di situs ini

- **Dasbor** — ringkasan bulan ini (pemasukan Rp13.000.000, pengeluaran, sisa, tabungan), donat pengeluaran per kategori, grafik pemasukan vs pengeluaran tiga bulan, progres anggaran, transaksi terakhir, dan wawasan otomatis.
- **Transaksi** — tambah pemasukan/pengeluaran (tanggal, jenis, kategori, keterangan, jumlah), saring berdasarkan jenis/kategori/pencarian, hapus transaksi; semua tersimpan di localStorage dan langsung mengubah ringkasan.
- **Anggaran** — batas belanja 9 kategori (total Rp9.850.000/bulan) dengan bilah progres, peringatan kategori yang terlampaui, dan ubah anggaran langsung dari halaman.
- **Tabungan** — 4 target (Dana Darurat Rp20 jt, DP Motor Rp15 jt, Liburan Rp5 jt, Pendidikan Anak Rp10 jt) dengan progres dan tambah setoran.
- **Laporan** — perbandingan September–November 2026, rincian kategori, wawasan, dan unduh transaksi sebagai CSV.
- **Tentang** — cara memakai, patokan 50/30/20, dan privasi (data hanya di browser, tidak dikirim ke mana pun).

Setiap halaman bisa dibuka lewat tautan (`#/`, `#/transaksi`, `#/anggaran`, `#/tabungan`, `#/laporan`, `#/tentang`). Data contohnya milik Keluarga Rahma — keluarga fiktif empat orang di Yogyakarta — dan semua angka dihitung dari daftar transaksi yang sama, bukan angka yang ditulis terpisah.

## Run it

```sh
node serve.ts
# lalu buka http://localhost:8080
```

Atau buka `app/index.html` langsung di browser — situs ini tidak butuh server dan tidak memuat apa pun dari internet. Untuk menyerahkan situs (seperti yang dilakukan grader):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Data

Semua angka adalah data contoh yang dibuat untuk situs ini: gaji, tagihan, cicilan, dan pengeluaran harian keluarga contoh selama September–November 2026. Situs ini independen dan bukan layanan keuangan.

---

<sub>Entered on [make.fun](https://make.fun/?ref=adzszaeb&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>

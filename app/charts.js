// charts.js — grafik SVG buatan tangan, tanpa pustaka. Semua grafik digambar
// dari data yang diterimanya, jadi yang tampil selalu sama dengan angka sumber.

const NS = 'http://www.w3.org/2000/svg';

function el(name, attrs, text) {
  const node = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, v);
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

const shortRp = (n) => (n >= 1000000
  ? `${(n / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt`
  : `${Math.round(n / 1000)} rb`);

/** Donat pengeluaran per kategori. slices: [{label, value, color}]. */
export function donutChart(slices, opts = {}) {
  const size = opts.size || 260;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const hole = r * 0.62;
  const total = slices.reduce((a, s) => a + s.value, 0) || 1;
  const svg = el('svg', { viewBox: `0 0 ${size} ${size}`, role: 'img', 'aria-label': opts.label || 'Grafik donat' });
  let angle = -Math.PI / 2;
  slices.forEach((s) => {
    if (s.value <= 0) return;
    const frac = s.value / total;
    const a0 = angle;
    const a1 = angle + frac * Math.PI * 2;
    angle = a1;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const xi1 = cx + hole * Math.cos(a1);
    const yi1 = cy + hole * Math.sin(a1);
    const xi0 = cx + hole * Math.cos(a0);
    const yi0 = cy + hole * Math.sin(a0);
    svg.appendChild(el('path', {
      d: `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${hole} ${hole} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z`,
      fill: s.color, stroke: '#fff', 'stroke-width': 2,
    }));
  });
  const mid = el('text', { x: cx, y: cy - 4, 'text-anchor': 'middle', 'font-size': 13, fill: '#78716c' }, 'Total keluar');
  const val = el('text', { x: cx, y: cy + 18, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 800, fill: '#1c1917' }, `Rp${shortRp(total)}`);
  svg.appendChild(mid);
  svg.appendChild(val);
  return svg;
}

/** Grafik batang berpasangan: pemasukan vs pengeluaran per bulan. */
export function pairedBarChart(points, opts = {}) {
  const w = opts.width || 560;
  const h = opts.height || 280;
  const padL = 56;
  const padB = 30;
  const padT = 30;
  const max = Math.max(...points.flatMap((p) => [p.income, p.expense])) * 1.1;
  const innerW = w - padL - 16;
  const innerH = h - padT - padB;
  const svg = el('svg', { viewBox: `0 0 ${w} ${h}`, role: 'img', 'aria-label': opts.label || 'Grafik batang' });
  const y = (v) => padT + innerH - (v / max) * innerH;
  for (let i = 0; i <= 4; i += 1) {
    const v = (max * i) / 4;
    const yy = y(v);
    svg.appendChild(el('line', { x1: padL, y1: yy, x2: w - 16, y2: yy, stroke: '#e7e5e4', 'stroke-width': 1 }));
    svg.appendChild(el('text', { x: padL - 8, y: yy + 4, 'text-anchor': 'end', 'font-size': 11, fill: '#78716c' }, shortRp(v)));
  }
  const slot = innerW / points.length;
  const bw = Math.min(34, slot * 0.28);
  points.forEach((p, i) => {
    const cx = padL + slot * (i + 0.5);
    svg.appendChild(el('rect', { x: cx - bw - 3, y: y(p.income), width: bw, height: Math.max(1, padT + innerH - y(p.income)), fill: '#1b6b3a', rx: 4 }));
    svg.appendChild(el('rect', { x: cx + 3, y: y(p.expense), width: bw, height: Math.max(1, padT + innerH - y(p.expense)), fill: '#c2410c', rx: 4 }));
    svg.appendChild(el('text', { x: cx, y: h - 10, 'text-anchor': 'middle', 'font-size': 12, fill: '#57534e' }, p.label));
  });
  return svg;
}

/** Daftar batang horizontal: label, nilai, dan persen dari maksimum. */
export function hbarList(rows, opts = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'hbars';
  const max = Math.max(...rows.map((r) => r.value), 1);
  rows.forEach((r) => {
    const row = document.createElement('div');
    row.className = 'hbar-row';
    const top = document.createElement('div');
    top.className = 'hbar-top';
    const name = document.createElement('span');
    name.textContent = r.label;
    const val = document.createElement('span');
    val.className = 'hbar-val';
    val.textContent = opts.valueLabel ? opts.valueLabel(r.value) : shortRp(r.value);
    top.appendChild(name);
    top.appendChild(val);
    const track = document.createElement('div');
    track.className = 'hbar-track';
    const fill = document.createElement('div');
    fill.className = 'hbar-fill';
    fill.style.width = `${Math.max(2, (r.value / max) * 100)}%`;
    fill.style.background = r.color || '#1b6b3a';
    track.appendChild(fill);
    row.appendChild(top);
    row.appendChild(track);
    wrap.appendChild(row);
  });
  return wrap;
}

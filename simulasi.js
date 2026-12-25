/* 20 simulasi: dua per bab, [pembuka, bedah].
   ctl  : penggeser [kunci, nama, awal, min, maks, langkah, satuan]
   dur  : lama animasi (detik), ulang: berputar terus
   gambar(g, W, H, s, p, C): s = nilai yang sudah dihaluskan, p = kemajuan 0..1, C = warna
   kata(v): kalimat di bawah gambar, dari nilai asli */
const tahap = (p, a, b) => { const x = Math.min(1, Math.max(0, (p - a) / (b - a))); return x * x * (3 - 2 * x); };
const pena = (g, C) => ({
  kotak(x, y, w, h, isi, tepi, tebal = 2) { if (isi) { g.fillStyle = isi; g.fillRect(x, y, w, h); } if (tepi) { g.strokeStyle = tepi; g.lineWidth = tebal; g.strokeRect(x, y, w, h); } },
  garis(t, w, tebal = 2.5, putus) { g.beginPath(); t.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.strokeStyle = w; g.lineWidth = tebal; g.setLineDash(putus || []); g.stroke(); g.setLineDash([]); },
  bidang(t, isi, tepi) { g.beginPath(); t.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); if (isi) { g.fillStyle = isi; g.fill(); } if (tepi) { g.strokeStyle = tepi; g.lineWidth = 2.5; g.stroke(); } },
  titik(x, y, r, isi, tepi) { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); if (isi) { g.fillStyle = isi; g.fill(); } if (tepi) { g.strokeStyle = tepi; g.lineWidth = 2.5; g.stroke(); } },
  teks(s, x, y, w = C.tinta, rata = 'left', uk = 15, tebal = 500) { g.font = `${tebal} ${uk}px "Space Grotesk", sans-serif`; g.textAlign = rata; g.lineJoin = 'round'; g.strokeStyle = C.kertas; g.lineWidth = 5; g.strokeText(s, x, y); g.fillStyle = w; g.fillText(s, x, y); },
  polos(s, x, y, w, rata = 'left', uk = 15, tebal = 600) { g.font = `${tebal} ${uk}px "Space Grotesk", sans-serif`; g.textAlign = rata; g.fillStyle = w; g.fillText(s, x, y); }
});
const juta = n => n >= 1e6 ? 'Rp' + nf(1).format(n / 1e6) + ' jt' : fmt(n, 'rp');
/* bilangan acak tetap, supaya animasi yang diulang tetap sama */
const acakTetap = (() => { let s = 7; const a = []; for (let i = 0; i < 4000; i++) { s = (s * 16807) % 2147483647; a.push(s / 2147483647); } return a; })();

const SIM = [
/* Bab 1 */
[{ ctl: [['p', 'Persen', 37, 0, 100, 1, '%'], ['t', 'Dari total', 240000, 10000, 1000000, 10000, 'rp']], dur: 1.4,
  gambar(g, W, H, s, p, C) { const d = pena(g, C), u = Math.floor(Math.min(W, H) / 11), x0 = (W - u * 10) / 2, y0 = (H - u * 10) / 2, n = s.p * tahap(p, 0, 1);
    for (let i = 0; i < 100; i++) { const x = x0 + i % 10 * u, y = y0 + (9 - Math.floor(i / 10)) * u, isi = Math.min(1, Math.max(0, n - i)); d.kotak(x + 1, y + 1, u - 2, u - 2, C.kertas); if (isi > 0) d.kotak(x + 1, y + 1, (u - 2) * isi, u - 2, C.pulpen); d.kotak(x + 1, y + 1, u - 2, u - 2, null, C.garis, 1); } },
  kata: v => `${v.p} dari 100 kotak terisi. ${v.p}% dari ${fmt(v.t, 'rp')} = <b>${fmt(v.p / 100 * v.t, 'rp')}</b>.` },
 { ctl: [['n', 'Naik', 25, 0, 100, 1, '%'], ['t', 'Lalu turun', 25, 0, 90, 1, '%']], dur: 2.6,
  gambar(g, W, H, s, p, C) { const d = pena(g, C), b = H - 34, k = (H - 90) / 200, w = Math.min(110, W / 4.6), a = tahap(p, .1, .45), c = tahap(p, .55, .9);
    const h1 = 100, h2 = 100 + s.n, h3 = h2 * (1 - s.t / 100), x = i => W / 2 + (i - 1) * W / 3.2 - w / 2;
    d.garis([[14, b], [W - 14, b]], C.pensil, 2);
    d.kotak(x(0), b - h1 * k, w, h1 * k, C.pulpen);
    if (p > .1) { const h = h1 + (h2 - h1) * a; d.kotak(x(1), b - h1 * k, w, h1 * k, C.pulpen); d.kotak(x(1), b - h * k, w, (h - h1) * k, C.stabilo); }
    if (p > .5) { const h = h2 + (h3 - h2) * c; d.kotak(x(2), b - h * k, w, h * k, C.pulpen); d.kotak(x(2), b - h2 * k, w, (h2 - h) * k, null, C.merah, 2); }
    d.garis([[14, b - h1 * k], [W - 14, b - h1 * k]], C.tinta, 1.5, [5, 5]);
    d.teks('Rp100 rb', x(0) + w / 2, b - h1 * k - 10, C.tinta, 'center'); if (a > .6) d.teks(`Rp${nf(1).format(h2)} rb`, x(1) + w / 2, b - h2 * k - 10, C.tinta, 'center');
    if (c > .8) d.teks(`Rp${nf(1).format(h3)} rb`, x(2) + w / 2, b - Math.max(h2, h3) * k - 10, C.merah, 'center', 17, 700);
    ['Awal', 'Setelah naik', 'Setelah turun'].forEach((t, i) => d.teks(t, x(i) + w / 2, H - 12, C.pensil, 'center', 14)); },
  kata: v => { const h = (100 + v.n) * (1 - v.t / 100); return `Rp100.000 naik ${v.n}% lalu turun ${v.t}% jadi <b>${fmt(h * 1000, 'rp')}</b>. ${Math.abs(h - 100) < .05 ? 'Pas balik modal!' : `Untuk balik modal, turunnya cukup ${fmt(v.n / (100 + v.n) * 100, '%')}.`}`; } }],
/* Bab 2 */
[{ ctl: [['s', 'Setoran per bulan', 500000, 50000, 3000000, 50000, 'rp'], ['b', 'Bunga per bulan', .5, .1, 1.5, .1, '%'], ['t', 'Lama', 10, 2, 25, 1, 'tahun']], dur: 2.4,
  gambar(g, W, H, s, p, C) { const d = pena(g, C), N = Math.round(s.t), b = H - 30, i = s.b / 100, nilai = n => s.s * ((1 + i) ** n - 1) / i, mx = nilai(N * 12), w = (W - 36) / N;
    for (let j = 1; j <= N; j++) { const a = tahap(p, (j - 1) / N * .7, (j - 1) / N * .7 + .3), t = nilai(j * 12), k = (H - 86) / mx * a, x = 18 + (j - 1) * w; d.kotak(x + w * .12, b - s.s * 12 * j * k, w * .76, s.s * 12 * j * k, C.pulpen); d.kotak(x + w * .12, b - t * k, w * .76, (t - s.s * 12 * j) * k, C.stabilo); if (j === 1 || j === N || (N < 13 ? j % 2 === 0 && N - j > 1 : j % 5 === 0 && N - j > 1)) d.teks(j, x + w / 2, H - 10, C.pensil, 'center', 13); }
    d.garis([[14, b], [W - 14, b]], C.pensil, 2); d.kotak(20, 16, 14, 14, C.stabilo); d.teks('bunga', 41, 28); d.kotak(100, 16, 14, 14, C.pulpen); d.teks('setoranmu', 121, 28); },
  kata: v => { const i = v.b / 100, n = v.t * 12, t = v.s * ((1 + i) ** n - 1) / i; return `Setelah ${v.t} tahun: <b>${fmt(t, 'rp')}</b>. Uang yang kamu setor ${fmt(v.s * n, 'rp')}, sisanya bunga.`; } },
 { ctl: [['r', 'Bunga per tahun', 6, 1, 15, .5, '%'], ['t', 'Lama', 30, 5, 40, 1, 'tahun']], dur: 2.6,
  gambar(g, W, H, s, p, C) { const d = pena(g, C), r = s.r / 100, mx = (1 + r) ** s.t, x0 = 20, x1 = W - 108, b = H - 34, X = t => x0 + t / s.t * (x1 - x0), Y = v => b - (v - 1) / Math.max(.3, mx - 1) * (H - 92), T = s.t * tahap(p, 0, 1), A = [], B = [];
    for (let i = 0; i <= 60; i++) { const t = T * i / 60; A.push([X(t), Y((1 + r) ** t)]); B.push([X(t), Y(1 + r * t)]); }
    d.bidang([...A, ...[...B].reverse()], C.pulpenTipis); d.garis([[x0, b], [x1, b]], C.pensil, 2); d.garis(B, C.pensil, 3); d.garis(A, C.pulpen, 3.5);
    const e = A[60], f = B[60]; d.titik(e[0], e[1], 6, C.pulpen); d.titik(f[0], f[1], 6, C.pensil);
    const jarak = Math.max(0, 44 - (f[1] - e[1])) / 2, ex = e[0] + 12; d.teks('Majemuk', ex, e[1] - 4 - jarak, C.pulpen, 'left', 14, 700); d.teks(juta(1e7 * (1 + r) ** T), ex, e[1] + 13 - jarak, C.tinta, 'left', 15, 700); d.teks('Tunggal', ex, f[1] - 4 + jarak, C.pensil, 'left', 14, 600); d.teks(juta(1e7 * (1 + r * T)), ex, f[1] + 13 + jarak, C.tinta, 'left', 15);
    d.teks('tahun 0', x0, H - 12, C.pensil, 'left', 13); d.teks('tahun ' + Math.round(s.t), x1, H - 12, C.pensil, 'right', 13); },
  kata: v => { const m = (1 + v.r / 100) ** v.t, t = 1 + v.r / 100 * v.t; return `Rp10 juta selama ${v.t} tahun: majemuk <b>${fmt(1e7 * m, 'rp')}</b>, tunggal ${fmt(1e7 * t, 'rp')}. Yang majemuk ${nf(1).format(m / t)} kali lebih besar.`; } }],
/* Bab 3 */
[{ ctl: [['f', 'Biaya tetap', 1500000, 200000, 4000000, 100000, 'rp'], ['h', 'Harga jual', 75000, 50000, 150000, 5000, 'rp'], ['m', 'Biaya per unit', 45000, 5000, 45000, 5000, 'rp']], dur: 2.8,
  gambar(g, W, H, s, p, C) { const d = pena(g, C), q = s.f / (s.h - s.m), N = Math.max(20, q * 2), mx = N * s.h, x0 = 20, x1 = W - 20, b = H - 34, X = n => x0 + n / N * (x1 - x0), Y = v => b - v / mx * (H - 80), n = N * tahap(p, 0, 1), o = k => k * s.h, c = k => s.f + k * s.m;
    const r = Math.min(n, q); d.bidang([[X(0), Y(0)], [X(r), Y(o(r))], [X(r), Y(c(r))], [X(0), Y(c(0))]], C.merahTipis);
    if (n > q) d.bidang([[X(q), Y(o(q))], [X(n), Y(o(n))], [X(n), Y(c(n))]], C.pulpenTipis);
    d.garis([[x0, b], [x1, b]], C.pensil, 2); d.garis([[X(0), Y(c(0))], [X(n), Y(c(n))]], C.merah, 3.5); d.garis([[X(0), Y(0)], [X(n), Y(o(n))]], C.pulpen, 3.5);
    d.teks('biaya', X(N * .09), Y(c(N * .09)) - 12, C.merah, 'left', 15, 700); if (p > .75) d.teks('omzet', X(N * .8), Y(o(N * .8)) - 14, C.pulpen, 'right', 15, 700);
    if (n >= q) { d.garis([[X(q), Y(o(q))], [X(q), b]], C.tinta, 1.5, [5, 5]); d.titik(X(q), Y(o(q)), 8, C.stabilo, C.tinta); d.teks(`impas di ${nf(1).format(q)} unit`, X(q), H - 12, C.tinta, 'center', 15, 700); }
    if (p > .4) d.teks('rugi', X(q * .2), Y(c(q * .2) * .62), C.merah, 'left', 14); if (p > .97) d.teks('untung', X(N * .93), Y((o(N * .93) + c(N * .93)) / 2) + 5, C.pulpen, 'center', 14); },
  kata: v => { const q = v.f / (v.h - v.m); return `Tiap unit menyumbang ${fmt(v.h - v.m, 'rp')}. Biaya tetap tertutup setelah <b>${fmt(Math.ceil(q - 1e-9))} unit</b> terjual.`; } },
 { ctl: [['m', 'Modal', 45000, 10000, 100000, 5000, 'rp'], ['p', 'Target', 40, 5, 80, 5, '%']], dur: 1.6,
  gambar(g, W, H, s, p, C) { const d = pena(g, C), a = s.m / (1 - s.p / 100), b = s.m * (1 + s.p / 100), x0 = 20, k = (W - 40) / a * 1, h = Math.min(58, H / 5), e = tahap(p, 0, .8);
    [[`Dihitung sebagai margin ${Math.round(s.p)}%`, a, H * .17], [`Dihitung sebagai markup ${Math.round(s.p)}%`, b, H * .57]].forEach(([t, j, y], i) => { const u = (j - s.m) * e; d.teks(t, x0, y, C.tinta, 'left', 16, 700); d.kotak(x0, y + 12, s.m * k, h, C.garis); d.kotak(x0 + s.m * k, y + 12, u * k, h, i ? C.merah : C.pulpen); if (s.m * k > 60) d.polos('modal', x0 + 10, y + 12 + h / 2 + 5, C.tinta); if (u * k > 62) d.polos('untung', x0 + s.m * k + 10, y + 12 + h / 2 + 5, C.kertas); d.teks('jual ' + fmt(Math.round((s.m + u) / 100) * 100, 'rp'), x0, y + h + 34, C.tinta, 'left', 15); }); },
  kata: v => { const a = v.m / (1 - v.p / 100), b = v.m * (1 + v.p / 100); return `Markup ${v.p}% cuma menghasilkan margin <b>${fmt((b - v.m) / b * 100, '%')}</b>. Salah pakai rumus, kamu kehilangan ${fmt(a - b, 'rp')} per unit.`; } }],
/* Bab 4 */
[{ ctl: [['k', 'Tebak untuk iklan', 6, 0, 10, .5, '']], dur: 1.6, tarik: 'Tarik titik-titiknya. Garisnya ikut mencari posisi paling pas.',
  mulai: () => ({ x: [1, 2, 3, 4, 5], y: [3, 5, 6, 8, 8] }),
  skala: (W, H) => ({ X: v => 30 + v / 10 * (W - 60), Y: v => H - 34 - v / 16 * (H - 60), iX: x => (x - 30) / (W - 60) * 10, iY: y => (H - 34 - y) / (H - 60) * 16 }),
  sentuh(d, x, y, W, H, fase) { const k = this.skala(W, H); if (fase === 'turun') { let b = 30, n = -1; d.x.forEach((v, i) => { const j = Math.hypot(k.X(v) - x, k.Y(d.y[i]) - y); if (j < b) { b = j; n = i; } }); d.pegang = n; return n >= 0; } if (fase === 'gerak' && d.pegang >= 0) { d.x[d.pegang] = Math.min(10, Math.max(0, k.iX(x))); d.y[d.pegang] = Math.min(16, Math.max(0, k.iY(y))); return true; } d.pegang = -1; return false; },
  gambar(g, W, H, s, p, C, D) { const d = pena(g, C), k = this.skala(W, H), r = garis(D.x, D.y), f = v => r.a + r.b * v, e = tahap(p, 0, .8) * 10;
    d.garis([[30, 16], [30, H - 34], [W - 20, H - 34]], C.pensil, 2); d.teks('iklan', W - 22, H - 12, C.pensil, 'right', 14); d.teks('penjualan', 40, 24, C.pensil, 'left', 14);
    g.save(); g.beginPath(); g.rect(30, 6, W - 40, H - 40); g.clip(); D.x.forEach((v, i) => d.garis([[k.X(v), k.Y(D.y[i])], [k.X(v), k.Y(f(v))]], C.merah, 2, [4, 4])); d.garis([[k.X(0), k.Y(f(0))], [k.X(e), k.Y(f(e))]], C.pulpen, 3.5); g.restore();
    D.x.forEach((v, i) => d.titik(k.X(v), k.Y(D.y[i]), 9, D.pegang === i ? C.stabilo : C.kertas, C.tinta));
    if (p > .7) { const y = f(s.k); d.garis([[k.X(s.k), H - 34], [k.X(s.k), k.Y(y)]], C.tinta, 1.5, [5, 5]); d.titik(k.X(s.k), k.Y(y), 8, C.stabilo, C.tinta); d.teks(nf(1).format(y), k.X(s.k), k.Y(y) - 16, C.tinta, 'center', 18, 700); } },
  kata: (v, D) => { const r = garis(D.x, D.y); return `Garisnya: y = ${fmt(r.a)} ${r.b < 0 ? '−' : '+'} ${fmt(Math.abs(r.b))}x. Kalau iklan ${fmt(v.k)}, tebakannya <b>${nf(1).format(r.a + r.b * v.k)}</b>. Korelasinya ${nf(2).format(r.r)}.`; } },
 { ctl: [['n', 'Penjualan hari ke-7', 35, 0, 60, 1, '']], dur: 1.4,
  gambar(g, W, H, s, p, C) { const d = pena(g, C), D = [4, 5, 5, 6, 7, 8, s.n], X = v => 24 + v / 60 * (W - 48), y = H * .56, m = rata(D), q = median(D), t = {};
    d.garis([[X(0), y], [X(60), y]], C.tinta, 3); [0, 10, 20, 30, 40, 50, 60].forEach(v => { d.garis([[X(v), y], [X(v), y + 7]], C.pensil, 2); d.teks(v, X(v), y + 24, C.pensil, 'center', 13); });
    D.forEach((v, i) => { const k = Math.round(v), n = t[k] = (t[k] || 0) + 1, a = tahap(p, i * .08, i * .08 + .4); d.titik(X(v), (y - 11 - (n - 1) * 19) * a, 8.5, i === 6 ? C.merah : C.pulpen); });
    const e = tahap(p, .6, 1); if (e > 0) { d.garis([[X(q), y], [X(q), y - 92 * e]], C.pulpen, 2.5, [6, 5]); d.teks(`median ${nf(1).format(q)}`, X(q) + (X(q) < 80 ? 4 : 0), y - 100, C.pulpen, X(q) < 80 ? 'left' : 'center', 15, 700); const x = X(m), z = y + 38; d.bidang([[x, z], [x - 16, z + 28], [x + 16, z + 28]], C.stabilo, C.tinta); d.teks(`rata-rata ${nf(1).format(m)}`, Math.max(x, 70), z + 50, C.tinta, 'center', 15, 700); } },
  kata: v => { const D = [4, 5, 5, 6, 7, 8, v.n], m = rata(D); return `Rata-rata <b>${nf(1).format(m)}</b>, median <b>${median(D)}</b>. ${v.n > 12.5 ? `Pagar atasnya 12,5, jadi ${v.n} termasuk pencilan.` : 'Tidak ada pencilan, jadi keduanya berdekatan.'}`; } }],
/* Bab 5 */
[{ ctl: [['p', 'Peluang memantul ke kanan', 50, 10, 90, 5, '%']], dur: 16, linear: true,
  gambar(g, W, H, s, p, C) { const d = pena(g, C), L = 10, N = 200, u = Math.min(W / 13, H * .5 / L), cx = W / 2, y0 = 18, dasar = H - 26, isi = Array(L + 1).fill(0), t = p * (N + 14), q = s.p / 100;
    for (let i = 0; i < L; i++) for (let j = 0; j <= i; j++) d.titik(cx + (j - i / 2) * u, y0 + (i + .6) * u, 3, C.pensil);
    const jalan = [];
    for (let i = 0; i < N; i++) { const l = t - i; if (l < 0) break; let k = 0, n = Math.min(L, Math.floor(l * L / 13)); for (let j = 0; j < n; j++) if (acakTetap[i * L + j] < q) k++; if (n >= L) isi[k]++; else { const f = l * L / 13 - n, arah = acakTetap[i * L + n] < q ? .5 : -.5; jalan.push([cx + (k - n / 2 + arah * f) * u, y0 + (n + .1 + f - Math.sin(f * 3.14) * .25) * u]); } }
    const top = y0 + (L + .8) * u, k = Math.min(9, (dasar - top) / Math.max(20, ...isi)); isi.forEach((n, i) => { const x = cx + (i - L / 2) * u; d.kotak(x - u * .42, dasar - n * k, u * .84, n * k, C.pulpen); d.teks(i, x, H - 8, C.pensil, 'center', 13); });
    d.garis([[cx - 6 * u, dasar], [cx + 6 * u, dasar]], C.pensil, 2); jalan.forEach(([x, y]) => d.titik(x, y, u * .2, C.merah)); },
  kata: v => `200 bola, masing-masing memantul 10 kali. Tidak ada yang tahu satu bola jatuh di mana, tapi tumpukannya hampir selalu memuncak di sekitar <b>${nf(1).format(v.p / 10)}</b>.` },
 { ctl: [['b', 'Barang palsu', 1, 1, 50, 1, '%'], ['t', 'Palsu yang tertangkap', 90, 50, 100, 1, '%'], ['s', 'Asli yang salah dituduh', 5, 1, 50, 1, '%']], dur: 3,
  gambar(g, W, H, s, p, C) { const d = pena(g, C), K = W > 420 ? 40 : 25, B = 1000 / K, u = Math.min((W - 24) / K, (H - 46) / B), x0 = (W - u * K) / 2, y0 = 6, palsu = Math.round(s.b * 10), kena = Math.round(palsu * s.t / 100), salah = Math.round((1000 - palsu) * s.s / 100), sapu = tahap(p, .1, .9) * K;
    const jarak = (1000 - palsu) / Math.max(1, salah); let hit = 0;
    for (let i = 0; i < 1000; i++) { const x = i % K, y = Math.floor(i / K), P = i < palsu; let al = P ? i < kena : false; if (!P) { const j = i - palsu; if (Math.floor((j + 1) / jarak + 1e-9) > hit && hit < salah) { hit++; al = true; } } const lihat = x < sapu; d.titik(x0 + (x + .5) * u, y0 + (y + .5) * u, u * .36, lihat && al ? (P ? C.merah : C.stabilo) : P && lihat ? C.kertas : C.garis, P && lihat && !al ? C.merah : null); }
    if (p > .1 && p < .9) d.garis([[x0 + sapu * u, 0], [x0 + sapu * u, y0 + B * u + 6]], C.tinta, 2.5);
    const y = H - 12; d.titik(22, y - 5, 7, C.merah); d.teks('alarm benar', 34, y, C.tinta, 'left', 14); d.titik(W / 2 - 14, y - 5, 7, C.stabilo); d.teks('alarm salah', W / 2 - 2, y, C.tinta, 'left', 14); },
  kata: v => { const a = v.b * v.t / 100 * 100, b = (100 - v.b) * v.s / 100 * 100; return `Dari 10.000 barang, ${fmt(a)} alarm benar dan ${fmt(b)} alarm salah. Kalau alarm bunyi, peluang barangnya palsu <b>${nf(1).format(a / (a + b) * 100)}%</b>.`; } }],
/* Bab 6 */
[{ ctl: [['d', 'Diameter roda', 55, 20, 80, 1, 'cm']], dur: 4,
  gambar(g, W, H, s, p, C) { const d = pena(g, C), k = (W - 70) / (80 * 3.66), D = s.d * k, r = D / 2, x0 = 30 + r, y = H * .66, a = tahap(p, .05, .95), x = x0 + a * Math.PI * D, th = a * 2 * Math.PI;
    d.garis([[14, y], [W - 14, y]], C.pensil, 2); d.garis([[x0, y], [x, y]], C.merah, 6);
    for (let i = 0; i < 4; i++) { const L = i < 3 ? D : D * (Math.PI - 3), X = x0 + i * D; if (a * Math.PI >= (i < 3 ? i + 1 : Math.PI) - .001) { d.kotak(X, y + 14, L, 24, i % 2 ? C.pulpenTipis : C.stabilo, C.tinta, 1.5); if (i < 3) d.polos('d', X + L / 2, y + 32, i % 2 ? C.tinta : C.gelap, 'center'); } }
    d.titik(x, y - r, r, C.kertas, C.tinta); for (let i = 0; i < 6; i++) { const q = th + i * Math.PI / 3; d.garis([[x, y - r], [x + Math.cos(q) * r, y - r + Math.sin(q) * r]], C.pensil, 1.5); }
    d.titik(x, y - r, 5, C.tinta); d.titik(x - Math.sin(th) * r, y - r + Math.cos(th) * r, 7, C.merah); if (a > .99) d.teks('3 diameter lebih sedikit', x0, y + 62, C.tinta, 'left', 15, 600); },
  kata: v => `Satu putaran roda ${v.d} cm menempuh <b>${fmt(Math.PI * v.d)} cm</b>. Berapa pun ukurannya, jaraknya selalu 3,14159… kali diameter. Angka itu π.` },
 { ctl: [['a', 'Sisi tegak', 3, 1, 12, .5, 'm'], ['b', 'Sisi datar', 4, 1, 12, .5, 'm']], dur: 2.4,
  gambar(g, W, H, s, p, C) { const d = pena(g, C), { a, b } = s, k = Math.min((W - 24) / (2 * a + b), (H - 24) / (a + 2 * b)), ox = (W - (2 * a + b) * k) / 2 + a * k, oy = 12 + (a + b) * k, A = [ox, oy - a * k], B = [ox + b * k, oy], e1 = tahap(p, 0, .3), e2 = tahap(p, .25, .55), e3 = tahap(p, .5, .9), c = Math.hypot(a, b);
    d.kotak(ox - a * k * e1, oy - a * k, a * k * e1, a * k, C.garis, C.pensil); d.kotak(ox, oy, b * k, b * k * e2, C.garis, C.pensil);
    d.bidang([A, [A[0] + a * k * e3, A[1] - b * k * e3], [B[0] + a * k * e3, B[1] - b * k * e3], B], C.pulpenTipis, C.pulpen);
    d.bidang([[ox, oy], A, B], C.stabilo, C.tinta); const q = Math.min(12, a * k / 4, b * k / 4); d.garis([[ox, oy - q], [ox + q, oy - q], [ox + q, oy]], C.gelap, 2);
    const t = (z, x, y, l) => { d.polos(nf(2).format(z), x, y + 6, C.tinta, 'center', Math.min(22, Math.max(14, l * k / 4)), 700); }; if (e1 > .9) t(a * a, ox - a * k / 2, oy - a * k / 2, a); if (e2 > .9) t(b * b, ox + b * k / 2, oy + b * k / 2, b); if (e3 > .9) t(c * c, (A[0] + B[0] + a * k) / 2, (A[1] + B[1] - b * k) / 2, c); },
  kata: v => `${fmt(v.a * v.a)} + ${fmt(v.b * v.b)} = ${fmt(v.a ** 2 + v.b ** 2)}, jadi sisi miringnya √${fmt(v.a ** 2 + v.b ** 2)} = <b>${fmt(Math.hypot(v.a, v.b))} m</b>.` }],
/* Bab 7 */
[{ ctl: [['x', 'Pemakaian', 12, 0, 40, 1, 'GB'], ['m', 'Paket A per GB', 1000, 500, 2000, 100, 'rp'], ['n', 'Paket B per GB', 2500, 2200, 4000, 100, 'rp']], dur: 1.8,
  gambar(g, W, H, s, p, C) { const d = pena(g, C), A = x => 50000 + s.m * x, B = x => 20000 + s.n * x, mx = Math.max(A(40), B(40)), X = x => 24 + x / 40 * (W - 48), Y = v => H - 34 - v / mx * (H - 60), e = 40 * tahap(p, 0, .9), q = 30000 / (s.n - s.m);
    d.garis([[X(0), H - 34], [X(40), H - 34]], C.pensil, 2); d.garis([[X(0), Y(A(0))], [X(e), Y(A(e))]], C.pulpen, 3.5); d.garis([[X(0), Y(B(0))], [X(e), Y(B(e))]], C.merah, 3.5);
    d.teks('Paket A', X(0) + 6, Y(A(0)) - 12, C.pulpen, 'left', 15, 700); d.teks('Paket B', X(0) + 6, Y(B(0)) + 24, C.merah, 'left', 15, 700);
    if (e >= q && q <= 40) { d.titik(X(q), Y(A(q)), 8, C.stabilo, C.tinta); d.teks(`sama di ${nf(1).format(q)} GB`, X(q), H - 12, C.tinta, 'center', 14, 700); }
    if (p > .85) { d.garis([[X(s.x), 14], [X(s.x), H - 34]], C.tinta, 1.5, [5, 5]); d.titik(X(s.x), Y(A(s.x)), 6, C.pulpen); d.titik(X(s.x), Y(B(s.x)), 6, C.merah); } },
  kata: v => { const a = 50000 + v.m * v.x, b = 20000 + v.n * v.x; return `Pemakaian ${v.x} GB: Paket A ${fmt(a, 'rp')}, Paket B ${fmt(b, 'rp')}. ${a === b ? '<b>Sama persis.</b>' : `<b>Paket ${a < b ? 'A' : 'B'} lebih hemat ${fmt(Math.abs(a - b), 'rp')}.</b>`}`; } },
 { ctl: [['p', 'Harga jual (ribuan rupiah)', 38, 5, 48, 1, '']], dur: 1.8,
  gambar(g, W, H, s, p, C) { const d = pena(g, C), X = x => 24 + x / 50 * (W - 48), Y = v => H - 34 - v / 1250 * (H - 92), R = x => x * (100 - 2 * x), t = [], e = 50 * tahap(p, 0, .85); for (let i = 0; i <= 60; i++) t.push([X(e * i / 60), Y(R(e * i / 60))]);
    d.bidang([...t, [X(e), Y(0)], [X(0), Y(0)]], C.pulpenTipis); d.garis([[X(0), Y(0)], [X(50), Y(0)]], C.pensil, 2); d.garis(t, C.pulpen, 3.5);
    if (p > .8) { d.garis([[X(25), Y(1250)], [X(25), Y(0)]], C.pensil, 1.5, [5, 5]); d.teks('puncak di Rp25 rb', X(25), H - 12, C.pensil, 'center', 14); const y = Y(R(s.p)), sl = 100 - 4 * s.p, dx = 5; d.garis([[X(s.p - dx), Y(R(s.p) - sl * dx)], [X(s.p + dx), Y(R(s.p) + sl * dx)]], C.merah, 2.5); d.titik(X(s.p), y, 10, C.stabilo, C.tinta); d.teks(juta(R(s.p) * 1000), Math.min(W - 56, Math.max(56, X(s.p) + (s.p - 25) * 2.6)), y - 30, C.tinta, 'center', 18, 700); } },
  kata: v => { const q = 100 - 2 * v.p; return `Harga ${fmt(v.p * 1000, 'rp')} laku ${q} unit, omzetnya <b>${fmt(v.p * q * 1000, 'rp')}</b>. ${v.p === 25 ? 'Ini puncaknya.' : v.p < 25 ? 'Garis merah masih menanjak: harga masih bisa dinaikkan.' : 'Garis merah menurun: harganya sudah kelewat mahal.'}`; } }],
/* Bab 8 */
[{ ctl: [['s', 'Jarak', 120, 20, 300, 10, 'km'], ['v', 'Motor', 40, 10, 100, 5, 'km/jam'], ['w', 'Mobil', 60, 10, 120, 5, 'km/jam']], dur: 5, linear: true,
  gambar(g, W, H, s, p, C) { const d = pena(g, C), y = H * .6, X = k => 30 + k * (W - 60), f = s.v / (s.v + s.w), a = Math.min(1, p * 1.12);
    d.kotak(0, y, W, 46, C.garis); for (let x = 8; x < W; x += 44) d.kotak(x, y + 21, 22, 4, C.kertas); d.garis([[X(0), y - 60], [X(0), y]], C.pensil, 2); d.garis([[X(1), y - 60], [X(1), y]], C.pensil, 2);
    d.garis([[X(0), y + 60], [X(f * a), y + 60]], C.pulpen, 6); d.garis([[X(1), y + 60], [X(1 - (1 - f) * a), y + 60]], C.merah, 6);
    const m = X(f * a) - 8, c = X(1 - (1 - f) * a) + 8, b = y + 12;
    d.titik(m - 24, b, 8, C.kertas, C.tinta); d.titik(m - 2, b, 8, C.kertas, C.tinta); d.bidang([[m - 28, b - 12], [m - 8, b - 14], [m - 4, b - 22], [m, b - 22], [m + 2, b - 6], [m - 20, b - 6]], C.pulpen); d.titik(m - 17, b - 30, 6, C.tinta); d.garis([[m - 18, b - 24], [m - 17, b - 14]], C.tinta, 6);
    d.bidang([[c, b - 2], [c + 2, b - 14], [c + 12, b - 16], [c + 20, b - 28], [c + 42, b - 28], [c + 50, b - 14], [c + 52, b - 2]], C.merah); d.bidang([[c + 16, b - 16], [c + 22, b - 24], [c + 30, b - 24], [c + 30, b - 16]], C.kertas); d.titik(c + 12, b, 7, C.kertas, C.tinta); d.titik(c + 40, b, 7, C.kertas, C.tinta);
    const jam = s.s / (s.v + s.w) * a; d.teks(`${Math.floor(jam + 1e-6)} jam ${Math.round((jam % 1) * 60) % 60} menit`, W / 2, 34, C.tinta, 'center', 24, 700); if (a >= 1) d.teks('ketemu!', X(f), y - 48, C.merah, 'center', 17, 700);
    d.teks(`${nf(0).format(s.s * f * a)} km`, X(0), y + 84, C.pulpen, 'left', 15, 700); d.teks(`${nf(0).format(s.s * (1 - f) * a)} km`, X(1), y + 84, C.merah, 'right', 15, 700); },
  kata: v => { const t = v.s / (v.v + v.w), m = Math.round(t * 60); return `Tiap jam, jarak keduanya menyusut ${v.v + v.w} km. Mereka berpapasan setelah <b>${Math.floor(m / 60)} jam ${m % 60} menit</b>, ${fmt(v.v * t)} km dari titik berangkat motor.`; } },
 { ctl: [['v', 'Kecepatan', 60, 20, 120, 5, 'km/jam'], ['r', 'Waktu reaksi', 1, .5, 3, .1, 'detik'], ['a', 'Perlambatan rem', 7, 2, 9, .5, 'm/s²']], dur: 4, linear: true,
  gambar(g, W, H, s, p, C) { const d = pena(g, C), v = s.v / 3.6, J1 = v * s.r, J2 = v * v / 2 / s.a, T = s.r + v / s.a, t = Math.min(T, p * 1.1 * T), L = Math.max(60, (J1 + J2) * 1.18), k = (W - 90) / L, x0 = 66, y = H * .5, jr = v * Math.min(t, s.r), tb = Math.max(0, t - s.r), jb = v * tb - s.a * tb * tb / 2, x = x0 + (jr + jb) * k;
    d.kotak(0, y, W, 40, C.garis); d.kotak(x0, y + 4, jr * k, 14, C.merah); d.kotak(x0 + jr * k, y + 4, jb * k, 14, C.pulpen);
    const b = y - 2; d.bidang([[x, b - 4], [x - 2, b - 16], [x - 12, b - 18], [x - 21, b - 32], [x - 44, b - 32], [x - 52, b - 16], [x - 54, b - 4]], tb > 0 ? C.pulpen : C.merah); d.bidang([[x - 17, b - 18], [x - 23, b - 27], [x - 31, b - 27], [x - 31, b - 18]], C.kertas); d.titik(x - 13, b, 7.5, C.kertas, C.tinta); d.titik(x - 42, b, 7.5, C.kertas, C.tinta); if (tb > 0) d.kotak(x - 56, b - 14, 4, 6, C.merah);
    for (let m = 0; m <= L; m += L > 150 ? 50 : L > 80 ? 20 : 10) { d.garis([[x0 + m * k, y + 40], [x0 + m * k, y + 48]], C.pensil, 2); d.teks(m + ' m', x0 + m * k, y + 65, C.pensil, 'center', 13); }
    d.teks(`${nf(0).format((v - s.a * tb) * 3.6)} km/jam`, 20, 36, C.tinta, 'left', 24, 700); d.kotak(20, y + 88, 14, 14, C.merah); d.teks(`reaksi ${nf(1).format(jr)} m`, 41, y + 101, C.tinta, 'left', 15); d.kotak(W / 2, y + 88, 14, 14, C.pulpen); d.teks(`rem ${nf(1).format(jb)} m`, W / 2 + 21, y + 101, C.tinta, 'left', 15); },
  kata: v => { const k = v.v / 3.6, t = k * v.r + k * k / 2 / v.a; return `Dari ${v.v} km/jam, mobil baru berhenti setelah <b>${nf(1).format(t)} m</b>, kira-kira ${nf(0).format(t / 4.5)} panjang mobil.`; } }],
/* Bab 9 */
[{ ctl: [['n', 'Lipatan', 10, 1, 42, 1, 'kali']], dur: 2,
  gambar(g, W, H, s, p, C) { const d = pena(g, C), n = Math.max(1, Math.round(s.n * tahap(p, 0, 1))), m = Math.min(n, 12), w = (W - 40) / 12, b = H - 34; d.garis([[14, b], [W - 14, b]], C.pensil, 2);
    for (let i = 0; i < m; i++) { const k = n - m + i + 1, h = (H - 92) * 2 ** (k - n); d.kotak(20 + (12 - m + i) * w + 3, b - Math.max(1.5, h), w - 6, Math.max(1.5, h), k === n ? C.merah : C.pulpen); d.teks(k, 20 + (12 - m + i + .5) * w, H - 12, C.pensil, 'center', 13); }
    d.teks(tebal(n), 20, 40, C.tinta, 'left', 26, 700); d.teks(`${fmt(2 ** n)} lapis`, 20, 62, C.pensil, 'left', 15); },
  kata: v => { const m = 1e-4 * 2 ** v.n, b = [[3.844e8, 'lebih jauh dari jarak rata-rata ke Bulan'], [8849, 'lebih tinggi dari Everest'], [132, 'lebih tinggi dari Monas'], [1.65, 'setinggi orang dewasa atau lebih'], [.1, 'setebal kamus'], [0, 'masih bisa dipegang']].find(x => m >= x[0])[1]; return `Kertas 0,1 mm dilipat ${v.n} kali tebalnya <b>${tebal(v.n)}</b>, ${b}. Batang terakhir selalu lebih tinggi dari gabungan semua batang sebelumnya.`; } },
 { ctl: [['r', 'Laju per tahun', 8, 2, 30, .5, '%']], dur: 2.2,
  gambar(g, W, H, s, p, C) { const d = pena(g, C), r = s.r / 100, T = Math.log(2) / Math.log(1 + r), M = T * 1.35, X = t => 24 + t / M * (W - 48), Y = v => H - 50 - (v - .6) / 2 * (H - 80), t = [], e = M * tahap(p, 0, .8); for (let i = 0; i <= 50; i++) t.push([X(e * i / 50), Y((1 + r) ** (e * i / 50))]);
    const b = Y(.6); d.garis([[X(0), b], [X(M), b]], C.pensil, 2); [[1, 'awal'], [2, 'dua kali lipat']].forEach(([v, n]) => { d.garis([[X(0), Y(v)], [X(M), Y(v)]], C.pensil, 1.5, [5, 5]); d.teks(n, X(0), Y(v) + (v === 1 ? 20 : -8), C.pensil, 'left', 14); });
    d.garis(t, C.pulpen, 3.5); if (e >= T) { d.garis([[X(T), Y(2)], [X(T), b]], C.pulpen, 2); d.titik(X(T), Y(2), 7, C.pulpen); }
    if (p > .8) { const q = 72 / s.r, dekat = X(q) >= X(T); d.garis([[X(q), Y(1.5)], [X(q), b]], C.merah, 2.5, [6, 4]); d.teks(`persisnya ${nf(1).format(T)}`, X(T), b + 20, C.pulpen, 'center', 15, 700); d.teks(`72 ÷ ${nf(1).format(s.r)} = ${nf(1).format(q)}`, X(q), b + 40, C.merah, 'center', 15, 700); } },
  kata: v => { const T = Math.log(2) / Math.log(1 + v.r / 100), q = 72 / v.r; return `Laju ${fmt(v.r)}%: jalan pintasnya <b>${nf(1).format(q)} tahun</b>, persisnya ${nf(1).format(T)} tahun. Meleset ${nf(1).format(Math.abs(q - T) / T * 100)}%.`; } }],
/* Bab 10 */
[{ ctl: [['a', 'Angka bulat', 10, 6, 14, 1, ''], ['b', 'Jarak', 3, 1, 5, 1, '']], dur: 3.4,
  gambar(g, W, H, s, p, C) { const d = pena(g, C), { a, b } = s, k = Math.min((W - 30) / (a + b), (H - 74) / a), x0 = (W - (a + b) * k) / 2, y0 = 20, e0 = tahap(p, .1, .3), e = tahap(p, .4, .85);
    d.kotak(x0, y0 + b * k, a * k, (a - b) * k, C.pulpen);
    if (e0 < 1) { g.globalAlpha = 1 - e0; d.kotak(x0 + (a - b) * k, y0, b * k, b * k, C.pulpen); g.globalAlpha = 1; } d.kotak(x0 + (a - b) * k, y0, b * k, b * k, null, C.merah, 2);
    const cx = x0 + (a - b) / 2 * k, cy = y0 + b / 2 * k, tx = x0 + (a + b / 2) * k, ty = y0 + (b + (a - b) / 2) * k; g.save(); g.translate(cx + (tx - cx) * e, cy + (ty - cy) * e - Math.sin(e * 3.14) * 14); g.rotate(e * Math.PI / 2); d.kotak(-(a - b) / 2 * k, -b / 2 * k, (a - b) * k, b * k, C.stabilo, C.tinta, 2); g.restore();
    if (e0 > .5) d.polos('b²', x0 + (a - b / 2) * k, y0 + b / 2 * k + 6, C.merah, 'center', 16, 700);
    if (e > .95) { const y = y0 + a * k + 24; d.teks(`${Math.round(a + b)} lebar, ${Math.round(a - b)} tinggi`, W / 2, y + 8, C.tinta, 'center', 17, 700); } else d.teks(`persegi ${Math.round(a)} × ${Math.round(a)}, dipotong ${Math.round(b)} × ${Math.round(b)}`, W / 2, y0 + a * k + 32, C.tinta, 'center', 15); },
  kata: v => `${v.a}² − ${v.b}² = ${v.a * v.a} − ${v.b * v.b} = <b>${v.a * v.a - v.b * v.b}</b>, sama dengan ${v.a + v.b} × ${v.a - v.b}. Potongannya cuma dipindah, luasnya tidak berubah.` },
 { ctl: [['j', 'Layar per hari', 3, .5, 10, .5, 'jam'], ['b', 'Waktu baca satu buku', 8, 3, 20, 1, 'jam']], dur: 2.6,
  gambar(g, W, H, s, p, C) { const d = pena(g, C), K = W > 420 ? 37 : 25, B = Math.ceil(365 / K), u = Math.min((W - 24) / K, H * .5 / B), x0 = (W - u * K) / 2, y0 = 34, hari = s.j * 365 / 24 * tahap(p, 0, .6); d.teks(`${nf(0).format(hari)} dari 365 hari, 24 jam penuh`, x0, 22, C.merah, 'left', 16, 700);
    for (let i = 0; i < 365; i++) { const f = Math.min(1, Math.max(0, hari - i)), x = x0 + i % K * u, y = y0 + Math.floor(i / K) * u; d.kotak(x + 1, y + 1, u - 2, u - 2, C.kertas, C.garis, 1); if (f) d.kotak(x + 1, y + 1, (u - 2) * f, u - 2, C.merah); }
    const n = Math.round(s.j * 365 / s.b * tahap(p, .45, 1)), y = H - 16, R = y - (y0 + B * u) - 46; d.teks(`setara ${n} buku`, x0, y0 + B * u + 28, C.pulpen, 'left', 16, 700); d.garis([[x0, y], [x0 + u * K, y]], C.tinta, 4); const w = Math.min(9, u * K / Math.max(1, n)); for (let i = 0; i < n; i++) { const h = R * (.72 + acakTetap[i] * .28); d.kotak(x0 + i * w, y - h - 2, Math.max(.8, w - 1), h, [C.pulpen, C.stabilo, C.merah, C.pensil][Math.floor(acakTetap[i + 900] * 4)]); } },
  kata: v => { const t = v.j * 365; return `${fmt(v.j)} jam × 365 = ${fmt(t)} jam setahun, atau <b>${nf(0).format(t / 24)} hari penuh</b>. Setara membaca ${nf(0).format(t / v.b)} buku.`; } }]
];
function tebal(n) { const m = 1e-4 * 2 ** n; return m >= 1000 ? nf(m > 1e5 ? 0 : 1).format(m / 1000) + ' km' : m >= 1 ? nf(1).format(m) + ' m' : m >= .01 ? nf(1).format(m * 100) + ' cm' : nf(1).format(m * 1000) + ' mm'; }

/* mesin: memasang simulasi ke elemen */
const tenang = matchMedia('(prefers-reduced-motion:reduce)');
function warna() { const e = document.createElement('i'), C = {}; document.body.append(e); for (const k of ['kertas', 'tinta', 'pulpen', 'merah', 'pensil', 'stabilo', 'garis', 'pulpen-tipis', 'merah-tipis', 'gelap']) { e.style.color = `var(--${k})`; C[k.replace(/-(.)/, (_, c) => c.toUpperCase())] = getComputedStyle(e).color; } e.remove(); return C; }
function pasangSim(el, def, id) {
  el.innerHTML = `<div class="layar"><canvas role="img" aria-label="Simulasi, penjelasannya ada di bawah gambar"></canvas></div><p class="kata" aria-live="polite"></p>${def.tarik ? `<p class="kecil">${def.tarik}</p>` : ''}<div class="geser">${def.ctl.map(([k, n, a, mn, mx, st]) => `<label for="${id}-${k}"><span>${n}</span><output></output><input type="range" id="${id}-${k}" data-k="${k}" min="${mn}" max="${mx}" step="${st}" value="${a}"></label>`).join('')}</div><button type="button" class="putar">Putar ulang animasi</button>`;
  const cv = el.querySelector('canvas'), g = cv.getContext('2d'), kata = el.querySelector('.kata'), v = {}, s = {}; let D = def.mulai?.(), C = warna(), t0 = performance.now(), W = 0, H = 0, jalan = 0, p = 0, hidup = true;
  const label = () => { el.querySelectorAll('input').forEach((i, n) => { const c = def.ctl[n]; v[c[0]] = +i.value; i.previousElementSibling.textContent = fmt(+i.value, c[6]); i.style.setProperty('--isi', (i.value - i.min) / (i.max - i.min) * 100 + '%'); }); kata.innerHTML = def.kata(v, D); };
  label(); Object.assign(s, v);
  const ukur = () => { const r = cv.parentElement.clientWidth; if (!r) return; W = r; H = Math.round(Math.min(420, Math.max(300, r * .72))); const q = Math.min(2, devicePixelRatio || 1); cv.width = W * q; cv.height = H * q; cv.style.height = H + 'px'; g.setTransform(q, 0, 0, q, 0, 0); minta(); };
  const minta = () => { if (!jalan && hidup) jalan = requestAnimationFrame(bingkai); };
  function bingkai(t) { jalan = 0; if (!cv.isConnected) { hidup = false; ro.disconnect(); return; } p = tenang.matches ? 1 : Math.min(1, Math.max(0, (t - t0) / 1000 / def.dur)); let beda = false; for (const k in v) { const d = v[k] - s[k], r = def.ctl.find(c => c[0] === k); if (tenang.matches || Math.abs(d) < (r[4] - r[3]) * .001) s[k] = v[k]; else { s[k] += d * .2; beda = true; } } g.clearRect(0, 0, W, H); def.gambar(g, W, H, s, p, C, D); if (p < 1 || beda) minta(); }
  el.addEventListener('input', () => { label(); minta(); });
  el.querySelector('.putar').onclick = () => { t0 = performance.now(); if (def.mulai) { D = def.mulai(); label(); } minta(); };
  if (def.sentuh) { cv.classList.add('tarik'); const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }; cv.onpointerdown = e => { if (def.sentuh(D, ...pos(e), W, H, 'turun')) { cv.setPointerCapture(e.pointerId); minta(); } }; cv.onpointermove = e => { if (def.sentuh(D, ...pos(e), W, H, 'gerak')) { label(); minta(); } }; cv.onpointerup = cv.onpointercancel = () => { def.sentuh(D, 0, 0, W, H, 'lepas'); minta(); }; }
  const ro = new ResizeObserver(ukur); ro.observe(cv.parentElement);
  el.segarkan = () => { C = warna(); minta(); }; document.fonts?.ready.then(minta);
  el.mulai = () => { t0 = performance.now(); minta(); };
}

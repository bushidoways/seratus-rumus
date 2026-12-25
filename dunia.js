/* Dunia di balik halaman: tema, udara tiap bab, simbol yang melayang, langit sampul, dan kilau kaca. */
const Dunia = (() => {
  const akar = document.documentElement, tenang = matchMedia('(prefers-reduced-motion:reduce)'), hp = matchMedia('(pointer:coarse)').matches;
  const gelap = () => akar.dataset.tema === 'malem';

  /* warna udara dan simbol untuk tiap bab; bab 0 = sampul dan halaman umum */
  const UDARA = [['#c75f3a', '#d4a550'], ['#d4a550', '#c75f3a'], ['#8a9a58', '#d4a550'], ['#c9704a', '#8d6b9a'], ['#4f8596', '#d4a550'], ['#8d6b9a', '#c75f3a'], ['#6f8f5a', '#4f8596'], ['#4f8596', '#8d6b9a'], ['#d98a3a', '#4f8596'], ['#7f9455', '#c75f3a'], ['#b5607a', '#d4a550']];
  const SIMBOL = ['π ∑ √ x² % ÷ ∞ ½', '% ÷ ½ 25% ¼ : 100', 'Rp 6% + 12× 1,06ⁿ', 'Rp 40% − = 75rb ×', 'x̄ σ ∑ n Q₁ Q₃ y', '⅙ P 50% n! 1−p ½', 'π r² 3 4 5 √ a² m³', 'x y a² = 2ⁿ −b mx+c', 'v² m/s km kWh s/t', '2ⁿ ×2 log ½ 72 k³ ∞', '≈ 10² ÷ 100 a²−b² ×3'].map(s => s.split(' '));

  const cv = document.getElementById('dunia'), g = cv.getContext('2d');
  let W = 0, H = 0, bab = 0, kamera = 0, kameraKe = 0, mx = .5, my = .5, hx = .5, hy = .5, warna = '120,92,58', pekat = .17, percik = [], lalu = 0, sapuan = -1e4;
  const acak = (a, b) => a + Math.random() * (b - a);
  const G = Array.from({ length: hp ? 17 : 30 }, (_, i) => ({ x: Math.random(), y: Math.random(), z: .25 + .75 * (i / 30) ** 1.5 + Math.random() * .12, r: acak(-.35, .35), v: acak(.15, .5), f: Math.random() * 7, t: SIMBOL[0][i % 8], ke: null, a: 1 }));
  const ukur = () => { const q = hp ? 1 : Math.min(1.5, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * q; cv.height = H * q; g.setTransform(q, 0, 0, q, 0, 0); };
  const bacaWarna = () => { const c = getComputedStyle(akar); warna = c.getPropertyValue('--glif').trim() || warna; pekat = (+c.getPropertyValue('--pekat') || pekat) * (hp || innerWidth < 700 ? .8 : 1); };

  function lukis(t) {
    g.clearRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle';
    const L = W * 1.4, s = t / 1000, gulir = scrollY, titik = [];
    for (const p of G) {
      if (p.ke) { p.a -= .05; if (p.a <= 0) { p.t = p.ke; p.ke = null; } } else if (p.a < 1) p.a += .04;
      const x = ((p.x * L - kamera * p.z * 260 + Math.sin(s * p.v * .6 + p.f) * 18) % L + L) % L - W * .2 + (hx - .5) * -60 * p.z, tinggi = H * 1.2, y = ((p.y * tinggi - gulir * p.z * .22 - s * p.v * 7) % tinggi + tinggi) % tinggi - H * .1 + (hy - .5) * -40 * p.z;
      g.save(); g.translate(x, y); g.rotate(p.r + Math.sin(s * p.v * .5 + p.f) * .12); g.font = `italic 400 ${16 + p.z * p.z * 118}px "Instrument Serif", Georgia, serif`; g.fillStyle = `rgba(${warna},${pekat * (.45 + p.z * .55) * Math.max(0, p.a)})`; g.fillText(p.t, 0, 0); g.restore();
      if (p.z < .55) titik.push([x, y]);
    }
    g.lineWidth = 1; for (let i = 0; i < titik.length; i++) for (let j = i + 1; j < titik.length; j++) { const d = Math.hypot(titik[i][0] - titik[j][0], titik[i][1] - titik[j][1]); if (d < 210) { g.strokeStyle = `rgba(${warna},${.13 * (1 - d / 210)})`; g.beginPath(); g.moveTo(...titik[i]); g.lineTo(...titik[j]); g.stroke(); } }
  }
  /* percikan digambar di kanvas sendiri supaya tampil di atas halaman */
  let pc, pg;
  function ledak(x, y) {
    if (tenang.matches) return; navigator.vibrate?.(12);
    if (!pc) { pc = document.createElement('canvas'); pc.setAttribute('aria-hidden', 'true'); pc.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:7;pointer-events:none'; document.body.append(pc); pg = pc.getContext('2d'); }
    pc.width = innerWidth; pc.height = innerHeight; const c = getComputedStyle(akar), w = ['--aksen', '--pulpen', '--stabilo'].map(k => c.getPropertyValue(k).trim());
    for (let i = 0; i < 34; i++) { const a = acak(-2.9, -.25), v = acak(4, 13); percik.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: acak(-1, 1), vr: acak(-.12, .12), l: 1, u: acak(16, 38), t: SIMBOL[bab][i % SIMBOL[bab].length], w: w[i % 3] }); }
  }
  const gerakPercik = () => { if (!pg || !percik.length) return; pg.clearRect(0, 0, pc.width, pc.height); for (const p of percik) { p.x += p.vx; p.y += p.vy; p.vy += .32; p.vx *= .985; p.r += p.vr; p.l -= .014; pg.save(); pg.globalAlpha = Math.max(0, Math.min(1, p.l * 1.6)); pg.translate(p.x, p.y); pg.rotate(p.r); pg.font = `italic 400 ${p.u}px "Instrument Serif", Georgia, serif`; pg.fillStyle = p.w; pg.fillText(p.t, 0, 0); pg.restore(); } percik = percik.filter(p => p.l > 0); if (!percik.length) pg.clearRect(0, 0, pc.width, pc.height); };

  function putar(t) {
    if (tenang.matches) return; requestAnimationFrame(putar); if (document.hidden) return; gerakPercik();
    if (t - lalu < (hp ? 33 : 15)) return; lalu = t;
    kamera += (kameraKe - kamera) * .045; hx += (mx - hx) * .06; hy += (my - hy) * .06;
    akar.style.setProperty('--px', ((hx - .5) * 2).toFixed(3)); akar.style.setProperty('--py', ((hy - .5) * 2).toFixed(3));
    lukis(t);
  }
  const sekali = () => { if (tenang.matches) { kamera = kameraKe; G.forEach(p => { if (p.ke) { p.t = p.ke; p.ke = null; } p.a = 1; }); lukis(4000); } };
  addEventListener('resize', () => { ukur(); sekali(); });
  if (!hp) addEventListener('pointermove', e => { mx = e.clientX / innerWidth; my = e.clientY / innerHeight; const k = e.target.closest?.('.kaca'); if (k) { const r = k.getBoundingClientRect(); k.style.setProperty('--gx', e.clientX - r.left + 'px'); k.style.setProperty('--gy', e.clientY - r.top + 'px'); } }, { passive: true });
  tenang.addEventListener('change', () => { sekali(); requestAnimationFrame(putar); });

  /* pindah halaman = kamera bergeser, udara dan simbol berganti mengikuti bab */
  function ke(halaman, b) {
    kameraKe = halaman; if (b !== bab) { bab = b; akar.style.setProperty('--l1', UDARA[b][0]); akar.style.setProperty('--l2', UDARA[b][1]); G.forEach((p, i) => { p.ke = SIMBOL[b][i % SIMBOL[b].length]; }); } sekali();
  }

  /* tema: menyebar dari tombol yang ditekan */
  const meta = document.head.appendChild(Object.assign(document.createElement('meta'), { name: 'theme-color' }));
  const tandai = () => { document.querySelectorAll('[data-tset]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tset === akar.dataset.tema)); meta.content = gelap() ? '#131009' : '#f2ecdf'; bacaWarna(); sekali(); document.querySelectorAll('.sim').forEach(s => s.segarkan?.()); };
  function tema(nama, x, y) {
    if (nama === akar.dataset.tema) return; const ganti = () => { akar.dataset.tema = nama; try { localStorage.setItem('nang-theme', nama); } catch {} tandai(); };
    if (tenang.matches || !document.startViewTransition) return ganti();
    sapuan = performance.now(); /* langit sampul langsung ke tema baru, sapuannya yang menganimasikan */
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 30, v = document.startViewTransition(ganti);
    v.ready.then(() => akar.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 850, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
  }
  document.querySelectorAll('[data-tset]').forEach(b => b.onclick = () => { const r = b.getBoundingClientRect(); tema(b.dataset.tset, r.left + r.width / 2, r.top + r.height / 2); });

  /* langit sampul */
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), campur = (a, b, k) => { a = hex(a); b = hex(b); return a.map((v, i) => Math.round(v + (b[i] - v) * k)); }, rgb = (c, a = 1) => `rgba(${c.join()},${a})`;
  const bintang = Array.from({ length: 110 }, () => [Math.random(), Math.random() ** 1.4, Math.random() * 1.5 + .4, Math.random() * 7]);
  const LAUT = [['#dd9a68', '#33405f'], ['#cc7c4c', '#28324d'], ['#b15f38', '#1f263b'], ['#8c4528', '#181c2b'], ['#5e2e1b', '#11131b']];
  function langit(c) {
    const q = c.getContext('2d'); let w = 0, h = 0, k = gelap() ? 1 : 0, f = 1, fk = 1, ax = .5, ay = .5, t0 = performance.now(), akhir = 0;
    const ro = new ResizeObserver(() => { const d = Math.min(hp ? 1.5 : 2, devicePixelRatio || 1); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; q.setTransform(d, 0, 0, d, 0, 0); if (tenang.matches) gambar(t0 + 5200); }); ro.observe(c);
    c.onpointermove = e => { if (w) fk = .7 + Math.min(1, Math.max(0, e.offsetX / w)) * 1.3; };
    const mo = new MutationObserver(() => { if (tenang.matches) gambar(t0 + 5200); }); mo.observe(akar, { attributes: true, attributeFilter: ['data-tema'] });
    function gambar(t) {
      if (!c.isConnected && t > t0 + 400) { ro.disconnect(); mo.disconnect(); return; }
      if (!tenang.matches) { requestAnimationFrame(gambar); if (hp && t - akhir < 24) return; akhir = t; } else k = gelap() ? 1 : 0;
      if (!w) return; k = t - sapuan < 900 ? +gelap() : k + (gelap() - k) * .045; f += (fk - f) * .05; ax += (hx - ax) * .2; ay += (hy - ay) * .2;
      const s = (t - t0) / 1000, a = s * .62 + .7, sempit = w < 700, R = Math.min(h * (sempit ? .125 : .175), w * .2, 180), cx = w * (sempit ? .7 : .73) - (ax - .5) * 16, lautY = h * (sempit ? .76 : .7), cy = lautY - R * .32 + (1 - tahap(s, 0, 1.8)) * R * 1.6 * (tenang.matches ? 0 : 1);
      const lg = q.createLinearGradient(0, 0, 0, lautY); [[0, '#f6ead2', '#0d101b'], [.5, '#f3d3a4', '#1a1f35'], [1, '#e59a62', '#4a3040']].forEach(([p, x, y]) => lg.addColorStop(p, rgb(campur(x, y, k)))); q.fillStyle = lg; q.fillRect(0, 0, w, h);
      if (k > .02) for (const [x, y, r, o] of bintang) { q.globalAlpha = k * (.35 + .5 * Math.abs(Math.sin(s * .8 + o))); q.fillStyle = '#f6e9cd'; q.beginPath(); q.arc(x * w - (ax - .5) * 8, y * lautY, r, 0, 7); q.fill(); } q.globalAlpha = 1;
      const cahaya = q.createRadialGradient(cx, cy, R * .4, cx, cy, R * 3.4); cahaya.addColorStop(0, rgb(campur('#ffe2a6', '#c9d2ea', k), .75 - k * .4)); cahaya.addColorStop(1, rgb(campur('#ffcf8a', '#8c9cc8', k), 0)); q.fillStyle = cahaya; q.fillRect(0, 0, w, h);
      const cakram = q.createLinearGradient(0, cy - R, 0, cy + R); cakram.addColorStop(0, rgb(campur('#ffd778', '#f7efdc', k))); cakram.addColorStop(1, rgb(campur('#e0673a', '#cfc6b4', k))); q.fillStyle = cakram; q.beginPath(); q.arc(cx, cy, R, 0, 7); q.fill();
      if (k > .02) { q.globalAlpha = k * .22; q.fillStyle = '#8f8878'; for (const [x, y, r] of [[-.4, -.45, .2], [.25, -.6, .11], [.45, -.1, .17], [-.05, -.12, .1]]) { q.beginPath(); q.arc(cx + x * R, cy + y * R, r * R, 0, 7); q.fill(); } q.globalAlpha = 1; }
      LAUT.forEach(([x, y], i) => { const z = i / 4, y0 = lautY + z ** 1.25 * (h - lautY) * .82, am = 5 + i * 5.5, pj = (.9 + i * .28) / 100, gx = (ax - .5) * (12 + i * 22) + kamera * 30; q.beginPath(); q.moveTo(0, h); for (let u = 0; u <= w + 8; u += 8) q.lineTo(u, y0 + Math.sin((u + gx) * pj * f + s * (.5 + i * .17) * (i % 2 ? -1 : 1) + i) * am + Math.sin((u + gx) * pj * 2.3 - s * .5) * am * .25); q.lineTo(w, h); q.closePath(); q.fillStyle = rgb(campur(x, y, k)); q.fill();
        if (i < 4) { q.fillStyle = rgb(campur('#ffdf9b', '#e8e2d2', k), .5 - i * .1); for (let j = 0; j < 7; j++) { const yy = y0 + am + 6 + j * (7 + i * 3), l = R * (.75 - j * .07) * (.6 + .4 * Math.sin(s * 1.7 + j * 1.9 + i)); q.fillRect(cx - l / 2 + Math.sin(s * 1.1 + j + i * 2) * 9, yy, l, 1.6 + i * .5); } } });
      /* lingkaran satuan: jari-jari berputar, tingginya menggambar gelombang ke kiri */
      const px = cx + Math.cos(a) * R, py = cy - Math.sin(a) * R, x0 = cx - R * 1.3, tinta = rgb(campur('#fffaf0', '#fff3dc', k)), G2 = (p, l, putus) => { q.lineWidth = l; q.setLineDash(putus || []); q.beginPath(); p.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.stroke(); q.setLineDash([]); };
      q.strokeStyle = tinta; q.lineCap = 'round'; q.globalAlpha = .55; G2([[cx - R * 1.3, cy], [cx + R * 1.3, cy]], 1.5); q.globalAlpha = .9; q.lineWidth = 2; q.beginPath(); q.arc(cx, cy, R, 0, 7); q.stroke(); q.fillStyle = 'rgba(120,45,15,.22)'; q.beginPath(); q.moveTo(cx, cy); q.lineTo(px, cy); q.lineTo(px, py); q.fill(); q.strokeStyle = '#7d2c10'; G2([[px, cy], [px, py]], 3); q.strokeStyle = tinta; G2([[cx, cy], [px, py]], 3); q.globalAlpha = .8; G2([[px, py], [x0, py]], 1.5, [3, 6]);
      const garisan = []; for (let u = 0; u <= x0; u += 4) garisan.push([x0 - u, cy - Math.sin(a - u / R * f) * R]); const gg = q.createLinearGradient(0, 0, x0, 0); gg.addColorStop(0, 'rgba(255,250,240,0)'); gg.addColorStop(sempit ? .1 : .64, 'rgba(255,250,240,0)'); gg.addColorStop(sempit ? .5 : .88, 'rgba(255,250,240,.85)'); gg.addColorStop(1, '#fffaf0'); q.strokeStyle = gg; q.globalAlpha = 1; if (sempit) { q.save(); q.beginPath(); q.rect(0, cy - R * 1.1, w, R * 2.4); q.clip(); } G2(garisan, 3.5); if (sempit) q.restore(); q.fillStyle = '#fffaf0'; for (const x of [px, x0]) { q.beginPath(); q.arc(x, py, 7, 0, 7); q.fill(); }
    }
    requestAnimationFrame(gambar);
  }

  /* lensa: peta pergeseran piksel mengikuti lengkung tepi kapsul. Hanya Chromium di desktop yang mendukung filter SVG di backdrop. */
  function lensa(el, n) {
    const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'); svg.setAttribute('aria-hidden', 'true'); svg.style.cssText = 'position:absolute;width:0;height:0'; document.body.append(svg);
    const buat = () => { const w = el.offsetWidth, h = el.offsetHeight; if (!w) return; const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = w; c.height = h; const d = x.createImageData(w, h), r = h / 2, tepi = Math.min(17, r * .7);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const px = i + .5, py = j + .5, qx = Math.max(r - px, px - (w - r), 0) * (px < r ? -1 : 1), qy = py - r, l = Math.hypot(qx, qy) || 1, m = Math.max(0, 1 - (r - l) / tepi) ** 2, o = (j * w + i) * 4; d.data[o] = 128 - qx / l * m * 127; d.data[o + 1] = 128 - qy / l * m * 127; d.data[o + 2] = 128; d.data[o + 3] = 255; }
      x.putImageData(d, 0, 0); svg.innerHTML = `<filter id="lensa${n}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" result="p"/><feDisplacementMap in="SourceGraphic" in2="p" scale="46" xChannelSelector="R" yChannelSelector="G"/></filter>`; el.style.setProperty('--lensa', `url(#lensa${n})`); el.classList.add('lensa'); };
    const lo = new ResizeObserver(buat); lo.observe(el);
  }
  if (!hp && navigator.userAgentData?.brands.some(b => b.brand === 'Chromium') && !matchMedia('(prefers-reduced-transparency:reduce),(prefers-contrast:more)').matches) document.querySelectorAll('#atas .kaca, #bawah .kaca').forEach(lensa);

  ukur(); tandai(); document.fonts?.ready.then(sekali); requestAnimationFrame(putar);
  return { ke, ledak, langit };
})();

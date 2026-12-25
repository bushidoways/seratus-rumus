/* Pembaca buku: halaman, balik halaman, kalkulator rumus, latihan, kartu, kemajuan. */
{
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const buku = $('#buku'), KUNCI = 'seratus-rumus-1';
const simpan = { paham: {}, benar: {}, proyek: {}, hal: '' };
try { Object.assign(simpan, JSON.parse(localStorage.getItem(KUNCI) || '{}')); } catch {}
const catat = () => { try { localStorage.setItem(KUNCI, JSON.stringify(simpan)); } catch {} };
const tex = (el, s) => { if (window.katex) katex.render(s, el, { displayMode: true, throwOnError: false }); else el.textContent = s.replace(/\\d?frac\{(.*?)\}\{(.*?)\}/g, '($1) ÷ ($2)').replace(/\\text\{(.*?)\}/g, '$1').replace(/\\times/g, '×').replace(/[\\{}]/g, ''); };
/* rumus yang kepanjangan dikecilkan sedikit; sisanya bisa digeser */
const pas = el => { el.style.fontSize = ''; const w = el.clientWidth, x = el.scrollWidth; if (w && x > w) el.style.fontSize = Math.max(.68, w / x * .98) * parseFloat(getComputedStyle(el).fontSize) + 'px'; };
const tulis = (n, u) => nf(u === 'rp' ? 0 : 4).format(n);
const isiPola = (r, f) => r.pola.replace(/@([A-Za-z])/g, (_, k) => `{${f(r.vars.find(v => v.k === k))}}`);
const texKata = r => isiPola(r, v => v.nama.length < 2 ? v.nama : `\\text{${v.nama}}`);
const texAngka = (r, v, pegang) => r.texAngka ? r.texAngka(v) : isiPola(r, q => { const t = tx(v[q.k], q.u); return q.k === pegang ? `\\textcolor{#cf6236}{${t}}` : t; });
const hasil = (r, v) => { try { const x = r.hitung(v); return typeof x === 'number' && !isFinite(x) ? 'tidak bisa dihitung' : fmt(x, r.satuan); } catch { return 'tidak bisa dihitung'; } };

/* baca jawaban gaya Indonesia maupun Inggris: 192.000 / 192000 / 6,5 / 6.5 */
const baca = s => { s = s.replace(/rp|[^\d.,\-−]/gi, '').replace('−', '-'); if (!/\d/.test(s)) return []; const id = +s.replace(/\./g, '').replace(',', '.'), en = +s.replace(/,/g, ''); return [id, en].filter(isFinite); };
const cocok = (s, a, tol = .01) => baca(s).some(x => Math.abs(x - a) <= Math.abs(a) * tol + 1e-9);
const centang = '<svg viewBox="0 0 48 40" aria-hidden="true"><path d="M5 22l12 13L43 5"/></svg>';

/* daftar halaman */
const HAL = [{ id: 'sampul', nama: 'Sampul', buat: sampul }, { id: 'cara-pakai', nama: 'Cara pakai', buat: caraPakai }, { id: 'daftar-isi', nama: 'Daftar isi', buat: daftarIsi },
  ...BAB.flatMap((b, i) => [['', 'Pembuka', pembuka], ['-rumus', 'Rumus', daftarRumus], ['-bedah', 'Bedah', bedah], ['-latihan', 'Latihan', latihan]].map(([x, n, f]) => ({ id: `bab-${i + 1}${x}`, nama: `Bab ${i + 1}: ${n}`, buat: el => f(el, b, i) }))),
  { id: 'kartu', nama: 'Kartu hafalan', buat: kartu }, { id: 'proyek', nama: 'Proyek akhir', buat: proyek }];
let kini = -1;

function sampul(el) {
  const lanjut = HAL.findIndex(h => h.id === simpan.hal);
  el.innerHTML = `<section class="sampul"><canvas aria-hidden="true"></canvas><div class="isi"><h1 aria-label="Seratus rumus matematika paling berguna dalam kehidupan">${'Seratus rumus matematika paling berguna dalam kehidupan'.split(' ').map((k, n) => `<span aria-hidden="true"><i style="--n:${n}">${k}</i></span>`).join(' ')}</h1><p>Buku yang bisa digeser, diputar, dan dihitung ulang. Sepuluh bab, dua puluh simulasi, semuanya bisa dicoba pakai angkamu sendiri.</p><div class="aksi"><button type="button" class="utama" data-ke="${lanjut > 0 ? simpan.hal : 'cara-pakai'}">${lanjut > 0 ? 'Lanjut: ' + HAL[lanjut].nama : 'Buka buku'}</button><button type="button" class="kaca" data-ke="daftar-isi">Lihat daftar isi</button><button type="button" class="kaca" data-pasang>Pasang di perangkat</button></div></div></section>`;
  Dunia.langit($('canvas', el));
}
function caraPakai(el) {
  el.innerHTML = `<section class="isi"><div class="kepala"><h2>Satu bab selesai dalam tiga malam</h2><p>Dengan 30–45 menit per malam, seratus rumus ini tuntas dalam 30 malam. Bekalnya cuma buku ini dan rasa penasaran.</p></div>
  <ol class="langkah"><li><h3>Malam pertama, pahami</h3><p>Mainkan simulasi pembuka, lalu baca sepuluh rumusnya. Baca logikanya dulu, baru rumusnya. Jelaskan ulang tiga rumus pakai kata-katamu sendiri.</p></li><li><h3>Malam kedua, hitung</h3><p>Kerjakan tiga soal latihan tanpa melihat contoh. Lanjutkan dengan soal acak sampai lima kali benar berturut-turut.</p></li><li><h3>Malam ketiga, pakai</h3><p>Buka lagi satu rumus dan geser angkanya ke angka dari hidupmu: struk belanja, tagihan listrik, atau data kerja.</p></li></ol>
  <div class="kepala"><h3>Kalau cuma sempat sepuluh</h3><div class="sub">${[3, 5, 14, 17, 22, 32, 45, 49, 56, 97].map(n => `<a href="#rumus-${n}">${n}. ${RUMUS[n - 1].nama}</a>`).join('')}</div><p class="kecil">Tidak ada daftar resmi "seratus rumus paling berguna". Pilihannya berdasarkan satu pertanyaan: seberapa sering rumus ini mengubah keputusan orang biasa? Harga, bunga, dan tarif di contoh hanya ilustrasi, bukan data pasar atau saran keuangan.</p><p class="kecil">Balik halaman dengan tombol di bawah atau panah kiri dan kanan di keyboard. Kemajuanmu tersimpan di perangkat ini saja.</p></div></section>`;
}
const skor = i => ({ p: RUMUS.filter(r => r.bab === i + 1 && simpan.paham[r.no]).length, b: BAB[i].soal.filter((_, j) => simpan.benar[`${i + 1}.${j + 1}`]).length });
function daftarIsi(el) {
  const P = Object.keys(simpan.paham).length;
  el.innerHTML = `<section class="isi"><div class="kepala"><h2>Daftar isi</h2><p>${P ? `Kamu sudah paham <b>${P} dari 100 rumus</b> dan menjawab benar ${Object.keys(simpan.benar).length} dari 30 soal.` : 'Baris kiri terisi tiap kamu menandai satu rumus sebagai paham, tiga kotak di kanan tiap satu soal latihan benar.'}</p></div><div class="dua">${BAB.map((b, i) => { const s = skor(i), n = i + 1; return `<div class="bab"><span>${n}</span><div><a href="#bab-${n}">${b.judul}</a>${s.p === 10 && s.b === 3 ? '<span class="cap">Tuntas</span>' : ''}<div class="maju" role="img" aria-label="${s.p} dari 10 rumus paham, ${s.b} dari 3 soal benar">${Array.from({ length: 10 }, (_, j) => `<i class="${j < s.p ? 'ya' : ''}"></i>`).join('')}<i class="jeda"></i>${[0, 1, 2].map(j => `<i class="${j < s.b ? 'benar' : ''}"></i>`).join('')}</div><div class="sub"><a href="#bab-${n}-rumus">Rumus ${i * 10 + 1}–${n * 10}</a><a href="#bab-${n}-bedah">Bedah</a><a href="#bab-${n}-latihan">Latihan</a></div></div></div>`; }).join('')}</div><div class="sub" style="border-top:1px dashed var(--garis2);padding-top:12px"><a href="#kartu">Kartu hafalan</a><a href="#proyek">Proyek akhir</a></div>${P || Object.keys(simpan.benar).length ? '<button type="button" id="hapus" style="margin-top:16px">Hapus kemajuan</button>' : ''}</section>`;
  const h = $('#hapus', el); if (h) h.onclick = () => { if (!h.dataset.y) { h.dataset.y = 1; h.textContent = 'Tekan sekali lagi untuk menghapus semuanya'; return; } simpan.paham = {}; simpan.benar = {}; simpan.proyek = {}; catat(); daftarIsi(el); };
}
function pembuka(el, b, i) {
  el.innerHTML = `<section class="pembuka"><div class="muka"><div class="no">${i + 1}</div><h2>${b.judul}</h2><p>${b.inti}</p></div><div><div class="sim"></div></div></section>`;
  pasangSim($('.sim', el), SIM[i][0], `buka-${i + 1}`);
}
function bedah(el, b, i) {
  el.innerHTML = `<section class="isi bedah"><div class="teks"><h2>${b.bedah.judul}</h2>${b.bedah.isi.map(t => `<p>${t}</p>`).join('')}<div class="tex"></div><p class="coba"><b>Coba ini.</b> ${b.bedah.coba}</p></div><div class="sim"></div></section>`;
  tex($('.tex', el), b.bedah.tex); pasangSim($('.sim', el), SIM[i][1], `bedah-${i + 1}`);
}
function daftarRumus(el, b, i) {
  const R = RUMUS.slice(i * 10, i * 10 + 10);
  el.innerHTML = `<section class="isi"><div class="kepala"><h2>${b.judul}: rumus ${i * 10 + 1}–${i * 10 + 10}</h2><p>Geser angkanya dan lihat hasilnya berubah. Kalau sudah bisa menjelaskan logikanya tanpa melihat, tandai paham.</p></div>${R.map(r => `<article class="rumus" id="rumus-${r.no}"><div class="tepi">${r.no}</div><div class="badan"><div class="uraian"><h3>${r.nama}</h3><p>${r.logika}</p><div class="tex kata-tex"></div><p class="contoh">Contoh: ${r.contoh}</p><label class="paham"><input type="checkbox" id="paham-${r.no}"${simpan.paham[r.no] ? ' checked' : ''}> Sudah paham</label></div><div class="hitung">${r.vars.map(v => v.list ? `<div class="var deret"><label for="r${r.no}-${v.k}">${v.nama}</label><input id="r${r.no}-${v.k}" data-k="${v.k}" value="${v.awal.join(', ')}"></div>` : `<div class="var"><label for="r${r.no}-${v.k}">${v.nama}${v.u === 'rp' ? ' (Rp)' : v.u ? ` (${v.u})` : ''}</label><input inputmode="decimal" autocomplete="off" id="r${r.no}-${v.k}" data-k="${v.k}" value="${tulis(v.awal, v.u)}"><input type="range" data-g="${v.k}" min="${v.min}" max="${v.maks}" step="${v.step}" value="${v.awal}" aria-label="Geser ${v.nama}"></div>`).join('')}<div class="tex angka-tex"></div><div class="hasil"><span>Hasilnya</span><output></output></div></div></div></article>`).join('')}</section>`;
  R.forEach(r => { const e = $('#rumus-' + r.no, el), v = Object.fromEntries(r.vars.map(x => [x.k, x.awal])), hit = p => { let t; try { t = texAngka(r, v, p); } catch { t = ''; } tex($('.angka-tex', e), t); pas($('.angka-tex', e)); $('output', e).textContent = hasil(r, v); $$('[data-g]', e).forEach(g => g.style.setProperty('--isi', Math.min(100, Math.max(0, (g.value - g.min) / (g.max - g.min) * 100)) + '%')); };
    tex($('.kata-tex', e), texKata(r)); hit();
    e.addEventListener('input', ev => { const t = ev.target, k = t.dataset.k || t.dataset.g; if (!k) return; const d = r.vars.find(x => x.k === k);
      if (d.list) { const a = t.value.split(/[,;\s]+/).filter(Boolean).map(Number).filter(isFinite); if (a.length < 2) return; v[k] = a; }
      else { const x = t.dataset.g ? +t.value : /^-?\d+\.\d{1,2}$/.test(t.value) ? +t.value : baca(t.value)[0]; if (x == null) return; v[k] = x; if (t.dataset.g) $(`[data-k="${k}"]`, e).value = tulis(x, d.u); else $(`[data-g="${k}"]`, e).value = x; }
      hit(k); });
    e.addEventListener('change', ev => { const d = r.vars.find(x => x.k === ev.target.dataset.k); if (d && !d.list) ev.target.value = tulis(v[d.k], d.u); });
    $('#paham-' + r.no, e).onchange = ev => { if (ev.target.checked) simpan.paham[r.no] = 1; else delete simpan.paham[r.no]; catat(); }; });
}
function latihan(el, b, i) {
  el.innerHTML = `<section class="isi"><div class="kepala"><h2>Latihan bab ${i + 1}</h2><p>Hitung sendiri dulu. Jawaban boleh dibulatkan, dan bisa ditulis 192.000 atau 192000.</p></div>${b.soal.map((s, j) => `<form class="soal" data-j="${j}"><p><b>${j + 1}.</b> ${s.q}</p>${s.pilih ? `<div class="pilih">${s.pilih.map((t, k) => `<button type="button" data-p="${k}">${t}</button>`).join('')}</div>` : `<div class="jawab"><input id="soal-${i + 1}-${j + 1}" inputmode="text" autocomplete="off" aria-label="Jawaban soal ${j + 1}" placeholder="${s.u === 'rp' ? 'Rp' : 'Jawabanmu'}"><span>${s.u === 'rp' ? '' : s.u}</span><button class="utama">Periksa</button></div>`}<div class="nilai" aria-live="polite"></div></form>`).join('')}<div class="acak"><h3>Soal acak tanpa habis</h3><p class="acak-q"></p><div class="tex"></div><form class="jawab"><input id="acak-${i + 1}" inputmode="text" autocomplete="off" aria-label="Jawaban soal acak" placeholder="Jawabanmu"><span class="acak-u"></span><button class="utama">Periksa</button><button type="button" class="lain">Ganti soal</button></form><div class="nilai" aria-live="polite"></div></div></section>`;
  $$('.soal', el).forEach((f, j) => { const s = b.soal[j], n = $('.nilai', f), key = `${i + 1}.${j + 1}`; let salah = 0;
    const benar = () => { n.innerHTML = `<strong>${centang}Betul!</strong><p>${s.cara}</p>`; simpan.benar[key] = 1; catat(); const q = f.querySelector('button').getBoundingClientRect(); Dunia.ledak(q.left + q.width / 2, q.top); };
    const nilai = ok => { if (ok) return benar(); salah++; n.innerHTML = `<strong>Belum pas.</strong><p>${s.petunjuk}</p>${salah > 1 ? '<button type="button" class="cara">Lihat caranya</button>' : ''}`; const c = $('.cara', n); if (c) c.onclick = () => { n.innerHTML = `<p>${s.cara}</p>`; }; };
    if (simpan.benar[key]) n.innerHTML = '<p class="kecil">Sudah pernah kamu jawab benar.</p>';
    f.onsubmit = e => { e.preventDefault(); const t = $('input', f); if (!t || !baca(t.value).length) { n.innerHTML = '<p>Tulis jawabannya dalam angka dulu.</p>'; return; } nilai(cocok(t.value, s.a, s.tol)); };
    $$('[data-p]', f).forEach(t => t.onclick = () => nilai(+t.dataset.p === s.a)); });
  const A = $('.acak', el), kandidat = RUMUS.filter(r => r.bab === i + 1 && !r.texAngka && typeof r.hitung(Object.fromEntries(r.vars.map(v => [v.k, v.awal]))) === 'number'); let r, v, a, runtun = 0, lama;
  const baru = () => { for (let c = 0; c < 80; c++) { r = kandidat[Math.floor(Math.random() * kandidat.length)]; if (r === lama && kandidat.length > 1) continue; v = Object.fromEntries(r.vars.map(x => { const st = Math.max(x.step, Math.round((x.maks - x.min) / 20 / x.step) * x.step); return [x.k, +Math.min(x.maks, x.min + st * Math.floor(Math.random() * ((x.maks - x.min) / st + 1))).toFixed(4)]; })); a = r.hitung(v); if (isFinite(a) && a > 0 && a < 1e10 && (a >= .1 || r.satuan === '%')) break; } lama = r;
    $('.acak-q', A).innerHTML = `Pakai rumus ${r.no}, <b>${r.nama.toLowerCase().replace('roi', 'ROI').replace('pythagoras', 'Pythagoras').replace('fermi', 'Fermi').replace('fahrenheit ke celsius', 'Fahrenheit ke Celsius').replace('teorema bayes', 'teorema Bayes')}</b>: ${r.vars.map(x => `${x.nama} = ${fmt(v[x.k], x.u)}`).join(', ')}. Berapa hasilnya?`; tex($('.tex', A), texKata(r)); pas($('.tex', A)); $('.acak-u', A).textContent = r.satuan === 'rp' ? 'rupiah' : r.satuan; $('input', A).value = ''; $('.nilai', A).innerHTML = runtun ? `<p class="kecil">Benar berturut-turut: ${runtun}</p>` : ''; };
  baru(); $('.lain', A).onclick = () => { runtun = 0; baru(); };
  $('form', A).onsubmit = e => { e.preventDefault(); const t = $('input', A).value, n = $('.nilai', A); if (!baca(t).length) { n.innerHTML = '<p>Tulis jawabannya dalam angka dulu.</p>'; return; } const ok = cocok(t, a, .015) || Math.abs((baca(t)[0] ?? 1e99) - a) < .051 && a >= 1; const kunci = `<div class="tex"></div><button type="button" class="lagi">Soal berikutnya</button>`; if (ok) { runtun++; const q = $('.utama', A).getBoundingClientRect(); Dunia.ledak(q.left + q.width / 2, q.top); n.innerHTML = `<strong>${centang}Betul! ${runtun > 1 ? runtun + ' kali berturut-turut.' : ''}</strong>${kunci}`; } else { runtun = 0; n.innerHTML = `<strong>Belum pas.</strong><p>Jawabannya ${fmt(a, r.satuan)}. Cocokkan langkahmu:</p>${kunci}`; } tex($('.tex', n), texAngka(r, v)); pas($('.tex', n)); $('.lagi', n).onclick = () => { baru(); $('input', A).focus(); }; };
}
function kartu(el) {
  el.innerHTML = `<section class="isi"><div class="kepala"><h2>Kartu hafalan</h2><p>Lihat namanya, sebutkan rumusnya, lalu balik kartunya. Kartu yang belum ingat akan muncul lagi sebentar kemudian.</p><label class="var" style="max-width:420px;grid-template-columns:112px 1fr" for="kartu-bab"><span>Isi tumpukan</span><select id="kartu-bab"><option value="0">Semua bab</option>${BAB.map((b, i) => `<option value="${i + 1}">Bab ${i + 1}: ${b.judul}</option>`).join('')}</select></label></div><div class="meja"></div></section>`;
  let T = [], ingat = 0; const M = $('.meja', el), pilih = $('select', el);
  const kocok = () => { T = RUMUS.filter(r => +pilih.value === 0 || r.bab === +pilih.value); for (let i = T.length; i-- > 1;) { const j = Math.floor(Math.random() * (i + 1)); [T[i], T[j]] = [T[j], T[i]]; } ingat = 0; tampil(); };
  const tampil = () => { const r = T[0]; if (!r) { M.innerHTML = `<div class="kepala" style="text-align:center;justify-items:center"><h3>Tumpukannya habis</h3><p>Kamu ingat semua ${ingat} kartu.</p><button type="button" class="utama">Kocok lagi</button></div>`; $('button', M).onclick = kocok; return; }
    M.innerHTML = `<div class="kartu"><button type="button" aria-label="Balik kartu"><span class="sisi depan"><h3>${r.nama}</h3><span>${r.logika}</span></span><span class="sisi belakang kotak"><span class="tex"></span><span>${r.contoh}</span></span></button></div><div class="tombol"><button type="button" class="belum">Belum ingat</button><button type="button" class="ya utama">Ingat</button></div><p class="kecil" style="text-align:center;margin:14px auto">${ingat} ingat, ${T.length} kartu lagi</p>`;
    tex($('.tex', M), texKata(r)); pas($('.tex', M)); const k = $('.kartu button', M); k.onclick = () => k.classList.toggle('buka');
    $('.ya', M).onclick = () => { T.shift(); ingat++; tampil(); }; $('.belum', M).onclick = () => { if (!k.classList.contains('buka')) return k.classList.add('buka'); T.splice(Math.min(4, T.length), 0, T.shift()); tampil(); }; };
  pilih.onchange = kocok; kocok();
}
function proyek(el) {
  el.innerHTML = `<section class="isi"><div class="kepala"><h2>Rumus jadi milikmu setelah dipakai ke data yang berantakan</h2><p>Pilih satu proyek, kerjakan di Excel atau Python, lalu tulis satu paragraf tentang keputusan apa yang berubah karenanya.</p></div>${PROYEK.map(([n, t, R], i) => `<div class="proyek"><h3>${n}</h3><p>${t}</p><div class="sub">${R.map(x => `<a href="#rumus-${x}">${x}. ${RUMUS[x - 1].nama}</a>`).join('')}</div><label class="paham"><input type="checkbox" id="proyek-${i + 1}"${simpan.proyek[i] ? ' checked' : ''}> Selesai</label></div>`).join('')}</section>`;
  $$('input', el).forEach((c, i) => c.onchange = () => { if (c.checked) simpan.proyek[i] = 1; else delete simpan.proyek[i]; catat(); });
}

/* membalik halaman: lembar lama berputar di punggung buku */
function tampilkan(n, gerak = true) {
  if (n < 0 || n >= HAL.length || n === kini) return;
  const maju = n > kini, awal = kini < 0, lama = buku.firstElementChild, r = buku.getBoundingClientRect(), y0 = 0, animasi = gerak && !awal && !tenang.matches;
  const el = document.createElement('div'); kini = n; HAL[n].buat(el);
  const B = $('#balik'); B.replaceChildren();
  const bungkus = (isi, geser) => { const l = document.createElement('div'); l.className = 'lembar'; const d = document.createElement('div'); d.style.transform = `translateY(${geser}px)`; d.append(isi); l.append(d); B.append(l); return l; };
  if (animasi && maju) { const l = bungkus(lama, r.top - y0); buku.replaceChildren(el); scrollTo(0, 0); l.animate([{ transform: 'rotateY(0)' }, { transform: 'rotateY(-112deg) translateZ(40px)' }], { duration: 820, easing: 'cubic-bezier(.5,.05,.25,1)' }).onfinish = () => l.remove(); el.animate([{ transform: 'scale(.94)', opacity: .5 }, { transform: 'none', opacity: 1 }], { duration: 820, easing: 'cubic-bezier(.22,1,.36,1)' }); }
  else if (animasi) { const l = bungkus(lama, r.top - y0); buku.replaceChildren(el); scrollTo(0, 0); l.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateX(70%) scale(.92)', opacity: 0 }], { duration: 560, easing: 'cubic-bezier(.45,.05,.35,1)' }).onfinish = () => l.remove(); el.animate([{ transform: 'translateX(-9%)', opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 560, easing: 'cubic-bezier(.22,1,.36,1)' }); }
  else { buku.replaceChildren(el); scrollTo(0, 0); }
  $$('.tex', el).forEach(pas); $$('.sim', el).forEach(s => s.mulai?.());
  Dunia.ke(n, +(HAL[n].id.match(/^bab-(\d+)/)?.[1] || 0)); $('#judul').textContent = n ? HAL[n].nama : 'Seratus rumus'; const h = $('#halaman'); h.value = n; h.style.setProperty('--isi', n / (HAL.length - 1) * 100 + '%'); $('#posisi').textContent = `${n + 1} dari ${HAL.length}`; $('#mundur').disabled = n === 0; $('#maju').disabled = n === HAL.length - 1;
  if (n > 1) { simpan.hal = HAL[n].id; catat(); }
}
function rute(gerak = true) {
  const h = location.hash.slice(1), m = h.match(/^rumus-(\d+)$/);
  if (m && RUMUS[m[1] - 1]) { const r = RUMUS[m[1] - 1]; tampilkan(HAL.findIndex(x => x.id === `bab-${r.bab}-rumus`), false); const e = document.getElementById(h); e.scrollIntoView(); e.classList.add('sorot'); return; }
  const n = HAL.findIndex(x => x.id === h); tampilkan(n < 0 ? 0 : n, gerak);
}
const ke = id => { if (location.hash === '#' + id) rute(); else location.hash = id; };
const pindah = d => { const h = HAL[kini + d]; if (h) ke(h.id); };
addEventListener('hashchange', () => rute());
$('#halaman').max = HAL.length - 1; $('#halaman').oninput = e => { $('#posisi').textContent = HAL[e.target.value].nama; }; $('#halaman').onchange = e => ke(HAL[e.target.value].id);
$('#maju').onclick = () => pindah(1); $('#mundur').onclick = () => pindah(-1); $('#buka-isi').onclick = () => ke('daftar-isi');
document.addEventListener('click', e => { const t = e.target.closest('[data-ke]'); if (t) ke(t.dataset.ke); const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); $('#cari').close(); ke(a.getAttribute('href').slice(1)); } });
addEventListener('keydown', e => { if (e.target.closest('input,select,textarea,dialog') || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === 'ArrowRight') pindah(1); if (e.key === 'ArrowLeft') pindah(-1); });
let sx, sy; buku.addEventListener('touchstart', e => { const t = e.touches[0]; sx = e.target.closest('input,select,canvas,.tex') ? null : t.clientX; sy = t.clientY; }, { passive: true });
buku.addEventListener('touchend', e => { if (sx == null) return; const t = e.changedTouches[0], dx = t.clientX - sx; if (Math.abs(dx) > 80 && Math.abs(t.clientY - sy) < 45) pindah(dx < 0 ? 1 : -1); });

const cariKata = $('#cari-kata'), temukan = () => { const q = cariKata.value.toLowerCase().trim(), R = RUMUS.filter(r => !q || q.split(/\s+/).every(k => `${r.no} ${r.nama} ${r.logika} ${r.contoh} ${r.vars.map(v => v.nama).join(' ')} ${BAB[r.bab - 1].judul}`.toLowerCase().includes(k))); $('#temuan').innerHTML = R.map(r => `<a href="#rumus-${r.no}"><b>${r.no}</b><span>${r.nama}<small>${r.contoh}</small></span></a>`).join('') || '<p style="padding:20px 0">Tidak ada yang cocok. Coba kata lain, misalnya "harga" atau "waktu".</p>'; };
cariKata.oninput = temukan; $('#buka-cari').onclick = () => { temukan(); $('#cari').showModal(); cariKata.focus(); }; $('#tutup').onclick = () => $('#cari').close();
$('#cari').onclick = e => { if (e.target.id === 'cari') e.target.close(); };
rute(false);
}

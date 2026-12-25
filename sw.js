/* Service worker: menyimpan buku di perangkat supaya bisa dibuka tanpa internet.
   Saat online, halaman dan kodenya selalu diambil yang terbaru, jadi tidak perlu
   mengubah nomor versi tiap kali kamu mengedit isi buku.
   Ganti nama SIMPANAN hanya kalau isi folder pustaka/ atau ikon/ berubah. */
const SIMPANAN = 'seratus-rumus-2';
const BERKAS = [
  './',
  'manifest.webmanifest',
  'ikon/ikon.svg',
  'ikon/ikon-192.png',
  'buku.js',
  'dunia.js',
  'pustaka/huruf/caveat-latin-wght-normal.woff2',
  'pustaka/huruf/instrument-serif-latin-400-italic.woff2',
  'pustaka/huruf/instrument-serif-latin-400-normal.woff2',
  'pustaka/huruf/jetbrains-mono-latin-wght-normal.woff2',
  'pustaka/huruf/space-grotesk-latin-wght-normal.woff2',
  'pustaka/katex/fonts/KaTeX_AMS-Regular.woff2',
  'pustaka/katex/fonts/KaTeX_Caligraphic-Bold.woff2',
  'pustaka/katex/fonts/KaTeX_Caligraphic-Regular.woff2',
  'pustaka/katex/fonts/KaTeX_Fraktur-Bold.woff2',
  'pustaka/katex/fonts/KaTeX_Fraktur-Regular.woff2',
  'pustaka/katex/fonts/KaTeX_Main-Bold.woff2',
  'pustaka/katex/fonts/KaTeX_Main-BoldItalic.woff2',
  'pustaka/katex/fonts/KaTeX_Main-Italic.woff2',
  'pustaka/katex/fonts/KaTeX_Main-Regular.woff2',
  'pustaka/katex/fonts/KaTeX_Math-BoldItalic.woff2',
  'pustaka/katex/fonts/KaTeX_Math-Italic.woff2',
  'pustaka/katex/fonts/KaTeX_SansSerif-Bold.woff2',
  'pustaka/katex/fonts/KaTeX_SansSerif-Italic.woff2',
  'pustaka/katex/fonts/KaTeX_SansSerif-Regular.woff2',
  'pustaka/katex/fonts/KaTeX_Script-Regular.woff2',
  'pustaka/katex/fonts/KaTeX_Size1-Regular.woff2',
  'pustaka/katex/fonts/KaTeX_Size2-Regular.woff2',
  'pustaka/katex/fonts/KaTeX_Size3-Regular.woff2',
  'pustaka/katex/fonts/KaTeX_Size4-Regular.woff2',
  'pustaka/katex/fonts/KaTeX_Typewriter-Regular.woff2',
  'pustaka/katex/katex.min.css',
  'pustaka/katex/katex.min.js',
  'pwa.js',
  'rumus.js',
  'simulasi.js',
];

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(SIMPANAN);
  await c.addAll(BERKAS.map(u => new Request(u, { cache: 'reload' })));
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('seratus-rumus-') && k !== SIMPANAN) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  const beranda = new URL('./', self.registration.scope).pathname, halaman = r.mode === 'navigate' && [beranda, beranda + 'index.html'].includes(u.pathname);
  const kunci = halaman ? './' : r;
  e.respondWith((async () => {
    const c = await caches.open(SIMPANAN), lama = await c.match(kunci);
    /* huruf, pustaka, dan ikon jarang berubah: langsung dari simpanan */
    if (lama && /\/(pustaka|ikon)\//.test(u.pathname)) return lama;
    const baru = fetch(r.mode === 'navigate' ? r.url : r, { cache: 'no-cache' }).then(x => { if (x.ok) c.put(kunci, x.clone()); return x; });
    if (!lama) return baru;
    e.waitUntil(baru.catch(() => {}));
    /* internet mati atau lambat lebih dari 3 detik: pakai simpanan */
    return Promise.race([baru.then(x => x.ok ? x : lama, () => lama), new Promise(ok => setTimeout(ok, 3000, lama))]);
  })());
});

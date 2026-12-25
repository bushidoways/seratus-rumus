/* Bagian PWA: menyalakan mode offline dan tombol "Pasang di perangkat". */
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(e => console.warn('Mode offline tidak aktif:', e)));

/* Browser memberi tahu kalau buku ini bisa dipasang. Baru saat itu tombolnya muncul. */
{
  let tawaran; const akar = document.documentElement.classList;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); tawaran = e; akar.add('bisa-pasang'); });
  document.addEventListener('click', async e => { if (!e.target.closest('[data-pasang]') || !tawaran) return; const t = tawaran; tawaran = null; akar.remove('bisa-pasang'); await t.prompt(); });
  addEventListener('appinstalled', () => akar.remove('bisa-pasang'));
}

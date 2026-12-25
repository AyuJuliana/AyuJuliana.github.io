/* Ikon tab memoji yang hidup: berkedip sesekali, tidur saat tab ditinggal,
   lalu mengedipkan satu mata saat pengunjung kembali atau mengetuk foto di atas.
   Gambarnya images/app/tab-moods.webp: 4 ekspresi berjajar (biasa, kedip, mengedip, tidur).
   Browser yang tidak mendukung ikon berubah (misalnya Safari) tetap menampilkan ikon biasa. */
(() => {
  const link = document.querySelector('link[rel="icon"]');
  if (!link) return;
  const AWAKE = 0, BLINK = 1, WINK = 2, SLEEP = 3;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let faces, timer;

  const show = face => { link.href = faces[face]; };
  const later = (fn, ms) => { clearTimeout(timer); timer = setTimeout(fn, ms); };

  function rest() {
    show(AWAKE);
    if (!calm.matches) later(() => { show(BLINK); later(rest, 180); }, 4000 + Math.random() * 3000);
  }
  function wink() {
    if (document.hidden) return;
    show(WINK);
    later(rest, 1500);
  }
  function start(sheet) {
    const size = sheet.naturalHeight, cv = document.createElement('canvas'), ctx = cv.getContext('2d');
    cv.width = cv.height = size;
    faces = [AWAKE, BLINK, WINK, SLEEP].map(i => {
      ctx.clearRect(0, 0, size, size);
      ctx.drawImage(sheet, -i * size, 0);
      return cv.toDataURL();
    });
    link.removeAttribute('sizes');
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) return wink();
      clearTimeout(timer);
      show(SLEEP);
    });
    document.getElementById('heroAvatar')?.addEventListener('click', wink);
    document.hidden ? show(SLEEP) : rest();
  }

  // dimuat paling akhir, supaya tidak mengganggu isi halaman
  const load = () => setTimeout(() => {
    const sheet = new Image();
    sheet.onload = () => { try { start(sheet); } catch { /* pakai ikon biasa */ } };
    sheet.src = 'images/app/tab-moods.webp';
  }, 1000);
  document.readyState === 'complete' ? load() : addEventListener('load', load, { once: true });
})();

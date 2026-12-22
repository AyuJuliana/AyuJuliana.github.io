/* =========================================================
   Angka statistik berhitung naik + logo bulat.
   ========================================================= */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const $ = s => document.querySelector(s);

  /* ---------- Angka statistik berhitung naik ---------- */
  function countUp(b) {
    if (b.dataset.counted) return;
    b.dataset.counted = '1';
    const raw = b.textContent.trim();
    const m = raw.match(/^(\D*)(\d+(?:[.,]\d+)?)(.*)$/);
    if (!m) return;
    const [, pre, num, post] = m;
    const sep = num.includes(',') ? ',' : '.';
    const dec = (num.split(sep)[1] || '').length;
    const target = parseFloat(num.replace(',', '.'));
    const t0 = performance.now(), dur = 1400;
    const step = now => {
      const p = Math.min(1, (now - t0) / dur);
      const v = target * (1 - Math.pow(1 - p, 4));
      b.textContent = pre + v.toFixed(dec).replace('.', sep) + post;
      if (p < 1) requestAnimationFrame(step); else b.textContent = raw;
    };
    requestAnimationFrame(step);
  }
  const stats = $('#stats');
  if (stats) {
    const io = new IntersectionObserver(en => {
      if (!en[0].isIntersecting) return;
      stats.querySelectorAll('.stat b').forEach((b, i) => setTimeout(() => countUp(b), i * 120));
      io.disconnect();
    }, { threshold: 0.4 });
    io.observe(stats);
  }
})();

/* ---------- Logo organisasi: logo berlatar penuh (tidak transparan)
   dibuat memenuhi lingkaran supaya tidak terlihat kotak ---------- */
(() => {
  function fitLogo(img) {
    if (!img.naturalWidth || img.dataset.fit) return;
    img.dataset.fit = '1';
    try {
      const c = document.createElement('canvas');
      c.width = c.height = 8;
      const g = c.getContext('2d');
      g.drawImage(img, 0, 0, 8, 8);
      const px = g.getImageData(0, 0, 8, 8).data;
      const corners = [0, 7, 56, 63].map(i => px[i * 4 + 3]);
      if (corners.every(a => a > 240)) img.parentElement.classList.add('org__logo--full');
    } catch {}
  }
  document.addEventListener('load', e => {
    if (e.target.matches?.('.org__logo img')) fitLogo(e.target);
  }, true);
  const scan = () => document.querySelectorAll('.org__logo img').forEach(img => img.complete && fitLogo(img));
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  scan();
})();

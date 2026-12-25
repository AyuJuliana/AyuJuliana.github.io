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

/* ---------- Logo organisasi: isi logo dipusatkan di lingkaran.
   Banyak file logo punya ruang kosong yang tidak rata, jadi yang dihitung
   adalah titik tengah gambarnya, bukan titik tengah filenya. ---------- */
(() => {
  const N = 96, BOX = .78, FILL = .76;   // BOX = ukuran img di CSS, FILL = bagian lingkaran yang diisi logo
  function fitLogo(img) {
    if (!img.naturalWidth || img.dataset.fit) return;
    img.dataset.fit = '1';
    try {
      const c = document.createElement('canvas');
      c.width = c.height = N;
      const g = c.getContext('2d', { willReadFrequently: true });
      const a = img.naturalWidth / img.naturalHeight, w = N * Math.min(1, a), h = N * Math.min(1, 1 / a);
      g.drawImage(img, (N - w) / 2, (N - h) / 2, w, h);
      const px = g.getImageData(0, 0, N, N).data;
      const ink = (x, y) => { const i = (y * N + x) * 4; return px[i + 3] > 60 && Math.min(px[i], px[i + 1], px[i + 2]) < 236; };
      // latar berwarna sampai ke sudut → penuhi lingkaran
      if (a > .9 && a < 1.1 && [[1, 1], [N - 2, 1], [1, N - 2], [N - 2, N - 2]].every(([x, y]) => ink(x, y))) {
        img.parentElement.classList.add('org__logo--full');
        return;
      }
      let x0 = N, x1 = 0, y0 = N, y1 = 0;
      const dots = [];
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (ink(x, y)) {
        dots.push([x, y]);
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
      if (!dots.length) return;
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      const r = Math.max(...dots.map(([x, y]) => Math.hypot(x - cx, y - cy))) / N * BOX;   // jari-jari isi, relatif ke lingkaran
      const k = Math.min(1.6, Math.max(.7, FILL / 2 / r));
      const shift = v => (-(v + .5 - N / 2) / N * k * 100).toFixed(2);
      img.style.transform = `translate(${shift(cx)}%, ${shift(cy)}%) scale(${k.toFixed(3)})`;
    } catch { /* logo tampil apa adanya */ }
  }
  document.addEventListener('load', e => {
    if (e.target.matches?.('.org__logo img')) fitLogo(e.target);
  }, true);
  document.querySelectorAll('.org__logo img').forEach(img => img.complete && fitLogo(img));
})();

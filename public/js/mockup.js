/* =========================================================
   Preview proyek — screenshot dalam bingkai perangkat
   (browser / iPad / iPhone / Android) di atas latar polos.
   Proyek tanpa foto mendapat preview sederhana sesuai kategorinya.
   Dipakai di beranda dan halaman proyek.
   ========================================================= */
(() => {
  const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // kategori (teks Inggris) → jenis preview
  const kindOf = pr => {
    const c = String(pr.category?.en || pr.category || '').toLowerCase();
    if (c.includes('ios')) return 'ios';
    if (c.includes('vision') || c.includes('machine')) return 'vision';
    if (c.includes('llm') || c.includes('nlp')) return 'chat';
    if (c.includes('data') || c.includes('hackathon')) return 'dash';
    return 'web';
  };

  const browser = (inner, cls = '') =>
    `<div class="mf mf--browser ${cls}"><i class="mf__bar"><b></b><b></b><b></b><span></span></i><div class="mf__screen">${inner}</div></div>`;
  const tablet = (inner, cls = '') => `<div class="mf mf--tablet ${cls}"><div class="mf__screen">${inner}</div></div>`;
  const phone = (inner, cls = '') => `<div class="mf mf--phone ${cls}"><i class="mf__island"></i><div class="mf__screen">${inner}</div></div>`;
  // HP Android: bezel tipis + kamera punch-hole
  const android = (inner, cls = '', st = '') => `<div class="mf mf--phone mf--android ${cls}"${st ? ` style="${st}"` : ''}><i class="mf__punch"></i><div class="mf__screen">${inner}</div></div>`;

  /* Foto versi ringan (dibuat saat publikasi oleh scripts/optimize_images.py).
     Di laptop, atau kalau versi ringannya tidak ada, foto asli yang dipakai. */
  const light = document.documentElement.dataset.img === 'opt';
  window.photoAttrs = (src, size) => {
    const ok = light && /^images\/((projects|organizations|experiences|education)\/.+|[^/]+)\.(jpe?g|png|webp)$/i.test(src);
    return ok
      ? `src="${esc(src.replace(/[^/]+$/, f => `${size}/${f}.webp`))}" data-orig="${esc(src)}" decoding="async"`
      : `src="${esc(src)}" decoding="async"`;
  };
  document.addEventListener('error', e => {
    const im = e.target;
    if (!(im instanceof HTMLImageElement) || !im.dataset.orig) return;
    e.stopImmediatePropagation();
    im.src = im.dataset.orig;
    delete im.dataset.orig;
  }, true);

  const img = src => `<img ${window.photoAttrs(src, 'thumb')} alt="" loading="lazy">`;

  // Semua foto tampil di kartu: 1–3 foto pakai tata letak khusus, lebih dari itu dikipas (HP) / dijadikan kisi (web)
  const POS3 = n => n === 1 ? ['mf--a-solo'] : n === 2 ? ['mf--a-left mf--a-pair', 'mf--a-right mf--a-pair'] : ['mf--a-center', 'mf--a-left', 'mf--a-right'];
  const fan = (n, k) => {
    const w = n > 4 ? 15 : 19, step = (84 - w) / (n - 1), mid = (n - 1) / 2, d = Math.abs(k - mid);
    return `width:${w}%;left:${(8 + k * step).toFixed(1)}%;top:${(12 + d * 3).toFixed(1)}%;z-index:${20 - Math.round(d * 2)}`;
  };
  const tiles = (frame, photos) =>
    `<div class="mock__tiles mock__tiles--${photos.length > 4 ? 3 : 2}">${photos.map(src => frame(img(src), 'mf--tile')).join('')}</div>`;

  // ---- preview UI buatan (untuk proyek tanpa screenshot) ----
  const bars = [42, 68, 55, 82, 60, 94, 72, 88];
  const sk = {
    ios: (pr, alt) => `<div class="sk sk--app${alt ? ' sk--alt' : ''}">
        <i class="sk__line sk__line--sm"></i>
        <b class="sk__title">${esc(alt ? (pr.tags || [])[0] || '' : pr.title)}</b>
        <span class="sk__hero">${alt ? '<i class="sk__ring"></i>' : `<b>${esc(pr.title.charAt(0))}</b>`}</span>
        <i class="sk__row"></i><i class="sk__row"></i><i class="sk__row sk__row--short"></i>
        <span class="sk__tab"><i></i><i></i><i></i></span>
      </div>`,
    vision: pr => {
      const labels = (pr.tags || []).slice(0, 3);
      const boxes = [[14, 18, 34, 38], [56, 30, 30, 34], [30, 62, 26, 26]];
      return `<div class="sk sk--vision">${boxes.map(([l, t, w, h], k) =>
        `<span class="sk__box" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%"><em>${esc(labels[k] || 'object')} ${(0.97 - k * 0.04).toFixed(2)}</em></span>`).join('')}</div>`;
    },
    dash: () => `<div class="sk sk--dash">
        <span class="sk__kpis"><i></i><i></i><i></i></span>
        <span class="sk__bars">${bars.map(h => `<i style="height:${h}%"></i>`).join('')}</span>
      </div>`,
    chat: pr => `<div class="sk sk--chat">
        <span class="sk__msg sk__msg--me">${esc(pr.title)}?</span>
        <span class="sk__msg"><i></i><i></i><i class="short"></i></span>
        <span class="sk__msg sk__msg--me"><i class="short"></i></span>
        <span class="sk__msg"><i></i><i class="short"></i></span>
      </div>`,
    web: pr => `<div class="sk sk--web">
        <span class="sk__nav"><b>${esc(pr.title.split(/\s+/).slice(0, 2).join(' '))}</b><i></i><i></i><i></i></span>
        <i class="sk__line sk__line--lg"></i><i class="sk__line"></i>
        <span class="sk__cards"><i></i><i></i><i></i></span>
      </div>`
  };

  /**
   * mockup(project) → HTML string
   * images: daftar path foto yang sudah lengkap (images/projects/...)
   */
  window.mockup = pr => {
    const kind = kindOf(pr);
    const photos = [...new Set([pr.image, ...(pr.images || [])].filter(Boolean))];
    let stage;
    if (photos.length && (pr.device === 'ios' || pr.device === 'android')) {
      const framed = pr.device === 'ios';   // ios: screenshot sudah berbingkai → tampil utuh tanpa bingkai tambahan
      const n = photos.length, many = n > 3;
      const one = (src, k) => {
        const cls = many ? '' : POS3(n)[k], st = many ? fan(n, k) : '';
        return framed
          ? `<div class="mf mf--shot ${cls}"${st ? ` style="${st}"` : ''}>${img(src)}</div>`
          : android(img(src), cls, st);
      };
      stage = photos.map(one).reverse().join('');
    } else if (photos.length) {
      const frame = kind === 'ios' ? tablet : browser;
      stage = photos.length > 2
        ? tiles(frame, photos)
        : photos[1]
          ? frame(img(photos[1]), 'mf--back') + frame(img(photos[0]), 'mf--front')
          : frame(img(photos[0]), 'mf--solo');
    } else if (kind === 'ios') {
      stage = phone(sk.ios(pr, true), 'mf--back') + phone(sk.ios(pr, false), 'mf--front');
    } else {
      stage = browser(sk[kind](pr), 'mf--solo');
    }
    return `<span class="mock mock--${kind}">${stage}</span>`;
  };

})();

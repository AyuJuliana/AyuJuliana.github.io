/* =========================================================
   Halaman detail proyek — /project/<id>?lang=en&role=data-science
   Isi: foto, ringkasan, latar belakang, kontribusi, dampak.
   ========================================================= */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = (u = '') => { const v = String(u).trim(); return v && (/^(https?:|mailto:|tel:)/i.test(v) || !/^[a-z][\w+.-]*:/i.test(v)) ? v : ''; };
  const PALETTES = [
    ['#5b21b6', '#8b5cf6', '#b4f461'],
    ['#14532d', '#3ddc84', '#8b5cf6'],
    ['#2e1065', '#7c3aed', '#3ddc84'],
    ['#1a2e05', '#84cc16', '#c9b8ff'],
    ['#3b0764', '#a855f7', '#b4f461']
  ];
  const FONT_URL = {
    'Syne': 'Syne:wght@500;600;700;800',
    'Unbounded': 'Unbounded:wght@500;600;700;800',
    'Space Grotesk': 'Space+Grotesk:wght@500;600;700',
    'Bricolage Grotesque': 'Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800',
    'Playfair Display': 'Playfair+Display:wght@500;600;700;800',
    'Archivo': 'Archivo:wght@500;600;700;800;900'
  };

  const params = new URLSearchParams(location.search);
  const projectId = params.get('id') || '';
  let data, lang, role;

  const tr = v => {
    if (v == null) return '';
    if (typeof v !== 'object') return String(v);
    return v[lang] || v[data.settings?.defaultLang] || v.en || Object.values(v).find(Boolean) || '';
  };
  const ui = k => data.ui?.[lang]?.[k] || data.ui?.[data.settings?.defaultLang]?.[k] || data.ui?.en?.[k] || '';
  // *kata* → sorotan hijau, sama seperti "Tentang saya"
  const rich = s => esc(s).replace(/\*([^*\n]+)\*/g, '<mark>$1</mark>');
  const lines = s => String(s || '').split('\n').map(x => x.trim().replace(/^[-•·]\s*/, '')).filter(Boolean);
  const fits = item => !role || !item.roles?.length || item.roles.includes(role.id);

  /* Nama file saja ("1.png") → folder foto proyek: images/projects/<id>/1.png */
  const withPhotos = d => {
    const at = (dir, f) => f && !f.includes('/') ? `${dir}/${f}` : f;
    (d.projects || []).forEach(p => {
      const dir = `images/projects/${String(p.id).replace(/^p-/, '')}`;
      p.image = at(dir, p.image);
      p.images = (p.images || []).map(f => at(dir, f));
    });
    const pr = d.profile || {};
    pr.avatar = at('images', pr.avatar);
    pr.aboutPhoto = at('images', pr.aboutPhoto);
    pr.cutout = at('images', pr.cutout);
    pr.icon = at('images', pr.icon);
    pr.icon2 = at('images', pr.icon2);
    if (window.navIcon) window.navIcon(pr.icon, pr.icon2);
    return d;
  };

  fetch('data/portfolio.json', { cache: 'no-cache' }).then(r => r.json()).then(json => {
    data = withPhotos(json);
    applyTheme(data.settings || {});
    const codes = (data.settings?.languages || []).map(l => l.code);
    let saved = null;
    try { saved = localStorage.getItem('pf_lang'); } catch {}
    lang = [params.get('lang'), saved, data.settings?.defaultLang, codes[0], 'en'].find(c => c && (codes.includes(c) || !codes.length));
    const q = params.get('role');
    role = (data.roles || []).find(r => q && (r.slug === q || r.id === q)) || null;
    render();
  }).catch(() => { $('#pj').innerHTML = '<p class="pj__empty">Gagal memuat data.</p>'; });

  function applyTheme(s) {
    const root = document.documentElement.style, t = s.theme || {};
    if (t.purple) root.setProperty('--purple', t.purple);
    if (t.purpleDeep) root.setProperty('--purple-deep', t.purpleDeep);
    if (t.green) root.setProperty('--green', t.green);
    if (t.bg) { root.setProperty('--bg', t.bg); $('meta[name=theme-color]').content = t.bg; }
    /* font dikunci: hanya Instrument Serif + DM Sans (pengaturan font admin diabaikan) */
  }

  const query = (id = projectId) => {
    const q = new URLSearchParams();
    if (id) q.set('id', id);
    if (lang) q.set('lang', lang);
    if (role) q.set('role', role.slug || role.id);
    return q.toString();
  };
  // Urutan sama seperti di beranda: yang relevan dengan role dulu
  function ordered() {
    const all = data.projects || [];
    if (!role) return all;
    const main = all.filter(fits);
    return main.length ? [...main, ...all.filter(x => !fits(x))] : all;
  }

  function render() {
    const p = data.profile || {};
    document.documentElement.lang = lang;
    $('#brand').textContent = p.heroName || p.name || 'Portfolio';
    $('#home').href = `index.html?${query('')}`;
    const back = $('#back');
    back.href = `index.html?${query('')}#work`;
    back.textContent = ui('story_back') || '← Projects';

    const langs = data.settings?.languages || [];
    const box = $('#langSwitch');
    box.hidden = langs.length < 2;
    box.innerHTML = langs.map(l =>
      `<button type="button" class="${l.code === lang ? 'is-active' : ''}" data-lang="${esc(l.code)}" title="${esc(l.label)}" aria-pressed="${l.code === lang}">${esc(l.code)}</button>`).join('');

    const list_ = ordered();
    const idx = list_.findIndex(x => x.id === projectId);
    const pr = list_[idx];
    const main = $('#pj');
    main.removeAttribute('aria-busy');
    if (!pr) {
      document.title = ui('story_notfound') || 'Not found';
      main.innerHTML = `<p class="pj__empty">${esc(ui('story_notfound') || 'Project not found.')}</p>`;
      return;
    }
    document.title = `${pr.title} — ${p.tabName || 'Ayu Juliana'}`;

    const cat = tr(pr.category), team = tr(pr.team);
    const summary = tr(pr.description), background = tr(pr.background);
    const contribution = lines(tr(pr.contribution)), impact = lines(tr(pr.impact));
    const product = lines(tr(pr.product)), learned = lines(tr(pr.learned));
    const process = lines(tr(pr.process)), model = tr(pr.model);
    const photos = [...new Set([pr.image, ...(pr.images || [])].filter(Boolean))];
    const pos = Math.max(idx, 0);

    const links = [
      safeUrl(pr.url) && `<a href="${esc(pr.url)}" target="_blank" rel="noopener">${esc(host(pr.url) || ui('project_live'))} ↗</a>`,
      safeUrl(pr.repo) && `<a href="${esc(pr.repo)}" target="_blank" rel="noopener">${esc(ui('project_code'))} ↗</a>`
    ].filter(Boolean);

    // Tabel info singkat: label kecil di kiri, isi di kanan
    const facts = [
      team && [ui('story_role'), esc(team)],
      pr.org && [ui('story_org'), esc(pr.org)],
      cat && [ui('story_category'), esc(cat)],
      pr.year && [ui('story_year'), esc(pr.year)],
      impact[0] && [ui('story_impact_short'), rich(impact[0])],
      (pr.tags || []).length && [ui('story_stack'), esc(pr.tags.join(', '))],
      links.length && [ui('story_links'), links.join('<span class="pj__sep">·</span>')]
    ].filter(Boolean);

    const prose = text => lines(text).map(l => `<p>${rich(l)}</p>`).join('');
    const list = items => `<ul class="pj__list">${items.map(l => `<li>${rich(l)}</li>`).join('')}</ul>`;
    const section = (title, body) => `<section class="pj__sec"><h2>${esc(title)}</h2>${body}</section>`;
    // Langkah berpikir bernomor; "Judul singkat: isi" → judul ditebalkan
    const steps = items => `<ol class="pj__steps">${items.map(l => {
      const m = l.match(/^([^:]{2,48}):\s+(.+)$/);
      return `<li>${m ? `<strong>${rich(m[1])}</strong>${rich(m[2].charAt(0).toUpperCase() + m[2].slice(1))}` : rich(l)}</li>`;
    }).join('')}</ol>`;
    const story = [
      background && section(ui('story_background'), prose(background)),
      process.length && section(ui('story_process') || 'Thinking process', steps(process)),
      model && section(ui('story_model') || 'How the model works', prose(model)),
      product.length && section(ui('story_product'), list(product)),
      contribution.length && section(ui('story_contribution'), list(contribution)),
      impact.length && section(ui('story_impact'), list(impact)),
      learned.length && section(ui('story_learned'), list(learned))
    ].filter(Boolean).join('');

    const extra = photos;

    // Proyek lain: tiga berikutnya dalam urutan yang sama seperti di beranda
    const more = [];
    for (let k = 1; k < list_.length && more.length < 3; k++) more.push([list_[(pos + k) % list_.length], (pos + k) % list_.length]);

    main.innerHTML = `
      <header class="pj__hero">
        <h1 class="pj__title">${esc(pr.title)}</h1>
        ${summary ? `<p class="pj__lead">${rich(summary)}</p>` : ''}
      </header>

      ${facts.length ? `<dl class="pj__facts">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}

      ${extra.length ? `<section class="pj__gallery pj__gallery--top">${gallery(pr, extra)}</section>` : ''}

      ${story ? `<div class="pj__story">${story}</div>` : ''}

      ${more.length ? `
      <section class="pj__more">
        <h2>${esc(ui('story_more'))}</h2>
        <div class="pj__cards">${more.map(([m, i]) => `
          <a class="pj__card" href="project.html?${query(m.id)}">
            <span class="pj__card-img">${window.mockup(m, i)}</span>
            <span class="pj__card-title">${esc(m.title)}</span>
            <span class="pj__card-sub">${esc([tr(m.category), m.year].filter(Boolean).join(' · '))}</span>
          </a>`).join('')}</div>
      </section>` : ''}`;

    requestAnimationFrame(() => document.body.classList.add('is-ready'));
  }

  /* Galeri: semua foto tampil (grid menyesuaikan jumlah foto), klik untuk memperbesar */
  function spans(n) {
    if (n <= 2) return Array(n).fill(6 / n);
    if (n === 3) return [6, 3, 3];
    if (n === 4) return [3, 3, 3, 3];
    if (n === 5) return [3, 3, 2, 2, 2];
    const rest = n - 1;
    if (rest % 3 === 0) return [6, ...Array(rest).fill(2)];
    if (rest % 2 === 0) return [6, ...Array(rest).fill(3)];
    return [6, ...Array(rest - 3).fill(3), 2, 2, 2];
  }
  function gallery(pr, imgs) {
    const phone = pr.device === 'android', framed = pr.device === 'ios';
    const shot = (src, k, cls, style = '') => `<button type="button" class="${cls}" data-shot="${k}"${style ? ` style="${style}"` : ''} aria-label="${esc(pr.title)} — ${k + 1}">${phone ? '<i class="pj__punch"></i>' : ''}<img src="${esc(src)}" alt="${esc(pr.title)} — ${k + 1}" loading="lazy"></button>`;
    if (framed) return `<div class="pj__phones pj__phones--framed">${imgs.map((s, k) => `<button type="button" class="pj__shotp" data-shot="${k}" aria-label="${esc(pr.title)} — ${k + 1}"><img src="${esc(s)}" alt="${esc(pr.title)} — ${k + 1}" loading="lazy"></button>`).join('')}</div>`;
    if (phone) return `<div class="pj__phones">${imgs.map((s, k) => shot(s, k, 'pj__phone')).join('')}</div>`;
    const sp = spans(imgs.length);
    return `<div class="pj__grid">${imgs.map((s, k) => shot(s, k, 'pj__shot', `--span:${sp[k]};--src:url('${encodeURI(s).replace(/'/g, '%27')}')`)).join('')}</div>`;
  }

  /* Foto yang gagal dimuat (file hilang) dibuang, lalu susunan grid dihitung ulang */
  document.addEventListener('error', e => {
    const im = e.target;
    if (!(im instanceof HTMLImageElement) || !im.closest('.pj__gallery')) return;
    im.closest('[data-shot]').remove();
    const box = $('.pj__gallery');
    const tiles = [...box.querySelectorAll('[data-shot]')];
    if (!tiles.length) return box.remove();
    const grid = $('.pj__grid', box);
    if (grid) { const sp = spans(tiles.length); tiles.forEach((t, k) => { t.style.setProperty('--span', sp[k]); t.dataset.shot = k; }); }
    else tiles.forEach((t, k) => { t.dataset.shot = k; });
  }, true);

  let shots = [], shotAt = 0, box_;
  function lightbox() {
    if (box_) return box_;
    box_ = document.createElement('div');
    box_.className = 'lb';
    box_.hidden = true;
    box_.innerHTML = '<button type="button" class="lb__x" aria-label="Close">×</button><button type="button" class="lb__nav lb__nav--prev" aria-label="Previous">‹</button><img class="lb__img" alt=""><button type="button" class="lb__nav lb__nav--next" aria-label="Next">›</button><span class="lb__count"></span>';
    document.body.append(box_);
    box_.addEventListener('click', e => {
      if (e.target.closest('.lb__nav--prev')) return step(-1);
      if (e.target.closest('.lb__nav--next')) return step(1);
      if (!e.target.closest('.lb__img')) close();
    });
    document.addEventListener('keydown', e => {
      if (box_.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'ArrowRight') step(1);
    });
    return box_;
  }
  function show(k) {
    shotAt = (k + shots.length) % shots.length;
    const b = lightbox();
    b.querySelector('.lb__img').src = shots[shotAt].src;
    b.querySelector('.lb__img').alt = shots[shotAt].alt;
    b.querySelector('.lb__count').textContent = `${shotAt + 1} / ${shots.length}`;
    b.classList.toggle('is-single', shots.length < 2);
  }
  const step = d => show(shotAt + d);
  function close() { box_.hidden = true; document.body.style.overflow = ''; }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-shot]');
    if (!b) return;
    shots = [...document.querySelectorAll('.pj__gallery [data-shot] img')];
    show(+b.dataset.shot);
    lightbox().hidden = false;
    document.body.style.overflow = 'hidden';
  });

  function host(u) {
    try { return new URL(u).host.replace(/^www\./, ''); } catch { return ''; }
  }

  function placeholder(item, i) {
    const [c1, c2, c3] = PALETTES[i % PALETTES.length];
    return `<div class="ph" style="--c1:${c1};--c2:${c2};--c3:${c3}"><b>${esc((item.title || '?').trim().charAt(0).toUpperCase())}</b></div>`;
  }

  $('#langSwitch').addEventListener('click', e => {
    const b = e.target.closest('[data-lang]');
    if (!b || b.dataset.lang === lang) return;
    lang = b.dataset.lang;
    try { localStorage.setItem('pf_lang', lang); } catch {}
    history.replaceState(null, '', `?${query()}`);
    render();
  });
})();

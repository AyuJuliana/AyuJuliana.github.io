/* =========================================================
   Panel Admin — logika (multi-bahasa)
   ========================================================= */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- Ikon ---------- */
  const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const ICONS = {
    dashboard: svg('<rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/>'),
    profile: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>'),
    projects: svg('<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M3 14l5-4 4 3 3-2 6 5"/>'),
    experiences: svg('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2M3 13h18"/>'),
    organizations: svg('<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3 3-5 6-5s6 2 6 5M15 15c3 0 6 1.5 6 4.5"/>'),
    education: svg('<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5"/>'),
    certifications: svg('<circle cx="12" cy="9" r="6"/><path d="M8.5 14l-1.5 8 5-3 5 3-1.5-8"/>'),
    skills: svg('<path d="M12 2l2.6 6.4L21 9l-5 4.4L17.5 20 12 16.5 6.5 20 8 13.4 3 9l6.4-.6z"/>'),
    messages: svg('<path d="M4 5h16a1 1 0 011 1v11a1 1 0 01-1 1H8l-5 3V6a1 1 0 011-1z"/>'),
    appearance: svg('<circle cx="12" cy="12" r="9"/><circle cx="8" cy="10" r="1.5"/><circle cx="12" cy="7.5" r="1.5"/><circle cx="16" cy="10" r="1.5"/><path d="M12 21a3 3 0 010-6h2a2 2 0 002-2"/>'),
    texts: svg('<path d="M4 7V5h16v2M9 19h6M12 5v14"/>'),
    roles: svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>')
  };

  /* ---------- Konfigurasi koleksi ---------- */
  const ROLES_FIELD = { key: 'roles', label: 'Tampil untuk role', type: 'roles', hint: 'Centang role yang relevan. Kosongkan = tampil di semua role.' };
  const COLLECTIONS = {
    roles: {
      label: 'Role', singular: 'role',
      desc: 'Bidang yang bisa dipilih pengunjung (mis. Data Science, Software Engineering, QA). Tiap role menampilkan proyek, pengalaman, skill, dan CV yang relevan. "Semua bidang" selalu tersedia otomatis.',
      fields: [
        { key: 'icon', label: 'Ikon (emoji)', half: true, placeholder: '📊' },
        { key: 'slug', label: 'Kode untuk link', half: true, placeholder: 'data-science', hint: 'Dipakai di link: /?role=kode' },
        { key: 'name', label: 'Nama role', type: 'i18n', required: true, placeholder: 'Data Science' },
        { key: 'headline', label: 'Jabatan saat role dipilih', type: 'i18n', placeholder: 'Data Scientist & ML Engineer', hint: 'Tampil di hero & judul CV.' },
        { key: 'summary', label: 'Ringkasan untuk role ini', type: 'i18n-textarea', hint: 'Menggantikan "Tentang saya" & Ringkasan CV saat role dipilih. Apit kata dengan *bintang* untuk sorotan hijau.' },
        { key: 'cv', label: 'CV khusus role ini (opsional)', type: 'doc', hint: 'Unggah PDF atau tempel link (Google Drive, dll.). Kosongkan = pakai CV otomatis dari data portofolio.' }
      ],
      title: i => `${i.icon || ''} ${tr(i.name)}`.trim(),
      meta: i => `/?role=${i.slug || i.id}` + (i.cv ? ' · CV sendiri' : ' · CV otomatis'),
      badges: () => [],
      links: i => [[`/?role=${encodeURIComponent(i.slug || i.id)}`, 'Lihat situs ↗'], [i.cv || `/cv?role=${encodeURIComponent(i.slug || i.id)}`, 'Lihat CV ↗']]
    },
    projects: {
      label: 'Proyek', singular: 'proyek',
      desc: 'Karya di bagian "Proyek". Urutan di sini = urutan di situs. Tandai "Kolaborasi" untuk proyek tim.',
      fields: [
        { key: 'title', label: 'Judul proyek', required: true, placeholder: 'mis. Gestify' },
        ROLES_FIELD,
        { key: 'category', label: 'Kategori', type: 'i18n', suggest: true, half: true, placeholder: 'Machine Learning' },
        { key: 'year', label: 'Tahun', half: true, placeholder: String(new Date().getFullYear()) },
        { key: 'org', label: 'Dibuat di / untuk', placeholder: 'mis. Bangkit Academy, GoTo, pribadi' },
        { key: 'image', label: 'Foto sampul', type: 'image', hint: 'Tampil di daftar proyek. Rasio 4:3 paling bagus.' },
        { key: 'images', label: 'Galeri foto proyek', type: 'gallery', hint: 'Bisa pilih banyak foto sekaligus (screenshot aplikasi, dokumentasi, dll.). Tampil sebagai slider di detail proyek. Foto besar otomatis dikompres.' },
        { key: 'description', label: 'Ringkasan singkat', type: 'i18n-textarea', placeholder: '1–3 kalimat: aplikasi/proyek ini apa.', hint: 'Tampil sebagai pembuka di halaman detail proyek.' },
        { key: 'background', label: 'Latar belakang', type: 'i18n-textarea', placeholder: 'Kenapa proyek ini dibuat? Masalah apa yang ingin diselesaikan?', hint: 'Halaman detail proyek. Pisahkan paragraf dengan baris baru.' },
        { key: 'process', label: 'Proses berpikir', type: 'i18n-textarea', placeholder: 'Mulai dari masalahnya: …\nMemilih model: … karena …\n…', hint: 'Satu langkah per baris, tampil bernomor. Tulis "Judul singkat: isi" agar judulnya tebal.' },
        { key: 'model', label: 'Tentang modelnya', type: 'i18n-textarea', placeholder: 'Model ini bekerja dengan …', hint: 'Penjelasan cara kerja model/metode. Kosongkan untuk proyek non-ML. Pisahkan paragraf dengan baris baru.' },
        { key: 'product', label: 'Produknya (fitur / isi produk)', type: 'i18n-textarea', placeholder: 'Kontrol musik dengan gestur tangan\nOnboarding interaktif\n…', hint: 'Satu poin per baris. Apa yang bisa dilakukan produk ini.' },
        { key: 'contribution', label: 'Yang saya kerjakan & kontribusi', type: 'i18n-textarea', placeholder: 'Merancang alur pengenalan gestur\nMelatih model Create ML\n…', hint: 'Satu poin per baris.' },
        { key: 'impact', label: 'Dampak / hasil', type: 'i18n-textarea', placeholder: 'Masuk Top 50 dari 600+ tim\nAkurasi model 92%\n…', hint: 'Satu poin per baris. Angka konkret paling kuat.' },
        { key: 'learned', label: 'Yang saya pelajari', type: 'i18n-textarea', placeholder: 'Real-time ML soal pengalaman, bukan hanya akurasi\n…', hint: 'Satu poin per baris. Refleksi pribadi dari proyek ini.' },
        { key: 'tags', label: 'Tag / teknologi', type: 'tags', placeholder: 'Python, Swift, Streamlit', hint: 'Pisahkan dengan koma.' },
        { key: 'url', label: 'Link demo / website', type: 'url', half: true, placeholder: 'https://' },
        { key: 'repo', label: 'Link GitHub', type: 'url', half: true, placeholder: 'https://github.com/…' },
        { key: 'collaboration', label: 'Proyek kolaborasi / tim', type: 'toggle' },
        { key: 'team', label: 'Peran / info tim', type: 'i18n', placeholder: 'mis. Project Manager & Team Leader' },
        { key: 'featured', label: 'Tandai sebagai unggulan ✦', type: 'toggle' }
      ],
      title: i => i.title,
      meta: i => [tr(i.category), i.org, i.year].filter(Boolean).join(' · '),
      badges: i => [i.featured && 'Unggulan', i.collaboration && 'Kolaborasi'].filter(Boolean),
      thumb: true
    },
    experiences: {
      label: 'Pengalaman', singular: 'pengalaman',
      desc: 'Kerja, magang, dan freelance. Bulan otomatis ditampilkan sesuai bahasa.',
      fields: [
        { key: 'role', label: 'Posisi', required: true, placeholder: 'Data Scientist Intern' },
        ROLES_FIELD,
        { key: 'company', label: 'Perusahaan', half: true, placeholder: 'GoTo' },
        { key: 'location', label: 'Lokasi', half: true, placeholder: 'Jakarta (Remote)' },
        { key: 'start', label: 'Mulai', type: 'month', half: true },
        { key: 'end', label: 'Selesai', type: 'month', half: true },
        { key: 'current', label: 'Masih di sini (tampil "Sekarang")', type: 'toggle' },
        { key: 'description', label: 'Deskripsi', type: 'i18n-textarea', hint: 'Satu poin per baris.' }
      ],
      title: i => i.role,
      meta: i => [i.company, `${fmtMonth(i.start)} — ${i.current ? 'Sekarang' : fmtMonth(i.end)}`].filter(Boolean).join(' · '),
      badges: i => i.current ? ['Sekarang'] : []
    },
    organizations: {
      label: 'Organisasi', singular: 'organisasi',
      desc: 'Kepanitiaan, komunitas, dan kegiatan organisasi.',
      fields: [
        { key: 'role', label: 'Peran', type: 'i18n', required: true, placeholder: 'Koordinator Acara' },
        ROLES_FIELD,
        { key: 'company', label: 'Organisasi / acara', placeholder: 'National Informatics Webinar' },
        { key: 'start', label: 'Mulai', type: 'month', half: true },
        { key: 'end', label: 'Selesai (kosongkan jika masih)', type: 'month', half: true },
        { key: 'description', label: 'Deskripsi', type: 'i18n-textarea' }
      ],
      title: i => tr(i.role),
      meta: i => [i.company, `${fmtMonth(i.start)} — ${i.end ? fmtMonth(i.end) : 'Sekarang'}`].filter(Boolean).join(' · '),
      badges: () => []
    },
    education: {
      label: 'Pendidikan', singular: 'pendidikan',
      desc: 'Kuliah, sekolah, atau bootcamp.',
      fields: [
        { key: 'degree', label: 'Gelar / jurusan', type: 'i18n', required: true },
        { key: 'school', label: 'Institusi', half: true, placeholder: 'Universitas Udayana' },
        { key: 'gpa', label: 'IPK (opsional)', half: true, placeholder: '3.97 / 4.00' },
        { key: 'start', label: 'Mulai', type: 'month', half: true },
        { key: 'end', label: 'Selesai', type: 'month', half: true },
        { key: 'description', label: 'Keterangan', type: 'i18n-textarea' }
      ],
      title: i => tr(i.degree),
      meta: i => [i.school, i.gpa && 'IPK ' + i.gpa].filter(Boolean).join(' · '),
      badges: () => []
    },
    certifications: {
      label: 'Sertifikasi', singular: 'sertifikat / penghargaan',
      desc: 'Sertifikat (mis. dari LinkedIn) dan penghargaan/juara. Tambahkan link kredensial agar bisa dicek.',
      fields: [
        { key: 'kind', label: 'Jenis', type: 'select', options: [['cert', '📜 Sertifikat'], ['award', '🏆 Penghargaan']] },
        ROLES_FIELD,
        { key: 'name', label: 'Nama', type: 'i18n', required: true, placeholder: 'mis. Google Data Analytics' },
        { key: 'issuer', label: 'Penerbit', half: true, placeholder: 'Coursera / Dicoding / …' },
        { key: 'date', label: 'Tanggal terbit', type: 'month', half: true },
        { key: 'url', label: 'Link kredensial', type: 'url', placeholder: 'https://' },
        { key: 'image', label: 'Foto sertifikat (opsional)', type: 'image' }
      ],
      title: i => tr(i.name),
      meta: i => [i.issuer, fmtMonth(i.date)].filter(Boolean).join(' · '),
      badges: i => [i.kind === 'award' ? 'Penghargaan' : 'Sertifikat'],
      thumb: true
    }
  };

  const VIEWS = [
    { id: 'dashboard', label: 'Ringkasan' },
    { id: 'profile', label: 'Profil' },
    { id: 'roles', label: 'Role' },
    { id: 'projects', label: 'Proyek' },
    { id: 'experiences', label: 'Pengalaman' },
    { id: 'organizations', label: 'Organisasi' },
    { id: 'education', label: 'Pendidikan' },
    { id: 'certifications', label: 'Sertifikasi' },
    { id: 'skills', label: 'Keahlian' },
    { id: 'messages', label: 'Pesan' },
    { id: 'appearance', label: 'Tampilan' },
    { id: 'texts', label: 'Teks Situs' }
  ];

  const PRESETS = [
    { name: 'Ungu & Hijau', purple: '#8b5cf6', purpleDeep: '#5b21b6', green: '#b4f461', bg: '#0c0812' },
    { name: 'Ungu & Mint', purple: '#a78bfa', purpleDeep: '#6d28d9', green: '#5eead4', bg: '#0b0a14' },
    { name: 'Lavender & Lime', purple: '#c084fc', purpleDeep: '#7e22ce', green: '#d9f99d', bg: '#100a16' },
    { name: 'Indigo & Hijau', purple: '#6366f1', purpleDeep: '#3730a3', green: '#4ade80', bg: '#080a14' },
    { name: 'Magenta & Neon', purple: '#d946ef', purpleDeep: '#86198f', green: '#a3e635', bg: '#0f0712' }
  ];

  let data = null;
  let view = 'dashboard';
  let editLang = 'en';

  const langs = () => data.settings?.languages || [{ code: 'en', label: 'English' }];
  const tr = v => {
    if (v == null) return '';
    if (typeof v !== 'object') return String(v);
    return v[editLang] || v[data.settings?.defaultLang] || Object.values(v).find(Boolean) || '';
  };
  const fmtMonth = v => {
    const m = /^(\d{4})-(\d{2})$/.exec(v || '');
    if (!m) return v || '';
    return new Intl.DateTimeFormat('id-ID', { month: 'short', year: 'numeric' }).format(new Date(+m[1], +m[2] - 1, 1));
  };

  /* ---------- API ---------- */
  async function api(method, url, body) {
    const opts = { method, headers: {} };
    if (body instanceof FormData) opts.body = body;
    else if (body !== undefined) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
    const res = await fetch(url, opts);
    const json = await res.json().catch(() => ({}));
    if (res.status === 401 && url !== '/api/login') { showLogin(); throw new Error('Sesi habis, silakan login lagi.'); }
    if (res.status === 413) throw new Error(`File terlalu besar. Maksimal ${data?.meta?.maxUploadMb || 4} MB.`);
    if (!res.ok) throw new Error(json.error || 'Terjadi kesalahan.');
    return json;
  }

  function toast(msg, err = false) {
    const el = document.createElement('div');
    el.className = 'toast' + (err ? ' toast--err' : '');
    el.textContent = msg;
    $('#toasts').append(el);
    setTimeout(() => { el.style.transition = 'opacity .3s'; el.style.opacity = 0; setTimeout(() => el.remove(), 300); }, 2600);
  }

  /* ---------- Login ---------- */
  function showLogin() {
    $('#app').hidden = true;
    $('#login').hidden = false;
    setTimeout(() => $('#loginForm input').focus(), 50);
  }

  $('#loginForm').addEventListener('submit', async e => {
    e.preventDefault();
    const btn = $('button', e.target), err = $('#loginErr');
    btn.disabled = true; err.textContent = '';
    try {
      await api('POST', '/api/login', { password: e.target.password.value });
      e.target.reset();
      await boot();
    } catch (ex) { err.textContent = ex.message; }
    finally { btn.disabled = false; }
  });

  async function logout() {
    await api('POST', '/api/logout').catch(() => {});
    data = null;
    showLogin();
  }
  $('#logoutBtn').addEventListener('click', logout);
  $('#logoutBtnM').addEventListener('click', logout);

  async function boot() {
    data = await api('GET', '/api/admin/data');
    ['roles', 'projects', 'experiences', 'organizations', 'education', 'certifications', 'skills', 'messages'].forEach(k => data[k] ||= []);
    data.profile ||= {};
    data.settings ||= {};
    data.ui ||= {};
    editLang = data.settings.defaultLang || langs()[0].code;
    $('#login').hidden = true;
    $('#app').hidden = false;
    route();
  }

  /* ---------- Navigasi ---------- */
  function counts() {
    const c = {};
    ['roles', 'projects', 'experiences', 'organizations', 'education', 'certifications', 'skills'].forEach(k => c[k] = data[k].length);
    c.messages = data.messages.filter(m => !m.read).length;
    return c;
  }

  function renderNav() {
    const c = counts();
    const html = VIEWS.map(v => {
      const n = c[v.id];
      const badge = n === undefined || (v.id === 'messages' && !n) ? '' :
        `<span class="count${v.id === 'messages' ? ' count--alert' : ''}">${n}</span>`;
      const sep = v.id === 'appearance' ? '<div class="nav-sep">Pengaturan</div>' : '';
      return `${sep}<button class="nav-item${view === v.id ? ' is-active' : ''}" data-view="${v.id}">${ICONS[v.id]}<span>${v.label}</span>${badge}</button>`;
    }).join('');
    $('#sideNav').innerHTML = html;
    $('#tabbar').innerHTML = html.replace('<div class="nav-sep">Pengaturan</div>', '');
  }

  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-view]');
    if (btn) location.hash = btn.dataset.view;
    const lb = e.target.closest('[data-edit-lang]');
    if (lb) setEditLang(lb.dataset.editLang);
  });
  addEventListener('hashchange', () => data && route());

  function route() {
    const h = location.hash.slice(1);
    view = VIEWS.some(v => v.id === h) ? h : 'dashboard';
    renderNav();
    const main = $('#main');
    main.onclick = null;
    const r = { dashboard: renderDashboard, profile: renderProfile, skills: renderSkills, messages: renderMessages, appearance: renderAppearance, texts: renderTexts }[view];
    if (r) r(main); else renderCollection(main, view);
    scrollTo({ top: 0 });
    $('#tabbar .is-active')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }

  /* ---------- Bahasa yang sedang diedit ---------- */
  function langTabs() {
    if (langs().length < 2) return '';
    return `<div class="lang-tabs" role="group" aria-label="Bahasa yang diedit"><span>Isi bahasa:</span>${langs().map(l =>
      `<button type="button" class="${l.code === editLang ? 'is-active' : ''}" data-edit-lang="${esc(l.code)}">${esc(l.label)}</button>`).join('')}</div>`;
  }
  function setEditLang(code) {
    editLang = code;
    $$('[data-edit-lang]').forEach(b => b.classList.toggle('is-active', b.dataset.editLang === code));
    $$('[data-lang-input]').forEach(el => { el.hidden = el.dataset.langInput !== code; });
    $$('.i18n-dots').forEach(updateDots);
  }
  function updateDots(box) {
    const field = box.closest('.field');
    box.innerHTML = langs().map(l => {
      const inp = $(`[data-lang-input="${l.code}"]`, field);
      const filled = inp && inp.value.trim();
      return `<i class="${filled ? 'on' : ''}${l.code === editLang ? ' cur' : ''}" title="${esc(l.label)}${filled ? '' : ' (kosong)'}">${esc(l.code)}</i>`;
    }).join('');
  }
  document.addEventListener('input', e => {
    if (!e.target.matches('[data-lang-input]')) return;
    const dots = e.target.closest('.field')?.querySelector('.i18n-dots');
    if (dots) updateDots(dots);
  });

  /* ---------- Ringkasan ---------- */
  function renderDashboard(main) {
    const c = counts();
    const recent = data.messages.slice(0, 4);
    main.innerHTML = `
      <div class="page-head">
        <div><h1>Halo, ${esc((data.profile.heroName || data.profile.name || 'Admin').split(' ')[0])} 👋</h1><p>Kelola isi portofolio dari sini. Perubahan langsung tampil di situs.</p></div>
        <a class="btn btn--ghost" href="/" target="_blank" rel="noopener">Lihat situs ↗</a>
      </div>
      ${data.meta?.storage === 'readonly' ? `<div class="warn"><b>⚠️ Penyimpanan belum terhubung</b>Situs tampil dengan data awal, tapi perubahan belum bisa disimpan. Di Vercel buka <b>Storage → Create → Blob</b> (pilih <b>Private</b>), hubungkan ke project ini, lalu <b>Redeploy</b>.</div>` : ''}
      <div class="stats">
        <button class="stat-card stat-card--purple" data-view="projects"><b>${c.projects}</b><span>Proyek</span></button>
        <button class="stat-card" data-view="experiences"><b>${c.experiences}</b><span>Pengalaman</span></button>
        <button class="stat-card" data-view="certifications"><b>${c.certifications}</b><span>Sertifikasi</span></button>
        <button class="stat-card" data-view="messages"><b>${c.messages}</b><span>Pesan belum dibaca</span></button>
      </div>
      <div class="dash-grid">
        <div class="card">
          <h2 class="card__title">Tambah cepat</h2>
          <div class="quick">
            <button class="btn btn--green" data-quick="projects">+ Proyek</button>
            <button class="btn btn--purple" data-quick="experiences">+ Pengalaman</button>
            <button class="btn btn--ghost" data-quick="certifications">+ Sertifikat</button>
            <button class="btn btn--ghost" data-quick="organizations">+ Organisasi</button>
            <button class="btn btn--ghost" data-view="skills">+ Keahlian</button>
          </div>
          ${data.roles.length ? `<h2 class="card__title" style="margin-top:26px">Lihat per role</h2>
          <div class="role-links">
            <div class="role-link"><b>✦ Semua bidang</b><a href="/" target="_blank" rel="noopener">Situs ↗</a><a href="${esc(data.profile.resume || '/cv')}" target="_blank" rel="noopener">CV ↗</a></div>
            ${data.roles.map(r => { const k = encodeURIComponent(r.slug || r.id); return `<div class="role-link"><b>${esc(r.icon || '')} ${esc(tr(r.name))}</b><a href="/?role=${k}" target="_blank" rel="noopener">Situs ↗</a><a href="${esc(r.cv || '/cv?role=' + k)}" target="_blank" rel="noopener">CV ↗</a></div>`; }).join('')}
          </div>
          <p class="muted" style="margin:10px 0 0;font-size:.82rem">Kirim link role ke rekruter, mis. <code>/?role=data-science</code>, supaya yang tampil langsung sesuai posisi yang dilamar.</p>` : ''}
          <h2 class="card__title" style="margin-top:26px">Ubah tampilan</h2>
          <div class="quick">
            <button class="btn btn--ghost" data-view="appearance">🎨 Warna, font & bahasa</button>
            <button class="btn btn--ghost" data-view="texts">✏️ Teks situs</button>
          </div>
        </div>
        <div class="card">
          <h2 class="card__title">Pesan terbaru ${data.messages.length ? '<button class="btn btn--sm btn--ghost" data-view="messages">Semua</button>' : ''}</h2>
          ${recent.length ? recent.map(m => `
            <div class="mini-msg"><b>${esc(m.name)}</b> ${m.read ? '' : '<span class="badge">Baru</span>'}<p>${esc(m.message)}</p></div>`).join('')
            : '<p class="muted" style="margin:0">Belum ada pesan masuk.</p>'}
        </div>
      </div>`;
    $$('[data-quick]', main).forEach(b => b.addEventListener('click', () => openItemForm(b.dataset.quick)));
  }

  /* ---------- Profil ---------- */
  function renderProfile(main) {
    const p = data.profile;
    main.innerHTML = `
      <div class="page-head"><div><h1>Profil</h1><p>Isi hero, bagian tentang, dan kontak. Kolom bertanda 🌐 punya versi tiap bahasa.</p></div>${langTabs()}</div>
      <form id="profileForm" novalidate>
        <div class="card form-stack">
          <h2 class="card__title">Identitas</h2>
          <div class="grid-2">
            ${imageField({ key: 'avatar', label: 'Foto utama (hero)', hint: 'Foto potret (4:5) paling bagus. Di HP tampil bulat.' }, p.avatar, true)}
            ${imageField({ key: 'aboutPhoto', label: 'Foto bagian Tentang (opsional)', hint: 'Kosongkan untuk memakai foto utama.' }, p.aboutPhoto)}
          </div>
          ${toggleField({ key: 'heroPhoto', label: 'Tampilkan foto di hero (bagian paling atas)' }, p.heroPhoto !== false)}
          <div class="grid-2">
            ${textField({ key: 'name', label: 'Nama lengkap', required: true }, p.name)}
            ${textField({ key: 'heroName', label: 'Nama besar di hero', placeholder: 'mis. Ayu Juliana', hint: 'Dipecah jadi 2 baris. Kosongkan untuk pakai nama lengkap.' }, p.heroName)}
          </div>
          ${i18nField({ key: 'role', label: 'Jabatan singkat', placeholder: 'Data Scientist & Software Engineer' }, p.role)}
          ${textField({ key: 'roles', label: 'Peran yang berganti-ganti di hero', placeholder: 'Data Scientist, Software Engineer, QA Engineer', hint: 'Pisahkan dengan koma. Muncul bergantian setelah "Saya seorang / I\'m a".' }, (p.roles || []).join(', '))}
          ${i18nField({ key: 'tagline', label: 'Tagline' }, p.tagline)}
          ${i18nField({ key: 'about', label: 'Tentang saya', textarea: true, hint: 'Apit kata dengan *bintang* agar disorot hijau, mis. *Machine Learning*.' }, p.about)}
          ${toggleField({ key: 'available', label: 'Tampilkan status "Terbuka untuk peluang"' }, p.available)}
        </div>
        <div class="card form-stack">
          <h2 class="card__title">Kontak & lokasi</h2>
          <div class="grid-2">
            ${textField({ key: 'email', label: 'Email', type: 'email' }, p.email)}
            ${textField({ key: 'phone', label: 'Telepon / WhatsApp', hint: 'Di situs jadi link WhatsApp.' }, p.phone)}
          </div>
          ${i18nField({ key: 'location', label: 'Lokasi', placeholder: 'Denpasar, Bali' }, p.location)}
          <div class="grid-2">
            ${textField({ key: 'timezone', label: 'Zona waktu', placeholder: 'Asia/Makassar', hint: 'WIB: Asia/Jakarta · WITA: Asia/Makassar · WIT: Asia/Jayapura' }, p.timezone)}
            ${textField({ key: 'resume', label: 'Link CV umum (opsional)', type: 'url', placeholder: 'https://drive.google.com/…', hint: 'Kosongkan = pakai CV otomatis (/cv). CV per role diatur di menu Role.' }, p.resume)}
          </div>
        </div>
        <div class="card">
          <h2 class="card__title">Media sosial <button type="button" class="btn btn--sm btn--ghost" data-add="socials">+ Tambah</button></h2>
          <div class="repeater" id="rep-socials"></div>
        </div>
        <div class="card">
          <h2 class="card__title">Angka statistik <button type="button" class="btn btn--sm btn--ghost" data-add="stats">+ Tambah</button></h2>
          <p class="muted" style="margin:-8px 0 14px;font-size:.85rem">Keterangan mengikuti bahasa yang dipilih di atas.</p>
          <div class="repeater" id="rep-stats"></div>
        </div>
        <div class="save-bar"><button class="btn btn--green" type="submit">Simpan profil</button></div>
      </form>`;

    const addSocial = (s = {}) => {
      const row = document.createElement('div');
      row.className = 'repeater__row';
      row.innerHTML = `<input data-k="label" placeholder="Nama (mis. LinkedIn)" value="${esc(s.label || '')}">
        <input data-k="url" placeholder="https://…" value="${esc(s.url || '')}">
        <button type="button" class="icon-btn icon-btn--danger" aria-label="Hapus baris">✕</button>`;
      $('button', row).onclick = () => row.remove();
      $('#rep-socials').append(row);
    };
    const addStat = (s = {}) => {
      const row = document.createElement('div');
      row.className = 'repeater__row';
      const label = typeof s.label === 'object' ? s.label : { [editLang]: s.label || '' };
      row.innerHTML = `<input data-k="value" placeholder="Angka (mis. 3.97)" value="${esc(s.value || '')}">
        <div class="field field--bare">${langs().map(l => `<input data-k="label" data-lang-input="${esc(l.code)}" ${l.code === editLang ? '' : 'hidden'} placeholder="Keterangan (${esc(l.label)})" value="${esc(label[l.code] || '')}">`).join('')}</div>
        <button type="button" class="icon-btn icon-btn--danger" aria-label="Hapus baris">✕</button>`;
      $('button', row).onclick = () => row.remove();
      $('#rep-stats').append(row);
    };
    (p.socials || []).forEach(addSocial);
    (p.stats || []).forEach(addStat);
    $$('[data-add]', main).forEach(b => b.addEventListener('click', () => b.dataset.add === 'socials' ? addSocial() : addStat()));

    const form = $('#profileForm');
    bindImageFields(form);
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (!validate(form)) return;
      const body = readForm(form);
      body.available = form.available.checked;
      body.heroPhoto = form.heroPhoto.checked;
      body.roles = String(body.roles || '').split(',').map(s => s.trim()).filter(Boolean);
      body.socials = $$('#rep-socials .repeater__row').map(r => ({ label: $('[data-k=label]', r).value, url: $('[data-k=url]', r).value }));
      body.stats = $$('#rep-stats .repeater__row').map(r => ({
        value: $('[data-k=value]', r).value,
        label: Object.fromEntries($$('[data-k=label]', r).map(i => [i.dataset.langInput, i.value.trim()]))
      }));
      const btn = $('button[type=submit]', form);
      btn.disabled = true;
      try {
        data.profile = await api('PUT', '/api/admin/profile', body);
        toast('Profil tersimpan ✦');
      } catch (ex) { toast(ex.message, true); }
      finally { btn.disabled = false; }
    });
  }

  /* ---------- Koleksi ---------- */
  function renderCollection(main, col) {
    const cfg = COLLECTIONS[col];
    const list = data[col];
    main.innerHTML = `
      <div class="page-head">
        <div><h1>${cfg.label}</h1><p>${cfg.desc}</p></div>
        <button class="btn btn--green" id="addBtn">+ Tambah ${cfg.singular}</button>
      </div>
      ${list.length ? `<div class="list">${list.map((item, i) => `
        <div class="item">
          ${cfg.thumb ? `<div class="item__thumb">${(item.image || item.images?.[0]) ? `<img src="${esc(item.image || item.images[0])}" alt="">` : esc((cfg.title(item) || '?').charAt(0).toUpperCase())}${item.images?.length ? `<span class="item__count">📷 ${item.images.length}</span>` : ''}</div>` : ''}
          <div class="item__body">
            <p class="item__title">${esc(cfg.title(item) || '(tanpa judul)')} ${cfg.badges(item).map(b => `<span class="badge">${esc(b)}</span>`).join('')} ${roleBadges(item)}</p>
            ${cfg.links ? `<div class="item__links">${cfg.links(item).map(([u, l]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(l)}</a>`).join('')}</div>` : ''}
            <div class="item__meta">${esc(cfg.meta(item))}</div>
          </div>
          <div class="item__actions">
            <button class="icon-btn" data-move="-1" data-i="${i}" aria-label="Naikkan" ${i === 0 ? 'disabled' : ''}>↑</button>
            <button class="icon-btn" data-move="1" data-i="${i}" aria-label="Turunkan" ${i === list.length - 1 ? 'disabled' : ''}>↓</button>
            <button class="icon-btn" data-edit="${i}" aria-label="Ubah">✎</button>
            <button class="icon-btn icon-btn--danger" data-del="${i}" aria-label="Hapus">🗑</button>
          </div>
        </div>`).join('')}</div>`
      : `<div class="empty-state"><b>Belum ada ${cfg.singular}</b>Klik "Tambah ${cfg.singular}" untuk membuat yang pertama.</div>`}`;

    $('#addBtn').addEventListener('click', () => openItemForm(col));
    main.onclick = async e => {
      const t = e.target.closest('button');
      if (!t) return;
      if (t.dataset.edit !== undefined) openItemForm(col, list[+t.dataset.edit]);
      if (t.dataset.del !== undefined) {
        const item = list[+t.dataset.del];
        if (!(await confirmBox(`Hapus "${cfg.title(item) || cfg.singular}"?`))) return;
        try {
          await api('DELETE', `/api/admin/${col}/${item.id}`);
          data[col] = data[col].filter(x => x.id !== item.id);
          toast(`${cfg.label}: data dihapus`);
          route();
        } catch (ex) { toast(ex.message, true); }
      }
      if (t.dataset.move !== undefined) {
        const i = +t.dataset.i, j = i + +t.dataset.move;
        [list[i], list[j]] = [list[j], list[i]];
        route();
        try { await api('PUT', `/api/admin/${col}/reorder`, { ids: list.map(x => x.id) }); }
        catch (ex) { toast(ex.message, true); }
      }
    };
  }

  function openItemForm(col, item = null) {
    const cfg = COLLECTIONS[col];
    openModal(`${item ? 'Ubah' : 'Tambah'} ${cfg.singular}`, buildFields(cfg.fields, item || {}, col), async form => {
      const body = readForm(form);
      cfg.fields.filter(f => f.type === 'toggle').forEach(f => { body[f.key] = form[f.key].checked; });
      if (cfg.fields.some(f => f.type === 'roles')) body.roles = readRoles(form);
      if (item) {
        Object.assign(item, await api('PUT', `/api/admin/${col}/${item.id}`, body));
        toast(`${cfg.label} diperbarui ✦`);
      } else {
        data[col].unshift(await api('POST', `/api/admin/${col}`, body));
        toast(`${cfg.label} ditambahkan ✦`);
      }
      if (view !== col) location.hash = col; else route();
    });
  }

  /* ---------- Keahlian ---------- */
  let lastSkillRoles = [];
  function renderSkills(main) {
    const groups = new Map();
    data.skills.forEach(s => {
      const key = JSON.stringify(s.group || {});
      if (!groups.has(key)) groups.set(key, { group: s.group || {}, items: [] });
      groups.get(key).items.push(s);
    });
    const glist = [...groups.values()];
    main.innerHTML = `
      <div class="page-head"><div><h1>Keahlian</h1><p>Dikelompokkan per grup. Nama grup bisa beda tiap bahasa (mis. "Bahasa" / "Languages").</p></div></div>
      <form class="card" id="skillForm" novalidate>
        <div class="skill-add">
          ${textField({ key: 'name', label: 'Nama keahlian', required: true, placeholder: 'mis. TensorFlow' })}
          <label class="field"><span>Grup</span>
            <select name="groupIdx">${glist.map((g, i) => `<option value="${i}">${esc(tr(g.group) || '—')}</option>`).join('')}<option value="new">+ Grup baru…</option></select>
          </label>
          <button class="btn btn--green" type="submit">+ Tambah</button>
        </div>
        <div class="new-group" id="newGroup" ${glist.length ? 'hidden' : ''}>${i18nField({ key: 'group', label: 'Nama grup baru' }, {})}</div>
        <div style="margin-top:14px">${rolesField({ label: 'Tampil untuk role', hint: 'Kosongkan = tampil di semua role.' }, lastSkillRoles)}</div>
      </form>
      ${glist.length ? `<div class="skill-groups">${glist.map((g, gi) => `
        <div class="card">
          <h2 class="card__title">${esc(tr(g.group) || '—')} <span class="card__tools"><span class="badge badge--purple">${g.items.length}</span><button type="button" class="icon-btn" data-group="${gi}" aria-label="Ganti nama grup">✎</button></span></h2>
          <div class="chips">${g.items.map(s => `
            <span class="chip">
              <button type="button" class="chip__name" data-edit="${s.id}" title="Ubah">${esc(s.name)}${(s.roles || []).length ? ` <em>${(s.roles || []).map(id => esc(data.roles.find(r => r.id === id)?.icon || '')).join('')}</em>` : ''}</button>
              <button type="button" data-del="${s.id}" aria-label="Hapus ${esc(s.name)}">✕</button>
            </span>`).join('')}</div>
        </div>`).join('')}</div>`
      : '<div class="empty-state" style="margin-top:16px"><b>Belum ada keahlian</b>Tambahkan lewat form di atas.</div>'}`;

    const form = $('#skillForm');
    form.groupIdx.addEventListener('change', () => { $('#newGroup').hidden = form.groupIdx.value !== 'new'; });
    if (!glist.length) form.groupIdx.value = 'new';
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (!validate(form)) return;
      const isNew = form.groupIdx.value === 'new';
      const group = isNew ? readForm($('#newGroup')).group : glist[+form.groupIdx.value].group;
      if (isNew && !Object.values(group || {}).some(Boolean)) { toast('Isi nama grup baru.', true); return; }
      try {
        lastSkillRoles = readRoles(form);
        const saved = await api('POST', '/api/admin/skills?position=end', { name: form.name.value, group, roles: lastSkillRoles });
        data.skills.push(saved);
        toast('Keahlian ditambahkan ✦');
        const keep = form.groupIdx.value;
        route();
        const f2 = $('#skillForm');
        if (keep !== 'new') f2.groupIdx.value = keep;
        f2.name.focus();
      } catch (ex) { toast(ex.message, true); }
    });

    main.onclick = async e => {
      const t = e.target.closest('button');
      if (!t) return;
      if (t.dataset.group !== undefined) {
        const g = glist[+t.dataset.group];
        openModal('Ganti nama grup', langTabs() + i18nField({ key: 'group', label: 'Nama grup', required: true }, g.group), async f => {
          const group = readForm(f).group;
          for (const s of g.items) Object.assign(s, await api('PUT', `/api/admin/skills/${s.id}`, { group }));
          toast('Grup diperbarui ✦'); route();
        });
        return;
      }
      if (t.dataset.edit) {
        const sk = data.skills.find(s => s.id === t.dataset.edit);
        if (!sk) return;
        openModal('Ubah keahlian', textField({ key: 'name', label: 'Nama keahlian', required: true }, sk.name) + rolesField(ROLES_FIELD, sk.roles), async f => {
          Object.assign(sk, await api('PUT', `/api/admin/skills/${sk.id}`, { name: f.name.value, roles: readRoles(f) }));
          toast('Keahlian diperbarui ✦'); route();
        });
        return;
      }
      const skill = data.skills.find(s => s.id === t.dataset.del);
      if (!skill) return;
      if (!(await confirmBox(`Hapus keahlian "${skill.name}"?`))) return;
      try {
        await api('DELETE', `/api/admin/skills/${skill.id}`);
        data.skills = data.skills.filter(s => s.id !== skill.id);
        toast('Keahlian dihapus'); route();
      } catch (ex) { toast(ex.message, true); }
    };
  }

  /* ---------- Pesan ---------- */
  function renderMessages(main) {
    const list = data.messages;
    const fmt = d => new Date(d).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
    main.innerHTML = `
      <div class="page-head"><div><h1>Pesan</h1><p>Pesan dari form kontak di situs.</p></div></div>
      ${list.length ? `<div class="list">${list.map(m => `
        <article class="msg${m.read ? '' : ' is-unread'}">
          <div class="msg__head">
            <div class="msg__from">${esc(m.name)} ${m.read ? '' : '<span class="badge">Baru</span>'}<small>${esc(m.email)}</small></div>
            <span class="msg__date">${fmt(m.date)}</span>
          </div>
          <p class="msg__text">${esc(m.message)}</p>
          <div class="msg__actions">
            <a class="btn btn--sm btn--green" href="mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent('Re: portfolio')}">Balas via email</a>
            <button class="btn btn--sm btn--ghost" data-read="${m.id}">${m.read ? 'Tandai belum dibaca' : 'Tandai sudah dibaca'}</button>
            <button class="btn btn--sm btn--ghost" data-del="${m.id}">Hapus</button>
          </div>
        </article>`).join('')}</div>`
      : '<div class="empty-state"><b>Kotak masuk kosong</b>Pesan dari pengunjung akan muncul di sini.</div>'}`;

    main.onclick = async e => {
      const t = e.target.closest('button');
      if (!t) return;
      const m = list.find(x => x.id === (t.dataset.read || t.dataset.del));
      if (!m) return;
      try {
        if (t.dataset.read) Object.assign(m, await api('PATCH', `/api/admin/messages/${m.id}`, { read: !m.read }));
        else {
          if (!(await confirmBox(`Hapus pesan dari ${m.name}?`))) return;
          await api('DELETE', `/api/admin/messages/${m.id}`);
          data.messages = data.messages.filter(x => x.id !== m.id);
          toast('Pesan dihapus');
        }
        route();
      } catch (ex) { toast(ex.message, true); }
    };
  }

  /* ---------- Tampilan: warna, font, section, bahasa ---------- */
  function renderAppearance(main) {
    const s = data.settings;
    const t = { ...PRESETS[0], ...(s.theme || {}) };
    const fonts = data.meta?.fonts || ['Plus Jakarta Sans'];
    const SECTION_LABELS = {
      marquee: 'Pita berjalan (marquee)', about: 'Tentang', work: 'Proyek', experience: 'Pengalaman',
      organizations: 'Organisasi', education: 'Pendidikan', certifications: 'Sertifikasi & penghargaan', skills: 'Keahlian', contact: 'Kontak'
    };
    const sections = s.sections || {};
    main.innerHTML = `
      <div class="page-head"><div><h1>Tampilan</h1><p>Ubah warna, font judul, bagian yang ditampilkan, dan bahasa situs.</p></div>
        <a class="btn btn--ghost" href="/" target="_blank" rel="noopener">Lihat hasil ↗</a></div>
      <form id="appearanceForm" novalidate>
        <div class="card form-stack">
          <h2 class="card__title">Warna</h2>
          <div class="presets">${PRESETS.map((p, i) => `
            <button type="button" class="preset" data-preset="${i}" style="--p1:${p.purple};--p2:${p.green};--p3:${p.bg}">
              <i></i><span>${esc(p.name)}</span></button>`).join('')}</div>
          <div class="colors">
            ${[['purple', 'Ungu utama'], ['purpleDeep', 'Ungu gelap (loader, menu)'], ['green', 'Hijau aksen'], ['bg', 'Latar belakang']].map(([k, l]) => `
              <label class="color-field"><input type="color" name="${k}" value="${esc(t[k])}"><span>${l}<small>${esc(t[k])}</small></span></label>`).join('')}
          </div>
          <div class="theme-preview" id="themePreview"><b>Aa</b><span>Pratinjau</span><i></i></div>
        </div>
        <div class="card form-stack">
          <h2 class="card__title">Font judul</h2>
          <div class="fonts">${fonts.map(f => `
            <label class="font-opt"><input type="radio" name="font" value="${esc(f)}" ${f === (s.font || 'Plus Jakarta Sans') ? 'checked' : ''}><span style="font-family:'${esc(f)}',var(--f-display)">${esc(f)}</span></label>`).join('')}</div>
          <small class="muted">Font dimuat dari Google Fonts saat situs dibuka.</small>
        </div>
        <div class="card form-stack">
          <h2 class="card__title">Bagian yang ditampilkan</h2>
          <div class="toggles">${Object.entries(SECTION_LABELS).map(([k, l]) => toggleField({ key: 'sec_' + k, label: l }, sections[k] !== false)).join('')}</div>
        </div>
        <div class="card form-stack">
          <h2 class="card__title">Bahasa situs <button type="button" class="btn btn--sm btn--ghost" id="addLang">+ Tambah bahasa</button></h2>
          <p class="muted" style="margin:0;font-size:.88rem">Pengunjung bisa memilih bahasa lewat tombol di navigasi. Bahasa utama dipakai saat pertama kali dibuka. Untuk bahasa baru, isi teksnya di menu <b>Teks Situs</b> dan tiap konten (kolom 🌐).</p>
          <div class="langs" id="langList"></div>
        </div>
        <div class="card form-stack">
          <h2 class="card__title">Cadangan data</h2>
          <p class="muted" style="margin:0;font-size:.88rem">Unduh semua isi portofolio sebagai file, atau pulihkan dari file cadangan (mis. memindahkan isian dari laptop ke Vercel). Data saat ini otomatis dicadangkan sebelum dipulihkan. Foto perlu diunggah ulang jika pindah server.</p>
          <div class="quick">
            <a class="btn btn--ghost" href="/api/admin/export">⬇ Unduh cadangan</a>
            <label class="btn btn--ghost">⬆ Pulihkan dari file<input type="file" id="importFile" accept="application/json,.json" hidden></label>
          </div>
        </div>
        <div class="save-bar"><button class="btn btn--green" type="submit">Simpan tampilan</button></div>
      </form>`;
    $('#importFile').addEventListener('change', async e => {
      const file = e.target.files[0];
      e.target.value = '';
      if (!file) return;
      let json;
      try { json = JSON.parse(await file.text()); } catch { toast('File tidak bisa dibaca (harus .json).', true); return; }
      if (!(await confirmBox('Ganti semua isi portofolio dengan file ini?', 'Pulihkan'))) return;
      try {
        await api('POST', '/api/admin/import', json);
        toast('Data dipulihkan ✦');
        await boot();
      } catch (ex) { toast(ex.message, true); }
    });

    const form = $('#appearanceForm');
    const preview = () => {
      const pv = $('#themePreview');
      pv.style.setProperty('--p1', form.purple.value);
      pv.style.setProperty('--p2', form.green.value);
      pv.style.setProperty('--p3', form.bg.value);
      $$('.color-field', form).forEach(l => { $('small', l).textContent = $('input', l).value; });
    };
    form.addEventListener('input', e => { if (e.target.type === 'color') preview(); });
    $$('[data-preset]', form).forEach(b => b.addEventListener('click', () => {
      const p = PRESETS[+b.dataset.preset];
      ['purple', 'purpleDeep', 'green', 'bg'].forEach(k => { form[k].value = p[k]; });
      preview();
    }));
    preview();

    let langList = langs().map(l => ({ ...l }));
    let def = s.defaultLang || langList[0].code;
    const drawLangs = () => {
      $('#langList').innerHTML = langList.map((l, i) => `
        <div class="lang-row">
          <input data-i="${i}" data-k="code" value="${esc(l.code)}" placeholder="kode, mis. ja" maxlength="8" ${['id', 'en'].includes(l.code) && l.saved ? 'readonly' : ''}>
          <input data-i="${i}" data-k="label" value="${esc(l.label)}" placeholder="Nama, mis. 日本語">
          <label class="radio"><input type="radio" name="defLang" value="${i}" ${l.code === def ? 'checked' : ''}> Utama</label>
          <button type="button" class="icon-btn icon-btn--danger" data-rm="${i}" aria-label="Hapus bahasa" ${langList.length < 2 ? 'disabled' : ''}>✕</button>
        </div>`).join('');
    };
    langList.forEach(l => l.saved = true);
    drawLangs();
    $('#langList').addEventListener('input', e => {
      const i = e.target.dataset.i;
      if (i !== undefined) langList[+i][e.target.dataset.k] = e.target.value.trim();
      if (e.target.name === 'defLang') def = langList[+e.target.value].code;
    });
    $('#langList').addEventListener('change', e => { if (e.target.name === 'defLang') def = langList[+e.target.value].code; });
    $('#langList').addEventListener('click', e => {
      const b = e.target.closest('[data-rm]');
      if (!b) return;
      const removed = langList.splice(+b.dataset.rm, 1)[0];
      if (removed.code === def) def = langList[0].code;
      drawLangs();
    });
    $('#addLang').addEventListener('click', () => { langList.push({ code: '', label: '' }); drawLangs(); $('#langList .lang-row:last-child input').focus(); });

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const bad = langList.find(l => !/^[a-z]{2,3}(-[A-Za-z]{2,4})?$/.test(l.code) || !l.label);
      if (bad) { toast('Kode bahasa harus 2–3 huruf kecil (mis. ja, ko, fr) dan nama wajib diisi.', true); return; }
      const body = {
        theme: Object.fromEntries(['purple', 'purpleDeep', 'green', 'bg'].map(k => [k, form[k].value])),
        font: (form.querySelector('input[name=font]:checked') || {}).value,
        sections: Object.fromEntries(Object.keys(SECTION_LABELS).map(k => [k, form['sec_' + k].checked])),
        languages: langList.map(({ code, label }) => ({ code, label })),
        defaultLang: def
      };
      const btn = $('button[type=submit]', form);
      btn.disabled = true;
      try {
        data.settings = await api('PUT', '/api/admin/settings', body);
        if (!langs().some(l => l.code === editLang)) editLang = data.settings.defaultLang;
        toast('Tampilan tersimpan ✦ Buka situs untuk melihat hasilnya.');
        route();
      } catch (ex) { toast(ex.message, true); }
      finally { btn.disabled = false; }
    });
  }

  /* ---------- Teks situs (label menu, judul bagian, tombol, dll.) ---------- */
  function renderTexts(main) {
    const ui = data.ui;
    const keys = [...new Set(Object.values(ui).flatMap(d => Object.keys(d || {})))];
    const def = data.settings.defaultLang;
    const ref = langs().find(l => l.code !== editLang)?.code || def;
    main.innerHTML = `
      <div class="page-head"><div><h1>Teks Situs</h1><p>Semua kata di situs: menu, judul bagian, tombol, pesan form. Pilih bahasa lalu ubah sesukamu.</p></div>${langTabs()}</div>
      <div class="card">
        <label class="field" style="margin-bottom:16px"><span>Cari</span><input id="textSearch" placeholder="mis. kontak, projects, tombol…"></label>
        <form id="textsForm" class="texts">${keys.map(k => `
          <label class="text-row" data-k="${esc(k)}">
            <span class="text-row__key">${esc(k)}<small>${esc(ui[ref]?.[k] || '')}</small></span>
            ${langs().map(l => `<input data-key="${esc(k)}" data-lang-input="${esc(l.code)}" ${l.code === editLang ? '' : 'hidden'} value="${esc(ui[l.code]?.[k] || '')}" placeholder="${esc(ui[def]?.[k] || ui.en?.[k] || '')}">`).join('')}
          </label>`).join('')}
          <div class="save-bar"><button class="btn btn--green" type="submit">Simpan teks</button></div>
        </form>
      </div>`;
    $('#textSearch').addEventListener('input', e => {
      const q = e.target.value.toLowerCase();
      $$('.text-row', main).forEach(r => { r.hidden = q && !r.textContent.toLowerCase().includes(q) && !$$('input', r).some(i => i.value.toLowerCase().includes(q)); });
    });
    $('#textsForm').addEventListener('submit', async e => {
      e.preventDefault();
      const out = {};
      langs().forEach(l => { out[l.code] = { ...(ui[l.code] || {}) }; });
      $$('#textsForm input[data-key]').forEach(i => { (out[i.dataset.langInput] ||= {})[i.dataset.key] = i.value; });
      const btn = $('button[type=submit]', e.target);
      btn.disabled = true;
      try {
        data.ui = await api('PUT', '/api/admin/ui', out);
        toast('Teks situs tersimpan ✦');
      } catch (ex) { toast(ex.message, true); }
      finally { btn.disabled = false; }
    });
  }

  /* ---------- Pembuat field form ---------- */
  function textField(f, value = '') {
    const type = f.type === 'url' ? 'url' : f.type === 'email' ? 'email' : f.type === 'month' ? 'month' : 'text';
    return `<label class="field" data-field="${f.key}"><span>${esc(f.label)}${f.required ? ' *' : ''}</span>
      <input name="${f.key}" type="${type}" value="${esc(value ?? '')}"
        placeholder="${esc(f.placeholder || '')}" ${f.required ? 'required' : ''} ${f.list ? `list="${f.list}"` : ''}>
      ${f.hint ? `<small>${esc(f.hint)}</small>` : ''}</label>`;
  }
  function i18nField(f, value) {
    const v = value && typeof value === 'object' ? value : { [data.settings.defaultLang]: value || '' };
    const inputs = langs().map(l => {
      const attrs = `name="${f.key}.${esc(l.code)}" data-lang-input="${esc(l.code)}" ${l.code === editLang ? '' : 'hidden'} placeholder="${esc(f.placeholder || '')}${langs().length > 1 ? ` (${esc(l.label)})` : ''}" ${f.required && l.code === data.settings.defaultLang ? 'data-required' : ''} ${f.list ? `list="${f.list}"` : ''}`;
      return f.textarea
        ? `<textarea ${attrs} rows="5">${esc(v[l.code] || '')}</textarea>`
        : `<input ${attrs} value="${esc(v[l.code] || '')}">`;
    }).join('');
    return `<div class="field" data-field="${f.key}"><span>🌐 ${esc(f.label)}${f.required ? ' *' : ''}${langs().length > 1 ? '<em class="i18n-dots"></em>' : ''}</span>
      ${inputs}${f.hint ? `<small>${esc(f.hint)}</small>` : ''}</div>`;
  }
  function toggleField(f, value) {
    return `<label class="toggle"><input type="checkbox" name="${f.key}" ${value ? 'checked' : ''}><span class="toggle__track"></span><span>${esc(f.label)}</span></label>`;
  }
  function selectField(f, value) {
    return `<label class="field"><span>${esc(f.label)}</span><select name="${f.key}">${f.options.map(([v, l]) =>
      `<option value="${esc(v)}" ${v === value ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
  }
  function imageField(f, value = '', round = false) {
    return `<div class="field"><span>${esc(f.label)}</span>
      <div class="upload" data-upload="${f.key}">
        <div class="upload__preview${round ? ' upload__preview--round' : ''}">${value ? `<img src="${esc(value)}" alt="">` : 'Belum ada gambar'}</div>
        <div>
          <div class="upload__actions">
            <label class="btn btn--sm btn--purple">Pilih gambar<input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif"></label>
            <button type="button" class="btn btn--sm btn--ghost" data-remove ${value ? '' : 'hidden'}>Hapus</button>
          </div>
          ${f.hint ? `<small class="muted" style="display:block;margin-top:8px;font-size:.78rem">${esc(f.hint)}</small>` : ''}
        </div>
        <input type="hidden" name="${f.key}" value="${esc(value || '')}">
      </div></div>`;
  }

  /* ---------- Role: badge, pilihan centang, file CV ---------- */
  function roleBadges(item) {
    if (!('roles' in item) || !data.roles.length) return '';
    const ids = item.roles || [];
    if (!ids.length) return '<span class="badge badge--ghost" title="Tampil di semua role">Semua</span>';
    return ids.map(id => data.roles.find(r => r.id === id)).filter(Boolean)
      .map(r => `<span class="badge badge--role" title="${esc(tr(r.name))}">${esc(r.icon || '')} ${esc(tr(r.name))}</span>`).join('');
  }
  function rolesField(f, value = []) {
    if (!data.roles.length) return `<div class="field"><span>${esc(f.label)}</span><small>Belum ada role. Buat dulu di menu <b>Role</b>.</small></div>`;
    return `<div class="field" data-field="roles"><span>${esc(f.label)}</span>
      <div class="role-picks">${data.roles.map(r => `
        <label class="role-pick"><input type="checkbox" data-rolecb value="${esc(r.id)}" ${(value || []).includes(r.id) ? 'checked' : ''}><span>${esc(r.icon || '•')} ${esc(tr(r.name))}</span></label>`).join('')}
      </div>${f.hint ? `<small>${esc(f.hint)}</small>` : ''}</div>`;
  }
  const readRoles = form => $$('input[data-rolecb]:checked', form).map(i => i.value);

  function docField(f, value = '') {
    return `<div class="field" data-doc="${f.key}"><span>${esc(f.label)}</span>
      <div class="doc-row">
        <input name="${f.key}" value="${esc(value || '')}" placeholder="https://… atau unggah PDF">
        <label class="btn btn--sm btn--purple">Unggah PDF<input type="file" accept="application/pdf"></label>
        <a class="btn btn--sm btn--ghost" data-open href="${esc(value || '#')}" target="_blank" rel="noopener" ${value ? '' : 'hidden'}>Buka ↗</a>
      </div>${f.hint ? `<small>${esc(f.hint)}</small>` : ''}</div>`;
  }

  function galleryField(f, value = []) {
    return `<div class="field"><span>${esc(f.label)}</span>
      <div class="gallery-edit" data-gallery="${f.key}">
        <div class="gallery-edit__grid"></div>
        <div class="upload__actions">
          <label class="btn btn--sm btn--purple">+ Tambah foto<input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif,image/avif"></label>
          <span class="gallery-edit__status muted"></span>
        </div>
        ${f.hint ? `<small>${esc(f.hint)}</small>` : ''}
        <input type="hidden" name="${f.key}" value="${esc((value || []).join(','))}">
      </div></div>`;
  }

  function buildFields(fields, item, col) {
    let html = langs().length > 1 && fields.some(f => f.type?.startsWith('i18n')) ? langTabs() : '';
    let pair = [];
    const flush = () => { if (pair.length) { html += `<div class="grid-2">${pair.join('')}</div>`; pair = []; } };
    fields.forEach(f => {
      let out;
      const v = item[f.key];
      if (f.type === 'i18n' || f.type === 'i18n-textarea') {
        let list = '';
        if (f.suggest) {
          const opts = [...new Set(data[col].flatMap(x => Object.values(x[f.key] || {})).filter(Boolean))];
          list = `<datalist id="sugg-${f.key}">${opts.map(o => `<option value="${esc(o)}">`).join('')}</datalist>`;
        }
        out = i18nField({ ...f, textarea: f.type === 'i18n-textarea', list: f.suggest ? 'sugg-' + f.key : '' }, v) + list;
      }
      else if (f.type === 'toggle') out = toggleField(f, v);
      else if (f.type === 'image') out = imageField(f, v);
      else if (f.type === 'gallery') out = galleryField(f, v);
      else if (f.type === 'roles') out = rolesField(f, v);
      else if (f.type === 'doc') out = docField(f, v);
      else if (f.type === 'select') out = selectField(f, v ?? f.options[0][0]);
      else if (f.type === 'tags') out = textField(f, Array.isArray(v) ? v.join(', ') : v);
      else out = textField(f, v);
      if (f.half) pair.push(out); else { flush(); html += out; }
      if (pair.length === 2) flush();
    });
    flush();
    return html;
  }

  /* name="about.en" → { about: { en: "..." } } */
  function readForm(form) {
    const out = {};
    $$('input[name], textarea[name], select[name]', form).forEach(el => {
      if (el.type === 'checkbox' || el.type === 'file' || el.type === 'radio') return;
      const [k, l] = el.name.split('.');
      if (l) (out[k] ||= {})[l] = el.value.trim();
      else out[k] = el.value.trim();
    });
    return out;
  }

  function validate(form) {
    let ok = true;
    $$('[required], [data-required]', form).forEach(el => {
      const bad = !el.value.trim();
      el.closest('.field')?.classList.toggle('is-invalid', bad);
      if (bad && ok) {
        if (el.dataset.langInput && el.hidden) setEditLang(el.dataset.langInput);
        el.focus(); ok = false;
      }
    });
    if (!ok) { toast('Lengkapi kolom yang wajib diisi (*).', true); return false; }
    $$('input[type=url]', form).forEach(el => {
      const bad = el.value.trim() && !/^https?:\/\//i.test(el.value.trim());
      el.closest('.field')?.classList.toggle('is-invalid', bad);
      if (bad && ok) { el.focus(); toast('Link harus diawali http:// atau https://', true); ok = false; }
    });
    return ok;
  }

  /* Foto besar (mis. dari HP) dikecilkan dulu ke maks. 2000px sebelum diunggah */
  async function compressImage(file) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 1.2 * 1024 * 1024) return file;
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
      const scale = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(bmp.width * scale);
      canvas.height = Math.round(bmp.height * scale);
      canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
      const type = file.type === 'image/png' ? 'image/webp' : 'image/jpeg';
      const blob = await new Promise(r => canvas.toBlob(r, type, 0.86));
      if (!blob || blob.size >= file.size) return file;
      return new File([blob], file.name.replace(/\.\w+$/, type === 'image/webp' ? '.webp' : '.jpg'), { type });
    } catch { return file; }
  }
  async function uploadFile(file) {
    const fd = new FormData();
    fd.append('image', await compressImage(file));
    return (await api('POST', '/api/admin/upload', fd)).url;
  }

  function bindImageFields(root) {
    $$('[data-upload]', root).forEach(box => {
      const file = $('input[type=file]', box), hidden = $('input[type=hidden]', box);
      const preview = $('.upload__preview', box), remove = $('[data-remove]', box);
      const set = url => {
        hidden.value = url || '';
        preview.innerHTML = url ? `<img src="${esc(url)}" alt="">` : 'Belum ada gambar';
        remove.hidden = !url;
      };
      box._set = set;
      file.addEventListener('change', async () => {
        if (!file.files[0]) return;
        preview.textContent = 'Mengunggah…';
        try { set(await uploadFile(file.files[0])); }
        catch (ex) { toast(ex.message, true); set(hidden.value); }
        file.value = '';
      });
      remove.addEventListener('click', () => set(''));
    });

    $$('[data-gallery]', root).forEach(box => {
      const file = $('input[type=file]', box), hidden = $('input[type=hidden]', box);
      const grid = $('.gallery-edit__grid', box), status = $('.gallery-edit__status', box);
      let list = hidden.value ? hidden.value.split(',').filter(Boolean) : [];
      const draw = () => {
        hidden.value = list.join(',');
        grid.innerHTML = list.length ? list.map((u, i) => `
          <div class="gthumb">
            <img src="${esc(u)}" alt="Foto ${i + 1}">
            <span class="gthumb__n">${i + 1}</span>
            <div class="gthumb__bar">
              <button type="button" data-g="left" data-i="${i}" aria-label="Geser ke kiri" ${i === 0 ? 'disabled' : ''}>←</button>
              <button type="button" data-g="cover" data-i="${i}" title="Jadikan foto sampul" aria-label="Jadikan sampul">★</button>
              <button type="button" data-g="right" data-i="${i}" aria-label="Geser ke kanan" ${i === list.length - 1 ? 'disabled' : ''}>→</button>
              <button type="button" data-g="del" data-i="${i}" aria-label="Hapus foto">✕</button>
            </div>
          </div>`).join('') : '<p class="muted gallery-edit__empty">Belum ada foto di galeri.</p>';
      };
      draw();
      grid.addEventListener('click', e => {
        const b = e.target.closest('[data-g]');
        if (!b) return;
        const i = +b.dataset.i;
        if (b.dataset.g === 'del') list.splice(i, 1);
        if (b.dataset.g === 'left') [list[i - 1], list[i]] = [list[i], list[i - 1]];
        if (b.dataset.g === 'right') [list[i + 1], list[i]] = [list[i], list[i + 1]];
        if (b.dataset.g === 'cover') {
          const cover = $('[data-upload="image"]', root);
          if (cover?._set) { cover._set(list[i]); toast('Dijadikan foto sampul ✦'); }
        }
        draw();
      });
      file.addEventListener('change', async () => {
        const files = [...file.files];
        file.value = '';
        for (let k = 0; k < files.length; k++) {
          status.textContent = `Mengunggah ${k + 1}/${files.length}…`;
          try { list.push(await uploadFile(files[k])); draw(); }
          catch (ex) { toast(`${files[k].name}: ${ex.message}`, true); }
        }
        status.textContent = files.length ? `${files.length} foto ditambahkan` : '';
        setTimeout(() => { status.textContent = ''; }, 2500);
      });
    });
    $$('.i18n-dots', root).forEach(updateDots);

    $$('[data-doc]', root).forEach(box => {
      const file = $('input[type=file]', box), input = $('input[name]', box), open = $('[data-open]', box);
      const sync = () => { open.hidden = !input.value.trim(); open.href = input.value.trim() || '#'; };
      input.addEventListener('input', sync);
      file.addEventListener('change', async () => {
        if (!file.files[0]) return;
        const fd = new FormData();
        fd.append('file', file.files[0]);
        input.value = 'Mengunggah…';
        try { input.value = (await api('POST', '/api/admin/upload-doc', fd)).url; toast('PDF terunggah ✦'); }
        catch (ex) { input.value = ''; toast(ex.message, true); }
        file.value = '';
        sync();
      });
    });
  }

  /* ---------- Modal ---------- */
  const modal = $('#modal'), modalForm = $('#modalForm');
  let onSave = null;
  function openModal(title, bodyHtml, save) {
    $('#modalTitle').textContent = title;
    $('#modalBody').innerHTML = bodyHtml;
    bindImageFields($('#modalBody'));
    onSave = save;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    setTimeout(() => $('#modalBody input:not([type=hidden]):not([type=file]):not([hidden])')?.focus(), 80);
  }
  function closeModal() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  }
  modal.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeModal(); });
  modalForm.addEventListener('submit', async e => {
    e.preventDefault();
    if (!validate(modalForm)) return;
    const btn = $('#modalSave');
    btn.disabled = true;
    try { await onSave(modalForm); closeModal(); }
    catch (ex) { toast(ex.message, true); }
    finally { btn.disabled = false; }
  });

  const confirmEl = $('#confirm');
  function confirmBox(title, yes = 'Hapus') {
    $('#confirmTitle').textContent = title;
    $('[data-yes]', confirmEl).textContent = yes;
    confirmEl.classList.add('is-open');
    confirmEl.setAttribute('aria-hidden', 'false');
    return new Promise(resolve => {
      const done = v => {
        confirmEl.classList.remove('is-open');
        confirmEl.setAttribute('aria-hidden', 'true');
        confirmEl.onclick = null;
        resolve(v);
      };
      confirmEl.onclick = e => {
        if (e.target.closest('[data-yes]')) done(true);
        else if (e.target.closest('[data-no]')) done(false);
      };
      setTimeout(() => $('[data-yes]', confirmEl).focus(), 50);
    });
  }

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (confirmEl.classList.contains('is-open')) $('[data-no]', confirmEl).click();
    else if (modal.classList.contains('is-open')) closeModal();
  });

  /* ---------- Mulai ---------- */
  api('GET', '/api/me').then(r => r.admin ? boot() : showLogin()).catch(showLogin);
})();

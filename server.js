/**
 * Server portofolio
 * - Halaman publik  : http://localhost:3000
 * - Panel admin     : http://localhost:3000/admin
 * Di laptop data disimpan di data/db.json + public/uploads.
 * Di Vercel data & foto disimpan di Vercel Blob (lihat lib/storage.js).
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const multer = require('multer');

/* ---------- Konfigurasi (.env sederhana, tanpa library) ---------- */
loadEnv(path.join(__dirname, '.env'));
const store = require('./lib/storage');

const PORT = Number(process.env.PORT) || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
const SESSION_SECRET = process.env.SESSION_SECRET || (store.onVercel ? crypto.createHash('sha256').update('pf:' + ADMIN_PASSWORD).digest('hex') : crypto.randomBytes(32).toString('hex'));
const SESSION_DAYS = 7;
const DB_VERSION = 3;
const PUBLIC_DIR = path.join(__dirname, 'public');
const MAX_UPLOAD = store.onVercel ? Math.floor(4.4 * 1024 * 1024) : 10 * 1024 * 1024; // Vercel: batas body 4.5 MB

if (!process.env.ADMIN_PASSWORD) {
  console.warn('\n⚠️  ADMIN_PASSWORD belum diatur. Memakai password bawaan "admin123".');
  console.warn('   Salin .env.example menjadi .env (atau isi Environment Variables di Vercel).\n');
}

/* ---------- Database ---------- */
class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }

let cache = null, cacheAt = 0;
async function loadDb(fresh = true) {
  if (!fresh && cache && Date.now() - cacheAt < 5000) return cache;
  let db = await store.load(fresh);
  if (!db) db = store.seed();
  else if (!db.version || db.version < 2) {
    const b = await store.backup(db, 'lama');
    console.log(`ℹ️  Data versi lama dicadangkan (${b}) dan diganti data awal.`);
    db = store.seed();
  }
  await migrate(db);
  cache = db; cacheAt = Date.now();
  return db;
}

/* Semua perubahan diantrekan: baca data terbaru → ubah → simpan */
let queue = Promise.resolve();
function mutate(fn) {
  const run = queue.then(async () => {
    const db = await loadDb(true);
    const result = await fn(db);
    await store.save(db);
    cache = db; cacheAt = Date.now();
    return result;
  });
  queue = run.catch(() => {});
  return run;
}

/* Tambahkan fitur baru ke data lama tanpa menimpa isian kamu */
async function migrate(db) {
  const seed = store.seed();
  if (db.version === 2) {
    const b = await store.backup(db, 'v2').catch(() => '');
    db.roles ||= seed.roles;
    for (const col of ['projects', 'experiences', 'organizations', 'education', 'certifications', 'skills']) {
      for (const item of db[col] || []) {
        if (Array.isArray(item.roles)) continue;
        item.roles = (seed[col] || []).find(x => x.id === item.id)?.roles || [];
      }
    }
    db.version = DB_VERSION;
    console.log(`ℹ️  Data diperbarui ke versi 3${b ? ` (cadangan: ${b})` : ''}`);
  }
  db.ui ||= {};
  for (const [lang, dict] of Object.entries(seed.ui || {})) {
    db.ui[lang] ||= {};
    for (const [k, v] of Object.entries(dict)) {
      if (db.ui[lang][k] === undefined || db.ui[lang][k] === '') db.ui[lang][k] = v;
    }
  }
  db.roles ||= [];
}

const id = () => crypto.randomBytes(6).toString('hex');
const LANG_RE = /^[a-z]{2,3}(-[A-Za-z]{2,4})?$/;
let curDefaultLang = 'en';
const defaultLang = () => curDefaultLang;
const withLang = db => { curDefaultLang = db.settings?.defaultLang || db.settings?.languages?.[0]?.code || 'en'; };

/* Skema field. Tipe "i18n" = teks per bahasa, mis. { id: "...", en: "..." } */
const SCHEMAS = {
  roles: {
    slug: 'slug', icon: 'string', name: 'i18n', headline: 'i18n', summary: 'i18n', cv: 'string'
  },
  projects: {
    roles: 'array', title: 'string', category: 'i18n', year: 'string', org: 'string', description: 'i18n',
    team: 'i18n', image: 'string', images: 'array', url: 'string', links: 'array', repo: 'string', tags: 'array',
    featured: 'boolean', collaboration: 'boolean',
    background: 'i18n', product: 'i18n', contribution: 'i18n', impact: 'i18n', learned: 'i18n',
    process: 'i18n', model: 'i18n'
  },
  experiences: {
    roles: 'array', role: 'string', company: 'string', location: 'string', start: 'string',
    end: 'string', current: 'boolean', description: 'i18n'
  },
  organizations: {
    roles: 'array', role: 'i18n', company: 'string', start: 'string', end: 'string', description: 'i18n'
  },
  education: {
    roles: 'array', degree: 'i18n', school: 'string', gpa: 'string', start: 'string', end: 'string', description: 'i18n'
  },
  certifications: {
    roles: 'array', kind: 'string', name: 'i18n', issuer: 'string', date: 'string', url: 'string', image: 'string'
  },
  skills: { roles: 'array', name: 'string', group: 'i18n' }
};

const PROFILE_SCHEMA = {
  name: 'string', heroName: 'string', role: 'i18n', roles: 'array', tagline: 'i18n', about: 'i18n',
  location: 'i18n', timezone: 'string', email: 'string', phone: 'string', avatar: 'string',
  aboutPhoto: 'string', heroPhoto: 'boolean',
  resume: 'string', available: 'boolean', socials: 'socials', stats: 'stats'
};

const FONTS = ['Plus Jakarta Sans', 'Syne', 'Unbounded', 'Space Grotesk', 'Bricolage Grotesque', 'Playfair Display', 'Archivo'];
const SECTIONS = ['marquee', 'about', 'work', 'experience', 'organizations', 'education', 'certifications', 'skills', 'contact'];

function cleanI18n(v) {
  if (typeof v === 'string') return { [defaultLang()]: v.trim().slice(0, 5000) };
  const out = {};
  if (v && typeof v === 'object') {
    for (const [k, val] of Object.entries(v)) {
      if (LANG_RE.test(k)) out[k] = String(val ?? '').trim().slice(0, 5000);
    }
  }
  return out;
}

function clean(input, schema) {
  const out = {};
  for (const [key, type] of Object.entries(schema)) {
    if (!(key in input)) continue;
    const v = input[key];
    if (type === 'string') out[key] = String(v ?? '').trim().slice(0, 5000);
    else if (type === 'boolean') out[key] = Boolean(v);
    else if (type === 'slug') out[key] = String(v ?? '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
    else if (type === 'i18n') out[key] = cleanI18n(v);
    else if (type === 'array') {
      const arr = Array.isArray(v) ? v : String(v || '').split(',');
      out[key] = arr.map(s => String(s).trim()).filter(Boolean).slice(0, 30);
    } else if (type === 'socials') {
      out[key] = (Array.isArray(v) ? v : [])
        .map(s => ({ label: String(s.label || '').trim(), url: String(s.url || '').trim() }))
        .filter(s => s.label && s.url).slice(0, 12);
    } else if (type === 'stats') {
      out[key] = (Array.isArray(v) ? v : [])
        .map(s => ({ value: String(s.value || '').trim(), label: cleanI18n(s.label) }))
        .filter(s => s.value).slice(0, 6);
    }
  }
  return out;
}

const isColor = c => /^#[0-9a-f]{6}$/i.test(String(c || ''));

function cleanSettings(input, db) {
  const cur = db.settings || {};
  const out = { ...cur };
  if (Array.isArray(input.languages)) {
    const seen = new Set();
    const langs = input.languages
      .map(l => ({ code: String(l.code || '').trim(), label: String(l.label || '').trim().slice(0, 40) }))
      .filter(l => LANG_RE.test(l.code) && l.label && !seen.has(l.code) && seen.add(l.code))
      .slice(0, 10);
    if (langs.length) out.languages = langs;
  }
  if (input.defaultLang && (out.languages || []).some(l => l.code === input.defaultLang)) out.defaultLang = input.defaultLang;
  if (!(out.languages || []).some(l => l.code === out.defaultLang)) out.defaultLang = out.languages[0].code;
  if (input.theme && typeof input.theme === 'object') {
    out.theme = { ...(cur.theme || {}) };
    for (const k of ['purple', 'purpleDeep', 'green', 'bg']) if (isColor(input.theme[k])) out.theme[k] = input.theme[k];
  }
  if (FONTS.includes(input.font)) out.font = input.font;
  if (input.sections && typeof input.sections === 'object') {
    out.sections = {};
    for (const s of SECTIONS) out.sections[s] = input.sections[s] !== false;
  }
  return out;
}

/* ---------- Autentikasi admin (cookie bertanda tangan HMAC) ---------- */
function sign(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verify(token) {
  if (!token || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  const a = Buffer.from(sig), b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString());
    return payload.exp > Date.now() ? payload : null;
  } catch { return null; }
}

function getCookie(req, name) {
  const raw = req.headers.cookie || '';
  const match = raw.split(';').map(c => c.trim()).find(c => c.startsWith(name + '='));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}

function requireAdmin(req, res, next) {
  if (verify(getCookie(req, 'pf_admin'))) return next();
  res.status(401).json({ error: 'Silakan login terlebih dahulu.' });
}

function samePassword(input) {
  const a = crypto.createHash('sha256').update(String(input)).digest();
  const b = crypto.createHash('sha256').update(ADMIN_PASSWORD).digest();
  return crypto.timingSafeEqual(a, b);
}

/* Batas percobaan login: 5 gagal / 15 menit per IP */
const attempts = new Map();
function tooManyAttempts(ip) {
  const rec = attempts.get(ip);
  if (!rec) return false;
  if (Date.now() - rec.first > 15 * 60 * 1000) { attempts.delete(ip); return false; }
  return rec.count >= 5;
}
function recordFail(ip) {
  const rec = attempts.get(ip) || { count: 0, first: Date.now() };
  rec.count++;
  attempts.set(ip, rec);
}

/* ---------- Upload (disimpan lewat lib/storage) ---------- */
const ALLOWED = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif', 'image/avif': '.avif' };
const memory = multer.memoryStorage();
const upload = multer({ storage: memory, limits: { fileSize: MAX_UPLOAD, files: 1 }, fileFilter: (req, file, cb) => cb(null, Boolean(ALLOWED[file.mimetype])) });
const uploadDoc = multer({ storage: memory, limits: { fileSize: MAX_UPLOAD, files: 1 }, fileFilter: (req, file, cb) => cb(null, file.mimetype === 'application/pdf') });
const mb = Math.floor(MAX_UPLOAD / 1024 / 1024 * 10) / 10;

const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/* ---------- Aplikasi ---------- */
const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '4mb' }));

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

/* API publik */
app.get('/api/portfolio', wrap(async (req, res) => {
  const { messages, ...publicData } = await loadDb(false);
  res.setHeader('Cache-Control', 'no-store');
  res.json(publicData);
}));

app.post('/api/contact', wrap(async (req, res) => {
  if (req.body.website) return res.json({ ok: true }); // jebakan bot spam
  const name = String(req.body.name || '').trim().slice(0, 120);
  const email = String(req.body.email || '').trim().slice(0, 200);
  const message = String(req.body.message || '').trim().slice(0, 3000);
  if (!name || !message || !/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ error: 'Nama, email yang valid, dan pesan wajib diisi.' });
  }
  await mutate(db => {
    db.messages = db.messages || [];
    db.messages.unshift({ id: id(), name, email, message, read: false, date: new Date().toISOString() });
    db.messages = db.messages.slice(0, 500);
  });
  res.json({ ok: true });
}));

/* Login / logout */
const cookieFlags = req => `HttpOnly; SameSite=Strict; Path=/${req.secure ? '; Secure' : ''}`;
app.post('/api/login', (req, res) => {
  const ip = req.ip;
  if (tooManyAttempts(ip)) return res.status(429).json({ error: 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.' });
  if (!samePassword(req.body.password || '')) {
    recordFail(ip);
    return res.status(401).json({ error: 'Password salah.' });
  }
  attempts.delete(ip);
  const token = sign({ role: 'admin', exp: Date.now() + SESSION_DAYS * 864e5 });
  res.setHeader('Set-Cookie', `pf_admin=${token}; ${cookieFlags(req)}; Max-Age=${SESSION_DAYS * 86400}`);
  res.json({ ok: true });
});

app.post('/api/logout', (req, res) => {
  res.setHeader('Set-Cookie', `pf_admin=; ${cookieFlags(req)}; Max-Age=0`);
  res.json({ ok: true });
});

app.get('/api/me', (req, res) => res.json({ admin: Boolean(verify(getCookie(req, 'pf_admin'))) }));

/* Foto & PDF yang disimpan di Vercel Blob */
app.get(/^\/media\/(uploads\/[\w.-]+)$/, wrap(async (req, res) => {
  if (!(await store.serveMedia(req.params[0], res))) res.status(404).send('Not found');
}));

/* API admin */
const admin = express.Router();
admin.use(requireAdmin);
admin.use((req, res, next) => { res.setHeader('Cache-Control', 'no-store'); next(); });

admin.get('/data', wrap(async (req, res) => {
  const db = await loadDb(true);
  res.json({ ...db, meta: { fonts: FONTS, sections: SECTIONS, storage: store.kind, maxUploadMb: mb } });
}));

/* Cadangan: unduh semua data / pulihkan dari file */
admin.get('/export', wrap(async (req, res) => {
  const db = await loadDb(true);
  res.setHeader('Content-Disposition', `attachment; filename="portfolio-backup-${new Date().toISOString().slice(0, 10)}.json"`);
  res.json(db);
}));
admin.post('/import', express.json({ limit: '5mb' }), wrap(async (req, res) => {
  const incoming = req.body;
  if (!incoming || typeof incoming !== 'object' || !incoming.profile || !Array.isArray(incoming.projects)) {
    throw new HttpError(400, 'File bukan cadangan portofolio yang valid.');
  }
  const current = await loadDb(true);
  const backup = await store.backup(current, 'sebelum-impor').catch(() => '');
  await migrate(incoming);
  incoming.version = DB_VERSION;
  await store.save(incoming);
  cache = incoming; cacheAt = Date.now();
  res.json({ ok: true, backup });
}));

admin.put('/profile', wrap(async (req, res) => {
  res.json(await mutate(db => {
    withLang(db);
    db.profile = { ...db.profile, ...clean(req.body, PROFILE_SCHEMA) };
    return db.profile;
  }));
}));

admin.put('/settings', wrap(async (req, res) => {
  res.json(await mutate(db => (db.settings = cleanSettings(req.body || {}, db))));
}));

/* Teks antarmuka: { id: { key: "teks" }, en: { ... } } */
admin.put('/ui', wrap(async (req, res) => {
  const out = {};
  for (const [lang, dict] of Object.entries(req.body || {})) {
    if (!LANG_RE.test(lang) || typeof dict !== 'object') continue;
    out[lang] = {};
    for (const [k, v] of Object.entries(dict)) {
      if (/^[a-z0-9_]{1,40}$/.test(k)) out[lang][k] = String(v ?? '').slice(0, 300);
    }
  }
  res.json(await mutate(db => (db.ui = out)));
}));

admin.post('/upload-doc', uploadDoc.single('file'), wrap(async (req, res) => {
  if (!req.file) return res.status(400).json({ error: `File harus berupa PDF, maks. ${mb} MB.` });
  res.json({ url: await store.uploadFile(`${Date.now()}-${id()}.pdf`, req.file.buffer, 'application/pdf') });
}));

admin.post('/upload', upload.single('image'), wrap(async (req, res) => {
  if (!req.file) return res.status(400).json({ error: `File harus berupa gambar (JPG, PNG, WEBP, GIF, AVIF) maks. ${mb} MB.` });
  const name = `${Date.now()}-${id()}${ALLOWED[req.file.mimetype]}`;
  res.json({ url: await store.uploadFile(name, req.file.buffer, req.file.mimetype) });
}));

admin.get('/messages', wrap(async (req, res) => res.json((await loadDb(true)).messages || [])));
admin.patch('/messages/:id', wrap(async (req, res) => {
  res.json(await mutate(db => {
    const msg = (db.messages || []).find(m => m.id === req.params.id);
    if (!msg) throw new HttpError(404, 'Pesan tidak ditemukan.');
    msg.read = Boolean(req.body.read);
    return msg;
  }));
}));
admin.delete('/messages/:id', wrap(async (req, res) => {
  await mutate(db => { db.messages = (db.messages || []).filter(m => m.id !== req.params.id); });
  res.json({ ok: true });
}));

function collection(req, res, next) {
  if (!SCHEMAS[req.params.col]) return res.status(404).json({ error: 'Koleksi tidak dikenal.' });
  next();
}
const col = (db, name) => (db[name] ||= []);

admin.post('/:col', collection, wrap(async (req, res) => {
  const item = await mutate(db => {
    withLang(db);
    const it = { id: id(), ...clean(req.body, SCHEMAS[req.params.col]) };
    if (req.query.position === 'end') col(db, req.params.col).push(it);
    else col(db, req.params.col).unshift(it);
    return it;
  });
  res.status(201).json(item);
}));

admin.put('/:col/reorder', collection, wrap(async (req, res) => {
  const order = Array.isArray(req.body.ids) ? req.body.ids : [];
  res.json(await mutate(db => {
    const list = col(db, req.params.col);
    list.sort((a, b) => {
      const ia = order.indexOf(a.id), ib = order.indexOf(b.id);
      return (ia < 0 ? 1e9 : ia) - (ib < 0 ? 1e9 : ib);
    });
    return list;
  }));
}));

admin.put('/:col/:id', collection, wrap(async (req, res) => {
  res.json(await mutate(db => {
    withLang(db);
    const list = col(db, req.params.col);
    const i = list.findIndex(x => x.id === req.params.id);
    if (i < 0) throw new HttpError(404, 'Data tidak ditemukan.');
    list[i] = { ...list[i], ...clean(req.body, SCHEMAS[req.params.col]) };
    return list[i];
  }));
}));

admin.delete('/:col/:id', collection, wrap(async (req, res) => {
  await mutate(db => { db[req.params.col] = col(db, req.params.col).filter(x => x.id !== req.params.id); });
  res.json({ ok: true });
}));

app.use('/api/admin', admin);

/* File statis (di Vercel folder public/ disajikan otomatis oleh CDN) */
app.use(express.static(PUBLIC_DIR, { extensions: ['html'] }));
app.get('/cv', (req, res) => res.sendFile(path.join(PUBLIC_DIR, 'cv.html')));
app.get('/project/:id', (req, res) => res.sendFile(path.join(PUBLIC_DIR, 'project.html')));
app.get('/admin', (req, res) => res.sendFile(path.join(PUBLIC_DIR, 'admin', 'index.html')));

app.use('/api', (req, res) => res.status(404).json({ error: 'Endpoint tidak ditemukan.' }));
app.use((err, req, res, next) => {
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ error: `Ukuran file maksimal ${mb} MB.` });
  if (err.code === 'NO_STORAGE') {
    return res.status(503).json({ error: 'Penyimpanan belum terhubung. Di Vercel: Storage → Create → Blob (Private) → hubungkan ke project ini, lalu Redeploy.' });
  }
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
  console.error(err);
  res.status(500).json({ error: 'Terjadi kesalahan di server.' });
});

/* Di Vercel app diekspor sebagai function; di laptop jalankan server biasa */
module.exports = app;
if (!process.env.VERCEL && require.main === module) {
  app.listen(PORT, () => {
    console.log(`\n✨ Portofolio berjalan (penyimpanan: ${store.kind === 'blob' ? 'Vercel Blob' : 'file lokal'})`);
    console.log(`   Publik : http://localhost:${PORT}`);
    console.log(`   Admin  : http://localhost:${PORT}/admin\n`);
  });
}

/* ---------- Util ---------- */
function loadEnv(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (m && !line.trim().startsWith('#') && process.env[m[1]] === undefined) {
      process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  }
}

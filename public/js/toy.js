/* ---------- Foto di hero = mainan ----------
   Arahkan kursor → fotonya menoleh · ketuk → berbalik dan mengeluarkan satu keahlian
   Tarik → ikut jari · lempar → memantul di tepi layar, tiap pantulan mengeluarkan keahlian
   Perhitungan hanya berjalan saat ada gerakan, dan hanya memakai transform/opacity. */
(() => {
  const av = document.getElementById('heroAvatar'), hero = document.getElementById('top');
  const hint = document.getElementById('heroHint'), nav = document.querySelector('.nav');
  if (!av || !hero) return;
  const flip = av.querySelector('.hero__flip');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const layer = document.createElement('div');
  layer.className = 'toy';
  layer.setAttribute('aria-hidden', 'true');
  hero.append(layer);

  let text = { skills: [], hint: '', done: '' }, found = 0;
  let mode = 'home', x = 0, y = 0, vx = 0, vy = 0;                 // posisi dan kecepatan
  let angle = 0, spin = 0, side = 0;                               // putaran bolak-balik (derajat)
  let rx = 0, ry = 0, toRx = 0, toRy = 0, roll = 0;                // kemiringan
  let size = 1, vsize = 0;                                         // efek kenyal
  let raf = 0, last = 0, flyFor = 0, home = null, grab = null, moved = false, trail = [], touchedAt = 0;

  /* ---------- Gerak ---------- */
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
  function step(now) {
    const dt = Math.min(1 / 30, (now - last) / 1000);
    last = now;
    if (calm) { if (mode !== 'held') x = y = 0; vx = vy = spin = vsize = rx = ry = roll = 0; size = 1; angle = side; }
    else {
      if (mode === 'fly') fly(dt);
      if (mode === 'home') {
        vx += (-130 * x - 11 * vx) * dt; vy += (-130 * y - 11 * vy) * dt;
        x += vx * dt; y += vy * dt;
      }
      spin += (60 * (side - angle) - 9 * spin) * dt; angle += spin * dt;
      vsize += (300 * (1 - size) - 13 * vsize) * dt; size += vsize * dt;
      const k = Math.min(1, dt * 9);
      rx += (toRx - rx) * k; ry += (toRy - ry) * k;
      roll += (clamp(vx * .018, -24, 24) - roll) * k;
    }
    const resting = mode === 'home' && Math.abs(x) + Math.abs(y) < .2 && Math.abs(vx) + Math.abs(vy) < 4
      && Math.abs(side - angle) + Math.abs(spin) < .3 && Math.abs(1 - size) + Math.abs(vsize) < .01
      && Math.abs(toRx - rx) + Math.abs(toRy - ry) < .1 && Math.abs(roll) < .1;
    if (resting) { x = y = vx = vy = spin = vsize = roll = 0; size = 1; angle = side; }
    av.style.transform = resting ? '' : `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${roll.toFixed(2)}deg) scale(${size.toFixed(3)})`;
    flip.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${(angle + ry).toFixed(2)}deg)`;
    raf = resting || (calm && mode !== 'held') ? 0 : requestAnimationFrame(step);
  }

  function fly(dt) {
    flyFor += dt;
    vy += 1300 * dt; vx *= 1 - .35 * dt;
    x += vx * dt; y += vy * dt;
    const r = av.offsetWidth / 2 + 10, cx = home.x + x, cy = home.y - scrollY + y;
    const wall = [r, document.documentElement.clientWidth - r, nav.offsetHeight + r, innerHeight - r];
    let hit = 0;
    if (cx < wall[0] && vx < 0) { hit = -vx; x += wall[0] - cx; vx *= -.78; }
    if (cx > wall[1] && vx > 0) { hit = vx; x += wall[1] - cx; vx *= -.78; }
    if (cy < wall[2] && vy < 0) { hit = Math.max(hit, -vy); y += wall[2] - cy; vy *= -.78; }
    if (cy > wall[3] && vy > 0) { hit = Math.max(hit, vy); y += wall[3] - cy; vy *= -.78; }
    if (hit > 260) { vsize -= Math.min(5, hit / 260); sparks(8); collect(); }
    if (flyFor > 2.4 || (hit && Math.hypot(vx, vy) < 260)) mode = 'home';
  }

  /* ---------- Efek: percikan dan keahlian ---------- */
  function spot() {
    const a = av.getBoundingClientRect(), h = hero.getBoundingClientRect();
    return { x: a.left - h.left + a.width / 2, y: a.top - h.top + a.height / 2, w: h.width, h: h.height };
  }
  function drop(el, at, frames, opts) {
    el.style.left = at.x + 'px'; el.style.top = at.y + 'px';
    layer.append(el);
    el.animate(frames, opts).onfinish = () => el.remove();
  }
  function sparks(n) {
    if (calm || layer.childElementCount > 90) return;
    const at = spot();
    for (let i = 0; i < n; i++) {
      const el = document.createElement('i'), t = Math.random() * Math.PI * 2, d = 80 + Math.random() * 110;
      const dx = Math.cos(t) * d, dy = Math.sin(t) * d;
      drop(el, at, [
        { transform: `translate(${dx * .35}px, ${dy * .35}px) scale(1)`, opacity: 1 },
        { transform: `translate(${dx}px, ${dy + 34}px) scale(0)`, opacity: .9 }
      ], { duration: 600 + Math.random() * 500, easing: 'cubic-bezier(.15, .7, .4, 1)' });
    }
  }
  const SPOTS = [[-165, 20], [165, -30], [-125, -112], [170, 28], [-170, -44], [125, -108]];   // supaya tidak bertumpuk
  function collect() {
    const all = text.skills;
    if (!all.length) return;
    if (found >= all.length) found = 0;
    const name = all[found++], done = found === all.length;
    hint.textContent = done ? text.done : `${name} · ${found}/${all.length}`;
    if (done) sparks(46);
    if (calm) return;
    const at = spot(), el = document.createElement('b');
    el.textContent = name;
    const [sx, sy] = SPOTS[found % SPOTS.length];
    const dx = clamp(at.x + sx, 110, at.w - 110) - at.x, dy = clamp(at.y + sy, 34, at.h - 34) - at.y;
    const to = (k, up, s) => `translate(-50%, -50%) translate(${dx * k}px, ${dy * k - up}px) scale(${s})`;
    drop(el, at, [
      { transform: to(.3, 0, .4), opacity: 0 },
      { transform: to(1, 0, 1), opacity: 1, offset: .2 },
      { transform: to(1, 8, 1), opacity: 1, offset: .75 },
      { transform: to(1, 26, .96), opacity: 0 }
    ], { duration: 1900, easing: 'ease-out' });
  }

  /* ---------- Masukan ---------- */
  function tap() {
    side += av.classList.contains('has-back') ? 180 : 360;
    vsize -= 4;
    sparks(14);
    collect();
    touchedAt = performance.now();
    wake();
  }
  av.addEventListener('click', e => { if (!moved || !e.detail) tap(); });
  av.addEventListener('pointerdown', e => {
    if (e.button) return;
    av.setPointerCapture(e.pointerId);
    const r = av.getBoundingClientRect();
    home = { x: r.left + r.width / 2 - x, y: r.top + r.height / 2 + scrollY - y };
    grab = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: e.clientX - x, dy: e.clientY - y };
    trail = [{ x: e.clientX, y: e.clientY, t: e.timeStamp }];
    moved = false;
    mode = 'held';   // foto yang sedang melayang bisa ditangkap
    vx = vy = 0;
    wake();
  });
  av.addEventListener('pointermove', e => {
    if (!grab || e.pointerId !== grab.id) return;
    if (!moved && Math.hypot(e.clientX - grab.x, e.clientY - grab.y) < 7) return;
    moved = true;
    av.classList.add('is-held');
    x = e.clientX - grab.dx; y = e.clientY - grab.dy;
    trail = [...trail.filter(p => e.timeStamp - p.t < 90), { x: e.clientX, y: e.clientY, t: e.timeStamp }];
    const a = trail[0], dt = Math.max(16, e.timeStamp - a.t) / 1000;
    vx = (e.clientX - a.x) / dt; vy = (e.clientY - a.y) / dt;
    wake();
  });
  const release = e => {
    if (!grab || e.pointerId !== grab.id) return;
    grab = null;
    av.classList.remove('is-held');
    touchedAt = performance.now();
    mode = 'home';
    wake();
    if (!moved) return;
    if (e.timeStamp - trail.at(-1).t > 90 || e.type !== 'pointerup') vx = vy = 0;   // berhenti dulu baru dilepas
    const speed = Math.hypot(vx, vy), cap = Math.min(1, 3200 / (speed || 1));
    vx *= cap; vy *= cap;
    if (speed > 650 && !calm) {
      mode = 'fly'; flyFor = 0;
      side += 180 * clamp(Math.round(speed / 900), 1, 4) * (Math.sign(vx) || 1);
    }
  };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => av.addEventListener(t, release));

  if (!calm && matchMedia('(hover: hover)').matches) {   // menoleh ke arah kursor
    hero.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || mode !== 'home') return;
      const r = av.getBoundingClientRect();
      toRy = clamp((e.clientX - r.left - r.width / 2) / innerWidth * 70, -26, 26);
      toRx = clamp((r.top + r.height / 2 - e.clientY) / innerHeight * 60, -22, 22);
      wake();
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { toRx = toRy = 0; wake(); });
  }

  // Kalau didiamkan, sesekali berbalik sendiri
  if (!calm) setInterval(() => {
    if (mode !== 'home' || document.hidden || !av.matches('.has-back:not(.is-paused)') || performance.now() - touchedAt < 6000) return;
    side += 180;
    wake();
  }, 6000);

  /* Dipanggil main.js setiap kali bahasa berganti */
  window.heroToy = t => {
    text = t;
    if (!found || found >= t.skills.length) { found = 0; hint.textContent = t.hint; }
    hint.hidden = !t.hint;
  };
})();

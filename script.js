// Scroll motion and the small demos. The page reads fine without this file.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const mo = document.documentElement.classList.contains('mo'), cl = (x) => Math.max(0, Math.min(1, x));
  const inOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2), out = (x) => 1 - Math.pow(1 - x, 3);
  const whileSeen = (el, on, off = () => {}, o) => new IntersectionObserver(([e]) => (e.isIntersecting ? on() : off()), o).observe(el);

  /* Scroll: the first panel opens, the reel moves sideways, screens and papers settle */
  if (mo) {
    const pins = $$('[data-p]'), pans = $$('.pan'), rise = $$('[data-v]'), steps = $('#steps'), bar = 64, say = $('.say'), strips = $('.strips');
    const fit = () => strips.style.setProperty('--top', say.offsetHeight + 'px');
    fit(); addEventListener('resize', fit); document.fonts.ready.then(fit);
    let y = scrollY, last = 0, live = false;
    const topOf = (e) => e.getBoundingClientRect().top + scrollY;
    const frame = (t) => {
      const dt = Math.min(60, t - last || 16), g = scrollY, H = innerHeight;
      last = t;
      y = Math.abs(g - y) > H * 2 ? g : y + (g - y) * Math.min(1, dt / 85);
      if (Math.abs(g - y) < 0.3) y = g;
      for (const s of pins) {
        const p = cl((y + bar - topOf(s)) / (s.offsetHeight - H + bar));
        s.style.setProperty('--p', p.toFixed(5));
        if (s.classList.contains('hero')) { const e = innerWidth > 760 ? inOut(cl(p * 1.1)).toFixed(4) : 0; s.style.setProperty('--e', e); $('.strips', s).style.setProperty('--e', e); s.classList.toggle('moving', e > 0); $$('.strips a', s).forEach((l) => { l.tabIndex = e > 0.3 ? -1 : 0; }); }
        else pans.forEach((e, i) => e.style.setProperty('--d', (i - p * (pans.length - 1)).toFixed(4)));
      }
      for (const e of rise) e.style.setProperty('--v', out(cl((y + H * 0.95 - topOf(e)) / (H * 0.75))).toFixed(4));
      steps.style.setProperty('--s', cl((y + H * 0.82 - topOf(steps)) / (H * 0.55)).toFixed(4));
      live = y !== g;
      if (live) requestAnimationFrame(frame);
    };
    const wake = () => { if (!live) { live = true; last = performance.now(); requestAnimationFrame(frame); } };
    addEventListener('scroll', wake, { passive: true }); addEventListener('resize', wake); addEventListener('load', wake); wake();
  }

  /* Kahan Chale: each phrase moves from the chat to its place in the trip */
  const trip = $('#trip'), make = $('#make'), marks = $$('mark', trip), rows = $$('.plan li', trip), days = $$('.dayb', trip);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  let run = 0;
  const build = async () => {
    if (!mo) return;
    const mine = ++run;
    trip.classList.add('run');
    [...rows, ...days].forEach((r) => r.classList.remove('in')); marks.forEach((m) => m.classList.remove('on'));
    await wait(350);
    for (let i = 0; i < marks.length; i++) {
      if (mine !== run) return;
      if (i % 3 === 0) days[i / 3].classList.add('in');
      marks[i].classList.add('on');
      const a = marks[i].getClientRects()[0], b = $('b', rows[i]).getBoundingClientRect();
      if ([a, b].every((r) => r.top < innerHeight && r.bottom > 0)) {
        const c = document.createElement('div');
        c.className = 'fly'; c.setAttribute('aria-hidden', 'true'); c.textContent = $('b', rows[i]).textContent;
        document.body.append(c);
        c.animate([{ transform: `translate(${a.left}px,${a.top}px)` }, { transform: `translate(${b.left - 10}px,${b.top - 6}px)` }], { duration: 560, easing: 'cubic-bezier(.16,1,.3,1)' }).finished.finally(() => c.remove());
        await wait(360);
      }
      rows[i].classList.add('in');
      await wait(150);
    }
    make.textContent = 'Play it again';
  };
  make.addEventListener('click', build);
  if (mo) { trip.classList.add('run'); const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); build(); } }, { threshold: 0.4 }); io.observe(trip); } else make.hidden = true;

  /* ShopSuite: pick a screen */
  const picks = $$('.pick button'), sets = [$$('.frame img'), $$('.hand img')];
  picks.forEach((b, i) => b.addEventListener('click', () => {
    if (sets[0][i].classList.contains('on')) return;
    picks.forEach((x, j) => x.setAttribute('aria-pressed', String(i === j)));
    for (const set of sets) {
      set.forEach((s) => { s.classList.toggle('was', s.classList.contains('on')); s.classList.remove('on'); });
      set[i].offsetWidth; set[i].classList.add('on');
    }
  }));

  /* Bot Trader: three accounts, each on its own */
  const draw = (l) => {
    const d = Math.min(2, devicePixelRatio || 1), w = l.c.clientWidth, h = l.c.clientHeight, x = l.c.getContext('2d');
    if (!w) return;
    if (l.c.width !== Math.round(w * d)) { l.c.width = Math.round(w * d); l.c.height = Math.round(h * d); }
    x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); x.beginPath();
    l.pts.forEach((p, i) => x.lineTo((i / (l.pts.length - 1)) * (w - 10), 6 + p * (h - 12)));
    x.strokeStyle = l.on ? '#F5C518' : '#7f8dc4'; x.lineWidth = 2.5; x.lineJoin = 'round'; x.stroke();
    x.fillStyle = l.on ? '#fff' : '#7f8dc4'; x.beginPath(); x.arc(w - 10, 6 + l.pts.at(-1) * (h - 12), 4.5, 0, 7); x.fill();
  };
  const lanes = $$('.lane').map((el, n) => {
    const pts = Array.from({ length: 130 }, (_, i) => 0.5 + 0.22 * Math.sin(i / 11 + n * 2) + 0.08 * Math.sin(i / 2.3 + n));
    const l = { c: $('canvas', el), pts, on: true, v: pts[129] }, b = $('button', el);
    b.addEventListener('click', () => {
      l.on = !l.on; el.classList.toggle('off', !l.on); b.textContent = l.on ? 'Stop' : 'Start';
      b.setAttribute('aria-label', `${b.textContent} account ${'ABC'[n]}`); $('small', el).textContent = l.on ? 'Running' : 'Stopped'; draw(l);
    });
    return l;
  });
  let tick = 0;
  whileSeen($('#lanes'), () => {
    lanes.forEach(draw);
    if (mo && !tick) tick = setInterval(() => lanes.forEach((l) => { if (l.on) { l.v = cl(l.v + (Math.random() - 0.5) * 0.16 + (0.5 - l.v) * 0.03); l.pts.push(l.v); l.pts.shift(); draw(l); } }), 80);
  }, () => { clearInterval(tick); tick = 0; });
  addEventListener('resize', () => lanes.forEach(draw));

  /* Together: your light and your partner's */
  const touch = $('#touch'), [me, them] = $$('i', touch), rings = $('svg', touch), line = $('#touchline');
  const a = { x: 0, y: 0 }, b = { x: 0, y: 0 }, put = (el, p) => { el.style.transform = `translate(${p.x}px,${p.y}px)`; };
  let hand = null, going = 0, t0 = 0, met = false;
  const glow = (t) => {
    const w = touch.clientWidth, h = touch.clientHeight, s = (t - t0) / 1000;
    const g = hand || { x: w * (0.36 + 0.1 * Math.sin(s * 0.7)), y: h * (0.5 + 0.12 * Math.cos(s * 0.9)) };
    a.x += (g.x - a.x) * 0.22; a.y += (g.y - a.y) * 0.22;
    const c = hand ? a : { x: w * (0.66 + 0.08 * Math.cos(s * 0.6)), y: h * (0.52 + 0.14 * Math.sin(s * 0.8)) };
    b.x += (c.x - b.x) * 0.03; b.y += (c.y - b.y) * 0.03;
    put(me, a); put(them, b); put(rings, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    const near = Math.hypot(a.x - b.x, a.y - b.y) < Math.min(w, h) * 0.1;
    if (near !== met) { met = near; touch.classList.toggle('met', met); line.textContent = met ? "You've met. Both phones feel it." : 'Move across here. The other light is your partner.'; }
    going = requestAnimationFrame(glow);
  };
  { const w = touch.clientWidth, h = touch.clientHeight; Object.assign(a, { x: w * 0.36, y: h * 0.52 }); Object.assign(b, { x: w * 0.66, y: h * 0.5 }); put(me, a); put(them, b); }
  if (mo) {
    touch.addEventListener('pointermove', (e) => { const r = touch.getBoundingClientRect(); hand = { x: e.clientX - r.left, y: e.clientY - r.top }; });
    for (const n of ['pointerleave', 'pointercancel']) touch.addEventListener(n, () => { hand = null; });
    whileSeen(touch, () => { if (!going) { t0 = performance.now(); going = requestAnimationFrame(glow); } }, () => { cancelAnimationFrame(going); going = 0; });
  } else line.textContent = 'Two fingertips, one on each phone.';

  /* Tatkal Desk: the checks come in one by one */
  const checks = $('#checks');
  if (mo) { checks.classList.add('wait'); const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); checks.classList.remove('wait'); } }, { threshold: 0.35 }); io.observe(checks); }

  /* The list: a picture follows the pointer */
  const peek = $('.peek'), pic = peek.firstElementChild;
  if (mo && matchMedia('(hover:hover) and (min-width:900px)').matches) {
    let x = 0, y = 0, tx = 0, ty = 0, on = false;
    const step = () => { x += (tx - x) * 0.16; y += (ty - y) * 0.16; peek.style.transform = `translate3d(${x}px,${y}px,0) rotate(${((tx - x) * 0.03).toFixed(2)}deg)`; on = Math.abs(tx - x) + Math.abs(ty - y) > 0.4; if (on) requestAnimationFrame(step); };
    $$('.idx li').forEach((l) => {
      l.addEventListener('pointerenter', () => { const i = l.dataset.i; if (i && i !== 'kc') { pic.src = `img/${i}.webp`; peek.style.width = i.startsWith('bot') ? '170px' : '380px'; peek.style.opacity = 1; } else peek.style.opacity = 0; });
      l.addEventListener('pointerleave', () => { peek.style.opacity = 0; });
    });
    $('.idx').addEventListener('pointermove', (e) => { tx = innerWidth * 0.42 + e.clientX * 0.08; ty = e.clientY - 130; if (!on) { on = true; requestAnimationFrame(step); } }, { passive: true });
  }

  /* The sign swings when you reach it */
  const sign = $('#sign');
  whileSeen(sign, () => sign.classList.add('go'), () => sign.classList.remove('go'));

  /* Copy the address */
  const copy = $('#copy'), mail = $('#email');
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(mail.textContent.trim()); copy.textContent = 'Copied'; } catch { getSelection().selectAllChildren(mail); copy.textContent = 'Selected'; }
    setTimeout(() => { copy.textContent = 'Copy email'; }, 2000);
  });
})();

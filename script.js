// Scroll motion and the small demos. The page reads fine without this file.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const mo = document.documentElement.classList.contains('mo'), cl = (x) => Math.max(0, Math.min(1, x));
  const inOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const whileSeen = (el, on, off = () => {}, o) => new IntersectionObserver(([e]) => (e.isIntersecting ? on() : off()), o).observe(el);

  /* Scroll: the first panel opens, the reel moves sideways, screens and papers settle */
  if (mo) {
    const pins = $$('[data-p]'), pans = $$('.pan'), steps = $('#steps'), bar = 60, reel = $('.reel'), slide = $('.hold', reel), card = $('.strips .k'), say = $('.say'), strips = $('.strips');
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
        if (s.classList.contains('hero')) { const e = innerWidth > 760 ? inOut(cl(p * 1.02)).toFixed(4) : 0; s.style.setProperty('--e', e); $('.strips', s).style.setProperty('--e', e); s.classList.toggle('moving', e > 0); $$('.strips a', s).forEach((l) => { l.tabIndex = e > 0.3 ? -1 : 0; }); }
        else pans.forEach((e, i) => e.style.setProperty('--d', (i - p * (pans.length - 1)).toFixed(4)));
      }
      if (innerWidth > 760) {
        const e = +strips.style.getPropertyValue('--e') || 0, lift = Math.max(0, reel.getBoundingClientRect().top - bar), c = card.getBoundingClientRect();
        reel.style.setProperty('--o', lift ? cl((e - 0.1) / 0.14).toFixed(3) : 1); reel.classList.toggle('in', !lift || e > 0.5);
        slide.style.transform = lift ? `translateY(${-lift}px)` : ''; slide.style.clipPath = lift ? `inset(${Math.max(0, c.top - bar)}px ${Math.max(0, slide.clientWidth - c.right)}px 0 ${Math.max(0, c.left)}px round ${10 * (1 - e)}px)` : '';
      } else { slide.style.transform = slide.style.clipPath = ''; }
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
  const picks = $$('.side .pick button'), sets = [$$('.frame img'), $$('.hand img')];
  picks.forEach((b, i) => b.addEventListener('click', () => {
    if (sets[0][i].classList.contains('on')) return;
    picks.forEach((x, j) => x.setAttribute('aria-pressed', String(i === j)));
    for (const set of sets) {
      set.forEach((s) => { s.classList.toggle('was', s.classList.contains('on')); s.classList.remove('on'); });
      set[i].offsetWidth; set[i].classList.add('on');
    }
  }));

  /* Bot Trader: one example trade, up or down */
  const plot = $('.plot'), path = $('#pl'), res = $('#res'), opts = $$('.trade .pick button');
  const ways = [[[0, 47], [4, 53], [8, 49], [12, 50], [18, 56], [24, 45], [30, 49], [37, 37], [44, 42], [52, 30], [59, 36], [67, 25], [74, 29], [82, 20]], [[0, 47], [4, 53], [8, 49], [12, 50], [18, 42], [24, 47], [30, 39], [37, 52], [44, 48], [52, 61], [59, 56], [67, 70], [74, 66], [82, 80]]];
  let turn = 0;
  const trade = (n) => {
    const w = ways[n], mine = ++turn, t0 = performance.now();
    opts.forEach((x, j) => x.setAttribute('aria-pressed', String(j === n)));
    path.setAttribute('d', 'M' + w.map((p) => p.join(' ')).join(' L'));
    plot.classList.toggle('down', n === 1); res.textContent = n ? 'Sold with a small loss' : 'Sold for a profit';
    const at = (x) => { const i = Math.max(1, w.findIndex((p) => p[0] >= x)), [a, b] = [w[i - 1], w[i]]; plot.style.setProperty('--x', x); plot.style.setProperty('--y', a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])); };
    if (!mo) { at(82); return; }
    plot.classList.add('play');
    const go = (t) => { if (mine !== turn) return; const k = cl((t - t0) / 2600); at(Math.max(0.01, 82 * k)); if (k < 1) requestAnimationFrame(go); else plot.classList.remove('play'); };
    requestAnimationFrame(go);
  };
  opts.forEach((o, n) => o.addEventListener('click', () => trade(n)));
  trade(0);
  if (mo) { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); trade(0); } }, { threshold: 0.6 }); io.observe(plot); }

  /* Together: two lights kept in sync */
  const touch = $('#touch'), [me, them] = $$('i', touch);
  const a = { x: 0, y: 0 }, b = { x: 0, y: 0 }, put = (el, p) => { el.style.transform = `translate(${p.x}px,${p.y}px)`; };
  let hand = null, going = 0, t0 = 0;
  const glow = (t) => {
    const w = touch.clientWidth, h = touch.clientHeight, s = (t - t0) / 1000;
    const g = hand || { x: w * (0.36 + 0.12 * Math.sin(s * 0.7)), y: h * (0.5 + 0.16 * Math.cos(s * 0.9)) };
    a.x += (g.x - a.x) * 0.22; a.y += (g.y - a.y) * 0.22;
    const c = hand ? a : { x: w * (0.64 + 0.12 * Math.cos(s * 0.6)), y: h * (0.52 + 0.16 * Math.sin(s * 0.8)) };
    b.x += (c.x - b.x) * 0.03; b.y += (c.y - b.y) * 0.03;
    put(me, a); put(them, b); touch.classList.toggle('met', Math.hypot(a.x - b.x, a.y - b.y) < 22);
    going = requestAnimationFrame(glow);
  };
  { const w = touch.clientWidth, h = touch.clientHeight; Object.assign(a, { x: w * 0.36, y: h * 0.52 }); Object.assign(b, { x: w * 0.66, y: h * 0.5 }); put(me, a); put(them, b); }
  if (mo) {
    touch.addEventListener('pointermove', (e) => { const r = touch.getBoundingClientRect(); hand = { x: e.clientX - r.left, y: e.clientY - r.top }; });
    for (const n of ['pointerleave', 'pointercancel']) touch.addEventListener(n, () => { hand = null; });
    whileSeen(touch, () => { if (!going) { t0 = performance.now(); going = requestAnimationFrame(glow); } }, () => { cancelAnimationFrame(going); going = 0; });
  }

  /* Outreach: approve or reject the sample draft */
  const told = $('#told'), stages = $$('.path li');
  const move = (n, t) => { stages.forEach((l, i) => l.classList.toggle('on', i === n)); told.textContent = t; };
  $('#yes').addEventListener('click', () => move(2, 'Approved. It waits in the queue for the next daily send.'));
  $('#no').addEventListener('click', () => move(1, 'Rejected. This email will not be sent.'));

  /* The list: a picture follows the pointer */
  const peek = $('.peek'), pic = peek.firstElementChild;
  if (mo && matchMedia('(hover:hover) and (min-width:900px)').matches) {
    let x = 0, y = 0, tx = 0, ty = 0, on = false;
    const step = () => { x += (tx - x) * 0.16; y += (ty - y) * 0.16; peek.style.transform = `translate3d(${x}px,${y}px,0) rotate(${((tx - x) * 0.03).toFixed(2)}deg)`; on = Math.abs(tx - x) + Math.abs(ty - y) > 0.4; if (on) requestAnimationFrame(step); };
    $$('.idx li').forEach((l) => {
      l.addEventListener('pointerenter', () => { const i = l.dataset.i; if (i && i !== 'kc') { pic.src = `img/${i}.webp`; peek.style.width = i.startsWith('bot') ? '170px' : '320px'; peek.style.opacity = 1; } else peek.style.opacity = 0; });
      l.addEventListener('pointerleave', () => { peek.style.opacity = 0; });
    });
    $('.idx').addEventListener('pointermove', (e) => { tx = Math.min(innerWidth - 340, e.clientX + 30); ty = e.clientY - 130; if (!on) { on = true; requestAnimationFrame(step); } }, { passive: true });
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

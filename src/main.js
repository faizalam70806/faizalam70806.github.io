(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  // ---- What a touch feels like: a short buzz where the device can do it, and a sound if the visitor wants one.
  const BUZZ = { tick: 9, bump: 16, drop: [10, 30, 14], boing: [14, 28, 20, 28, 10], hit: [45, 20, 60], drum: [70, 160, 40, 60, 70, 160, 40, 60, 70] };
  const soundSwitch = document.querySelector('.sound');
  let audio = null, hiss = null, lastBuzz = 0;
  function tone(from, to, time, loud, type = 'sine', wait = 0) {
    const t = audio.currentTime + wait, o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + time);
    g.gain.setValueAtTime(loud, t); g.gain.exponentialRampToValueAtTime(0.0008, t + time);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + time);
  }
  function noise(pitch, time, loud) {
    const t = audio.currentTime, n = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
    n.buffer = hiss; f.type = 'bandpass'; f.frequency.value = pitch; g.gain.setValueAtTime(loud, t); g.gain.exponentialRampToValueAtTime(0.0008, t + time);
    n.connect(f).connect(g).connect(audio.destination); n.start(t, Math.random() * 0.5, time);
  }
  const SOUND = {
    tick: () => tone(950, 620, 0.05, 0.07, 'triangle'),
    bump: (k) => tone(150 + 90 * k, 80, 0.1, 0.16 * k),
    drop: () => { tone(260, 120, 0.12, 0.16); noise(900, 0.07, 0.12); },
    boing: () => { tone(130, 420, 0.13, 0.16); tone(420, 170, 0.3, 0.14, 'sine', 0.13); },
    hit: () => { noise(420, 0.2, 0.5); tone(130, 42, 0.28, 0.4); },
    scratch: () => noise(3600, 0.07, 0.07),
    drum: () => { for (let i = 0; i < 10; i++) tone(i % 3 ? 190 : 110, 60, 0.18, 0.3, 'sine', i * 0.23 + (i % 3 === 2 ? 0.08 : 0)); },
  };
  function feel(kind, k = 1) {
    const now = performance.now();
    if (BUZZ[kind] && navigator.userActivation?.hasBeenActive !== false && now - lastBuzz > 45) { lastBuzz = now; navigator.vibrate?.(kind === 'bump' ? Math.round(6 + 14 * k) : BUZZ[kind]); }
    if (audio?.state === 'running') SOUND[kind]?.(k);
  }
  function hear(on) {
    soundSwitch.setAttribute('aria-pressed', on); soundSwitch.title = on ? 'Mute' : 'Enable sound';
    try { localStorage.sound = on ? 'on' : 'off'; } catch {}
    if (!on) { audio?.suspend(); return; }
    if (!audio) {
      audio = new AudioContext(); hiss = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
      const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    audio.resume().then(() => feel('boing'));
  }
  soundSwitch.addEventListener('click', () => hear(soundSwitch.getAttribute('aria-pressed') !== 'true'));
  try { if (localStorage.sound === 'on') addEventListener('click', (e) => { if (!e.target.closest('.sound')) hear(true); }, { once: true }); } catch {} // a browser stays silent until the first click
  document.addEventListener('click', (e) => { if (e.target.closest('a, button')) feel('tick'); });

  /** A few stars fly off. */
  function burst(x, y, n = 9) {
    if (calm.matches) return;
    for (let i = 0; i < n; i++) {
      const el = document.createElement('i'), a = (i + Math.random() * 0.6) / n * Math.PI * 2, d = 60 + Math.random() * 80;
      el.className = 'star'; el.style.background = ['#f8cb2a', '#d8342a', '#f08c1f', '#2466cc'][i % 4];
      document.body.append(el);
      el.animate([{ transform: `translate(${x}px, ${y}px) scale(.3)` }, { transform: `translate(${x + Math.cos(a) * d}px, ${y + Math.sin(a) * d}px) scale(1.3) rotate(120deg)`, offset: 0.6 }, { transform: `translate(${x + Math.cos(a) * d * 1.2}px, ${y + Math.sin(a) * d * 1.2 + 30}px) scale(0) rotate(200deg)` }], { duration: 620, easing: 'cubic-bezier(.16, 1, .3, 1)' }).onfinish = () => el.remove();
    }
  }

  // ---- Rubber: pull a letter, let go, and it snaps back.
  const moving = new Set();
  let last = 0;
  const give = (d, most) => Math.sign(d) * most * (1 - 1 / (Math.abs(d) / most + 1)); // the further, the harder

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    for (const r of moving) {
      if (r.step) {
        let still = false;
        for (let i = 0; i < 4; i++) still = r.step(dt / 4);
        if (still) { r.x = r.tx; r.y = r.ty; r.vx = r.vy = 0; r.draw(r); r.el.style.willChange = ''; if (!r.x && !r.y) r.el.style.transform = ''; moving.delete(r); continue; }
      } else if (!r.held) {
        for (let i = 0; i < 4; i++) { // small steps keep the spring stable at any frame rate
          const h = dt / 4;
          r.vx += (-r.stiff * r.x - r.damp * r.vx) * h; r.x += r.vx * h;
          r.vy += (-r.stiff * r.y - r.damp * r.vy) * h; r.y += r.vy * h;
        }
        if (Math.hypot(r.x, r.y) < 0.15 && Math.hypot(r.vx, r.vy) < 4) {
          r.x = r.y = r.vx = r.vy = 0;
          r.el.style.transform = r.el.style.willChange = '';
          moving.delete(r);
          continue;
        }
      }
      r.draw(r);
    }
    if (moving.size) requestAnimationFrame(frame);
  }
  function wake(r) {
    if (calm.matches) return;
    if (!moving.size) { last = performance.now(); requestAnimationFrame(frame); }
    r.el.style.willChange = 'transform';
    moving.add(r);
  }

  function rubber(el, { stiff, damp, most, draw }) {
    const r = { el, x: 0, y: 0, vx: 0, vy: 0, held: false, stiff, damp, draw };
    let from = null, pulled = false;
    el.addEventListener('pointerdown', (e) => {
      if (e.button || calm.matches) return;
      from = { x: e.clientX, y: e.clientY };
      pulled = false;
      el.setPointerCapture(e.pointerId); // a quick hand is out of the letter before the first move
    });
    el.addEventListener('pointermove', (e) => {
      if (!from) return;
      const dx = e.clientX - from.x, dy = e.clientY - from.y;
      if (!pulled) {
        if (Math.hypot(dx, dy) < 6) return;
        pulled = r.held = true;
      }
      r.x = give(dx, most); r.y = give(dy, most);
      wake(r);
    });
    const release = () => { if (r.held) feel('boing'); from = null; r.held = false; };
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    // A pull is not a click.
    el.addEventListener('click', (e) => { if (pulled && e.detail) { e.preventDefault(); pulled = false; } });
    el.addEventListener('dragstart', (e) => e.preventDefault());
    return r;
  }

  // Sketchbook drawings follow the hand on a spring, stretch on the way, and stay where they are dropped.
  const hero = document.querySelector('.hero'), playground = document.querySelector('.playground'), tidy = document.querySelector('.tidy'), loose = [];
  function follow(el, area, tilt = 0) {
    const r = { el, x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, held: false };
    let from = null, pulled = false, box;
    r.step = (h) => {
      r.vx += (420 * (r.tx - r.x) - 24 * r.vx) * h; r.x += r.vx * h;
      r.vy += (420 * (r.ty - r.y) - 24 * r.vy) * h; r.y += r.vy * h;
      return !r.held && Math.hypot(r.tx - r.x, r.ty - r.y) < 0.2 && Math.hypot(r.vx, r.vy) < 4;
    };
    r.draw = () => {
      const speed = Math.hypot(r.vx, r.vy), long = 1 + Math.min(speed / 5200, 0.4), angle = Math.atan2(r.vy, r.vx) - tilt;
      const c = Math.cos(-tilt), s = Math.sin(-tilt);
      el.style.transform = `translate(${r.x * c - r.y * s}px, ${r.x * s + r.y * c}px)` + (long > 1.004 ? ` rotate(${angle}rad) scale(${long}, ${1 / Math.sqrt(long)}) rotate(${-angle}rad)` : '');
    };
    el.addEventListener('pointerdown', (e) => { pulled = false; if (e.button || calm.matches) return; el.setPointerCapture(e.pointerId); from = { x: e.clientX - r.tx, y: e.clientY - r.ty, sx: e.clientX, sy: e.clientY }; });
    el.addEventListener('pointermove', (e) => {
      if (!from) return;
      if (!pulled) {
        if (Math.hypot(e.clientX - from.sx, e.clientY - from.sy) < 6) return;
        pulled = r.held = true; feel('tick');
        el.closest('li').style.zIndex = 1 + loose.reduce((z, o) => Math.max(z, +o.el.closest('li').style.zIndex || 0), 0);
        const a = area.getBoundingClientRect(), b = el.getBoundingClientRect(); // where it may go: never out of its area
        box = { left: a.left - b.left + r.x, right: a.right - b.right + r.x, top: a.top - b.top + r.y, bottom: a.bottom - b.bottom + r.y };
      }
      r.tx = Math.min(Math.max(e.clientX - from.x, box.left), box.right);
      r.ty = Math.min(Math.max(e.clientY - from.y, box.top), box.bottom);
      wake(r);
    });
    const release = () => { if (r.held) feel('drop'); from = null; r.held = false; if (pulled && area === playground) tidy.hidden = false; };
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    el.addEventListener('click', (e) => { if (pulled && e.detail) { e.preventDefault(); e.stopImmediatePropagation(); pulled = false; } });
    el.addEventListener('dragstart', (e) => e.preventDefault());
    loose.push(r);
    return r;
  }
  function goHome(which) { for (const r of which) if (r.tx || r.ty) { r.tx = r.ty = 0; wake(r); } }
  tidy.addEventListener('click', () => { goHome(loose); tidy.hidden = true; quiet(); playground.querySelector('.pencil').focus({ preventScroll: true }); });
  let width = innerWidth;
  addEventListener('resize', () => { if (innerWidth === width) return; width = innerWidth; goHome(loose); tidy.hidden = true; quiet(); }); // a phone changes its height all the time

  // ---- Drawings to click. What they say appears above them.
  const says = document.querySelector('.says');
  function quiet() { says.textContent = ''; }
  function speak(el, text) {
    quiet(); void says.offsetWidth; says.textContent = text;
    const h = playground.getBoundingClientRect(), t = el.getBoundingClientRect();
    const left = Math.min(Math.max(t.left - h.left + t.width * 0.3, 12), h.width - says.offsetWidth - 12), above = t.top - h.top - says.offsetHeight + 6;
    says.style.left = `${left}px`; says.style.top = `${above < 66 ? t.bottom - h.top + 4 : above}px`;
  }
  for (const el of document.querySelectorAll('.toy')) {
    follow(el, playground);
    el.addEventListener('pointerdown', quiet);
    el.addEventListener('click', () => {
      el.classList.remove('play'); void el.offsetWidth; el.classList.add('play');
      speak(el, el.dataset.say);
    });
    el.addEventListener('animationend', (e) => { if (e.target === el.lastElementChild || e.target === el.firstElementChild) { clearTimeout(el.rest); el.rest = setTimeout(() => el.classList.remove('play'), 900); } });
  }

  // A letter hangs from its upper edge and gets longer.

  for (const el of document.querySelectorAll('.letter')) {
    const letter = rubber(el, {
      stiff: 300, damp: 9, most: 300,
      draw({ x, y }) {
        const long = Math.max(0.55, 1 + y / el.offsetHeight);
        el.style.transform = `skewX(${-Math.atan2(x, el.offsetHeight * long)}rad) scale(${1 / Math.sqrt(long)}, ${long})`;
      },
    });

    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !e.buttons && !letter.held) { letter.vy += 420; wake(letter); } });
  }

  // The board and index use the same URLs. Keep the current set on Back.
  const sheets = [...document.querySelectorAll('.sheet')].map(el => ({ el }));
  const small = matchMedia('(max-width:860px)');
  const count = document.querySelector('.count');
  let start = 0;
  try { start = Number(sessionStorage.posterStart) || 0; } catch {}
  function showPosters(direction = 0) {
    const n = small.matches ? 2 : 4;
    start = ((Math.floor(start / n) + direction) * n + sheets.length) % sheets.length;
    sheets.forEach(({el}, i) => { el.parentElement.hidden = i < start || i >= start + n; });
    count.textContent = `${start / n + 1} / ${sheets.length / n}`;
    try { sessionStorage.posterStart = start; } catch {}
  }
  showPosters();
  small.addEventListener('change', () => showPosters());
  for (const button of document.querySelectorAll('[data-dir]'))
    button.addEventListener('click', () => showPosters(Number(button.dataset.dir)));

  const captain = document.querySelector('.captain');
  const luffy = captain.querySelector('.luffy');
  const fist = captain.querySelector('.fist');
  const arm = document.querySelector('.arm');
  const pow = document.querySelector('.pow');
  const [edge, skin, speed] = arm.querySelectorAll(':scope > path');
  const shade = arm.querySelector('#skin');
  const board = document.querySelector('.board');
  let drag = null, busy = false, aim = null, flight = 0, timer;
  const relative = (x,y) => {
    const h = hero.getBoundingClientRect();
    return { x:x - h.left, y:y - h.top };
  };
  function home() {
    const b = captain.getBoundingClientRect();
    return { ...relative(b.left + b.width * .18, b.top + b.height * .59), w:b.width };
  }
  function drawPunch(origin, point, bend) {
    const dx = point.x - origin.x, dy = point.y - origin.y;
    const distance = Math.hypot(dx,dy), k = Math.min(1,distance / 125);
    const width = origin.w * .21 / (1 + distance / 1100);
    const angle = Math.atan2(-dx, Math.max(1,dy)) * .57 * k;
    fist.style.transform = `translate(${dx}px,${dy}px) rotate(${angle}rad) scale(${1 + k*.22})`;
    captain.classList.toggle('stretch', distance > 6);
    // Keep the sleeve fixed. Rotate the light across the forearm as the aim changes.
    const x = origin.x + origin.w*.048, y = origin.y + origin.w*.042;
    const length = Math.hypot(point.x-x,point.y-y) || 1;
    const nx = (point.y-y)/length, ny = (x-point.x)/length;
    const streak = offset => {
      const u = nx * width * offset, v = ny * width * offset;
      return `M${x+u} ${y+v} Q${(x+point.x)/2+u+bend*nx} ${(y+point.y)/2+v+bend*ny} ${point.x+u} ${point.y+v}`;
    };
    for (const line of [edge,skin]) line.setAttribute('d',streak(0));
    for (const [key,val] of Object.entries({x1:x-nx*width/2,y1:y-ny*width/2,x2:x+nx*width/2,y2:y+ny*width/2}))
      shade.setAttribute(key,val);
    speed.setAttribute('d',[.37,.4,-.42,-.3,.27].map(streak).join(' '));
    edge.style.strokeWidth = width + 6;
    skin.style.strokeWidth = width;
  }
  function target(el) {
    if (aim === el) return;
    aim?.classList.remove('target');
    aim = el;
    aim?.classList.add('target');
    if (aim) feel('tick');
  }
  function reset() {
    cancelAnimationFrame(flight);
    clearTimeout(timer);
    captain.classList.remove('stretch');
    fist.style.transform = '';
    for (const line of [edge,skin,speed]) line.removeAttribute('d');
    board.querySelector('.struck')?.classList.remove('struck');
    target(null);
    drag = null;
    busy = false;
  }
  addEventListener('pageshow',reset);
  addEventListener('pagehide',reset);
  function launch(el, from) {
    if (busy) return;
    if (calm.matches) { location.assign(el.href); return; }
    busy = true;
    const b = el.getBoundingClientRect();
    const cx = b.left + b.width/2;
    const cy = Math.max(96, Math.min(innerHeight - 50, b.top + b.height * .45));
    const end = relative(cx,cy);
    const origin = home(), begin = from || origin;
    const started = performance.now(), time = from ? 105 : 285;
    const hit = () => {
      feel('hit'); burst(cx,cy,16);
      el.parentElement.classList.add('struck');
      pow.style.left = end.x+'px';
      pow.style.top = end.y+'px';
      pow.animate([{opacity:0,scale:.35},{opacity:1,scale:1.2,offset:.22},{opacity:1,scale:1,offset:.75},{opacity:0,scale:1.4}],{duration:360});
      timer = setTimeout(() => { reset(); location.assign(el.href); }, 320);
    };
    function frame(now) {
      const t = Math.min(1,Math.max(0,(now-started)/time));
      const f = from ? t : t*t*(2-t);
      drawPunch(origin,{x:begin.x + (end.x-begin.x)*f, y:begin.y + (end.y-begin.y)*f}, -45*Math.sin(Math.PI*t));
      if (t < 1) flight = requestAnimationFrame(frame);
      else hit();
    }
    flight = requestAnimationFrame(frame);
  }
  for (const {el} of sheets) el.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || calm.matches) return;
    e.preventDefault();
    launch(el);
  });
  function pick(x,y) {
    return sheets.find(({el}) => {
      const b = el.getBoundingClientRect();
      return b.width && x >= b.left && x <= b.right && y >= b.top && y <= b.bottom;
    })?.el;
  }
  function rebound(point) {
    const start = performance.now(), origin = home();
    feel('boing');
    busy = true;
    function tick(now) {
      const t = Math.max(0,(now-start)/520);
      if (t >= 1) return reset();
      const k = Math.cos(t*9)*Math.exp(-5*t);
      drawPunch(origin,{x:origin.x+(point.x-origin.x)*k,y:origin.y+(point.y-origin.y)*k},k*20);
      flight = requestAnimationFrame(tick);
    }
    flight = requestAnimationFrame(tick);
  }
  let suppressClick = false;
  captain.addEventListener('pointerdown', e => {
    if (busy || drag || e.button || !e.isPrimary) return;
    suppressClick = false;
    if (calm.matches) return;
    drag = {id:e.pointerId,x:e.clientX,y:e.clientY};
    e.target.setPointerCapture(e.pointerId);
  });
  captain.addEventListener('pointermove', e => {
    if (e.pointerId !== drag?.id) return;
    if (!drag.point && Math.hypot(e.clientX-drag.x,e.clientY-drag.y) < 7) return;
    // On short screens make the posters reachable without lifting the finger.
    const top = board.getBoundingClientRect().top;
    if (e.clientY > innerHeight - 70 && top > innerHeight - 260)
      scrollBy({top:top - innerHeight + 260,behavior:'instant'});
    drag.point = relative(e.clientX,e.clientY);
    drawPunch(home(),drag.point,15);
    target(pick(e.clientX,e.clientY));
  });
  captain.addEventListener('pointerup', e => {
    if (e.pointerId !== drag?.id) return;
    const {point} = drag;
    drag = null;
    if (!point) return;
    suppressClick = true;
    const el = pick(e.clientX,e.clientY);
    target(null);
    if (el) launch(el,point);
    else rebound(point);
  });
  captain.addEventListener('pointercancel',reset);
  captain.addEventListener('click', e => {
    if (suppressClick && e.detail || busy) return;
    const visible = sheets.filter(({el}) => !el.parentElement.hidden);
    const {el} = visible[Math.floor(Math.random()*visible.length)];
    if (el.getBoundingClientRect().top >= innerHeight - 50) {
      board.scrollIntoView({behavior:'instant',block:'center'});
    }
    launch(el);
  });

  const toggle = document.querySelector('.menu-toggle'), menu = document.querySelector('#menu');
  function expand(open) {
    menu.classList.toggle('open',open);
    toggle.setAttribute('aria-expanded',String(open));
  }
  toggle.addEventListener('click', () => expand(!menu.classList.contains('open')));
  document.addEventListener('click', e => { if (!toggle.contains(e.target)) expand(false); });
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (menu.classList.contains('open')) { expand(false); toggle.focus(); }
    if (drag || busy) reset();
  });
  const links = [...menu.querySelectorAll('a')];
  function currentSection() {
    const here = links.filter(link => document.querySelector(link.hash).getBoundingClientRect().top < innerHeight*.35).pop();
    for (const link of links) {
      if (link === here) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
  }
  addEventListener('scroll',currentSection,{passive:true});
  currentSection();

  // ---- Posters lean towards the pointer, buttons come a little closer.
  for (const { el } of sheets) {
    const li = el.closest('li');
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || e.buttons || calm.matches) { li.style.transform = ''; return; }
      const b = el.getBoundingClientRect();
      li.style.transform = `perspective(700px) rotateX(${(0.5 - (e.clientY - b.top) / b.height) * 16}deg) rotateY(${((e.clientX - b.left) / b.width - 0.5) * 20}deg) scale(1.05)`;
    });
    el.addEventListener('pointerleave', () => { li.style.transform = ''; });
  }
  for (const el of document.querySelectorAll('.button')) {
    el.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || calm.matches) return; const b = el.getBoundingClientRect(); el.style.translate = `${(e.clientX - b.left - b.width / 2) * 0.12}px ${(e.clientY - b.top - b.height / 2) * 0.25}px`; });
    el.addEventListener('pointerleave', () => { el.style.translate = ''; });
  }

  // ---- The steps of the big project. Arrow keys work as in any list of tabs.
  const tabs = [...document.querySelectorAll('[role=tab]')];
  function choose(tab, focus) {
    for (const t of tabs) {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).classList.toggle('on', on);
    }
    if (focus) tab.focus();
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => choose(tab));
    tab.addEventListener('keydown', (e) => {
      const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      choose(tabs[(to + tabs.length) % tabs.length], true);
    });
  });

  // ---- The bar gets a line under it, and the guide waits until the first page is over.
  const root = document.documentElement;
  new IntersectionObserver(([e]) => document.querySelector('.top').classList.toggle('solid', !e.isIntersecting)).observe(document.querySelector('.start'));
  new IntersectionObserver(([e]) => document.querySelector('.ask').classList.toggle('wait', e.isIntersecting), { rootMargin: '0px 0px -40% 0px' }).observe(hero);
  for (const el of [hero, document.querySelector('.sea')]) new IntersectionObserver(([e]) => el.classList.toggle('away', !e.isIntersecting)).observe(el);
  setTimeout(() => root.classList.add('done'), 1800); // the letters are coloured in

  // ---- Take a pencil and draw. A stroke is made of small grains, so the paper shows through.
  const pad = document.querySelector('.drawing'), ink = pad.getContext('2d'), rub = document.querySelector('.rub'), pencils = [...document.querySelectorAll('.pencil')];
  const held = document.createElement('div');
  held.className = 'held'; held.hidden = true;
  let colour = null, from = null;
  function size() {
    const k = Math.min(devicePixelRatio, 2), w = Math.round(pad.clientWidth * k), h = Math.round(pad.clientHeight * k);
    if (pad.width === w && pad.height === h) return;
    const old = pad.width && !rub.hidden ? new OffscreenCanvas(pad.width, pad.height) : null;
    old?.getContext('2d').drawImage(pad, 0, 0);
    pad.width = w; pad.height = h;
    if (old) ink.drawImage(old, 0, 0);
    ink.scale(k, k);
  }
  function take(pencil) {
    colour = pencil?.dataset.colour ?? null;
    for (const p of pencils) p.setAttribute('aria-pressed', p === pencil);
    playground.classList.toggle('holding', !!pencil);
    held.hidden = true;
    if (pencil) { size(); held.replaceChildren(pencil.firstElementChild.cloneNode()); document.body.append(held); }
  }
  for (const p of pencils) p.addEventListener('click', () => take(p.getAttribute('aria-pressed') === 'true' ? null : p));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') take(null); });
  function stroke(x, y, press) {
    const long = Math.hypot(x - from.x, y - from.y), wide = 2.2 + 2.4 * press;
    ink.fillStyle = colour;
    for (let d = 0; d <= long; d += 1) {
      const t = long ? d / long : 0;
      for (let i = 0; i < 5; i++) {
        ink.globalAlpha = 0.25 + Math.random() * 0.45;
        ink.fillRect(from.x + (x - from.x) * t + (Math.random() - 0.5) * 2 * wide, from.y + (y - from.y) * t + (Math.random() - 0.5) * 2 * wide, 1.3, 1.3);
      }
    }
    gone += long; if (gone > 26) { gone = 0; feel('scratch'); navigator.vibrate?.(4); }
    from = { x, y };
  }
  let gone = 0;
  const place = (e) => { const r = pad.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, e.pressure || 0.5]; };
  pad.addEventListener('pointerdown', (e) => {
    if (e.button || !colour) return;
    size(); pad.setPointerCapture(e.pointerId);
    const [x, y, press] = place(e); from = { x, y }; stroke(x, y, press); rub.hidden = false;
  });
  pad.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') { held.hidden = false; held.style.transform = `translate(${e.clientX - 17}px, ${e.clientY - 158}px)`; }
    if (from) for (const c of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) stroke(...place(c));
  });
  for (const type of ['pointerup', 'pointercancel']) pad.addEventListener(type, () => { from = null; });
  pad.addEventListener('pointerleave', () => { held.hidden = true; });
  rub.addEventListener('click', () => { ink.clearRect(0, 0, pad.width, pad.height); rub.hidden = true; playground.querySelector('.pencil').focus({ preventScroll: true }); });

  // ---- Day and night. The new light opens as a circle from the button.
  const theme = document.querySelector('.theme');
  const name = () => { theme.setAttribute('aria-pressed',root.classList.contains('dark')); };
  name();
  theme.addEventListener('click', () => {
    const turn = () => { const dark = root.classList.toggle('dark'); try { localStorage.theme = dark ? 'night' : 'day'; } catch {} name(); };
    const { x, y, width, height } = theme.getBoundingClientRect();
    root.style.setProperty('--sun', `${x + width / 2}px ${y + height / 2}px`);
    document.startViewTransition && !calm.matches ? document.startViewTransition(turn) : turn();
  });

  const how = document.querySelector('.how-switch');
  how.addEventListener('click', () => how.setAttribute('aria-checked', root.classList.toggle('explain')));

  // ---- The list: filters, and whether the live pages answer right now.
  const filters = [...document.querySelectorAll('[data-show]')], live = [...document.querySelectorAll('.live')], status = document.querySelector('.status');
  for (const button of filters) button.addEventListener('click', () => {
    for (const f of filters) f.setAttribute('aria-pressed', f === button);
    const show = button.dataset.show;
    let n = 0;
    for (const body of document.querySelectorAll('tbody')) {
      const rows = [...body.querySelectorAll('tr:not(.group)')];
      for (const row of rows) row.hidden = show === 'Live pages' && !row.querySelector('.live');
      body.hidden = !(show === 'Everything' || show === body.dataset.group || show === 'Live pages') || rows.every((row) => row.hidden);
      for (const row of rows) { row.classList.remove('in'); if (body.hidden || row.hidden) continue; void row.offsetWidth; row.style.setProperty('--n', n++); row.classList.add('in'); }
    }
  });
  const seen = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting) return;
    seen.disconnect();
    status.textContent = `Asking the ${live.length} live pages if they are there.`;
    const up = await Promise.all(live.map(async (a) => {
      const ok = await fetch(a.href, { method: 'HEAD', cache: 'no-store', signal: AbortSignal.timeout(9000) }).then((r) => r.ok, () => false);
      a.classList.add(ok ? 'up' : 'down');
      return ok;
    }));
    const n = up.filter(Boolean).length;
    status.textContent = n === live.length ? `All ${n} live pages answered just now.` : n ? `${n} of ${live.length} live pages answered just now.` : 'No page answered. You may be offline.';
  });
  seen.observe(document.querySelector('table'));

  // A small picture of the project follows the mouse over the list.
  const peek = document.querySelector('.peek'), image = peek.firstElementChild, table = document.querySelector('table');
  const look = { el: peek, x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 };
  look.step = (h) => {
    look.vx += (260 * (look.tx - look.x) - 26 * look.vx) * h; look.x += look.vx * h;
    look.vy += (260 * (look.ty - look.y) - 26 * look.vy) * h; look.y += look.vy * h;
    return Math.hypot(look.tx - look.x, look.ty - look.y) < 0.3 && Math.hypot(look.vx, look.vy) < 4;
  };
  look.draw = () => { peek.style.transform = `translate(${look.x}px, ${look.y}px) rotate(${Math.max(-14, Math.min(14, look.vx * 0.012))}deg)`; };
  table.addEventListener('pointermove', (e) => {
    const row = e.pointerType === 'mouse' && e.target.closest('[data-peek]');
    if (!row) { peek.hidden = true; return; }
    const y = e.clientY + 230 > innerHeight ? e.clientY - 215 : e.clientY + 24;
    look.tx = Math.min(e.clientX + 26, innerWidth - 330); look.ty = y;
    if (image.getAttribute('src') !== row.dataset.peek) image.src = row.dataset.peek;
    if (peek.hidden) { peek.hidden = false; look.x = look.tx; look.y = look.ty + 30; look.vx = look.vy = 0; look.draw(); }
    calm.matches ? (look.x = look.tx, look.y = look.ty, look.vx = 0, look.draw()) : wake(look);
  });
  table.addEventListener('pointerleave', () => { peek.hidden = true; });

  // ---- The hold: coins with weight. They fall when they come into view and sleep when nothing moves.
  const pit = document.querySelector('.pit'), parts = [...document.querySelectorAll('[data-skill]')];
  const found = document.querySelector('.found');
  const SIZE = { hat: [52, 2.500, 1.156], meat: [40, 2.700, 1.800], orange: [38, 2.150, 2.260], ball: [33, 2, 2] };
  const coins = [...pit.children].filter((el) => el.offsetParent !== null || getComputedStyle(el).display !== 'none').map((el) => ({ el, x: 0, y: 0, vx: 0, vy: 0, a: 0, w: 0, hand: null }));
  let wide = 0, deep = 0, pull0 = { x: 0, y: 2400 }, awake = false, seenPit = false, quietFor = 0, alone = 0, played = 0, then = 0;
  const FLOOR = 66;
  function weigh() {
    wide = pit.clientWidth; deep = pit.clientHeight - FLOOR;
    const k = wide < 600 ? 0.8 : Math.min(1.400, 0.68 + wide / 2900);
    for (const c of coins) {
      const name = c.el.textContent, s = SIZE[c.el.dataset.loot];
      c.r = (s ? s[0] : 41 + name.length * 2.700) * k; c.m = c.r * c.r;
      const w = s ? c.r * s[1] : c.r * 2.100, h = s ? c.r * s[2] : w;
      Object.assign(c.el.style, { width: `${w}px`, height: `${h}px`, margin: `${-h / 2}px 0 0 ${-w / 2}px` });
      if (!s) c.el.style.fontSize = `${Math.min(26 * k, c.r * 1.420 / (name.length * 0.580))}px`;
    }
  }
  function push(a, b) {
    let nx = b.x - a.x, ny = b.y - a.y; const d = Math.hypot(nx, ny) || 0.01, over = a.r + b.r - d;
    if (over <= 0) return;
    nx /= d; ny /= d;
    const ia = 1 / a.m, ib = 1 / b.m, all = ia + ib, move = Math.max(0, over - 0.4) * 0.5 / all;
    a.x -= nx * move * ia; a.y -= ny * move * ia; b.x += nx * move * ib; b.y += ny * move * ib;
    const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
    if (vn >= 0) return;
    const j = -(1 + (vn < -90 ? 0.32 : 0)) * vn / all, tx = -ny, ty = nx;
    const vt = (b.vx - a.vx) * tx + (b.vy - a.vy) * ty - b.w * b.r - a.w * a.r, t = Math.max(-0.35 * j, Math.min(0.35 * j, -vt / (3 * all)));
    a.vx -= (j * nx + t * tx) * ia; a.vy -= (j * ny + t * ty) * ia; b.vx += (j * nx + t * tx) * ib; b.vy += (j * ny + t * ty) * ib;
    a.w -= 2 * t * ia / a.r; b.w -= 2 * t * ib / b.r;
    if (vn < -420) knock(-vn);
  }
  let lastKnock = 0;
  function knock(speed) { const now = performance.now(); if (now - lastKnock < 70 || now - played > 2500) return; lastKnock = now; feel('bump', Math.min(1, speed / 1800)); }
  function tick(h) {
    for (const c of coins) {
      if (c.hand) { c.vx = Math.max(-3600, Math.min(3600, (c.hand.x - c.x) * 22)); c.vy = Math.max(-3600, Math.min(3600, (c.hand.y - c.y) * 22)); }
      else { c.vx += pull0.x * h; c.vy += pull0.y * h; }
      c.x += c.vx * h; c.y += c.vy * h; c.w *= 1 - 0.8 * h; c.a += c.w * h;
      c.a -= Math.sin(c.a) * h * 1.600; // so that one can read them again
    }
    for (let i = 0; i < coins.length; i++) for (let k = i + 1; k < coins.length; k++) push(coins[i], coins[k]);
    for (const c of coins) {
      if (c.x < c.r) { c.x = c.r; if (c.vx < 0) { if (c.vx < -420) knock(-c.vx); c.vx *= -0.45; } }
      if (c.x > wide - c.r) { c.x = wide - c.r; if (c.vx > 0) { if (c.vx > 420) knock(c.vx); c.vx *= -0.45; } }
      if (c.y > deep - c.r) {
        c.y = deep - c.r;
        const hard = c.vy;
        if (hard > 420) knock(hard);
        if (hard > 0) c.vy = hard > 90 ? -hard * 0.34 : 0;
        const vt = c.vx - c.w * c.r, most = 0.4 * Math.max(hard, 12), t = Math.max(-most, Math.min(most, -vt / 3));
        c.vx += t; c.w -= 2 * t / c.r;
      }
      if (c.y < c.r - 2600) { c.y = c.r - 2600; c.vy = 0; }
    }
  }
  function show() { for (const c of coins) c.el.style.transform = `translate(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px) rotate(${c.a.toFixed(3)}rad)`; }
  function fall(now) {
    const dt = Math.min((now - then) / 1000, 1 / 30); then = now;
    const was = coins.map((c) => c.x + c.y * 3), n = Math.max(1, Math.round(dt * 240));
    for (let i = 0; i < n; i++) tick(dt / n);
    show();
    const most = Math.max(...coins.map((c, i) => Math.abs(c.x + c.y * 3 - was[i])));
    alone += dt;
    // A tight pile trembles by half a pixel for ever. The longer nobody touches it, the sooner it counts as still.
    quietFor = most < 0.35 + Math.max(0, alone - 4) * 0.4 && !coins.some((c) => c.hand) ? quietFor + 1 : 0;
    awake = quietFor < 45 && seenPit;
    if (awake) requestAnimationFrame(fall);
  }
  function rouse() { quietFor = alone = 0; if (awake || !seenPit) return; if (calm.matches) { for (let i = 0; i < 900; i++) tick(1 / 240); show(); return; } awake = true; then = performance.now(); requestAnimationFrame(fall); }
  function pour() {
    weigh();
    coins.forEach((c, i) => { c.x = c.r + Math.random() * (wide - 2 * c.r); c.y = -c.r - i * 85; c.vx = (Math.random() - 0.5) * 300; c.vy = 0; c.w = (Math.random() - 0.5) * 8; });
    pit.classList.add('on');
  }
  new IntersectionObserver(([e]) => { const first = !pit.classList.contains('on'); seenPit = e.isIntersecting; if (!seenPit) return; if (first) pour(); rouse(); }, { rootMargin: '0px 0px -18% 0px' }).observe(pit);
  addEventListener('resize', () => { if (pit.clientWidth !== wide && pit.classList.contains('on')) { weigh(); rouse(); } });
  for (const c of coins) {
    let from = null, moved = false;
    const at = (e) => { const b = pit.getBoundingClientRect(); return { x: e.clientX - b.left, y: Math.min(e.clientY - b.top, deep - 4) }; };
    c.el.addEventListener('pointerdown', (e) => { if (e.button || calm.matches) return; from = at(e); moved = false; c.el.setPointerCapture(e.pointerId); played = performance.now(); });
    c.el.addEventListener('pointermove', (e) => {
      played = performance.now();
      if (!from) { if (e.pointerType === 'mouse' && !calm.matches) { c.vx += Math.max(-500, Math.min(500, e.movementX * 14)); c.vy += Math.max(-500, Math.min(200, e.movementY * 14)); rouse(); } return; }
      const p = at(e);
      if (!moved && Math.hypot(p.x - from.x, p.y - from.y) < 6) return;
      if (!moved) feel('tick');
      moved = true; c.hand = p; rouse();
    });
    const leave = () => { from = null; c.hand = null; played = performance.now(); };
    c.el.addEventListener('pointerup', leave); c.el.addEventListener('pointercancel', leave);
    c.el.addEventListener('click', (e) => {
      if (moved) { moved = false; return; }
      played = performance.now(); feel('drop'); burst(e.clientX, e.clientY, 6);
      if (!calm.matches) { c.vy = -900; c.w += (Math.random() - 0.5) * 14; rouse(); }
      const part = parts[c.el.dataset.for];
      for (const p of parts) p.classList.toggle('lit', p === part);
      if (part) { // the answer appears right above the coins
        const links = part.querySelector('.see').cloneNode(true); links.className = '';
        found.replaceChildren(`${c.el.textContent}: you can see it in `, links);
      }
    });
  }
  document.querySelector('.shake').addEventListener('click', () => {
    if (calm.matches) { pour(); return rouse(); }
    played = performance.now() + 1500; feel('hit');
    for (const c of coins) { c.vx += (Math.random() - 0.5) * 2600; c.vy -= 900 + Math.random() * 1300; c.w += (Math.random() - 0.5) * 24; }
    rouse();
  });
  // Tilting the phone tilts the ship.
  addEventListener('deviceorientation', (e) => {
    if (e.gamma === null || calm.matches || !seenPit) return;
    const g = Math.max(-1, Math.min(1, e.gamma / 45)), x = 2400 * g;
    if (Math.abs(x - pull0.x) < 130) return;
    pull0 = { x, y: 2400 * Math.max(0.45, 1 - Math.abs(g) * 0.5) }; rouse();
  });

  // ---- The guide: ready answers, found by the words of the question.
  const guide = document.querySelector('.guide'), talk = guide.querySelector('.talk'), input = guide.querySelector('input');
  const answers = JSON.parse(document.getElementById('answers').textContent);
  document.querySelector('.ask').addEventListener('click', () => guide.showModal());
  guide.querySelector('.close').addEventListener('click', () => guide.close());
  guide.addEventListener('click', (e) => { if (e.target === guide || e.target.closest('.talk a')) guide.close(); });
  function reply(question, found) {
    const you = document.createElement('p'), me = document.createElement('p');
    you.className = 'you'; you.textContent = question;
    me.textContent = found ? found.say : 'I have no answer ready for that. Ask me on LinkedIn, or choose a question below.';
    if (found) { const a = document.createElement('a'); a.href = found.go; a.textContent = 'Show me'; me.append(document.createElement('br'), a); }
    talk.append(you, me);
    you.scrollIntoView({ block: 'nearest' });
    me.scrollIntoView({ block: 'nearest' });
  }
  for (const b of guide.querySelectorAll('[data-answer]')) b.addEventListener('click', () => { const a = answers[b.dataset.answer]; b.remove(); reply(a.ask, a); });
  guide.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    const words = text.toLowerCase().match(/[a-z0-9&+]{2,}/g) ?? [];
    const best = answers.map((a) => [words.filter((w) => a.words.split(' ').includes(w)).length, a]).sort((a, b) => b[0] - a[0])[0];
    reply(text, best[0] ? best[1] : null);
    input.value = '';
  });
})();


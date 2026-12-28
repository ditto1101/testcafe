import { byId, categories, featured, products, som } from '../data/menu.js';
import { clamp, finePointer, html, img, lerp, reduced, stepper } from './ui.js';
import './cart/index.js';
import { gsap, ScrollTrigger, lenis, setMood } from './scroll.js';
import { createCup } from './fx/cup.js';
import { createBeans } from './fx/beans.js';
import { createWave } from './fx/wave.js';
import { createDots } from './fx/dots.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const isTall = () => innerWidth / innerHeight < 0.85;

for (const el of $$('[data-split]')) {
  const text = el.textContent; if (el.tagName === 'H2') el.setAttribute('aria-label', text);
  el.innerHTML = [...text].map((c) => `<i aria-hidden="true"><b>${c}</b></i>`).join('');
}

/* ---------- Sahna: stakan, donalar, qahva to'lqini ---------- */
const stage = $('.stage'), pin = $('.stage__pin'), cupEl = $('.cup');
const S = { x: .52, y: .58, rot: 0, scale: 1, orbit: 0, intro: 0, out: 0, turn: 0, level: 0, scroll: 0, drop: 1 };
const ptr = { x: -999, y: -999, on: false, mx: 0, my: 0, tx: 0, ty: 0 };
const cup = createCup(cupEl), beans = createBeans($$('.beans'), isTall), wave = createWave($('.wave')), dots = createDots($('.dots'), isTall);
let W, H, cupH, dpr, stageOn = true;
const sl = { x: 0, y: 0, vx: 0, vy: 0, px: 0, py: 0 };

function resize() {
  W = pin.clientWidth; H = pin.clientHeight; dpr = Math.min(devicePixelRatio || 1, isTall() ? 2 : 1.75);
  cupH = isTall() ? Math.min(H * .545, W * 1.18) : Math.min(H * .8, W * .54);
  const cw = (cupH * 977) / 1500; cupEl.style.width = `${cw}px`; cupEl.style.height = `${cupH}px`;
  cup?.resize(cw, cupH, dpr); beans.resize(W, H, Math.min(dpr, 1.5)); wave.resize(W, H, dpr); dots.resize(W, H, dpr);
}
const home = () => (isTall() ? { x: .52, y: .59 } : { x: .53, y: .565 });

function frame(time, dms) {
  if (!stageOn || document.hidden) return;
  const t = time, dt = Math.min(dms / 1000, .05), k = dt * 60;
  ptr.mx = lerp(ptr.mx, ptr.tx, 1 - .93 ** k); ptr.my = lerp(ptr.my, ptr.ty, 1 - .93 ** k);
  const vel = clamp((lenis?.velocity ?? 0) / 60, -1, 1), h = cupH * S.scale;
  const x = S.x * W - ptr.mx * 16 * (1 - S.orbit * .4), y = S.y * H - ptr.my * 12 + Math.sin(t * 1.1) * 7 + (1 - S.drop) * -H * 1.1;
  cupEl.style.transform = `translate3d(${x - cupEl.offsetWidth / 2}px, ${y - cupH / 2}px, 0) rotate(${S.rot + ptr.mx * 2.4 + Math.sin(t * .8) * .9 + vel * 3}deg) scale(${S.scale})`;
  // chayqalish: stakan tezlanishiga teskari, ikkinchi tartibli prujina
  const ax = clamp((sl.px - x) / 900, -.05, .05), ay = clamp((sl.py - y) / 900 + vel * .03, -.05, .05); sl.px = x; sl.py = y;
  sl.vx = (sl.vx + (ax - sl.x) * .05 * k) * .93 ** k; sl.vy = (sl.vy + (ay - sl.y) * .05 * k) * .93 ** k; sl.x += sl.vx * k; sl.y += sl.vy * k;
  cup?.draw(t, [sl.x, sl.y], [.35 + ptr.mx * .9, -.6 + ptr.my * .5], 1 + S.level * .6);
  beans.draw(t, dt, S, { x, y, h }, ptr, ptr.mx, ptr.my);
  wave.draw(t, S.level, Math.abs(vel) * 1.6);
  if (S.level < .95) dots.draw(t, ptr.on ? ptr.x : W * (.7 + Math.sin(t * .3) * .2), ptr.on ? ptr.y : H * (.5 + Math.cos(t * .4) * .3), S.scroll * 160);
  document.body.classList.toggle('dark', S.level > .82 && gate.getBoundingClientRect().top > 60);
}
const gate = $('.gate');
resize(); Object.assign(S, home());
new ResizeObserver(() => { resize(); if (reduced) requestAnimationFrame(() => frame(1, 16)); }).observe(pin);
new IntersectionObserver(([e]) => { stageOn = e.isIntersecting; if (!stageOn) document.body.classList.remove('dark'); }).observe(stage);

if (finePointer) {
  addEventListener('pointermove', (e) => {
    const r = pin.getBoundingClientRect();
    ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.on = true; ptr.tx = (e.clientX / innerWidth) * 2 - 1; ptr.ty = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { ptr.on = false; ptr.tx = ptr.ty = 0; });
} else {
  pin.addEventListener('pointerdown', (e) => { const r = pin.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.on = true; setTimeout(() => { ptr.on = false; }, 380); }, { passive: true });
}

const letters = $$('.hero b'), hero = { s: $('.hero__s'), a: $('.hero__a'), b: $('.hero__b') }, note = $('.note'), badge = $('.badge');
const ribbons = $$('.ribbon path');

if (reduced) {
  document.documentElement.classList.add('is-reduced'); S.intro = 1; ribbons.forEach((p) => { p.style.strokeDashoffset = 0; });
  beans.ready.then(() => setTimeout(() => frame(1, 16), 60));
} else {
  gsap.ticker.add(frame);
  /* Kirish: harflar sakrab chiqadi, stakan tushadi, donalar undan otiladi */
  S.drop = 0; gsap.set(letters, { yPercent: 120, rotate: 14 }); gsap.set(ribbons, { strokeDashoffset: 1 }); gsap.set([note, badge], { autoAlpha: 0 });
  const intro = gsap.timeline({ paused: true })
    .to(letters, { yPercent: 0, rotate: 0, duration: 1.1, ease: 'elastic.out(.9,.62)', stagger: .035 }, 0)
    .to(S, { drop: 1, duration: 1.25, ease: 'back.out(1.25)' }, .15)
    .to(S, { intro: 1, duration: 1.7, ease: 'power2.out' }, .62)
    .to(ribbons[0], { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut' }, .5)
    .to(ribbons[1], { strokeDashoffset: 0, duration: .8, ease: 'power2.out' }, 1.55)
    .fromTo(badge, { autoAlpha: 0, scale: 0, rotate: -160 }, { autoAlpha: 1, scale: 1, rotate: 0, duration: 1.1, ease: 'back.out(1.7)' }, 1.15)
    .fromTo(note, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: .8, ease: 'power3.out' }, 1.25);
  Promise.race([Promise.all([document.fonts.ready, beans.ready, $('.cup img').decode()]), new Promise((r) => setTimeout(r, 2500))]).catch(() => {}).then(() => { document.documentElement.classList.add('is-ready'); scrollY > innerHeight * .5 ? intro.progress(1) : intro.play(); });

  /* Kursor yaqinidagi harflar shishadi */
  if (finePointer) {
    const tiles = $$('.hero i'); let boxes = null; const measure = () => { boxes = tiles.map((e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); };
    addEventListener('resize', () => { boxes = null; });
    pin.addEventListener('pointermove', (e) => {
      if (S.level > .1 || scrollY > 200) return; if (!boxes) measure();
      tiles.forEach((el, i) => { const q = Math.exp(-((e.clientX - boxes[i][0]) ** 2 + (e.clientY - boxes[i][1]) ** 2) / 34000); el.style.transform = q > .02 ? `translateY(${-q * 16}px) scale(${1 + q * .1}, ${1 + q * .16})` : ''; });
    }, { passive: true });
    badge.addEventListener('pointermove', (e) => { const r = badge.getBoundingClientRect(); badge.style.translate = `${(e.clientX - r.left - r.width / 2) * .22}px ${(e.clientY - r.top - r.height / 2) * .22}px`; });
    badge.addEventListener('pointerleave', () => { badge.style.translate = ''; });
  }

  /* Scroll hikoyasi */
  gsap.matchMedia().add({ tall: '(max-aspect-ratio: 85/100)', wide: '(min-aspect-ratio: 85/100)' }, ({ conditions: { tall } }) => {
    const h0 = home(); Object.assign(S, { ...h0, rot: 0, scale: 1, orbit: 0, level: 0, scroll: 0, turn: 0, out: 0 });
    const side = (r) => (tall ? { x: .5, y: .57, scale: .92 } : { x: r ? .29 : .715, y: .53, scale: .98 });
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: stage, start: 'top top', end: 'bottom bottom', scrub: true } });
    tl.to(S, { scroll: 1, duration: 2 }, 0)
      .to(hero.s, { xPercent: -80, yPercent: -260, duration: 1.3, ease: 'power1.in' }, 0)
      .to(hero.a, { x: () => innerWidth * 1.05, rotate: 8, duration: 1.7, ease: 'power2.in' }, 0)
      .to(hero.b, { x: () => -innerWidth * 1.05, rotate: -6, duration: 1.7, ease: 'power2.in' }, .05)
      .to(note, { y: -90, opacity: 0, duration: .6 }, 0)
      .to(badge, { yPercent: -60, rotate: 200, scale: 0, duration: .9, ease: 'power1.in' }, .1)
      .to(ribbons, { strokeDashoffset: -1, duration: 1.1, ease: 'power1.in' }, 0)
      .fromTo(S, { x: h0.x, y: h0.y, rot: 0, scale: 1 }, { ...side(0), rot: 13, duration: 1.7, ease: 'power2.inOut', immediateRender: false }, .5)
      .to(S, { level: 1, duration: 1.7, ease: 'sine.inOut' }, .45)
      .to(S, { orbit: 1, duration: 1.7 }, .7)
      .to(S, { turn: 4, duration: 7.4 }, 1.2);
    $$('.step').forEach((el, i, all) => {
      const at = 2 + i * 1.65, chars = $$('b', el), p = $('p', el), right = i % 2;
      if (i) tl.to(S, { ...side(right), rot: right ? 19 : 11, duration: .95, ease: 'power2.inOut' }, at - .5);
      tl.set(el, { autoAlpha: 1 }, at - .1)
        .fromTo(chars, { yPercent: 125, rotate: 16 }, { yPercent: 0, rotate: 0, duration: .5, stagger: .035, ease: 'back.out(1.5)' }, at)
        .fromTo(p, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: .35, ease: 'power2.out' }, at + .3);
      if (i < all.length - 1) tl.to(chars, { yPercent: -125, rotate: -10, duration: .34, stagger: .02, ease: 'power2.in' }, at + 1.2).to(p, { y: -40, opacity: 0, duration: .25 }, at + 1.2).set(el, { autoAlpha: 0 }, at + 1.75);
    });
    tl.to(S, { x: .5, y: tall ? .57 : .56, rot: 15, duration: .8, ease: 'power2.inOut' }, 8.6).to({}, { duration: .35 });
    return () => { gsap.set([hero.s, hero.a, hero.b, note, badge], { clearProps: 'transform,opacity' }); gsap.set(ribbons, { strokeDashoffset: 0 }); };
  });
}

/* ---------- Kategoriya eshiklari ---------- */
const DOORS = {
  ichimlik: ['limonad', [['limon', 12, 30, .9, 74], ['yalpiz', 80, 22, 1.4, 66], ['limon', 86, 66, .5, 52], ['yalpiz', 9, 66, .7, 54]]],
  taom: ['burger', [['pomidor', 13, 26, 1.2, 72], ['rukola', 82, 24, .8, 78], ['bodring', 88, 62, 1.5, 64], ['rayhon', 8, 62, .6, 66]]],
  shirinlik: ['brauni', [['shokolad', 11, 28, .8, 72], ['malina', 84, 20, 1.5, 58], ['qulupnay', 88, 62, .9, 68], ['chernika', 13, 65, 1.3, 46]]],
};
const row = $('.gate__row');
for (const c of categories) {
  const own = products.filter((p) => p.cat === c.id), [pid, bits] = DOORS[c.id];
  row.append(html(`<a class="door" data-cat="${c.id}" href="./menu.html#${c.id}">
    <span class="door__top"><span>${own.length} xil</span><span>${som(Math.min(...own.map((p) => p.price)))}dan</span></span>
    <span class="door__art"><span class="door__plate"></span>${bits.map(([n, x, y, d, s]) => `<img class="bit" src="${img('bits', n)}" alt="" loading="lazy" data-depth="${d}" style="left:${x}%;top:${y}%;width:${s}px">`).join('')}<img class="door__img" src="${img('products', pid)}" alt="" loading="lazy"></span>
    <span class="door__name">${c.name}</span><span class="door__lead">${c.lead}</span></a>`));
}

/* ---------- Shogirt tanlovi: gorizontal lenta ---------- */
const picks = $('.picks'), track = $('.picks__track'), PB = { 'karamel-latte': ['dolchin', 'anis'], burger: ['pomidor', 'bodring'], 'san-sebastyan': ['chernika', 'malina'], 'matcha-latte': ['yalpiz', 'yalpiz'], somsa: ['rayhon', 'rukola'], brauni: ['shokolad', 'qulupnay'] };
for (const id of featured) {
  const p = byId.get(id), [b1, b2] = PB[id];
  const el = html(`<article class="pick" data-product="${id}" data-cat="${p.cat}">
    <div class="pick__art"><span class="pick__plate"></span><img class="pick__img" data-fly src="${img('products', p.img)}" alt="${p.name}" loading="lazy"><img class="bit pick__b1" src="${img('bits', b1)}" alt="" loading="lazy"><img class="bit pick__b2" src="${img('bits', b2)}" alt="" loading="lazy"></div>
    <div class="pick__txt"><h3>${p.name}</h3><p>${p.desc}</p><div class="pick__buy"><strong>${som(p.price)}</strong></div></div></article>`);
  $('.pick__buy', el).append(stepper(id)); track.append(el);
}

/* ---------- Yakun ---------- */
$('.end__bits').innerHTML = [['qulupnay', 9, 20, 1.3, 88], ['limon', 86, 14, .8, 96], ['rayhon', 17, 58, .6, 80], ['anis', 78, 50, 1.6, 84], ['pomidor', 92, 66, 1, 70], ['shokolad', 5, 78, 1.8, 92]].map(([n, x, y, d, s]) => `<img class="bit" src="${img('bits', n)}" alt="" loading="lazy" data-depth="${d}" style="left:${x}%;top:${y}%;width:${s}px">`).join('');

if (!reduced) {
  for (const el of $$('[data-rise]')) {
    el.setAttribute('aria-label', el.textContent); el.innerHTML = el.textContent.split(' ').map((w) => `<i aria-hidden="true"><b>${w}</b></i>`).join(' ');
    gsap.from($$('b', el), { yPercent: 115, rotate: 7, stagger: .09, duration: 1, ease: 'back.out(1.4)', scrollTrigger: { trigger: el, start: 'top 86%' } });
  }
  $$('.door').forEach((d, i) => {
    gsap.from(d, { y: 130 + i * 70, rotate: (i - 1) * 4, scrollTrigger: { trigger: row, start: 'top 100%', end: 'top 35%', scrub: true } });
    gsap.fromTo($('.door__plate', d), { rotate: -50 }, { rotate: 90, ease: 'none', scrollTrigger: { trigger: d, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo($('.door__img', d), { yPercent: 12 }, { yPercent: -9, ease: 'none', scrollTrigger: { trigger: d, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  $$('.bit[data-depth]').forEach((b) => gsap.fromTo(b, { y: 90 * b.dataset.depth, rotate: -40 * b.dataset.depth }, { y: -90 * b.dataset.depth, rotate: 50 * b.dataset.depth, ease: 'none', scrollTrigger: { trigger: b.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
  gsap.fromTo('.end__word', { '--fill': 0 }, { '--fill': 1, ease: 'none', scrollTrigger: { trigger: '.end__word', start: 'top 96%', end: 'bottom 88%', scrub: true } });

  gsap.matchMedia().add('(min-width: 761px)', () => {
    const over = () => track.scrollWidth - innerWidth;
    const fit = () => { picks.style.height = `${over() + innerHeight}px`; }; fit(); ScrollTrigger.addEventListener('refreshInit', fit);
    const move = gsap.to(track, { x: () => -over(), ease: 'none', scrollTrigger: { trigger: picks, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true } });
    $$('.pick').forEach((el) => {
      const st = (from, to, target) => gsap.fromTo(target, from, { ...to, ease: 'none', scrollTrigger: { trigger: el, containerAnimation: move, start: 'left right', end: 'right left', scrub: true } });
      st({ rotate: -80 }, { rotate: 80 }, $('.pick__plate', el)); st({ rotate: 9, xPercent: 9 }, { rotate: -9, xPercent: -9 }, $('.pick__img', el));
      st({ x: 170, rotate: -90 }, { x: -170, rotate: 90 }, $('.pick__b1', el)); st({ x: 300, rotate: 60 }, { x: -300, rotate: -120 }, $('.pick__b2', el)); st({ x: 90 }, { x: -90 }, $('.pick__txt', el));
      ScrollTrigger.create({ trigger: el, containerAnimation: move, start: 'left 60%', end: 'right 40%', onToggle: (s) => s.isActive && setMood(el.dataset.cat) });
    });
    return () => { ScrollTrigger.removeEventListener('refreshInit', fit); picks.style.height = ''; };
  });
  // Lenta tugagach yoki undan yuqoriga qaytganda asosiy rang
  ScrollTrigger.create({ trigger: picks, start: 'top 60%', end: 'bottom 60%', onLeave: () => setMood('ichimlik'), onLeaveBack: () => setMood('ichimlik') });
}
// Telefonda lenta barmoq bilan suriladi, rang markazdagi mahsulotga ergashadi
const io = new IntersectionObserver((es) => { if (innerWidth <= 760) for (const e of es) if (e.isIntersecting) setMood(e.target.dataset.cat); }, { root: null, rootMargin: '-30% -42% -30% -42%' });
$$('.pick').forEach((p) => io.observe(p));

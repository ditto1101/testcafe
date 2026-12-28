import { categories, products, som } from '../data/menu.js';
import { clamp, finePointer, html, img, reduced, stepper } from './ui.js';
import './cart/index.js';
import { gsap, ScrollTrigger, lenis, setMood } from './scroll.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const main = $('main'), tabs = $('.tabs'), pill = $('.tabs__pill');

// Har kategoriya atrofida uchib yuradigan masalliqlar: [rasm, x%, y px, chuqurlik, o'lcham]
const AIR = {
  ichimlik: [['limon', 90, 40, 1.2, 104], ['yalpiz', 64.5, 330, .7, 70], ['chernika', 97, 640, 1.6, 58], ['yalpiz', -2.4, 560, 1.1, 74], ['limon', 32, 1010, .8, 76]],
  taom: [['pomidor', 90, 40, 1.2, 98], ['rayhon', 64.5, 340, .6, 72], ['rukola', 96, 650, 1.5, 84], ['bodring', -2.6, 580, 1, 78], ['pomidor', 32, 1010, .7, 66]],
  shirinlik: [['qulupnay', 92, 10, 1.2, 90], ['shokolad', 64.5, 340, .8, 74], ['malina', 97, 650, 1.6, 62], ['chernika', -1.8, 580, 1.1, 54], ['anis', 32, 1010, .7, 76]],
};
// Kartochka ustiga borilganda likopchadan otilib chiqadigan masalliqlar
const POP = {
  'karamel-latte': ['dolchin', 'anis'], kapuchino: ['dolchin', 'shokolad'], 'matcha-latte': ['yalpiz', 'yalpiz'], limonad: ['limon', 'yalpiz'], 'kok-choy': ['limon', 'yalpiz'], smuzi: ['qulupnay', 'chernika'],
  'klab-sendvich': ['pomidor', 'rukola'], 'avokado-tost': ['rayhon', 'pomidor'], burger: ['pomidor', 'bodring'], sezar: ['rukola', 'pomidor'], 'krem-shorva': ['rayhon', 'rayhon'], somsa: ['rayhon', 'pomidor'],
  'san-sebastyan': ['chernika', 'malina'], kruassan: ['shokolad', 'qulupnay'], brauni: ['shokolad', 'malina'], 'asalli-tort': ['anis', 'dolchin'], makaron: ['malina', 'chernika'], tiramisu: ['shokolad', 'anis'],
};

for (const c of categories) {
  tabs.append(html(`<a href="#${c.id}" data-tab="${c.id}">${c.name}</a>`));
  const s = html(`<section class="cat" id="${c.id}" aria-labelledby="h-${c.id}">
    <div class="cat__air" aria-hidden="true">${AIR[c.id].map(([n, x, y, d, w]) => `<img class="bit" src="${img('bits', n)}" alt="" data-depth="${d}" style="left:${x}%;top:${y}px;width:${w}px">`).join('')}</div>
    <header class="cat__h"><h2 id="h-${c.id}">${[...c.name].map((l) => `<i aria-hidden="true"><b>${l}</b></i>`).join('')}<span class="sr">${c.name}</span></h2><p>${c.lead}</p></header>
    <ul class="grid"></ul></section>`);
  for (const p of products.filter((q) => q.cat === c.id)) {
    const [a, b] = POP[p.id] ?? ['anis', 'dolchin'];
    const li = html(`<li class="card" data-product="${p.id}"><div class="card__art"><span class="card__plate"></span><img class="pop pop--a" src="${img('bits', a)}" alt="" loading="lazy"><img class="pop pop--b" src="${img('bits', b)}" alt="" loading="lazy"><img class="card__img" data-fly src="${img('products', p.img)}" alt="${p.name}" ${c.id === 'ichimlik' ? '' : 'loading="lazy"'}></div>
      <div class="card__txt"><h3>${p.name}</h3><p>${p.desc}</p></div><div class="card__buy"><strong>${som(p.price)}</strong></div></li>`);
    $('.card__buy', li).append(stepper(p.id)); $('.grid', s).append(li);
  }
  main.append(s);
}

/* Kategoriya tugmalari: suzuvchi belgi + rang almashishi */
let active = null;
function select(id) {
  if (id === active) return; active = id; setMood(id);
  for (const a of $$('[data-tab]')) a.dataset.tab === id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
  place();
}
const place = () => { const a = $(`[data-tab='${active}']`); if (a) { pill.style.width = `${a.offsetWidth}px`; pill.style.transform = `translateX(${a.offsetLeft}px)`; } };
new ResizeObserver(place).observe(tabs); document.fonts.ready.then(place);
const go = (id, instant) => { const y = Math.max(0, $(`#${id}`).getBoundingClientRect().top + scrollY - (id === categories[0].id ? 9999 : (tabs.getBoundingClientRect().bottom + 26))); lenis && !instant ? lenis.scrollTo(y, { duration: 1.3 }) : scrollTo(0, y); };
tabs.addEventListener('click', (e) => { const a = e.target.closest('[data-tab]'); if (!a) return; e.preventDefault(); e.stopPropagation(); history.replaceState(null, '', a.hash); go(a.dataset.tab); });
const spy = () => { const mid = innerHeight * .45; let cur = categories[0].id; for (const c of categories) if ($(`#${c.id}`).getBoundingClientRect().top < mid) cur = c.id; select(cur); };
addEventListener('scroll', spy, { passive: true });
if ('scrollRestoration' in history) history.scrollRestoration = location.hash ? 'manual' : 'auto';
// Brauzerning o'zi #kategoriya ga sakraganda ham sarlavha panel tagida qolmasin
const margin = () => { const m = `${tabs.getBoundingClientRect().bottom + 26}px`; $$('.cat').forEach((c) => { c.style.scrollMarginTop = m; }); };
margin(); addEventListener('resize', margin);
const wanted = location.hash.slice(1);
if (categories.some((c) => c.id === wanted)) { go(wanted, true); lenis?.resize(); }
spy();

if (!reduced) {
  for (const s of $$('.cat')) {
    gsap.from($$('.cat__h b', s), { yPercent: 118, rotate: 12, duration: 1, ease: 'elastic.out(.9,.65)', stagger: .04, scrollTrigger: { trigger: s, start: 'top 78%' } });
    gsap.to($('.cat__h h2', s), { xPercent: 5, ease: 'none', scrollTrigger: { trigger: s, start: 'top top', end: '+=900', scrub: true } });
  }
  $$('.bit').forEach((b) => gsap.fromTo(b, { y: 130 * b.dataset.depth, rotate: -40 * b.dataset.depth }, { y: -150 * b.dataset.depth, rotate: 60 * b.dataset.depth, ease: 'none', scrollTrigger: { trigger: b.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
  $$('.card').forEach((c, i) => {
    gsap.fromTo($('.card__plate', c), { rotate: -45 }, { rotate: 45, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from($('.card__art', c), { scale: .55, opacity: 0, duration: .9, delay: (i % 3) * .07, ease: 'back.out(1.6)', scrollTrigger: { trigger: c, start: 'top 94%' } });
  });
  addEventListener('load', () => ScrollTrigger.refresh());
}

/* 3D egilish: mahsulot likopcha ustida kursorga qarab buriladi */
if (finePointer && !reduced) for (const art of $$('.card__art')) {
  const pic = $('.card__img', art);
  art.addEventListener('pointermove', (e) => { const r = art.getBoundingClientRect(), x = clamp((e.clientX - r.left) / r.width) - .5, y = clamp((e.clientY - r.top) / r.height) - .5; pic.style.transform = `perspective(700px) translate3d(${x * 26}px, ${y * 20 - 12}px, 40px) rotateY(${x * 24}deg) rotateX(${-y * 18}deg)`; art.style.setProperty('--px', `${x * -34}px`); art.style.setProperty('--py', `${y * -30}px`); });
  art.addEventListener('pointerleave', () => { pic.style.transform = ''; art.style.setProperty('--px', '0px'); art.style.setProperty('--py', '0px'); });
}

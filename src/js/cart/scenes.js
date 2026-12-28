// Uchta savat sahnasi. Har biri: fon, mahsulotlarni joylash qoidasi, kirish va chiqish harakati.
import { html, img, reduced } from '../ui.js';
import { pack, rows } from './layout.js';

const files = import.meta.glob('../../img/savat/*.webp', { eager: true, query: '?url', import: 'default' });
const bg = (n) => files[`../../img/savat/${n}.webp`];
const tall = (W, H) => W / H < 0.85, between = (a, v, b) => Math.min(b, Math.max(a, v));
// Varaq va chekning chap cheti (o'lchamlari cart.css dagi clamp() bilan bir xil)
const sheetLeft = (W) => W * .96 - between(330, W * .27, 430), chekLeft = (W) => W - between(26, W * .026, 46) - between(300, W * .24, 380);
const EASE = 'cubic-bezier(.22,1,.32,1)';
const play = (el, frames, o) => (reduced ? Promise.resolve() : el.animate(frames, { easing: EASE, fill: 'backwards', ...o }).finished.catch(() => {}));
const pic = (w, t, cls) => `<picture><source media="(max-aspect-ratio: 85/100)" srcset="${bg(t)}"><img class="${cls}" src="${bg(w)}" alt="" draggable="false"></picture>`;

export const SCENES = {
  /* 1. Butun ekran — kafe stoli. Har mahsulot ustida nomi, narxi va soni. */
  stol: {
    name: 'Stol', title: 'Hisob', steppers: false, tag: 'full', steam: .62,
    empty: { h: 'Stol sizniki', p: 'Menyudan tanlang, shu yerga olib kelamiz.' },
    build: (el) => { el.bg.innerHTML = `${pic('stol-w', 'stol-t', 'bgi')}`; el.light.innerHTML = `<div class="leaves">${['rayhon', 'rukola', 'yalpiz', 'rayhon', 'rukola'].map((n, i) => `<img src="${img('bits', n)}" alt="" style="--i:${i}">`).join('')}</div>`; },
    layout: () => (items, { W, H }) => {
      const t = tall(W, H), small = { w: 118, h: 60, gap: 9 };
      if (!t && H < 520) return rows(items, { x0: 8, x1: W - 8, y0: 58, y1: H - 96, max: 15, tag: { w: 226, h: 88, gap: 30 }, chip: small });
      return rows(items, t ? { x0: 12, x1: W - 12, y0: 78, y1: H - 172, max: 12.5, tag: { w: 181, h: 74, gap: 22 }, chip: small } : { x0: W * .07, x1: W * .93, y0: 84, y1: H - 128, max: 19, tag: { w: 226, h: 88, gap: 30 }, chip: { w: 158, h: 58, gap: 16 } });
    },
    exit: (it) => [it.x * .02, -230, 10],
    open: (s, from) => { play(s.el, [{ clipPath: `circle(0px at ${from.x}px ${from.y}px)` }, { clipPath: `circle(150vmax at ${from.x}px ${from.y}px)` }], { duration: 1100, easing: 'cubic-bezier(.6,0,.2,1)' }); play(s.bg, [{ scale: 1.22 }, { scale: 1 }], { duration: 1700 }); return { delay: 380, stagger: .1 }; },
    close: (s, from) => play(s.el, [{ clipPath: `circle(150vmax at ${from.x}px ${from.y}px)` }, { clipPath: `circle(0px at ${from.x}px ${from.y}px)` }], { duration: 620, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' }),
    sent: () => new Promise((r) => setTimeout(r, reduced ? 0 : 700)),
  },

  /* 2. Marmar ustidagi yog'och patnis. Yangi buyurtmada mahsulotlar bilan birga olib ketiladi. */
  patnis: {
    name: 'Patnis', title: 'Buyurtma varagʻi', steppers: true, tag: 'count', steam: .85,
    empty: { h: 'Patnis hozircha boʻsh', p: 'Nima qoʻyamiz? Menyudan tanlang.' },
    build: (el) => { el.bg.innerHTML = `<img class="bgi" src="${bg('marmar')}" alt="" draggable="false">`; el.world.prepend(html(`<div class="tray"><img src="${bg('patnis')}" alt="" draggable="false"></div>`)); el.light.innerHTML = '<div class="shaft"></div><div class="shaft shaft--2"></div>'; },
    // Patnis tubining burchaklari, rasm ulushida: chap, tepa, o'ng, past
    geo: ({ W, H }) => { const t = tall(W, H), w = t ? Math.min(W * 1.06, (H - 300) * 1.2) : Math.min(sheetLeft(W) * .885, H * 1.02), h = w * .8213; return { w, h, x: t ? (W - w) / 2 : sheetLeft(W) * .535 - w / 2, y: t ? 100 + Math.max(0, (H - 300 - h) * .5) : H * .53 - h / 2, k: (w / 666) * 10 }; },
    layout(state) {
      return (items, size) => {
        const g = this.geo(size), P = (a, b) => [g.x + a * g.w, g.y + b * g.h], A = P(.054, .439), B = P(.667, .091), D = P(.288, .909), WW = 41, DD = 27.4;
        state.pack = pack(items, state.pack, { W: WW - 2, D: DD - 2, tight: .93, depth: 1.05, tall: .72, low: .4, hold: state.hold }); state.hold = {}; const { f, pos } = state.pack, out = new Map();
        const ux = (B[0] - A[0]) / WW, uy = (B[1] - A[1]) / WW, vx = (A[0] - D[0]) / DD, vy = (A[1] - D[1]) / DD; state.un = (x, y) => { const dx = x - D[0], dy = y - D[1], det = ux * vy - uy * vx; return { u: (dx * vy - dy * vx) / det - WW / 2, v: (ux * dy - uy * dx) / det - 1 }; };
        for (const i of items) { const p = pos.get(i.id), u = p.u + WW / 2, v = p.v + 1; out.set(i.id, { x: D[0] + ux * u + vx * v, y: D[1] + uy * u + vy * v + i.r * f * g.k * .34, s: g.k * f }); }
        return { pos: out };
      };
    },
    resize: (s, size) => { const g = SCENES.patnis.geo(size); Object.assign(s.world.querySelector('.tray').style, { left: `${g.x}px`, top: `${g.y}px`, width: `${g.w}px`, height: `${g.h}px` }); },
    exit: () => [-40, -200, -12],
    open: (s) => { play(s.el, [{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'linear' }); play(s.bg, [{ scale: 1.12 }, { scale: 1 }], { duration: 1500 }); play(s.world, [{ transform: 'translate(70vw, 16vh) rotate(9deg)' }, { transform: 'translate(-14px, -4px) rotate(-.7deg)', offset: .72, easing: 'ease-in-out' }, { transform: 'none' }], { duration: 1050, easing: 'cubic-bezier(.2,.75,.3,1)' }); return { ride: 640 }; },
    close: (s) => play(s.el, [{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: 'linear', fill: 'forwards' }),
    sent: (s) => new Promise((r) => setTimeout(r, reduced ? 0 : 500)).then(() => play(s.world, [{ transform: 'none' }, { transform: 'translate(0, -16px) scale(1.03)', offset: .28, easing: 'cubic-bezier(.6,0,.8,.4)' }, { transform: 'translate(-34vw, -120vh) scale(1.12) rotate(-7deg)' }], { duration: 1300, easing: 'ease-out', fill: 'forwards' })),
  },

  /* 3. Barista bari: peshtaxta, chek, yorug'lik. */
  bar: {
    name: 'Barista bari', title: 'Chek', steppers: false, tag: 'count', steam: .9,
    empty: { h: 'Nima tayyorlaylik?', p: 'Menyudan tanlang yoki shu yerning oʻzida boshlang.', quick: ['kapuchino', 'kruassan', 'limonad'] },
    build: (el) => { el.bg.innerHTML = `<div class="bar-back"><img src="${bg('bar-orqa')}" alt="" draggable="false"><i class="lamp"></i><i class="lamp lamp--2"></i></div><div class="bar-top">${pic('bar-usti-w', 'bar-usti-t', '')}</div><img class="bell" src="${bg('qongiroq')}" alt="" draggable="false">`; },
    edge: ({ W, H }) => (tall(W, H) ? .335 : .5) * H,
    layout(state) {
      return (items, size) => {
        const { W, H } = size, t = tall(W, H), back = this.edge(size) + H * (t ? .075 : .1), front = t ? H - 196 : H * .9, k = t ? W / 33 : Math.min(17, H / 54, W / 78), x0 = t ? W * .01 : W * .09, x1 = t ? W * .99 : chekLeft(W) - 14, cx = (x0 + x1) / 2, WW = (x1 - x0) / k, DD = (front - back) / (k * .46);
        state.pack = pack(items, state.pack, { W: WW, D: DD, tight: 1, depth: .82, tall: .68, low: .26, hold: state.hold }); state.hold = {}; const { f, pos } = state.pack, out = new Map(); state.un = (x, y) => ({ u: (x - cx) / k, v: ((front - y) / (front - back)) * DD });
        for (const i of items) { const p = pos.get(i.id), d = p.v / DD; out.set(i.id, { x: cx + p.u * k * (1 - d * .1), y: front - d * (front - back), s: k * f * (1 - d * .1) }); }
        return { pos: out };
      };
    },
    resize: (s, size) => s.el.style.setProperty('--edge', `${SCENES.bar.edge(size)}px`),
    plumes: ({ W, H }) => (tall(W, H) ? [] : [{ x: W * .285, y: H * .47, w: 90, h: 190, seed: 3.3, a: .34 }]),
    exit: (it, { W }) => [(W * .3 - it.x) * .35, -150, -6],
    open: (s) => { const g = getComputedStyle(document.documentElement).getPropertyValue('--gap') || '12px'; play(s.el, [{ clipPath: `inset(calc(100% - 104px) ${g} ${g} ${g} round 30px)` }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], { duration: 950, easing: 'cubic-bezier(.65,0,.15,1)' }); play(s.bg, [{ transform: 'translateY(16vh) scale(1.08)' }, { transform: 'none' }], { duration: 1250 }); return { ledge: true, stagger: .08 }; },
    close: (s) => { const g = '12px'; return play(s.el, [{ clipPath: 'inset(0px 0px 0px 0px round 0px)' }, { clipPath: `inset(calc(100% - 100px) ${g} ${g} ${g} round 30px)`, opacity: 1, offset: .85 }, { clipPath: `inset(calc(100% - 100px) ${g} ${g} ${g} round 30px)`, opacity: 0 }], { duration: 560, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' }); },
    sent: (s) => { s.bg.querySelector('.bell').animate(reduced ? [] : [{ rotate: '0deg' }, { rotate: '-7deg' }, { rotate: '6deg' }, { rotate: '-3deg' }, { rotate: '0deg' }], { duration: 520 }); return new Promise((r) => setTimeout(r, reduced ? 0 : 800)); },
  },
};

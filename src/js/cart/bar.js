// Savat sahnasi — barista bari: fon, mahsulotlarni joylash qoidasi, kirish va chiqish harakati.
// Orqa fon savatga qarab: faqat ichimlik bo'lsa qahva bari, boshqa narsa ham bo'lsa restoran zali.
import { hasFood } from '../../data/menu.js';
import { reduced } from '../ui.js';
import { pack } from './layout.js';

const files = import.meta.glob('../../img/savat/*.webp', { eager: true, query: '?url', import: 'default' });
const bg = (n) => files[`../../img/savat/${n}.webp`];
const TALL = '(max-aspect-ratio: 85/100)', tall = (W, H) => W / H < 0.85, between = (a, v, b) => Math.min(b, Math.max(a, v));
const chekLeft = (W) => W - between(26, W * .026, 46) - between(300, W * .24, 380); // chekning chap cheti: o'lchamlari cart.css dagi clamp() bilan bir xil
const play = (el, frames, o) => (reduced ? Promise.resolve() : el.animate(frames, { fill: 'backwards', ...o }).finished.catch(() => {}));
const pic = (w, t, cls = '') => `<picture><source media="${TALL}" srcset="${bg(t)}"><img class="${cls}" src="${bg(w)}" alt="" draggable="false"></picture>`;
const edge = ({ W, H }) => (tall(W, H) ? .335 : .5) * H;
let state, hall = false, mist = 1, warm = false;

/** Mahsulotlar terilgan holat: har ochilishda yangidan */
export function reset() { state = { pack: { f: 1, pos: new Map() }, hold: {}, un: null }; }

export function build({ bg: el }) {
  el.innerHTML = `<div class="bar-back"><img src="${bg('bar-orqa')}" alt="" draggable="false"><i class="lamp"></i><i class="lamp lamp--2"></i><div class="hall"><div class="hall__in">${pic('zal-w', 'zal-t')}<i class="glow"></i><i class="glow"></i><i class="glow"></i></div></div></div><div class="bar-top">${pic('bar-usti-w', 'bar-usti-t')}${pic('zal-w', 'zal-t', 'mirror')}</div><img class="bell" src="${bg('qongiroq')}" alt="" draggable="false">`;
}

/** Fonni savatga moslaydi. Restoran surati birinchi taom qo'shilganda yuklab qo'yiladi. */
export function setPlace(box, items) {
  const food = hasFood(items); if (food && !warm) { warm = true; new Image().src = bg(matchMedia(TALL).matches ? 'zal-t' : 'zal-w'); }
  if (box.classList.contains('is-done')) return; // buyurtma ketib, savat bo'shaganda «Rahmat» ortidagi manzara almashmaydi
  hall = food; box.dataset.place = hall ? 'zal' : 'bar'; if (!box.open) mist = hall ? 0 : 1;
}

export function layout(items, size) {
  const { W, H } = size, t = tall(W, H), back = edge(size) + H * (t ? .075 : .1), front = t ? H - 196 : H * .9, k = t ? W / 33 : Math.min(17, H / 54, W / 78), x0 = t ? W * .01 : W * .09, x1 = t ? W * .99 : chekLeft(W) - 14, cx = (x0 + x1) / 2, WW = (x1 - x0) / k, DD = (front - back) / (k * .46);
  state.pack = pack(items, state.pack, { W: WW, D: DD, tight: 1, depth: .82, tall: .68, low: .26, hold: state.hold }); state.hold = {}; const { f, pos } = state.pack, out = new Map(); state.un = (x, y) => ({ u: (x - cx) / k, v: ((front - y) / (front - back)) * DD });
  for (const i of items) { const p = pos.get(i.id), d = p.v / DD; out.set(i.id, { x: cx + p.u * k * (1 - d * .1), y: front - d * (front - back), s: k * f * (1 - d * .1) }); }
  return out;
}
/** Mijoz surib qo'ygan joy saqlanadi */
export function drop(id, x, y) { if (state.un) state.hold = { ...Object.fromEntries(state.pack.pos), [id]: state.un(x, y) }; }

export const resize = ({ el }, size) => el.style.setProperty('--edge', `${edge(size)}px`);
export const exit = (it, { W }) => [(W * .3 - it.x) * .35, -150, -6];
/** Qahva mashinasining bug'i: restoran zalida so'nadi */
export function plumes({ W, H }) { mist += ((hall ? 0 : 1) - mist) * .05; return tall(W, H) || mist < .02 ? [] : [{ x: W * .285, y: H * .47, w: 90, h: 190, seed: 3.3, a: .34 * mist }]; }

export function open(s) {
  const g = getComputedStyle(document.documentElement).getPropertyValue('--gap') || '12px';
  play(s.el, [{ clipPath: `inset(calc(100% - 104px) ${g} ${g} ${g} round 30px)` }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], { duration: 950, easing: 'cubic-bezier(.65,0,.15,1)' }); play(s.bg, [{ transform: 'translateY(16vh) scale(1.08)' }, { transform: 'none' }], { duration: 1250, easing: 'cubic-bezier(.22,1,.32,1)' });
}
export function close(s) {
  const small = 'inset(calc(100% - 100px) 12px 12px 12px round 30px)';
  return play(s.el, [{ clipPath: 'inset(0px 0px 0px 0px round 0px)' }, { clipPath: small, opacity: 1, offset: .85 }, { clipPath: small, opacity: 0 }], { duration: 560, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' });
}
/** Buyurtma ketdi: qo'ng'iroq chalinadi */
export function ring(s) { s.bg.querySelector('.bell').animate(reduced ? [] : [{ rotate: '0deg' }, { rotate: '-7deg' }, { rotate: '6deg' }, { rotate: '-3deg' }, { rotate: '0deg' }], { duration: 520 }); return new Promise((r) => setTimeout(r, reduced ? 0 : 800)); }

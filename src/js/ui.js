// Umumiy bo'laklar: rasmlar, miqdor tugmasi, belgi shakllari.
import { byId } from '../data/menu.js';
import { cart } from './store.js';

const files = import.meta.glob('../img/{products,top,bits,beans}/*.webp', { eager: true, query: '?url', import: 'default' });
export const img = (dir, name) => files[`../img/${dir}/${name}.webp`];
export const beanUrls = Object.entries(files).filter(([k]) => k.includes('/beans/')).map(([, v]) => v);

export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const html = (s) => { const t = document.createElement('template'); t.innerHTML = s.trim(); return t.content.firstElementChild; };

/** To'lqinli doira — saytning asosiy belgisi (nishon, likopcha, tugma) */
export function scallop(n = 14, r = 100, depth = 0.075) {
  const pts = Array.from({ length: n * 2 }, (_, i) => {
    const a = (i / (n * 2)) * Math.PI * 2, k = r * (i % 2 ? 1 - depth * 2 : 1);
    return [r + Math.cos(a) * k, r + Math.sin(a) * k];
  });
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const f = (p) => p.map((v) => v.toFixed(1)).join(' ');
  return `M${f(mid(pts.at(-1), pts[0]))}` + pts.map((p, i) => `Q${f(p)} ${f(mid(p, pts[(i + 1) % pts.length]))}`).join('') + 'Z';
}
document.documentElement.style.setProperty('--scallop', `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><path d='${scallop()}'/></svg>`)}")`);

const minus = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12"/></svg>';
const plus = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M10 4v12"/></svg>';

/** «+» tugmasi; mahsulot qo'shilgach «− 2 +» ga ochiladi. */
export function stepper(id) {
  const { name } = byId.get(id);
  const el = html(`<div class="qty" role="group" aria-label="${name}: soni">
    <button type="button" class="qty__b qty__minus" aria-label="${name}: bitta kamaytirish">${minus}</button>
    <span class="qty__n" aria-live="polite"><b></b></span>
    <button type="button" class="qty__b qty__plus" aria-label="${name}: savatga qoʻshish">${plus}</button></div>`);
  const [dec, , inc] = el.children, num = el.querySelector('b');
  let shown = -1;
  const draw = () => {
    const q = cart.qty(id);
    if (q === shown) return;
    el.classList.toggle('is-on', q > 0);
    dec.disabled = q === 0; dec.tabIndex = q ? 0 : -1;
    if (shown >= 0 && !reduced) num.animate([{ transform: `translateY(${q > shown ? 90 : -90}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,1.4,.4,1)' });
    if (q) num.textContent = q;
    shown = q;
  };
  inc.addEventListener('click', () => { cart.add(id, 1); el.dispatchEvent(new CustomEvent('qty:add', { bubbles: true, detail: { id } })); });
  dec.addEventListener('click', () => { cart.add(id, -1); if (!cart.qty(id)) inc.focus({ preventScroll: true }); });
  const off = cart.subscribe(draw);
  el.destroy = off;
  return el;
}

/** Mahsulot rasmi savat tugmasiga yoy bo'ylab uchadi */
export function flyToCart(source, target) {
  if (reduced || !source || !target) return;
  const a = source.getBoundingClientRect(), b = target.getBoundingClientRect();
  const s = Math.min(a.width, 200), ghost = source.cloneNode();
  ghost.removeAttribute('style'); ghost.className = 'fly'; ghost.alt = '';
  Object.assign(ghost.style, { width: `${s}px`, height: `${(s * a.height) / a.width}px`, left: `${a.left + (a.width - s) / 2}px`, top: `${a.top + (a.height - (s * a.height) / a.width) / 2}px` });
  document.body.append(ghost);
  const g = ghost.getBoundingClientRect(), dx = b.left + b.width / 2 - (g.left + g.width / 2), dy = b.top + b.height / 2 - (g.top + g.height / 2);
  const lift = Math.min(-60, dy * 0.15 - 90);
  const frames = Array.from({ length: 13 }, (_, i) => {
    const t = i / 12, y = 2 * (1 - t) * t * (dy * 0.5 + lift) + t * t * dy;
    return { transform: `translate(${dx * t}px, ${y}px) scale(${1 - 0.86 * t}) rotate(${(dx > 0 ? 1 : -1) * 220 * t}deg)`, opacity: t > 0.9 ? 0.4 : 1 };
  });
  ghost.animate(frames, { duration: 720, easing: 'cubic-bezier(.45,.05,.6,1)' }).finished.finally(() => {
    ghost.remove();
    target.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18,.86)' }, { transform: 'scale(.94,1.1)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' });
  });
}

// Savat: tanlangan sahnani ochadi. Variant savat ichida almashtiriladi va eslab qolinadi (?savat=1|2|3 ham ishlaydi).
import '../../styles/cart.css';
import { byId, som } from '../../data/menu.js';
import { cart } from '../store.js';
import { finePointer, flyToCart, html, img, reduced } from '../ui.js';
import { SCENES } from './scenes.js';
import { createStage } from './stage.js';
import { createPaper } from './paper.js';
import { createInspector } from './inspect.js';
import { createLedge } from './ledge.js';

const KEY = 'shogirt-savat-turi', NAMES = Object.keys(SCENES), asked = NAMES[Number(new URLSearchParams(location.search).get('savat')) - 1];
const saved = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
let kind = asked ?? (NAMES.includes(saved()) ? saved() : 'stol'), view = null, busy = false;
if (asked) try { localStorage.setItem(KEY, asked); } catch { /* maxfiy oyna */ }

const box = html(`<dialog class="scene" aria-label="Savat"><div class="scene__in"><div class="scene__bg"></div><div class="scene__world"></div><div class="scene__light" aria-hidden="true"></div>
  <div class="scene__empty"><h2></h2><p></p><div class="scene__quick"></div><button type="button" class="scene__menu" data-close>Menyuga qaytish</button></div><div class="scene__dim"></div><div class="scene__paper"></div>
  <header class="scene__h"><button class="scene__x" type="button" data-close aria-label="Menyuga qaytish"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 3.5L6 10l6.5 6.5"/></svg><span>Menyuga</span></button>
  <div class="vsw" role="radiogroup" aria-label="Savat koʻrinishi">${NAMES.map((n, i) => `<button type="button" role="radio" data-v="${n}"><i>${i + 1}</i><span>${SCENES[n].name}</span></button>`).join('')}</div></header><p class="sr" aria-live="polite"></p></div></dialog>`);
const dock = html('<button class="dock" type="button"><span></span><b></b></button>'); document.body.append(dock, box);
const $ = (s) => box.querySelector(s), parts = { el: box, bg: $('.scene__bg'), world: $('.scene__world'), light: $('.scene__light') };
const headBtn = document.querySelector('.cartbtn'), badge = headBtn.querySelector('[data-count]'), say = $('.sr'), inspector = createInspector($('.scene__in')), ledge = createLedge(() => openCart(), document.body.classList.contains('menu'));
const origin = () => { const r = (getComputedStyle(dock).visibility === 'visible' && getComputedStyle(dock).display !== 'none' ? dock : headBtn).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };

function mount() {
  view?.stage.destroy(); view?.paper.destroy(); inspector.close(false); const S = SCENES[kind], state = { pack: { f: 1, pos: new Map() }, hold: {}, un: null };
  box.dataset.kind = kind; box.classList.remove('is-checkout', 'is-done'); parts.world.replaceChildren(); parts.world.getAnimations().forEach((a) => a.cancel()); parts.light.replaceChildren(); parts.bg.replaceChildren(); S.build(parts);
  $('.scene__empty h2').textContent = S.empty.h; $('.scene__empty p').textContent = S.empty.p; $('.scene__quick').replaceChildren(...(S.empty.quick ?? []).map((id) => { const b = html(`<button type="button"><img src="${img('top', id)}" alt=""><span>${byId.get(id).name}</span></button>`); b.addEventListener('click', () => { const r = b.querySelector('img').getBoundingClientRect(); view.from = () => ({ x: r.left + r.width / 2, y: r.bottom, w: r.width }); cart.add(id, 1); view.from = null; $('.scene__x').focus({ preventScroll: true }); }); return b; }));
  box.querySelectorAll('[data-v]').forEach((b) => { const on = b.dataset.v === kind; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; });
  const stage = createStage(parts.world, { tag: S.tag, steam: S.steam, layout: S.layout(state), exit: S.exit, plumes: S.plumes, onPick: (id, el) => inspector.open(id, el), onDrag: () => inspector.close(false), onDrop: (id, x, y) => { if (state.un) state.hold = { ...Object.fromEntries(state.pack.pos), [id]: state.un(x, y) }; } });
  const paper = createPaper({ steppers: S.steppers, title: S.title, onPick: (id) => inspector.open(id, stage.its.get(id)?.el), onStep: (s) => { box.classList.toggle('is-checkout', s !== 'rest'); box.classList.toggle('is-done', s === 'done'); parts.world.inert = s !== 'rest'; if (s !== 'rest') inspector.close(false); }, onSent: () => S.sent(parts), onFinish: () => close() });
  $('.scene__paper').replaceChildren(paper.el); view = { S, stage, paper, state };
}

function resize() { if (!view || !box.open) return; const size = { W: parts.world.clientWidth, H: parts.world.clientHeight }; view.S.resize?.(parts, size); view.stage.resize(); }
new ResizeObserver(resize).observe(parts.world);

/** Sahnani ko'rsatish: fon kiradi, keyin mahsulotlar o'z joyiga qo'yiladi */
function enter() {
  resize(); const o = view.S.open(parts, origin()), rects = o.ledge ? Object.fromEntries(Object.keys(cart.items).map((id) => [id, ledge.rect(id)])) : {}; view.stage.start();
  if (o.ride) { view.stage.sync({ quiet: true }); setTimeout(() => { for (const it of view?.stage.its.values() ?? []) { it.vr += 60 + it.seed * 9; it.vq += .8; } view?.stage.wake(); }, reduced ? 0 : o.ride); } else setTimeout(() => view?.stage.sync({ stagger: o.stagger, from: o.ledge ? (id) => rects[id] : null }), reduced ? 0 : o.delay ?? 60);
}

export function openCart() {
  if (box.open || busy) return; mount(); draw(); box.showModal(); document.dispatchEvent(new CustomEvent('cart:open')); enter(); $('.scene__x').focus({ preventScroll: true });
}
async function close() {
  if (!box.open || busy) return; busy = true; inspector.close(false); await view.S.close(parts, origin()); view.stage.stop(); box.close(); box.getAnimations().forEach((a) => a.cancel()); view.stage.destroy(); view.paper.destroy(); view = null; busy = false; document.dispatchEvent(new CustomEvent('cart:close')); headBtn.focus({ preventScroll: true });
}
function setKind(k) {
  if (k === kind && view) return; kind = k; try { localStorage.setItem(KEY, k); } catch { /* maxfiy oyna */ } chrome(); if (box.open) { mount(); draw(); enter(); }
}
function chrome() { document.body.dataset.savat = kind; ledge.show(kind === 'bar'); }

function draw(id) {
  const n = cart.count; badge.hidden = !n; badge.textContent = n; headBtn.setAttribute('aria-label', n ? `Savat, ${n} ta mahsulot` : 'Savat boʻsh'); headBtn.style.setProperty('--fill', n ? .25 + Math.min(n, 9) / 12 : 0);
  dock.classList.toggle('is-on', n > 0 && kind !== 'bar'); document.body.classList.toggle('has-cart', n > 0); dock.firstChild.textContent = `Savat, ${n} ta`; dock.lastChild.textContent = som(cart.total); box.classList.toggle('is-empty', !n);
  if (!view || !box.open) return; const focus = document.activeElement; view.stage.sync({ from: view.from });
  // Ilgichdagi chek yangi qator bosilganda silkinadi
  if (id && kind === 'bar' && !reduced && innerWidth > 760 && view.paper.step_ === 'rest') view.paper.el.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(1.5deg)' }, { transform: 'rotate(-1deg)' }, { transform: 'rotate(.5deg)' }, { transform: 'rotate(0)' }], { duration: 900, easing: 'ease-in-out' }); if (!n && !box.classList.contains('is-done')) inspector.close(false);
  if (id) say.textContent = cart.qty(id) ? `${byId.get(id).name}: ${cart.qty(id)} ta. Jami ${som(cart.total)}` : `${byId.get(id).name} olib tashlandi. Jami ${som(cart.total)}`;
  if (focus && focus !== document.body && (!focus.isConnected || focus.closest('[inert]')) && !box.classList.contains('is-checkout')) $('.scene__x').focus({ preventScroll: true });
}
cart.subscribe(draw); chrome();

headBtn.addEventListener('click', openCart); dock.addEventListener('click', openCart);
box.addEventListener('cancel', (e) => { e.preventDefault(); if (inspector.isOpen) inspector.close(); else if (view?.paper.step_ === 'form') view.paper.step('rest'); else close(); });
box.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) close(); const v = e.target.closest('[data-v]'); if (v) setKind(v.dataset.v); if (e.target.classList.contains('scene__dim') && view?.paper.step_ === 'form') view.paper.step('rest'); });
$('.vsw').addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); setKind(NAMES[(NAMES.indexOf(kind) + d + NAMES.length) % NAMES.length]); $('.vsw [aria-checked=true]').focus(); });
if (finePointer && !reduced) box.addEventListener('pointermove', (e) => { box.style.setProperty('--mx', (e.clientX / innerWidth - .5).toFixed(3)); box.style.setProperty('--my', (e.clientY / innerHeight - .5).toFixed(3)); }, { passive: true });

// Sahifadagi «+»: 1–2-variantda savat tugmasiga, 3-variantda peshtaxtaga uchadi
document.addEventListener('qty:add', (e) => {
  if (box.contains(e.target)) return; const src = e.target.closest('[data-product]')?.querySelector('[data-fly]');
  if (kind === 'bar') ledge.land(src, e.detail.id); else flyToCart(src, getComputedStyle(dock).display === 'none' ? headBtn : dock);
});

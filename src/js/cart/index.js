// Savat: sahifa pastidagi peshtaxta bosilsa (yoki tepadagi tugma) butun ekranli barista bari ochiladi.
import '../../styles/cart.css';
import { byId, som } from '../../data/menu.js';
import { cart } from '../store.js';
import { finePointer, html, img, reduced } from '../ui.js';
import * as bar from './bar.js';
import { createStage } from './stage.js';
import { createPaper } from './paper.js';
import { createInspector } from './inspect.js';
import { createLedge } from './ledge.js';

const QUICK = ['kapuchino', 'kruassan', 'limonad']; // bo'sh savatdagi tez tanlov
const onMenu = document.body.classList.contains('menu'); // savat bosh sahifadan ham ochiladi: yopilganda qayerga qaytishini tugma to'g'ri aytsin
let view = null, busy = false;

const box = html(`<dialog class="scene" aria-label="Savat"><div class="scene__in"><div class="scene__bg"></div><div class="scene__world"></div>
  <div class="scene__empty"><h2>Nima tayyorlaylik?</h2><p>Menyudan tanlang yoki shu yerning oʻzida boshlang.</p><div class="scene__quick"></div>${onMenu ? '<button type="button" class="scene__menu" data-close>Menyuga qaytish</button>' : '<a class="scene__menu" href="./menu.html">Menyuga oʻtish</a>'}</div><div class="scene__dim"></div><div class="scene__paper"></div>
  <header class="scene__h"><button class="scene__x" type="button" data-close aria-label="${onMenu ? 'Menyuga qaytish' : 'Ortga, bosh sahifaga'}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 3.5L6 10l6.5 6.5"/></svg><span>${onMenu ? 'Menyuga' : 'Ortga'}</span></button></header><p class="sr" aria-live="polite"></p></div></dialog>`);
document.body.append(box);
const $ = (s) => box.querySelector(s), parts = { el: box, bg: $('.scene__bg'), world: $('.scene__world') };
const headBtn = document.querySelector('.cartbtn'), badge = headBtn.querySelector('[data-count]'), say = $('.sr'), inspector = createInspector($('.scene__in')), ledge = createLedge(() => openCart(), onMenu);
/** Fon rasmlari savat birinchi ochilganda yuklanadi */
const build = () => { bar.build(parts); $('.scene__quick').append(...QUICK.map((id) => {
  const b = html(`<button type="button"><img src="${img('top', id)}" alt=""><span>${byId.get(id).name}</span></button>`);
  b.addEventListener('click', () => { const r = b.querySelector('img').getBoundingClientRect(); view.from = () => ({ x: r.left + r.width / 2, y: r.bottom, w: r.width }); cart.add(id, 1); view.from = null; $('.scene__x').focus({ preventScroll: true }); }); return b;
})); };

function mount() {
  if (!parts.bg.firstChild) build(); view?.stage.destroy(); view?.paper.destroy(); inspector.close(false); bar.reset(); box.classList.remove('is-checkout', 'is-done');
  const stage = createStage(parts.world, { steam: .9, layout: bar.layout, exit: bar.exit, plumes: bar.plumes, onPick: (id, el) => inspector.open(id, el), onDrag: () => inspector.close(false), onDrop: bar.drop });
  const paper = createPaper({ finish: onMenu ? 'Menyuga qaytish' : 'Bosh sahifaga qaytish', onPick: (id) => inspector.open(id, stage.its.get(id)?.el), onStep: (s) => { box.classList.toggle('is-checkout', s !== 'rest'); box.classList.toggle('is-done', s === 'done'); parts.world.inert = s !== 'rest'; if (s !== 'rest') inspector.close(false); }, onSent: () => bar.ring(parts), onFinish: () => close() });
  $('.scene__paper').replaceChildren(paper.el); view = { stage, paper };
}

function resize() { if (!view || !box.open) return; bar.resize(parts, { W: parts.world.clientWidth, H: parts.world.clientHeight }); view.stage.resize(); }
new ResizeObserver(resize).observe(parts.world);

/** Bar pastdagi peshtaxtadan ochiladi, mahsulotlar o'sha yerdan o'z joyiga o'tadi */
export function openCart() {
  if (box.open || busy) return; mount(); draw(); box.showModal(); document.dispatchEvent(new CustomEvent('cart:open'));
  resize(); bar.open(parts); const from = Object.fromEntries(Object.keys(cart.items).map((id) => [id, ledge.rect(id)])); view.stage.start(); setTimeout(() => view?.stage.sync({ stagger: .08, from: (id) => from[id] }), reduced ? 0 : 60);
  $('.scene__x').focus({ preventScroll: true });
}
async function close() {
  if (!box.open || busy) return; busy = true; inspector.close(false); await bar.close(parts); view.stage.stop(); box.close(); box.getAnimations().forEach((a) => a.cancel()); view.stage.destroy(); view.paper.destroy(); view = null; busy = false; document.dispatchEvent(new CustomEvent('cart:close')); headBtn.focus({ preventScroll: true });
}

function draw(id) {
  const n = cart.count; badge.hidden = !n; badge.textContent = n; headBtn.setAttribute('aria-label', n ? `Savat, ${n} ta mahsulot` : 'Savat boʻsh'); headBtn.style.setProperty('--fill', n ? .25 + Math.min(n, 9) / 12 : 0);
  document.body.classList.toggle('has-cart', n > 0); box.classList.toggle('is-empty', !n); bar.setPlace(box, cart.items);
  if (!view || !box.open) return; const focus = document.activeElement; view.stage.sync({ from: view.from });
  // Ilgichdagi chek yangi qator bosilganda silkinadi
  if (id && !reduced && innerWidth > 760 && view.paper.step_ === 'rest') view.paper.el.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(1.5deg)' }, { transform: 'rotate(-1deg)' }, { transform: 'rotate(.5deg)' }, { transform: 'rotate(0)' }], { duration: 900, easing: 'ease-in-out' }); if (!n && !box.classList.contains('is-done')) inspector.close(false);
  if (id) say.textContent = cart.qty(id) ? `${byId.get(id).name}: ${cart.qty(id)} ta. Jami ${som(cart.total)}` : `${byId.get(id).name} olib tashlandi. Jami ${som(cart.total)}`;
  if (focus && focus !== document.body && (!focus.isConnected || focus.closest('[inert]')) && !box.classList.contains('is-checkout')) $('.scene__x').focus({ preventScroll: true });
}
cart.subscribe(draw); ledge.show();

headBtn.addEventListener('click', openCart);
box.addEventListener('cancel', (e) => { e.preventDefault(); if (inspector.isOpen) inspector.close(); else if (view?.paper.step_ === 'form') view.paper.step('rest'); else close(); });
box.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) close(); if (e.target.classList.contains('scene__dim') && view?.paper.step_ === 'form') view.paper.step('rest'); });
if (finePointer && !reduced) box.addEventListener('pointermove', (e) => { box.style.setProperty('--mx', (e.clientX / innerWidth - .5).toFixed(3)); }, { passive: true });

// Sahifadagi «+»: mahsulot peshtaxtaga uchadi
document.addEventListener('qty:add', (e) => { if (!box.contains(e.target)) ledge.land(e.target.closest('[data-product]')?.querySelector('[data-fly]'), e.detail.id); });

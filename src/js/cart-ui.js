// Savat oynasi: ro'yxat → ism va telefon → tasdiq. Ikkala sahifada bir xil.
import { byId, som } from '../data/menu.js';
import { cleanName, normalizePhone } from '../data/order.js';
import { cart } from './store.js';
import { ERRORS, sendOrder } from './order.js';
import { beanUrls, flyToCart, html, img, reduced, stepper } from './ui.js';

const X = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"/></svg>', BACK = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 3.5L6 10l6.5 6.5"/></svg>';
const box = html(`<dialog class="cart" data-step="list" aria-labelledby="cart-t"><div class="cart__in">
  <section class="pane pane--list">
    <div class="pane__h"><h2 id="cart-t">Savat</h2><button class="round round--x" type="button" data-close aria-label="Savatni yopish">${X}</button></div>
    <div class="empty"><div class="plate"><img src="${img('products', 'kruassan')}" alt=""></div><h3>Savat hozircha boʻsh</h3><p>Menyudan biror narsa tanlang, shu yerda paydo boʻladi.</p><a href="./menu.html" data-close>Menyuga oʻtish</a></div>
    <ul class="lines"></ul>
    <div class="sum"><span>Jami</span><output data-total></output></div>
    <button class="go" type="button" data-next>Buyurtma berish</button>
  </section>
  <section class="pane pane--form" aria-labelledby="form-t">
    <div class="pane__h"><button class="round" type="button" data-back aria-label="Savatga qaytish">${BACK}</button><h2 id="form-t" style="margin-right:auto">Buyurtma</h2><button class="round round--x" type="button" data-close aria-label="Yopish">${X}</button></div>
    <form class="form" novalidate>
      <div class="field"><label for="f-name">Ismingiz</label><div class="field__box"><input id="f-name" name="name" autocomplete="given-name" maxlength="60" placeholder="Masalan, Aziza" aria-describedby="e-name"></div><p class="field__e" id="e-name"></p></div>
      <div class="field"><label for="f-phone">Telefon raqamingiz</label><div class="field__box"><span class="field__pre">+998</span><input id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="90 123 45 67" aria-describedby="e-phone"></div><p class="field__e" id="e-phone"></p></div>
      <ul class="recap" aria-label="Buyurtma tarkibi"></ul>
      <div class="form__foot"><p class="form__err" role="alert"></p><div class="sum"><span>Jami</span><output data-total></output></div><button class="go" type="submit">Yuborish</button></div>
    </form>
  </section>
  <section class="pane pane--done" aria-live="polite"><div class="rain" aria-hidden="true"></div><div class="stamp"><svg viewBox="0 0 90 70" aria-hidden="true"><path d="M10 38l24 22L80 10" pathLength="100"/></svg></div><h2 tabindex="-1"></h2><p></p><button class="go" type="button" data-close>Yopish</button></section>
</div></dialog>`);
const dock = html('<button class="dock" type="button"><span></span><b></b></button>');
document.body.append(dock, box);

const $ = (s) => box.querySelector(s), list = $('.lines'), form = $('.form'), rows = new Map();
const headBtn = document.querySelector('.cartbtn'), badge = headBtn.querySelector('[data-count]');
const step = (s) => { box.dataset.step = s; };

function draw() {
  const n = cart.count, items = cart.items;
  box.classList.toggle('is-empty', !n);
  badge.hidden = !n; badge.textContent = n;
  headBtn.setAttribute('aria-label', n ? `Savat, ${n} ta mahsulot` : 'Savat boʻsh');
  headBtn.style.setProperty('--fill', n ? 0.25 + Math.min(n, 9) / 12 : 0);
  dock.classList.toggle('is-on', n > 0); dock.firstChild.textContent = `Savat, ${n} ta`; dock.lastChild.textContent = som(cart.total);
  box.querySelectorAll('[data-total]').forEach((o) => { o.textContent = som(cart.total); });
  for (const [id, row] of rows) if (!items[id]) { row.querySelector('.qty').destroy(); rows.delete(id); reduced ? row.remove() : row.animate([{ height: `${row.offsetHeight}px`, opacity: 1 }, { height: 0, opacity: 0, padding: 0, transform: 'translateX(60px)' }], { duration: 300, easing: 'ease-in' }).finished.then(() => row.remove()); }
  for (const id in items) {
    const p = byId.get(id);
    if (!rows.has(id)) { const row = html(`<li class="line"><div class="line__i"><img src="${img('products', p.img)}" alt=""></div><h3>${p.name}</h3><small>${som(p.price)}</small><b></b></li>`); row.append(stepper(id)); rows.set(id, row); list.append(row); }
    rows.get(id).querySelector('b').textContent = som(p.price * items[id]);
  }
  $('.recap').innerHTML = Object.entries(items).map(([id, q]) => `<li><span>${byId.get(id).name} × ${q}</span><span>${som(byId.get(id).price * q)}</span></li>`).join('');
  if (!n && box.dataset.step === 'form') step('list');
}

export function openCart() {
  if (box.open) return;
  step('list'); box.showModal(); document.dispatchEvent(new CustomEvent('cart:open'));
  requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add('is-open')));
}
function close() {
  if (!box.open || !box.classList.contains('is-open')) return;
  box.classList.remove('is-open'); document.dispatchEvent(new CustomEvent('cart:close'));
  setTimeout(() => box.close(), reduced ? 0 : 450);
}
headBtn.addEventListener('click', openCart); dock.addEventListener('click', openCart);
box.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
box.addEventListener('click', (e) => {
  if (e.target === box || e.target.closest('[data-close]')) close();
  if (e.target.closest('[data-next]')) { step('form'); setTimeout(() => form.elements.name.focus({ preventScroll: true }), 350); }
  if (e.target.closest('[data-back]')) step('list');
});

// Telefon: 90 123 45 67 ko'rinishida; +998 bilan qo'yilsa ham tushunadi
const phone = form.elements.phone;
phone.addEventListener('input', () => {
  const before = phone.value.slice(0, phone.selectionStart).replace(/\D/g, '').length;
  let d = phone.value.replace(/\D/g, ''), cut = 0; if (d.length > 9 && d.startsWith('998')) { d = d.slice(3); cut = 3; } d = d.slice(0, 9);
  phone.value = [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7)].filter(Boolean).join(' ');
  let pos = 0, seen = 0; while (seen < before - cut && pos < phone.value.length) if (/\d/.test(phone.value[pos++])) seen++;
  phone.setSelectionRange(pos, pos);
});
const mark = (k, msg) => { const f = form.elements[k].closest('.field'); f.classList.remove('is-bad'); if (msg) { void f.offsetWidth; f.classList.add('is-bad'); } f.querySelector('.field__e').textContent = msg ?? ''; form.elements[k].setAttribute('aria-invalid', String(!!msg)); };
for (const k of ['name', 'phone']) form.elements[k].addEventListener('input', () => mark(k));

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = form.querySelector('.go'); if (btn.disabled) return;
  const name = cleanName(form.elements.name.value), tel = normalizePhone(phone.value), err = form.querySelector('.form__err');
  mark('name', name ? null : ERRORS.name); mark('phone', tel ? null : ERRORS.phone); err.textContent = '';
  if (!name || !tel) return form.elements[name ? 'phone' : 'name'].focus();
  btn.disabled = true; btn.setAttribute('aria-busy', 'true'); btn.textContent = 'Yuborilmoqda…';
  const r = await sendOrder({ name, phone: tel });
  btn.disabled = false; btn.removeAttribute('aria-busy'); btn.textContent = 'Yuborish';
  if (r.error) return r.error === 'name' || r.error === 'phone' ? mark(r.error, ERRORS[r.error]) : void (err.textContent = ERRORS[r.error]);
  $('.pane--done h2').textContent = `Rahmat, ${name}!`;
  $('.pane--done p').textContent = `№${r.no} buyurtmangiz kafega yetib bordi. Jami ${som(r.total)}. Kerak boʻlsa, ${tel} raqamiga qoʻngʻiroq qilamiz.`;
  step('done'); cart.clear(); $('.pane--done h2').focus({ preventScroll: true });
  if (!reduced) for (let i = 0; i < 26; i++) { const b = new Image(); b.src = beanUrls[i % beanUrls.length]; b.style.left = `${(i * 61.8) % 100}%`; $('.rain').append(b); b.animate([{ transform: `rotate(${i * 40}deg)` }, { transform: `translateY(110vh) rotate(${i * 40 + 420}deg)` }], { duration: 1500 + (i % 7) * 260, delay: 250 + (i % 9) * 110, easing: 'cubic-bezier(.4,0,.9,.7)' }).finished.finally(() => b.remove()); }
});

// Sahifadagi «+» bosilganda rasm savatga uchadi
document.addEventListener('qty:add', (e) => {
  if (box.contains(e.target)) return;
  const src = e.target.closest('[data-product]')?.querySelector('[data-fly]');
  flyToCart(src, getComputedStyle(dock).display === 'none' ? headBtn : dock);
});
cart.subscribe(draw);

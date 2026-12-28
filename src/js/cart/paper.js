// Qog'oz: hisob, chek va buyurtma formasi. Uchala savatda bir xil mantiq, ko'rinishi CSS'da.
import { byId, som } from '../../data/menu.js';
import { cleanName, normalizePhone } from '../../data/order.js';
import { cart } from '../store.js';
import { ERRORS, sendOrder } from '../order.js';
import { html, reduced, stepper } from '../ui.js';

/** Raqam almashganda eskisi tepaga, yangisi pastdan */
export function roll(el, text) {
  if (el.dataset.v === text) return; const old = el.dataset.v; el.dataset.v = text;
  if (old === undefined || reduced) { el.textContent = text; return; }
  el.innerHTML = `<span class="roll"><span>${text}</span><span aria-hidden="true">${old}</span></span>`; const [a, b] = el.firstChild.children, o = { duration: 420, easing: 'cubic-bezier(.2,1,.3,1)' };
  a.animate([{ transform: 'translateY(105%)' }, { transform: 'none' }], o); b.animate([{ transform: 'none' }, { transform: 'translateY(-105%)' }], { ...o, fill: 'forwards' }).finished.then(() => b.remove()).catch(() => {});
}

/** opts: { steppers, title, onStep(step), onSent() → Promise, onPick(id) } */
export function createPaper(opts) {
  const el = html(`<section class="paper" data-step="rest" aria-label="${opts.title}"><div class="paper__in">
    <header class="paper__h"><button class="paper__back" type="button" data-back aria-label="Orqaga"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 3.5L6 10l6.5 6.5"/></svg></button><span class="paper__logo">shogirt</span><span class="paper__date"></span></header>
    <button class="paper__more" type="button" aria-expanded="false"><span></span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 12.5L10 7l6 5.5"/></svg></button>
    <div class="paper__fold"><ul class="paper__lines"></ul></div>
    <div class="paper__sum"><span>Jami</span><output></output></div>
    <button class="go paper__cta" type="button">Buyurtma berish</button>
    <div class="paper__fold paper__fold--form"><form class="form" novalidate>
      <div class="field"><label for="f-name">Ismingiz</label><div class="field__box"><input id="f-name" name="name" autocomplete="given-name" maxlength="60" placeholder="Masalan, Aziza" aria-describedby="e-name"></div><p class="field__e" id="e-name"></p></div>
      <div class="field"><label for="f-phone">Telefon raqamingiz</label><div class="field__box"><span class="field__pre">+998</span><input id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="90 123 45 67" aria-describedby="e-phone"></div><p class="field__e" id="e-phone"></p></div>
      <p class="form__err" role="alert"></p><button class="go" type="submit">Yuborish</button></form></div>
    <div class="paper__fold paper__fold--done"><div class="done" aria-live="polite"><div class="stamp"><span></span><b>Qabul qilindi</b></div><h2 tabindex="-1"></h2><p></p><button class="go" type="button" data-finish>Menyuga qaytish</button></div></div>
  </div></section>`);
  const $ = (s) => el.querySelector(s), lines = $('.paper__lines'), form = $('.form'), out = $('.paper__sum output'), rows = new Map(), folds = { lines: $('.paper__fold'), form: $('.paper__fold--form'), done: $('.paper__fold--done') };
  let sending = false, frozen = false;
  $('.paper__date').textContent = new Date().toLocaleDateString('ru-RU');

  /** Qog'oz bir joydan ikkinchi joyga sirg'alib o'tadi: joylashuvni o'lchab, farqni animatsiya qilamiz */
  function morph(change, ms = 780) {
    const box = () => ({ l: el.offsetLeft, t: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight }), a = box(); change(); const b = box(); if (reduced || !a.w) return;
    el.animate([{ translate: `${a.l - b.l}px ${a.t - b.t}px`, width: `${a.w}px`, height: `${a.h}px` }, { translate: '0 0', width: `${b.w}px`, height: `${b.h}px` }], { duration: ms, easing: 'cubic-bezier(.22,1,.32,1)' });
  }
  const apply = (s) => { el.dataset.step = s; folds.form.inert = s !== 'form'; folds.done.inert = s !== 'done'; if (s !== 'rest') setOpen(false); opts.onStep?.(s); };
  function step(s) { if (el.dataset.step === s) return; morph(() => apply(s)); if (s === 'form') setTimeout(() => form.elements.name.focus({ preventScroll: true }), reduced ? 0 : 420); }
  function setOpen(v) { el.classList.toggle('is-open', v); $('.paper__more').setAttribute('aria-expanded', String(v)); }

  function draw() {
    if (frozen) return; const items = cart.items, n = cart.count; el.classList.toggle('is-empty', !n); $('.paper__more span').textContent = `${n} ta mahsulot`;
    roll(out, som(cart.total)); $('.paper__cta').disabled = !n;
    for (const [id, r] of rows) if (!items[id]) { rows.delete(id); r.querySelector('.qty')?.destroy(); r.classList.remove('is-in'); r.inert = true; setTimeout(() => r.remove(), reduced ? 0 : 420); }
    for (const id in items) {
      const p = byId.get(id); let r = rows.get(id);
      if (!r) {
        r = html(`<li class="pl"><div><button class="pl__n" type="button"><b>${p.name}</b><small></small></button><span class="pl__q"></span><span class="pl__s"></span></div></li>`); if (opts.steppers) r.querySelector('.pl__q').append(stepper(id));
        r.querySelector('.pl__n').addEventListener('click', () => opts.onPick(id)); rows.set(id, r); lines.append(r); void r.offsetHeight; requestAnimationFrame(() => r.classList.add('is-in')); lines.parentElement.scrollTo?.({ top: 1e4, behavior: 'smooth' });
      }
      const note = cart.note(id).join(', '); r.querySelector('small').textContent = note || (opts.steppers ? som(p.price) : ''); if (!opts.steppers) roll(r.querySelector('.pl__q'), `${items[id]}×`); roll(r.querySelector('.pl__s'), som(p.price * items[id]));
    }
    if (!n && el.dataset.step === 'form') step('rest');
  }

  $('.paper__cta').addEventListener('click', () => step('form')); $('[data-back]').addEventListener('click', () => step('rest')); $('[data-finish]').addEventListener('click', () => opts.onFinish());
  $('.paper__more').addEventListener('click', () => morph(() => setOpen(!el.classList.contains('is-open')), 520));

  // Telefon: 90 123 45 67 ko'rinishida; +998 bilan qo'yilsa ham tushunadi
  const phone = form.elements.phone;
  phone.addEventListener('input', () => {
    const before = phone.value.slice(0, phone.selectionStart).replace(/\D/g, '').length; let d = phone.value.replace(/\D/g, ''), cut = 0; if (d.length > 9 && d.startsWith('998')) { d = d.slice(3); cut = 3; } d = d.slice(0, 9);
    phone.value = [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7)].filter(Boolean).join(' '); let pos = 0, seen = 0; while (seen < before - cut && pos < phone.value.length) if (/\d/.test(phone.value[pos++])) seen++; phone.setSelectionRange(pos, pos);
  });
  const mark = (k, msg) => { const f = form.elements[k].closest('.field'); f.classList.remove('is-bad'); if (msg) { void f.offsetWidth; f.classList.add('is-bad'); } f.querySelector('.field__e').textContent = msg ?? ''; form.elements[k].setAttribute('aria-invalid', String(!!msg)); };
  for (const k of ['name', 'phone']) form.elements[k].addEventListener('input', () => mark(k));
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); if (sending) return; const btn = form.querySelector('.go'), name = cleanName(form.elements.name.value), tel = normalizePhone(phone.value), err = $('.form__err');
    mark('name', name ? null : ERRORS.name); mark('phone', tel ? null : ERRORS.phone); err.textContent = ''; if (!name || !tel) return form.elements[name ? 'phone' : 'name'].focus();
    sending = true; btn.setAttribute('aria-busy', 'true'); btn.textContent = 'Yuborilmoqda…'; const r = await sendOrder({ name, phone: tel }); sending = false; btn.removeAttribute('aria-busy'); btn.textContent = 'Yuborish';
    if (r.error) return r.error === 'name' || r.error === 'phone' ? mark(r.error, ERRORS[r.error]) : void (err.textContent = ERRORS[r.error]);
    $('.done h2').textContent = `Rahmat, ${name}!`; $('.done p').textContent = `№${r.no} buyurtmangiz kafega yetib bordi. Jami ${som(r.total).replaceAll(' ', '\u00a0')}. Kerak boʻlsa, +998\u00a0${phone.value.replaceAll(' ', '\u00a0')} raqamiga qoʻngʻiroq qilamiz.`;
    frozen = true; step('done'); $('.done h2').focus({ preventScroll: true }); await opts.onSent?.(); cart.clear();
  });
  apply('rest'); const off = cart.subscribe(draw);
  return { el, step, get step_() { return el.dataset.step; }, reset() { frozen = false; for (const r of rows.values()) r.remove(); rows.clear(); apply('rest'); draw(); }, destroy() { off(); for (const r of rows.values()) r.querySelector('.qty')?.destroy(); el.remove(); } };
}

// Mahsulot ustiga bosilganda: soni, istaklar, olib tashlash.
import { byId, options, som } from '../../data/menu.js';
import { cart } from '../store.js';
import { clamp, html, stepper } from '../ui.js';

export function createInspector(root) {
  let el = null, current = null, back = null, off = null;
  function close(focus = true) { if (!el) return; const e = el; el = null; off?.(); e.querySelector('.qty').destroy(); e.classList.remove('is-on'); e.inert = true; setTimeout(() => e.remove(), 260); root.querySelectorAll('.it.is-picked').forEach((i) => i.classList.remove('is-picked')); if (focus && back?.isConnected) back.focus({ preventScroll: true }); current = null; }
  function open(id, anchor) {
    if (current === id) return close(); close(false); current = id; back = anchor?.querySelector('.it__b') ?? document.activeElement; anchor?.classList.add('is-picked'); const p = byId.get(id);
    el = html(`<div class="insp" role="dialog" aria-label="${p.name}"><button class="insp__x" type="button" aria-label="Yopish"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"/></svg></button><h3>${p.name}</h3><p>${p.desc}</p>
      ${p.opts.map((k) => `<fieldset><legend>${options[k].name}</legend><div>${options[k].values.map((v, i) => `<label><input type="radio" name="w-${k}" value="${v}" ${(cart.wish(id)[k] ?? options[k].values[0]) === v ? 'checked' : ''}><span>${v}</span></label>`).join('')}</div></fieldset>`).join('')}
      <div class="insp__b"><strong></strong></div><button class="insp__rm" type="button">Olib tashlash</button></div>`);
    el.querySelector('.insp__b').append(stepper(id)); el.addEventListener('change', (e) => cart.setWish(id, e.target.name.slice(2), e.target.value)); el.querySelector('.insp__x').addEventListener('click', () => close()); el.querySelector('.insp__rm').addEventListener('click', () => cart.set(id, 0));
    root.append(el); const W = root.clientWidth, H = root.clientHeight, w = el.offsetWidth, h = el.offsetHeight;
    if (W > 760 && anchor) {
      const r = (anchor.querySelector('.it__b') ?? anchor).getBoundingClientRect(), o = root.getBoundingClientRect(), paper = root.querySelector('.paper'), edge = paper && !paper.classList.contains('is-empty') && paper.offsetLeft > W / 2 ? paper.offsetLeft : W, right = r.right - o.left + 18 + w < edge - 16, x = right ? r.right - o.left + 18 : r.left - o.left - w - 18;
      el.style.left = `${clamp(x, 16, W - w - 16)}px`; el.style.top = `${clamp(r.top - o.top + r.height / 2 - h / 2, 76, H - h - 16)}px`; el.style.transformOrigin = right ? '0 50%' : '100% 50%';
    }
    off = cart.subscribe(() => { if (!el) return; if (!cart.qty(id)) return close(false); el.querySelector('strong').textContent = som(p.price * cart.qty(id)); }); const now = el; requestAnimationFrame(() => now.classList.add('is-on')); el.querySelector('input:checked, .qty__plus').focus({ preventScroll: true });
  }
  root.addEventListener('pointerdown', (e) => { if (el && !el.contains(e.target) && !e.target.closest('.it')) close(false); });
  return { open, close, get isOpen() { return !!el; } };
}

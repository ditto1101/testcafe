// Peshtaxta cheti: 3-variantda sahifa pastida turadi. Mahsulot menyudan uchib kelib shu yerga qo'nadi,
// bosilganda butun bar ochiladi.
import { byId, som } from '../../data/menu.js';
import { cart } from '../store.js';
import { html, img, reduced } from '../ui.js';
import { roll } from './paper.js';

export function createLedge(onOpen, persistent) {
  const el = html(`<button class="ledge" type="button" aria-haspopup="dialog"><span class="ledge__wood"></span><span class="ledge__row"></span><span class="ledge__hint">Tanlaganingiz shu peshtaxtaga qoʻyiladi</span><span class="ledge__end"><b></b><span class="ledge__go">Barga oʻtish</span></span></button>`), row = el.querySelector('.ledge__row'), minis = new Map();
  document.body.append(el); el.addEventListener('click', onOpen); let live = false;
  const K = () => (innerWidth < 761 ? 3.5 : 4.4), first = (f) => { const m = new Map([...minis].map(([id, e]) => [id, e.getBoundingClientRect().left])); f(); if (!reduced) for (const [id, e] of minis) if (m.has(id)) { const d = m.get(id) - e.getBoundingClientRect().left; if (Math.abs(d) > 1) e.animate([{ translate: `${d}px 0` }, { translate: '0 0' }], { duration: 520, easing: 'cubic-bezier(.2,1.3,.4,1)' }); } };
  const hop = (e) => e.querySelector('img').animate(reduced ? [] : [{ transform: 'none' }, { transform: 'translateY(-12px)', offset: .35 }, { transform: 'scale(1.09,.9)', offset: .75 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
  // Joy yetmasa, mahsulotlar bir-birining orqasiga siljiydi
  function fitRow() {
    const all = [...minis.values()], room = row.clientWidth - parseFloat(getComputedStyle(row).paddingLeft) - 22, fits = Math.max(1, Math.floor(room / 30));
    all.forEach((e, i) => { e.hidden = i < all.length - fits; }); const list = all.slice(-fits), need = list.reduce((a, e) => a + parseFloat(e.querySelector('img').style.width) + 14, 0) - 14, m = list.length > 1 && need > room ? (room - need) / (list.length - 1) : 0;
    list.forEach((e, i) => { e.style.marginRight = i < list.length - 1 ? `${14 + m}px` : 0; });
  }
  addEventListener('resize', fitRow);
  function draw() {
    const items = cart.items, n = cart.count; el.classList.toggle('is-empty', !n); el.classList.toggle('is-on', live && (n > 0 || persistent)); el.setAttribute('aria-label', n ? `Barni ochish: ${n} ta mahsulot, ${som(cart.total)}` : 'Bar: hozircha boʻsh'); roll(el.querySelector('.ledge__end b'), som(cart.total));
    first(() => { for (const [id, e] of minis) if (!items[id]) { e.remove(); minis.delete(id); } for (const id in items) if (!minis.has(id)) { const p = byId.get(id), e = html(`<span class="mini"><img alt="" src="${img('top', id)}" style="width:${p.cm * K()}px"><i></i></span>`); minis.set(id, e); row.append(e); } });
    for (const [id, e] of minis) e.querySelector('i').textContent = items[id] > 1 ? items[id] : ''; fitRow();
  }
  cart.subscribe(draw);
  return {
    el, show(v) { live = v; draw(); },
    rect(id) { const r = minis.get(id)?.querySelector('img').getBoundingClientRect(); return r?.width && live ? { x: r.left + r.width / 2, y: r.bottom, w: r.width } : null; },
    /** source — menyudagi rasm */
    land(source, id) {
      const e = minis.get(id); if (!e) return;
      if (e.hidden) { minis.delete(id); minis.set(id, e); row.append(e); fitRow(); } // joy yetmay yashiringan bo'lsa, oldinga chiqadi
      if (reduced || !source) return; const a = source.getBoundingClientRect(), pic = e.querySelector('img'), b = pic.getBoundingClientRect(); if (cart.qty(id) === 1) pic.style.opacity = 0;
      const g = source.cloneNode(); g.removeAttribute('style'); g.className = 'fly'; g.alt = ''; Object.assign(g.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` }); document.body.append(g);
      const k = b.width / a.width || .2, dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.bottom - a.bottom, up = Math.max(70, 150 - dy * .1);
      const fr = Array.from({ length: 15 }, (_, i) => { const t = i / 14, s = 1 + (k - 1) * (t * (2 - t)), y = dy * t * t - up * 4 * t * (1 - t) * .5; return { transform: `translate(${dx * t}px,${y + (a.height * (1 - s)) / 2}px) rotate(${Math.sin(t * Math.PI) * (dx > 0 ? 14 : -14)}deg) scale(${s})` }; });
      g.animate(fr, { duration: 700, easing: 'cubic-bezier(.4,.1,.7,1)' }).finished.finally(() => { g.remove(); pic.style.opacity = ''; for (const [i, m] of minis) if (i === id) hop(m); else setTimeout(() => m.querySelector('img').animate([{ transform: 'none' }, { transform: 'translateY(-4px)' }, { transform: 'none' }], { duration: 240 }), 60); });
    },
    
  };
}

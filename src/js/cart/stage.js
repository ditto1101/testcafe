// Sahna: mahsulotlar DOM elementlari, harakat — yengil fizika (prujina, tushish, sakrash, bir-birini turtish).
import { byId, som } from '../../data/menu.js';
import { cart } from '../store.js';
import { clamp, html, img, reduced, stepper } from '../ui.js';
import { createSteam } from './steam.js';
import { hash } from './layout.js';
import RATIO from '../../img/top/nisbat.json';

// Bug' chiqadigan joy: rasm ichida [x, y, kenglik] ulushda
const VENT = { kapuchino: [.44, .16, .62], 'kok-choy': [.77, .5, .34], 'krem-shorva': [.5, .3, .6], somsa: [.38, .2, .4] };
// Bitta mahsulotdan bir nechta bo'lsa, stolda uchtagacha ko'rinadi: [yon, orqa, o'lcham]
const UNITS = [[0, 0, 1], [.5, -.13, .95], [-.46, -.17, .94]];

/**
 * cfg: { layout(sizes, {W, H}) → {pos, compact}, tag: 'full'|'count', steam, exit(it, size) → [dx, dy, burchak], plumes?, onPick(id, el), onDrag, onDrop(id, x, y) }
 */
export function createStage(root, cfg) {
  const layer = html('<div class="its"></div>'), canvas = html('<canvas class="steam" aria-hidden="true"></canvas>'); root.append(layer, canvas);
  const steam = createSteam(canvas), its = new Map(); let raf = 0, last = 0, on = false, drag = null, W = 0, H = 0, compact = false;

  const src = (id) => img('top', id), ratio = (id) => RATIO[id];
  const size = (id) => { const p = byId.get(id), m = Math.min(cart.qty(id) || 1, 3), w = p.cm; return { id, w: w * [1, 1.5, 1.92][m - 1], h: w / ratio(id) * (m > 1 ? 1.06 : 1), r: (w / 2) * [1, 1.42, 1.86][m - 1], d: (w / 2) * [1, 1.12, 1.16][m - 1], one: w }; };

  function make(id) {
    const p = byId.get(id), el = html(`<div class="it" data-id="${id}"><div class="it__sh"></div><div class="it__body"><button type="button" class="it__b"></button></div></div>`), b = el.querySelector('.it__b');
    if (cfg.tag === 'full') {
      const tag = html(`<div class="tag"><div class="tag__t" aria-hidden="true"><b>${p.name}</b><i></i><span>${som(p.price).replace(/ (?=soʻm)/, '<em> ')}</em></span></div></div>`); tag.append(stepper(id)); el.append(tag);
      tag.addEventListener('click', (e) => { if (!e.target.closest('.qty')) cfg.onPick(id, el); });
    } else el.append(html(`<div class="bead" aria-hidden="true"><b></b><span>${p.name}</span></div>`));
    const it = { id, el, b, sh: el.querySelector('.it__sh'), body: el.querySelector('.it__body'), units: [], x: 0, y: 0, s: 1, tx: 0, ty: 0, ts: 1, vx: 0, vy: 0, vs: 0, h: 0, vh: 0, rot: 0, vr: 0, sq: 0, vq: 0, px: 0, py: 0, lift: 0, heat: 0, seed: hash(id) * 9 };
    hook(it); its.set(id, it); layer.append(el); return it;
  }

  function setUnits(it, animate) {
    const n = Math.min(cart.qty(it.id), 3), p = byId.get(it.id);
    while (it.units.length < n) {
      const k = it.units.length, u = html(`<img class="u" alt="" draggable="false" src="${src(it.id)}">`), sh = html(`<span class="sh"><i></i><img alt="" src="${src(it.id)}"></span>`), [dx, dy, sc] = UNITS[k];
      for (const e of [u, sh]) { e.style.setProperty('--dx', dx); e.style.setProperty('--dy', dy); e.style.setProperty('--sc', sc); }
      it.b.prepend(u); it.sh.prepend(sh); it.units.push([u, sh]);
      if (animate && k && !reduced) {
        u.animate([{ translate: '0 -190px', rotate: `${k % 2 ? 9 : -9}deg`, opacity: 0 }, { opacity: 1, offset: .25 }, { translate: '0 0', rotate: '0deg', offset: .62, easing: 'cubic-bezier(.3,0,.6,1)' }, { translate: '0 -9px', offset: .78, easing: 'cubic-bezier(.4,0,1,1)' }, { translate: '0 0' }], { duration: 620, easing: 'cubic-bezier(.5,0,.9,.6)' });
        sh.animate([{ opacity: 0, scale: .5 }, { opacity: 1, scale: 1 }], { duration: 420, easing: 'ease-in' }); setTimeout(() => bump(it, 90), 390);
      } else if (animate && !k) it.vq += 1;
    }
    while (it.units.length > Math.max(n, 1)) {
      const [u, sh] = it.units.pop(); if (reduced || !animate) { u.remove(); sh.remove(); continue; }
      sh.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: 'forwards' }).finished.then(() => sh.remove());
      u.animate([{ translate: '0 0', opacity: 1 }, { translate: '0 -120px', opacity: 0, rotate: '-8deg' }], { duration: 340, easing: 'cubic-bezier(.4,0,.8,.4)', fill: 'forwards' }).finished.then(() => u.remove());
    }
    const q = cart.qty(it.id), note = cart.note(it.id).join(', ');
    it.b.setAttribute('aria-label', `${p.name}, ${q} ta, ${som(p.price * q)}${note ? `, ${note}` : ''}. Oʻzgartirish`);
    const c = it.el.querySelector('.bead b'); if (c) c.textContent = q > 1 ? `${q}×` : ''; it.el.classList.toggle('is-many', q > 1);
    const ti = it.el.querySelector('.tag__t i'); if (ti) ti.textContent = compactLabel(q);
  }
  const compactLabel = (q) => `${q}×`;

  /** from(id) → {x, y, w} sahna koordinatasida: menyudan uchib kelish. Aks holda yuqoridan tushadi. */
  function sync({ from, stagger = 0, quiet } = {}) {
    const ids = Object.keys(cart.items); let k = 0, fresh = [];
    for (const [id, it] of its) if (!ids.includes(id)) leave(it);
    for (const id of ids) { const isNew = !its.has(id), it = its.get(id) ?? make(id); setUnits(it, !isNew && !quiet); if (isNew) fresh.push(it); }
    arrange();
    for (const it of fresh) {
      it.x = it.tx; it.y = it.ty; it.s = it.ts; const a = from?.(it.id);
      if (reduced || quiet) { render(it); continue; }
      if (a) { it.x = a.x; it.y = a.y; it.s = Math.max(.5, a.w / size(it.id).one); it.h = 0; it.vh = 620; it.fly = true; }
      else { it.h = 240 + hash(it.id) * 90; it.vh = 0; it.rot = (hash(it.id) - .5) * 22; it.wait = k * stagger; it.el.style.opacity = it.wait ? 0 : 1; }
      it.el.classList.add('is-air'); k++; render(it);
    }
    wake();
  }

  function arrange() {
    if (!W || !its.size) return;
    const sizes = [...its.values()].filter((i) => !i.gone).map((i) => size(i.id)); const r = cfg.layout(sizes, { W, H }); compact = !!r.compact; layer.classList.toggle('is-compact', compact);
    for (const it of its.values()) {
      const p = r.pos.get(it.id); if (!p) continue; const one = byId.get(it.id).cm * p.s;
      it.tx = p.x; it.ty = p.y; it.ts = p.s; it.w = one; it.hh = one / ratio(it.id); it.el.style.setProperty('--w', `${one}px`); it.el.style.setProperty('--h', `${it.hh}px`);
      const over = Math.min(it.units.length, 3); it.el.style.setProperty('--k', Math.min(1, Math.max(.56, one / 110)).toFixed(2)); it.el.style.setProperty('--top', `${it.hh * (over > 1 ? 1.1 : 1)}px`);
      if (reduced) { it.x = p.x; it.y = p.y; it.s = p.s; render(it); }
    }
    wake();
  }

  function leave(it) {
    if (it.gone) return; it.gone = true; its.delete(it.id); it.el.querySelector('.qty')?.destroy(); it.el.inert = true; it.el.classList.add('is-gone');
    if (reduced) return it.el.remove();
    const base = `translate3d(${it.x}px,${it.y}px,0)`, [dx, dy, rot] = cfg.exit(it, { W, H });
    it.el.animate([{ transform: base }, { transform: `translate3d(${it.x + dx}px,${it.y + dy}px,0)` }], { duration: 560, easing: 'cubic-bezier(.5,0,.8,.5)', fill: 'forwards' });
    it.body.animate([{ rotate: '0deg', opacity: 1 }, { opacity: 1, offset: .55 }, { rotate: `${rot}deg`, opacity: 0 }], { duration: 560, easing: 'ease-in', fill: 'forwards' });
    it.sh.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' });
    setTimeout(() => it.el.remove(), 580);
  }

  /** Qo'nganda qo'shnilar yengil sakraydi */
  function bump(src0, power) {
    for (const o of its.values()) if (o !== src0 && !o.h) { const d = Math.hypot(o.x - src0.x, (o.y - src0.y) * 1.6), f = Math.max(0, 1 - d / 420); if (f > .05) { o.vh += power * f; o.vr += (o.x > src0.x ? 1 : -1) * f * power * .22; } }
    cfg.onBump?.(src0, power); wake();
  }

  function render(it) {
    it.el.style.transform = `translate3d(${it.x + it.px}px,${it.y + it.py}px,0)`; it.el.style.zIndex = Math.round(it.y + it.py) + (it.fly || drag?.it === it ? 4000 : 0);
    const k = it.s / it.ts, up = it.h + it.lift; it.body.style.transform = `translateY(${-up}px) rotate(${it.rot}deg) scale(${k * (1 + it.sq * .5)},${k * (1 - it.sq)})`;
    it.sh.style.transform = `translate(${up * .16}px,${up * .03}px) scale(${k * (1 + up / 900)})`; it.sh.style.opacity = clamp(1 - up / 260, .1);
  }

  function step(it, dt) {
    if (it.wait > 0) { it.wait -= dt; if (it.wait <= 0) it.el.style.opacity = 1; return true; }
    const held = drag?.it === it, K = held ? 420 : it.fly ? 46 : 105, C = held ? 34 : it.fly ? 12.5 : 16.5;
    const ax = (it.tx - it.x) * K - it.vx * C, ay = (it.ty - it.y) * K - it.vy * C; it.vx += ax * dt; it.vy += ay * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.vs += ((it.ts - it.s) * 90 - it.vs * 17) * dt; it.s += it.vs * dt;
    it.vr += (-it.rot * 150 - it.vr * 10 - ax * .012) * dt; it.rot = clamp(it.rot + it.vr * dt, -16, 16);
    if (it.h > 0 || it.vh > 0) { it.vh -= (it.fly ? 1500 : 2300) * dt; it.h += it.vh * dt; if (it.h <= 0) { const hit = -it.vh; it.h = 0; it.vh = hit > 170 ? hit * .24 : 0; it.fly = false; it.el.classList.remove('is-air'); if (hit > 170) { it.vq += Math.min(hit / 260, 3); bump(it, Math.min(hit * .16, 130)); } } }
    it.vq += (-it.sq * 520 - it.vq * 19) * dt; it.sq = clamp(it.sq + it.vq * dt, -.12, .16); it.lift += ((held ? 16 : 0) - it.lift) * Math.min(1, dt * 14);
    // sudralayotgan mahsulot boshqalarni chetga suradi
    let ox = 0, oy = 0; if (drag && !held) { const d = drag.it, dx = it.x - d.x, dy = (it.y - d.y) * 1.7, q = Math.hypot(dx, dy) || 1, need = (it.w + d.w) * .52; if (q < need) { ox = (dx / q) * (need - q); oy = ((dy / q) * (need - q)) / 1.7; } }
    it.px += (ox - it.px) * Math.min(1, dt * 12); it.py += (oy - it.py) * Math.min(1, dt * 12);
    render(it);
    return held || it.h > 0 || it.vh > 0 || Math.abs(it.vx) + Math.abs(it.vy) > .6 || Math.abs(it.tx - it.x) + Math.abs(it.ty - it.y) > .3 || Math.abs(it.rot) + Math.abs(it.vr) > .06 || Math.abs(it.sq) > .001 || Math.abs(it.ts - it.s) > .01 || Math.abs(it.px) + Math.abs(it.py) > .2 || it.lift > .2;
  }

  function loop(now) {
    raf = 0; if (!on) return; const dt = Math.min((now - last) / 1000, .034); last = now; let busy = false;
    for (const it of its.values()) for (let i = 0; i < 2; i++) busy = step(it, dt / 2) || busy;
    const plumes = [];
    if (!reduced) for (const it of its.values()) { const v = VENT[it.id]; if (!v) continue; it.heat += ((it.h < 4 && !(it.wait > 0) ? 1 : 0) - it.heat) * Math.min(1, dt * 1.6); const w = it.w * v[2] * 1.5, vy = v[1]; plumes.push({ x: it.x + it.px + (v[0] - .5) * it.w, y: it.y + it.py - it.h - it.lift - it.hh * (1 - vy), w, h: Math.min(w * 1.9, 210), seed: it.seed, a: it.heat * (cfg.steam ?? .8) }); }
    if (!reduced && cfg.plumes) plumes.push(...cfg.plumes({ W, H }));
    steam.draw(plumes, now / 1000); cfg.onFrame?.(now / 1000, dt);
    if (busy || plumes.length || cfg.onFrame) raf = requestAnimationFrame(loop);
  }
  function wake() { if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }

  function hook(it) {
    let start = null;
    it.b.addEventListener('pointerdown', (e) => { if (e.button) return; start = [e.clientX, e.clientY, it.tx, it.ty]; it.b.setPointerCapture(e.pointerId); });
    it.b.addEventListener('pointermove', (e) => {
      if (!start) return; const dx = e.clientX - start[0], dy = e.clientY - start[1]; if (!drag && Math.hypot(dx, dy) < 7) return;
      if (!drag) { drag = { it }; it.el.classList.add('is-held'); cfg.onDrag?.(); } it.tx = clamp(start[2] + dx, 30, W - 30); it.ty = clamp(start[3] + dy, H * .2, H - 40); wake();
    });
    const end = () => { if (!start) return; start = null; if (drag?.it !== it) return; it.el.classList.remove('is-held'); drag = null; it.dragged = true; setTimeout(() => { it.dragged = false; }, 60); bump(it, 50); cfg.onDrop?.(it.id, it.tx, it.ty); arrange(); };
    it.b.addEventListener('pointerup', end); it.b.addEventListener('pointercancel', end);
    it.b.addEventListener('click', () => { if (!it.dragged) cfg.onPick(it.id, it.el); });
  }

  return {
    layer, its, sync, arrange, wake,
    refresh(id) { const it = its.get(id); if (it) setUnits(it, true); },
    resize() { W = root.clientWidth; H = root.clientHeight; steam.resize(W, H); arrange(); for (const it of its.values()) { it.x = it.tx; it.y = it.ty; it.s = it.ts; render(it); } },
    start() { on = true; wake(); }, stop() { on = false; cancelAnimationFrame(raf); raf = 0; },
    clear() { for (const it of its.values()) { it.el.querySelector('.qty')?.destroy(); it.el.remove(); } its.clear(); },
    destroy() { this.stop(); this.clear(); layer.remove(); canvas.remove(); },
  };
}

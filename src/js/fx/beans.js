// Qahva donalari: avval sahnada sochilgan (chuqurlik bo'yicha xira/tiniq), scroll'da stakan atrofida 3D orbitaga yig'iladi.
// Kursor ularni itaradi, prujina qaytaradi.
import { beanUrls, clamp, lerp } from '../ui.js';

// [x, y, chuqurlik (−1 orqa … 1.6 old), o'lcham]
const WIDE = [[.245, .16, .1, .036], [.355, .4, .4, .04], [.41, .36, -.2, .036], [.215, .93, 1.4, .058], [.415, .475, .5, .046], [.545, .275, .3, .042], [.525, .385, .6, .05], [.61, .35, .5, .048], [.735, .39, -.3, .03], [.36, .55, -.5, .026], [.36, .635, .5, .048], [.29, .665, .2, .034], [.695, .52, .7, .054], [.72, .61, 0, .034], [.735, .68, .4, .043], [.79, .615, -.6, .025], [.895, .59, -.1, .034], [.935, .565, -.4, .032], [.985, .585, .8, .05], [.88, .695, .3, .042], [.655, .72, .5, .046], [.78, .745, .1, .035], [.63, .825, -.5, .03], [.7, .845, .4, .042], [.79, .895, .6, .044], [.3, .86, .2, .034], [.035, .66, 1.4, .055], [.94, .86, 1.6, .075], [.03, .2, -.4, .028], [.96, .3, .3, .034]];
const TALL = [[.52, .135, .2, .075], [.9, .125, .5, .1], [.05, .43, 1.3, .15], [.2, .47, .1, .08], [.86, .42, .6, .11], [.95, .52, -.3, .07], [.13, .6, .5, .1], [.82, .63, .2, .085], [.93, .74, 1.4, .16], [.26, .7, -.4, .065], [.7, .5, -.2, .06], [.3, .4, .4, .08], [.04, .75, .3, .08], [.5, .97, .6, .08], [.62, .385, .2, .07]];

export function createBeans(canvases, isTall) {
  const ctx = Object.fromEntries(canvases.map((c) => [c.dataset.layer, c.getContext('2d')]));
  const sprites = []; let loaded = false, W = 0, H = 0, dpr = 1, beans = [];
  const ready = Promise.all(beanUrls.map(async (src, i) => {
    const im = new Image(); im.src = src; await im.decode();
    sprites[i] = [0, 5, 12].map((b) => { // uch xil xiralik oldindan tayyorlanadi, har kadrda filter ishlatilmaydi
      const pad = b * 3, c = document.createElement('canvas'); c.width = im.width + pad * 2; c.height = im.height + pad * 2;
      const g = c.getContext('2d');
      if (b && !('filter' in g)) { // Safari: kichraytirib, qayta kattalashtirish ham xiralik beradi
        const m = document.createElement('canvas'), q = b * .9; m.width = Math.ceil(c.width / q); m.height = Math.ceil(c.height / q);
        const h = m.getContext('2d'); h.imageSmoothingQuality = 'high'; h.drawImage(im, pad / q, pad / q, im.width / q, im.height / q); g.imageSmoothingQuality = 'high'; g.drawImage(m, 0, 0, c.width, c.height);
      } else { if (b) g.filter = `blur(${b}px)`; g.drawImage(im, pad, pad); }
      return { c, k: c.width / im.width, r: c.height / c.width };
    });
  })).then(() => { loaded = true; });
  function seed() {
    beans = (isTall() ? TALL : WIDE).map(([x, y, z, s], i, all) => ({ x, y, z, s, i, a: (i / all.length) * Math.PI * 2 * 2 + (i % 3) * .35, band: (i % 5) / 4 - .5, rot: i * 1.7, spin: (i % 2 ? 1 : -1) * (.12 + (i % 4) * .07), ox: 0, oy: 0, vx: 0, vy: 0, d: (i * 7 % all.length) / all.length }));
  }
  return {
    ready,
    resize(w, h, r) { W = w; H = h; dpr = r; seed(); for (const c of canvases) { c.width = w * r; c.height = h * r; } },
    /** S: {orbit 0…1, intro 0…1, out 0…1, scroll}, cup: {x,y,h} px, ptr: {x,y,on}, mx/my: −1…1 */
    draw(t, dt, S, cup, ptr, mx, my) {
      for (const g of Object.values(ctx)) { g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); }
      if (!loaded || S.out >= 1) return;
      const unit = isTall() ? W : Math.min(W, H * 1.9), k = Math.min(dt * 60, 2.5);
      for (const b of beans) {
        const o = clamp(S.orbit * 1.7 - b.d * .7), e = o * o * (3 - 2 * o);
        const near = 1 + Math.max(b.z, -.6) * .5;
        const intro = clamp(S.intro * 1.6 - b.d * .6), burst = 1 - (1 - intro) ** 4;
        let hx = b.x * W + Math.sin(t * .5 + b.i) * 7 * near - mx * 26 * near * near, hy = b.y * H + Math.cos(t * .6 + b.i * 2) * 9 * near - my * 18 * near * near - S.scroll * H * .55 * near;
        hx = lerp(cup.x, hx, burst); hy = lerp(cup.y - cup.h * .2, hy, burst);
        const ang = b.a + t * .32 + S.turn * 2.4, R = cup.h * (.46 + b.band * .12), z3 = Math.sin(ang);
        const tx = cup.x + Math.cos(ang) * R, ty = cup.y + cup.h * (.06 + b.band * .5) + z3 * R * .2 - Math.cos(ang) * R * .16;
        const x = lerp(hx, tx, e), y = lerp(hy, ty, e) - S.out * H * (.5 + b.d);
        const depth = lerp(b.z, z3 * 1.1, e);
        if (ptr.on) { const dx = x + b.ox - ptr.x, dy = y + b.oy - ptr.y, q = Math.hypot(dx, dy) || 1, f = Math.max(0, 1 - q / 190) ** 2 * 5.5; b.vx += (dx / q) * f * k; b.vy += (dy / q) * f * k; }
        b.vx = (b.vx - b.ox * .02 * k) * .9 ** k; b.vy = (b.vy - b.oy * .02 * k) * .9 ** k; b.ox += b.vx * k; b.oy += b.vy * k;
        b.rot += (b.spin + (Math.abs(b.vx) + Math.abs(b.vy)) * .05 * Math.sign(b.spin)) * dt;
        const size = lerp(b.s * unit, .042 * unit * (1 + z3 * .35), e) * lerp(.2, 1, burst);
        const lvl = Math.abs(depth) > 1.12 ? 2 : depth < -.35 || depth > .95 ? 1 : 0, sp = sprites[b.i % sprites.length][e > .5 && lvl === 2 ? 1 : lvl];
        const g = ctx[depth < 0 ? 'back' : 'front'], w = size * sp.k;
        g.globalAlpha = Math.min(1, burst * 2) * (depth < -.35 ? .82 : 1);
        g.setTransform(dpr, 0, 0, dpr, (x + b.ox) * dpr, (y + b.oy) * dpr); g.rotate(b.rot); g.drawImage(sp.c, -w / 2, (-w * sp.r) / 2, w, w * sp.r);
      }
    },
  };
}

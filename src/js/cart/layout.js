// Mahsulotlarni joylashtirish. Kirish: [{id, w, h (cm), r (asos radiusi, cm)}], natija: Map(id → {x, y, s}); s — 1 cm necha px.

export const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 1000) / 1000; };

/** Qator eni W ga sig'adigan eng katta o'lcham: mahsulot ham, uning yorlig'i ham joy egallaydi */
function fitWidth(l, tag, W) { let s = 30; while (s > 1 && l.reduce((a, i) => a + Math.max(i.w * s * 1.06, tag), 0) > W) s *= .96; return s; }

/**
 * Stol: har mahsulot ustida yorliq turadi, shuning uchun qatorlar — bo'yi balandlari orqada.
 * Barcha ustun sonlari sinab ko'riladi va mahsulot eng katta chiqadigani olinadi.
 */
export function rows(items, { x0, x1, y0, y1, max, tag, chip }) {
  const out = new Map(); if (!items.length) return { pos: out, compact: false };
  const W = x1 - x0, H = y1 - y0, sorted = [...items].sort((a, b) => b.h - a.h || hash(a.id) - hash(b.id));
  const attempt = (t) => {
    let best = null;
    for (let cols = 1; cols <= Math.min(items.length, Math.max(1, Math.floor(W / t.w))); cols++) {
      const n = Math.ceil(items.length / cols), lines = Array.from({ length: n }, (_, r) => sorted.slice(Math.round((r * items.length) / n), Math.round(((r + 1) * items.length) / n)));
      const s = Math.min(max, (H - n * (t.h + t.gap)) / lines.reduce((a, l) => a + Math.max(...l.map((i) => i.h)), 0), ...lines.map((l) => fitWidth(l, t.w, W)));
      if (!best || s > best.s * 1.04) best = { s, lines };
    }
    return best;
  };
  let t = tag, best = attempt(tag); const full = best && best.s >= Math.min(max * .5, 7.4);
  if (!full) { t = chip; best = attempt(chip); }
  const { s, lines } = best, used = lines.reduce((a, l) => a + Math.max(...l.map((i) => i.h)) * s + t.h + t.gap, 0), slack = Math.max(0, H - used);
  let y = y0 + slack * .42;
  lines.forEach((l, r) => {
    y += Math.max(...l.map((i) => i.h)) * s + t.h + t.gap;
    const persp = lines.length > 1 ? .93 + (.07 * r) / (lines.length - 1) : 1, order = [...l].sort((a, b) => hash(a.id + 'q') - hash(b.id + 'q'));
    const need = order.map((i) => Math.max(i.w * s, t.w)), free = W - need.reduce((a, b) => a + b, 0), gap = Math.min(free / (l.length + 1), 74); let x = (x0 + x1) / 2 - (need.reduce((a, b) => a + b, 0) + gap * (l.length - 1)) / 2;
    order.forEach((i, k) => { out.set(i.id, { x: x + need[k] / 2 + (hash(i.id) - .5) * Math.min(26, gap * .5), y: y + (hash(i.id + 'y') - .5) * Math.min(20, slack * .3 + 6), s: s * persp }); x += need[k] + gap; });
  });
  return { pos: out, compact: !full };
}

/**
 * Bar va patnis: erkin, tabiiy terish. Yangi mahsulot markazga eng yaqin bo'sh joyni oladi, eskilar joyida qoladi.
 * Sig'masa hammasi bir xil nisbatda kichrayadi. Tekislik cm'da: u — chap/o'ng (−W/2…W/2), v — old/orqa (0…D).
 * Har mahsulotning izi — ellips: r (yonlama) × d (chuqurlikka).
 */
export function pack(items, prev, { W, D, tight = .9, depth = 1.25, tall = .78, low = .3, hold = {} }) {
  const free = (i, u, v, f, placed) => Math.abs(u) + i.r * f <= W / 2 && v - i.d * f * .6 >= 0 && v + i.d * f * .6 <= D && placed.every((p) => ((p.u - u) / (p.r + i.r)) ** 2 + (((p.v - v) * depth) / (p.d + i.d)) ** 2 >= (f * tight) ** 2);
  // snug: markazga emas, orqa chap burchakdan boshlab zich teradi (joy kam bo'lganda)
  const tryAll = (f, keep, snug) => {
    const placed = [], todo = [];
    for (const i of items) { const p = keep && (hold[i.id] ?? prev.pos.get(i.id)); if (p && free(i, p.u, p.v, f, placed)) placed.push({ ...i, u: p.u, v: p.v }); else todo.push(i); }
    for (const i of keep ? todo : todo.sort((a, b) => (snug ? b.h - a.h : 0) || b.r - a.r)) {
      const pv = D * (i.h > 12 ? tall : i.h > 8.5 ? (tall + low) / 2 : low); let best = null;
      for (let v = 0; v <= D; v += .9) for (let u = -W / 2; u <= W / 2; u += .9) {
        const c = snug ? (1 - v / D) * 3 + u / W + .5 : (u / W) ** 2 * 3.2 + ((v - pv) / D) ** 2 * 2 + hash(i.id + Math.round(u) + Math.round(v)) * .035;
        if ((!best || c < best.c) && free(i, u, v, f, placed)) best = { u, v, c };
      }
      if (!best) return null; placed.push({ ...i, u: best.u, v: best.v });
    }
    return placed;
  };
  const wrap = (placed, f) => ({ f, pos: new Map(placed.map((p) => [p.id, { u: p.u, v: p.v }])) });
  if (!items.length) return { f: 1, pos: new Map() };
  const start = Math.min(1, items.length < prev.pos.size ? 1 : prev.f);
  let got = tryAll(start, true); if (got) return wrap(got, start);
  for (let f = 1; f > .3; f -= .04) if ((got = tryAll(f, false) ?? tryAll(f, false, true))) return wrap(got, f);
  return wrap(items.map((i, k) => ({ ...i, u: ((k % 6) - 2.5) * (W / 7), v: (Math.floor(k / 6) + .5) * (D / 4) })), .3);
}

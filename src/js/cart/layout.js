// Mahsulotlarni peshtaxtaga joylashtirish. Kirish: [{id, w, h, r, d}], cm.

export const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 1000) / 1000; };

/**
 * Erkin, tabiiy terish. Yangi mahsulot markazga eng yaqin bo'sh joyni oladi, eskilar joyida qoladi.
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

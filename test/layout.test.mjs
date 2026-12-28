import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pack, rows } from '../src/js/cart/layout.js';
import { products } from '../src/data/menu.js';

const ratio = JSON.parse(readFileSync(new URL('../src/img/top/nisbat.json', import.meta.url)));
const size = (p, m = 1) => ({ id: p.id, w: p.cm * [1, 1.5, 1.92][m - 1], h: p.cm / ratio[p.id], r: (p.cm / 2) * [1, 1.42, 1.86][m - 1], d: (p.cm / 2) * [1, 1.12, 1.16][m - 1] });
const all = products.map((p, k) => size(p, 1 + (k % 3)));

test('har mahsulotning sahna rasmi va nisbati bor', () => { for (const p of products) assert.ok(ratio[p.id] > 0, p.id); });

test('stol: yonma-yon yorliqlar bir-birini yopmaydi va stoldan chiqmaydi', () => {
  const tag = { w: 226, h: 88, gap: 30 }, chip = { w: 158, h: 58, gap: 16 };
  for (let n = 1; n <= all.length; n++) {
    const { pos, compact } = rows(all.slice(0, n), { x0: 100, x1: 1340, y0: 84, y1: 772, max: 19, tag, chip }), w = (compact ? chip : tag).w, list = [...pos.values()];
    assert.equal(pos.size, n);
    for (const a of list) { assert.ok(a.x - w / 2 >= 60 && a.x + w / 2 <= 1380, `${n}: x=${a.x}`); assert.ok(a.y <= 800, `${n}: y=${a.y}`); }
    for (const a of list) for (const b of list) if (a !== b && Math.abs(a.y - b.y) < 45) assert.ok(Math.abs(a.x - b.x) >= w - 14, `${n} ta: ${Math.abs(a.x - b.x)} < ${w}`);
  }
});

test('bar: butun menyu sigʻadi, izlar kesishmaydi', () => {
  const o = { W: 60, D: 50, tight: 1, depth: .82 }, { f, pos } = pack(all, { f: 1, pos: new Map() }, o);
  assert.equal(pos.size, all.length); assert.ok(f > .35, `f=${f}`);
  for (const a of all) for (const b of all) if (a !== b) { const p = pos.get(a.id), q = pos.get(b.id); assert.ok(((p.u - q.u) / (a.r + b.r)) ** 2 + (((p.v - q.v) * o.depth) / (a.d + b.d)) ** 2 >= f * f * .999, `${a.id} × ${b.id}`); }
});

test('bar: yangi mahsulot qoʻshilganda eskilari joyidan qimirlamaydi, surilgani saqlanadi', () => {
  const o = { W: 70, D: 50, tight: 1, depth: .82 }, some = products.slice(0, 4).map((p) => size(p)), one = pack(some.slice(0, 3), { f: 1, pos: new Map() }, o), two = pack(some, one, o);
  for (const [id, p] of one.pos) assert.deepEqual(two.pos.get(id), p, id);
  const hold = { ...Object.fromEntries(two.pos), [some[0].id]: { u: -28, v: 8 } }; assert.deepEqual(pack(some, two, { ...o, hold }).pos.get(some[0].id), { u: -28, v: 8 });
});

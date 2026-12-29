import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pack } from '../src/js/cart/layout.js';
import { hasFood, products } from '../src/data/menu.js';

const ratio = JSON.parse(readFileSync(new URL('../src/img/top/nisbat.json', import.meta.url)));
const size = (p, m = 1) => ({ id: p.id, w: p.cm * [1, 1.5, 1.92][m - 1], h: p.cm / ratio[p.id], r: (p.cm / 2) * [1, 1.42, 1.86][m - 1], d: (p.cm / 2) * [1, 1.12, 1.16][m - 1] });
const all = products.map((p, k) => size(p, 1 + (k % 3)));

test('har mahsulotning sahna rasmi va nisbati bor', () => { for (const p of products) assert.ok(ratio[p.id] > 0, p.id); });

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

test('savat foni: faqat ichimlik — bar, taom yoki shirinlik qoʻshilsa — restoran zali', () => {
  assert.equal(hasFood({}), false); const drinks = products.filter((p) => p.cat === 'ichimlik');
  assert.equal(hasFood(Object.fromEntries(drinks.map((p) => [p.id, 2]))), false);
  for (const p of products) { assert.equal(hasFood({ [p.id]: 1 }), p.cat !== 'ichimlik', p.id); assert.equal(hasFood({ limonad: 1, [p.id]: 1 }), p.cat !== 'ichimlik', p.id); }
});

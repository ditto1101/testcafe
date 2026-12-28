import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { categories, featured, byId, options, products, som } from '../src/data/menu.js';
import { cleanName, normalizePhone, noteOf, priceItems } from '../src/data/order.js';
import { createApp } from '../server/app.mjs';
import { createTelegram } from '../server/telegram.mjs';

const quiet = { info() {}, error() {} };
const good = { name: 'Aziza', phone: '90 123 45 67', items: { burger: 2, 'kok-choy': 1 } };

async function start({ fail, origins = ['https://site.uz'] } = {}) {
  const sent = [];
  const telegram = { broadcast: async (t) => { if (fail) throw Object.assign(new Error('x'), fail); sent.push(t); } };
  const app = createApp({ telegram, origins, log: quiet });
  await new Promise((r) => app.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${app.address().port}/api/order`;
  const post = async (body, headers = {}) => { const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) }); return { status: r.status, ...(await r.json()) }; };
  return { sent, post, url, close: () => app.close() };
}

test('menyu: 3 kategoriya, har birida mahsulot, id takrorlanmaydi', () => {
  assert.deepEqual(categories.map((c) => c.id), ['ichimlik', 'taom', 'shirinlik']);
  for (const c of categories) assert.ok(products.some((p) => p.cat === c.id));
  assert.equal(byId.size, products.length);
  assert.ok(featured.every((id) => byId.has(id)));
  assert.equal(som(1234567), '1 234 567 soʻm');
});

test('telefon va ism', () => {
  for (const s of ['901234567', '+998 90 123-45-67', '998901234567']) assert.equal(normalizePhone(s), '+998901234567');
  for (const s of ['', '90123456', '+7 900 123 45 67', '001234567']) assert.equal(normalizePhone(s), null);
  assert.equal(cleanName('  Oʻtkir\n\tAka '), 'Oʻtkir Aka');
  for (const s of ['', 'a', '123', 'x'.repeat(61)]) assert.equal(cleanName(s), null);
});

test('narx faqat menyudan, buzuq savat rad etiladi', () => {
  assert.equal(priceItems({ burger: 2 }).total, byId.get('burger').price * 2);
  for (const bad of [{}, null, [], { yoq: 1 }, { burger: 0 }, { burger: -1 }, { burger: 1.5 }, { burger: '2' }, { burger: 51 }, { __proto__x: 1 }]) assert.equal(priceItems(bad), null);
});

test('istaklar: menyudagisi oʻtadi, odatdagisi yozilmaydi, begonasi rad etiladi', () => {
  for (const p of products) { assert.ok(p.cm > 0, p.id); assert.ok(p.opts.every((k) => options[k]?.values.length > 1), p.id); }
  assert.deepEqual(noteOf('karamel-latte', { muz: 'Kam', shirin: 'Odatdagidek' }), ['Muz: kam']);
  for (const bad of [{ muz: 'Koʻp' }, { yoq: 'Kam' }, { constructor: 'x' }, 'Kam', []]) assert.equal(noteOf('karamel-latte', bad), null);
  assert.equal(noteOf('burger', { muz: 'Kam' }), null);
  assert.equal(priceItems({ burger: 1 }, { burger: { muz: 'Kam' } }), null);
  assert.equal(priceItems({ burger: 1 }, null), null);
  assert.deepEqual(priceItems({ burger: 1 }).lines[0].note, []);
});

test('istak Telegram xabarida chiqadi', async () => {
  const s = await start();
  assert.equal((await s.post({ ...good, items: { limonad: 1 }, options: { limonad: { muz: 'Muzsiz' } } })).status, 200);
  assert.match(s.sent[0], /Yalpizli limonad.*\n {3}↳ Muz: muzsiz/);
  assert.equal((await s.post({ ...good, options: { burger: { muz: '<b>' } } })).error, 'items');
  s.close();
});

test('buyurtma Telegramga boradi, HTML ekranlanadi, mijoz narxi eʼtiborsiz', async () => {
  const s = await start();
  const r = await s.post({ ...good, name: '<b>Ali</b> & co', total: 1, price: 1 });
  assert.equal(r.status, 200); assert.match(r.no, /^\d{4}$/); assert.equal(r.total, 108000);
  assert.match(s.sent[0], /&lt;b&gt;Ali&lt;\/b&gt; &amp; co/); assert.match(s.sent[0], /\+998901234567/); assert.match(s.sent[0], /Jami: <b>108 000 soʻm/);
  s.close();
});

test('notoʻgʻri maydon 422, buzuq JSON 400, begona sayt 403', async () => {
  const s = await start();
  assert.equal((await s.post({ ...good, name: '' })).error, 'name');
  assert.equal((await s.post({ ...good, phone: '123' })).error, 'phone');
  assert.equal((await s.post({ ...good, items: {} })).error, 'items');
  assert.equal((await s.post('{')).status, 400);
  assert.equal((await s.post('null')).status, 400);
  assert.equal((await s.post(good, { origin: 'https://yomon.uz' })).status, 403);
  assert.equal(s.sent.length, 0);
  assert.equal((await s.post(good, { origin: 'https://site.uz' })).status, 200);
  s.close();
});

test('bir xil kalit ikki marta yuborilmaydi; 5 tadan keyin 429', async () => {
  const s = await start(); const key = 'k'.repeat(20);
  const [a, b] = await Promise.all([s.post({ ...good, key }), s.post({ ...good, key })]);
  assert.equal(a.no, b.no); assert.equal(s.sent.length, 1);
  for (let i = 0; i < 4; i++) assert.equal((await s.post(good)).status, 200);
  assert.equal((await s.post(good)).status, 429);
  s.close();
});

test('chat ulanmagan boʻlsa 503, Telegram xatosida 502', async () => {
  const a = await start({ fail: { reason: 'no_chat' } }); assert.equal((await a.post(good)).status, 503); a.close();
  const b = await start({ fail: {} }); assert.equal((await b.post(good)).status, 502); b.close();
});

test('Telegram: faqat toʻgʻri kod chatni ulaydi, holat faylda qoladi', async () => {
  const file = join(await mkdtemp(join(tmpdir(), 'shogirt-')), 'd', 'chats.json'); const calls = [];
  const fetchImpl = async (url, o) => { calls.push([url.split('/').at(-1), JSON.parse(o.body)]); return { json: async () => ({ ok: true, result: {} }) }; };
  const tg = createTelegram({ token: 'T', connectCode: 'maxfiy', file, fetchImpl, log: quiet });
  const msg = (id, text) => tg.onUpdate({ update_id: 1, message: { chat: { id }, text } });
  await msg(1, '/start'); await msg(2, '/start xato'); await msg(3, 'salom');
  assert.equal(tg.connected, 0);
  await assert.rejects(tg.broadcast('x'), { reason: 'no_chat' });
  await msg(-7, '/start@Bot maxfiy');
  assert.deepEqual(JSON.parse(await readFile(file, 'utf8')), [-7]);
  calls.length = 0; await tg.broadcast('salom');
  assert.deepEqual(calls.map(([m, b]) => [m, b.chat_id]), [['sendMessage', -7]]);
  await msg(-7, '/stop'); assert.equal(tg.connected, 0);
});

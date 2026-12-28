// HTTP: POST /api/order + yig'ilgan saytni (dist/) berish.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { randomInt } from 'node:crypto';
import { som } from '../src/data/menu.js';
import { cleanName, normalizePhone, priceItems } from '../src/data/order.js';

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain' };
const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
const LIMIT = 5, WINDOW = 10 * 60_000;

export function orderMessage({ no, name, phone, lines, total, at = new Date() }) {
  const time = at.toLocaleString('ru-RU', { timeZone: 'Asia/Tashkent', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  return [
    `🧾 <b>Yangi buyurtma №${no}</b>`, '',
    `👤 ${esc(name)}`, `📞 ${phone}`, '',
    ...lines.map((l) => `• ${esc(l.name)} — ${l.qty} × ${som(l.price)} = <b>${som(l.sum)}</b>${l.note.length ? `\n   ↳ ${esc(l.note.join(', '))}` : ''}`), '',
    `💰 Jami: <b>${som(total)}</b>`, `🕒 ${time}`,
  ].join('\n');
}

export function createApp({ telegram, origins = [], dist, trustProxy = false, log = console }) {
  const hits = new Map(); // ip → vaqtlar
  const done = new Map(); // takroriy yuborishdan himoya: key → Promise<javob>

  const limited = (ip, now = Date.now()) => {
    for (const [k, v] of hits) if (now - v.at(-1) > WINDOW) hits.delete(k);
    const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
    if (list.length >= LIMIT) return true;
    hits.set(ip, [...list, now]);
    return false;
  };

  async function order(body) {
    const name = cleanName(body.name), phone = normalizePhone(body.phone), cart = priceItems(body.items, body.options);
    if (!name) return [422, { error: 'name' }];
    if (!phone) return [422, { error: 'phone' }];
    if (!cart) return [422, { error: 'items' }];
    const no = String(randomInt(1000, 10000));
    try {
      await telegram.broadcast(orderMessage({ no, name, phone, ...cart }));
      return [200, { ok: true, no, total: cart.total }];
    } catch (e) {
      log.error('Buyurtma yuborilmadi:', e.message);
      return [e.reason === 'no_chat' ? 503 : 502, { error: e.reason ?? 'telegram' }];
    }
  }

  async function readJson(req) {
    let size = 0; const parts = [];
    for await (const c of req) { if ((size += c.length) > 8192) throw new Error('big'); parts.push(c); }
    const j = JSON.parse(Buffer.concat(parts).toString());
    if (!j || typeof j !== 'object') throw new Error('shape');
    return j;
  }

  return createServer(async (req, res) => {
    const json = (code, data) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(data)); };
    try {
      const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (path === '/api/order') {
        const o = req.headers.origin;
        const sameHost = o && URL.canParse(o) && new URL(o).host === req.headers.host;
        if (o && !sameHost && !origins.includes(o)) return json(403, { error: 'origin' });
        if (o) { res.setHeader('access-control-allow-origin', o); res.setHeader('vary', 'origin'); }
        if (req.method === 'OPTIONS') { res.writeHead(204, { 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400' }); return res.end(); }
        if (req.method !== 'POST') return json(405, { error: 'method' });
        let body; try { body = await readJson(req); } catch { return json(400, { error: 'json' }); }
        const key = /^[\w-]{16,64}$/.test(body.key) ? body.key : null;
        if (key && done.has(key)) return json(...(await done.get(key)));
        const ip = (trustProxy && String(req.headers['x-forwarded-for'] ?? '').split(',').at(-1).trim()) || req.socket.remoteAddress;
        if (limited(ip)) return json(429, { error: 'limit' });
        const p = order(body);
        if (key) { done.set(key, p); setTimeout(() => done.delete(key), WINDOW).unref(); }
        const [code, data] = await p;
        if (code !== 200 && key) done.delete(key); // xatodan keyin qayta urinish mumkin
        return json(code, data);
      }
      if (!dist || !['GET', 'HEAD'].includes(req.method)) return json(404, { error: 'not_found' });
      const rel = normalize(path === '/' ? '/index.html' : path);
      const file = join(dist, rel);
      if (!file.startsWith(dist + sep)) return json(404, { error: 'not_found' });
      const data = await readFile(file).catch(() => null);
      if (!data) return json(404, { error: 'not_found' });
      res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': rel.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache' });
      res.end(req.method === 'HEAD' ? undefined : data);
    } catch (e) {
      if (!(e instanceof URIError)) log.error(e);
      if (!res.headersSent) json(400, { error: 'bad_request' });
    }
  });
}

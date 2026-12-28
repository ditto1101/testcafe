// Buyurtma qoidalari: brauzer ham, server ham shu tekshiruvdan foydalanadi.
import { byId, options } from './menu.js';

export const MAX_QTY = 50;

/** «+998 90 123-45-67», «901234567» → «+998901234567»; noto'g'ri bo'lsa null */
export function normalizePhone(raw) {
  let d = String(raw ?? '').replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('998')) d = d.slice(3);
  return /^[1-9]\d{8}$/.test(d) ? `+998${d}` : null;
}

export function cleanName(raw) {
  const s = String(raw ?? '').replace(/[\p{C}\s]+/gu, ' ').trim();
  return s.length >= 2 && s.length <= 60 && /\p{L}/u.test(s) ? s : null;
}

/** Istaklarni tekshiradi: {muz: 'Kam'} → ['Muz: kam']. Menyuda yo'q istak — null. */
export function noteOf(id, chosen = {}) {
  if (!chosen || typeof chosen !== 'object' || Array.isArray(chosen)) return null;
  const allowed = byId.get(id)?.opts ?? [], out = [];
  for (const [k, v] of Object.entries(chosen)) {
    const i = allowed.includes(k) ? options[k].values.indexOf(v) : -1;
    if (i < 0) return null;
    if (i > 0) out.push(`${options[k].name}: ${v[0].toLowerCase()}${v.slice(1)}`);
  }
  return out;
}

/** {id: soni} → tekshirilgan qatorlar. Narx faqat menyudan olinadi. */
export function priceItems(items, chosen = {}) {
  if (!items || typeof items !== 'object' || Array.isArray(items)) return null;
  if (!chosen || typeof chosen !== 'object') return null;
  const lines = [];
  for (const [id, qty] of Object.entries(items)) {
    const p = byId.get(id);
    if (!p || !Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) return null;
    const note = noteOf(id, Object.hasOwn(chosen, id) ? chosen[id] : {});
    if (!note) return null;
    lines.push({ id, name: p.name, price: p.price, qty, sum: p.price * qty, note });
  }
  if (!lines.length) return null;
  return { lines, total: lines.reduce((s, l) => s + l.sum, 0) };
}

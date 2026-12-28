// Savat holati: {id: soni}, localStorage'da saqlanadi, ikkala sahifa va ochiq oynalar orasida umumiy.
import { byId } from '../data/menu.js';
import { MAX_QTY, noteOf } from '../data/order.js';

const KEY = 'shogirt-savat', WISH = 'shogirt-istak';
const listeners = new Set();
let items = load(), wishes = loadWishes();

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return Object.fromEntries(Object.entries(raw).filter(([id, q]) => byId.has(id) && Number.isInteger(q) && q > 0).map(([id, q]) => [id, Math.min(q, MAX_QTY)]));
  } catch { return {}; }
}
function loadWishes() {
  try { return Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem(WISH) ?? '{}')).filter(([id, w]) => items[id] && noteOf(id, w))); } catch { return {}; }
}
function commit(changed) {
  try { localStorage.setItem(KEY, JSON.stringify(items)); localStorage.setItem(WISH, JSON.stringify(wishes)); } catch { /* maxfiy oyna: savat faqat shu sahifada */ }
  listeners.forEach((fn) => fn(changed));
}

export const cart = {
  get items() { return { ...items }; },
  qty: (id) => items[id] ?? 0,
  get count() { return Object.values(items).reduce((a, b) => a + b, 0); },
  get total() { return Object.entries(items).reduce((s, [id, q]) => s + byId.get(id).price * q, 0); },
  set(id, q) {
    const n = Math.max(0, Math.min(MAX_QTY, q));
    if (n === cart.qty(id)) return;
    if (n) items[id] = n; else { delete items[id]; delete wishes[id]; }
    commit(id);
  },
  add: (id, d) => cart.set(id, cart.qty(id) + d),
  /** Istaklar: {muz: 'Kam'} */
  wish: (id) => wishes[id] ?? {},
  setWish(id, key, value) { wishes[id] = { ...wishes[id], [key]: value }; commit(id); },
  note: (id) => noteOf(id, wishes[id]) ?? [],
  get wishes() { return { ...wishes }; },
  clear() { items = {}; wishes = {}; commit(null); },
  subscribe(fn) { listeners.add(fn); fn(null); return () => listeners.delete(fn); },
};

addEventListener('storage', (e) => { if (e.key === KEY || e.key === WISH) { items = load(); wishes = loadWishes(); listeners.forEach((fn) => fn(null)); } });

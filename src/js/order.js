// Buyurtmani serverga yuborish. Pages'da manzil yig'ish paytida VITE_ORDER_API orqali beriladi.
import { cart } from './store.js';

const API = import.meta.env.VITE_ORDER_API || '/api/order';
let key = null; // bitta savat uchun bitta kalit: qayta bosilganda ikkita buyurtma ketmaydi

export const ERRORS = {
  name: 'Ismingizni yozing, kamida 2 ta harf.',
  phone: 'Raqamni toʻliq yozing: 90 123 45 67.',
  items: 'Savatdagi mahsulot menyuda qolmagan. Sahifani yangilab, qayta tanlang.',
  limit: 'Ketma-ket koʻp buyurtma yuborildi. 10 daqiqadan keyin urinib koʻring.',
  no_chat: 'Kafe hozircha onlayn buyurtma qabul qilmayapti. Savatingiz saqlanib turadi.',
  telegram: 'Buyurtma kafega yetib bormadi. Bir daqiqadan keyin qayta bosing.',
  net: 'Buyurtma yuborilmadi. Internetni tekshirib, qayta bosing. Savatingiz joyida.',
};

export async function sendOrder({ name, phone }) {
  key ??= crypto.randomUUID();
  let r, data;
  try {
    r = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name, phone, items: cart.items, options: cart.wishes, key }), signal: AbortSignal.timeout(15_000) });
    // Statik joylashuvda (server ulanmagan) javob JSON bo'lmaydi
    if (r.status === 404 || r.status === 405) return { error: 'no_chat' };
    data = await r.json();
  } catch { return { error: 'net' }; }
  if (!r.ok || !data.ok) return { error: data.error in ERRORS ? data.error : 'net' };
  key = null;
  return data;
}
cart.subscribe(() => { key = null; });

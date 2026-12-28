// Telegram bilan aloqa: xabar yuborish va kafe chatini maxfiy kod bilan ulash.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { timingSafeEqual } from 'node:crypto';

const same = (a, b) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };

export function createTelegram({ token, connectCode, file, fetchImpl = fetch, log = console }) {
  let chats = new Set();
  const ready = readFile(file, 'utf8').then((s) => { chats = new Set(JSON.parse(s)); }).catch((e) => { if (e.code !== 'ENOENT') throw e; });

  async function call(method, body, ms = 10_000) {
    const r = await fetchImpl(`https://api.telegram.org/bot${token}/${method}`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(ms),
    });
    const j = await r.json();
    if (!j.ok) throw Object.assign(new Error(`Telegram ${method}: ${j.description}`), { code: j.error_code });
    return j.result;
  }

  async function save() {
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, JSON.stringify([...chats]), { mode: 0o600 });
  }

  /** Faqat to'g'ri kod bilan kelgan /start chatni ulaydi: buyurtmada mijoz telefoni bor. */
  async function onUpdate(u) {
    const m = u.message;
    const [, cmd, code = ''] = m?.text?.match(/^\/(start|stop)(?:@\w+)?(?:\s+(\S+))?/) ?? [];
    if (!cmd) return;
    if (cmd === 'stop' && chats.delete(m.chat.id)) {
      await save();
      return call('sendMessage', { chat_id: m.chat.id, text: 'Buyurtmalar bu chatga endi yuborilmaydi.' });
    }
    if (cmd === 'start' && connectCode && same(code, connectCode)) {
      chats.add(m.chat.id); await save();
      log.info('Telegram: yangi chat ulandi');
      return call('sendMessage', { chat_id: m.chat.id, text: '✅ Ulandi. Saytdan tushgan buyurtmalar shu chatga keladi.\nToʻxtatish: /stop' });
    }
    if (cmd === 'start') return call('sendMessage', { chat_id: m.chat.id, text: 'Assalomu alaykum! Bu bot Cafe Shogirt xodimlari uchun. Buyurtmani saytdan berishingiz mumkin.' });
  }

  async function poll(signal) {
    let offset = 0;
    while (!signal.aborted) {
      try {
        for (const u of await call('getUpdates', { offset, timeout: 25, allowed_updates: ['message'] }, 35_000)) {
          offset = u.update_id + 1;
          await onUpdate(u).catch((e) => log.error(e.message));
        }
      } catch (e) {
        if (signal.aborted) return;
        log.error('Telegram getUpdates:', e.message);
        await new Promise((r) => setTimeout(r, 5000));
      }
    }
  }

  /** Hamma ulangan chatga yuboradi. Kamida bittasiga yetsa — muvaffaqiyat. */
  async function broadcast(html) {
    await ready;
    if (!chats.size) throw Object.assign(new Error('Telegram chat ulanmagan'), { reason: 'no_chat' });
    const res = await Promise.allSettled([...chats].map((chat_id) => call('sendMessage', { chat_id, text: html, parse_mode: 'HTML' })));
    res.forEach((r) => r.status === 'rejected' && log.error(r.reason.message));
    if (res.every((r) => r.status === 'rejected')) throw res[0].reason;
  }

  return { ready, poll, onUpdate, broadcast, get connected() { return chats.size; } };
}

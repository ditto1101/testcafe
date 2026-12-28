import { fileURLToPath } from 'node:url';
import { createApp } from './app.mjs';
import { createTelegram } from './telegram.mjs';

const { TELEGRAM_BOT_TOKEN: token, CONNECT_CODE: connectCode, ALLOWED_ORIGINS = '', PORT = 8131, HOST = '127.0.0.1', TRUST_PROXY } = process.env;
if (!token || !connectCode) { console.error('.env da TELEGRAM_BOT_TOKEN va CONNECT_CODE boʻlishi kerak'); process.exit(1); }

const path = (p) => fileURLToPath(new URL(p, import.meta.url));
const telegram = createTelegram({ token, connectCode, file: path('./data/chats.json') });
await telegram.ready;
const stop = new AbortController();
telegram.poll(stop.signal);

const app = createApp({ telegram, origins: ALLOWED_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean), dist: path('../dist'), trustProxy: TRUST_PROXY === '1' });
app.listen(PORT, HOST, () => console.log(`http://${HOST}:${PORT} — ulangan chatlar: ${telegram.connected}`));
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { stop.abort(); app.close(); process.exit(0); });

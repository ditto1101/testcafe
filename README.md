# Cafe Shogirt

Kafe uchun interaktiv sayt: bosh sahifa va menyu (ichimlik, taom, shirinlik), savat, Telegram'ga buyurtma.

```bash
npm install
cp .env.example .env    # bot tokeni va ulash kodi
npm run build && npm start   # http://127.0.0.1:8131
```

Tahrirlash uchun `npm start` yonida `npm run dev` (http://localhost:5173).

- **Menyu va narxlar:** `src/data/menu.js`. Rasm: `src/img/products/<img>.webp`.
- **Buyurtma:** brauzer `POST /api/order` yuboradi, `server/` narxni qayta hisoblab Telegram'ga jo'natadi. Bot tokeni faqat serverdagi `.env` da.
- **Kafe chatini ulash:** `https://t.me/<bot>?start=<CONNECT_CODE>` ni ochib Start bosiladi. Guruh uchun `?startgroup=<CONNECT_CODE>`. To'xtatish: `/stop`.
- **GitHub Pages** faqat statik fayl beradi. Buyurtma ishlashi uchun `server/` internetda turishi va manzili repo o'zgaruvchisi `ORDER_API` ga yozilishi kerak (`https://…/api/order`), Pages manzili esa serverdagi `ALLOWED_ORIGINS` ga.
- **Test:** `npm test`; savat oqimi brauzerda: `python3 test/savat_oqim.py chromium` (server yoqiq bo'lsin).
- **Savat:** barista bari. Faqat ichimlik bo'lsa orqada qahva bari, taom yoki shirinlik ham bo'lsa restoran zali.

Shriftlar: Bagel Fat One va Onest (SIL OFL, `src/fonts/`). Rasmlar AI yordamida yaratilgan; restoran zali surati: Nilo Velez, [WordPress Photos](https://wordpress.org/photos/photo/244679fed0/), CC0.

# testcafe — Cafe Shogirt sayti (2026-12-28)

Vite (2 sahifa: `index.html`, `menu.html`) + GSAP ScrollTrigger + Lenis; server Node 24, tashqi paketsiz (:8131). Bot @Cafeshogirtbot. Hamma matn o'zbekcha (ʻ U+02BB).

- `src/data/menu.js` — menyu va narx (yagona manba), `src/data/order.js` — tekshiruv qoidalari (brauzer + server).
- `src/js/fx/` — effektlar: `cup.js` (WebGL shader: jonli sachrash), `beans.js` (3D orbita, kursor itaradi), `wave.js`, `dots.js`. `landing.js` dagi `S` obyekti — sahnaning butun holati, GSAP faqat uni o'zgartiradi.
- Kategoriya rangi: `body[data-mood]` → `base.css` boshida.
- `art/` — rasm quvuri: `gen.sh` (Higgsfield `seedream_5_0_flash`, 0.5 kredit), `cut.py` (BiRefNet fon kesish), `fonts*.py`. Manba rasmlar git'da yo'q.
- Token va ulash kodi `.env` da (git'da yo'q), ulangan chatlar `server/data/chats.json`.
- Repo: ditto1101/testcafe (public), Pages Actions orqali. Pages'da buyurtma uchun `ORDER_API` repo o'zgaruvchisi kerak.

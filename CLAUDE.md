# testcafe — Cafe Shogirt sayti (2026-12-28)

Vite (2 sahifa: `index.html`, `menu.html`) + GSAP ScrollTrigger + Lenis; server Node 24, tashqi paketsiz (:8131). Bot @Cafeshogirtbot. Hamma matn o'zbekcha (ʻ U+02BB).

- `src/data/menu.js` — menyu va narx (yagona manba), `src/data/order.js` — tekshiruv qoidalari (brauzer + server).
- `src/js/fx/` — effektlar: `cup.js` (WebGL shader: jonli sachrash), `beans.js` (3D orbita, kursor itaradi), `wave.js`, `dots.js`. `landing.js` dagi `S` obyekti — sahnaning butun holati, GSAP faqat uni o'zgartiradi.
- `src/js/cart/` — savat: barista bari (egasi 2026-12-29 da 3-variantni tanladi; stol va patnis git tarixida, `9c2a75a`). Fon: faqat ichimlik — qahva bari, `cat` boshqa bo'lsa — restoran zali (`hasFood` → `bar.js` `setPlace` → `.scene[data-place]`, stil `.hall`). `bar.js` (fon, joylash, kirish/chiqish), `stage.js` (fizika: tushish, sakrash, turtish, sudrash), `layout.js` (joylashtirish, testli), `steam.js` (WebGL bug'), `paper.js` (chek + forma), `inspect.js` (soni/istaklar), `ledge.js` (sahifa pastidagi peshtaxta). Stil: `cart.css`; chek kengligi `bar.js` `chekLeft` bilan bir xil bo'lsin.
- Ortga: menyuda `.back` (bosh sahifaga); savat ikkala sahifadan ochiladi, tugma matni `onMenu` bo'yicha («Menyuga» / «Ortga»).
- Istaklar: `menu.js` `options` + mahsulot `opts`; `cm` — sahnadagi haqiqiy kenglik. Yangi mahsulotga `src/img/top/<id>.webp` + `nisbat.json` kerak (`art/savat.py`).
- Tekshiruv: `npm test` (14), `python3 test/savat_oqim.py chromium` va `webkit` (oqim, fon almashishi, ortga tugmalari; har biri ~30 s).
- Kategoriya rangi: `body[data-mood]` → `base.css` boshida.
- `art/` — rasm quvuri: `gen.sh` (Higgsfield `seedream_5_0_flash`, 0.5 kredit), `cut.py` (BiRefNet fon kesish), savat sahnalari: `gen-savat.sh` → `cut-top.py` → `savat.py`, restoran zali `zal.py` (CC0 surat, manbasi fayl boshida), `fonts*.py`. Manba rasmlar git'da yo'q.
- Token va ulash kodi `.env` da (git'da yo'q), ulangan chatlar `server/data/chats.json`.
- Repo: ditto1101/testcafe (public), Pages Actions orqali. Pages'da buyurtma uchun `ORDER_API` repo o'zgaruvchisi kerak.

# testcafe — Cafe Shogirt sayti (2026-12-28)

Vite (2 sahifa: `index.html`, `menu.html`) + GSAP ScrollTrigger + Lenis; server Node 24, tashqi paketsiz (:8131). Bot @Cafeshogirtbot. Hamma matn o'zbekcha (ʻ U+02BB).

- `src/data/menu.js` — menyu va narx (yagona manba), `src/data/order.js` — tekshiruv qoidalari (brauzer + server).
- `src/js/fx/` — effektlar: `cup.js` (WebGL shader: jonli sachrash), `beans.js` (3D orbita, kursor itaradi), `wave.js`, `dots.js`. `landing.js` dagi `S` obyekti — sahnaning butun holati, GSAP faqat uni o'zgartiradi.
- `src/js/cart/` — savat, 3 variant (savat ichida 1/2/3, `?savat=1|2|3`, tanlov localStorage `shogirt-savat-turi`): `scenes.js` (fon, joylash, kirish/chiqish), `stage.js` (fizika: tushish, sakrash, turtish, sudrash), `layout.js` (joylashtirish, testli), `steam.js` (WebGL bug'), `paper.js` (chek + forma), `inspect.js` (soni/istaklar), `ledge.js` (3-variantda sahifa pastidagi peshtaxta). Stil: `cart.css`; chek/varaq kengligi `scenes.js` `sheetLeft/chekLeft` bilan bir xil bo'lsin.
- Istaklar: `menu.js` `options` + mahsulot `opts`; `cm` — sahnadagi haqiqiy kenglik. Yangi mahsulotga `src/img/top/<id>.webp` + `nisbat.json` kerak (`art/savat.py`).
- Tekshiruv: `npm test` (14), `python3 test/savat_oqim.py chromium` va `webkit` (parallel, ~50 s).
- Kategoriya rangi: `body[data-mood]` → `base.css` boshida.
- `art/` — rasm quvuri: `gen.sh` (Higgsfield `seedream_5_0_flash`, 0.5 kredit), `cut.py` (BiRefNet fon kesish), savat sahnalari: `gen-savat.sh` → `cut-top.py` → `savat.py`, `fonts*.py`. Manba rasmlar git'da yo'q.
- Token va ulash kodi `.env` da (git'da yo'q), ulangan chatlar `server/data/chats.json`.
- Repo: ditto1101/testcafe (public), Pages Actions orqali. Pages'da buyurtma uchun `ORDER_API` repo o'zgaruvchisi kerak.

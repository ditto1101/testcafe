// Menyu — yagona manba. Sayt ham, buyurtma serveri ham narxni shu yerdan oladi.
// Narxlar so'mda. `img` — src/img/products/<img>.webp (yuqoridan ko'rinishi — src/img/top/).
// `cm` — haqiqiy kengligi (ovqatlarda likopcha bilan): savat sahnasida mahsulotlar bir-biriga nisbatan to'g'ri o'lchamda turadi.

export const categories = [
  { id: 'ichimlik', name: 'Ichimlik', lead: 'Issiq piyoladan muzli stakangacha.' },
  { id: 'taom', name: 'Taom', lead: 'Yengil tushlik va toʻq kechki ovqat.' },
  { id: 'shirinlik', name: 'Shirinlik', lead: 'Qahva yoniga, yoki shunchaki oʻzi.' },
];

/** Istaklar (narxga ta'sir qilmaydi). Birinchi qiymat — odatdagisi, u buyurtmada yozilmaydi. */
export const options = {
  muz: { name: 'Muz', values: ['Odatdagidek', 'Kam', 'Muzsiz'] },
  shirin: { name: 'Shirinligi', values: ['Odatdagidek', 'Kamroq', 'Shakarsiz'] },
  shakar: { name: 'Shakar', values: ['Shakarsiz', '1 qoshiq', '2 qoshiq'] },
  limon: { name: 'Limon', values: ['Limonsiz', 'Limon bilan'] },
  pomidor: { name: 'Pomidor', values: ['Pomidor bilan', 'Pomidorsiz'] },
  tuxum: { name: 'Tuxum', values: ['Suyuq sarigʻi', 'Toʻliq pishgan'] },
  sous: { name: 'Sous', values: ['Aralashtirilgan', 'Alohida'] },
  non: { name: 'Qarsildoq non', values: ['Ustida', 'Alohida', 'Nonsiz'] },
  isitish: { name: 'Berilishi', values: ['Isitib', 'Isitmasdan'] },
  muzqaymoq: { name: 'Muzqaymoq', values: ['Ustida', 'Alohida'] },
  kakao: { name: 'Kakao', values: ['Kakao bilan', 'Kakaosiz'] },
};

export const products = [
  { id: 'karamel-latte', cat: 'ichimlik', name: 'Muzli karamel latte', desc: 'Espresso, sovuq sut, karamel, muz', price: 32000, img: 'karamel-latte', cm: 8, opts: ['muz', 'shirin'] },
  { id: 'kapuchino', cat: 'ichimlik', name: 'Kapuchino', desc: 'Espresso va mayin sut koʻpigi', price: 26000, img: 'kapuchino', cm: 15, hot: true, opts: ['shakar'] },
  { id: 'matcha-latte', cat: 'ichimlik', name: 'Muzli matcha latte', desc: 'Matcha, sovuq sut, muz', price: 34000, img: 'matcha-latte', cm: 8, opts: ['muz', 'shirin'] },
  { id: 'limonad', cat: 'ichimlik', name: 'Yalpizli limonad', desc: 'Limon, yalpiz, muz', price: 24000, img: 'limonad', cm: 7.6, opts: ['muz', 'shirin'] },
  { id: 'kok-choy', cat: 'ichimlik', name: 'Koʻk choy', desc: 'Choynakda, piyola bilan', price: 12000, img: 'kok-choy', cm: 25, hot: true, opts: ['limon'] },
  { id: 'smuzi', cat: 'ichimlik', name: 'Rezavor smuzi', desc: 'Qulupnay, malina, chernika', price: 36000, img: 'smuzi', cm: 7.6, opts: ['shirin'] },

  { id: 'klab-sendvich', cat: 'taom', name: 'Klab sendvich', desc: 'Tovuq, pomidor, salat bargi, tost non', price: 42000, img: 'klab-sendvich', cm: 19, opts: ['pomidor'] },
  { id: 'avokado-tost', cat: 'taom', name: 'Avokado tost', desc: 'Avokado, pashot tuxum, qora non', price: 44000, img: 'avokado-tost', cm: 21, opts: ['tuxum'] },
  { id: 'burger', cat: 'taom', name: 'Chizburger', desc: 'Mol goʻshti, eritilgan pishloq, pomidor', price: 48000, img: 'burger', cm: 18, opts: ['pomidor'] },
  { id: 'sezar', cat: 'taom', name: 'Sezar salati', desc: 'Tovuq, romen bargi, parmezan, suxari', price: 45000, img: 'sezar', cm: 24, opts: ['sous'] },
  { id: 'krem-shorva', cat: 'taom', name: 'Qoʻziqorinli krem-shoʻrva', desc: 'Qoʻziqorin, qaymoq, qarsildoq non', price: 35000, img: 'krem-shorva', cm: 18, hot: true, opts: ['non'] },
  { id: 'somsa', cat: 'taom', name: 'Goʻshtli somsa', desc: 'Qatlama xamir, mol goʻshti, piyoz. 2 dona', price: 24000, img: 'somsa', cm: 22, hot: true, opts: ['isitish'] },

  { id: 'san-sebastyan', cat: 'shirinlik', name: 'San-Sebastyan', desc: 'Ichi krem, usti kuydirilgan chizkeyk', price: 38000, img: 'san-sebastyan', cm: 17, opts: [] },
  { id: 'kruassan', cat: 'shirinlik', name: 'Kruassan', desc: 'Sariyogʻli, qarsildoq qatlamlar', price: 18000, img: 'kruassan', cm: 20, opts: ['isitish'] },
  { id: 'brauni', cat: 'shirinlik', name: 'Muzqaymoqli brauni', desc: 'Qora shokolad, vanilli muzqaymoq', price: 32000, img: 'brauni', cm: 17, opts: ['muzqaymoq'] },
  { id: 'asalli-tort', cat: 'shirinlik', name: 'Asalli tort', desc: 'Yupqa asal qatlamlari va krem', price: 28000, img: 'asalli-tort', cm: 17, opts: [] },
  { id: 'makaron', cat: 'shirinlik', name: 'Makaron', desc: 'Bodomli, rangli. 5 dona', price: 30000, img: 'makaron', cm: 11, opts: [] },
  { id: 'tiramisu', cat: 'shirinlik', name: 'Tiramisu', desc: 'Maskarpone, espresso, kakao', price: 36000, img: 'tiramisu', cm: 16, opts: ['kakao'] },
];

/** Bosh sahifadagi «Shogirt tanlovi» lentasi */
export const featured = ['karamel-latte', 'burger', 'san-sebastyan', 'matcha-latte', 'somsa', 'brauni'];

export const byId = new Map(products.map((p) => [p.id, p]));

/** Savatda ichimlikdan boshqa narsa bormi (savat foni shunga qarab tanlanadi) */
export const hasFood = (items) => Object.keys(items).some((id) => byId.get(id)?.cat !== 'ichimlik');

export const som = (n) => `${String(n).replace(/\B(?=(\d{3})+$)/g, ' ')} soʻm`;

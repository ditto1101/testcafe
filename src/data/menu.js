// Menyu — yagona manba. Sayt ham, buyurtma serveri ham narxni shu yerdan oladi.
// Narxlar so'mda. `img` — src/img/products/<img>.webp

export const categories = [
  { id: 'ichimlik', name: 'Ichimlik', lead: 'Issiq piyoladan muzli stakangacha.' },
  { id: 'taom', name: 'Taom', lead: 'Yengil tushlik va toʻq kechki ovqat.' },
  { id: 'shirinlik', name: 'Shirinlik', lead: 'Qahva yoniga, yoki shunchaki oʻzi.' },
];

export const products = [
  { id: 'karamel-latte', cat: 'ichimlik', name: 'Muzli karamel latte', desc: 'Espresso, sovuq sut, karamel, muz', price: 32000, img: 'karamel-latte' },
  { id: 'kapuchino', cat: 'ichimlik', name: 'Kapuchino', desc: 'Espresso va mayin sut koʻpigi', price: 26000, img: 'kapuchino' },
  { id: 'matcha-latte', cat: 'ichimlik', name: 'Muzli matcha latte', desc: 'Matcha, sovuq sut, muz', price: 34000, img: 'matcha-latte' },
  { id: 'limonad', cat: 'ichimlik', name: 'Yalpizli limonad', desc: 'Limon, yalpiz, muz', price: 24000, img: 'limonad' },
  { id: 'kok-choy', cat: 'ichimlik', name: 'Koʻk choy', desc: 'Choynakda, piyola bilan', price: 12000, img: 'kok-choy' },
  { id: 'smuzi', cat: 'ichimlik', name: 'Rezavor smuzi', desc: 'Qulupnay, malina, chernika', price: 36000, img: 'smuzi' },

  { id: 'klab-sendvich', cat: 'taom', name: 'Klab sendvich', desc: 'Tovuq, pomidor, salat bargi, tost non', price: 42000, img: 'klab-sendvich' },
  { id: 'avokado-tost', cat: 'taom', name: 'Avokado tost', desc: 'Avokado, pashot tuxum, qora non', price: 44000, img: 'avokado-tost' },
  { id: 'burger', cat: 'taom', name: 'Chizburger', desc: 'Mol goʻshti, eritilgan pishloq, pomidor', price: 48000, img: 'burger' },
  { id: 'sezar', cat: 'taom', name: 'Sezar salati', desc: 'Tovuq, romen bargi, parmezan, suxari', price: 45000, img: 'sezar' },
  { id: 'krem-shorva', cat: 'taom', name: 'Qoʻziqorinli krem-shoʻrva', desc: 'Qoʻziqorin, qaymoq, qarsildoq non', price: 35000, img: 'krem-shorva' },
  { id: 'somsa', cat: 'taom', name: 'Goʻshtli somsa', desc: 'Qatlama xamir, mol goʻshti, piyoz. 2 dona', price: 24000, img: 'somsa' },

  { id: 'san-sebastyan', cat: 'shirinlik', name: 'San-Sebastyan', desc: 'Ichi krem, usti kuydirilgan chizkeyk', price: 38000, img: 'san-sebastyan' },
  { id: 'kruassan', cat: 'shirinlik', name: 'Kruassan', desc: 'Sariyogʻli, qarsildoq qatlamlar', price: 18000, img: 'kruassan' },
  { id: 'brauni', cat: 'shirinlik', name: 'Muzqaymoqli brauni', desc: 'Qora shokolad, vanilli muzqaymoq', price: 32000, img: 'brauni' },
  { id: 'asalli-tort', cat: 'shirinlik', name: 'Asalli tort', desc: 'Yupqa asal qatlamlari va krem', price: 28000, img: 'asalli-tort' },
  { id: 'makaron', cat: 'shirinlik', name: 'Makaron', desc: 'Bodomli, rangli. 5 dona', price: 30000, img: 'makaron' },
  { id: 'tiramisu', cat: 'shirinlik', name: 'Tiramisu', desc: 'Maskarpone, espresso, kakao', price: 36000, img: 'tiramisu' },
];

/** Bosh sahifadagi «Shogirt tanlovi» lentasi */
export const featured = ['karamel-latte', 'burger', 'san-sebastyan', 'matcha-latte', 'somsa', 'brauni'];

export const byId = new Map(products.map((p) => [p.id, p]));

export const som = (n) => `${String(n).replace(/\B(?=(\d{3})+$)/g, ' ')} soʻm`;

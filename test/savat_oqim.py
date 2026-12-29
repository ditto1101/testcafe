"""Savat: `oqim` (bo'sh → qo'shish → ± → istak → sudrash → forma → 503 → qabul) va `fon` (faqat ichimlik — bar, boshqasi ham bo'lsa — restoran zali), `ortga` (ortga tugmalari), kompyuter va telefonda parallel.
Avval `npm run build && npm start`, keyin: python3 test/savat_oqim.py chromium|webkit   (pip: playwright; WebKit yo'li — WEBKIT_PATH)."""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
eng=sys.argv[1]; B=os.environ.get('SAYT','http://127.0.0.1:8131/'); bad=[]; n=0
VP={'d':dict(viewport={'width':1440,'height':900}),'m':dict(viewport={'width':390,'height':844},has_touch=True)}
async def start(br,name,p):
    """Yangi oyna: ok() — tekshiruv, api — soxta buyurtma serveri"""
    global n; tag=f'{eng} {name} {p}'
    def ok(c,m,x=''):
        global n; n+=1
        if not c: bad.append(f'{tag}: {m} {x}')
    c=await br.new_context(**VP[p]); pg=await c.new_page(); pg.set_default_timeout(7000); pg.on('pageerror',lambda e:bad.append(f'{tag} JS: {e}')); pg.on('requestfailed',lambda q:bad.append(f'{tag} yuklanmadi: {q.url}') if '/assets/' in q.url and 'ABORT' not in str(q.failure).upper() and 'cancel' not in str(q.failure).lower() else None)
    sent=[]; mode={'r':'fail'}
    async def api(r):
        sent.append(json.loads(r.request.post_data)); await (r.fulfill(status=503,json={'error':'no_chat'}) if mode['r']=='fail' else r.fulfill(json={'ok':True,'no':5,'total':1}))
    await pg.route('**/api/order',api); return c,pg,ok,sent,mode,tag
OPENED="document.querySelector('.scene').open"
async def oqim(br,p):
    c,pg,ok,sent,mode,tag=await start(br,'oqim',p); T=pg.wait_for_timeout; q=lambda i: pg.evaluate("i=>(JSON.parse(localStorage.getItem('shogirt-savat')||'{}'))[i]||0",i); its=lambda: pg.locator('.it:not(.is-gone)').count()
    try:
        await pg.goto(f'{B}menu.html'); await T(700)
        # bo'sh savat
        await pg.click('.cartbtn'); await T(1500); ok(await pg.locator('.scene__empty h2').is_visible(),"bo'sh sahna ko'rinadi"); ok(not await pg.locator('.paper').is_visible(),"bo'shda qog'oz yo'q")
        await pg.click('.scene__quick button >> nth=1'); await T(1500); ok(await q('kruassan')==1,'tez tanlov'); ok(await its()==1,'tez tanlov barda')
        await pg.click('.scene__x'); await T(1000); ok(not await pg.evaluate(OPENED),'yopildi')
        # menyudan qo'shish
        for i in ('karamel-latte','kapuchino','burger','kruassan'): await pg.locator(f"[data-product='{i}'] .qty__plus").click(); await T(250)
        await pg.locator("[data-product='karamel-latte'] .qty__plus").click(); await T(1100)
        if p=='m':
            await pg.locator("[data-product='karamel-latte'] .qty__plus").click(); await T(560); f=await pg.evaluate("(()=>{const r=document.querySelector('.fly')?.getBoundingClientRect();return r?[r.x+r.width/2,r.y+r.height/2]:null})()"); ok(f and f[1]>500,'rasm peshtaxtaga uchadi',f); await T(500); await pg.locator("[data-product='karamel-latte'] .qty__minus").click(); await T(300)
        await pg.locator('.ledge').click(); await T(2600)
        ok(await its()==4,'4 xil mahsulot sahnada',await its()); tot=await pg.locator('.paper__sum output').inner_text()
        exp=32*2+26+48+18*2; ok(tot.replace('\xa0',' ').startswith(f'{exp} 000'),'jami',(tot,exp))
        # sahna ekran ichida, mahsulotlar joyida
        r=await pg.evaluate("[...document.querySelectorAll('.it:not(.is-gone) .it__b')].map(e=>{const b=e.getBoundingClientRect();return [b.left,b.right,b.top,b.bottom,innerWidth,innerHeight]})"); ok(all(a[0]>-12 and a[1]<a[4]+12 and a[3]<a[5]-20 for a in r),'mahsulot ekrandan chiqqan',r)
        ok(await pg.evaluate("document.documentElement.scrollWidth<=innerWidth"),'gorizontal scroll')
        await pg.locator(".it[data-id='burger'] .it__b").click(); await T(500); await pg.locator('.insp .qty__plus').click(); await T(900); ok(await q('burger')==2,'barda +'); ok(await pg.locator(".it[data-id='burger'] .u").count()==2,"ikkinchi burger qo'yildi")
        for _ in range(2): await pg.locator('.insp .qty__minus').click(); await T(350)
        await T(900); ok(await q('burger')==0,"0 bo'lsa o'chadi"); ok(await its()==3,"sahnadan ketdi",await its()); ok(await pg.locator('.pl.is-in').count()==3,'chekdan ketdi')
        # istak
        await pg.locator(".it[data-id='karamel-latte'] .it__b").click(position={'x':20,'y':50}); await T(600); await pg.locator(".insp label:has-text('Muzsiz')").click(); await pg.locator('.insp .qty__plus').click(); await T(300); ok(await q('karamel-latte')==3,'sozlamada +')
        await pg.keyboard.press('Escape'); await T(400); ok(await pg.locator('.insp.is-on').count()==0,'Escape sozlamani yopadi'); ok(await pg.evaluate(OPENED),'savat ochiq qoldi')
        ok('Muz: muzsiz' in await pg.locator(".pl:has-text('karamel')").text_content(),'istak chekda')
        # sudrash
        if p=='d':
            e=pg.locator(".it[data-id='kruassan'] .it__b"); a=await e.bounding_box(); await pg.mouse.move(a['x']+a['width']/2,a['y']+a['height']*.7); await pg.mouse.down(); await pg.mouse.move(a['x']+a['width']/2-40,a['y']+a['height']*.7+20,steps=6); await pg.mouse.up(); await T(900); ok(await pg.locator('.insp.is-on').count()==0,'sudraganda sozlama ochilmaydi')
        # forma
        await pg.click('.paper__cta'); await T(1100); ok(await pg.evaluate("document.activeElement.name")=='name','fokus ismda'); await pg.click('.form .go'); await T(300); ok(await pg.locator('.field.is-bad').count()==2,'2 xato'); ok(await pg.evaluate("getComputedStyle(document.querySelector('.field__e')).color")=='rgb(179, 21, 27)','xato qizil'); ok(not sent,'xato bilan yuborilmaydi')
        await pg.fill('#f-name','Aziza'); await pg.locator('#f-phone').press_sequentially('901234567'); ok(await pg.input_value('#f-phone')=='90 123 45 67','telefon niqobi'); await pg.click('.form .go'); await T(600); ok('Savatingiz saqlanib' in await pg.locator('.form__err').inner_text(),'503 xabari'); ok(await q('kapuchino')==1,'503 da savat joyida')
        box=await pg.locator('.paper').bounding_box(); ok(box['y']>=0 and box['y']+box['height']<=VP[p]['viewport']['height']+1,'forma ekranga sig\'adi',box)
        mode['r']='ok'; await pg.click('.form .go'); await T(2600); ok(sent[-1]['items'].get('karamel-latte')==3 and sent[-1]['options'].get('karamel-latte')=={'muz':'Muzsiz'} and sent[-1]['phone']=='+998901234567','yuborilgan maʼlumot',sent[-1]); ok(sent[0]['key']==sent[-1]['key'],'takrorda kalit bir xil')
        ok('Rahmat, Aziza' in await pg.locator('.done h2').inner_text(),'rahmat'); ok(await q('kapuchino')==0,'savat tozalandi'); await pg.click('[data-finish]'); await T(1200); ok(not await pg.evaluate(OPENED),'yakunda yopildi')
        # qayta ochish: toza holat
        await pg.click('.cartbtn'); await T(1500); ok(await pg.locator('.scene__empty h2').is_visible(),'qayta ochilganda bo\'sh'); await pg.keyboard.press('Escape'); await T(1000); ok(not await pg.evaluate(OPENED),'Escape yopadi')
    except Exception as e: bad.append(f'{tag} TOʻXTADI: {str(e)[:260]}')
    await c.close()
SIZES={'d':[(1920,1080),(2560,1080),(1024,700),(1440,900)],'m':[(320,568),(844,390),(820,1180),(390,844)]}
async def fon(br,p):
    c,pg,ok,sent,mode,tag=await start(br,'fon',p); mode['r']='ok'; T=pg.wait_for_timeout
    async def place(want,m):
        r=await pg.evaluate("(()=>{const o=s=>+getComputedStyle(document.querySelector(s)).opacity,i=document.querySelector('.hall img');return [document.querySelector('.scene').dataset.place,o('.hall'),i.complete&&i.naturalWidth>0,document.querySelector('.bar-back > img').naturalWidth>0]})()"); on=want=='zal'; ok(r[0]==want and abs(r[1]-on)<.02 and (r[2] or not on) and r[3],f'fon {want}: {m}',r)
    async def opened(items,wait=2200):
        await pg.evaluate("s=>localStorage.setItem('shogirt-savat',s)",json.dumps(items)); await pg.reload(); await T(700); await pg.locator('.ledge').click(); await T(wait)
    try:
        await pg.goto(f'{B}menu.html?savat=1'); await pg.evaluate("localStorage.setItem('shogirt-savat-turi','patnis')") # eski variantlardan qolgan havola va tanlov ta'sir qilmaydi
        await opened({'karamel-latte':1,'kok-choy':2}); await place('bar','faqat ichimlik'); ok(await pg.locator('.vsw, .tray, .leaves, .tag').count()==0,'eski variantlar yo\'q')
        await opened({'limonad':1,'somsa':1,'makaron':1}); await place('zal','taom va shirinlik')
        for w,h in SIZES[p]: # surat peshtaxta orqasini har qanday ekranda to'liq yopadi
            await pg.set_viewport_size({'width':w,'height':h}); await T(2100); g=await pg.evaluate("(()=>{const a=document.querySelector('.bar-back').getBoundingClientRect(),b=document.querySelector('.hall img').getBoundingClientRect();return [b.left-a.left,b.top-a.top,a.right-b.right,a.bottom-b.bottom,b.width/b.height,a.height]})()"); ok(max(g[:4])<=.6 and g[5]>100,f'{w}×{h} bo\'sh joy',g)
        async def remove(i): # oldidagi mahsulot to'smagan joyidan bosamiz
            x,y=await pg.evaluate("i=>{const e=document.querySelector(`.it[data-id='${i}'] .it__b`),r=e.getBoundingClientRect();for(const v of [.5,.7,.3])for(let u=.1;u<1;u+=.1){const x=r.x+r.width*u,y=r.y+r.height*v;if(e.contains(document.elementFromPoint(x,y)))return [x,y]}return [0,0]}",i); await pg.mouse.click(x,y); await T(500); await pg.click('.insp__rm'); await T(1500)
        await remove('somsa'); await place('zal','shirinlik qoldi'); await remove('makaron'); await place('bar','oxirgi taom olindi')
        await remove('limonad'); await place('bar',"savat bo'sh"); await pg.click('.scene__quick button >> nth=1'); await T(1500); await place('zal','tez tanlovdan kruassan')
        await pg.click('.paper__cta'); await T(1000); await pg.fill('#f-name','Aziza'); await pg.fill('#f-phone','901234567'); await pg.click('.form .go'); await T(2600); ok(await pg.locator('.done h2').is_visible(),'qabul qilindi'); await place('zal','«Rahmat» paytida almashmaydi')
        await pg.click('[data-finish]'); await T(1200); await pg.click('.cartbtn'); await T(1500); await place('bar','yangi buyurtmada')
    except Exception as e: bad.append(f'{tag} TOʻXTADI: {str(e)[:260]}')
    await c.close()
async def ortga(br,p):
    c,pg,ok,sent,mode,tag=await start(br,'ortga',p); mode['r']='ok'; T=pg.wait_for_timeout; page=lambda: pg.url.split('/')[-1].split('#')[0].split('?')[0] or 'index.html'
    try:
        # menyu sahifasi: tugma har qanday kenglikda ko'rinadi, qo'shnilariga tegmaydi, kategoriyalar o'rtada
        await pg.goto(f'{B}menu.html#taom'); await T(900)
        for w in ((1920,1440,1101,1024,900,761) if p=='d' else (760,430,390,360,320)):
            await pg.set_viewport_size({'width':w,'height':844}); await T(500)
            g=await pg.evaluate("(()=>{const r=s=>{const b=document.querySelector(s).getBoundingClientRect();return [b.left,b.top,b.right,b.bottom]};const b=r('.back'),e=document.elementFromPoint((b[0]+b[2])/2,(b[1]+b[3])/2);return {b,l:r('.logo'),t:r('.tabs'),c:r('.cartbtn'),hit:!!e.closest('.back'),w:innerWidth,sw:document.documentElement.scrollWidth}})()"); b,l,t,k=g['b'],g['l'],g['t'],g['c']
            ok(g['hit'] and b[0]>=0 and b[2]-b[0]>=44 and b[3]-b[1]>=44,f'{w}: ortga tugmasi',g); ok(b[2]<=l[0] and l[2]<=k[0]-4 and k[2]<=w and g['sw']<=w,f'{w}: tepa panel sig\'adi',g)
            if w>760: ok(l[2]+8<=t[0] and t[2]+8<=k[0] and abs((t[0]+t[2])/2-w/2)<=8,f'{w}: kategoriyalar o\'rtada',g)
        await pg.set_viewport_size(VP[p]['viewport']); await T(300); await pg.click('.back'); await pg.wait_for_url('**/index.html'); ok(page()=='index.html','menyudan bosh sahifaga',pg.url)
        # bosh sahifadan ochilgan savat: ortga — o'sha sahifaga, bo'sh savatdan — menyuga
        await T(900); await pg.click('.cartbtn'); await T(1500); ok('Ortga' in await pg.locator('.scene__x').get_attribute('aria-label'),'savatda «Ortga»'); ok(await pg.locator('.scene__x').text_content()=='Ortga','tugma matni'); await pg.click('.scene__x'); await T(1000); ok(not await pg.evaluate(OPENED) and page()=='index.html','bosh sahifaga qaytdi',pg.url)
        await pg.click('.cartbtn'); await T(1500); await pg.locator('.scene__menu').click(); await pg.wait_for_url('**/menu.html'); await T(900); ok(page()=='menu.html','bo\'sh savatdan menyuga',pg.url)
        await pg.click('.cartbtn'); await T(1500); ok(await pg.locator('.scene__x').text_content()=='Menyuga','menyuda «Menyuga»'); await pg.locator('.scene__menu').click(); await T(1000); ok(not await pg.evaluate(OPENED) and page()=='menu.html','menyuda savat yopiladi',pg.url)
        # formadan chekka, yakundan bosh sahifaga
        await pg.evaluate("localStorage.setItem('shogirt-savat','{\"limonad\":1}')"); await pg.goto(f'{B}index.html'); await T(900); await pg.locator('.ledge').click(); await T(2000); await pg.click('.paper__cta'); await T(1000); await pg.click('.paper__back'); await T(1000); ok(await pg.locator('.paper').get_attribute('data-step')=='rest' and await pg.evaluate(OPENED),'formadan chekka qaytadi')
        await pg.click('.paper__cta'); await T(1000); await pg.fill('#f-name','Aziza'); await pg.fill('#f-phone','901234567'); await pg.click('.form .go'); await T(2600); ok(await pg.locator('[data-finish]').inner_text()=='Bosh sahifaga qaytish','yakuniy tugma'); await pg.click('[data-finish]'); await T(1200); ok(not await pg.evaluate(OPENED) and page()=='index.html','yakundan bosh sahifaga',pg.url)
    except Exception as e: bad.append(f'{tag} TOʻXTADI: {str(e)[:260]}')
    await c.close()
async def main():
    async with async_playwright() as pw:
        o=({'executable_path':os.environ['WEBKIT_PATH']} if 'WEBKIT_PATH' in os.environ else {}) if eng=='webkit' else {'args':['--use-angle=metal']}
        br=await getattr(pw,eng).launch(**o); await asyncio.gather(*[f(br,p) for f in (oqim,fon,ortga) for p in 'dm']); await br.close()
asyncio.run(main()); print(eng,n,'tekshiruv,',len(bad),'xato'); [print(' ✖',b) for b in bad]; sys.exit(bool(bad))

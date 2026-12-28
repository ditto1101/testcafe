"""Savat oqimi (bo'sh → qo'shish → ± → istak → sudrash → variant → forma → 503 → qabul), 3 variant × 2 ekran parallel.
Avval `npm run build && npm start`, keyin: python3 test/savat_oqim.py chromium|webkit   (pip: playwright; WebKit yo'li — WEBKIT_PATH)."""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
eng=sys.argv[1]; B=os.environ.get('SAYT','http://127.0.0.1:8131/'); bad=[]; n=0
VP={'d':dict(viewport={'width':1440,'height':900}),'m':dict(viewport={'width':390,'height':844},has_touch=True)}
async def run(br,v,p):
    global n; tag=f'{eng} {v}{p}'; log=[]
    def ok(c,m,x=''):
        global n; n+=1
        if not c: bad.append(f'{tag}: {m} {x}')
    c=await br.new_context(**VP[p]); pg=await c.new_page(); pg.set_default_timeout(7000); pg.on('pageerror',lambda e:bad.append(f'{tag} JS: {e}'))
    sent=[]; mode={'r':'fail'}
    async def api(r):
        sent.append(json.loads(r.request.post_data)); await (r.fulfill(status=503,json={'error':'no_chat'}) if mode['r']=='fail' else r.fulfill(json={'ok':True,'no':5,'total':1}))
    await pg.route('**/api/order',api); T=pg.wait_for_timeout; q=lambda i: pg.evaluate("i=>(JSON.parse(localStorage.getItem('shogirt-savat')||'{}'))[i]||0",i); its=lambda: pg.locator('.it:not(.is-gone)').count()
    try:
        await pg.goto(f'{B}menu.html?savat={v}'); await T(700)
        # bo'sh savat
        await pg.click('.cartbtn'); await T(1500); ok(await pg.locator('.scene__empty h2').is_visible(),"bo'sh sahna ko'rinadi"); ok(not await pg.locator('.paper').is_visible(),"bo'shda qog'oz yo'q")
        if v=='3': await pg.click('.scene__quick button >> nth=1'); await T(1500); ok(await q('kruassan')==1,'tez tanlov'); ok(await its()==1,'tez tanlov barda')
        await pg.click('.scene__x'); await T(1000); ok(not await pg.evaluate("document.querySelector('.scene').open"),'yopildi')
        # menyudan qo'shish
        for i in ('karamel-latte','kapuchino','burger','kruassan'): await pg.locator(f"[data-product='{i}'] .qty__plus").click(); await T(250)
        await pg.locator("[data-product='karamel-latte'] .qty__plus").click(); await T(1100)
        if v=='3' and p=='m':
            await pg.locator("[data-product='karamel-latte'] .qty__plus").click(); await T(560); f=await pg.evaluate("(()=>{const r=document.querySelector('.fly')?.getBoundingClientRect();return r?[r.x+r.width/2,r.y+r.height/2]:null})()"); ok(f and f[1]>500,'rasm peshtaxtaga uchadi',f); await T(500); await pg.locator("[data-product='karamel-latte'] .qty__minus").click(); await T(300)
        op=pg.locator('.ledge') if v=='3' else (pg.locator('.dock') if p=='m' else pg.locator('.cartbtn')); await op.click(); await T(2600)
        ok(await its()==4,'4 xil mahsulot sahnada',await its()); tot=await pg.locator('.paper__sum output').inner_text()
        exp=32*2+26+48+18*(2 if v=='3' else 1); ok(tot.replace('\xa0',' ').startswith(f'{exp} 000'),'jami',(tot,exp))
        # sahna ekran ichida, mahsulotlar joyida
        r=await pg.evaluate("[...document.querySelectorAll('.it:not(.is-gone)')].map(e=>{const b=e.querySelector('.it__b').getBoundingClientRect(),t=e.querySelector('.tag')?.getBoundingClientRect();return [Math.min(b.left,t?.left??9e9),Math.max(b.right,t?.right??0),b.top,b.bottom,innerWidth,innerHeight]})"); ok(all(a[0]>-12 and a[1]<a[4]+12 and a[3]<a[5]-20 for a in r),'mahsulot ekrandan chiqqan',r)
        ok(await pg.evaluate("document.documentElement.scrollWidth<=innerWidth"),'gorizontal scroll')
        if v=='1':
            t=await pg.locator(".it[data-id='burger'] .tag").inner_text(); ok('Chizburger' in t and '48 000' in t and '1' in t,'yorliq',t)
            tr=await pg.evaluate("[...document.querySelectorAll('.tag')].map(t=>{const a=t.getBoundingClientRect(),b=t.querySelector('.qty').getBoundingClientRect(),s=t.querySelector('.tag__t span').getBoundingClientRect();return [a.right-b.right,b.left-s.right]})"); ok(all(x[0]>=3 and x[1]>=0 for x in tr),'tugma yorliqdan chiqqan',tr)
            await pg.locator(".it[data-id='burger'] .qty__plus").click(); await T(900); ok(await q('burger')==2,'stolda +'); ok(await pg.locator(".it[data-id='burger'] .u").count()==2,'ikkinchi burger qo\'yildi')
            for _ in range(2): await pg.locator(".it[data-id='burger'] .qty__minus").click(); await T(350)
        elif v=='2' and p=='d':
            await pg.locator(".pl:has-text('Chizburger') .qty__minus").click()
        else:
            await pg.locator(".it[data-id='burger'] .it__b").click(); await T(500); await pg.click('.insp__rm')
        await T(900); ok(await q('burger')==0,"0 bo'lsa o'chadi"); ok(await its()==3,"sahnadan ketdi",await its()); ok(await pg.locator('.pl.is-in').count()==3,'chekdan ketdi')
        # istak
        await pg.locator(".it[data-id='karamel-latte'] .it__b").click(position={'x':20,'y':50}); await T(600); await pg.locator(".insp label:has-text('Muzsiz')").click(); await pg.locator('.insp .qty__plus').click(); await T(300); ok(await q('karamel-latte')==3,'sozlamada +')
        await pg.keyboard.press('Escape'); await T(400); ok(await pg.locator('.insp.is-on').count()==0,'Escape sozlamani yopadi'); ok(await pg.evaluate("document.querySelector('.scene').open"),'savat ochiq qoldi')
        ok('Muz: muzsiz' in await pg.locator(".pl:has-text('karamel')").text_content(),'istak chekda')
        # sudrash
        if p=='d':
            e=pg.locator(".it[data-id='kruassan'] .it__b"); a=await e.bounding_box(); await pg.mouse.move(a['x']+a['width']/2,a['y']+a['height']*.7); await pg.mouse.down(); await pg.mouse.move(a['x']+a['width']/2-40,a['y']+a['height']*.7+20,steps=6); await pg.mouse.up(); await T(900); ok(await pg.locator('.insp.is-on').count()==0,'sudraganda sozlama ochilmaydi')
        # variant almashadi, savat saqlanadi
        nx=str(int(v)%3+1); await pg.click(f'.vsw button >> nth={int(nx)-1}'); await T(1900); ok(await its()==3,'boshqa variantda ham 3 ta'); await pg.click(f'.vsw button >> nth={int(v)-1}'); await T(1900); ok(await its()==3,'qaytganda 3 ta')
        # forma
        await pg.click('.paper__cta'); await T(1100); ok(await pg.evaluate("document.activeElement.name")=='name','fokus ismda'); await pg.click('.form .go'); await T(300); ok(await pg.locator('.field.is-bad').count()==2,'2 xato'); ok(await pg.evaluate("getComputedStyle(document.querySelector('.field__e')).color")=='rgb(179, 21, 27)','xato qizil'); ok(not sent,'xato bilan yuborilmaydi')
        await pg.fill('#f-name','Aziza'); await pg.locator('#f-phone').press_sequentially('901234567'); ok(await pg.input_value('#f-phone')=='90 123 45 67','telefon niqobi'); await pg.click('.form .go'); await T(600); ok('Savatingiz saqlanib' in await pg.locator('.form__err').inner_text(),'503 xabari'); ok(await q('kapuchino')==1,'503 da savat joyida')
        box=await pg.locator('.paper').bounding_box(); ok(box['y']>=0 and box['y']+box['height']<=VP[p]['viewport']['height']+1,'forma ekranga sig\'adi',box)
        mode['r']='ok'; await pg.click('.form .go'); await T(2600); ok(sent[-1]['items'].get('karamel-latte')==3 and sent[-1]['options'].get('karamel-latte')=={'muz':'Muzsiz'} and sent[-1]['phone']=='+998901234567','yuborilgan maʼlumot',sent[-1]); ok(sent[0]['key']==sent[-1]['key'],'takrorda kalit bir xil')
        ok('Rahmat, Aziza' in await pg.locator('.done h2').inner_text(),'rahmat'); ok(await q('kapuchino')==0,'savat tozalandi'); await pg.click('[data-finish]'); await T(1200); ok(not await pg.evaluate("document.querySelector('.scene').open"),'yakunda yopildi')
        # qayta ochish: toza holat
        await pg.click('.cartbtn'); await T(1500); ok(await pg.locator('.scene__empty h2').is_visible(),'qayta ochilganda bo\'sh'); await pg.keyboard.press('Escape'); await T(1000); ok(not await pg.evaluate("document.querySelector('.scene').open"),'Escape yopadi')
    except Exception as e: bad.append(f'{tag} TOʻXTADI: {str(e)[:260]}')
    await c.close()
async def main():
    async with async_playwright() as pw:
        o=({'executable_path':os.environ['WEBKIT_PATH']} if 'WEBKIT_PATH' in os.environ else {}) if eng=='webkit' else {'args':['--use-angle=metal']}
        br=await getattr(pw,eng).launch(**o); await asyncio.gather(*[run(br,v,p) for v in '123' for p in 'dm']); await br.close()
asyncio.run(main()); print(eng,n,'tekshiruv,',len(bad),'xato'); [print(' ✖',b) for b in bad]; sys.exit(bool(bad))

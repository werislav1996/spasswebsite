"""Echte DOM-Ereignisse, CDP-Finger und simuliertes Standardpad in Chrome.

Nur dieser Server setzt den Ausgangsort und ersetzt die Bildschleife durch
kontrollierte Takte. Bedienlogik, Funktionswahl, Tür und Waffen sind die des Spiels.
"""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from time import time
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import Handler, GAME
from bedienung7 import PAD

HILFE = """
window.probe=async(art)=>{
 const {makeGun,commitConfig}=await import('./weapons.js')
 const {config}=await import('./ausruestung.js')
 const {karte}=await import('./swiss-karte.js')
 const {face}=await import('./space.js')
 const tuer=art==='villa'||art==='normal'
 const modul=['werfer','repetier','automatik'].includes(art)?art:null
 const swiss=tuer||art==='loot'||art==='lift'
 const q=swiss?newGame(false,art==='lift'?'swiss08':'swiss04'):newGame(art==='kampf'?'combat':true)
 if(tuer){
  const m=karte('swiss04'),d=m.doors.find(a=>art==='villa'?a.storm:a.to==='Gästezimmer')
  const r=m.rooms.find(a=>a.name===d.from&&a.y<d.y&&a.y>d.y-3)
  const p={x:d.x,y:r.y,z:d.z}
  if(d.w>d.d)p.z+=Math.sign(r.z-d.z)*1.22
  else p.x+=Math.sign(r.x-d.x)*1.22
  Object.assign(q.p,p,{yaw:face(p,d)})
  window.tuer=d.id
  for(const e of q.enemies)e.stun=30
 }else if(art==='lift'){
  const {achse,fahrzeugMasse}=await import('./swiss-fuhrpark.js')
  const v=q.sw.ride.flotte.find(v=>v.id==='lift'),p=achse(v,-fahrzeugMasse(v.kind).w/2-.94,.25)
  Object.assign(q.p,p,{yaw:face(p,v),pitch:-.154})
 }else if(art==='loot'){
  q.enemies[0].drop={x:q.p.x,y:q.p.y+.12,z:q.p.z-.8,gun:makeGun('eagle')}
 }else{
  const w=q.w,g=makeGun(modul||art==='kampf'?'sg550':art||'sg550')
  w.slots[1]=g;w.slot=1
  if((!art||art==='kampf'||modul)&&!commitConfig(w,{...config(g),magazine:'drum',support:modul||'werfer',optic:'holo',laser:'on',muzzle:'suppressor',fireMode:'burst'},0,()=>{},undefined,modul?'normal':'fire'))throw Error('Montage')
 }
 begin(q,false)
 pad.poll(performance.now());resize()
 return takt(swiss?1:360)
}
window.padTaste=(werte,zeit)=>{
 virtualPad.buttons.forEach((v,n)=>{v.pressed=werte.includes(n);v.value=+v.pressed})
 pad.poll(zeit)
 return takt(1)
}
window.takt=(n)=>{
 for(let k=0;k<n&&s.mode==='play';k++){
  const i=pad.merge(controls.sample(Infinity),s,dt)
  if(aktionsmenü(i))break
  step(s,i,dt,emit)
 }
 if(s.mode==='play'){previous=null;lag=dt;render(Math.min(.05,n*dt))}
 const w=s.w,g=w.slots[w.slot],a=g.under
 return {t:s.t,mode:s.mode,gun:g.id,mag:g.mag,fire:g.fireMode,active:a?.active,mun:a?.selected,load:a?.rounds,shots:w.serial,
  wechselt:!!w.switchUnder,laser:g.laser,aim:w.aim,z:s.p.z,yaw:s.p.yaw,griff:s.sw?.griff?.t,art:s.sw?.doors[window.tuer]?.art,
  seat:s.sw?.seat,open:s.sw?.doors[window.tuer]?.ziel,breach:s.sw?.breach,energie:s.energy}
}
window.weg=()=>{s.p.x+=10}
"""
class Probe(Handler):
    def do_GET(self):
        if self.path!='/fehldruck/main.js':
            return super().do_GET()
        src=(GAME/'main.js').read_text('utf8').replace('requestAnimationFrame(animate)','void 0')
        assert src.count('resize();menu()')==1
        data=src.replace('resize();menu()',HILFE+'\nresize();menu()').encode()
        self.send_response(200)
        self.send_header('Content-Type','text/javascript; charset=utf-8')
        self.send_header('Content-Length',str(len(data)))
        self.end_headers()
        self.wfile.write(data)

GRÖSSEN=[(640,360),(844,390),(932,430),(390,844)]
def prüfen(browser,url,dest):
    page=browser.new_page(viewport={'width':844,'height':390},is_mobile=True,has_touch=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.add_init_script(PAD)
    page.goto(url)
    page.wait_for_selector('#swissman:visible',timeout=65000)
    page.set_default_timeout(8500)
    cdp=page.context.new_cdp_session(page)
    def taste(k):
        return f'#touch > [data-key="{k}"]'
    def tick(n=1):
        return page.evaluate('n=>takt(n)',n)
    def start(art=None):
        return page.evaluate('probe',art)
    def pad(t,*keys):
        return page.evaluate('a=>padTaste(...a)',[keys,t])
    def hit(k):
        r=page.locator(k if k.startswith('#') else taste(k)).bounding_box()
        assert r,k
        return r['x']+r['width']/2,r['y']+r['height']/2
    def fingers(kind,*xy,stamp=None):
        points=[dict(x=x,y=y,id=i+1,radiusX=3,radiusY=3) for i,(x,y) in enumerate(xy)]
        cmd={'type':'touch'+kind,'touchPoints':points}
        if stamp is not None:
            cmd['timestamp']=stamp
        cdp.send('Input.dispatchTouchEvent',cmd)
    def gesture(ms):
        # CDP-Zeitstempel verhindern, dass die parallele GPU-Last einen 299-ms-Tipp verlängert.
        p=hit('alt')
        t=time()
        fingers('Start',p,stamp=t)
        fingers('End',stamp=t+ms/1000)
    def tap(key,n=1):
        page.tap(taste(key))
        return tick(n)
    def shot(name):
        if dest:
            dest.mkdir(parents=True,exist_ok=True)
            page.screenshot(path=dest/(name+'.jpg'),quality=90)
    def sicht():
        return page.evaluate("""()=>[...document.querySelectorAll('#touch>button:not([hidden])')].map(b=>{
         const r=b.getBoundingClientRect(),mitte=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
         return [b.dataset.key,r.x,r.y,r.width,r.height,b.contains(mitte),b.getAttribute('aria-label')]
        })""")
    def prüfe(w,h):
        buttons=sicht()
        for i,(k,x,y,a,b,oben,name) in enumerate(buttons):
            assert oben and name and x>=-.1 and y>=-.1 and x+a<=w+.1 and y+b<=h+.1 and a>=43.9,(k,w,h,buttons)
            for j,u,v,c,d,*_ in buttons[:i]:
                assert x+a<=u+.1 or u+c<=x+.1 or y+b<=v+.1 or v+d<=y+.1,(k,j,w,h,buttons)
        return [k for k,*_ in buttons]
    def resize(w,h):
        page.set_viewport_size(dict(width=w,height=h))
        page.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
        tick(2)
    def wheel():
        fingers('Start',hit('swap'))
        page.wait_for_selector('#weaponWheel:visible')
        fingers('End')
        assert page.is_visible('#radleiste')
    def taprad(key,n=1):
        page.tap('[data-rad='+key+']')
        return tick(n)
    try:
        page.tap('#options')
        page.tap('#editLayout')
        assert page.input_value('#touchProfil')=='kompakt'
        page.select_option('#touchProfil','experte')
        page.select_option('#touchTaste','alt')
        page.locator('#touchDeckung').evaluate("e=>{e.value=65;e.dispatchEvent(new Event('input'))}")
        assert page.locator(taste('alt')).evaluate("e=>getComputedStyle(e).opacity")=='0.65'
        page.tap('#layoutCancel')
        assert page.evaluate("localStorage.getItem('nassfutter.fehldruck.touch.v1')")==None
        page.tap('#close')
        assert start()['fire']=='burst'
        for w,h in GRÖSSEN:
            resize(w,h)
            keys=prüfe(w,h)
            assert set(keys)=={'grenade','fire','aim','swap','reload','jump','crouch','alt'},keys
            shot(f'kompakt-{w}')
            wheel()
            assert page.locator('#sectors [data-weapon]').count()==8
            assert set(page.locator('[data-rad]').evaluate_all('els=>els.map(x=>x.dataset.rad)'))=={'alt','under','load','underLoad','laser','silencer','melee'}
            bad=page.locator('#radleiste button,#inspect,#umbauen,#waffengruppen button').evaluate_all("""arr=>arr.filter(b=>{
             const r=b.getBoundingClientRect()
             return r.y<0||r.x<0||r.x+r.width>innerWidth+.1||r.y+r.height>innerHeight+.1||
              !b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
            }).map(b=>b.innerText)""")
            assert not bad,(w,h,bad)
            shot(f'rad-{w}')
            if w==390:
                sichtbar=[]
                for blatt in range(14):
                    sektoren=page.locator('#sectors [data-weapon]').evaluate_all('els=>els.map(x=>x.dataset.weapon)')
                    assert 4<=len(sektoren)<=8 and not set(sichtbar).intersection(sektoren)
                    sichtbar.extend(sektoren)
                    page.tap('#waffengruppen [data-page="1"]')
                assert len(sichtbar)==112 and 'dual' not in sichtbar and {'mg42','hs10','w1887','rpd'} <= set(sichtbar)
                assert page.locator('#sectors [data-weapon=sg550]').count()==1
            fingers('Start',hit('#dial'));fingers('End')
            assert page.is_hidden('#weaponWheel') and tick()['shots']==0
        print('Kompakt, acht sichtbare Tasten mit Werfer, Radoptionen und Abbruch',GRÖSSEN,flush=True)
        resize(844,390)
        wheel();assert taprad('laser',270)['laser']=='none'
        wheel();assert taprad('under',55)['active']
        wheel();assert taprad('under',55)['active']==False
        gesture(295)
        q=tick(48)
        assert q['active'] and q['fire']=='burst' and q['mag']==20,q
        gesture(305)
        assert tick()['mode']=='paused' and page.is_visible('#unterwahl')
        page.tap('[data-sorte=gas]');shot('munitionswahl')
        page.tap('#unterwahl [data-back]')
        assert tick(55)['mun']=='fire'
        gesture(311);tick()
        page.tap('[data-sorte=gas]');page.tap('#unterwahl .red')
        q=tick(46);assert q['mun']=='gas' and q['load']==['normal'] and q['active'],q
        q=tap('reload',240);assert q['load']==['gas'] and q['active'],q
        assert tap('alt',53)['active']==False
        fingers('Start',hit('alt'));page.wait_for_timeout(346);fingers('End')
        q=tick(40);assert not q['active'] and q['fire']=='single',q
        fingers('Start',hit('swap'));page.wait_for_selector('#weaponWheel:visible');fingers('Cancel')
        assert page.is_hidden('#weaponWheel')
        print('Radumbau, Umschalten, Halten, Wahl bestätigen und verwerfen, keine Doppelauslösung',flush=True)
        start()
        pad(0)
        pad(100,5);q=pad(399);q=tick(30)
        assert q['fire']=='single' and not q['active'],q
        pad(500,5);q=pad(801,5);q=pad(815);q=tick(50)
        assert q['active'] and q['fire']=='single',q
        pad(1000,5);q=pad(1200)
        assert q['mode']=='paused' and page.is_visible('#unterwahl')
        pad(1250);pad(1260,13);pad(1270);q=pad(1280,0);pad(1300)
        assert q['mun']=='normal' and q['active'],q
        pad(1500,7);q=pad(1530);q=tick(15)
        assert q['shots']==1 and q['active'] and q['mag']==20,q
        pad(1600,2);pad(1630);q=tick(285)
        assert q['active'] and q['load']==['normal'],q
        print('Standardpad RB 299/301 ms, A bestätigen, RT feuern und X nachladen',flush=True)
        for modul,ladung,kap,schüsse in [('werfer','fire',1,1),('repetier','explosive',3,1),('automatik','explosive',4,4)]:
            start(modul)
            pad(2000)
            pad(2050,5);pad(2360,5);pad(2370)
            assert tick(48)['active']
            pad(2500,5);q=pad(2640)
            assert q['mode']=='paused' and page.is_visible('#unterwahl')
            pad(2650);pad(2680,12);pad(2710);pad(2760,0);q=pad(2800)
            assert q['mun']==ladung and q['active'],(modul,q)
            pad(2860,2);pad(2900)
            q=tick(320);assert q['load']==[ladung]*kap and q['mag']==20,(modul,q)
            pad(3000,6);tick(65)
            pad(3570,6,7);q=tick(145)
            pad(4860)
            assert q['shots']==schüsse and q['active'] and q['mag']==20 and q['fire']=='burst',q
            assert len(q['load'])==kap-schüsse,q
            shot('pad-'+modul)
            pad(4900,5);pad(5230,5);pad(5240);q=tick(60)
            assert not q['active'] and q['fire']=='burst' and q['mag']==20,q
            print('Pad',modul,ladung,'aus',kap,'Patronen',schüsse,'Schüsse, Gewehr unverändert',flush=True)
        for id,word in [('revolver','Spannen'),('gatling','Vorlauf'),('m82','8×'),('pump','Stossen'),('double','Beide'),('quad','Erfassen'),('pistol','Dämpfen')]:
            start(id)
            assert page.inner_text(taste('alt'))==word,(id,page.inner_text(taste('alt')))
        start('gl')
        assert page.is_hidden(taste('alt'))
        print('Kontextbefehle von acht Waffen geprüft',flush=True)
        q=start()
        x,z=hit('fire');xy=(101,283);aim=hit('aim')
        fingers('Start',xy);fingers('Start',xy,aim);fingers('Start',xy,aim,(x,z))
        fingers('Move',(101,243),aim,(x+22,z));a=tick(48)
        assert a['aim']>.75 and a['shots'] and a['z']<q['z'] and a['yaw']!=q['yaw'],a
        fingers('Cancel');tick(120)
        old=tick();fingers('Start',hit('fire'));resize(390,844);fingers('End')
        assert tick(45)['shots']==old['shots']
        page.tap('#pause');page.tap('#resume');assert tick(45)['shots']==old['shots']
        print('Drei CDP-Finger, freie Blickbewegung, Abbruch, Drehung und Pause',flush=True)
        resize(844,390)
        for art in ['kurz','leise','abbruch','weg','sturm','normal']:
            start('normal' if art=='normal' else 'villa')
            if art in ['sturm','normal']:
                page.keyboard.down('Shift')
                page.keyboard.down('w')
                tick(3)
                assert (page.locator(taste('use')).get_attribute('data-icon')=='breach')==(art=='sturm'),art
            fingers('Start',hit('use'))
            a=tick()
            if art not in ['sturm','normal','weg']:
                assert a.get('griff') and not a['open'],a
            if art=='leise':
                tick(15);shot('villa-leise');tick(32)
            elif art=='abbruch':
                tick(8);fingers('Cancel')
            elif art=='weg':
                page.evaluate('weg()')
            if art!='abbruch':fingers('End')
            if art in ['sturm','normal']:page.keyboard.up('Shift');page.keyboard.up('w')
            a=tick(5)
            if art in ['weg','abbruch']:assert not a['open'],(art,a)
            else:assert a['art']=={'sturm':'sturm','leise':'leise'}.get(art,'normal'),(art,a)
        print('Villa kurz, leise, Abbruch, Zielverlust und Sprint mit und ohne Sturmtür',flush=True)
        start('lift')
        assert page.get_attribute(taste('use'),'data-icon')=='lift'
        assert tap('use',20)['seat']=='lift'
        start('loot')
        assert page.get_attribute(taste('use'),'data-icon')=='pickup'
        assert tap('use',80)['gun']=='eagle'
        print('Kontexttaste für Aufzug und Waffentausch',flush=True)
        start('kampf')
        for w,h in GRÖSSEN:
            resize(w,h)
            page.tap('#pause');page.tap('#pauseOpt');page.tap('#editLayout')
            page.select_option('#touchProfil','standard')
            page.locator('#buttonSize').evaluate("e=>{e.value=125;e.dispatchEvent(new Event('input'))}")
            page.locator('#southpaw').check()
            page.tap('#layoutSave');page.tap('#close');page.tap('#resume')
            tick(3);keys=prüfe(w,h)
            assert 'slowPress' in keys and 'melee' in keys and hit('fire')[0]<w/2,keys
            shot(f'links-gross-{w}')
        print('Standard, gespiegelt und 125 % in allen vier Formaten',flush=True)
        assert not errors,errors
    except Exception:
        print('Fehler',errors,flush=True)
        shot('fehler')
        raise
    finally:
        page.close()

if __name__=='__main__':
    parser=ArgumentParser()
    parser.add_argument('--shots',type=Path)
    args=parser.parse_args()
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Probe,directory=GAME.parent)) as host,sync_playwright() as pw:
        Thread(target=host.serve_forever,daemon=True).start()
        b=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'])
        try:
            prüfen(b,f'http://127.0.0.1:{host.server_port}/fehldruck/',args.shots)
        finally:
            b.close()
            host.shutdown()

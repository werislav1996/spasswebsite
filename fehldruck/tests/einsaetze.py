"""Lokaler Chrome-Test. Nur der Bildtakt wird für die aufgezeichneten Eingaben ersetzt.
Kein Teleport und keine eingesetzten Speicherstände. Die Wiederaufnahme erfolgt über das Menü.
"""
import argparse, json, subprocess, tempfile
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import Handler, GAME, graphics

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--gpu',action='store_true')
parser.add_argument('--glas',action='store_true',help='Im Hochhaus aus dem geladenen Lift heraus durchs Glas springen')
parser.add_argument('--spaet',action='store_true',help='Im Depot über den zweiten Wagen bis zum Hardturm fahren')
parser.add_argument('--shots',type=Path)
parser.add_argument('--tapes',type=Path,help='Vorher mit sondereinsaetze.mjs --out erzeugte route2-*.json')
parser.add_argument('--only',nargs='+',choices=['touch','tower','depot','port','tunnel','vault'])
args=parser.parse_args()
if args.shots:args.shots.mkdir(exist_ok=True,parents=True)
CHECK="""
 window.check={
  read:()=>controls.sample(Infinity),
  inspect:async key=>{
   const {valves,zones,fittings}=await import('./revier.js')
   const {face,point}=await import('./space.js')
   const {focus}=await import('./mission.js')
   const original=s
   try{
    s=structuredClone(s)
    const m=editions[s.op]
    const [x,y,z]=fittings(s,m).findLast(([k])=>k===key)[1]
    const a=key==='steam'?valves[s.op][3]:key==='cart'?0:zones[s.op][Number(key.at(-1))].yaw
    Object.assign(s.p,{x:x+1.5*Math.sin(a),y:0,z:z+1.5*Math.cos(a)})
    s.p.yaw=face(s.p,point([x,y,z]));s.p.pitch=Math.atan2(y-s.p.eye,1.5)
    previous=null;lag=dt;render(.033)
    return focus(s)?.key
   }finally{s=original}
  },
  guns:()=>s.w.slots.map(q=>q&&[q.id,q.silencer]),
  welt:()=>[!!s.damage?.['sprung-20'],!!s.flags.weiterfahrt,s.frachter,s.postFahrt,s.bankTore],
  state:()=>[s.op,s.mode,s.stage,s.p.hp,s.difficulty,s.w.variant,renderer.info.memory.geometries],
  tick:async (a,b)=>{
   for(let j=a;j<b;j++){
    previous=eyes(s.p);playtest?.sample(s)
    step(s,window.framesIn?.[j]||{},dt,emit)
    if(s.mode==='dead')throw Error('Tod im Takt '+j)
   }
   if(s.mode==='report'){report();return check.state()}
   if(s.mode==='lock')unlock()
   lag=dt;audio.update(s,.033);render(.033);await strip.ready
   return check.state()
  }
 }
"""
class Site(Handler):
    def do_GET(self):
        if self.path!='/fehldruck/main.js':return super().do_GET()
        src=(GAME/'main.js').read_text('utf-8')
        data=src.replace('requestAnimationFrame(animate)','void 0').replace('resize();menu()',CHECK+'\n resize();menu()').encode()
        self.send_response(200);self.send_header('Content-Type','text/javascript')
        self.send_header('Content-Length',str(len(data)));self.end_headers();self.wfile.write(data)

def shot(p,id):
    if args.shots:p.screenshot(path=str(args.shots/(id+'.jpg')),quality=90)

def ready(p):
    p.wait_for_selector('#menu:visible,#fail:visible',timeout=60000)
    assert p.is_visible('#menu'),p.locator('body').inner_text()

def position(p,selector):
    return p.locator(selector).evaluate('b=>{const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}')

def touch(browser,url,errors):
    p=browser.new_page(has_touch=True,is_mobile=True,viewport={'width':844,'height':390})
    p.on('pageerror',lambda e:errors.append(str(e)))
    c=p.context.new_cdp_session(p)
    def drag(dest):
        x,y=position(p,'[data-key=fire]')
        for typ,points in [('touchStart',[dict(x=x,y=y)]),('touchMove',[dict(x=dest[0],y=dest[1])]),('touchEnd',[])]:
            c.send('Input.dispatchTouchEvent',dict(type=typ,touchPoints=points))
        p.wait_for_timeout(90)
        assert all(abs(a-b)<4 for a,b in zip(position(p,'[data-key=fire]'),dest)),position(p,'[data-key=fire]')
    p.goto(url);ready(p)
    p.on('console',lambda e:print(e.text,flush=True) if e.type=='error' else None)
    p.on('pageerror',lambda e:print(e,e.stack,flush=True))
    p.tap('#options');p.tap('#editLayout')
    orig=position(p,'[data-key=fire]')
    drag([432,226]);shot(p,'tasten-quer')
    p.set_viewport_size({'width':390,'height':844});p.wait_for_timeout(180)
    drag([214,408]);shot(p,'tasten-hoch')
    p.tap('#layoutSave');p.wait_for_timeout(300)
    p.wait_for_selector('#layoutStatus:visible',timeout=5000);p.reload();ready(p);p.tap('#options');p.tap('#editLayout')
    p.wait_for_selector('#layoutBar:visible')
    assert abs(position(p,'[data-key=fire]')[0]-214)<4,(position(p,'[data-key=fire]'),p.evaluate("Object.entries(localStorage)"))
    p.set_viewport_size({'width':844,'height':390});p.wait_for_timeout(180)
    assert abs(position(p,'[data-key=fire]')[0]-432)<4
    p.tap('#layoutReset');p.wait_for_timeout(130);p.tap('#layoutSave');p.wait_for_selector('#layoutStatus:visible');p.reload();ready(p)
    p.tap('#options');p.tap('#editLayout');p.wait_for_selector('#layoutBar:visible')
    assert position(p,'[data-key=fire]')==orig
    p.tap('#southpaw')
    p.locator('#buttonSize').evaluate("b=>{b.value='125';b.dispatchEvent(new Event('input'))}")
    assert position(p,'[data-key=fire]')[0]<215
    def clearance():
        assert p.evaluate("""()=>{
          const a=[...document.querySelectorAll('#touch > button[data-key]')].map(e=>e.getBoundingClientRect())
          return a.every((r,i)=>r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&a.slice(i+1).every(q=>
           Math.hypot(r.left+r.width/2-q.left-q.width/2,r.top+r.height/2-q.top-q.height/2)>=(q.width+r.width)/2-.2))
        }""")
    clearance();shot(p,'tasten-links')
    # Chrome kann innerWidth schon ändern, bevor touchLayout.apply beim
    # resize-Ereignis die Tasten neu verteilt. Der Beobachter läuft danach.
    p.evaluate("""()=>addEventListener('resize',()=>{
        window.geprueftesFormat=[innerWidth,innerHeight]
    })""")
    for w,h in [(667,320),(390,844),(844,390)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_function("""([w,h])=>window.geprueftesFormat?.[0]===w&&
            window.geprueftesFormat[1]===h""",arg=[w,h],timeout=10000)
        clearance()
        assert p.is_checked('#southpaw')==(w>h)
    p.tap('#layoutSave');p.wait_for_selector('#layoutStatus:visible');p.reload();ready(p)
    p.tap('#options');p.tap('#editLayout');p.wait_for_selector('#layoutBar:visible')
    assert p.is_checked('#southpaw') and p.input_value('#buttonSize')=='125'
    p.tap('#layoutReset')
    p.tap('#layoutCancel');p.tap('#close');p.tap('#archiveButton')
    assert p.input_value('#side')=='pistol'
    for name,id in [('primary','sg550'),('secondary','gl'),('side','uzi')]:
        p.select_option('#'+name,id)
    assert p.is_disabled('#quietStart')
    for slot in ['primary','secondary']:
        assert p.locator('#'+slot+' option[value=uzi]').evaluate('o=>o.disabled')
    p.select_option('#side','taser')
    assert p.is_disabled('#quietStart')
    assert not p.locator('#primary option[value=taser],#secondary option[value=taser]').count()
    p.select_option('#side','pistol')
    assert p.is_enabled('#quietStart')
    p.select_option('#primary','bow');p.select_option('#secondary','rifle');p.check('#quietStart')
    assert p.locator('#secondary option[value=bow]').evaluate('o=>o.disabled'),p.evaluate("document.getElementById('kit').innerHTML+JSON.stringify(Object.entries(localStorage))")
    p.select_option('#difficulty','hard');shot(p,'archiv-quer')
    p.tap('#archiveClose');p.tap('#sonder');p.tap('#erst');p.tap('#new');p.wait_for_selector('#game:visible')
    assert p.evaluate('check.state()')[4]=='hard'
    p.tap('#pause');p.tap('#home');p.tap('#archiveButton')
    p.locator('#chapters button').first.tap();p.wait_for_selector('#game:visible')
    assert p.evaluate('check.state()')[4]=='hard'
    p.tap('#pause');p.tap('#home');p.tap('#sonder');p.tap('#special');p.wait_for_selector('#editions:visible')
    assert p.locator('#missions .missionRow').count()==5
    shot(p,'einsatzwahl-quer')
    p.tap('#vault');p.tap('#ausgabeplan .red');p.wait_for_selector('#view:visible');p.wait_for_selector('#editions',state='hidden');assert p.evaluate('check.state()')[:3]==['vault','play',1]
    assert p.evaluate('check.guns()')==[['pistol',True],['bow',False],['rifle',False]],p.evaluate('check.guns()')
    assert p.evaluate("document.getElementById('touch').classList.contains('mirrored')")
    for typ,points in [('touchStart',[dict(x=645,y=288)]),('touchMove',[dict(x=645,y=216)])]:
        c.send('Input.dispatchTouchEvent',dict(type=typ,touchPoints=points))
    p.wait_for_timeout(100);assert p.evaluate('check.read().z')>.5
    c.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
    p.tap('#pause');p.tap('#home');p.tap('#archiveButton')
    p.select_option('#primary','sg550');p.select_option('#secondary','gl');p.select_option('#side','uzi')
    assert p.is_disabled('#quietStart') and not p.is_checked('#quietStart')
    p.tap('#archiveClose');p.reload();ready(p);p.tap('#sonder');p.tap('#special');p.tap('#tower');p.tap('#ausgabeplan .red')
    p.wait_for_selector('#game:visible')
    assert p.evaluate('check.guns()')==[['uzi',False],['sg550',False],['gl',False]],p.evaluate('check.guns()')
    p.close()
    print('Touch · beide Formate, Neuladen, Standard, Kapitel, Schwierigkeit und fünfter Einsatz bestanden',flush=True)

def play(p,url,id,source,touch_mode):
    tape=json.loads(source.read_text('utf-8'))
    def click(selector):
        if touch_mode:p.tap(selector)
        else:p.click(selector)
    def load():
        p.evaluate("raw=>{window.framesIn=JSON.parse(raw)}",json.dumps(tape['frames'],separators=(',',':')))
    def advance(start,end):
        return p.evaluate('([a,b])=>check.tick(a,b)',[start,end])
    if id=='port':url+='?spieltest=1'
    p.goto(url);ready(p);click('#sonder');click('#special');click('#'+id);click('#ausgabeplan .red');p.wait_for_selector('#game:visible')
    load();advance(0,1);shot(p,id+'-start')
    if args.shots:
        for key in ['circuit0','circuit1','steam','cart']:
            assert p.evaluate('key=>check.inspect(key)',key)==key,(id,key)
            shot(p,id+'-'+key)
    last=1
    stages=tape['stages']
    assert stages and len(stages)==len(tape['cuts']) and stages==sorted(stages)
    if id=='tower':assert stages==[1,2,2,3,3,4]
    for stage,cut in zip(stages,tape['cuts']):
        assert advance(last,cut)[:3]==[id,'play',stage]
        last=cut
        if id=='tower' and cut==tape['cuts'][stages.index(3)]:
            # Die Tür ist noch zu. Die gleiche Aufnahme muss auch direkt
            # nach dem Neuladen an den beiden Kopierern vorbeiführen.
            p.reload();ready(p);click('#sonder');click('#special');click('#'+id)
            p.wait_for_selector('#game:visible')
            assert p.evaluate('check.state()')[:3]==[id,'play',3]
            load()
    # Alles inklusive der in JS gehaltenen Rückfallkopie verwerfen.
    p.reload();ready(p);click('#sonder');click('#special');click('#restart-'+id)
    p.wait_for_selector('#confirm:visible')
    if touch_mode:click('#no')
    else:p.keyboard.press('Escape')
    p.wait_for_selector('#editions:visible')
    click('#'+id);p.wait_for_selector('#game:visible')
    assert p.evaluate('check.state()')[:3]==[id,'play',stages[-1]]
    load()
    assert advance(last,len(tape['frames']))[:3]==[id,'finale',stages[-1]]
    glas,weiter,schiff,zug,tore=p.evaluate('check.welt()')
    if id=='tower' and args.glas:assert glas
    if id=='depot' and args.spaet:assert weiter
    if id=='port':assert schiff and 0<schiff<=2.2
    if id=='tunnel':assert zug==11.3,zug
    if id=='vault':assert tore and tore[1]==0,tore
    assert p.is_visible('#skip')
    advance(0,224);shot(p,id+'-schluss')
    advance(0,340);shot(p,id+'-finale')
    p.evaluate("dispatchEvent(new Event('blur'))")
    assert p.evaluate('check.state()')[1]=='paused'
    discreet='Diskretion möglich' in p.text_content('#discretion')
    assert discreet or 'Diskretion verfehlt' in p.text_content('#discretion')
    click('#resume');p.wait_for_selector('#escape',state='hidden')
    if touch_mode:click('#skip')
    else:assert advance(0,165)[1]=='report'
    p.wait_for_selector('#report:visible',timeout=5000)
    assert '/3 Stempel' in p.text_content('#score'),p.text_content('#score')
    print(id,p.inner_text('#score').replace('\n',' / '),flush=True)
    shot(p,id+'-bilanz')
    if id=='port':
        with p.expect_download() as receipt:
            p.locator('#report').get_by_text('Testbericht lokal speichern').click()
        text=receipt.value.path().read_text('utf-8')
        assert 'Güterhafen' in text and 'Südsteg' in text and 'Indizien' not in text, text
    click('#repeat');click('#ausgabeplan .red');p.wait_for_selector('#game:visible')
    assert p.evaluate('check.state()')[:3]==[id,'play',1]
    if touch_mode:click('#pause')
    else:p.keyboard.press('p')
    assert p.is_visible('#discretion') and 'Diskretion möglich' in p.text_content('#discretion'),p.text_content('#discretion')
    click('#home');click('#archiveButton');p.wait_for_selector('#records:visible')
    assert '/3' in p.inner_text('#records')
    click('#archiveClose');p.wait_for_selector('#menu:visible')
    click('#sonder');click('#special');click('#restart-'+id);click('#yes');click('#ausgabeplan .red');p.wait_for_selector('#game:visible')
    assert p.evaluate('check.state()')[:3]==[id,'play',1]

with tempfile.TemporaryDirectory() as folder,ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=str(GAME.parent))) as server,sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    url='http://127.0.0.1:'+str(server.server_port)+'/fehldruck/'
    browser=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'] if args.gpu else ['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    graphics(browser)
    errors=[]
    if not args.only or 'touch' in args.only:touch(browser,url,errors)
    assert not errors,errors
    for id in ['tower','depot','port','tunnel','vault']:
        if args.only and id not in args.only:continue
        source=(args.tapes or Path(folder))/('route2-'+id+'.json')
        choices=['--glas'] if args.glas and id=='tower' else ['--spaet'] if args.spaet and id=='depot' else []
        if not args.tapes:subprocess.run(['node',str(GAME/'tests/sondereinsaetze.mjs'),id,'--out',str(source),*choices],check=True)
        mobile=id in ['depot','tunnel']
        w,h=(844,390) if mobile else (1366,768)
        p=browser.new_page(viewport={'width':w,'height':h},is_mobile=mobile,has_touch=mobile)
        p.on('pageerror',lambda e:(print(e,e.stack,flush=True),errors.append(str(e))))
        p.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
        p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
        play(p,url,id,source,mobile)
        assert not errors,errors
        p.close()
    browser.close();server.shutdown()

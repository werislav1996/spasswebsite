"""Kapitelspielstand, Einzeldatei und zwei Browser in derselben Kampagnenvariante."""
import os
from pathlib import Path
import subprocess
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
GAME = ROOT/'left-4-ted'
OUT = Path(os.environ['L4_SHOTS']) if 'L4_SHOTS' in os.environ else None
KEY = "JSON.parse(localStorage['left-4-ted.v1'])"
WATCH = """()=>{
 const play=L4.game;
 L4.game=o=>window.g=play(o);
 window.layout=()=>JSON.stringify([g.state.variant,g.map.cache,g.map.barrier,g.map.sensor,g.map.items]);
}"""


def saves(browser):
    page=browser.new_page(viewport={'width':1100,'height':620})
    page.set_default_timeout(16000)
    errors=[]
    page.on('pageerror',lambda exc:errors.append(str(exc)))
    previous=os.environ.get('L4_PREVIOUS')
    if previous:
        page.goto(Path(previous).as_uri())
        page.click('#options')
        page.locator('#effects').fill('17')
        page.click('#ok')
        page.click('#campaign')
        page.click('[data-campaign="2"]')
        page.select_option('#chapter','1')
        page.select_option('#difficulty','2')
        page.click('[data-hero="3"]')
        page.click('#start')
        page.wait_for_function(KEY+'.save?.level===9')
        old=page.evaluate(KEY)
        # Auch die unmittelbar vor den Kapitelszenen gebaute Einzeldatei
        # speichert den Einsatzschlüssel bereits. Beides prüfen.
        if 'runSeed' in old['save']:
            assert old['save']['variantVersion']==1
            assert 0<=old['save']['runSeed']<=0xffffffff
    else:
        old=dict(options={'effects':17},save=dict(level=9,difficulty=2,hero=3,
            mode='campaign',carry=[dict(hp=88,primary='pump',kit=True,pills=False)]*4))
    saved=None
    layout=None
    for name in ['index.html','Left-4-Ted-offline.html']:
        page.goto((GAME/name).as_uri())
        if 'runSeed' in old['save']:
            legacy={**old,'save':{k:v for k,v in old['save'].items() if k not in ('runSeed','variantVersion')}}
            page.evaluate("d=>localStorage['left-4-ted.v1']=JSON.stringify(d)",legacy)
            page.reload()
            converted=page.evaluate(KEY)
            assert 0<=converted['save']['runSeed']<=0xffffffff
            assert converted['save']['variantVersion']==1
            assert all(converted['save'][k]==v for k,v in legacy['save'].items())
        page.evaluate("d=>localStorage['left-4-ted.v1']=JSON.stringify(d)",old)
        page.reload()
        migrated=page.evaluate(KEY)
        assert migrated['options']['effects']==17
        assert migrated['save']['variantVersion']==1
        assert 0<=migrated['save']['runSeed']<=0xffffffff
        for key,value in old['save'].items():
            assert migrated['save'][key]==value
        # Derselbe Stand mit einer tatsächlich gezogenen Sperre und einem Lager.
        if not saved:
            seed=page.evaluate("""()=>{for(let n=0;n<5000;n++){
                const v=L4.variation(n,9);if(v.lane!=null&&v.cache)return n;
            }}""")
            assert seed is not None
            saved=migrated
            saved['save']['runSeed']=seed
        page.evaluate("d=>localStorage['left-4-ted.v1']=JSON.stringify(d)",saved)
        page.reload()
        page.evaluate(WATCH)
        page.click('#resume')
        page.wait_for_function('g.state.time>.1 && !g.state.heroes[3].bot && g.state.level===9')
        assert page.evaluate('g.state.variant.seed')==seed
        assert page.evaluate('g.state.heroes[3].primary')==old['save']['carry'][3]['primary']
        if layout is None:
            layout=page.evaluate('layout()')
        assert page.evaluate('layout()')==layout
        page.keyboard.press('p')
        page.click('#restart')
        page.wait_for_function('g.state.time>.1')
        assert page.evaluate('layout()')==layout
        page.reload()
        page.evaluate(WATCH)
        page.click('#resume')
        assert page.evaluate('layout()')==layout
        page.keyboard.press('p')
        page.click('#quit')
        page.evaluate('n=>L4.newRunSeed=()=>n',seed+1)
        page.click('#campaign')
        page.click('#start')
        page.wait_for_function('g.state.time>.1')
        assert page.evaluate('g.state.variant.seed')==seed+1
        print(name,'Alter Einstieg, Inventar, neuer Einsatz und wiederholbare Kapitelvariante bestanden.',flush=True)
    page.close()
    assert not errors,errors


# Die beiden laufenden Clients benutzen den echten Dienst und seine Spieluhr.
# Nur der Startort und das Auslösen der beiden Testunterbrechungen sind vorgegeben.
SERVER = """
const service=require('./left-4-ted/server.cjs').createService(),create=L4.game;
L4.game=opts=>{
 const variant={incident:opts.level===5?'alarm':'blackout',cache:'mini',lane:1,medical:'kit',throwable:'pipe'};
 const g=create({...opts,variant}),s=g.state,m=g.map;
 s.enemies=[];s.time=1;
 const place=point=>{
   for(const p of s.heroes)Object.assign(p,{x:point.x,y:m.floor(point.x,point.z),z:point.z});
 };
 place(m.cache);
 g.enter=()=>{
   const a=s.incident;
   s.time=15;place(m.sensor||g.nav.nearest(a.x,a.z));
 };
 return g;
};
service.server.listen(0,'127.0.0.1',()=>console.log(service.server.address().port));
require('node:readline').createInterface({input:process.stdin}).on('line',line=>{
  const [code,op]=line.split(' '),r=service.rooms.get(code);
  if(op==='enter')r.game.enter();
  else [...r.players].find(p=>p.hero===0).channel.end();
});
"""
OBSERVE = """()=>{
 const connect=L4.connect,display=L4.display;
 window.returns=[];window.skips=[];window.found=[];
 L4.connect=async(url,opts,receive,message)=>{
   const net=await connect(url,opts,(frame,recovered)=>{
     const s=frame.state;
     if(s){
       window.snap=s;
       if(recovered)returns.push([s.incident.phase,s.time,s.incident.until]);
       const ids=s.events.filter(e=>e.kind==='pickup'&&e.weapon==='mini').map(e=>e.id);
       for(const id of ids)if(!found.includes(id))found.push(id);
     }
     receive(frame,recovered);
   },message);
   const send=net.input.bind(net);
   net.input=a=>send({...a,use:!!window.loot});
   return net;
 };
 L4.display=options=>{
   const v=display(options),load=v.load,skip=v.skipEvents;
   v.load=(map,s)=>{
     window.layout=[map.cache,map.sensor,map.barrier,s.variant];
     return load(map,s);
   };
   v.skipEvents=s=>{skips.push(s.time);return skip(s);};
   return v;
 };
}"""


def coop(browser,service,url,level):
    pages=[browser.new_page(viewport={'width':1024,'height':576}) for _ in range(2)]
    host,guest=pages
    errors=[]
    try:
        for page in pages:
            page.set_default_timeout(20000)
            page.on('pageerror',lambda exc:errors.append(str(exc)))
            page.goto((GAME/('index.html' if page==host else 'Left-4-Ted-offline.html')).as_uri())
            page.evaluate(OBSERVE)
            page.click('#coop')
            page.fill('#url',url)
            if page==host:
                page.click('#host')
                page.click('[data-campaign="1"]')
                page.select_option('#chapter',str(level%4))
                page.click('#start')
                code=page.locator('.ticket').inner_text().split()[-1]
            else:
                page.fill('#code',code)
                page.click('#join')
                page.wait_for_selector('.ticket')

        def command(op):
            service.stdin.write(code+' '+op+'\n')
            service.stdin.flush()

        host.wait_for_function("document.querySelector('[data-hero=\"1\"]').disabled")
        host.click('#go')
        for page in pages:
            page.wait_for_function("window.snap?.incident?.phase==='armed' && skips.length===1")
        assert host.evaluate('layout')==guest.evaluate('layout')
        assert host.evaluate('!!layout[0] && layout[2].lane===1')
        for page in pages:
            page.evaluate('window.loot=true')
        for page in pages:
            page.wait_for_function("found.length===1 && !snap.items.some(a=>a.bonus && a.kind==='mini')")
            page.evaluate('window.loot=false')
        command('drop')
        guest.wait_for_function('snap.heroes[0].bot')
        host.wait_for_function("returns.length===1 && skips.length===2 && !snap.heroes[0].bot")
        assert host.evaluate('returns[0][0]')=='armed'
        command('enter')
        for page in pages:
            page.wait_for_function("snap.incident.phase==='active'")
        deadline=guest.evaluate('snap.incident.until')
        command('drop')
        guest.wait_for_function('snap.heroes[0].bot')
        host.wait_for_function("returns.length===2 && skips.length===3 && !snap.heroes[0].bot")
        phase,t,until=host.evaluate('returns[1]')
        assert phase=='active' and t<until and until==deadline
        host.wait_for_selector('#siteEvent')
        if OUT:
            host.screenshot(path=OUT/f'Koop-{level}.jpg',quality=92)
        for page in pages:
            # Der Dienst zählt Simulationsschritte. Bei parallelen Bildtests
            # kann dafür mehr reale Zeit vergehen als auf der Spieluhr.
            page.wait_for_function("snap.incident.phase==='done' && document.querySelector('#siteEvent').hidden",timeout=60000)
            assert page.evaluate("snap.time")>=deadline-.1
            assert page.evaluate("snap.wave")==(1 if level==5 else 0)
            assert page.evaluate("found.length===1 && !snap.items.some(a=>a.bonus && a.kind==='mini')")
        print(level,'Website und Einzeldatei im Koop, Beute, Übernahme, Rückkehr vor und während des Ereignisses bestanden.',flush=True)
        assert not errors,errors
    finally:
        for page in pages:
            page.close()


if __name__=='__main__':
    if OUT:
        OUT.mkdir(exist_ok=True,parents=True)
    with sync_playwright() as api:
        browser=api.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
        saves(browser)
        service=subprocess.Popen(['node','-e',SERVER],cwd=ROOT,stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
        try:
            url='http://127.0.0.1:'+service.stdout.readline().strip()
            for level in [5,4]:
                coop(browser,service,url,level)
        finally:
            service.terminate()
            service.wait(timeout=5)
            browser.close()

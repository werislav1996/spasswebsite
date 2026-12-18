"""Runde 4A. Feldhandbuch, lautlose Warnung und zwei echte Koop-Clients.

In der Koop-Prüfung hält der Testserver kurze Angriffsphasen an. So trifft die
erneute Verbindung jeweils mitten in die Bewegung, unabhängig von der Dauer des
Browserstarts. Die Zustände entstehen mit der normalen Simulation bei 60 Hz.
"""
import json
import os
from pathlib import Path
import subprocess

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
DIR = ROOT / 'left-4-ted'
OUT = Path(os.environ['L4_SHOTS']) if os.environ.get('L4_SHOTS') else None

SERVER = r"""
const service=require('./left-4-ted/server.cjs').createService(),create=L4.game;
L4.game=opts=>{
  const game=create({...opts,seed:1}),s=game.state;
  game.step=()=>{};
  game.stage=(kind,phase)=>{
    const temp=create({level:0,seed:1,humans:[0,1,2,3]}),state=temp.state;
    const e=state.enemies.find(a=>a.kind===(kind==='trauernde'?kind:'common'));
    Object.assign(e,{kind,hp:520,x:0,y:0,z:kind==='springer'?-9:-6,yaw:Math.PI});
    state.items=[];state.enemies=[e];
    for(const p of state.heroes)Object.assign(p,{x:p.id?4+p.id:0,z:p.id?2:0,y:0,yaw:0});
    for(let i=0;i<600;i++){
      temp.step(1/60,{0:{light:i===0}});
      if(phase==='wind'?e.wind>0:e.leap>0&&phase==='leap'||phase==='rage'&&e.rageAt!=null)break;
      if(i===599)throw Error('Fehlender Zustand '+phase);
    }
    // Neuen Ereignissen fortlaufende Nummern geben, auch beim Szenenwechsel.
    const base=s.events.at(-1)?.id||0;
    const offset=s.time+1;
    const copy=()=>{
      const f=JSON.parse(JSON.stringify(state));
      f.time+=offset;
      for(const q of f.enemies)for(const k of ['windAt','rageAt'])if(q[k]!=null)q[k]+=offset;
      for(const ev of f.events){ev.id+=base;ev.time+=offset;}
      f.heroes.forEach((p,i)=>Object.assign(s.heroes[i],p,{bot:s.heroes[i].bot}));
      Object.assign(s,f,{heroes:s.heroes});
    };
    copy();
    game.advance=()=>{
      for(let i=0;i<7;i++)temp.step(1/60,{});
      copy();
    };
  };
  return game;
};
service.server.listen(0,'127.0.0.1',()=>console.log(service.server.address().port));
require('node:readline').createInterface({input:process.stdin}).on('line',line=>{
  const [code,k,phase]=line.split(' '),room=service.rooms.get(code);
  if(k==='cut'){
    [...room.players].find(p=>p.hero===0).channel.end();
    room.game.advance();
    room.game.setHumans([1]);
  }else room.game.stage(k,phase);
});
"""

PROBE = r"""()=>{
 const connect=L4.connect,display=L4.display;
 window.trace={skip:[],seen:[],back:[],frames:[]};
 L4.connect=(url,options,receive,msg)=>connect(url,options,(frame,recovered)=>{
   if(frame.state){
     window.snap=frame.state;
     if(recovered)trace.back.push(snap.time);
   }
   receive(frame,recovered);
 },msg);
 L4.display=options=>{
   const view=display(options),skip=view.skipEvents,draw=view.draw;
   view.skipEvents=s=>{trace.skip.push(s.events.at(-1)?.id||0);skip(s);};
   view.draw=(...args)=>{
     const events=draw(...args),s=args[0],e=s.enemies[0];
     trace.seen.push(...events.map(ev=>ev.id));
     trace.frames.push([s.time,e.kind,e.attackKind,e.windAt,e.windDuration,e.wind,e.leap,e.rage,e.rageAt]);
     return events;
   };
   return view;
 };
}"""


def coop(browser, server, errors):
    url = 'http://127.0.0.1:' + server.stdout.readline().strip()
    pages = [browser.new_page(viewport={'width': 900, 'height': 520}) for _ in range(2)]
    host, guest = pages
    try:
        for page in pages:
            page.set_default_timeout(13000)
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.goto((DIR/'index.html').as_uri())
            page.evaluate(PROBE)
            page.click('#coop')
            page.fill('#url', url)
            if page == host:
                page.click('#host')
                page.click('#start')
                code = page.locator('.ticket').inner_text().split()[-1]
            else:
                page.fill('#code', code)
                page.click('#join')
                page.wait_for_selector('.ticket')
        host.wait_for_function("""document.querySelector('[data-hero="1"]').disabled""")
        host.click('#go')
        for page in pages:
            page.wait_for_function('trace.frames.length>1')

        def command(line):
            server.stdin.write(code + ' ' + line + '\n')
            server.stdin.flush()

        evidence = []
        for n, (kind, phase, key) in enumerate([
            ('faenger', 'wind', 5), ('springer', 'leap', 6), ('trauernde', 'rage', 8)
        ], 1):
            command(kind + ' ' + phase)
            for page in pages:
                page.wait_for_function('([k,i])=>trace.frames.at(-1)[1]===k&&trace.frames.at(-1)[i]>0',
                                       arg=[kind, key])
            prior = host.evaluate('trace.frames.at(-1)')
            command('cut')
            guest.wait_for_function('snap.heroes[0].bot')
            host.wait_for_function('n=>trace.back.length===n&&!snap.heroes[0].bot', arg=n)
            for page in pages:
                page.wait_for_function('t=>trace.frames.at(-1)[0]>t', arg=prior[0])
            a, b = [page.evaluate('trace.frames.at(-1)') for page in pages]
            assert a == b and a[1] == kind and a[key] > 0, (prior, a, b)
            if phase == 'wind':
                assert 0 < a[key] < prior[key] and a[2]=='pull' and a[4] > 0
            elif phase == 'leap':
                assert 1 > a[key] > prior[key] > 0
            else:
                assert 0 < a[0]-a[key] < .23 and a[7]==1
            evidence.append([prior,a])
            if OUT:
                host.screenshot(path=OUT/f'Koop-{phase}.jpg', quality=90)
        for page in pages:
            trace = page.evaluate('trace')
            assert len(trace['seen']) == len(set(trace['seen'])), trace['seen']
            assert len(trace['skip']) == (4 if page==host else 1), trace['skip']
        if OUT:
            (OUT/'Koop.json').write_text(json.dumps(evidence,indent=2),encoding='utf-8')
        print('Drei Rückkehrphasen in beiden Browsern identisch, keine doppelten Ereignisse')
    finally:
        for page in pages:
            page.close()

# Ein Messzweig am letzten Knoten liest den Pegel der abgespielten Probe.
METER = r"""()=>{
 const connect=AudioNode.prototype.connect;
 AudioNode.prototype.connect=function(destination,...rest){
   if(destination===this.context.destination){
     const probe=this.context.createAnalyser();
     probe.fftSize=1024;connect.call(this,probe);
     window.level=()=>{
       const data=new Float32Array(1024);
       probe.getFloatTimeDomainData(data);
       return data.reduce((prev,x)=>Math.max(prev,Math.abs(x)),0);
     };
   }
   return connect.call(this,destination,...rest);
 };
}"""


def guide(browser, errors, w, h, offline=False):
    page=browser.new_page(viewport={'width':w,'height':h},has_touch=w<1000,is_mobile=w<1000)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_default_timeout(8000)
    page.add_init_script('('+METER+')()')
    if offline:
        page.context.set_offline(True)
    page.goto((DIR/('Left-4-Ted-offline.html' if offline else 'index.html')).as_uri())
    page.evaluate('document.fonts.ready')
    page.click('#guide')
    assert page.locator('.species button').count()==9
    for i in range(9):
        page.locator('.species button').nth(i).click()
        assert page.locator('.species [aria-pressed=true]').count()==1
        assert page.locator('#number').text_content()==f'{i+1:02d} / 09'
        if i>=6:
            assert page.locator('#speciesName').text_content()==['Schildträger','Rammbock','Ätzer'][i-6]
        assert page.evaluate("""()=>{
          const canvas=document.getElementById('figure');
          return canvas.width>0&&canvas.height>0&&panel.scrollWidth<=panel.clientWidth+1&&
            [...document.querySelectorAll('.species button')].every(b=>b.scrollWidth<=b.clientWidth+1);
        }""")
        page.click('#turnLeft')
        page.click('#turnRight')
        for selector in ['#listen','#attack']:
            page.click(selector)
            page.wait_for_function('window.level?.()>.001',timeout=2000)
        if OUT:
            page.wait_for_timeout(205)
            page.screenshot(path=OUT/f'Handbuch-{w}-{i}.jpg',quality=88)
    page.keyboard.press('Escape')
    page.wait_for_selector('#home')
    assert not page.locator('#figure').count()
    page.click('#options')
    page.locator('#effects').fill('0')
    assert page.locator('#tryEnemy').is_enabled() and page.locator('#tryTeam').is_enabled()
    page.click('#tryTeam')
    page.wait_for_function('window.level?.()>.001',timeout=2000)
    page.locator('#voices').fill('0')
    assert page.locator('#tryTeam').is_disabled()
    page.click('#tryEnemy')
    page.wait_for_function('window.level?.()>.001',timeout=2000)
    page.locator('#infected').fill('0')
    assert page.locator('#tryEnemy').is_disabled()
    page.click('#ok')
    page.click('#guide')
    assert page.locator('#quiet').is_visible() and page.locator('#listen').is_disabled()
    page.click('#attack')
    page.click('#back')
    if w==1366:
        page.click('#campaign')
        page.click('#start')
        page.wait_for_selector('#hud')
        page.keyboard.press('p')
        page.click('#field')
        page.click('#back')
        page.click('#continue')
        page.wait_for_selector('#hud')
        assert page.locator('#screen').is_visible()
    assert not errors,errors
    page.close()
    print('Feldhandbuch und Effektregler',w,h,'offline' if offline else 'Website',flush=True)


def muted(browser):
    page=browser.new_page(viewport={'width':1100,'height':650})
    page.goto((DIR/'index.html').as_uri())
    result=page.evaluate("""()=>{
      const g=L4.game({level:0,seed:1}),s=g.state,p=s.heroes[0],e=s.enemies[0];
      Object.assign(p,{x:0,y:0,z:0,yaw:0});
      Object.assign(e,{kind:'springer',x:3,y:0,z:-1,target:p.id,action:'wind',
                        wind:.3,windDuration:.46,windAt:0,attackKind:'leap'});
      s.enemies=[e];s.events=[];
      const settings={motion:false,effects:0,quality:'low'},view=L4.display(settings);
      view.load(g.map,s);
      const labels=[];
      function frame(yaw){
        s.time+=.04;view.draw(s,0,.04,{yaw,pitch:0});
        labels.push(document.getElementById('notice').textContent);
      }
      frame(0);frame(Math.PI);e.wind=0;frame(0);
      e.wind=.14;s.events=[{kind:'say',id:45,reason:'warning',who:3,speaker:3,text:'Ted: Springer!',enemy:'springer',time:s.time}];
      frame(0);
      const marker=document.getElementById('threatBearing');
      if(marker.hidden)throw Error('Richtung trotz gleichzeitigem Teamruf anzeigen');
      settings.infected=67;s.events=[];s.time+=4;frame(0);labels.pop();
      if(!marker.hidden) throw Error('Automatik bei laufenden Gegnerstimmen');
      settings.direction=true;frame(0);labels.pop();
      if(marker.hidden)throw Error('Richtung unabhängig vom Ton');
      e.wind=0;frame(0);labels.pop();
      if(!marker.hidden)throw Error('Richtung nach Abbruch');
      view.dispose();
      return labels;
    }""")
    assert result==['Sprung · rechts','Sprung · links','','Ted: Springer!'],result
    page.close()
    print('Stumme Warnung dreht mit der Kamera, bricht ab und bewahrt Teamrufe',flush=True)

if __name__ == '__main__':
    if OUT:
        OUT.mkdir(parents=True, exist_ok=True)
    errors=[]
    with sync_playwright() as api:
        browser=api.chromium.launch(channel='chrome', args=['--autoplay-policy=no-user-gesture-required'])
        server=subprocess.Popen(['node','-e',SERVER], cwd=ROOT, stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
        try:
            coop(browser, server, errors)
        finally:
            server.terminate()
            server.wait()
        muted(browser)
        for width,height in [(1366,768),(390,844),(844,390)]:
            guide(browser, errors, width, height, offline=width==844)
        browser.close()
        assert not errors,errors

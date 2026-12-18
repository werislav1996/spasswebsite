"""Zwei echte Clients verlieren ihren Stream vor und während der drei Angriffe.

Nur die Uhr des Testservers hält an den Prüfpunkten an. Die Schritte, Treffer,
Zustandsübertragung, Neuverbindung und Darstellung laufen über den Spielcode.
"""
import json
import os
from pathlib import Path
import subprocess
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SERVER = """
const service=require('./left-4-ted/server.cjs').createService(),create=L4.game;
let kind='shield';
L4.game=options=>{
  const g=create({...options,level:4,seed:9137,variant:null});
  const s=g.state,p=s.heroes[0],e=s.enemies.find(q=>q.kind==='common');
  const at=(q,x,z)=>Object.assign(q,{x,z,y:g.map.floor(x,z)});
  s.enemies=[e];s.items=[];s.projectiles=[];s.time=15.01;
  at(p,0,-9);p.light=true;
  for(const q of s.heroes.slice(1))at(q,-.5+q.id*.5,0);
  at(e,0,p.z-(kind==='rammer'?10.5:kind==='shield'?3:8.6));
  Object.assign(e,{kind:kind==='shield'?'common':kind,hp:kind==='rammer'?240:kind==='acid'?115:58,yaw:Math.PI});
  if(kind==='shield')Object.assign(e,{gear:'shield',shield:100,shieldOpen:0});
  const step=g.step;
  g.step=()=>{};
  // Vor dem ersten Griff durch den Dienst sind alle vier Figuren geparkt.
  g.to=phase=>{
    g.setHumans([0,1,2,3]);
    const ready=()=>kind==='acid'?
      (phase===1?e.attackKind==='lob':phase===2?s.projectiles.some(q=>q.kind==='acid'):p.hp<100):
      kind==='rammer'?(phase===1?e.attackKind==='charge':phase===2?e.charge>0:!e.charge):
      (phase===1?e.shield<100:phase===2?!e.shield:e.hp<58);
    for(let i=0;i<240 && !ready();i++)step(1/60,{0:kind==='shield'?{fire:true,pitch:-.165}:{}});
    if(!ready())throw Error(kind+' '+phase);
    g.setHumans([0,1]);
  };
  return g;
};
service.server.listen(0,'127.0.0.1',()=>console.log(service.server.address().port));
require('node:readline').createInterface({input:process.stdin}).on('line',line=>{
  const [code,action]=line.split(' ');
  if(code==='next'){kind=action;return;}
  const r=service.rooms.get(code);
  if(action.startsWith('drop'))[...r.players].find(q=>q.hero===+action.slice(4)).channel.end();
  else r.game.to(+action);
});
"""
OBSERVE = """()=>{
  const connect=L4.connect,display=L4.display;
  window.snap=null;window.log={returns:0,skip:0,played:[]};
  L4.connect=(url,o,receive,message)=>connect(url,o,(f,recovered)=>{
    if(f.state){
      if(snap && recovered)log.returns++;
      window.snap=f.state;
    }
    receive(f,recovered);
  },message);
  L4.display=o=>{
    const v=display(o),skip=v.skipEvents,draw=v.draw;
    v.skipEvents=s=>{log.skip++;skip(s);};
    v.draw=(...args)=>{
      const events=draw(...args);
      log.played.push(...events.map(o=>o.id));
      return events;
    };
    return v;
  };
}"""
STATE = """()=>{
  const s=snap,e=s.enemies[0];
  return [s.time,e.shield??null,e.hp,e.wind,e.charge??null,e.yaw,s.heroes[0].hp,
    s.projectiles.map(a=>[a.kind,a.life,a.radius,a.warn]),s.events.map(o=>o.id)];
}"""


def check(browser, server, url, kind):
    def send(line):
        server.stdin.write(line+'\n')
        server.stdin.flush()

    send('next '+kind)
    errors, report = [], []
    pages = [browser.new_page(viewport={'width': 920, 'height': 520}) for _ in range(2)]
    host, guest = pages
    try:
        for page, name in zip(pages, ['index.html', 'Left-4-Ted-offline.html']):
            page.set_default_timeout(30000)
            page.on('pageerror',lambda exc:errors.append(str(exc)))
            page.goto((ROOT/'left-4-ted'/name).as_uri())
            page.evaluate(OBSERVE)
            page.click('#coop')
            page.fill('#url',url)
            if page == host:
                page.click('#host')
                page.click('[data-campaign="1"]')
                page.select_option('#chapter','0')
                page.select_option('#difficulty','1')
                page.click('#start')
                code = page.locator('.ticket').inner_text().split()[-1]
            else:
                page.fill('#code',code)
                page.click('#join')
                page.wait_for_selector('.ticket')
        host.wait_for_function("document.querySelector('[data-hero=\"1\"]').disabled")
        host.click('#go')
        for page in pages:
            page.wait_for_function("snap && log.skip===1")
        for phase in range(4):
            if phase:
                send(f'{code} {phase}')
            for page in pages:
                if phase:
                    page.wait_for_function('t=>snap.time>t',arg=report[-1][0])
            state = host.evaluate(STATE)
            assert state == guest.evaluate(STATE), (kind,phase,state,guest.evaluate(STATE))
            report.append(state)
            if phase < 3:
                i = phase % 2
                page = pages[i]
                returns, skips = page.evaluate('[log.returns,log.skip]')
                send(f'{code} drop{i}')
                page.wait_for_function('n=>log.returns===n[0]+1 && log.skip===n[1]+1',arg=[returns,skips])
                assert state == page.evaluate(STATE), (kind,phase,state,page.evaluate(STATE))
        for page in pages:
            assert page.evaluate('log.played.length===new Set(log.played).size'), page.evaluate('log')
        assert not errors, errors
        if kind=='shield':
            assert 0 < report[1][1] < 100 and report[2][1]==0 and report[3][2]<58
        else:
            assert report[-1][6]==(90 if kind=='rammer' else 97), report
        return dict(kind=kind,states=report,returns=[p.evaluate('log.returns') for p in pages])
    finally:
        for page in pages:
            page.close()


if __name__=='__main__':
    with sync_playwright() as api:
        browser=api.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
        server=subprocess.Popen(['node','-e',SERVER],cwd=ROOT,stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
        try:
            url='http://127.0.0.1:'+server.stdout.readline().strip()
            report=[]
            for kind in ['shield','rammer','acid']:
                report.append(check(browser,server,url,kind))
                print(kind,report[-1]['returns'],flush=True)
            if os.environ.get('L4_SHOTS'):
                out=Path(os.environ['L4_SHOTS'])
                out.mkdir(parents=True,exist_ok=True)
                (out/'Koop.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf8')
        finally:
            server.terminate()
            server.wait(timeout=5)
            browser.close()

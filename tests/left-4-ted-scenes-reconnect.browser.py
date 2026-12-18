"""Zwei echte Clients mit Verbindungsabbruch vor, während und nach der Szene.

Ein eigener Testdienst hält die Uhr an drei Messpunkten an. Mit fester
Ausgangsaufstellung und verkürzten Zeitfenstern laufen die Phasen über
game.step, Trennung und neuer Stream über den normalen Netzdienst.
"""
import json
import os
from pathlib import Path
import subprocess
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
OUT=Path(os.environ['L4_SHOTS']) if os.environ.get('L4_SHOTS') else None
SERVER="""
const service=require('./left-4-ted/server.cjs').createService();
const create=L4.game;
L4.game=options=>{
  const level=options.level;
  const game=create({...options,runSeed:73,variant:{},humans:[0,1,2,3]});
  const {state:s,nav,map}=game,a=map.scene;
  const tick=game.step.bind(game);
  // Nur den Netzwerkwechsel untersuchen. Dieselben festen Orte wie im
  // Navigationstest. Die Kapitelpaare benutzen den ungekürzten Spielablauf.
  const points=[[-27,-101],[24,-65],[-22,-110],[19.35,-148],[43,-102],[-38,-82],
    [32,-69],[20.35,-163],[-34,-65],[18,-118],[-9,-151],[6.35,-153]];
  s.enemies=[];s.time=15.1;
  s.stage=map.tasks.filter(t=>t.z>a.z).length;
  nav.invalidate();
  const p=nav.nearest(...points[level]);
  for(const h of s.heroes)Object.assign(h,{x:p.x,z:p.z,y:map.floor(p.x,p.z),yaw:0});
  game.setHumans(options.humans);
  game.step=()=>s;
  game.advance=phase=>{
    game.setHumans([0,1,2,3]);
    if(s.scene.phase==='armed'){
      if(s.rescue){
        tick(1/60,{0:{use:true}});
        const offset=map.rescue.plan.waves[0][0];
        s.time=s.rescue.calledAt+Math.min(offset,map.rescue.plan.delay-.2)-a.warning-a.duration;
      }
      tick(1/60);
      if(s.scene.phase!=='warning')throw Error('Vorwarnung fehlt in '+level);
    }
    s.time=s.scene.until-.001;
    tick(1/60);
    if(phase==='active'){
      s.time+=a.duration*.5;
      tick(1/60);
    }
    game.setHumans(options.humans);
    if(s.scene.phase!==phase)throw Error(JSON.stringify([s.scene,s.time,s.stage,s.status]));
  };
  return game;
};
service.server.listen(0,'127.0.0.1',()=>console.log(service.server.address().port));
require('node:readline').createInterface({input:process.stdin}).on('line',line=>{
  const [code,action]=line.split(' '),room=service.rooms.get(code);
  if(action==='cut')[...room.players].find(p=>p.hero===0).channel.end();
  else room.game.advance(action);
});
"""
OBSERVE="""()=>{
  const connect=L4.connect,display=L4.display;
  window.log={returns:[],skips:[],seen:[],drawn:[]};
  L4.connect=(url,opt,receive,message)=>connect(url,opt,(frame,recovered)=>{
    const s=frame.state;
    if(s){
      window.snap=s;
      if(recovered)log.returns.push([s.scene.phase,s.time,s.scene.progress,frame.serial]);
    }
    receive(frame,recovered);
  },message);
  L4.display=o=>{
    const v=display(o),draw=v.draw,skip=v.skipEvents;
    v.skipEvents=s=>{log.skips.push(s.events.at(-1)?.id??0);skip(s)};
    v.draw=(...args)=>{
      const events=draw(...args),s=args[0];
      if(s.scene && log.drawn.at(-1)!==s.scene.phase)log.drawn.push(s.scene.phase);
      for(const e of events)if(e.kind==='scene')log.seen.push([e.id,e.cue]);
      return events;
    };
    return v;
  };
}"""

def check(browser,server,url,level):
    pages=[browser.new_page(viewport={'width':832,'height':468}) for _ in range(2)]
    errors=[]
    host,guest=pages
    def command(action):
        server.stdin.write(code+' '+action+'\n')
        server.stdin.flush()
    try:
        for p in pages:
            p.set_default_timeout(30000)
            p.on('pageerror',lambda exc:errors.append(str(exc)))
            p.goto((ROOT/'left-4-ted'/('index.html' if p==host else 'Left-4-Ted-offline.html')).as_uri())
            p.evaluate(OBSERVE)
            p.click('#coop')
            p.fill('#url',url)
            if p==host:
                p.click('#host')
                p.click(f'[data-campaign="{level//4}"]')
                p.select_option('#chapter',str(level%4))
                p.select_option('#difficulty','0')
                p.click('#start')
                code=p.locator('.ticket').inner_text().split()[-1]
            else:
                p.fill('#code',code)
                p.click('#join')
                p.wait_for_selector('.ticket')
        host.wait_for_function("document.querySelector('[data-hero=\"1\"]').disabled")
        host.click('#go')
        evidence=[]
        for phase in ('armed','active','done'):
            if phase!='armed':
                command(phase)
            for p in pages:
                p.wait_for_function('phase=>window.snap?.scene.phase===phase && log.drawn.includes(phase)',arg=phase)
            before=host.evaluate('({count:log.returns.length,seen:log.seen,scene:snap.scene,skips:log.skips.length})')
            assert before['scene']==guest.evaluate('snap.scene')
            command('cut')
            host.wait_for_function('n=>log.returns.length>n && !snap.heroes[0].bot',arg=before['count'])
            host.wait_for_function('n=>log.skips.length>n',arg=before['skips'])
            host.wait_for_timeout(180)
            after=host.evaluate('({seen:log.seen,scene:snap.scene,frame:log.returns.at(-1)})')
            assert before['scene']==after['scene']==guest.evaluate('snap.scene')
            assert before['seen']==after['seen'] and after['frame'][-1]==1, after
            assert not errors,errors
            evidence.append(after)
        assert [q[1] for q in after['seen']]==['warning','active','done'],after
        return dict(level=level,returns=evidence)
    finally:
        for p in pages:
            p.close()

if __name__=='__main__':
    with sync_playwright() as api:
        browser=api.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
        server=subprocess.Popen(['node','-e',SERVER],cwd=ROOT,stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
        try:
            url='http://127.0.0.1:'+server.stdout.readline().strip()
            report=[]
            for level in range(12):
                report.append(check(browser,server,url,level))
                print(level,'Drei Rückkehrpunkte mit zwei Clients bestätigt',flush=True)
            if OUT:
                OUT.mkdir(parents=True,exist_ok=True)
                (OUT/'Szenen-Koop.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf8')
        finally:
            server.terminate()
            server.wait(timeout=5)
            browser.close()

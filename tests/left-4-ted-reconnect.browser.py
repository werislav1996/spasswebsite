"""Zwei Browser im Finale. Der erste verliert während der Ankunft seinen Stream.

Der Server spielt bis zur Anfahrt mit normalen Eingaben beschleunigt vor. Ab
dann laufen die unveränderte 60-Hz-Schleife und beide Clients in Echtzeit.
"""
import json
import os
from pathlib import Path
import subprocess

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(os.environ['L4_SHOTS']) if os.environ.get('L4_SHOTS') else None

SERVER = """
const service=require('./left-4-ted/server.cjs').createService();
const route=require('./tests/left-4-ted-driver.js');
const create=L4.game;
L4.game=options=>{
  const game=create({...options,seed:7342+options.level,runSeed:7342,humans:[0]});
  const {state:s}=game,drive=route(game);
  for(let i=0;i<30*195 && s.status==='playing';i++){
    game.step(1/30,{0:drive(i).input});
    if(s.rescue.phase==='approach' && s.defend<=7.9){
      game.setHumans(options.humans);
      return game;
    }
  }
  throw Error('Rettung nicht erreicht: '+s.objective);
};
service.server.listen(0,'127.0.0.1',()=>console.log(service.server.address().port));
require('node:readline').createInterface({input:process.stdin}).on('line',code=>{
  const room=service.rooms.get(code);
  [...room.players].find(p=>p.hero===0).channel.end();
});
"""

# Der Weg zum Einstieg wird wie mit WASD gelaufen. Die Blickrichtung sowie
# die Tastendrücke für den verfrühten und den regulären Einstieg kommen
# weiterhin von der lokalen Eingabe. Die Sonde liest nur empfangene Zustände.
OBSERVE = """()=>{
  const connect=L4.connect,display=L4.display;
  window.log={phases:[],returns:[],skipped:[],seen:[],deadlines:[],status:[],frames:{},film:[]};
  L4.connect=async(url,options,receive,message)=>{
    const net=await connect(url,options,(frame,recovered)=>{
      const s=frame.state;
      if(s){
        window.snap=s;
        window.levelMap??=L4.map(s.level,s.variant);
        const r=s.rescue;
        if(recovered)log.returns.push([r.phase,s.time,r.arrivalAt,frame.serial]);
        if(log.phases.at(-1)!==r.phase)log.phases.push(r.phase);
        if(log.status.at(-1)!==s.status)log.status.push(s.status);
        if(log.deadlines.at(-1)!==r.arrivalAt)log.deadlines.push(r.arrivalAt);
      }
      receive(frame,recovered);
    },message);
    const input=net.input.bind(net);
    net.input=a=>{
      const s=window.snap,p=s.heroes[net.hero],goal=s.rescue.target;
      if(goal && Math.hypot(p.x-goal.x,p.z-goal.z)>1.2){
        const delta=Math.atan2(goal.x-p.x,p.z-goal.z)-a.yaw;
        a={...a,forward:Math.cos(delta),right:Math.sin(delta)};
      }
      input(a);
    };
    return net;
  };
  L4.display=o=>{
    const v=display(o),draw=v.draw,skip=v.skipEvents,depart=v.departure;
    v.departure=(s,dt)=>{
      const eye=depart(s,dt);
      log.film.push(s.time-s.rescue.phaseAt);
      return eye;
    };
    v.skipEvents=s=>{log.skipped.push(s.events.at(-1)?.id??0);skip(s);};
    v.draw=(...args)=>{
      const events=draw(...args);
      log.seen.push(...events.map(e=>e.id));
      const s=args[0];
      if(s.rescue?.phase==='approach' || s.rescue?.phase==='boarding'){
        const {x,y,z,door}=L4.rescuePose(window.levelMap,s);
        log.frames[s.time]=[x,y,z,door];
      }
      return events;
    };
    return v;
  };
}"""


def check(browser, server, address, level, errors):
    pages = [browser.new_page(viewport={'width': 1100, 'height': 620}) for _ in range(2)]
    host, guest = pages
    try:
        for page in pages:
            page.set_default_timeout(20000)
            page.on('pageerror',lambda exc:errors.append(str(exc)))
            page.goto((ROOT/'left-4-ted/index.html').as_uri())
            page.evaluate(OBSERVE)
            page.click('#coop')
            page.fill('#url',address)
            if page == host:
                page.click('#host')
                page.click(f'[data-campaign="{level//4}"]')
                page.select_option('#chapter','3')
                page.select_option('#difficulty','0')
                page.click('#start')
                code = page.locator('.ticket').inner_text().split()[-1]
            else:
                page.fill('#code',code)
                page.click('#join')
                page.wait_for_selector('.ticket')
        host.wait_for_function("document.querySelector('[data-hero=\"1\"]').disabled")
        host.click('#go')
        for page in pages:
            page.wait_for_function("window.snap?.rescue?.phase==='approach' && log.skipped.length===1")
        server.stdin.write(code+'\n')
        server.stdin.flush()
        guest.wait_for_function('snap.heroes[0].bot && snap.rescue.phase==="approach"')
        host.wait_for_function('log.returns.length===1 && !snap.heroes[0].bot')
        phase, t, deadline, serial = host.evaluate('log.returns[0]')
        assert (phase,serial)==('approach',1) and t<deadline, (level,phase,t,deadline)
        assert guest.evaluate('snap.rescue.arrivalAt')==deadline
        host.wait_for_function("document.querySelector('#objective').textContent.includes(snap.objective)")
        host.keyboard.press('e',delay=120)
        assert host.evaluate("snap.status==='playing' && snap.rescue.phase==='approach'")
        if OUT:
            host.screenshot(path=OUT/f'{level}-Wiedereinstieg.jpg',quality=92)
        host.wait_for_function("snap.rescue.phase==='boarding' && snap.heroes[0].useKind==='use'")
        guest.wait_for_function("snap.rescue.phase==='boarding'")
        if OUT:
            host.screenshot(path=OUT/f'{level}-Einstieg.jpg',quality=92)
        positions=[page.evaluate('log.frames') for page in pages]
        shared=[k for k in positions[0] if k in positions[1] and t<float(k)<deadline]
        assert len(shared)>=2, (level,len(shared))
        for k in shared:
            assert positions[0][k]==positions[1][k], (level,k)
        host.keyboard.press('e',delay=120)
        for page in pages:
            page.wait_for_function("log.film.length>=2")
        host.get_by_role("button",name="Überspringen").click()
        for page in pages:
            page.wait_for_selector('#next')
            page.wait_for_timeout(550)
            evidence=page.evaluate("""()=>({...log, completed:JSON.parse(localStorage['left-4-ted.v1']).stats.completed,
                wins:snap.events.filter(e=>e.kind==='victory').length,
                departures:snap.events.filter(e=>e.kind==='rescue' && e.phase==='depart').length})""")
            assert evidence['film'][0]==0
            if page==guest:
                assert evidence['film'][-1]>4.8
            assert evidence['phases']==['approach','boarding','depart'], evidence
            assert evidence['status']==['playing','won'] and evidence['deadlines']==[deadline], evidence
            assert evidence['completed']==evidence['wins']==evidence['departures']==1, evidence
            assert len(evidence['seen'])==len(set(evidence['seen'])), evidence
            assert len(evidence['skipped'])==(2 if page==host else 1), evidence
        assert not errors,errors
        return dict(level=level,vehicle=host.evaluate('snap.rescue.kind'),returned=t,
                    arrivalAt=deadline,commonFrames=len(shared),phases=evidence['phases'],wins=evidence['wins'])
    finally:
        for page in pages:
            page.close()


if __name__=='__main__':
    if OUT:
        OUT.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as api:
        browser=api.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
        server=subprocess.Popen(['node','-e',SERVER],cwd=ROOT,stdin=subprocess.PIPE,
                                stdout=subprocess.PIPE,text=True)
        try:
            url='http://127.0.0.1:'+server.stdout.readline().strip()
            report=[]
            for level in (3,7,11):
                report.append(check(browser,server,url,level,[]))
                print(report[-1],flush=True)
            if OUT:
                (OUT/'Rueckkehr.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf8')
        finally:
            server.terminate()
            server.wait(timeout=5)
            browser.close()

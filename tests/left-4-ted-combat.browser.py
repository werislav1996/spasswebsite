"""Salve, Waffenwechsel, Aufhelfen und Ereignisse beim Koop-Wiedereinstieg.

Einzige gestellte Situation: Beim ersten E-Druck liegt Diana neben Martin am Boden.
Dieselbe Vorbereitung läuft im Testbrowser bzw. im lokalen Serverprozess. Eingabe,
medizinische Hilfe, Netzwerktransport und Darstellung laufen über den Spielcode.
"""
import json
import os
from pathlib import Path
import subprocess

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(os.environ['L4_SHOTS']) if os.environ.get('L4_SHOTS') else None
FIXTURE = """()=>{
  const create=L4.game;
  L4.game=options=>{
    const game=create({...options,seed:7342});
    const step=game.step;
    let prepared=false;
    game.step=(dt,inputs)=>{
      if(!prepared&&inputs?.[0]?.use){
        const [p,q]=game.state.heroes;
        const x=p.x+1.85*Math.sin(p.yaw),z=p.z-1.85*Math.cos(p.yaw);
        Object.assign(q,{x,y:game.map.floor(x,z),z,hp:0,temp:0,down:true,bleed:120,downs:1});
        prepared=true;
      }
      return step(dt,inputs);
    };
    return game;
  };
}"""
SERVER = """
const service=require('./left-4-ted/server.cjs').createService();
(""" + FIXTURE + """)();
service.server.listen(0,'127.0.0.1',()=>console.log(service.server.address().port));
require('node:readline').createInterface({input:process.stdin}).on('line',cmd=>{
  if(cmd==='disconnect'){
    const room=[...service.rooms.values()][0];
    [...room.players].find(p=>p.hero===0).channel.end();
  }
});
"""

# Der Mixer wird schon beim Laden von main.js angelegt. Die Sonde beobachtet
# seine tatsächlichen Argumente, ohne Web Audio oder den Renderer zu ersetzen.
OBSERVE = """()=>{
  const log=window.probe={events:[],skips:[],errors:[],pitchMax:0,angles:0,ticks:0};
  window.L4={};
  Object.defineProperty(L4,'sound',{configurable:true,set(build){
    Object.defineProperty(L4,'sound',{value:settings=>{
      const audio=build(settings),tick=audio.tick;
      audio.tick=(s,listener,map,events,sight)=>{
        const camera=window.display.camera;
        if(typeof sight!=='function')throw Error('Sichtprüfung fehlt');
        if(Math.abs(listener.yaw+camera.rotation.y)>1e-7 ||
           Math.abs(listener.pitch-camera.rotation.x)>1e-7)throw Error('Ton und Blickrichtung weichen ab');
        log.ticks++;
        for(const e of events)log.events.push(e);
        return tick(s,listener,map,events,sight);
      };
      return audio;
    }});
  }});
}"""
VIEW = """()=>{
  const create=L4.display;
  L4.display=options=>{
    const view=window.display=create(options),draw=view.draw,skip=view.skipEvents;
    view.skipEvents=s=>{
      probe.skips.push(s.events.at(-1)?.id||0);
      return skip(s);
    };
    view.draw=(s,id,dt,look)=>{
      const events=draw(s,id,dt,look),p=s.heroes[id];
      const expected=L4.aimAngles(p,look);
      const actual=view.camera.rotation;
      if(!p.dead&&p.mounted==null&&
          (Math.abs(expected.pitch-actual.x)>1e-6||Math.abs(expected.yaw+actual.y)>1e-6))
        probe.errors.push([s.time,expected.pitch,actual.x,expected.yaw,-actual.y]);
      if(p.recoilPitch>0)probe.angles++;
      probe.pitchMax=Math.max(probe.pitchMax,p.recoilPitch||0);
      window.snapshot=s;
      return events;
    };
    return view;
  };
}"""


def open_game(browser, errors):
    page = browser.new_page(viewport={"width": 960, "height": 540})
    page.set_default_timeout(15000)
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.add_init_script("("+OBSERVE+")()")
    page.goto((ROOT / 'left-4-ted/index.html').as_uri())
    page.evaluate(VIEW)
    return page


def capture(page, name):
    if OUT:
        page.screenshot(path=OUT / (name+'.jpg'), quality=91)


def actions(page, label):
    page.wait_for_function("window.snapshot?.time>.2 && probe.ticks>0")
    if not page.evaluate("!!document.pointerLockElement"):
        page.mouse.move(480, 270)
    page.mouse.down()
    try:
        page.wait_for_function("probe.events.filter(e=>e.kind==='shot'&&e.who===0).length>=5")
    finally:
        page.mouse.up()
    page.wait_for_function("probe.angles>0")
    page.keyboard.press('2')
    page.wait_for_function("snapshot.heroes[0].weapon==='pistol' && !snapshot.heroes[0].recoilPitch")
    if page.evaluate("!!document.pointerLockElement"):
        page.evaluate("""()=>document.dispatchEvent(new PointerEvent('pointermove',
                      {pointerType:'mouse',movementY:195}))""")
    page.keyboard.down('e')
    try:
        page.wait_for_function("snapshot.heroes[0].progress>.35")
        capture(page, label+'-Hilfe')
        page.wait_for_function("snapshot.heroes[0].revives===1 && !snapshot.heroes[1].down")
    finally:
        page.keyboard.up('e')
    page.wait_for_function("probe.events.some(e=>e.kind==='revive' && e.helper===0 && e.who===1)")


def check(page):
    log = page.evaluate("probe")
    assert not log['errors'], log['errors'][:3]
    events = log['events']
    ids = [e['id'] for e in events]
    assert ids == sorted(set(ids)), 'Doppeltes oder zurückgespultes Ereignis'
    assert sum(e['kind']=='revive' and e.get('helper')==0 for e in events) == 1
    shots = [e for e in events if e['kind']=='shot' and e.get('who')==0 and e['weapon']=='uzi']
    assert len(shots)>=5 and shots[1]['aimPitch'] > shots[0]['aimPitch']
    return {"salve":len(shots), "bilder":log["ticks"], "ereignisse":len(ids),
            "rueckstoss":log["pitchMax"], "einstiege":log["skips"]}

def run(browser, errors):
    solo = open_game(browser, errors)
    solo.evaluate(FIXTURE)
    solo.click('#campaign')
    solo.click('#start')
    actions(solo, 'Solo')
    report = {"solo":check(solo)}
    print('Lokale Runde', report["solo"], flush=True)
    solo.close()
    server = subprocess.Popen(['node','-e',SERVER],cwd=ROOT,stdin=subprocess.PIPE,
                              stdout=subprocess.PIPE,text=True)
    try:
        port = int(server.stdout.readline())
        host = open_game(browser, errors)
        guest = open_game(browser, errors)
        for p in (host,guest):
            p.click('#coop')
            p.fill('#url','http://127.0.0.1:'+str(port))
            if p == host:
                p.click('#host')
                p.click('#start')
                code=p.locator('.ticket').inner_text().split()[-1]
            else:
                p.fill('#code',code)
                p.click('#join')
                p.wait_for_selector('.ticket')
        host.wait_for_function("document.querySelector('[data-hero=\"1\"]').disabled")
        host.click('#go')
        guest.wait_for_function("window.snapshot?.time>0")
        actions(host, 'Koop')
        guest.wait_for_function("probe.events.some(e=>e.kind==='revive'&&e.helper===0)")
        # Die zweite Person schiesst, solange der erste Stream getrennt ist.
        # Die nächste Servermeldung enthält noch den Schuss im Ereignisring.
        old = host.evaluate('probe.skips.length')
        server.stdin.write('disconnect\n')
        server.stdin.flush()
        guest.wait_for_function("snapshot.heroes[0].bot")
        guest.mouse.move(480,270)
        guest.mouse.down()
        try:
            guest.wait_for_function("probe.events.some(e=>e.kind==='shot' && e.who===1)")
        finally:
            guest.mouse.up()
        missed = guest.evaluate("probe.events.find(e=>e.kind==='shot' && e.who===1).id")
        host.wait_for_function("probe.skips.length>"+str(old)+" && !snapshot.heroes[0].bot")
        assert host.evaluate("probe.skips.at(-1)") >= missed
        assert not host.evaluate("id=>probe.events.some(e=>e.id===id)",missed)
        # Erst nach Rückkehr erzeugte Schüsse sollen wieder einmal ankommen.
        host.keyboard.press('1')
        host.wait_for_function("snapshot.heroes[0].weapon==='uzi'")
        host.mouse.down()
        try:
            host.wait_for_function("probe.events.some(e=>e.id>probe.skips.at(-1) && e.kind==='shot' && e.who===0)")
        finally:
            host.mouse.up()
        guest.wait_for_function(f"probe.events.some(e=>e.id>{missed} && e.kind==='shot' && e.who===0)")
        report.update(host=check(host),guest=check(guest),uebersprungen=missed)
        assert not errors, errors
        print('Koop mit Rückkehr', report["host"], report["guest"], flush=True)
        host.close()
        guest.close()
        return report
    finally:
        server.terminate()
        server.wait(timeout=5)


if __name__ == '__main__':
    if OUT:
        OUT.mkdir(parents=True,exist_ok=True)
    errors = []
    with sync_playwright() as api:
        browser = api.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
        try:
            result = run(browser,errors)
            if OUT:
                (OUT/'Kampf.json').write_text(json.dumps(result, indent=2)+'\n',encoding='utf8')
        finally:
            if errors:
                print(errors[:5])
            browser.close()

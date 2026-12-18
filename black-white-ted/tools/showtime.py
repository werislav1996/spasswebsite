"""Deterministische Sichtprobe für Maschinen, Mehrfachkontakt, Finisher und Bossabgänge.
Ausgangslagen sind gesetzt. Der Kontakt entsteht immer in der normalen Simulation.
"""
from functools import partial
from http.server import ThreadingHTTPServer
from playwright.sync_api import sync_playwright
import threading, json
import browser as run

def shot(p,name,delay=115):
    p.wait_for_timeout(delay)
    p.screenshot(path=str(run.out/(name+'.png')))
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"),name

def test(p):
    ev=p.evaluate
    # Nur den Spieltakt von der Rechnergeschwindigkeit lösen. Web Audio und CSS laufen normal.
    p.add_init_script("""const raf=window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame=cb=>cb.name==='frame'?0:raf(cb);""")
    run.check(p)
    run.button(p,'accept')
    ev("""()=>{
      const q=qa;
      window.walk=(n,key)=>{for(let i=0;i<n;i++){
        q.input.down.clear(); for(const action of key||[])q.input.down.set(action,action);
        q.tick(1/60);
      }q.input.down.clear()};
      window.duel=(hero,life=42)=>{
       q.start({mode:'arena',hero,level:0});q.play();
       const g=q.game,p=g.player;
       g.enemies.length=0;
       const e=g.spawn(0,[p.x,p.z-1.43]);
       Object.assign(e,{hp:life,maxHp:life,cooldown:100});
       walk(1);
      };
    }""")
    for i in range(8):
        ev("i=>{qa.start({hero:i%4,level:i,mode:'story'});qa.tick(.07)}",i)
        shot(p,'kapitel-'+str(i+1),600)
    ev("duel(0)")
    p.keyboard.press("e")
    ev("walk(17)")
    assert ev('!!qa.game.held && !!qa.game.throwAim')
    shot(p,'wurf-ziel')
    ev("window.aid=qa.game.throwAim.id")
    p.keyboard.press('Tab')
    ev("walk(4)")
    assert ev("qa.game.throwAim.id!==aid")
    shot(p,'wurf-wechsel')
    p.keyboard.press('e')
    ev('walk(10)')
    shot(p,'wurf-flug')
    ev('for(let j=0;j<65&&!qa.game.stats.trapHits;j++)walk(1)')
    assert ev('qa.game.stats.throws===1 && qa.game.stats.trapHits>0')
    shot(p,'wurf-treffer')
    ev('walk(16)')
    shot(p,'wurf-folge')
    for hero in range(4):
        ev('i=>{duel(i);walk(1,["grab"]);walk(15);walk(1,["heavy"]);for(let j=0;j<70&&qa.game.player.t<qa.game.player.active;j++)walk(1);walk(8)}',hero)
        assert ev("qa.game.stats.finishers===1")
        shot(p,'finisher-'+str(hero+1))
    ev("""()=>{duel(2,1300);walk(1,['heavy']);walk(1,['heavy','jump']);
        for(let j=0;j<85&&qa.game.player.aerial<2;j++)walk(1,['light'])}""")
    assert ev('qa.game.player.aerial>=2')
    shot(p,'luftserie')
    ev("walk(19,['heavy'])")
    shot(p,'sturzschlag')
    for i in range(8):
        ev("""i=>{const q=qa;q.start({mode:'story',level:i,hero:i%4,checkpoint:5});
            q.play();walk(1,['boss']);q.play();walk(2);
            const e=q.game.boss;e.hp=1;q.game.strike(e,'heavy',10,0,0,.43);
            walk(62)}""",i)
        assert ev("qa.game.boss.state==='dead' && qa.screen==='play'")
        shot(p,'abgang-'+str(i+1))
        ev('walk(100)')
        assert ev("qa.screen==='result'")
    for i in range(9):
        ev("""i=>{const q=qa;q.start({mode:'story',level:Math.min(i,7),hero:0,checkpoint:5});
            q.play();walk(1,['boss']);q.play();walk(2);
            const e=q.game.boss;e.hp=e.maxHp*(i===8?.25:.43);
            walk(1);if(q.screen==='intro')q.play();
            for(let j=0;j<120&&!e.hazard;j++)walk(1);
            walk(19)}""",i)
        assert ev("!!qa.game.boss.hazard && !qa.game.boss.hazard.fired && qa.screen==='play'"),i
        shot(p,'warnung-'+str(i+1))
    for k in [0,3,6]:
        for deck in [False,True]:
            ev("""args=>{const [i,deck]=args;qa.start({mode:'arena',level:i,hero:1});qa.play();
              const g=qa.game,p=g.player,[x,X,z,Z,h]=g.plan.annex.bridge;
              p.x=(x+X)/2;p.z=Z-1;p.y=deck?h:0;
              p.y=g.floor.height(p);qa.view.rig.manual=4;walk(4)}""",[k,deck])
            shot(p,('steg-' if deck else 'unten-')+str(k+1))
    return {'chapters':8,'finishers':4,'bossExits':8,'warnings':9,'bridges':3,'errors':run.errors}

if __name__=='__main__':
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(run.Static,directory=str(run.root)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    run.url=f'http://127.0.0.1:{server.server_port}/spasswebsite/'
    try:
        with sync_playwright() as pw:
            b=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
            p=b.new_page(viewport=dict(width=1152,height=648))
            result=test(p)
            b.close()
            print(result)
            (run.out/'szenen.json').write_text(json.dumps(result,indent=2),encoding='utf8')
    finally:
        server.shutdown()
    assert not run.errors,run.errors

"""Echte Tastatur und Touch in Chrome. Kampfaufstellungen und Takt für die Bildprüfung sind vorgegeben."""
from functools import partial
from http.server import ThreadingHTTPServer
from playwright.sync_api import sync_playwright
import threading, json
import browser as run

def pose(p,name):
    p.wait_for_timeout(125)
    p.screenshot(path=str(run.out/(name+'.png')))
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),name

def open_game(p):
    p.add_init_script("""const raf=window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame=cb=>cb.name==='frame'?0:raf(cb);""")
    run.check(p)
    run.button(p,'accept')
    p.evaluate("""()=>{
      window.walk=n=>{for(let j=0;j<n;j++)qa.tick(1/60)};
      window.until=(f,count=100)=>{for(let k=0;k<count&&!f();k++)walk(1);return !!f()};
      window.prepare=(hero,kind)=>{
        qa.start({mode:'sandbox',hero,level:0,weapon:-1,enemy:0});qa.play();
        const g=qa.game,p=g.player,e=g.enemies[0];
        Object.assign(e,{x:p.x,z:p.z-1.45,hp:1000,maxHp:1000,cooldown:90});
        if(kind==='group')for(const dx of [-1.18,1.18]){
         const b=g.spawn(0,[p.x+dx,p.z-1.7]);b.cooldown=90;
        }
        walk(1);
      };
    }""")

def controls(p,device):
    ev=p.evaluate
    def key(action):
        if device=='touch':
            p.locator('[data-key="'+action+'"]').first.tap()
        elif device=='pad':
            ev("i=>{window.pad.buttons[i].pressed=true;walk(1);window.pad.buttons[i].pressed=false}",{'heavy':3,'light':2,'dodge':1}[action])
        else:
            p.keyboard.press({'heavy':'k','light':'j','dodge':'Space'}[action])
        ev('walk(1)')
    if device=='pad':
        ev("""()=>{window.pad={buttons:Array.from({length:16},()=>({pressed:false})),axes:[0,0,0,0]};
            Object.defineProperty(navigator,'getGamepads',{value:()=>[window.pad],configurable:true})}""")
    for hero in (range(4) if device=='keys' else [0]):
        for kind in ['single','group','evade']:
            ev("([h,k])=>prepare(h,k)",[hero,kind])
            key('dodge' if kind=='evade' else 'light')
            if kind=='group':
                assert ev("until(()=>qa.game.player.routeReady==='single')")
                key('light')
            assert ev("k=>until(()=>qa.game.player.routeReady===k)",kind),(device,hero,kind,'Fenster')
            key('heavy')
            assert ev("k=>until(()=>qa.game.player.move?.route===k)",kind),(device,hero,kind,'Aktion')
            ev("until(()=>qa.game.player.t>=qa.game.player.active)")
            assert ev('qa.game.player.state==="route"')
            if device=='keys' or kind=='group':pose(p,device+'-'+str(hero+1)+'-'+kind)
    if device=='keys':
        ev("prepare(0,'single')")
        key('light')
        assert ev("until(()=>qa.game.player.routeReady==='single')")
        p.keyboard.down('k')
        assert ev("until(()=>qa.game.player.state==='charge')")
        p.keyboard.press('Escape')
        p.keyboard.up('k')
        p.keyboard.press('Escape')
        ev("walk(20)")
        assert ev("qa.screen==='play'&&!qa.game.player.routeReady&&!qa.game.player.move")
    if device=='pad':ev("delete navigator.getGamepads")
    print(device,'OK',flush=True)

def enemies(p):
    ev=p.evaluate
    run.button(p,'pause');run.button(p,'home');run.button(p,'mode','sandbox');run.button(p,'map')
    for k,v in [('enemy','15'),('foeMode','alternate'),('weapon','-1')]:
        p.locator('[data-opt='+k+']').select_option(v)
    pose(p,'training')
    run.button(p,'start');run.button(p,'play')
    assert ev("qa.game.player.weapon===-1&&qa.game.config.foeMode==='alternate'&&qa.game.enemies[0].type===15")
    for i in range(16):
        ok=ev("""i=>{
          qa.start({mode:'sandbox',hero:0,enemy:i,weapon:-1,foeMode:'alternate',level:0});qa.play();
          const g=qa.game,e=g.enemies[0];
          for(let k=0;k<650&&!(e.variant&&e.state==='windup');k++)g.step(1/60,{});
          if(!e.variant||e.state!=='windup')return false;
          for(let k=0;k<Math.floor(e.duration*37);k++)g.step(1/60,{});
          walk(1);return e.variant;
        }""",i)
        assert ok,('Variante',i)
        pose(p,'gegner-'+str(i+1))
        if i in [2,4,11,12,15]:
            ev("until(()=>{const e=qa.game.enemies[0];return e.state==='attack'&&e.t>.35},100)")
            pose(p,'aktiv-'+str(i+1))
    print('16 Gegner',flush=True)

def bosses(p):
    for i in range(8):
        result=p.evaluate("""async i=>{
         const {rememberFloor}=await import('./combat/encounters.js');
         qa.start({mode:'story',level:i,hero:0,checkpoint:5});qa.play();
         const g=qa.game;g.startBoss();walk(1);qa.play();
         const e=g.boss,p=g.player;
         e.phase=2;e.hp=.45*e.maxHp;e.fieldPhase=2;e.fieldDelay=3;e.cooldown=p.inv=g.attackDelay=0;
         e.attacks=1;e.secondStart=0;
         if(i===1){p.x=e.x-3;p.z=e.z+1;p.y=g.floor.height(p)}
         e.yaw=Math.atan2(p.x-e.x,p.z-e.z);e.tech='ring';e.reach=5;rememberFloor(g,e);
         walk(1);
         if(!e.variant)return {bad:e.state};
         const id=e.variant;
         walk(Math.floor(e.duration*38));return {id};
        }""",i)
        assert 'id' in result,(i,result)
        pose(p,'boss-'+str(i+1))
        p.evaluate("until(()=>{const e=qa.game.boss;return e.state==='attack'&&e.t>.28})")
        pose(p,'kontakt-'+str(i+1))
    print('8 Bosse',flush=True)

if __name__=='__main__':
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(run.Static,directory=str(run.root)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    run.url=f'http://127.0.0.1:{server.server_port}/spasswebsite/'
    try:
        with sync_playwright() as pw:
            b=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
            p=b.new_page(viewport={'width':1152,'height':648})
            open_game(p)
            for device in ['keys','pad']:controls(p,device)
            enemies(p);bosses(p)
            p.close()
            t=b.new_page(viewport={'width':844,'height':390},is_mobile=True,has_touch=True)
            open_game(t);controls(t,'touch')
            b.close()
    finally:
        server.shutdown()
    assert not run.errors,run.errors
    (run.out/'kampf.json').write_text(json.dumps({'keys':12,'pad':3,'touch':3,'enemy':16,'boss':8,'errors':run.errors},indent=2),encoding='utf8')

"""Chrome über HTTP. Echte Browser-Ereignisse, simuliertes Standard-Pad und Touch.
Die zweiten Prüfungen lesen die Pools einer getrennten Three.js-Testszene aus.
"""
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
import argparse
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import GAME, Handler, Run
from bedienung7 import PAD


class Site(Handler):
    def do_GET(self):
        if self.path not in ('/fehldruck/main.js', '/fehldruck/fx.js'):
            return super().do_GET()
        text = (GAME / self.path.split('/')[-1]).read_text('utf8')
        text = text.replace('return {event,update,reset,prepare,statistics};',
                            'return {event,update,reset,prepare,statistics,inkDrops,decals,particles,casings,pools};')
        text = text.replace('resize();menu()', """
          window.fokusBilder=images
          window.probeFocus=()=>({energy:s.energy,mode:s.mode,t:s.t,ui:s.uiTime,shots:s.stats.shots,
             yaw:s.p.yaw,z:s.p.z,active:!$('screenDots').hidden,voice:audio.stats().voiceCount})
          resize();menu()""")
        data = text.encode()
        self.send_response(200)
        self.send_header('Content-Type', 'text/javascript; charset=UTF-8')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)


MATRIX = """async()=>{
 const {createFX}=await import('./fx.js'),{newGame,step}=await import('./mission.js')
 const {injure,shot,fly}=await import('./combat.js'),{eyes}=await import('./space.js')
 const scene=new THREE.Scene(),fx=createFX(scene),active=q=>q.life>0
 const check=(yes,msg)=>{if(!yes)throw Error(msg)}
 const inks=()=>fx.inkDrops.filter(active)
 const marks=()=>fx.decals.filter(a=>a.bloody&&active(a))
 const {cast}=await import('./actors.js'),{koerper}=await import('./impact-pose.js')
 const crew=cast(scene,window.fokusBilder,newGame('combat')),camera=new THREE.PerspectiveCamera(67,16/9,.048,196)
 const signatures=new Map(),lengths={}
 let n=0
 for(const slow of [false,true])for(const low of [false,true]){
  for(const which of ['body','head','ko','shield','pump','arm','leg','wound','long']){
   for(const gore of ['full','reduced','off']){
    const s=newGame(false,'tower'),options={gore,low}
    const emit=e=>fx.event(s,e,options)
    fx.reset();s.energy=slow?100:0
    for(const e of s.enemies)e.stun=30
    if(slow)step(s,{slowPress:true},1/120,emit)
    const q=s.enemies[0]
    Object.assign(q,{x:29,y:0,z:42,yaw:which==='shield'?Math.PI:0,hp:85})
    const pos={x:29+(which==='leg'?-.2:which==='arm'?.31:0),y:which==='leg'?.53:['head','ko','shield'].includes(which)?1.66:1.09,z:42}
    const player={owner:'player',direct:true,ko:which==='ko'}
    if(which==='shield')q.shield=[1,1]
    if(which==='pump')shot(s,{type:'shot',id:'pump',origin:eyes(s.p),yaw:0,pitch:-.17,pellets:10,damage:23,range:9,spread:0,seed:3},emit)
    else if(which==='long'){
     q.hp=20000
     for(let k=0;k<260;k++){
      injure(s,q,6,pos,'mp',emit,player)
      emit({type:'case',id:'mp'})
      fx.update(s,.012,options)
     }
    }else if(['arm','leg','head'].includes(which)){
     // Seit dem Körpermodell erfordert die isolierte Extremprobe eine schwere Waffe.
     const zone=which==='head'?which:which+'R'
     injure(s,q,800,koerper(q,s.t)[zone],'m82',emit,player)
    }else injure(s,q,which==='wound'?15:800,pos,'pistol',emit,player)
    if(which==='pump'&&slow){
     check(s.projectiles.length===1&&q.hp===85,'Sofortschaden durch Schrot')
     for(let i=0;i<8;i++)fly(s,0,emit,1/120)
    }
    fx.update(s,.008,options)
    const id=which+slow+low, count=inks().length
    const signature=JSON.stringify([s.energy,s.stats,q.hp,q.zone,q.sever,q.stain])
    if(signatures.has(id))check(signatures.get(id)===signature,'Simulationsunterschied '+id)
    signatures.set(id,signature)
    const dry=['ko','shield'].includes(which)
    const expected=dry||['wound','long'].includes(which)?0:which==='head'?50:25
    check(s.energy===expected,'Energie '+which+' '+s.energy)
    check((count>0)===(gore!=='off'&&!dry),'Spritzer '+id+' '+gore+' '+count)
    if(gore==='full'&&expected){
     check(marks().some(a=>a.st===24&&a.y<.02),'Lache fehlt '+id)
     check(!marks().some(a=>a.y<0),'Unter dem Boden')
    }else check(!marks().some(a=>a.st===24),'Falsche Lache '+id)
    // Lose Teile gehören zum Figurenmodell. Off und Reduced lassen die
    // physische Simulation bestehen und entfernen die sichtbare Abtrennung.
    crew.select(s);camera.position.set(q.x,1.6,q.z+3);camera.lookAt(q.x,1.6,q.z);camera.updateMatrixWorld()
    crew.update(s,0,{...options,camera,viewHeight:648})
    const teile=[...crew.rigs[q.id].extras].filter(([name,o])=>o.visible&&/^Lose Teile · (leg|arm)/.test(name))
    check(teile.length===(gore==='full'&&['leg','arm'].includes(which)?1:0),'Abtrennung '+id)
    if(teile.length)check(teile[0][0]==='Lose Teile · '+which+'R','Falsche Gliedmasse')
    if(gore==='full'&&which==='head'){
     check(count>lengths['body'+slow+low],'Kopffächer')
     check(inks().some(a=>a.c===0x111218),'Schwarze Akzente')
    }
    if(gore==='full')lengths[id]=count
    check(fx.pools.every(p=>p.count<=p.userData.max),'Poolgrenze')
    fx.update(s,.01,{...options,gore:'off'})
    check(!inks().length&&!marks().length&&!fx.particles.some(a=>a.bloody&&active(a)),'Reste nach Aus')
    fx.update(s,.01,{...options,gore:'full'})
    check(!inks().length&&!marks().length,'Alte Farbe nach Voll')
    n++
   }
  }
 }
 // Dasselbe Geschoss vor Massivwand, Luftraum und Geschossdecke.
 const s=newGame(false,'tower'),options={gore:'full'}
 for(const [y,z] of [[0,19],[5,21],[10,8]]){
  fx.reset()
  const at={x:29,y:y+1.6,z}
  Object.assign(s.enemies[0],{x:29,y,z})
  fx.event(s,{type:'blood',at,velocity:{x:0,y:0,z:-1},target:0,zone:'head',lethal:true},options)
  const pool=marks().find(a=>a.st===24)
  if(y===5)check(!pool,'Schwebende Lache im Luftraum')
  else check(pool&&Math.abs(pool.y-y-.012)<.001,'Falsche Etage '+y)
  if(y===0)check(marks().some(a=>a.st===0&&Math.abs(a.z-17.711)<.001&&a.ry===0),'Keine Spur auf der Vorderseite')
  for(let j=0;j<85;j++)fx.update(s,1/60,options)
  if(y===0)check(marks().every(a=>a.z>=17.7),'Farbe hinter Massivwand')
  if(y===10)check(marks().every(a=>a.y>=10),'Farbe in anderer Etage')
  for(let j=0;j<120;j++)fx.update(s,.1,options)
  check(!marks().length&&!inks().length,'Lebensdauer überschritten')
 }
 return {n,head:lengths.headfalsefalse,body:lengths.bodyfalsefalse,phone:lengths.headfalsetrue}
}"""


def drive(browser, url, mobile, shots):
    r = Run(browser, url, mobile, shots)
    p = r.page
    if not mobile:
        p.add_init_script(PAD)
    read = lambda: p.evaluate('probeFocus()')
    try:
        p.goto(url + '/fehldruck/index.html', wait_until='domcontentloaded')
        r.menu()
        r.click('#sonder');r.click('#special')
        r.click('#tower');r.click('#ausgabeplan .red')
        r.visible('#reserve')
        r.wait('probeFocus().voice>0')
        assert read()['energy'] == 200
        if mobile:
            for w, h in [(844, 390), (390, 844)]:
                p.set_viewport_size(dict(width=w, height=h))
                r.width, r.height = w, h
                # Erst prüfen, wenn Kamera und Touch-Editor die neue Fenstergrösse benutzt haben.
                r.wait(f"innerWidth==={w} && innerHeight==={h}")
                r.frames(2)
                r.visible('#reserve')
                blocked = p.evaluate("""()=>[...document.querySelectorAll('#touch>button:not([hidden])')].flatMap(b=>{
                  const q=b.getBoundingClientRect(),hit=document.elementFromPoint(q.x+q.width/2,q.y+q.height/2)?.closest('button')
                  return hit===b?[]:[[b.dataset.key,q.x,q.y,hit?.dataset.key||hit?.id]]
                })""")
                assert not blocked, ('Taste verdeckt', w, h, blocked)
                r.shot('Belegung')
            r.click('#goal')
            r.wait("document.querySelector('#hint').textContent.includes('Säulen')")
            start = read()
            stick, look = (55, 590), (224, 356)
            fire, key = r.center('[data-key=fire]'), r.center('#reserve')
            for points in [(stick,), (stick, look), (stick, look, fire), (stick, look, fire, key)]:
                r.fingers('Start', *points)
            r.fingers('Move', (55, 551), (258, 350), fire, key)
            r.wait('probeFocus().active&&probeFocus().shots>0&&probeFocus().z<44.99&&probe.peak>=4')
            assert read()['yaw'] != start['yaw'] and read()['energy'] == 100
            r.shot('Fokus-Touch')
            r.fingers('End')
            r.click('#reserve')
            r.wait('!probeFocus().active')
            assert read()['energy'] == 100
            print('Vier Finger · Laufen, Blick, Feuer und Fokus, beide Ausrichtungen bestanden', flush=True)
        else:
            p.evaluate('samplePad({buttons:[6,12],frames:3})')
            r.wait("document.querySelector('#hint').textContent.includes('Säulen')")
            p.evaluate('samplePad({})')
            p.evaluate("document.querySelector('#hint').textContent=''")
            p.keyboard.press('h')
            r.wait("document.querySelector('#hint').textContent.includes('Säulen')")
            p.keyboard.down('z')
            r.wait('probeFocus().active')
            p.keyboard.down('z')
            p.mouse.move(523, 338)
            p.mouse.down()
            p.mouse.move(601, 331)
            p.mouse.up()
            r.wait('probeFocus().shots>0')
            r.shot('Fokus')
            p.keyboard.press('p')
            r.visible('#escape')
            paused = read()
            p.wait_for_timeout(350)
            assert read() == paused and paused['energy'] == 100
            p.keyboard.up('z')
            r.click('#resume')
            r.wait('probeFocus().active')
            p.keyboard.press('z')
            r.wait('!probeFocus().active')
            assert read()['energy'] == 100
            p.evaluate('samplePad({buttons:[15],axes:[0,0,.85,0],frames:3})')
            r.wait('probeFocus().active&&probeFocus().energy===0')
            p.evaluate('samplePad({buttons:[15],frames:4})')
            assert read()['active']
            p.evaluate('samplePad({})')
            p.context.new_cdp_session(p).send('Emulation.setFocusEmulationEnabled', {'enabled': False})
            other = p.context.new_page()
            other.bring_to_front()
            r.wait('probe.blurs>0')
            p.bring_to_front()
            other.close()
            r.visible('#escape')
            paused = read()
            p.wait_for_timeout(360)
            assert paused == read() and paused['active']
            r.click('#resume')
            r.wait('probeFocus().active')
            r.wait('!probeFocus().active')
            p.keyboard.press('p')
            r.visible('#escape')
            r.click('#pauseOpt')
            p.locator('#bulletTime').uncheck()
            r.click('#close')
            r.click('#resume')
            r.wait("document.querySelector('#reserve').hidden")
            print('Tastatur, Maus, simuliertes Standard-Pad, Pause, Tabwechsel und Abschalten bestanden', flush=True)
            print('Effektmatrix', p.evaluate(MATRIX), flush=True)
        r.check()
    except Exception:
        print('Fehler', r.errors, p.evaluate('window.probeFocus?.()'), flush=True)
        r.shot('Fehler')
        raise
    finally:
        r.context.close()


if __name__ == '__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('shots',nargs='?',type=Path)
    parser.add_argument('--gpu',action='store_true',help='Direct3D 11 statt SwiftShader')
    args=parser.parse_args()
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Site, directory=GAME.parent)) as host, sync_playwright() as pw:
        Thread(target=host.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(channel='chrome', headless=True,
                                     args=['--enable-gpu','--use-angle=d3d11'] if args.gpu else ['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        print('Chrome', browser.version, flush=True)
        try:
            for mobile in (False, True):
                drive(browser, f'http://127.0.0.1:{host.server_port}', mobile, args.shots)
        finally:
            browser.close()
            host.shutdown()

"""Üben über echte DOM-Ereignisse, emulierten Touch und virtuellen Controller.

Nur der Testserver ergänzt eine Zustandsansicht. Im optionalen Dauertest
laufen 180 Sekunden mit 120 Hz, ohne Pausen für die Ausgabegeräte.
"""
import argparse
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import Handler, Run, GAME, graphics
from bedienung7 import PAD


PROBE = """
window.hofprobe=()=>{
 const w=s.w,g=w.slots[w.slot]
 return {training:s.training,t:s.t,mode:s.mode,papier:!!s.papier,drill:s.drill?.id,
  guards:s.enemies.length,hp:s.p.hp,damage:s.trainingDamage,yaw:s.p.yaw,pitch:s.p.pitch,
  focus:focusLeft(s),energy:s.energy,id:g.id,selected:g.selected,mag:g.mag,
  shots:s.stats.shots,flights:s.projectiles.length,ready:!sperre(s),hand:g.turn,
  serieB:!!s.papier?.vorher,
  live:fx.aktiv(),wave:s.fireWaves?.length||0,zones:s.fireZones?.length||0}
}
window.messen=async()=>{
 const samples=[]
 for(let j=0;j<66;j++)samples.push(await new Promise(requestAnimationFrame))
 const sorted=samples.slice(6).map((q,i)=>q-samples[i+5]).sort((a,b)=>a-b)
 return [sorted[29],sorted[56]].map(n=>Math.round(n*100)/100)
}
window.messpunkt=()=>{Object.assign(s.p,{x:18,z:52,pitch:-.16,yaw:.17});previous=null}
window.belasten=()=>{
 const anfang=s.t,n=120*180,maxima=[],before=s.stats.shots
 let hostile=0,peak=[0,0,0,0]
 const visual=e=>{
  if(e.type==='hostile')hostile++
  fx.event(s,e,options,visual)
 }
 const start=performance.now()
 for(let j=0;j<n;j++){
  // Druck bis zum letzten Tropfen. Nachladen bleibt ein echter Handgriff.
  const g=s.w.slots[s.w.slot],fire=g.mag>0&&!s.w.reload
  step(s,{fire,reload:!fire&&!s.w.reload,dx:Math.sin(j/360)*.00095},dt,visual)
  if(j%4===3){
   fx.update(s,dt*4,options)
   const counts=[s.projectiles.length,s.fireWaves?.length||0,s.fireZones?.length||0,fx.aktiv().active]
   for(let i=0;i<4;i++)peak[i]=Math.max(peak[i],counts[i])
  }
  if((j+1)%7200===0){
   maxima.push({peak,active:fx.aktiv().active,guards:s.enemies.length,steps:j+1})
   peak=[0,0,0,0]
  }
 }
 previous=null;lag=0;last=performance.now()
 return {seconds:Math.round(s.t-anfang),shots:s.stats.shots-before,hostile,maxima,ms:Math.round(last-start)}
}
resize();menu()
"""


class Site(Handler):
    def do_GET(self):
        if self.path not in ('/fehldruck/main.js', '/fehldruck/fx.js'):
            return super().do_GET()
        js = (GAME / self.path.split('/')[-1]).read_text('utf8')
        if self.path.endswith('main.js'):
            js = ("import {focusLeft} from './fokus.js'\nimport {sperre} from './montage.js'\n" +
                  js.replace('resize();menu()', PROBE))
        else:
            js = js.replace('return {event,update,reset,prepare,statistics};', """
              function aktiv(){
                const pools=[particles,inkDrops,decals,casings,magazines,traces]
                return {active:pools.reduce((n,a)=>n+a.filter(v=>v.life>0).length,0),
                 limit:pools.reduce((n,a)=>n+a.length,0)}
              }
              return {event,update,reset,prepare,aktiv};""")
        body = js.encode('utf8')
        self.send_response(200)
        self.send_header('Content-Type', 'text/javascript; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)


def run(browser, origin, mobile, args):
    r = Run(browser, origin, mobile, args.shots)
    p = r.page
    p.set_default_timeout(24000)
    if not mobile:
        p.add_init_script(PAD)
    try:
        def state():
            return p.evaluate('hofprobe()')

        def ready():
            r.wait("hofprobe().ready&&hofprobe().mode==='play'")

        def wechsel(compare):
            r.pause()
            r.shot('Trainingspause')
            r.click('#rangeMode')
            r.wait("hofprobe().training==='range' && document.querySelector('#reserve').hidden")
            r.pause()
            r.click('#combatMode')
            r.wait("hofprobe().training==='combat' && hofprobe().energy===200")
            r.pause()
            if compare:
                assert original==storage(), (original,storage())
            r.click('#openTrials')
            r.shot('Zeitpruefungen')
            r.click('#start-kopf')
            r.wait("hofprobe().drill==='kopf' && document.querySelector('#reserve').hidden")
            r.shot('Zeitpruefung-Kopf')
            r.pause()
            r.click('#combatMode')
            r.wait("hofprobe().training==='combat' && hofprobe().guards===3 && !hofprobe().drill")
            assert not state()['flights'] and not state()['zones']
            print('Pause, Stand, Zeitprüfung und zurück bestanden',flush=True)

        def storage():
            return p.evaluate("Object.entries(localStorage).filter(([k])=>k.startsWith('nassfutter.fehldruck.')&&!k.includes('options')).sort()")

        def pad(*buttons):
            p.evaluate("buttons=>samplePad({buttons,frames:3})", list(buttons))
            p.evaluate("samplePad({})")

        p.goto(origin + '/fehldruck/', wait_until='domcontentloaded')
        r.menu()
        original = storage()
        r.click('#practice')
        r.enter()
        ready()
        start = state()
        assert start['training'] == 'combat' and start['guards'] == 3 and start['energy'] == 200
        r.visible('#reserve')
        if mobile:
            for w, h in [(844,390), (390,844)]:
                r.resize(w, h)
                r.visible('#reserve')
                for sel in ['#reserve','[data-key=fire]','[data-key=aim]','#goal','#pause']:
                    assert p.eval_on_selector(sel, """e=>{
                     const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
                     return r.left>=0&&r.right<=innerWidth+.1&&r.bottom<=innerHeight+.1&&e.contains(hit)
                    }"""), (w,h,sel)
                assert p.evaluate("""()=>{
                 const g=document.querySelector('#goal').getBoundingClientRect()
                 const a=document.querySelector('#armament').getBoundingClientRect()
                 return g.bottom<=a.top||g.right<=a.left
                }"""), 'Papierprobe überdeckt Munition'
                r.shot('Uebungshof')
                r.click('#reserve')
                r.wait('hofprobe().focus>0')
                r.click('#goal')
                r.wait('hofprobe().papier && !hofprobe().focus && !hofprobe().flights')
                r.click('#goal')
                r.wait('!hofprobe().papier')
                r.pause()
                r.click('#checkpoint')
                r.wait('hofprobe().energy===200')
                ready()
                # Abbrechen muss Vorschau und Eingabesperre gemeinsam aufheben.
                r.fingers('Start', r.center('[data-key=swap]'))
                r.visible('#weaponWheel')
                r.fingers('End')
                r.click('#umbauen')
                r.visible('#montage.bereit')
                r.click('#montage [data-part=load]')
                r.click('#montage [data-value=hard]')
                r.click('#montage [data-action=back]')
                ready()
                assert state()['selected']=='normal'
                old=state()['yaw']
                r.fingers('Start',(round(w*.57),round(h*.41)))
                r.fingers('Move',(round(w*.62),round(h*.43)))
                r.fingers('End')
                r.wait(f"Math.abs(hofprobe().yaw-{old})>.02")
                r.frames(12)
                print('Touch', w, h, 'Fokus, Papier, Abbruch, Blick', flush=True)
        else:
            p.keyboard.press('z')
            r.wait('hofprobe().focus>0 && hofprobe().energy===100')
            p.keyboard.press('z')
            r.wait('!hofprobe().focus')
            pad(15)
            r.wait('hofprobe().focus>0 && hofprobe().energy===0')
            pad(6, 12)
            r.wait('hofprobe().papier && !hofprobe().focus')
            p.mouse.click(682, 382)
            r.wait('hofprobe().shots===1')
            p.keyboard.press('o')
            r.frames()
            p.keyboard.press('o')
            r.wait('!hofprobe().papier')
            r.pause()
            r.click('#trainingDamage')
            r.click('#checkpoint')
            ready()
            assert not state()['damage'] and state()['energy']==200
            p.keyboard.press('Shift+5')
            r.wait("hofprobe().id==='fern' && hofprobe().ready")
            r.shot('Fernsatz-Hof')
            p.keyboard.press('i')
            r.frames(18)
            r.shot('Fernsatz-Pruefen')
            ready()
            p.keyboard.press('Shift+9')
            r.wait("hofprobe().id==='flamer' && hofprobe().ready")
            p.mouse.down()
            r.wait('hofprobe().wave>0')
            r.shot('Hitzesatz-Hof')
            p.mouse.up()
            ready()
            print('Desktop, Maus und synthetisches Gamepad bestanden', flush=True)
            if args.dauer:
                p.evaluate('messpunkt()')
                p.mouse.down()
                r.wait('hofprobe().shots>=6')
                before = p.evaluate('messen()')
                p.mouse.up()
                ready()
                start = state()
                data = p.evaluate('belasten()')
                p.mouse.down()
                r.wait('hofprobe().wave>0')
                after = p.evaluate('messen()')
                p.mouse.up()
                end = state()
                print('Dauertest',data,'Median/p95 ms vorher',before,'nachher',after,
                      'Effekte',start['live'],end['live'],flush=True)
                assert data['seconds']==180 and data['shots']>400 and data['hostile']>0
                assert start['live']['limit']==end['live']['limit']
                assert all(n['guards']==3 and n['peak'][1]<=7 and n['peak'][2]<=14 and
                           n['peak'][3]<=end['live']['limit'] for n in data['maxima'])
        wechsel(True)
        if mobile:
            for w, h in [(568,320), (320,568)]:
                r.resize(w, h)
                ready()
                r.shot('Uebungshof')
                r.click('#reserve')
                r.wait('hofprobe().focus>0')
                r.click('#goal')
                r.wait('hofprobe().papier&&!hofprobe().focus')
                r.click('[data-key=fire]')
                r.wait('hofprobe().shots===1')
                r.click('#goal')
                r.wait('hofprobe().serieB')
                r.shot('Papierprobe')
                r.click('#goal')
                r.wait('!hofprobe().papier')
                wechsel(False)
                print('Touch', w, h, 'Papier A/B, Schiessstand, Zeitprüfung und Gefecht', flush=True)
        r.check()
    except Exception:
        print('Fehler',r.errors[:5], p.evaluate('window.hofprobe?.()'),flush=True)
        r.shot('Training-Fehler')
        raise
    finally:
        r.context.close()


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--shots', type=Path)
    parser.add_argument('--dauer', action='store_true')
    parser.add_argument('--mode', choices=['desktop','touch','alle'], default='alle')
    args=parser.parse_args()
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=GAME.parent)) as host,sync_playwright() as pw:
        Thread(target=host.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'])
        graphics(browser)
        try:
            for mobile in [False,True]:
                if args.mode=='desktop' and mobile or args.mode=='touch' and not mobile:
                    continue
                run(browser,f'http://127.0.0.1:{host.server_port}',mobile,args)
        finally:
            browser.close()
            host.shutdown()

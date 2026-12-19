"""Kontaktstreifen im echten WebGL-Pfad. python fehldruck/tests/panels.py [--root PFAD] [--gpu] [--sheet DATEI]"""
import argparse
import base64
import functools
import http.server
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import Handler, GAME

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--root',type=Path,default=GAME.parent)
parser.add_argument('--gpu',action='store_true')
parser.add_argument('--sheet',type=Path,help='Optionale Kontaktkopie der aufgenommenen Kacheln')
args=parser.parse_args()

# Nur die auf localhost ausgelieferte Kopie erhält einen kontrollierten Taktgeber.
# Kampfereignisse, Posen, Treffer, Kamera, RenderTarget, HUD und CSS stammen aus dem Spiel.
PROBE=r"""
window.panelProbe=async mini=>{
  const {injure,hurt}=await import('./combat.js'),{pickup}=await import('./weapons.js')
  const {focus}=await import('./mission.js')
  const modes=mini?['Kopf','Bolzen','Kompakt','Aus']:['Einzel','Kopf','Fall','Rolle','Bolzen','Mehrfach','Boss','KO','Reduziert','Neutral','Pause','Tod','Kompakt','Aus']
  const sheet=document.createElement('canvas'),paper=sheet.getContext('2d')
  sheet.width=775;sheet.height=130*modes.length
  paper.fillStyle='#ece8d7';paper.fillRect(0,0,sheet.width,sheet.height)
  const root=$('strip'),reports=[],checks=[]
  const expect=(test,why)=>{if(!test)throw Error(modes[reports.length]+' / '+why)}
  const compact=innerWidth<760||innerHeight<470
  const wait=()=>new Promise(resolve=>requestAnimationFrame(resolve))
  const captures=new Map()
  function analyse(c){
    // Bildzentrum ohne Nummer, Waffensymbol oder Prüfwort prüfen.
    const data=c.getContext('2d').getImageData(32,21,132,54).data
    let lo=255,hi=0,total=0,sq=0,coverage=0,sum=0
    for(let k=0;k<data.length;k+=4){
      const v=(data[k]+2*data[k+1]+data[k+2])/4
      lo=Math.min(lo,v);hi=Math.max(hi,v);total+=v;sq+=v*v
      if(data[k+3]>230)coverage++
      sum=(Math.imul(sum,31)+Math.floor(v))>>>0
    }
    const n=data.length/4
    expect(coverage/n>.92&&hi-lo>25&&total/n>6&&sq/n-(total/n)**2>50,
           'leere oder flache Aufnahme '+[lo,hi,total/n,coverage/n])
    return sum
  }
  for(const name of modes){
    const row=reports.length
    begin(newGame(),false)
    Object.assign(options,{strip:name==='Aus'?'off':name==='Kompakt'?'compact':'full',
      gore:name==='Reduziert'?'reduced':name==='Neutral'?'off':'full',low:mini})
    s.t=31;s.stage=2;s.checkpoint=2;s.vanAt=2
    Object.assign(s.flags,{entry:true,call:true,card:true,shot:true,intro:true,debt:true})
    Object.assign(s.p,{x:22,y:0,z:29.4,yaw:0,pitch:-.035})
    let e=s.enemies[3]
    Object.assign(e,{x:22,y:0,z:25.4,yaw:Math.PI})
    for(const other of s.enemies)other.stun=80
    if(name==='Fall'){
      e=s.enemies[7];Object.assign(e,{x:42,y:5,z:19.87,yaw:0})
      Object.assign(s.p,{x:42,y:5,z:16.8,yaw:Math.PI})
    }
    if(name==='Rolle'){
      Object.assign(s.p,{x:15.6,z:23.52,yaw:-.63,pitch:-.25})
      Object.assign(e,{x:16.9,z:20.4})
    }
    if(name==='KO'){e.z=s.p.z-1.46;e.yaw=0}
    if(name==='Bolzen')pickup(s.w,'bow',s.t-1)
    if(name==='Boss'){
      s.stage=5;s.checkpoint=5;s.bossAt=26
      Object.assign(s.flags,{swap:true,broken:true,stopped:true,plate:true,side:true,jam:true})
      e=s.enemies.at(-1)
      Object.assign(e,{x:49,y:0,z:49,hp:51,shield:null,yaw:Math.PI})
      Object.assign(s.p,{x:49,y:0,z:54,yaw:0})
    }
    const run=(n,input={})=>{for(let i=0;i<n;i++)step(s,i?{}:input,dt,emit)}
    const frame=(delta=.05)=>{previous=null;audio.update(s,delta);render(delta)}
    for(let cycle=0;cycle<5;cycle++){run(7);frame(.058)}
    expect(root.hidden&&root.children.length===0,'veraltete Aufnahme nach Neustart')
    const hit=(enemy,height,id='pistol',strength=37)=>
      injure(s,enemy,strength,{x:enemy.x,y:enemy.y+height,z:enemy.z},id,emit)
    if(name==='Einzel'||name==='Aus'){
      hit(e,1.15)
      frame()
      expect(e.hp>0&&root.hidden,'Kontaktstreifen bei blossem Treffer')
      hit(e,1.15);hit(e,1.15)
    }else if(name==='KO'||name==='Rolle'){
      const action=name==='KO'?'grip':'roll'
      expect(focus(s)?.key===action,'Fokus '+focus(s)?.key)
      run(1,{use:true})
      expect(name==='KO'?e.ko:s.flags.roll,'Umgebungsaktion fehlt')
    }else if(name==='Bolzen'){
      run(1,{pressed:true,fire:true,aim:true})
      expect(e.hp>0&&root.hidden&&s.projectiles.length===1,'Bolzen trifft vor der Flugzeit')
      for(let i=0;i<40&&e.hp>0;i++)run(1)
    }else if(name==='Fall')hit(e,1.13,'pump',120)
    else if(name==='Boss'){
      hit(s.enemies[4],1.72)
      frame()
      hit(e,1.44,'rifle',144)
      expect(s.flags.bossDead,'Bosspriorität')
    }else if(name==='Mehrfach'){
      hit(e,1.68);hit(s.enemies[4],1.68)
      expect(root.dataset.count==='×2','fehlender Zähler')
    }else hit(e,1.68,name==='Reduziert'||name==='Neutral'?'rifle':'pistol')
    expect(e.hp===0,'kein bestätigter Abschuss')
    const one=['Einzel','Kompakt'].includes(name)
    const seq=[],signs=[]
    const panel=()=>{
      frame()
      const list=[...root.children]
      if(name==='Aus'){expect(root.hidden&&!list.length,'trotz Aus sichtbar');return}
      expect(!root.hidden&&list.length>0,'kein Bild')
      const tile=list.at(-1)
      if(!seq.includes(tile)){
        const stamp=analyse(tile)
        expect(!signs.includes(stamp),'dieselbe Aufnahme wiederholt')
        signs.push(stamp)
        paper.drawImage(tile,141+seq.length*211,row*130+3)
        seq.push(tile)
      }
      expect(list.length===(compact?1:seq.length),'falsche Kachelzahl')
    }
    paper.fillStyle='#171517';paper.font='22px Block';paper.fillText(name,12,row*130+66)
    panel()
    if(name==='Aus'){reports.push([name,0]);continue}
    if(name==='Pause'){
      const start=s.t,first=seq[0]
      pause();await wait();await wait()
      expect(s.mode==='paused'&&s.t===start&&root.firstChild===first&&!$('escape').hidden,'Pause')
      resume()
    }
    if(name==='Tod'){
      hurt(s,999,e,emit);frame()
      expect(s.mode==='dead'&&root.hidden&&root.children.length===0,'Tod löscht nicht')
      reports.push([name,seq.length]);continue
    }
    const x=s.p.x
    run(10,{x:.9});panel();expect(seq.length===1,'zweites Bild vor 95 ms')
    expect(s.p.x!==x,'Steuerung blockiert')
    run(3);panel();expect(seq.length===(one?1:2),'zweites Bild')
    run(14);panel();expect(seq.length===(one?1:2),'drittes Bild vor 240 ms')
    run(4);panel();expect(seq.length===(one?1:3),'Folgeaufnahme')
    if(name==='Fall')expect(e.y<4.6,'kein realer Sturz')
    if(name==='Reduziert'||name==='Neutral')expect(actors.rigs[e.id].limbs[0].arm.visible,'Körperfragment bei Reduktion')
    if(name==='Kopf')captures.set('head',signs[0])
    if(name==='Boss')expect(signs[0]!==captures.get('head'),'altes Bild nach Boss')
    run(92);frame()
    expect(!root.hidden&&root.style.transform.includes('-'),'Einzug')
    run(20);frame()
    expect(root.hidden,'Streifen bleibt sichtbar')
    reports.push([name,seq.length]);await wait()
  }
  return {reports,sheet:sheet.toDataURL('image/jpeg',.91)}
}
"""
class Site(Handler):
    def do_GET(self):
        if self.path!='/fehldruck/main.js':
            return super().do_GET()
        src=(GAME/'main.js').read_text('utf-8')
        assert 'resize();menu()' in src and 'requestAnimationFrame(animate)' in src
        payload=src.replace('requestAnimationFrame(animate)','void 0').replace('resize();menu()',PROBE+'\n resize();menu()').encode()
        self.send_response(200)
        self.send_header('Content-Type','text/javascript')
        self.send_header('Content-Length',str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

handler=functools.partial(Site,directory=str(args.root.resolve()))
with http.server.ThreadingHTTPServer(('127.0.0.1',0),handler) as host,sync_playwright() as pw:
    Thread(target=host.serve_forever,daemon=True).start()
    try:
        browser=pw.chromium.launch(channel='chrome',headless=True,
          args=['--enable-gpu','--use-angle=d3d11'] if args.gpu else ['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
        for width,height,small in [(1366,768,False),(740,360,True)]:
            p=browser.new_page(viewport={'width':width,'height':height},has_touch=small,is_mobile=small)
            errors=[]
            p.on('pageerror',lambda e:errors.append(str(e)))
            p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
            p.goto(f'http://127.0.0.1:{host.server_port}/fehldruck/')
            p.wait_for_selector('#menu:visible,#fail:visible')
            assert p.locator('#menu').is_visible(),errors
            if small:p.locator('#new').tap()
            else:p.locator('#new').click()
            result=p.evaluate('small=>panelProbe(small)',small)
            assert not errors,errors
            print(browser.version,width,height,result['reports'],flush=True)
            if args.sheet and not small:args.sheet.write_bytes(base64.b64decode(result['sheet'].split(',')[1]))
            p.close()
        browser.close()
    finally:host.shutdown()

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
  const modes=mini?['Kopf','Bolzen','Verdeckt','Akte','Kompakt','Aus']:['Einzel','Kopf','Fall','Stoss','Steg','Rolle','Band','Bündel','Bolzen','Mehrfach','Boss','Presse','KO','Reduziert','Neutral','Pause','Akte','Tisch','Schloss','Tod','Kompakt','Aus']
  const draw=CanvasRenderingContext2D.prototype.drawImage
  let crops=0
  CanvasRenderingContext2D.prototype.drawImage=function(src,...args){
    if(src===renderer.domElement&&this.canvas.width===208)crops++
    return draw.call(this,src,...args)
  }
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
    if(['Fall','Stoss','Steg'].includes(name)){
      e=s.enemies[7];Object.assign(e,{x:31,y:5,z:name==='Steg'?17.9:19.8,yaw:0})
      Object.assign(s.p,{x:31,y:5,z:name==='Stoss'?18.28:16.8,yaw:Math.PI})
      if(name==='Stoss')e.hp=72
    }
    if(name==='Rolle'){
      Object.assign(s.p,{x:15.6,z:23.52,yaw:-.63,pitch:-.25})
      Object.assign(e,{x:16.9,z:20.4})
    }
    if(name==='Band'){
      s.stage=4;s.checkpoint=4;s.flags.plate=true
      Object.assign(s.p,{x:72.3,z:52.85,yaw:0,pitch:-.23})
      e=s.enemies[16];Object.assign(e,{x:73,z:51.14,yaw:Math.PI})
    }
    if(name==='KO'){e.z=s.p.z-1.46;e.yaw=0}
    if(name==='Bolzen')pickup(s.w,'bow',s.t-1)
    if(['Boss','Bündel','Presse'].includes(name)){
      s.stage=5;s.checkpoint=5;s.bossAt=26
      Object.assign(s.flags,{swap:true,broken:true,stopped:true,plate:true,side:true,jam:true})
      e=s.enemies.at(-1)
      Object.assign(e,{x:49,y:0,z:49,hp:51,shield:null,yaw:Math.PI})
      Object.assign(s.p,{x:49,y:0,z:54,yaw:0})
      if(name==='Bündel'){
        Object.assign(s.p,{x:56,z:41,yaw:Math.PI,pitch:-.31})
        Object.assign(e,{x:51,y:5,z:38.05})
      }
      if(name==='Presse'){
        Object.assign(s.p,{x:38.6,z:55,yaw:-Math.PI/2,pitch:-.26})
        Object.assign(e,{x:37.7,z:54.55})
      }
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
    }else if(['KO','Rolle','Bündel','Band','Presse'].includes(name)){
      const action=({KO:'grip',Rolle:'roll',Bündel:'bundle',Band:'conveyor',Presse:'press'})[name]
      expect(focus(s)?.key===action,'Fokus '+focus(s)?.key)
      run(1,{use:true})
      if(name==='KO')expect(e.ko,'Griff fehlt')
      else if(name==='Presse')expect(s.flags.crushed,'Presse fehlt')
      else{
        expect(s.flags[action]&&e.hp>0&&root.hidden,'Schaden vor dem physischen Kontakt')
        for(let i=0;i<160&&e.hp>0;i++){run(1);if(e.hp>0&&i%6===0)frame()}
        expect(e[action+'Hit'],'Maschine berührt Ziel nicht')
      }
    }else if(name==='Bolzen'){
      run(1,{pressed:true,fire:true,aim:true})
      expect(e.hp>0&&root.hidden&&s.projectiles.length===1,'Bolzen trifft vor der Flugzeit')
      for(let i=0;i<40&&e.hp>0;i++)run(1)
    }else if(name==='Stoss'){
      run(1,{melee:true})
      expect(e.hp===72&&root.hidden,'Stoss trifft bereits vor dem Handkontakt')
      for(let i=0;i<18&&e.hp===72;i++)run(1)
      expect(e.hp>0&&e.hp<72&&root.hidden,'Stoss ohne Fall bereits tödlich')
      for(let i=0;i<140&&e.hp>0;i++){run(1);if(e.hp>0&&i%6===0)frame()}
      expect(e.y===0&&e.hp===0,'Aufprall des lebenden Ziels')
    }else if(name==='Fall'||name==='Steg')hit(e,1.13,'pump',120)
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
    const one=['Einzel','Steg','Kompakt'].includes(name)
    const seq=[],signs=[]
    const panel=async()=>{
      frame();await strip.ready
      const list=[...root.children]
      if(name==='Aus'){expect(root.hidden&&!list.length,'trotz Aus sichtbar');return}
      expect(!root.hidden&&list.length>0,'kein Bild '+s.mode+' '+s.t)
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
    if(name==='Pause'){
      frame();pause();await strip.ready
      expect(root.children.length===0,'verspätete Kachel in Pause')
      resume()
    }
    if(['Akte','Tisch','Schloss'].includes(name)){
      // Eine noch ausstehende GPU-Übertragung darf in der Lektüre weder
      // aufblitzen noch verloren gehen. Simulationszeit bleibt unverändert.
      frame()
      const world=s.t,ui=s.uiTime
      s.mode=name==='Schloss'?'lock':'table'
      s.reading=name==='Akte'?'nachtrag':null
      s.dial=0
      frame(0);await strip.ready
      expect(root.hidden&&root.children.length===0,'verspätete Kachel beim Lesen')
      run(300);frame(0)
      expect(s.t===world&&s.uiTime-ui>2.49&&root.hidden,'Streifenzeit beim Lesen')
      run(1,{cancel:true})
      expect(s.mode==='play','Lesen schliesst nicht')
    }
    await panel()
    crops=0
    if(name==='Verdeckt'){
      // Das bereits getroffene Ziel bleibt im Frustum, das geschlossene
      // Annahmetor verdeckt es nun vollständig aus Sicht der Hauptkamera.
      s.p.z=34;s.flags.entry=false;s.p.pitch=-.06
    }
    if(name==='Aus'){reports.push([name,0]);continue}
    if(name==='Pause'){
      const start=s.t,first=seq[0]
      pause();await wait();await wait()
      expect(s.mode==='paused'&&s.t===start&&root.firstChild===first&&!$('escape').hidden,'Pause')
      resume()
    }
    if(name==='Akte'){
      const tile=root.firstChild
      s.mode='table';s.reading='nachtrag';run(180);frame(0)
      expect(root.hidden&&root.firstChild===tile,'vorhandenes Bild beim Lesen gelöscht')
      run(1,{cancel:true});await panel()
      expect(!root.hidden&&root.firstChild===tile,'Bild nach Rückkehr ersetzt')
    }
    if(name==='Tod'){
      run(15);frame()
      const pending=strip.ready
      hurt(s,999,e,emit);frame();await pending
      expect(s.mode==='dead'&&root.hidden&&root.children.length===0,'Tod löscht nicht')
      reports.push([name,seq.length]);continue
    }
    const {x,z}=s.p
    run(10,{x:.9});await panel();expect(seq.length===1,'zweites Bild vor 95 ms')
    expect(s.p.x!==x||s.p.z!==z,'Steuerung blockiert')
    run(3);await panel();expect(seq.length===(one?1:2),'zweites Bild')
    run(14);await panel();expect(seq.length===(one?1:2),'drittes Bild vor 240 ms')
    run(4);await panel();expect(seq.length===(one?1:3),'Folgeaufnahme')
    if(name==='Fall'){
      expect(e.y<4.97,'kein realer Sturz')
      paper.drawImage(seq[0],141,row*130+3)
    }
    if(name==='Steg')expect(e.y===5,'Stegtest verlässt die Plattform')
    if(name==='Verdeckt')expect(crops===0,'Hauptbild trotz geschlossener Tür ausgeschnitten')
    if(mini&&name==='Kopf')expect(crops>0,'sichtbaren Bildausschnitt nicht verwendet')
    if(name==='Reduziert'||name==='Neutral')expect(actors.rigs[e.id].limbs[0].arm.visible,'Körperfragment bei Reduktion')
    if(name==='Kopf')captures.set('head',signs[0])
    if(name==='Boss')expect(signs[0]!==captures.get('head'),'altes Bild nach Boss')
    run(92);frame()
    expect(!root.hidden&&root.style.transform.includes('-'),'Einzug')
    run(20);frame()
    expect(root.hidden,'Streifen bleibt sichtbar')
    reports.push([name,seq.length]);await wait()
  }
  CanvasRenderingContext2D.prototype.drawImage=draw
  // Ortsgenaue Effekte und Wiederherstellung aus demselben JSON wie im Spiel.
  begin(newGame(),false)
  Object.assign(options,{gore:'off',flash:true})
  const {breakables,solids}=await import('./layout.js')
  const {impact,prepareGate,advanceGate}=await import('./environment.js')
  const log=[]
  const record=e=>{if(e.type==='sound')log.push(e.name);emit(e)}
  const chips=scene.getObjectByName('Glassplitter'),scars=scene.getObjectByName('Einschüsse')
  const matrix=new T.Matrix4(),v=new T.Vector3()
  const centre=(inst,index)=>{
    inst.getMatrixAt(index,matrix)
    return v.setFromMatrixPosition(matrix)
  }
  s.t=32;s.stage=5;s.damage={};s.marks=[];s.flags.entry=true
  for(const kind of ['pane','lamp','roll']){
    fx.reset()
    const b=breakables.find(q=>q.kind===kind),id=b.damageId
    Object.assign(s.p,{x:b.x,z:b.z+3.4,y:0,yaw:0})
    const pos={x:b.x,y:b.y,z:b.z+b.d*.5}
    impact(s,{body:b,at:pos},{id:'rifle'},record)
    expect(s.damage[id]?.level===1&&log.at(-1)===({pane:'paneBreak',lamp:'lampBreak',roll:'rollTear'})[kind],'Schadensereignis '+kind)
    render(.016)
    if(kind==='roll'){
      s.t+=.4;render(.016)
      expect(scene.getObjectByName('reel-'+id).scale.x<.82,'Rolle unverändert')
      impact(s,{body:b,at:pos},{id:'rifle'},record)
      s.t+=.4;render(.016)
      expect(scene.getObjectByName('reel-'+id).scale.x<.55&&s.damage[id].level===2,'zweite Papierschicht')
    }else{
      expect(chips.count>=16&&centre(chips,0).distanceTo(pos)<.2,'Splitter am falschen Ort')
      expect(!scene.getObjectByName('intact-'+id).visible,'zerbrochene Fläche noch sichtbar')
    }
    checks.push(kind)
  }
  fx.reset()
  const p={x:34.2,y:1.71,z:38.3}
  const brick=solids.find(q=>q.x===34&&q.kind==='brick'&&q.y<3.5)
  impact(s,{body:brick,at:p},{id:'pistol'},record)
  expect(s.marks.length===1,'fehlende dauerhafte Marke')
  s.p.x=37;s.p.z=38.3;s.p.yaw=-Math.PI/2
  for(const gore of ['off','reduced','full']){
    options.gore=gore;fx.reset()
    s=JSON.parse(JSON.stringify(s));s.t+=30;render(.016)
    expect(scars.count===1&&Math.abs(centre(scars,0).x-p.x-.011)<.0001,'Einschuss nach Laden '+gore)
    v.set(0,0,1).transformDirection(matrix)
    expect(v.x>.999,'Marke zeigt in falsche Richtung')
    checks.push('mark-'+gore)
  }
  const boss=s.enemies.at(-1)
  const place={x:46,y:.942,z:54}
  Object.assign(boss,{slam:s.t,missedAt:s.t,tableHit:place})
  render(.016)
  expect(scars.count===2&&Math.abs(centre(scars,1).y-place.y-.016)<.0001,'falsche Höhe des Tischabdrucks')
  checks.push('stamp')
  const bits=scene.getObjectByName('Druckfarbe und Hülsen').children.find(m=>m.geometry?.type==='BoxGeometry')
  fx.reset();render(0)
  const before=bits.count
  s.flags.swap=true;s.bossAt=s.t;log.length=0
  prepareGate(s,record);render(0)
  expect(bits.count>=before+18,'Warnstreifen am Boden fehlen')
  const moveGate=n=>{for(let i=0;i<n;i++){s.t+=dt;advanceGate(s,dt,record)}}
  moveGate(220);expect(s.dispatchLift===0,'Tor nicht geschlossen')
  s.flags.bossDead=true;s.victoryAt=s.t;moveGate(110)
  expect(s.dispatchLift===1&&log.join(',')==='gateWarn,gateClose,gateStop,gateOpen,gateStop','Torgeräusche '+log)
  checks.push('gate')
  return {reports,checks,sheet:sheet.toDataURL('image/jpeg',.91)}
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
            assert not errors,errors
            p.wait_for_selector('#menu:visible,#fail:visible')
            assert p.locator('#menu').is_visible(),errors
            if small:p.locator('#sonder').tap();p.locator('#erst').tap();p.locator('#new').tap()
            else:p.locator('#sonder').click();p.locator('#erst').click();p.locator('#new').click()
            result=p.evaluate('small=>panelProbe(small)',small)
            assert not errors,errors
            print(browser.version,width,height,result['reports'],result['checks'],flush=True)
            if args.sheet and not small:args.sheet.write_bytes(base64.b64decode(result['sheet'].split(',')[1]))
            p.close()
        browser.close()
    finally:host.shutdown()

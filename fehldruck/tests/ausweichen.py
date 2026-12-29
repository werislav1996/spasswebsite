"""Zwei Abzweigungen ab demselben Lift-Kontrollpunkt im Hochhaus.
Das Spiel steuert Gegner, Schüsse, Treffer und Kamera. Eine Messleiste
und die kleine Aufsicht lesen ausschliesslich echte Ereignisse und Positionen.
Nach dem ersten scharfen Schuss zeigt der Film jeden einzelnen 120-Hz-Takt.
"""
import argparse
from functools import partial
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import GAME, Handler, graphics

CODE=r"""
const sheet=document.createElement('canvas')
sheet.width=innerWidth;sheet.height=innerHeight
sheet.style.cssText='pointer-events:none;position:fixed;inset:0;z-index:1000'
document.body.append(sheet)
const ctx=sheet.getContext('2d')
const gold='#ffb543',blue='#5eedef',paper='#fff5df',ink='#111522'
function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function label(x,y,v,c=paper,size=14,bold=700){
 ctx.font=bold+' '+size+'px Arial';ctx.fillStyle=c;ctx.fillText(v,x,y)
}
function circle(x,y,r,c){
 ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()
}
let dive,mark,n,enabled,armor,warnings,record,opponent,contact
function remember(a){
 if(a.warning)warnings++
 if(a.type==='hostile'&&!a.warning&&mark==null){
  mark=n;opponent=a.attacker
  const g=s.projectiles.find(q=>q.owner==='guard'&&q.shooter===opponent)
  if(!g||!a.flight||a.end)throw Error('Kein realer Flug')
  record.direction=g.rays[0].direction
  record.muzzle=g.origin
  record.life=s.p.armor
 }
 if(mark!=null){
  if(a.type==='shot')record.shot=n-mark
  if(a.type==='blood'&&a.target===opponent)record.hit=n-mark
  if(a.type==='sound'&&a.name==='whiz')record.pass=n-mark
  if(a.type==='sound'&&a.name==='hurt'&&record.hurt==null)record.hurt=n-mark
  if(a.type==='impact'&&a.id==='mp'&&a.pos.z<1){
   contact=a.pos;record.wall=n-mark;record.position=contact
  }
 }
 emit(a)
}
function drawProof(){
 const time=n-mark,ms=Math.round(time*1000/120)
 const c=dive?blue:gold,active=mark!=null
 ctx.clearRect(0,0,sheet.width,sheet.height)
 const x=sheet.width/2-203,y=sheet.height-79
 box(x,y,406,60,'rgba(12,15,25,.92)')
 box(x,y,5,60,c)
 label(x+17,y+23,dive?'02    HECHTSPRUNG':'01    STEHEN BLEIBEN',c,16)
 const status=!active?enabled?'Fokus aktiv':'Die Lifttür öffnet sich':
  record.hurt!=null?'Treffer   /   Rüstung '+armor+' → '+s.p.armor:
  record.wall!=null?'Einschlag hinter Martin':
  record.pass!=null?'Kugel fliegt an Martin vorbei':
  record.hit!=null?'Martin trifft die Wache':record.shot!=null?'Martin schiesst':
  dive&&time>0?'Martin springt nach links':'Wache schiesst'
 label(x+17,y+46,status,paper,17)
 label(x+302,y+24,active?'+'+ms+' ms':'HOCHHAUS',paper,14)
 label(x+302,y+45,active?'ZEITLUPE  5×':'LIFT  /  20','#d5c7ac',12)
 if(!active)return
 // Grundriss im Massstab des Spielfelds. Die Linien enden stets am
 // aktuellen Geschoss oder am tatsächlich empfangenen Aufschlag.
 const sx=sheet.width-204,sy=94
 const project=a=>[sx+92+(29-a.x)*19,sy+31+(12.4-a.z)*15]
 box(sx,sy,184,233,'rgba(10,15,24,.86)')
 label(sx+12,sy+20,'DRAUFSICHT','#d2c9b9',11)
 box(sx+10,sy+216,164,3,'#b9aca0')
 box(sx+10,sy+142,47,3,'#b9aca0')
 box(sx+127,sy+142,47,3,'#b9aca0')
 function dot(pos,color,title,align=1){
  const [x,y]=project(pos)
  circle(x,y,6,color)
  label(x+(align>0?11:-48),y+4,title,color,12)
 }
 dot(s.enemies[opponent],gold,'Wache',-1)
 dot(s.p,blue,'Martin',dive&&time>17?-1:1)
 for(const q of s.projectiles){
  if(q.flight!==2)continue
  const r=q.rays[0],color=q.owner==='guard'?gold:blue,[px,py]=project(r)
  ctx.beginPath();ctx.moveTo(...project(q.origin));ctx.lineTo(px,py);ctx.strokeStyle=color;ctx.lineWidth=1.6;ctx.stroke()
  circle(px,py,4,paper)
  const vector=new T.Vector3(r.x,r.y,r.z).project(camera)
  if(vector.z<0||vector.z>1||Math.abs(vector.x)>.96||Math.abs(vector.y)>.96)continue
  const ax=(vector.x+1)*sheet.width/2,ay=(1-vector.y)*sheet.height/2
  ctx.beginPath();ctx.arc(ax,ay,17,.26,Math.PI*1.82)
  ctx.strokeStyle=color;ctx.lineWidth=2;ctx.stroke()
 }
 if(contact)circle(...project(contact),5,gold)
}
window.proof={
 reach(frames){
  for(const i of frames)step(s,i,dt,emit)
  if(!s.flags.lift||s.stage!==3)throw Error('Lift nicht erreicht')
 },
 begin(avoid){
  begin(resumeMission('tower','normal'))
  dive=avoid;n=-1;enabled=false;warnings=0;contact=mark=null
  armor=s.p.armor;record={}
 },
 advance(count){
  let elapsed=0
  for(let j=0;j<count;j++){
   n++
   const k=mark==null?-1:n-mark
   const slowPress=!enabled&&s.t>s.liftExitAt+.7
   if(slowPress)enabled=true
   const p=eyes(s.p),e=s.enemies[opponent]
   const aim=dive&&k>1&&k<14
   const dx=aim?angle(face(p,e)-s.p.yaw):0
   const dy=aim?Math.atan2(e.y+1.62-p.y,Math.hypot(e.x-p.x,e.z-p.z))-s.p.pitch:0
   const fire=dive&&k===6
   step(s,{slowPress,x:dive&&k>0&&k<30?-1:0,z:mark==null&&s.p.z<5.82?1:0,
    sprint:mark==null,diveTap:dive&&k===1,dx,dy,fire,pressed:fire},dt,remember)
   if(s.p.motion?.kind==='dive')record.dived=true
   elapsed++
   if(n===mark)break
  }
  previous=null;lag=dt
  audio.update(s,dt*elapsed);render(elapsed*dt);drawProof()
  return {...record,tick:mark==null?-1:n-mark,n,warnings,armor:s.p.armor}
 }
}
"""

class Site(Handler):
    def do_GET(self):
        if self.path!='/fehldruck/main.js':
            return super().do_GET()
        src=(GAME/'main.js').read_text('utf8')
        src="import {resumeMission} from './progress.js';import {angle,face} from './space.js';\n"+src
        src=src.replace('requestAnimationFrame(animate)','void 0').replace('resize();menu()',CODE+'\n resize();menu()')
        data=src.encode('utf8')
        self.send_response(200)
        self.send_header('Content-Type','text/javascript; charset=UTF-8')
        self.send_header('Content-Length',str(len(data)))
        self.end_headers()
        self.wfile.write(data)

def drive(b,url,tape,output,encoder):
    page=b.new_page(viewport={'width':1152,'height':648})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url)
    page.wait_for_selector('#menu:visible',timeout=60000)
    page.click('#sonder');page.click('#special');page.click('#tower');page.click('#ausgabeplan .red')
    page.evaluate('frames=>proof.reach(frames)',tape['frames'][:tape['cuts'][tape['stages'].index(3)]])
    results=[]
    for dive in [False,True]:
        page.evaluate('dive=>proof.begin(dive)',dive)
        state=None
        for _ in range(160):
            if state and state['tick']>=(43 if dive else 24):
                break
            state=page.evaluate('n=>proof.advance(n)',1 if state and state['tick']>=0 else 5)
            if not output:
                continue
            image=page.screenshot(type='jpeg',quality=91)
            if dive and state['tick']==9:
                (output/'ausweichen.jpg').write_bytes(image)
            if encoder:
                repeat=18 if state['tick']==(43 if dive else 24) else 1
                encoder.stdin.write(image*repeat)
        assert state and state['warnings']==2,state
        print('Hechtsprung' if dive else 'Stehen',state,flush=True)
        results.append(state)
    a,b=results
    assert a['direction']==b['direction'] and a['muzzle']==b['muzzle']
    assert a['life']==b['life']==b['armor']>a['armor'] and a['hurt']>0
    assert b['dived'] and 0<b['shot']<b['hit']<=b['pass']<b['wall']
    assert not errors,errors
    page.close()

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--gpu',action='store_true')
    parser.add_argument('--ffmpeg',type=Path)
    parser.add_argument('--tape',type=Path)
    parser.add_argument('--bild',action='store_true')
    args=parser.parse_args()
    out=GAME/'previews/arsenal' if args.ffmpeg or args.bild else None
    if out:out.mkdir(exist_ok=True,parents=True)
    with TemporaryDirectory() as tmp,ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=GAME.parent)) as host,sync_playwright() as pw:
        source=args.tape or Path(tmp)/'hochhaus.json'
        if not args.tape:
            subprocess.run(['node',str(GAME/'tests/sondereinsaetze.mjs'),'tower','--out',str(source)],check=True)
        tape=json.loads(source.read_text('utf8'))
        Thread(target=host.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'] if args.gpu else ['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        graphics(browser)
        film=None
        if args.ffmpeg:
            film=subprocess.Popen([str(args.ffmpeg),'-hide_banner','-loglevel','error','-f','image2pipe','-framerate','24','-c:v','mjpeg','-i','pipe:0','-c:v','libvpx','-threads','3','-b:v','2250k','-y',str(out/'ausweichen.webm')],stdin=subprocess.PIPE)
        try:
            drive(browser,f'http://127.0.0.1:{host.server_port}/fehldruck/',tape,out,film)
        finally:
            if film:
                film.stdin.close()
                assert film.wait()==0
            browser.close()
            host.shutdown()

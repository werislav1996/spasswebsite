"""Fünf Bewegungsstudien lokal erzeugen. python -B tests/tail_review.py --output ../schwanz"""
import argparse
import base64
import json
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

from browser import ROOT, Server, ThreadingHTTPServer, observe_page


# The actor receives a flat, empty floor. Route waypoints, ball and action
# cues are scripted. The gait, braking, heading and all joints belong to Ted.
CLIPS = [
    dict(id='walk', title='Im Profil', fps=15, count=33, start='stand',
         route=[[0, 1.55]], marks=[[.34, 'Antritt'], [1.0, 'Im Schritt'], [1.93, 'Anhalten']],
         note='Die Linien am Boden stehen 20 cm auseinander. Verfolge eine Pfote vom Aufsetzen bis zum Abheben.'),
    dict(id='turn', title='Um die Ecke', fps=15, count=39, start='stand',
         route=[[0, .68], [.81, .68]], marks=[[.8, 'Abbremsen'], [1.13, 'Drehen'], [1.73, 'Weitergehen']],
         note='Ted biegt um 90 Grad ab. Beobachte, wie die Hinterpfoten nachsetzen und der Schwanz der Hüfte folgt.'),
    dict(id='sit', title='In Ruhe', fps=10, count=33, start='sit',
         marks=[[.4, 'Im Sitzen'], [1.6, 'Schwanzspitze'], [3, 'Ausklang']],
         note='Beide Kameras zeigen denselben Moment. Neben der Hinterpfote ist die Bewegung der Schwanzspitze zu sehen.'),
    dict(id='play', title='Auf der Lauer', fps=15, count=31, start='stand',
         cues=[[.13, 'crouch'], [.47, 'wiggle'], [1, 'bat'], [1.67, 'stand']],
         marks=[[.53, 'Lauern'], [1.2, 'Pfotenhieb'], [1.6, 'Absetzen']],
         note='Der Ball rollt vor Ted vorbei. Schau vom gesenkten Kopf über den Rücken bis zur Schwanzspitze.'),
    dict(id='rise', title='Von der Seite aufstehen', fps=15, count=38, start='sideSleep',
         cues=[[.33, 'rise'], [1.6, 'stand']], marks=[[.27, 'Seitenlage'], [.73, 'Aufstützen'], [1.8, 'Umschauen']],
         note='Ted rollt von der Flanke auf die Brust, richtet sich auf und wendet den Kopf. Achte auf Wange und Schulter.'),
]

SCENE = """<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,">
<script src="../assets/cast/three.min.js"></script><script type="module">
import {createTed} from './ted/model.js';
import {createActor} from './ted/actor.js';
import {defaultState} from './core/storage.js';
import {toyModel} from './toys/objects.js';

const T=THREE,W=560,H=368,vec=(...p)=>new T.Vector3(...p),dt=1/60;
const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setSize(W,H);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const floor=new T.Mesh(new T.PlaneGeometry(20,20),new T.MeshStandardMaterial({color:0xd8c9b8,roughness:1}));
floor.rotation.x=-Math.PI/2;floor.position.y=-.001;floor.receiveShadow=true;
const sun=new T.DirectionalLight(0xffead0,2.07),bounce=new T.DirectionalLight(0xe4efff,.84);
scene.add(floor,sun,sun.target,bounce,new T.HemisphereLight(0xfff9f1,0xc9b9ae,1.73));
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.003;
Object.assign(sun.shadow.camera,{left:-1.25,right:1.25,top:1.25,bottom:-1.25,near:.1,far:10});
sun.shadow.camera.updateProjectionMatrix();bounce.position.set(-2,1.4,-.2);
const grid=new T.GridHelper(7.2,36,0x937958,0x937958);
grid.material.transparent=true;grid.material.opacity=.3;grid.position.y=-.0006;
const ball=toyModel(1);scene.add(grid,ball);
const point=vec(),look=vec(),toMm=x=>Math.round(x*10000)/10;
let ted,actor,tail,c,views,step;

function camera(az,el){
  const forward=vec(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));
  const right=vec().crossVectors(vec(0,1,0),forward).normalize(),up=vec().crossVectors(forward,right);
  const box=new T.Box2(),uv=new T.Vector2(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,12);
  return {
    sample(p){box.expandByPoint(uv.set(p.dot(right),p.dot(up)))},
    fit(){
      const size=box.getSize(uv),h=.59*Math.max(size.x*H/W,size.y);
      cam.top=h;cam.bottom=-h;cam.left=-h*W/H;cam.right=h*W/H;cam.updateProjectionMatrix();
      const center=box.getCenter(uv);
      this.aim=right.clone().multiplyScalar(center.x).addScaledVector(up,center.y);
      cam.lookAt(forward.clone().negate());
    },
    draw(root){
      cam.position.copy(this.aim).add(root).addScaledVector(forward,4);
      renderer.render(scene,cam);
      return renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];
    }
  };
}
function reset(){
  if(ted){
    scene.remove(ted.root);
    ted.root.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){o.material.map?.dispose();o.material.dispose()}});
  }
  let seed=737;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  ted=createTed();scene.add(ted.root);tail=ted.hits.find(m=>m.userData.zone==='tail');
  const world={spots:{blanket:vec()},route:()=>c.route.map(([x,z])=>vec(x,0,z)),surface:()=>'wood',roomAt:()=>0};
  actor=createActor({world,ted,state:defaultState(),notify(){},audio:{play(){},mouth:0}});
  grid.visible=!!c.route;ball.visible=c.id==='play';
  actor.act(c.start,10);
  for(let i=0;i<(c.start==='sideSleep'?126:42);i++)actor.update(dt,{noAI:true,light:.84});
  if(c.route){
    const [x,z]=c.route.at(-1);
    if(!actor.go(vec(x,0,z),'stand'))throw Error('Kein Laufweg');
  }
  step=0;
}
function advance(){
  const t=step*dt;
  for(const [at,action] of c.cues||[])if(step===Math.round(at*60))actor.act(action,10);
  let focus=null;
  if(ball.visible){
    const travel=.37*(1-Math.exp(-3.9*Math.max(0,t-1.23)));
    ball.position.set(.24-.14*Math.min(1,t/.95),.07,.62-.19*Math.min(1,t/.93)+travel);
    ball.rotation.x=(ball.position.z-.62)/.061;ball.updateMatrixWorld(true);focus=ball.position;
  }
  if(c.id==='rise'&&t>1.3)focus=look.set(.78,.42,.61);
  actor.update(dt,{noAI:true,light:.84,focus});
  ted.root.updateMatrixWorld(true);step++;
}
function next(){for(let i=step?60/c.fps:1;i>0;i--)advance()}
function sample(mesh,root){
  const a=mesh.geometry.attributes.position;
  for(let i=0;i<a.count;i+=3){
    if(mesh.isSkinnedMesh)mesh.getVertexPosition(i,point);else point.fromBufferAttribute(a,i);
    point.applyMatrix4(mesh.matrixWorld).sub(root);
    for(const v of views)v.sample(point);
  }
}
window.measure=clip=>{
  c=clip;
  // Stay on the same side of Ted. On the corner the cameras keep their
  // world headings, so that both the turn and the planted paws stay visible.
  views=[camera(c.id==='turn'?2.27:Math.PI/2,.15),camera(c.id==='turn'?1.04:.88,.48)];
  reset();
  const rows=[];
  for(let i=0;i<c.count;i++){
    next();
    const root=ted.root.position;
    for(const m of ted.hits)sample(m,root);
    if(ball.visible)ball.traverse(o=>{if(o.isMesh)sample(o,root)});
    // The tail sleeve tapers to zero at the last ring. Use the tip in
    // Ted's local frame to exclude travel and rotation of the whole animal.
    const a=tail.geometry.attributes.position;
    point.fromBufferAttribute(a,a.count-1).applyMatrix4(tail.matrixWorld);
    const local=ted.root.worldToLocal(point);
    const row={tipMm:local.toArray().map(toMm),positionMm:root.toArray().map(toMm),
      yaw:Math.round(actor.yaw()*1800/Math.PI)/10,action:actor.action};
    if(![...row.tipMm,...row.positionMm,row.yaw].every(Number.isFinite))throw Error('Ungültige Koordinaten');
    rows.push(row);
  }
  for(const v of views)v.fit();
  reset();
  return rows;
};
window.capture=()=>{
  next();
  const root=ted.root.position;
  sun.position.set(2.5,4.6,1.6).add(root);sun.target.position.copy(root);
  return views.map(v=>v.draw(root));
};
</script>"""

INDEX = """<!doctype html><html lang="de-CH"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Teds Schwanz und Gang</title>
<style>
:root{--ink:#302b26;--green:#185343;--line:#d9cec0;--dim:#62594f}
*{box-sizing:border-box}body{background:#f6f2e9;color:var(--ink);font:16px/1.48 system-ui,sans-serif;max-width:1240px;margin:auto;padding:clamp(12px,2.6vw,34px)}
header,nav,.row,.keys,.timeline,footer,#marks{display:flex;align-items:center;flex-wrap:wrap;gap:.55rem}
header,.row,footer{justify-content:space-between}
h1{font:normal clamp(2rem,5vw,3.3rem)/1.1 Georgia,serif;letter-spacing:-.04em;margin:0}
header p,figcaption,footer,#pos{font-size:.91rem;color:var(--dim)}header p,figure{margin:0}
nav{margin:1.3rem 0 .85rem}nav button{flex:auto}
button,select{background:#fffdf9;border:1px solid var(--line);color:var(--green);font:600 .94rem system-ui;border-radius:10px;min-height:44px;padding:.55rem .88rem;cursor:pointer}
button[aria-pressed=true],#start{background:var(--green);color:white;border-color:var(--green)}
button:focus-visible,select:focus-visible,input:focus-visible{outline:3px solid #b55515;outline-offset:2px}
button:hover,select:hover{box-shadow:inset 0 0 0 1px var(--green)}
main{padding:clamp(10px,1.6vw,20px);background:#fffdf9;border:1px solid #e0d7c8;border-radius:18px}
.views{display:grid;grid-template-columns:1fr 1fr;gap:12px}figcaption{margin:.3rem 0}
img{display:block;width:100%;height:auto;aspect-ratio:35/23;background:#eadbca;border-radius:10px}
.timeline{flex-wrap:nowrap;margin:.55rem 0 .7rem}input[type=range]{flex:1;min-width:60px;margin:0;cursor:pointer;height:32px}
input{accent-color:var(--green)}label{display:flex;gap:7px;align-items:center}input[type=checkbox]{width:18px;height:18px}
#pos{white-space:nowrap;font-variant-numeric:tabular-nums}#start{min-width:126px}
#marks{margin-top:1rem}#marks button{font-weight:500;font-size:.87rem;border-radius:30px;min-height:40px}
#note{margin:.85rem 0 .2rem}footer{margin-top:1rem}a{color:var(--green)}
details{font-size:.9rem;color:var(--dim);max-width:76ch}summary{cursor:pointer;margin:.8rem 0}
@media(max-width:720px){.views{grid-template-columns:1fr;gap:5px}nav{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin:.8rem 0}nav button:last-child{grid-column:span 2}
button,select{font-size:.88rem;padding:.45rem .65rem}.keys{gap:5px}#start{min-width:96px}#pos,figcaption{font-size:.8rem}.row{gap:.8rem}#marks{gap:.3rem}}
</style>
<header><h1>Teds Schwanz und Gang</h1><p>Fünf Bewegungen aus zwei Blickwinkeln</p></header>
<nav id="clips" aria-label="Bewegung auswählen"></nav>
<main>
<div class="views"><figure><img id="side" alt="Ted im Profil" width="560" height="368"><figcaption id="caption">Von der Seite</figcaption></figure>
<figure><img id="angle" alt="Ted schräg von oben" width="560" height="368"><figcaption>Schräg von oben</figcaption></figure></div>
<div class="timeline"><input type="range" id="seek" min="0" value="0" aria-label="Einzelbild wählen"><output id="pos"></output></div>
<div class="row"><div class="keys"><button id="start">Abspielen</button><button id="prev" aria-label="Ein Bild zurück">−1</button>
<button id="next" aria-label="Ein Bild weiter">+1</button>
<select id="speed" aria-label="Geschwindigkeit"><option value="1">1 ×</option><option value=".5">½ ×</option><option value=".25">¼ ×</option></select>
</div><label><input type="checkbox" id="loop">Wiederholen</label></div>
<div id="marks" role="group" aria-label="Zum Moment springen"></div>
<p id="note"></p></main>
<footer><span id="reading"></span><a href="tail.json">Einzelmessungen</a></footer>
<details><summary>Wie sind die Aufnahmen entstanden?</summary>
Die Figur bewegt sich in einer leeren Szene mit 60 Simulationsschritten pro Sekunde. Der Spielcode steuert Gelenke und Schritte.
Wegpunkte, Aktionswechsel und die Ballbahn sind vorgegeben. Die Kameras fahren mit und behalten ihre Blickrichtung bei.
Jedes Bildpaar zeigt denselben Zeitpunkt. Die Höhe bezieht sich auf das Ende des Schwanzes über der Bodenebene des Modells.
Mit den Pfeiltasten lässt sich die Bewegung Bild für Bild verfolgen.</details>
<script>
const clips=/*DATA*/,el=id=>document.getElementById(id);
let clip,index=0,running=false,stamp=0,first=0,raf=0,frames=[];
function draw(n){
  index=Math.min(clip.count-1,Math.max(0,n));el('seek').value=index;
  el('side').src=frames[2*index].src;el('angle').src=frames[2*index+1].src;
  el('pos').textContent=(index+1)+' / '+clip.count+' · '+(index/clip.fps).toFixed(2).replace('.',',')+' s';
  el('reading').textContent='Schwanzspitze '+Math.round(clip.rows[index].tipMm[1])+' mm über dem Boden';
  for(const b of el('marks').children)b.setAttribute('aria-pressed',String(Number(b.dataset.frame)===index));
}
function stop(){
  cancelAnimationFrame(raf);running=false;
  el('start').textContent=index===clip.count-1?'Nochmals':'Abspielen';
}
function jump(n){draw(n);stop()}
function advance(now){
  if(!running)return;
  const n=first+Math.floor(Math.max(now-stamp,0)*clip.fps*Number(el('speed').value)/1000);
  if(n>=clip.count&&!el('loop').checked)return jump(clip.count-1);
  if(n%clip.count!==index)draw(n%clip.count);
  raf=requestAnimationFrame(advance);
}
function choose(i){
  clip=clips[i];el('seek').max=clip.count-1;
  for(const [j,b] of [...el('clips').children].entries())b.setAttribute('aria-pressed',String(i===j));
  el('note').textContent=clip.note;
  el('caption').textContent=clip.id==='turn'?'Blick auf die Kurve':'Von der Seite';
  el('marks').replaceChildren();
  for(const [time,label] of clip.marks){
    const b=document.createElement('button'),n=Math.round(time*clip.fps);
    b.textContent=label;b.dataset.frame=n;b.onclick=()=>jump(n);el('marks').append(b);
  }
  frames=Array.from({length:clip.count*2},(_,n)=>{
    const im=new Image();im.src=clip.id+'/'+(n%2)+'-'+String(n>>1).padStart(2,'0')+'.jpg';return im;
  });
  jump(0);
}
clips.forEach((c,i)=>{const b=document.createElement('button');b.textContent=c.title;b.onclick=()=>choose(i);el('clips').append(b)});
el('start').onclick=()=>{
  if(running)return stop();
  if(index===clip.count-1)draw(0);
  first=index;stamp=performance.now();running=true;el('start').textContent='Pause';raf=requestAnimationFrame(advance);
};
el('speed').onchange=()=>{stamp=performance.now();first=index};
el('seek').oninput=e=>jump(Number(e.target.value));
el('prev').onclick=()=>jump(index-1);el('next').onclick=()=>jump(index+1);
document.addEventListener('keydown',e=>{
  if(['INPUT','SELECT'].includes(e.target.tagName))return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();jump(index+(e.key==='ArrowRight'?1:-1))}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
choose(0);
</script></html>"""


def record(page, root, out):
    errors = []
    report = dict(simulationHz=60, errors=errors, clips=[], network=observe_page(page, errors))
    url = root + 'tail-review.html'
    page.route(url, lambda route: route.fulfill(body=SCENE, content_type='text/html; charset=utf-8'))
    page.goto(url)
    page.wait_for_function('typeof measure==="function"')
    for clip in CLIPS:
        name = clip['id']
        folder = out / name
        folder.mkdir(exist_ok=True)
        rows = page.evaluate('c=>measure(c)', clip)
        assert len(rows) == clip['count']
        if name == 'walk':
            assert rows[-1]['positionMm'][2] > 1500
        if name == 'turn':
            assert rows[-1]['positionMm'][0] > 720 and abs(rows[-1]['yaw']-90) < 5
        heights = [row['tipMm'][1] for row in rows]
        assert len({tuple(row['tipMm']) for row in rows}) > 2, name
        print(name, 'Schwanzspitze in mm', min(heights), max(heights), flush=True)
        report['clips'].append(dict(clip, rows=rows))
        for i in range(len(rows)):
            pair = page.evaluate('capture()')
            assert len(pair) == 2
            for view, jpeg in enumerate(pair):
                (folder / f'{view}-{i:02d}.jpg').write_bytes(base64.b64decode(jpeg))
    assert not errors, errors
    (out / 'tail.json').write_text(json.dumps(report, indent=2, ensure_ascii=False), 'utf-8')
    (out / 'index.html').write_text(INDEX.replace('/*DATA*/', json.dumps(report['clips'], ensure_ascii=False)), 'utf-8')


def check_offline(browser, out):
    page = browser.new_page(viewport=dict(width=1180, height=850))
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.on('requestfailed', lambda req: errors.append([req.url, req.failure]))
    page.context.set_offline(True)
    page.goto((out / 'index.html').as_uri())
    for i, clip in enumerate(CLIPS):
        page.locator('#clips button').nth(i).click()
        page.wait_for_function('frames.every(im=>im.complete&&im.naturalWidth===560&&im.naturalHeight===368)')
        assert page.evaluate('frames.length') == 2 * clip['count']
        for j, (at, _) in enumerate(clip['marks']):
            mark = page.locator('#marks button').nth(j)
            mark.click()
            assert page.locator('#seek').input_value() == str(int(at*clip['fps']+.5))
            assert mark.get_attribute('aria-pressed') == 'true'
        page.locator('#seek').press('Home')
        page.locator('#speed').select_option('.5')
        page.locator('#start').click()
        page.wait_for_function('Number(document.getElementById("seek").value)>1')
        page.locator('#next').click()
        frame = int(page.locator('#seek').input_value())
        page.locator('#prev').click()
        assert int(page.locator('#seek').input_value()) == frame - 1
        page.locator('#seek').press('End')
        assert page.locator('#seek').input_value() == str(clip['count']-1)
    page.locator('#clips button').first.click()
    page.locator('#marks button').nth(1).click()
    page.wait_for_function('Array.from(document.images).every(im=>im.complete&&im.naturalWidth===560)')
    page.screenshot(path=str(out / 'preview.jpg'), full_page=True, quality=91)
    page.set_viewport_size(dict(width=360, height=740))
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert not errors, errors
    print('Offline geprüft', 2 * sum(c['count'] for c in CLIPS), 'Einzelbilder', flush=True)
    page.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    out = args.output.resolve()
    if out.is_relative_to(ROOT / 'nintenteds'):
        parser.error('Ausgabeordner bitte ausserhalb des Spiels wählen.')
    out.mkdir(parents=True, exist_ok=True)
    with ThreadingHTTPServer(('127.0.0.1', 0), Server) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(channel='chrome', headless=True, args=['--enable-unsafe-swiftshader'])
        try:
            page = browser.new_page()
            record(page, f'http://127.0.0.1:{server.server_port}/spasswebsite/nintenteds/', out)
            page.close()
            check_offline(browser, out)
        finally:
            browser.close()
            server.shutdown()


if __name__ == '__main__':
    main()

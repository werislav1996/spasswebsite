"""Offline-Bewegungsprüfung. python -B tests/motion_review.py --output ../proof/neu/ablauf"""
import argparse
import base64
import json
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import Server, ThreadingHTTPServer, observe_page

# Sekundenangaben laufen durchgehend. Nur die Wechsel der Grundaktionen sind vorgegeben.
CLIPS = [
    dict(id='play', title='Feder fangen', fps=20, count=44, az=.76, el=.31,
         steps=[[0,'pounce'],[.65,'feather']], marks=[[.65,'Ansetzen'],[.94,'Zugreifen'],[1.35,'Feder steigt']],
         note='Wie nah kommen die Vorderpfoten an die Feder, bevor sie nach oben zieht?'),
    dict(id='wash', title='Gesicht waschen', fps=15, count=52, az=-.86, el=.24,
         steps=[[0,'sit'],[.3,'wash'],[2.72,'sit']], marks=[[.83,'Erstes Lecken'],[1.14,'Zweites Lecken'],[1.72,'Am Ohr']],
         note='Treffen Zunge und Pfote aufeinander? Wie streicht die Pfote über die Wange bis zum Ohr?'),
    dict(id='pet', title='Streicheln', fps=20, count=66, az=.25, el=.23,
         steps=[[0,'sit'],[.35,'pet'],[2.55,'sit']], marks=[[.97,'Linke Wange'],[1.98,'Unter dem Kinn'],[2.84,'Nach dem Loslassen']],
         note='Zuerst wird Ted an der linken Wange gestreichelt, dann unter dem Kinn. Wie reagieren Kopf und Augen auf den Wechsel?'),
    dict(id='bat', title='Ball anstupsen', fps=20, count=36, az=1, el=.29,
         steps=[[0,'stand'],[.42,'bat'],[1.16,'stand']], marks=[[.45,'Ausholen'],[.65,'Am Ball'],[.94,'Ball rollt']],
         note='Erreicht die rechte Vorderpfote den Ball, bevor er wegrollt? Wann setzt Ted sie wieder ab?'),
    dict(id='back', title='Auf den Rücken', fps=15, count=54, az=.94, el=.50,
         steps=[[0,'bellyUp']], note='Wie folgt das Becken der Schulter? Bleiben alle vier Pfoten über dem Bauch?'),
    dict(id='side', title='Auf die Seite', fps=15, count=45, az=1.1, el=.37,
         steps=[[0,'turnSleep']], note='Bleiben Wange, Schulter und die untere Pfote auf der Unterlage?'),
    dict(id='rise', title='Aufstehen', fps=20, count=40, az=1.03, el=.26,
         steps=[[0,'rise']], note='Wann tragen Vorder- und Hinterbeine das Gewicht?'),
    dict(id='walk', title='Gehen', fps=20, count=48, az=1.09, el=.26,
         steps=[[0,'walk']], note='Die Kamera fährt mit. Bleiben die Pfoten während jedes Stützschritts am selben Ort?'),
]

SCENE = """<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,">
<script src="../assets/cast/three.min.js"></script><script type="module">
import {createTed} from './ted/model.js';
import {toyModel} from './toys/objects.js';
const T=THREE, W=480, H=350, dt=1/60, vec=(...args)=>new T.Vector3(...args);
const scene=new T.Scene(), r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
r.setSize(W,H); r.shadowMap.enabled=true; r.shadowMap.type=T.PCFSoftShadowMap;
document.body.appendChild(r.domElement);
const floor=new T.Mesh(new T.PlaneGeometry(24,24),new T.MeshStandardMaterial({color:0xd5c4b3,roughness:1}));
floor.rotation.x=-Math.PI/2;floor.position.y=-.001;floor.receiveShadow=true;scene.add(floor);
const sun=new T.DirectionalLight(0xffefdc,2.03), bounce=new T.DirectionalLight(0xecf2ff,.73);
scene.add(sun,sun.target,bounce,new T.HemisphereLight(0xfff8e9,0xd2bdb1,1.8));
sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.003;
Object.assign(sun.shadow.camera,{top:1.45,bottom:-1.45,left:-1.45,right:1.45,near:.1,far:10});
sun.shadow.camera.updateProjectionMatrix();sun.shadow.radius=3.2;
bounce.position.set(-2,1.7,2);
const ticks=new T.Group();scene.add(ticks);
for(let i=-12;i<20;i++){
  const m=new T.Mesh(new T.PlaneGeometry(8,.0025),new T.MeshBasicMaterial({color:0xb49470,transparent:true,opacity:.38}));
  m.rotation.x=-Math.PI/2;m.position.set(0,-.0007,i*.2);ticks.add(m);
}
const feather=toyModel(3),ball=toyModel(1);scene.add(feather,ball);
const ease=(t,a,b)=>{const x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*(3-2*x)};
let pet=null,tool=null;
const point=vec(),up=vec(0,1,0),target=vec(),round=n=>Math.round(n*100)/100;
function camera(az,el){
  const z=vec(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));
  const x=vec().crossVectors(up,z).normalize(), y=vec().crossVectors(z,x).normalize();
  const cam=new T.OrthographicCamera(-1,1,1,-1,.1,12);
  const box=new T.Box2(),q=new T.Vector2();
  return {sample(p){box.expandByPoint(q.set(p.dot(x),p.dot(y)))},
    fit(){
      const size=box.getSize(q),half=Math.max(size.y,size.x*H/W)*.582;
      cam.top=half;cam.bottom=-half;cam.left=-half*W/H;cam.right=half*W/H;cam.updateProjectionMatrix();
      const m=box.getCenter(q);target.copy(x).multiplyScalar(m.x).addScaledVector(y,m.y);
      cam.position.copy(target).addScaledVector(z,4);cam.lookAt(target);cam.updateMatrixWorld();
      return cam.position.clone();
    },cam};
}
let ted,c,views,step,substeps,rows,previous,velocity,peak,lead=0,zoneMin,contacts,events;
const names=['frontL','frontR','hindL','hindR','head'];
function reset(){
  if(ted){
    scene.remove(ted.root);
    ted.root.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}});
  }
  // Reproducible blink timing for the framing pass and the recorded pass.
  let seed=7351;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  ted=createTed();scene.add(ted.root);step=0;
  feather.visible=c.id==='play';ball.visible=c.id==='bat';ticks.visible=c.id==='walk';
  tool=feather.visible?feather:ball.visible?ball:null;pet=null;
}
function move(){
  const t=step*dt, action=c.steps.findLast(([at])=>at<=t+1e-7)[1];
  const speed=c.id==='walk'?.55:0;
  ted.root.position.z=t*speed;
  if(feather.visible){
    const approach=ease(t,.12,.86),pull=ease(t,1.06,1.63);
    feather.position.set(.135-.205*approach+.23*pull,.29+.23*approach+.26*pull,.57-.14*approach+.15*pull);
    feather.rotation.set(-.25,.36*Math.cos(4*t),.4*Math.sin(t*6));
    feather.updateMatrixWorld(true);
  }
  if(ball.visible){
    const travel=.53*(1-Math.exp(-3.7*Math.max(0,t-.66)));
    ball.position.set(.10,.07,.43+travel);ball.rotation.x=travel/.061;
    ball.updateMatrixWorld(true);
  }
  if(c.id==='pet'){
    const chin=t>=1.30;
    pet=action==='pet'?{zone:chin?'chin':'cheekL',dir:chin?0:-1,power:.87,along:.4,brush:false}:null;
  }
  ted.update(dt,{action,speed,quality:'high',light:.83,focus:tool?.position||null,pet});
  ted.root.updateMatrixWorld(true);
  step++;
}
const limits={pawStepMm:55,headStepMm:40,pawChangeMm:25,headChangeMm:20,plantedDriftMm:3};
function record(key,value,idx){
  if(value>limits[key])events.push({key,value:round(value),time:round((step-1)*dt),part:names[idx],action:ted.action});
  if(!peak[key]||peak[key].value<value)peak[key]={value:round(value),time:round((step-1)*dt),part:names[idx]||idx};
}
function measure(capture){
  const root=ted.root.position;
  const points=ted.legs.map(l=>l.paw.getWorldPosition(vec()));points.push(ted.head.getWorldPosition(vec()));
  const velocities=points.map((p,i)=>previous?p.clone().sub(previous[i]):vec());
  for(const [i,v] of velocities.entries()){
    if(previous)record(i===4?'headStepMm':'pawStepMm',v.length()*1000,i);
    if(velocity)record(i===4?'headChangeMm':'pawChangeMm',v.distanceTo(velocity[i])*1000,i);
  }
  for(const [i,l] of ted.legs.entries())if(l.contact){
    contacts++;
    record('plantedDriftMm',Math.hypot(points[i].x-l.contact.x,points[i].z-l.contact.z)*1000,i);
  }
  const height=points.slice(0,4).map(v=>round(v.y*1000));
  if(c.id==='back'&&ted.rest.back>.90)lead=Math.min(lead,...height);
  velocity=previous?velocities:null;previous=points;
  let lowest=Infinity,part='';
  // Use the posed skin, including paw pads and the skinned spine. Fine guard
  // hairs, facial details and whiskers are deliberately outside this measure.
  for(const o of ted.hits){
    const id=o.userData.zone;
    if(!['body','head','ear','shoulder','thigh','tail'].includes(id))continue;
    const pos=o.geometry.attributes.position,m=o.matrixWorld.elements;
    let min=Infinity;
    for(let i=0;i<pos.count;i++){
      if(o.isSkinnedMesh)o.getVertexPosition(i,point);else point.fromBufferAttribute(pos,i);
      const y=m[1]*point.x+m[5]*point.y+m[9]*point.z+m[13];
      if(y<min)min=y;
      if(capture&&i%4===0){
        point.applyMatrix4(o.matrixWorld).sub(root);
        for(const view of views)view.sample(point);
      }
    }
    const mm=round(min*1000);
    if(!(id in zoneMin)||mm<zoneMin[id].mm)zoneMin[id]={mm,time:round((step-1)*dt)};
    if(mm<lowest){lowest=mm;part=id}
  }
  if(capture){
    if(tool)tool.traverse(o=>{
      if(!o.isMesh)return;
      for(let i=0;i<o.geometry.attributes.position.count;i+=6){
        point.fromBufferAttribute(o.geometry.attributes.position,i).applyMatrix4(o.matrixWorld);
        for(const view of views)view.sample(point);
      }
    });
    const interaction=tool?{
      targetMm:tool.position.toArray().map(v=>round(v*1000)),
      toeDistanceMm:ted.legs.slice(0,2).map(l=>round(1000*l.paw.localToWorld(vec(0,0,.045)).distanceTo(tool.position)))
    }:c.id==='pet'?{touch:pet?.zone||null}:{};
    rows.push({time:round((step-1)*dt),action:ted.action,...interaction,roll:round(ted.rest.angle*180/Math.PI),
      pawMm:height,lowestMm:lowest,part,contact:ted.legs.map(l=>!!l.contact)});
  }
}
window.prepare=clip=>{
  c=clip;substeps=60/c.fps;rows=[];events=[];peak={};previous=velocity=null;zoneMin={};contacts=0;lead=Infinity;
  views=[camera(c.az,c.el),camera(c.az<0?-1.57:1.57,1.42)];
  reset();
  const n=(c.count-1)*substeps+1;
  for(let i=0;i<n;i++){move();measure(i%substeps===0)}
  for(const v of views)v.origin=v.fit();
  const flags=[];
  for(const [id,{mm}] of Object.entries(zoneMin))if(mm < -3)flags.push('floor:'+id);
  if(c.id==='back'&&(!isFinite(lead)||lead<160))flags.push('backClearance');
  if(c.id==='walk'&&(!contacts||peak.plantedDriftMm.value>3))flags.push('slip');
  if(!['body','head','ear','tail','shoulder','thigh'].every(key=>Number.isFinite(zoneMin[key]?.mm))||rows.some(r=>!r.pawMm.every(Number.isFinite)))throw Error('Ungültige Geometrie');
  if(peak.pawStepMm.value>55||peak.headStepMm.value>40)flags.push('step');
  if(peak.pawChangeMm.value>25||peak.headChangeMm.value>20)flags.push('change');
  reset();
  return {rows,peak,zoneMin,flags,events,contacts,backClearanceMm:isFinite(lead)?lead:null,simulationSteps:n};
};
window.take=()=>{
  const steps=step?substeps:1;
  for(let i=0;i<steps;i++)move();
  const root=ted.root.position;
  sun.position.set(2.6,4.9,1.4).add(root);sun.target.position.copy(root);
  return views.map(v=>{
    v.cam.position.copy(v.origin).add(root);r.render(scene,v.cam);
    return r.domElement.toDataURL('image/jpeg',.93).split(',')[1];
  });
};
</script>"""

INDEX = """<!doctype html>
<html lang="de-CH"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Ted in Bewegung · Acht Studien</title>
<style>
:root{color-scheme:light;--ink:#332e29;--muted:#635d53;--green:#195848;--line:#e0d6c8;--accent:#973f23}
*{box-sizing:border-box}body{font:16px/1.45 system-ui,sans-serif;color:var(--ink);background:#faf6ee;margin:0 auto;padding:24px clamp(12px,3vw,32px) 50px;max-width:1084px}
h1,h2,p,figure{margin:0}h1{font:600 clamp(2rem,4vw,3.2rem)/1.1 Georgia,serif;letter-spacing:-.04em}
h2{font-size:1.18rem}header,.row,nav,footer{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
header p,small,footer,figcaption{color:var(--muted);font-size:.87rem}nav{margin:20px 0 15px;justify-content:flex-start}
button,select{font:inherit;font-weight:600;border-radius:10px;padding:.58em .86em;color:var(--green);background:#fffdf8;border:1px solid var(--line);cursor:pointer;min-height:44px}
button:hover{background:#e8eee7}button:focus-visible,select:focus-visible,input:focus-visible{outline:3px solid #d58237;outline-offset:3px}
nav button{flex:auto}button[aria-pressed=true],#start{background:var(--green);color:white;border-color:var(--green)}
main{border-radius:19px;padding:clamp(10px,2vw,21px);border:1px solid var(--line);background:#fffdf9;box-shadow:0 7px 22px #5a40230a}
.views,.readings{display:grid;grid-template-columns:1fr 1fr;gap:12px}img{width:100%;height:auto;aspect-ratio:48/35;border-radius:11px;display:block;background:#e9dccb}
figcaption{font-weight:600;margin:6px 0}.track{margin:9px 0 14px;display:flex;gap:12px;align-items:center}
input[type=range]{min-width:36px;width:100%;accent-color:var(--green);height:26px;margin:0;cursor:pointer}output{font-size:.9rem;white-space:nowrap;font-variant-numeric:tabular-nums}
.controls{display:flex;align-items:center;flex-wrap:wrap;gap:6px}#start{min-width:114px}label{display:flex;align-items:center;gap:7px}input[type=checkbox]{accent-color:var(--green);width:18px;height:18px}
#marks{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}
#marks:empty{display:none}#marks button{font-size:.84rem;min-height:38px;font-weight:540;border-radius:20px;padding:.42rem .77rem}
#marks button[aria-pressed=true]{background:#e4efe6;border-color:var(--green)}
#note{padding:12px 0 3px;color:var(--muted)}.readings{margin:19px 0 15px}.readings p{font-size:.95rem;margin-top:5px}
#flag{color:var(--accent);font-weight:600}details{padding:12px 0;border-top:1px solid var(--line)}summary{cursor:pointer;font-weight:650}details p{margin:10px 0;max-width:83ch;color:var(--muted)}
a{color:var(--green)}footer{margin-top:10px}#current{font-size:.95rem;font-variant-numeric:tabular-nums}
@media(max-width:680px){.views,.readings{grid-template-columns:1fr;gap:8px}nav{display:grid;grid-template-columns:1fr 1fr;font-size:.89rem}.controls button,.controls select{font-size:.89rem;padding:.5em .68em}#start{min-width:95px}.track{gap:6px}output{font-size:.8rem}header p{font-size:.8rem}}
</style>
<header><h1>Ted in Bewegung</h1><p>Acht Studien am 3D-Modell</p></header>
<nav id="clips" aria-label="Bewegung auswählen"></nav>
<main>
<div class="views"><figure><img id="side" width="480" height="350" alt="Ted im Dreiviertelprofil"><figcaption>Dreiviertelprofil</figcaption></figure>
<figure><img id="top" width="480" height="350" alt="Ted von oben"><figcaption>Aufsicht</figcaption></figure></div>
<div class="track"><input id="seek" type="range" min="0" value="0" aria-label="Einzelbild wählen"><output id="pos"></output></div>
<div class="row"><div class="controls"><button id="start">Abspielen</button>
<button id="prev" aria-label="Ein Bild zurück">−1</button><button id="next" aria-label="Ein Bild weiter">+1</button>
<select id="speed" aria-label="Geschwindigkeit"><option value="1">1 ×</option><option value=".5">½ ×</option><option value=".25">¼ ×</option></select>
</div><label><input type="checkbox" id="loop">Wiederholen</label></div>
<div id="marks" role="group" aria-label="Zu einem Moment springen"></div><p id="note"></p></main>
<div class="readings">
<section><h2>Im aktuellen Bild</h2><p id="current"></p></section>
<section><h2>Über den gesamten Ablauf</h2><p id="stats"></p><p id="flag"></p></section>
</div>
<details><summary>Wie die Messung funktioniert</summary>
<p>Das Spielmodell bewegt sich in einer eigenen 3D-Szene mit 60 Simulationsschritten pro Sekunde. Beide Kameras zeigen denselben Zeitpunkt. Das Modell läuft zwischen den Aufnahmen weiter. Beim Gehen fährt die Kamera mit, die Bodenlinien stehen jeweils 20 cm auseinander. Feder und Ball folgen vorgegebenen Bahnen. Ihr Abstand zu den Pfoten misst die Strecke vom vorderen Messpunkt der jeweiligen Pfote zum Mittelpunkt des Spielzeugs. Beim Streicheln steuert ein simulierter Fingerkontakt das Modell.</p>
<p>Die Pfotenwerte geben die Höhe der Pfotenmitten in Millimetern über der Bodenebene an. Pro Paar erscheint zuerst die Pfote mit negativem lokalem X. Beim Rückenschlaf wird die tiefste Pfotenmitte erst ab 90 % Rückenlage ausgewertet. Ein zusätzlicher 24-Sekunden-Test prüft, wie sich die Fotoposen beim Liegen, auf der Seite, auf dem Rücken und beim Sitzen einblenden. Beim Gehen zählt die Abweichung zwischen dem gesetzten Kontaktpunkt und der Pfotenmitte in der Bodenebene.</p>
<p>Gemessen werden die verformten Oberflächen von Rumpf, Kopf, Ohren, Beinen samt Pfotenballen und Schwanz. Einzelne Deckhaare, Schnurrhaare und Gesichtsdetails sind ausgenommen. Negative Werte zeigen, wie tief das Modell in die Bodenebene reicht. Der sichtbare Boden liegt einen Millimeter darunter.</p>
<p>Die Prüfhilfen markieren mehr als 3 mm Eindringen oder Abweichen vom Stützpunkt und Pfotenmitten unter 160 mm in voller Rückenlage. Pro Simulationsschritt gelten 55 mm für die Pfote und 40 mm für den Kopf als Auffälligkeit. Ändert sich der Bewegungsvektor von einem Schritt zum nächsten um mehr als 25 bzw. 20 mm, wird auch das markiert. Diese Grenzwerte dienen der Sichtprüfung.</p>
</details>
<footer><span>Mit den Pfeiltasten kannst du Bild für Bild prüfen.</span><a href="motion.json">Serienmessungen</a><a href="visit.json">Zusatztest der Foto-Übergänge</a></footer>
<script>
const clips=/*DATA*/;
const el=id=>document.getElementById(id),fmt=n=>n.toLocaleString('de-CH',{maximumFractionDigits:2}).replace('.',',');
const parts={head:'Kopf',body:'Rumpf',ear:'Ohr',shoulder:'Vorderbein',thigh:'Hinterbein',tail:'Schwanz'};
const reason={backClearance:'Höhe der Pfoten prüfen',slip:'Stützpunkt prüfen',step:'Grosse Bewegung in einem Schritt',change:'Abrupte Änderung der Bewegung'};
let clip,frame=0,playing=false,stamp=0,startFrame=0,preload=[],raf=0;
const path=(v,i)=>clip.id+'/'+v+'-'+String(i).padStart(2,'0')+'.jpg';
function draw(i){
  frame=Math.max(0,Math.min(i,clip.count-1));const row=clip.rows[frame];
  el('side').src=path(0,frame);el('top').src=path(1,frame);el('seek').value=frame;
  el('pos').textContent=(frame+1)+' / '+clip.count+' · '+fmt(row.time)+' s';
  for(const mark of el('marks').children)mark.setAttribute('aria-pressed',String(frame===Number(mark.dataset.frame)));
  const touch=row.touch==='cheekL'?'Streicheln an der linken Wange. ':row.touch==='chin'?'Streicheln unter dem Kinn. ':'';
  const proximity=row.toeDistanceMm?'Abstand zum Spielzeug links / rechts '+row.toeDistanceMm.map(Math.round).join(' / ')+' mm. ':'';
  el('current').textContent=touch+proximity+'Vorderpfoten '+row.pawMm.slice(0,2).map(Math.round).join(' / ')+' mm, Hinterpfoten '+row.pawMm.slice(2).map(Math.round).join(' / ')+
    ' mm. Tiefster Oberflächenpunkt am '+parts[row.part]+' bei '+fmt(row.lowestMm)+' mm.';
}
function pause(){cancelAnimationFrame(raf);playing=false;el('start').textContent=frame===clip.count-1?'Erneut':'Abspielen'}
function tick(now){
  if(!playing)return;
  const i=startFrame+Math.floor(Math.max(0,now-stamp)*clip.fps*Number(el('speed').value)/1000);
  if(i>=clip.count&&!el('loop').checked){draw(clip.count-1);pause();return}
  if(i%clip.count!==frame)draw(i%clip.count);
  raf=requestAnimationFrame(tick);
}
function play(){
  if(playing){pause();return}
  if(frame===clip.count-1)draw(0);
  stamp=performance.now();startFrame=frame;playing=true;el('start').textContent='Pause';raf=requestAnimationFrame(tick);
}
function jump(i){draw(i);pause()}
function choose(i){
  clip=clips[i];el('seek').max=clip.count-1;
  el('marks').replaceChildren();
  for(const [time,label] of clip.marks||[]){
    const mark=document.createElement('button'),index=Math.round(time*clip.fps);
    mark.dataset.frame=index;mark.textContent=label+' · '+fmt(clip.rows[index].time)+' s';
    mark.onclick=()=>jump(index);el('marks').append(mark);
  }
  jump(0);
  for(const [key,b] of [...el('clips').children].entries())b.setAttribute('aria-pressed',String(i===key));
  el('note').textContent=clip.note;
  const p=clip.peak,extra=clip.backClearanceMm!==null?' Niedrigste Pfotenmitte in Rückenlage '+fmt(clip.backClearanceMm)+' mm.':
    p.plantedDriftMm?' Abweichung am Stützpunkt maximal '+fmt(p.plantedDriftMm.value)+' mm.':'';
  el('stats').textContent='Grösster Weg in 1/60 s bei einer Pfote '+fmt(p.pawStepMm.value)+' mm, beim Kopf '+fmt(p.headStepMm.value)+' mm.'+extra;
  el('flag').textContent=clip.flags.map(f=>{
    if(!f.startsWith('floor:'))return reason[f];
    const part=f.split(':')[1],m=clip.zoneMin[part];return parts[part]+' bei '+fmt(m.time)+' s um '+fmt(-m.mm)+' mm unter der Ebene';
  }).join(' · ');
  preload=Array.from({length:2*clip.count},(_,n)=>{const im=new Image();im.src=path(n%2,n>>1);return im});
}
clips.forEach((c,i)=>{const b=document.createElement('button');b.textContent=c.title;b.onclick=()=>choose(i);el('clips').append(b)});
el('start').onclick=play;el('speed').onchange=()=>{stamp=performance.now();startFrame=frame};
el('prev').onclick=()=>jump(frame-1);el('next').onclick=()=>jump(frame+1);el('seek').oninput=e=>jump(Number(e.target.value));
document.addEventListener('keydown',e=>{
  if(['INPUT','SELECT'].includes(e.target.tagName))return;
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();jump(frame+(e.key==='ArrowLeft'?-1:1))}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
choose(0);
</script></html>"""

def record(page, root, out, visits_only):
    report = {'simulationHz':60,'frameSize':[480,350],'errors':[],'clips':[]}
    report['network'] = observe_page(page, report['errors'])
    url = root + 'movement-check.html'
    page.route(url, lambda route: route.fulfill(body=SCENE, content_type='text/html; charset=utf-8'))
    page.goto(url)
    page.wait_for_function('typeof window.prepare==="function"')
    for clip in ([] if visits_only else CLIPS):
        folder = out / clip['id']
        folder.mkdir(exist_ok=True)
        data = page.evaluate('c=>prepare(c)', clip)
        print(clip['id'], data['flags'],data['zoneMin'],data['peak'],data['backClearanceMm'], flush=True)
        rows = data['rows']
        assert len(rows) == clip['count']
        if clip['id']=='play':
            assert rows[19]['targetMm']==[-70,520,430]
            # Same contact envelopes as touched() for the feather and felt ball.
            assert min(rows[19]['toeDistanceMm']) <= 165+73
            assert rows[21]['targetMm'][1]==520 and rows[26]['targetMm'][1]>520
        if clip['id']=='pet':
            assert [rows[i]['touch'] for i in (6,7,25,26,50,51)]==[None,'cheekL','cheekL','chin','chin',None]
        if clip['id']=='bat':
            assert rows[13]['targetMm']==[100,70,430] and rows[14]['targetMm'][2]>430
            assert rows[13]['toeDistanceMm'][1] <= 61+42+73
        if clip['id']=='wash':
            assert [rows[i]['action'] for i in (4,5,40,41)]==['sit','wash','wash','sit']
        report['clips'].append({**clip, **data})
        for i in range(clip['count']):
            pair = page.evaluate('take()')
            assert len(pair) == 2
            for view, jpg in enumerate(pair):
                (folder / f'{view}-{i:02d}.jpg').write_bytes(base64.b64decode(jpg))
        (out / 'motion.json').write_text(json.dumps(report, indent=2, ensure_ascii=False), 'utf-8')
    # The named rolling sequences above do not trigger all of the ordinary
    # idle photo blends. Keep one Ted instance alive through three back sleeps.
    actions = ['lie','sideSleep','lie','backSleep','lie','backSleep','lie','backSleep',
               'lie','rise','sit','stand']
    visit = dict(id='visit', fps=15, count=361, az=1.03, el=.30,
                 steps=[[i*2, action] for i, action in enumerate(actions)])
    data = page.evaluate('c=>prepare(c)', visit)
    print('visit', data['flags'], data['peak'], flush=True)
    check = dict(timeline=visit, simulationHz=60, result=data, errors=report['errors'])
    (out / 'visit.json').write_text(json.dumps(check, indent=2, ensure_ascii=False), 'utf-8')
    assert not report['errors'], report['errors']
    return report, data['flags']


def publish(out, report):
    assert len(report['clips'])==len(CLIPS)
    (out / 'index.html').write_text(INDEX.replace('/*DATA*/', json.dumps(report['clips'], ensure_ascii=False)), 'utf-8')


def check_offline(browser, out):
    page = browser.new_page(viewport={'width':1170,'height':870})
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.on('requestfailed', lambda req: errors.append([req.url, req.failure]))
    page.context.set_offline(True)
    page.goto((out / 'index.html').as_uri())
    count = 0
    for i, clip in enumerate(CLIPS):
        page.locator('#clips button').nth(i).click()
        page.wait_for_function('preload.every(im=>im.complete&&im.naturalWidth===480&&im.naturalHeight===350)')
        count += page.evaluate('preload.length')
        assert page.locator('#marks button').count()==len(clip.get('marks',[]))
        for j,(t,_) in enumerate(clip.get('marks',[])):
            mark=page.locator('#marks button').nth(j)
            mark.click()
            expected=int(t*clip['fps']+.5)
            page.wait_for_function("""i=>frame===i&&!playing&&['side','top'].every((id,v)=>{
              const im=document.getElementById(id);
              return im.complete&&im.naturalWidth===480&&im.src.endsWith(path(v,i));
            })""",arg=expected)
            assert mark.get_attribute('aria-pressed')=='true'
        if clip.get('marks'):
            page.locator('#seek').press('Home')
        page.locator('#start').click()
        page.wait_for_function('Number(document.querySelector("#seek").value)>2')
        page.locator('#start').click()
        page.locator('#next').click()
        page.locator('#prev').click()
        page.locator('#seek').press('End')
        page.wait_for_function('frame===clip.count-1&&!playing&&document.querySelector("#top").complete')
        if i == 0:
            page.screenshot(path=str(out / 'preview.jpg'),quality=91,full_page=True)
    assert count == 2 * sum(c['count'] for c in CLIPS)
    page.set_viewport_size({'width':360,'height':740})
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert not errors, errors
    print(f'Offline geprüft. {count} Einzelbilder und {len(CLIPS)} Folgen.', flush=True)
    page.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--visits-only', action='store_true', help='Nur die 24 s mit den Foto-Überblendungen messen')
    args = parser.parse_args()
    out = args.output.resolve()
    out.mkdir(parents=True,exist_ok=True)
    with ThreadingHTTPServer(('127.0.0.1',0),Server) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser = pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader'])
        try:
            page = browser.new_page(viewport={'width':480,'height':350})
            result, visit_flags = record(page, f'http://127.0.0.1:{server.server_port}/spasswebsite/nintenteds/', out, args.visits_only)
            if not args.visits_only:
                publish(out, result)
                check_offline(browser, out)
            flags = {c['id']:c['flags'] for c in result['clips'] if c['flags']}
            if visit_flags:
                flags['visit'] = visit_flags
            if flags:
                raise RuntimeError(f'Grenzwerte überschritten, siehe Messdateien. {flags}')
        finally:
            browser.close()
            server.shutdown()


if __name__ == '__main__':
    main()

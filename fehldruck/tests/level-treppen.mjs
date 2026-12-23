// Isolierte Prüfung der gebauten Karte. Kein Abschluss einer Mission.
// --csv <Datei> schreibt den vollständigen Bestand einschliesslich Strassen,
// Pisten und Flugachsen. --kapitel <interne Nummer> begrenzt einen Nachtest.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {newGame,locomotion} from '../mission.js'
import {folge,kennung} from '../swiss-reihenfolge.js'
import {karte,untergrund} from '../swiss-karte.js'
import {laufpunkt} from '../swiss-treppen.js'
import {stand,move,sicherung,wall} from '../space.js'
import './swiss-three.mjs'
const {weg}=await import('../swiss-welt.js')
const option=k=>process.argv.includes(k)?process.argv[process.argv.indexOf(k)+1]:null
const fehler=[],daten=[['Karte','Art','von','nach','Start x/y/z','Ziel x/y/z','Breite','Stufen','Durchgänge','Sprünge','gesperrte Absprünge','Holmproben','Fehler','Bodenproben','Dreiecke']]
const rund=x=>+x.toFixed(4),ort=p=>[p.x,p.y,p.z].map(rund).join('/'),still=()=>{}
const titel=p=>p.name||('Punkt '+p.i)
const totals={Laeufe:0,Standard:0,Lokal:0,stairwork:0,Durchgaenge:0,Spruenge:0,Kopfschutz:0,Holmproben:0,Bodenproben:0,Dreiecke:0}
const wuerfel=new THREE.BoxGeometry(1,1,1)
// Dieselbe Drehfolge YXZ wie im Spiel. Prüfen, ob die im Raum
// transformierten Dreiecke nach aussen zeigen oder übereinander liegen.
function flaechen(teile,pruefe){
 const gesehen=new Set(),index=wuerfel.index,pos=wuerfel.attributes.position
 for(const [x,y,z,w,h,d,,,rx=0,ry=0,rz=0] of teile){
  const mitte=new THREE.Vector3(x,y,z),matrix=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ'))
  matrix.scale(new THREE.Vector3(w,h,d)).setPosition(mitte)
  const v=Array.from({length:pos.count},(_,i)=>new THREE.Vector3().fromBufferAttribute(pos,i).applyMatrix4(matrix))
  for(let i=0;i<index.count;i+=3){
   const dreieck=[0,1,2].map(j=>v[index.getX(i+j)]),[a,b,c]=dreieck
   const normal=b.clone().sub(a).cross(c.clone().sub(a))
   pruefe(normal.dot(a.clone().sub(mitte))>0,'Normale',ort(a))
   const key=dreieck.map(ort).sort().join(';')
   pruefe(!gesehen.has(key),'Doppeldreieck',key)
   gesehen.add(key)
  }
 }
 return gesehen.size
}
function hoehenweg(m,e,art=e.kind){
 const {a,b,w}=e,dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz)
 let proben=0,abweichung=0
 if(L&&!['cable','air'].includes(e.kind))for(const dir of [-1,1])for(const v of [-.5,0,.5])for(let i=0;i<=32;i++){
  const u=dir<0?1-i/32:i/32,x=a.x+dx*u+dz*v/L,z=a.z+dz*u-dx*v/L,y=a.y+(b.y-a.y)*u
  abweichung=Math.max(abweichung,Math.abs(untergrund(m,x,z,y)-y))
  proben++
 }
 const falsch=abweichung>.236
 if(falsch)fehler.push([m.id,titel(a),titel(b),'Bodenabweichung',abweichung])
 totals.Bodenproben+=proben
 daten.push([m.id,art,titel(a),titel(b),ort(a),ort(b),w,'','','','','',+falsch,proben,''])
}
function test(s,m,e){
 const q=e.treppe,{a,b,L,X,Z,w,seiten}=q
 const art=q.standard?'Standard':q.rampe&&!e.zuerich?'stairwork':'Lokal'
 const text=[m.id,art,titel(a),titel(b),ort(a),ort(b),w,q.n]
 let wege=0,spruenge=0,zu=0,holme=0,fehlt=0
 function pruefe(ok,...hinweis){
  if(!ok){fehlt++;if(fehlt<3)fehler.push([m.id,titel(a),titel(b),ort(a),...hinweis])}
 }
 // Den richtigen Renderer isoliert ausführen. Jeder Tritt hat eine einzige
 // Oberseite. Kein Zylinder und keine zweite Erzeugung im Standardpass.
 const boxen=[],k={box:(...teil)=>boxen.push(teil),cyl:()=>pruefe(false,'Kreiskappe')}
 weg(k,m,{accent:123,floor:321},e)
 const tritte=boxen.filter(t=>t[4]===.234)
 pruefe(q.standard?tritte.length===q.n:!boxen.length,'Trittzahl',tritte.length,q.n)
 const formen=new Set()
 for(const t of boxen){
  const key=[...t.slice(0,6),...t.slice(8)].map(rund).join('/')
  pruefe(!formen.has(key)&&t.slice(3,6).every(n=>n>0),'Doppelteil oder ungültiges Volumen',key)
  formen.add(key)
 }
 for(const [i,t] of tritte.entries()){
  const p=laufpunkt(q,(i+.5)/q.n)
  pruefe(Math.hypot(t[0]-p.x,t[1]+.117-p.y,t[2]-p.z)<1e-6&&Math.abs(t[5]*q.n-L)<1e-6,'Trittlage',i)
  const nase=boxen.filter(f=>f[4]===.012)[i]
  pruefe(nase&&Math.abs(nase[1]-p.y-.002)<1e-6,'Stufenkante',i)
 }
 const seit=Math.min(.56,w/2-.43)
 for(const richtung of [-1,1])for(const v of [-seit,0,seit]){
  const von=laufpunkt(q,richtung>0?0:1,v),bis=laufpunkt(q,richtung>0?1:0,v)
  for(const tempo of [1.72,3.45,5.82]){
   const p={...von,crouch:tempo===1.72},n=Math.ceil(L*30/tempo)
   for(let i=0;i<n;i++)move(s,p,(bis.x-von.x)/n,(bis.z-von.z)/n,.32)
   pruefe(Math.hypot(p.x-bis.x,p.z-bis.z)<.06&&Math.abs(p.y-bis.y)<.24,'Durchgang',v,richtung,tempo,ort(p),ort(bis))
   wege++
  }
  // Absprung auf dem Lauf und unmittelbar vor der Podestkante.
  for(const ausgang of [false,true]){
   const start=ausgang?Math.min(.42,1.05/L):.5
   const ort0=laufpunkt(q,richtung>0?1-start:start,v)
   springe(ort0,richtung,0,ausgang?'Kante':'vorwärts')
  }
 }
 for(const {v,von,bis} of seiten){
  const j=Math.sign(v),mitte=(von+bis)/2
  for(const anteil of [.06,.5,.94]){
   const u=von+(bis-von)*anteil,h=laufpunkt(q,u,v-j*.19)
   pruefe(sicherung(s,h.x,h.y,h.z)&&!stand(s,h.x,h.y,h.z,.32,1.76),'Holm offen',ort(h),j)
   holme++
  }
  const start=laufpunkt(q,mitte,v-j*Math.min(.79,w/2))
  for(const richtung of [-1,0,1])springe(start,richtung,j,richtung?'diagonal':'seitlich')
  // Die Eingabe überspannt hier in einem Aufruf die ganze Schutzbreite.
  const p={...start,ground:true}
  move(s,p,j*Z*1.6,-j*X*1.6,.32,true)
  pruefe(j*((p.x-a.x)*Z-(p.z-a.z)*X)<Math.abs(v),'langer Schritt',ort(p))
 }
 function springe(anfang,dir,seite,art){
  const p=s.p,dx=X*dir+Z*seite,dz=Z*dir-X*seite
  Object.assign(p,anfang,{yaw:Math.atan2(dx,-dz),ground:true,vy:0,crouch:false,sprinting:false,speed:0,step:0})
  s.pose=s.transit=null
  p.y=untergrund(m,p.x,p.z,p.y)
  const boden=p.y
  if(!stand(s,p.x,p.y,p.z,.32,2.12)){zu++;return}
  const dt=1/30
  for(let tick=0;tick<100;tick++){
   s.t+=dt
   locomotion(s,{z:tick<8?1:0,jump:tick===0,sprint:true},dt,still)
   if(s.transit){pruefe(false,'unbeabsichtigter Überstieg',ort(anfang),art);break}
   const u=((p.x-a.x)*X+(p.z-a.z)*Z)/L,v=(p.x-a.x)*Z-(p.z-a.z)*X
   if(seite&&seiten.some(r=>Math.sign(r.v)===seite&&u>r.von&&u<r.bis&&v*seite>=Math.abs(r.v))){
    pruefe(false,'seitlicher Durchtritt',ort(anfang),ort(p),art);break
   }
   if(!tick)pruefe(!p.ground&&p.vy>0,'Absprung',ort(p),art)
   if(p.ground)break
  }
  pruefe(p.ground&&p.y>=0&&Math.abs(untergrund(m,p.x,p.z,p.y)-p.y)<.001&&stand(s,p.x,p.y,p.z,.32,1.76),
   'Landung',art,ort(anfang),ort(p),boden,p.vy)
  spruenge++
 }
 totals.Laeufe++;totals[art]++;totals.Durchgaenge+=wege;totals.Spruenge+=spruenge;totals.Kopfschutz+=zu;totals.Holmproben+=holme
 const zahl=flaechen(boxen,pruefe)
 totals.Dreiecke+=zahl
 daten.push([...text,wege,spruenge,zu,holme,fehlt,'',zahl])
}
for(const n of folge){
 if(option('--kapitel')&&n!==+option('--kapitel'))continue
 const s=newGame(false,kennung(n)),m=karte(s.op)
 s.enemies=[];s.practice=true
 for(const d of s.sw.doors)d.ziel=d.open=1
 if(n===13)Object.assign(s.sw.adlerauge.zug,{galerie:1,pforte:1,tor:1})
 if(n===9){
  const glas=m.scheiben.filter(b=>b.x>450.5&&b.x<469&&Math.abs(b.z)===3)
  assert.equal(glas.length,36)
  for(const b of glas)assert([-1,1].some(r=>wall(s,{x:b.x,y:b.y,z:b.z-.42*r},{x:0,y:0,z:r},.84).body===b),'Glasgang verdeckt '+ort(b))
  for(const j of [-1,1]){
   assert(!stand(s,460,136,j*2.85,.32),'Glaswand offen')
   assert(stand(s,435,136,j*3,.32),'Querung im Bahnhof versperrt')
  }
 }
 const start=fehler.length
 for(const e of [...m.ways,...m.galerielauefe]){
  if(e.treppe?.y)test(s,m,e)
  else if(e.a.y!==e.b.y||e.kind==='bridge')hoehenweg(m,e)
  if(e.austritt)hoehenweg(m,e.austritt,'Austritt')
 }
 console.log(s.op,m.treppenprofile.filter(q=>q.y).length,'Läufe, Fehler',fehler.length-start)
 for(const problem of fehler.slice(start,start+6))console.log(problem.join(' · '))
}
if(option('--csv'))writeFileSync(option('--csv'),daten.map(zeile=>zeile.map(w=>'"'+String(w).replaceAll('"','""')+'"').join(',')).join('\n')+'\n')
console.log(totals)
if(!option('--kapitel'))assert.equal(totals.Laeufe,151)
assert.equal(fehler.length,0,'Beanstandete Treppenproben')

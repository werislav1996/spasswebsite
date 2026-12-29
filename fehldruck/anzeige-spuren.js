// Die Anzeige darf weder Hilfsziele noch Beute aus der Simulation entfernen.
import {dist,clamp,ground} from './space.js'
import {floorAt} from './layout.js'
import {achse,lokal,vorOrt} from './swiss-fahrzeugrahmen.js'
import {karte} from './swiss-karte.js'
import {zivil} from './swiss-fuhrpark.js'
import {spurRest52,dauer51,verbindung53} from './faehrte51.js'
export {dauer51}
export const farbe51=o=>o.gore==='off'?0:o.blutmenge??1
export function sicht51(s,o){
 const n=o.koerper==='alle'?Infinity:({6:6,12:12})[o.koerper]??(o.low||o.mobile?8:20)
 if(s.enemies.length<=n)return
 let zahl=0
 for(const e of s.enemies)if(e.hp===0&&!e.ko&&!e.drillAbsent&&!e.escaped&&!e.verschüttet&&e.dead!=null)zahl++
 if(zahl<=n)return
 const gefallene=s.enemies.filter(e=>e.hp===0&&!e.ko&&!e.drillAbsent&&!e.escaped&&!e.verschüttet&&e.dead!=null&&
   s.t-e.dead>1.8&&!(e.glow?.until>s.t)&&e.kind!=='boss')
 // Frische Stürze und noch brennende Figuren bis zum Übergang sichtbar lassen.
 // Bei Extrem bleiben jüngere Stürze mit losen Teilen im gleichen Budget
 // einige Sekunden länger als sonst gleich weit entfernte Figuren.
 const wert=e=>dist(s.p,e)*.45+Math.min(s.t-e.dead,22)-
  ((o.gore==='extreme'||o.gore==='uncut')&&e.parts&&s.t-e.dead<dauer51(o)?6:0)
 gefallene.sort((a,b)=>wert(b)-wert(a)||a.id-b.id)
 return new Set(gefallene.slice(0,zahl-n))
}
export function druckbogen51(cell){
 // Seitenverkehrte Sohlen, getrennte Absätze und abgenutztes Profil.
 for(let k=0;k<2;k++)cell(26+k,c=>{
  if(k)c.scale(-1,1)
  c.translate(1,-3);c.rotate(.065)
  c.beginPath();c.ellipse(-3,-40,78,78,.08,0,Math.PI*2);c.clip()
  for(let j=-4;j<=4;j++){
   c.save();c.translate(3,j*18-37)
   for(let i=0;i<2;i++){
    c.scale(-1,1);c.rotate(.21);c.fillRect(5,-6,41,11);c.fillRect(52,-6,25,11);c.rotate(-.21)
   }
   c.restore()
  }
 })
 // Der Absatz wird nach dem lokalen Clip separat aufgetragen.
 for(let k=0;k<2;k++)cell(26+k,c=>{
  if(k)c.scale(-1,1)
  for(let j=0;j<4;j++){
   const w=62-3*j*j
   c.fillRect(4-w,51+17*j,w-3,12);c.fillRect(8,51+17*j,w-6,12)
  }
  c.fillRect(45,20,15,33)
 })
 cell(28,c=>{
  for(let i=0;i<29;i++){
   const a=i*2.399
   c.beginPath();c.ellipse(57*Math.sin(a)+26*Math.cos(a*3),Math.cos(a)*25,2+i%6,75+24*Math.cos(2*a),Math.sin(a)*.075,0,Math.PI*2);c.fill()
  }
 })
 cell(29,c=>{
  for(let i=0;i<12;i++){
   const a=i*2.398,r=i?41+Math.sin(6.9*i)**2*64:0
   c.beginPath();c.ellipse(r*Math.sin(a),r*Math.cos(a),i?3+i%6:39,i?4+i%7:54,a,0,Math.PI*2);c.fill()
  }
 })
}
// Breite, Länge, Zeit bis zum Antrocknen und die Länge einer Tropfbahn.
// Filz zieht die Kontur auseinander, auf Glas bleibt ein schmaler Lauf.
const formen53={
 snow:[1.28,1.19,.42,.08],beton:[1,1,1,.67],wood:[.89,1.13,.81,.47],metal:[.87,.94,1.22,.91],
 glass:[.73,1.05,1.38,1.2],filz:[1.09,1.04,.56,.11],wet:[1.15,.96,.68,.98]
}
export function grundform53(belag){
 if(belag==='teppich'||belag==='paper'||belag==='earth')return formen53.filz
 if(belag==='tile')return formen53.glass
 return Object.hasOwn(formen53,belag)?formen53[belag]:formen53.beton
}
export function bruecken53(s,o,put,spots,lachen){
 let restlich=o.low||o.mobile?8:32
 for(let i=1;i<lachen.length;i++)for(let j=0;j<i;j++){
  const k=verbindung53(s,lachen[i],lachen[j],o)
  if(!k)continue
  const farbe=farbe51(o)
  const f=clamp(k.rest/2.1)*clamp(k.alter-.21)*(farbe?Math.sqrt(farbe):.76)
  const ton=!farbe||o.gore==='reduced'?0x343337:k.alter<4?0x941023:k.alter>15?0x421820:0x630c19
  put(spots,k.x,k.y+.012,k.z,k.d*f,k.lang*1.32,1,ton,-Math.PI/2,0,-k.w,24)
  if(!--restlich)return
 }
}
// Das Profil ist eine eigene Instanzgeometrie. Getrennte Finger und
// die ausgesparte Handfalte bleiben auch auf einer schrägen Ablage lesbar.
export function handform53(T){
 const f=new T.Shape()
 f.moveTo(-.21,-.4)
 f.bezierCurveTo(-.3,-.33,-.29,-.12,-.32,.12)
 f.bezierCurveTo(-.33,.24,-.22,.26,-.21,.13)
 f.lineTo(-.16,-.025)
 f.lineTo(-.19,.31)
 f.bezierCurveTo(-.2,.43,-.08,.44,-.08,.31)
 f.lineTo(-.055,.045)
 f.lineTo(-.035,.42)
 f.bezierCurveTo(-.03,.53,.084,.53,.08,.39)
 f.lineTo(.077,.045)
 f.lineTo(.15,.35)
 f.bezierCurveTo(.17,.46,.27,.43,.25,.3)
 f.lineTo(.21,-.065)
 f.bezierCurveTo(.36,.16,.52,.08,.39,-.085)
 f.lineTo(.22,-.37)
 f.bezierCurveTo(.14,-.48,-.09,-.51,-.21,-.4)
 const falte=new T.Path()
 falte.moveTo(-.195,-.117)
 falte.quadraticCurveTo(.09,-.11,.14,-.34)
 falte.quadraticCurveTo(.083,-.16,-.195,-.117)
 f.holes.push(falte)
 return new T.ShapeGeometry(f,5)
}
export function bodenspuren(s,o,put,spots){
 const a=s.faehrte51
 if(!a?.length)return
 const stark=(o.gore==='extreme'||o.gore==='uncut'),reduziert=o.gore==='reduced',farbe=farbe51(o)
 // Der gemeinsame Ring enthält höchstens 64 Einträge. Keine unsichtbaren alten KI-Hinweise.
 const radius=o.low?14:28
 for(let i=a.length-1;i>=0;i--){
  const q=a[i],alter=s.t-q.at,rest=spurRest52(s,q,o)
  if(rest<=0||alter<0||dist(s.p,q)>radius||Math.abs(floorAt(q.x,q.z,q.y+.055,s)-q.y)>.055)continue
  const zieht=q.art==='zug',tritt=q.art==='links'||q.art==='rechts'
  const [breite,laenge,bindung]=grundform53(ground(q,s))
  const zeit=q.nass*bindung
  const farbton=!farbe?0x28262a:alter<3*zeit?0x981422:alter<10*zeit?0x701322:0x481d22
  const f=(farbe?.25+.75*Math.sqrt(farbe):.6)*(stark?1.12:reduziert?.64:.98)*clamp(rest/1.3)*(.65+.35*q.nass)
  const w=tritt?q.d*.58:zieht?.265:q.d,h=zieht?q.d:q.d*f
  put(spots,q.x,q.y+.016+.0002*(i%6),q.z,w*f*breite,h*(zieht?1:laenge),1,farbton,-Math.PI/2,0,-q.w,zieht?28:tritt?q.art==='links'?26:27:29)
  // Kleine Randtropfen sind rein optisch und erzeugen keine KI-Spuren.
  if(o.gore==='uncut'&&!o.low&&farbe&&!tritt&&alter<6*zeit){
   const rand=f*.038*clamp((6*zeit-alter)*.8),a=q.at*62+q.w
   for(let j=0;j<2;j++){
    const r=rand*(1+j*.49),x=q.x+.078*Math.sin(a+2*j),z=q.z+.081*Math.cos(a+2*j)
    if(Math.abs(floorAt(x,z,q.y+.055,s)-q.y)<.04)
     put(spots,x,q.y+.015,z,r,r*1.3,1,farbton,-Math.PI/2,0,a+j,29)
   }
  }
 }
}
// Die Schweizer Türen fahren zur festen Kante zusammen. Dieselbe lokale
// Koordinate wie im Türmodell beibehalten, einschliesslich teiloffener Türen.
export function tuerAbdruck(s,b,a){
 const f=1-(s.sw.doors[b.door]?.open??1)
 if(f<=.003)return
 const tuer=karte(s.op).doors[b.door]
 const achse=(tuer?.w??b.w)>(tuer?.d??b.d)?'x':'z',rand=achse==='x'?b.left:b.back
 return {id:b.door,achse,rand,abstand:(a[achse]-rand)/f}
}
export function nachfuehren(s,a){
 if(a.tuer){
  const {id,achse,rand,abstand}=a.tuer
  const f=1-(s.sw.doors[id]?.open??1)
  if(f<=.003)return 0
  a[achse]=rand+abstand*f
  return f
 }
 if(a.wagen){
  const {v,ort,winkel}=a.wagen
  if(!vorOrt(v)||v.hp===0||s.sw?.seat===v.id)return 0
  const p=achse(v,ort.x,ort.z,ort.y)
  a.x=p.x;a.y=p.y;a.z=p.z;a.ry=winkel-p.yaw
 }
 return 1
}
export function wagenAbdruck(s,b,p,v){
 const auto=s.sw&&b.fahrzeug!=null?(s.sw.konvoi?.find(q=>q.id===b.fahrzeug)??zivil(s)?.find(q=>q.id===b.fahrzeug)):
            s.hof?.wagen.find(q=>q.box===b)
 if(!auto||!vorOrt(auto)||!Number.isFinite(auto.y))return
 const ort=lokal(auto,p),dir=lokal({...auto,x:0,y:0,z:0},v)
 if(ort.y<.09)return
 if(Math.abs(p.y-b.high)<.002){
  ort.y+=.013
  return {v:auto,ort,winkel:0,dach:true}
 }
 // Am schräg getroffenen Wagen zählt die getroffene Seite. Die
 // Normalen der gedrehten Hülle liegen in den lokalen Fahrzeugachsen.
 let x=Math.abs(dir.x)>Math.abs(dir.z)
 if(b.strahl){
  const weg=.03
  for(const k of ['x','z']){
   const n=-Math.sign(dir[k])
   if(!n)continue
   const delta=achse({...auto,x:0,y:0,z:0},k==='x'?n:0,k==='z'?n:0)
   const start={x:p.x+delta.x*weg,y:p.y,z:p.z+delta.z*weg}
   const d=b.strahl(start,{x:-delta.x,y:0,z:-delta.z},weg*2)
   if(Math.abs(d-weg)<.002){x=k==='x';break}
  }
 }
 const axis=x?'x':'z'
 const n=-Math.sign(dir[axis])
 ort[axis]+=n*.015
 return {v:auto,ort,winkel:x?n*Math.PI/2:n<0?Math.PI:0}
}

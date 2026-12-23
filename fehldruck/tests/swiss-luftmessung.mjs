// Reale Eingabespuren bei 120 Hz. Alle zwölf Schritte dieselbe Geometrie
// für Sicht und Feuer wie beim Spielen. Kein Schreiben in den Spielzustand.
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {fensterAuswerten} from './swiss-luftfenster.mjs'
import {step} from '../mission.js'
import {lesen,lauf} from '../swiss-lauf.js'
import {karte} from '../swiss-karte.js'
import {fahrtBlick} from '../swiss-fahrt.js'
import {eigeneFahrt,fahrzeugMasse} from '../swiss-fuhrpark.js'
import {bugAchse,bugWinkel,imWechsel} from '../swiss-pave-waffen.js'
import {heliAchse,schwenk} from '../swiss-heligeschuetz.js'
import {active,aimHit} from '../combat.js'
import {vec,angle,add,len,dist,face,wall,smokeFree} from '../space.js'
const r=x=>+x.toFixed(3),P=Math.PI,R=P/2
const datei=process.argv[2],lesenGz=p=>JSON.parse(gunzipSync(readFileSync(p)))
if(!datei)throw Error('Pfadstamm der Spur angeben, z. B. .../pave/06-normal1')
const s=lesen(readFileSync(datei+'-start.json','utf8'))
assert(s,'Unpassender oder ungültiger Startstand '+datei)
const m=karte(s.op),folge=lesenGz(datei+'.json.gz'),ac=m.n===10,alt=s.sw.dienstVersion!==3
if(alt)folge.shift() // Referenzspur beginnt mit der schon gespeicherten Übergabe.
const protokoll=[],ereignisse=[],stationen={},zeit=()=>r(s.sw.active-beginn),beginn=s.sw.active
const grund=s.sw.konvoi.map(v=>({id:v.id,typ:v.kind,ab:v.los,sitze:[...v.sitze]}))
const soldaten=s.enemies.map(e=>[e.id,e.posten,e.sw.arbeit,e.sw.herkunft,e.group])
let ticks=0
function ereignis(e){
 if(e.type==='shot'&&e.bord)ereignisse.push([zeit(),e.pave||e.acWaffe||e.id,e.seite])
 if(e.type==='hint'||e.type==='sitzwechsel')ereignisse.push([zeit(),e.type,e.text||e.station])
}
const trifft=(hit,obj)=>obj.kind==='person'?hit.victim?.id===obj.e.id:hit.body?.fahrzeug===obj.id
function messung(){
 const v=eigeneFahrt(s),a=v.pave,b=fahrtBlick(s,m),bug=a?.station==='bug',um=imWechsel(v)
 const t=zeit(),platz=ac?'AC '+(s.sw.flugplatz?.bogen||1):a?.station||'tuer'
 const f=360/Math.tan(b.fov*P/360),grenze=bug?bugWinkel:schwenk
 const ergebnis={t,platz,um,x:r(b.x),y:r(b.y),z:r(b.z),yaw:r(b.yaw),pitch:r(b.pitch),fov:r(b.fov),
  waffe:ac?v.waffe:bug?'MG'+(a.raketen.some(Boolean)?'+Rakete':''):v.secondary?'Spreng':'Minigun',
  quer:r(a?.quer||0),hp:r(v.hp),ziele:[]}
 if(um)return ergebnis
 const blick=vec(b.yaw,b.pitch),rechts=vec(b.yaw+R,0),hoch=vec(b.yaw,b.pitch+R)
 const dot=(p,q)=>p.x*q.x+p.y*q.y+p.z*q.z
 function pruefen(o,z,h,w,tiefe){
  const person=o.kind==='person',d=len(z,b)
  if(d>1350||d<2)return
  const yaw=face(b,z),pitch=Math.atan2(z.y-b.y,dist(b,z)),rel=angle(yaw-v.yaw-(bug?0:R))
  const aussen=ac?pitch< -1.49||pitch>-.11:
   rel<grenze[0]||rel>grenze[1]||pitch<grenze[2]||pitch>grenze[3]
  const dir=vec(yaw,pitch),u=dot(dir,blick),l=dot(dir,rechts),j=dot(dir,hoch),k=b.roll||0
  const x=(l*Math.cos(k)+j*Math.sin(k))*f/u,y=(j*Math.cos(k)-l*Math.sin(k))*f/u
  const imBild=u>0&&Math.abs(x)<640&&Math.abs(y)<360
  if(aussen&&!imBild)return
  // Orthogonale Projektion der Abmessungen an der jeweiligen Zielentfernung.
  const sr=Math.abs(Math.sin(yaw-(o.yaw||0))),cr=Math.abs(Math.cos(yaw-(o.yaw||0)))
  const B=person?w:w*cr+tiefe*sr,H=h*Math.cos(pitch)+(person?w:tiefe*cr+w*sr)*Math.abs(Math.sin(pitch))
  const px0=360/Math.tan((ac?15:bug?35:31)*P/360)/d
  const gross=B*px0>=(person?2.1:5)&&H*px0>=(person?5.5:3)&&B*H*px0*px0>=(person?16:38)
  if(!gross&&!imBild)return
  // Mit der aktuellen Optik erst ausschwenken, beim Vergrössern Zeit einplanen.
  const dh=Math.abs(angle(yaw-b.yaw)),dv=Math.abs(pitch-b.pitch)
  const optisch=B*f/d>=(person?2.1:5)&&H*f/d>=(person?5.5:3)&&B*H*f*f/d/d>=(person?16:38)
  const schwenken=Math.max(dh/(ac?2.8:bug?2.72:2.42),dv/(ac?2.18:bug?2.04:1.9))+
   (ac&&b.fov<20&&dh>.24?.24:0)+(!optisch?.22:0)+(!bug&&!ac?.13:.08)
  const erreichbar=gross&&!aussen&&schwenken<=1.3
  if(!erreichbar&&!imBild)return
  const blicktreffer=wall(s,b,dir,d+Math.max(w,tiefe)+1)
  if(person?blicktreffer.d<d-.22:!trifft(blicktreffer,o))return
  if(!smokeFree(s,b,z))return
  const id=person?'P'+o.e.id:o.id.split('/')[1],achsen=[]
  if(erreichbar){
   const test=(name,quelle,richtung,block)=>{
    if(block?.body||!trifft(aimHit(s,quelle,richtung,d+Math.max(w,tiefe)+3),o))return
    achsen.push(name)
   }
   if(ac)test('AC',add(b,dir,.93),dir,wall(s,b,dir,.93))
   else if(bug){
    // Nur eine Kopie für den erreichbaren Anschlag, nie den Spieler richten.
    const vorschau={...v,pave:{...a,bug:{...a.bug,yaw:rel,pitch}}}
    for(const seite of [-1,1]){
     const {start,richtung,block}=bugAchse(s,vorschau,seite)
     test(seite<0?'L':'R',start,richtung,block)
     if(!a.raketen[seite<0?0:1]||Math.abs(rel)>.4||pitch<-.56||pitch>.16)continue
     const rohr=bugAchse(s,{...vorschau,pave:{...vorschau.pave,rohrYaw:rel,rohrPitch:pitch}},seite,true)
     test(seite<0?'RL':'RR',rohr.start,rohr.richtung,rohr.block)
    }
   }else{
    const {basis}=heliAchse(v),p=face(basis,z),q=Math.atan2(z.y-basis.y,dist(basis,z))
    const achse=heliAchse({...v,turret:p,pitch:q})
    test('Tür',achse.start,achse.richtung,wall(s,achse.basis,achse.richtung,len(achse.basis,achse.start)))
   }
  }
  if(!achsen.length&&!imBild)return
  const kamera=imBild&&optisch
  ergebnis.ziele.push({id,d:r(d),px:[r(B*f/d),r(H*f/d)],weit:[r(B*360/Math.tan((ac?53:bug?64:61)*P/360)/d),r(H*360/Math.tan((ac?53:bug?64:61)*P/360)/d)],mobil:[r(B*f/d*390/720),r(H*f/d*390/720)],imBild,kamera,
   ort:[r(z.x),r(z.y),r(z.z)],schwenken:r(schwenken),achsen})
 }
 for(const w of s.sw.konvoi){
  if(w.escaped||w.gone||w.defekt||w.hp<=0||w.zustand==='abgesetzt'||w.gesunken!=null)continue
  const besetzt=i=>{const e=s.enemies[i];return e?.board===w.id&&e.hp>0&&!e.escaped&&!e.resigned}
  if(!besetzt(w.sitze[0])&&!(w.schuetze!=null&&besetzt(w.schuetze)))continue
  if(w.zustand==='bereit'&&w.los!=null&&w.los-t>15)continue
  if(w.zustand==='bereit'&&w.weiter&&s.sw.flugplatz?.geleit?.[w.id.split('/')[1]]==='bereit')continue
  const {w:breite,d,h}=fahrzeugMasse(w.kind)
  // Der Aufbaurahmen ist verglast. Die feste Bordwand hat eine andere Höhe.
  const kern=w.kind==='boat'?.54:w.kind==='heli'?1.12:['tank','apc'].includes(w.kind)?1.34:.86
  pruefen(w,{x:w.x,y:w.y+kern,z:w.z},h,breite,d)
 }
 for(const e of s.enemies){
  if(!active(s,e)||e.board||e.escaped||e.resigned||e.schlaf||e.onCall||e.ko||e.disarmed||e.stun>s.t||e.sw?.los>t||e.aufbruch>s.t)continue
  const h=1.74-(e.duck||0)
  pruefen({kind:'person',e},{x:e.x,y:e.y+h*.64,z:e.z},h,.56,.45)
 }
 return ergebnis
}
for(const i of folge){
 const v=eigeneFahrt(s)
 if(s.mode!=='play'||v?.state!=='fahrt')break
 const st=ac?'ac':v.pave?.station||'tuer'
 stationen[st]=(stationen[st]||0)+1
 if(ticks%12===0)protokoll.push(messung())
 step(s,i,1/120,ereignis);ticks++
}
for(const k in stationen)stationen[k]=r(stationen[k]/120)
const flug=zeit(),huelle=eigeneFahrt(s)?.hp
assert(s.mode==='play','Reproduktion gescheitert bei '+flug+' s, '+s.mode)
const fahrzeuge=()=>s.sw.konvoi.map(v=>[v.id,v.zustand,!!v.escaped,r(v.hp),r(v.x),r(v.z),v.sitze.filter(i=>s.enemies[i]?.hp>0&&s.enemies[i]?.board===v.id)])
const ueberlebende=()=>s.enemies.filter(e=>active(s,e)&&!e.board).map(e=>e.id)
const landung={fahrzeuge:fahrzeuge(),personen:ueberlebende()}

const {gesamt,fenster}=fensterAuswerten(protokoll,soldaten)
const bilanz={op:s.op,alt,ticks,flug,huelle,stationen,gesamt,fenster,grund,soldaten,landung,ereignisse}
writeFileSync(datei+'-takte.json.gz',gzipSync(JSON.stringify(protokoll)))
writeFileSync(datei+'-messung.json',JSON.stringify(bilanz))
console.log(datei.split(/[\\/]/).at(-1),{flug,huelle,stationen,zeit:gesamt.dauer,anteil:gesamt.anteil,kamera:gesamt.kamera,luecke:gesamt.luecke,pausen:gesamt.pausen})
for(let j=0;j<fenster.length;j++){
 const q=fenster[j]
 console.log(j+1,q.ab,q.aktiv,q.kamera,q.luecke,Object.keys(q.ids).join(','))
}
if(existsSync(datei+'-boden.json.gz')){
 const boden=lesenGz(datei+'-boden.json.gz')
 let fuss=0
 for(const i of boden){
  if(s.mode!=='play')break
  step(s,i,1/120);fuss++
 }
 assert.equal(s.mode,'report')
 const db=new Map(),spiel=lauf({getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)})
 const ende=spiel.ziel(s),folge=spiel.weiter()
 assert.equal(folge.op,ac?'swiss11':'swiss07')
 assert.deepEqual(folge.sw.carry,ende.carry)
 bilanz.bericht={mode:s.mode,personen:ueberlebende(),fahrzeuge:fahrzeuge(),dauer:s.sw.active,fuss:fuss/120,
  meter:s.sw.meters,abschnitte:s.sw.rows,weiter:folge.op,geleit:ende.carry.map(v=>v.id)}
 writeFileSync(datei+'-messung.json',JSON.stringify(bilanz))
 console.log('Boden',fuss,s.mode,r(s.sw.active),folge.op)
}
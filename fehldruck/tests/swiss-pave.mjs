// H2, H4–H6 und H8. Die normale Spielfigur läuft bis zur Einstiegstür.
// Ab dort steuern drei reproduzierbare Eingabefolgen denselben Kurs. Die
// Tastensignale sind der normierte Eingang von step, keine Geräteemulation.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {lesen} from '../swiss-lauf.js'
import {karte} from '../swiss-karte.js'
import {eigeneFahrt} from '../swiss-fuhrpark.js'
import {fahrtBlick,fahrtZiel,pruefeFahrt} from '../swiss-fahrt.js'
import {kabinenpunkt} from '../swiss-heligeschuetz.js'
import {fluglage,landung,spielraum} from '../swiss-pave-route.js'
import {bugAchse} from '../swiss-pave-waffen.js'
import {angle,len,wall,vec,face,dist} from '../space.js'
import {spielen} from './swiss-weg.mjs'

const dt=1/120,r=x=>+x.toFixed(5),m=karte('swiss06')
const weg=process.argv.includes('--unterfuehrung')?1:0
function beginn(){
 const s=newGame(false,'swiss06'),eingestiegen={}
 s.difficulty='normal'
 try{
  spielen(s,weg,()=>{},{nachTakt(s){
   if(eigeneFahrt(s)?.state==='fahrt')throw eingestiegen
  }})
 }catch(e){if(e!==eingestiegen)throw e}
 assert.equal(s.sw.konvoi.length,16)
 assert.deepEqual(s.sw.konvoi.slice(-2).map(v=>v.id),['swiss06/boot6','swiss06/boot7'])
 assert.equal(eigeneFahrt(s)?.pave?.zeit,0)
 return JSON.stringify(s)
}
function einlesen(raw){
 const s=lesen(raw)
 assert(s,'Stand nicht ladbar bei '+JSON.parse(raw).sw.ride.flotte[0].pave.zeit)
 assert.deepEqual(s.sw.ride,JSON.parse(raw).sw.ride)
 return s
}
function defekt(raw,mutationen){
 for(const f of mutationen){
  const s=JSON.parse(raw),v=eigeneFahrt(s)
  f(v.pave,v,s.sw.ride,s)
  assert(!lesen(JSON.stringify(s)),'Ungültiger Zustand angenommen: '+String(f))
 }
}
const fehler=[
 a=>a.station='heck',a=>a.wechsel=.7,a=>a.zeit=-1,a=>a.raketen=[-1,2],a=>a.raketen=[4,5],
 a=>a.raketen=[1,4],a=>a.quer=12.1,a=>a.drift=-6,a=>a.schiene=21,a=>a.bug.heat=1.01,
 a=>a.route='altflug',a=>a.naechste=-a.naechste,a=>delete a.sperre.alt,
 (a,v)=>v.x+=.012,(a,v,r)=>delete r.paveVersion,(a,v,r,s)=>s.p.y+=.061
]
const start=beginn()
const ansicht=v=>[v.x,v.y,v.z,v.pave.quer,v.pave.drift].map(r)
const abschuss=[94,95,96,97,98,99,100,183.375].map(x=>Math.round(x*120))
function befehle(j,richtung,spiel){
 const t=j*dt,ruhig=richtung>0,i={motion:ruhig,flare:!!eigeneFahrt(spiel)?.flugschutz?.flug.length}
 if(!richtung)return i
 if(richtung<0){
  if(t<7||t>=11&&t<11.8||t>=12.2&&t<13)i.fire=true
  if(t>=74&&t<79.1)Object.assign(i,{dx:.05,dy:.015,aim:true})
  if(t>=78.5&&t<84.5||t>=183.375&&t<187.55)Object.assign(i,{aim:true,fire:true,x:1,altHeld:true})
  if(j===79*120||j===81*120||j===184*120)i.alt=true
  if(t>=85&&t<110)i.x=-1
  if(t>=85&&t<92)Object.assign(i,{fire:true,dy:t<85.4?-.009:0,dx:t<85.4?-.012:0})
  if(t>=93.5&&t<100.5||t>=188&&t<189)i.fire=true
  if(abschuss.includes(j))i.alt=true
  if(abschuss.some(k=>j>=k&&j<k+8))i.altHeld=true
  // Kontrollpunkte mit bewusst gelöstem Abzug lassen sich identisch fortsetzen.
  if([94.1*120,100.25*120].some(k=>Math.abs(k-j)<.5))i.fire=false
  if(t>=182.75&&t<183.375)i.fire=true
  if(t>=111&&t<116)i.x=1
  if(t>=136&&t<151)i.x=-1
  if(t>=157&&t<179)i.x=1
  if(t>=181&&t<181.5){i.dx=-.009;i.dy=.002}
 }else{
  if(t>=84&&t<180)i.x=1
  if(t>=86&&t<99)Object.assign(i,{dy:.03,fire:true})
  if(j>=87*120&&j<=94*120&&j%120===0)i.alt=true
  if(j===89*120+1)i.slowPress=true
  // Auch im Fokuslauf nach dem Kontrollpunkt bewusst neu drücken.
  if(t>=94.1&&t<94.2)i.fire=false
 }
 return i
}
// Mehrere horizontale Speichen und senkrechte Proben in Modellkoordinaten.
// Beim Start und Aufsetzen dürfen die Räder die Aufstandsfläche berühren.
function abstand(s,v,q){
 const rotor=kabinenpunkt(v,0,3.56,.21)
 for(let j=0;j<24;j++){
  const a=j*Math.PI/12,ziel=kabinenpunkt(v,Math.cos(a),3.56,.21+Math.sin(a))
  const d={x:ziel.x-rotor.x,y:ziel.y-rotor.y,z:ziel.z-rotor.z}
  const h=wall(s,rotor,d,32)
  assert(h.d>9,'Rotor an '+h.body?.kind+' bei '+v.pave.zeit)
  q.rotor=Math.min(q.rotor,h.d-9)
 }
 if(v.pave.station!=='bug')return
 for(const x of [-2.34,0,2.34])for(const z of [-3.6,0,3.6]){
  const p=kabinenpunkt(v,x,.01,z),h=wall(s,p,{x:0,y:-1,z:0},65)
  assert(h.d>1,'Rumpf bei '+v.pave.zeit)
  q.boden=Math.min(q.boden,h.d)
 }
}
function flug(richtung){
 let s=einlesen(start),v=eigeneFahrt(s),b=fahrtBlick(s,m)
 const q={richtung,wechsel:[],blick:[],raketen:[],kaelte:[],mg:[],treffer:[],kontrollen:[],
  quer:[],proben:[],hallen:[],hitzesperre:0,maximum:0,roh:0,rotor:23,boden:65,drehung:0,sprung:0,fov:0}
 let j=0,letzterSchuss=0,altzeit=-1,fokus=false
 const abgleich=[79.5,81.5,94.1,100.25,184.9,191,252],sicherungen=[]
 const emit=e=>{
  if(e.type==='sitzwechsel'&&e.station)q.wechsel.push([r(v.pave.zeit),e.station])
  if(e.type==='focusStart')fokus=true
  if(e.type==='shot'&&e.pave){
   const a=v.pave
   assert(!['vor','zurueck'].includes(a.station),'Schuss beim Wechsel')
   assert(!(a.zeit>=83.4&&a.zeit<84.5||a.zeit>=186.8&&a.zeit<187.55),'Hängender Abzug')
   if(e.pave==='gatling'&&a.zeit<7)q.kaelte.push(r(a.zeit))
   if(e.pave==='bugmg')q.mg.push([r(a.zeit),e.seite])
   if(e.pave==='rakete')q.raketen.push([r(a.zeit),e.seite,e.schuss])
   const w=s.sw.ride.flug.find(w=>w.nr===e.schuss)
   if(w){
    assert(len(w.quelle,e.origin)<1e-8)
    if(['bugmg','rakete'].includes(e.pave)){
     const achse=bugAchse(s,v,e.seite,e.pave==='rakete')
     assert(len(e.origin,achse.start)<1e-7&&len(achse.richtung,w.richtung)<1e-7)
    }
   }
  }
  if(e.type==='boom'&&e.pave==='rakete')q.treffer.push([r(v.pave.zeit),e.schuss,e.mat])
 }
 while(v.state==='fahrt'&&j<landung*120+600){
  const alt={...b},a=v.pave,k=Math.round(a.zeit*120),i=befehle(k,richtung,s)
  if(i.slowPress&&fokus)delete i.slowPress
  step(s,{...i},dt,emit);j++
  assert.equal(s.mode,'play')
  assert.equal(s.sw.seat,'heli');assert.equal(s.sw.belegt,'heli')
  const t=a.zeit
  assert.equal(!!s.sw.passed.heli,t===landung)
  assert(Math.abs(a.quer)<=spielraum(t)+1e-8)
  assert(len(fluglage(t,a.quer),v)<.00001)
  b=fahrtBlick(s,m)
  assert(len({x:s.p.x,y:s.p.y+1.56,z:s.p.z},b)<.012)
  if(t>79.4&&t<84.6||t>183.1&&t<187.55){
   q.drehung=Math.max(q.drehung,Math.abs(angle(alt.yaw-b.yaw)),Math.abs(alt.pitch-b.pitch))
   q.sprung=Math.max(q.sprung,len(alt,b))
   q.fov=Math.max(q.fov,Math.abs(b.fov-alt.fov))
  }
  if(v.hot&&!q.hitzesperre)q.hitzesperre=t
  if(a.station==='bug'&&t>110)assert(!v.hot&&!v.heat)
  if(t>186.82)assert(!v.secondary)
  const neu=s.sw.ride.flug.length>q.maximum
  q.maximum=Math.max(q.maximum,s.sw.ride.flug.length)
  if(j%12===0){
   if(t>76.9&&t<86.6||t>180.3&&t<189.9)q.blick.push([r(t),a.station,...[b.x,b.y,b.z,b.yaw,b.pitch,b.fov].map(r)])
   if(t>83&&t<184)q.quer.push([r(t),r(a.quer),r(a.drift),r(v.bank)])
  }
  if(j%30===0||j===1)abstand(s,v,q)
  if(j%120===0||neu||s.sw.ride.schuss!==letzterSchuss){
   assert(pruefeFahrt(s,m),'Fahrprüfung bei '+t+' '+JSON.stringify(s.sw.ride.flug.at(-1)))
   letzterSchuss=s.sw.ride.schuss
   if(neu){const roh=JSON.stringify(s);einlesen(roh);q.roh=Math.max(q.roh,roh.length)}
  }
  if(t>=abgleich[0]-1e-8){
   const soll=abgleich.shift(),raw=JSON.stringify(s),geladen=einlesen(raw)
   q.kontrollen.push([r(t),a.station,r(a.quer),s.sw.ride.flug.length,raw.length]);q.roh=Math.max(q.roh,raw.length)
   if(soll===94.1&&richtung<0){
    assert.equal(a.quer,-12)
    assert(s.sw.ride.flug.some(q=>q.pave==='rakete'))
    defekt(raw,[...fehler,(a,v,r)=>r.flug[0].quelle.x+=1,
     (a,v,r)=>r.flug[0].abschuss.quer+=1,(a,v,r)=>r.flug[0].abschuss.zeit+=40])
   }
   if(soll===81.5)defekt(raw,[a=>a.station='tuer',a=>a.wechsel=.5])
   if(richtung<0)sicherungen.push([j,raw])
   else{s=geladen;v=eigeneFahrt(s)}
  }
  if(k%120===0&&k!==altzeit){
   altzeit=k
   if(k>=84*120&&k<185*120)q.proben.push([k/120,...ansicht(v)])
   if(k===94*120||k===157*120){
    const ziel=k===94*120?{x:1070,y:1.6,z:222}:{x:2128,y:1.6,z:362}
    const h=face(b,ziel),p=Math.atan2(ziel.y-b.y,dist(b,ziel))
    const wand=wall(s,b,vec(h,p),len(b,ziel))
    q.hallen.push([k/120,r(a.quer),r(angle(h-v.yaw)),r(p),wand.body?.kind||'frei',r(len(b,ziel)-wand.d)])
   }
  }
 }
 assert.equal(v.state,'halt');assert.equal(fahrtZiel(s,m)?.aktion,'aus')
 assert.deepEqual(q.wechsel.map(x=>x[1]),['vor','bug','zurueck','tuer'])
 assert(q.drehung<.045&&q.sprung<.35&&q.fov<1.5,JSON.stringify([q.drehung,q.sprung,q.fov]))
 if(richtung<0){
  const k=q.kaelte,mg=q.mg.filter(([t])=>t<92)
  assert(k[0]>.23&&k[0]<.26&&q.hitzesperre>5&&q.hitzesperre<6.1)
  assert(Math.abs((k.length-1)/(k.at(-1)-k[0])-20)<.1)
  assert(mg.every((a,i)=>a[1]===(i%2?1:-1)))
  assert(mg.length>200&&Math.abs((mg.length-1)/(mg.at(-1)[0]-mg[0][0])-40)<.1)
  assert.deepEqual(q.raketen.map(k=>k[1]),[-1,1,-1,1,-1,1,-1,1])
  const letzte=q.raketen.at(-1)
  assert(q.treffer.filter(([t,n])=>n===letzte[2]&&t>183.4&&t<186.8).length===1)
  assert.deepEqual(v.pave.raketen,[4,4]);assert.equal(v.pave.reserve,16)
  assert(q.mg.some(([t])=>t>=letzte[0]-.05))
  assert(q.quer.some(([t,x])=>x===-12)&&q.quer.some(([t,x])=>x===12))
  const replays=process.argv.includes('--alle')?sicherungen:sicherungen.slice(0,1)
  for(const [k,raw] of replays){
   const neu=einlesen(raw)
   for(let z=k;z<j;z++)step(neu,befehle(z,richtung,neu),dt)
   assert.deepEqual(neu.sw.ride,s.sw.ride)
   assert.deepEqual(neu.sw.konvoi,s.sw.konvoi)
   assert.deepEqual(neu.enemies,s.enemies)
   assert.deepEqual(neu.p,s.p)
  }
  q.wiederholt=replays.length
 }
 if(richtung>0){
  assert(fokus&&q.quer.some(([t,x])=>x===12))
  assert.equal(q.raketen.length,8)
  assert(q.mg.some(([t])=>t>q.raketen.at(-1)[0]+1),'MG während der Raketenladung')
 }
 if(!richtung)assert(!s.sw.ride.schuss&&q.quer.every(([t,x])=>!x))
 q.hp=r(v.hp);q.takte=j
 step(s,{use:true},dt)
 for(let n=0;n<175;n++)step(s,{},dt)
 assert(!s.sw.seat&&!fahrtZiel(s,m),JSON.stringify({sitz:s.sw.seat,zustand:v.state,hp:v.hp,modus:s.mode,p:s.p.hp,ziel:fahrtZiel(s,m)}))
 const {blick,quer,proben,kaelte,mg,...werte}=q
 console.log(JSON.stringify({...werte,anlauf:kaelte[0],serie:kaelte.length,bug:mg.length}))
 if(process.argv.includes('--spur'))console.log(JSON.stringify(q))
 return q
}
const gesamt=process.argv.includes('--kurz')?[-1]:process.argv.includes('--fokus')?[1]:[-1,0,1]
const alle=gesamt.map(flug)
if(alle.length===3){
 for(const n of [0,1]){
  assert.equal(alle[0].hallen[n][4],'frei')
  assert(alle.some(q=>q.hallen[n][4]==='sflug'),'Fehlende Hallendeckung '+n)
 }
 const a=alle.map(q=>q.proben.find(([t])=>t===94).slice(1))
 assert(Math.abs(len({x:a[0][0],y:a[0][1],z:a[0][2]},{x:a[2][0],y:a[2][1],z:a[2][2]})-24)<.001)
}

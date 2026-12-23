// Isolierter Start an der Kabinentür. Danach nur step, 120 Hz und aktive KI.
// Der Vergleichstest fährt zusätzlich den ganzen Weg bis zur Schlusswertung.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {lesen} from '../swiss-lauf.js'
import {eigeneFahrt,achse,fahrzeugMasse} from '../swiss-fuhrpark.js'
import {fahrtBlick,fahrtZiel,pruefeFahrt,bordwaffe} from '../swiss-fahrt.js'
import {heliAchse,schwenk,suchkegel} from '../swiss-heligeschuetz.js'
import {angle,clamp,dist,face,wall,len,vec} from '../space.js'
import {bordEingabe,sichtfenster} from './swiss-fahrer.mjs'
import {landung as aufsetzen} from '../swiss-pave-route.js'

const dt=1/120,pi=Math.PI,r=x=>+x.toFixed(2)
function einstieg(n,schwierigkeit='normal',id='heli'){
 const s=newGame(false,'swiss0'+n),m=karte(s.op)
 s.difficulty=schwierigkeit
 const v=s.sw.ride.flotte.find(q=>q.id===id)
 const p=achse(v,-(fahrzeugMasse(v.kind).w/2+.94),.25)
 Object.assign(s.p,p,{yaw:face(p,v),pitch:-.154})
 assert.equal(fahrtZiel(s,m)?.id,v.id)
 step(s,{use:true},dt)
 for(let i=0;i<200&&v.state!=='fahrt';i++)step(s,{},dt)
 assert.equal(eigeneFahrt(s),v)
 assert.equal(v.state,'fahrt')
 return {s,v,m}
}
function laden(s){
 const raw=JSON.stringify(s),q=lesen(raw)
 assert(q,'Laden '+s.op+' bei '+s.t)
 assert.deepEqual(q.sw.ride,JSON.parse(raw).sw.ride)
 return q
}
function takte(s,j,i={}){for(let k=0;k<j;k++)step(s,{...i},dt)}
function mechanik(){
 const {s,v,m}=einstieg(6)
 assert.equal(bordwaffe(v)[0],'gatling')
 assert(v.lafette.rotor>0&&v.lafette.rotor<1)
 takte(s,18,{fire:true})
 assert(!s.sw.ride.schuss&&v.lafette.spin>0)
 const kopie=laden(s)
 for(const g of [s,kopie])takte(g,11,{fire:true,dx:.004,dy:.002})
 assert.equal(s.sw.ride.schuss,1)
 assert.deepEqual(s.sw.ride,kopie.sw.ride)
 const q=s.sw.ride.flug[0]
 assert.equal(q.art,'heli');assert.equal(q.sek,false)
 assert(v.turret!==s.p.yaw&&v.pitch!==s.p.pitch)
 const spin=v.lafette.spin,winkel=v.lafette.winkel
 takte(s,9)
 assert(v.lafette.winkel!==winkel&&v.lafette.spin<spin&&v.lafette.spin>0)
 takte(s,61)
 assert.equal(v.lafette.spin,0)
 const vorher=v.lafette.winkel
 step(s,{alt:true,fire:true},dt)
 assert.equal(bordwaffe(v)[0],'gl')
 assert(s.sw.ride.flug.at(-1).sek)
 assert.equal(v.lafette.winkel,vorher)
 const achse=heliAchse(v)
 assert(len(achse.richtung,s.sw.ride.flug.at(-1).richtung)<1e-8)
 for(const a of [-1,1]){
  let speed=v.lafette.seite
  for(let j=0;j<300;j++){
   step(s,{dx:a*.036,dy:a*.035,aim:a>0},dt)
   assert(Math.abs(v.lafette.seite-speed)<.117||v.lafette.seite===0)
   assert(pruefeFahrt(s,m))
   speed=v.lafette.seite
  }
  assert(Math.abs(angle(v.turret-v.yaw-pi/2)-schwenk[+(a>0)])<1e-6)
  assert(Math.abs(v.pitch-schwenk[2+ +(a>0)])<1e-6)
  const b=fahrtBlick(s,m),z=heliAchse(v)
  assert(Math.abs(angle(b.yaw-v.turret))<1e-8)
  assert(!wall(s,z.basis,z.richtung,len(z.basis,z.start)).body)
  assert.equal(b.fov,a>0?31:61)
 }
 const raw=JSON.stringify(s)
 for(const [k,x] of [['spin',3],['winkel',-1],['rotor',1.01],['seite',4],['ruhig',1],['haupt',1e6],['zoom',null]]){
  const bad=JSON.parse(raw)
  eigeneFahrt(bad).lafette[k]=x
  assert.equal(lesen(JSON.stringify(bad)),null,k)
 }
 const trage=laden(s)
 for(const w of [s,trage])takte(w,75,{motion:true,dx:-.015,dy:-.011})
 assert.deepEqual(s.sw.ride,trage.sw.ride)
 assert(v.lafette.ruhig)
 console.log('Lafette · Anlauf, Nachlauf, Verzögerung, Anschläge, Sprengmodus, Zoom und Kontrollpunkte')
}
// Alle acht Rumpfecken perspektivisch in den aktuellen, unvergrösserten
// 16:9-Ausschnitt projizieren. Der Heckausleger, beide Rotoren, Geschosse,
// Gischt und Markierungen vergrössern die Prüfhülle nicht.
function breite(b,q){
 const {w,h,d}=fahrzeugMasse(q.kind),oben=vec(b.yaw,b.pitch+pi/2),rechts=vec(b.yaw+pi/2),vorne=vec(b.yaw,b.pitch)
 let links=1,rechtsrand=-1
 for(const x of [-w/2,w/2])for(const z of [-d/2,d/2])for(const y of [0,h]){
  const punkt=achse(q,x,z,y)
  const dot=e=>(punkt.x-b.x)*e.x+(punkt.y-b.y)*e.y+(punkt.z-b.z)*e.z
  const tiefe=dot(vorne),f=tiefe*Math.tan(b.fov*pi/360)
  if(tiefe<=0)return 0
  const u=dot(rechts),v=dot(oben)
  const sx=(u*Math.cos(b.roll)+v*Math.sin(b.roll))/(f*16/9)
  const sy=(v*Math.cos(b.roll)-u*Math.sin(b.roll))/f
  if(Math.abs(sy)>1||Math.abs(sx)>1)return 0
  links=Math.min(links,sx);rechtsrand=Math.max(rechtsrand,sx)
 }
 return 50*(rechtsrand-links)
}
function fenster(obj,id,t){
 const a=obj[id]??=[],v=a.at(-1)
 if(!v||t-v[1]>.11)a.push([t,t])
 else v[1]=t
}
// Eine Fortsetzung des gespeicherten Alarmstarts zeigt, dass das Licht
// eine Schussentscheidung eröffnet. Der Vorhalt kommt aus zwei sichtbaren
// Messpunkten und der Winkelbewegung, ohne den Kurs der Reserve auszulesen.
function fernkontakt(s){
 const r=s.sw.konvoi.find(q=>q.id==='swiss09/R3'),v=eigeneFahrt(s)
 let alt,seite,hoehe
 for(let j=0;j<16*120&&r.hp===r.maxHP;j++){
  const k=suchkegel(s,r),i={}
  if(k&&alt){
   const b=heliAchse(v).lager,zeit=k.d/(818+r.speed*.92)
   const ziel={x:r.x+(r.x-alt.x)*zeit/dt,y:r.y+1.42+(r.y-alt.y)*zeit/dt,z:r.z+(r.z-alt.z)*zeit/dt}
   const yaw=face(b,ziel),pitch=Math.atan2(ziel.y-b.y,dist(b,ziel))
   // Die Lafette benötigt etwa zehn Takte zum Nachziehen.
   const vor=seite===undefined?0:angle(yaw-v.yaw-seite)*9.55
   const hoch=hoehe===undefined?0:(pitch-hoehe)*9.5
   i.dx=clamp(angle(yaw+vor-s.p.yaw),-.033,.033)
   i.dy=clamp(pitch+hoch-s.p.pitch,-.03,.03)
   i.aim=true
   i.fire=k.d<1000&&Math.abs(angle(yaw-v.turret))<.009&&Math.abs(pitch-v.pitch)<.009
   seite=angle(yaw-v.yaw);hoehe=pitch
  }else{seite=hoehe=undefined}
  alt=k?{x:r.x,y:r.y,z:r.z}:null
  step(s,i,dt)
 }
 assert(r.hp<r.maxHP&&len(v,r)>600,'Kein echter Fernkontakt im Suchlicht')
 console.log('Treffer im Suchflug bei',Math.round(len(v,r)),'m Entfernung')
}
function flug(n,stufe,angriff=false){
 const {s,v,m}=einstieg(n,stufe),sicht={},nah={},pegel={},logs={}
 const name=n===6?'boot3':'leitung',ziel=s.sw.konvoi.find(q=>q.id.endsWith('/'+name))
 const crew=ziel.sitze.map(k=>s.enemies[k])
 let letzte=0,pause=0,blind=0,landung,sk=0
 const messen=!angriff&&stufe==='normal',frueh=n===9&&angriff
 const reserve=s.sw.konvoi.find(q=>q.id==='swiss09/R3')
 for(let j=0;j<(v.pave?aufsetzen+1:190)*120&&s.mode==='play'&&v.state==='fahrt';j++){
  const t=j/120
  const peilung=n===6?t<23?'R1':t<33?'boot1':t<44?'boot2':t<78?'begleitheli':t<111?'rampe':
   t<131?'boot4':t<147?'boot5':t<178?'boot3':t<209?'transportheli':'R2':
   t<68?'leitung':t<95?'raupe2':t<111?'raupe1':'R3'
  let input={}
  if(angriff)input=bordEingabe(s,m,{ziele:[name]})
  else if(messen){
   const i=bordEingabe(s,m,{ziele:[peilung]})
   input={dx:i.dx,dy:i.dy}
  }
  if(v.flugschutz?.flug.length)input.flare=true
  step(s,input,dt)
  if(frueh&&j%12===0&&v.state==='fahrt'){
   const sucher=suchkegel(s,reserve)
   const fen=s.sw.konvoi.filter(q=>sichtfenster(s,m,q))
   if(sucher)fenster(sicht,'Strahler',t)
   for(const q of fen)fenster(sicht,q.id.split('/')[1],t)
   if(sucher||fen.length){pause=Math.max(pause,t-letzte);letzte=t}
   if(sucher&&!sk++)fernkontakt(laden(s))
  }
  if(j%12===0&&messen&&v.state==='fahrt'){
   const b=fahrtBlick(s,m)
   if(v.pave?.station==='bug')assert.equal(b.fov,64)
   else if(!v.pave||v.pave.station==='tuer')assert.equal(b.fov,61)
   else assert(b.fov>=61&&b.fov<=64)
   for(const q of s.sw.konvoi){
    const id=q.id.split('/')[1]
    const h=sichtfenster(s,m,q)
    if(!h){
     if(q===ziel&&n===9&&t>23&&t<34){
      const yaw=face(b,q),pitch=Math.atan2(q.y+.85-b.y,dist(q,b))
      if(wall(s,b,vec(yaw,pitch),len(b,q)).body?.kind==='sflug')blind++
     }
     continue
    }
    fenster(sicht,id,t)
    pause=Math.max(pause,t-letzte);letzte=t
    if(id!==peilung)continue
    const a=breite(b,q)
    if(a>=8&&a<=15){
     fenster(nah,id,t);pegel[id]=Math.max(pegel[id]||0,r(a))
    }
   }
  }
  for(const q of s.sw.konvoi)if(q.ausgeloest===s.t){
   const seite=angle(face(v,q)-v.yaw-pi/2)
   assert(v.pave?.station==='bug'?Math.abs(angle(seite+pi/2))<=.92:
    seite> -1.35&&seite<1.30,'Beschuss aus blindem Sektor '+q.id)
   logs[q.id]=(logs[q.id]||0)+1
   if(messen&&!sk++)laden(s)
  }
  landung=(j+1)*dt
 }
 assert.equal(v.state,'halt')
 assert(s.sw.passed.heli&&v.hp>0&&s.p.hp>0&&len(v,m.routes.heli.at(-1))<.01)
 assert.equal(fahrtZiel(s,m)?.aktion,'aus')
 assert(Object.keys(logs).length>=1)
 if(angriff)assert(!ziel.hp&&s.sw.ride.schuss>0)
 else assert.equal(s.sw.ride.schuss,0)
 if(n===6){
  assert(Math.abs(landung-aufsetzen)<.01)
  assert.deepEqual(crew.map(e=>e.posten),['swiss06/C/9','swiss06/C/10'])
  assert(crew.every(e=>angriff?e.board===ziel.id&&!e.ausstieg:!e.board&&e.ausstieg>ziel.stand))
  if(!angriff)assert(ziel.strecke>1000&&ziel.zustand==='abgesetzt')
 }else if(angriff){
  assert(ziel.hit<18&&ziel.zustand==='Wrack'&&reserve.suchflug&&reserve.salven)
  pause=Math.max(pause,landung-letzte)
  console.log('Alarmstart',JSON.stringify({sicht,pause:r(pause),salven:reserve.salven}))
  assert(sicht.Strahler.length>=2&&sicht.R3[0][0]<43&&pause<15)
 }
 if(messen){
  pause=Math.max(pause,landung-letzte)
  const lang=Object.keys(nah).filter(id=>nah[id].some(([a,b])=>b-a>=2.5))
  console.log(JSON.stringify({n,sicht,nah,pegel,pause:r(pause),fels:r(blind*.1),logs}))
  assert(lang.length>=3,'Zu wenige Nahbegegnungen '+lang)
  assert(pause<15)
  if(n===9)assert(blind>=20&&sicht.leitung.length>=2)
 }
 const rest=v.hp
 step(s,{use:true},dt);takte(s,445)
 assert(!s.sw.seat&&!v.lafette.rotor)
 console.log('Landung',n,stufe,angriff?'Abfang':'ohne Schuss',r(landung),r(v.meter),r(rest),s.sw.ride.schuss)
}
function gondel(){
 const {s,v,m}=einstieg(9,'normal','gondel')
 let j=0
 while(j<7200&&v.state==='fahrt'){step(s,{},dt);j++;if(j===2400)laden(s)}
 assert(s.sw.passed.gondel&&v.state==='halt'&&len(v,m.routes.gondel.at(-1))<.01)
 assert(Math.abs(j*dt-49.71)<.05)
 console.log('Gondel',r(j*dt),r(v.meter))
}
mechanik()
gondel()
for(const n of [6,9]){
 flug(n,'normal')
 flug(n,'normal',true)
 if(!process.argv.includes('--kurz'))for(const stufe of ['easy','hard'])flug(n,stufe)
}

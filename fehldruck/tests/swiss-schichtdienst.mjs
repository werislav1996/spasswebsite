// Lokale Zustandsproben, unabhängig von den Eingabeläufen der Kampagne.
import assert from 'node:assert/strict'
import {ai} from '../combat.js'
import {newGame} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {aufgabe} from '../swiss-auftrag.js'
import {dienstBild,schichtSchritt} from '../swiss-schichtdienst.js'
import {dienstSchritt} from '../swiss-dienst.js'
import {lesen} from '../swiss-lauf.js'
import {angle,clear,face,ground,move,smokeFree,stand,wall} from '../space.js'
import {anschliessen,bestaetigen} from './bern-schritte.mjs'
import {fahrwerk} from '../swiss-strassenantrieb.js'
import {werkSchritt} from '../swiss-thun-dienst.js'
import {gang} from '../swiss-wege.js'

const leer=()=>{}
function start(n){
 const s=newGame(false,'swiss'+String(n).padStart(2,'0'))
 s.difficulty='normal'
 return s
}
function laden(s){
 const neu=lesen(JSON.stringify(s))
 assert(neu,'Laden '+s.op)
 return neu
}
// Eine passierbare Türmitte reicht nicht. Auch Anlauf und Rückweg der
// Spielprobe müssen ohne Korrektur in beiden Richtungen möglich sein.
function quer(s,x1,x2,y,z){
 const p={x:x1,y,z}
 for(const ziel of [x2,x1]){
  const n=Math.ceil(Math.abs(ziel-p.x)/.115),dx=(ziel-p.x)/n
  for(let i=0;i<n;i++)move(s,p,dx,0,.32)
  assert(Math.abs(ziel-p.x)<.02&&Math.abs(y-p.y)<.02,s.op+' '+[ziel,y,z]+' Halt bei '+p.x)
 }
}
function anzeige(s){
 const bewegt=[],schilder=[],boxen=[]
 let gruppe
 const k={begin(){return gruppe={}},end(){gruppe=null},sign(text){schilder.push({text,gruppe})},
  box(...p){boxen.push(p)},cyl:leer,ell:leer,halo:leer}
 dienstBild(k,karte(s.op),bewegt)
 return {boxen,schrift(s){
  for(const tick of bewegt)tick(s)
  return schilder.filter(q=>!q.gruppe||q.gruppe.visible).map(q=>q.text).join(' ')
 }}
}
{
 const s=start(13),m=karte(s.op),{schrift}=anzeige(s)
 for(const z of [5.78,6.52,6.95])quer(s,17,38,36,z)
 assert(!stand(s,39,36,6),'Zugrettung bleibt Voraussetzung')
 assert(!stand(s,24,36,7.5),'Trennwand zur Ostschleuse bleibt geschlossen')
 assert.match(schrift(laden(s)),/ZUG RETTEN/)
 s.sw.adlerauge.zug.gesichert=true
 assert.match(schrift(s),/TOR ÖFFNET/)
 s.sw.doors[m.wartung].open=1
 assert.match(schrift(s),/WERKSTATT/)
 assert(stand(s,39,36,6))
 quer(s,18,42,36,6.52)
 console.log('Adlerauge · leuchtender Abzweig und Personalportal')
}
{
 const s=start(8),{schrift}=anzeige(s)
 quer(s,180,205.1,12,16.5)
 assert.match(schrift(s),/PFÖRTNER  \/  KAMERA/)
 schichtSchritt(s,leer,clear)
 assert.equal(s.sw.patrouille,0)
 assert.match(schrift(laden(s)),/KOPIE FEHLT.*0 9 0 0/)
 s.t=185
 schichtSchritt(s,leer,()=>false)
 assert.equal(s.sw.patrouille,0,'Kein Sichtkontakt')
 s.t+=9
 schichtSchritt(s,leer,clear)
 s.sw.evidence=true
 assert.match(schrift(s),/ABZUG FREI.*0 9 0 3/)
 console.log('Réduit · gespeicherte und veraltete Meldung')
}
{
 const s=start(9),m=karte(s.op),{boxen}=anzeige(s)
 for(const r of [m.nodes.Landepiste,m.nodes.Flugplatzrand]){
  for(const seite of [-1,1]){
   const x=r.x+seite*(r.w/2-.6)
   const balken=boxen.filter(b=>b[0]===x&&b[2]===r.z)
   assert.equal(balken.length,2,'Dunkler Rahmen und helle Landeschwelle')
   assert(balken[0][3]>balken[1][3]&&balken[0][1]<balken[1][1])
   assert.equal(untergrund(m,x,r.z,r.y),r.y)
   assert(untergrund(m,r.x+48*seite,r.z,r.y)<0)
  }
 }
 assert.deepEqual(m.routes.heli.at(-1),m.nodes.Flugplatzrand)
 const ausgabe=[]
 s.sw.seat='heli';s.p.x=2700
 for(let j=0;j<3;j++)schichtSchritt(s,e=>ausgabe.push(e),clear)
 assert.equal(ausgabe.filter(e=>e.type==='hint').length,1)
 console.log('Weisser Tod · Schwellen und Landefunk')
}
{
 const s=start(10),v=s.sw.konvoi.find(q=>q.id==='swiss10/panzer2')
 const {schrift}=anzeige(s),ton=[],emit=e=>ton.push(e)
 Object.assign(s.p,{x:138.5,y:0,z:62})
 schichtSchritt(s,emit,clear)
 assert.match(schrift(laden(s)),/P2 SPERRT/)
 assert(!stand(s,148,0,81)&&stand(s,148,0,103.5))
 for(const z of [102,103.5,105.27])quer(s,138.5,152,0,z)
 const teile=karte(s.op).berg54.teile
 for(const z of [81,103.5]){
  assert(!teile.some(([art,[x,y,Z,w,h,d]])=>art==='box'&&h>4&&y-h/2<1&&
   x>142&&x<148&&Math.abs(Z-z)<d/2+2.5),'Keine sichtbare Stütze im Tor '+z)
 }
 for(const art of ['escaped','defekt']){
  const b=structuredClone(s)
  Object.assign(b.sw.konvoi.find(q=>q.id===v.id),{[art]:true,hit:0})
  b.t=2
  schichtSchritt(b,emit,clear)
  assert(stand(b,148,0,81)&&stand(b,148,0,103.5))
  for(const z of [81,81.4])quer(b,138.5,152,0,z)
  assert.match(schrift(b),/NORD   \/   FREI/)
 }
 assert.equal(ton.filter(e=>e.name==='gateOpen'&&e.pos.x===148&&e.pos.z===81).length,2)
 assert.equal(ton.filter(e=>e.type==='hint').length,1)
 console.log('Schwarzer Himmel · beide Türen und örtliches Rollgeräusch')
}
{
 const s=start(11),m=karte(s.op),{schrift}=anzeige(s)
 const spur=x=>192-(x-371)*79/467
 for(let x=410;x<=810;x++)for(const d of [-5,0,5])assert(stand(s,x,6,spur(x)+d,.32,2.9),[x,d].join('/'))
 assert.equal(m.solids.filter(b=>b.id==='Tunnelnische'||b.name==='Tunnelnische').length,6)
 for(const z of [0,3.2,5.56])quer(s,1224,1249,6,z)
 quer(s,1224,1266,6,0)
 assert(!stand(s,1251.5,6,5.56),'Fassade neben dem Probentor')
 assert(!stand(s,1251.5,6,0,.32,3.2),'Probentor mit Sturz')
 // Lenkeingabe vor der ersten rechten Nische wie bei der Spielprobe.
 const f=structuredClone(s),tank=f.sw.ride.flotte[0],ziel={x:604,z:-2.7}
 f.sw.seat=tank.id
 Object.assign(tank,{state:'fahrt',x:550.4334,z:-24.0894,y:6,yaw:2.17294,speed:7.37})
 const hp=tank.hp
 for(let i=0;i<250&&tank.x<603;i++){
  const lenkung=angle(face(tank,ziel)-tank.yaw)*2.4
  fahrwerk(f,m,tank,{z:.79,x:Math.min(.87,Math.max(-.87,lenkung))},1/40,leer)
 }
 assert(tank.x>=603&&tank.hp===hp,'Äussere Anfahrt ohne Schaden')
 const v=s.sw.ride.flotte[0]
 s.sw.seat=v.id
 Object.assign(v,{state:'fahrt',x:730,z:spur(730)})
 schichtSchritt(s,leer,clear)
 assert.equal(s.clouds.length,0)
 const a={x:730,y:8,z:v.z},b={x:799,y:8,z:spur(799)}
 assert(smokeFree(s,a,b)&&clear(s,a,b,.02,false,v.id))
 const yaw=Math.atan2(467,79),dt=1/60
 Object.assign(v,{x:723,z:spur(723)+5,yaw,turret:yaw,speed:9})
 s.p.yaw=yaw
 werkSchritt(s,dt,leer)
 assert(s.sw.werk.ziel.length>0,'Innenhof muss vor der Dampfzone anvisieren können')
 for(let i=0;i<60&&!s.clouds.length;i++){
  s.t+=dt
  fahrwerk(s,m,v,{z:1},dt,leer)
  schichtSchritt(s,leer,clear)
 }
 assert(v.x>726)
 assert.equal(s.clouds.length,5)
 werkSchritt(s,dt,leer)
 assert.equal(s.sw.werk.ziel.length,0,'Dampf muss die Zielerfassung unterbrechen')
 assert(!smokeFree(s,a,b)&&!smokeFree(s,b,a))
 assert(clear(s,a,b,.02,false,v.id))
 assert.match(schrift(s),/ABGELASSEN/)
 s.t+=6.01
 schichtSchritt(s,leer,clear)
 assert(smokeFree(s,a,b))
 console.log('Thun · 1.203 Fahrproben, Dampf beidseitig, keine Schusssperre')
}
{
 const s=start(12),m=karte(s.op),{schrift}=anzeige(s),r=s.sw.reserve.at(-1)
 quer(s,-251,-222,12,80)
 quer(s,-45,5.25,12,80)
 const a={x:100,y:12,z:84},b={x:137,y:12,z:84}
 assert(!gang(s,a,b))
 anschliessen(s,leer)
 dienstSchritt(s,m,.03,leer)
 assert.equal(r.id,'R3')
 assert.equal(r.status,'bestellt')
 const alle=r.ids.map(i=>s.enemies[i])
 for(const e of s.enemies)if(!alle.includes(e))e.stun=200
 bestaetigen(s,leer)
 schichtSchritt(s,leer,clear)
 assert.match(schrift(s),/GESPERRT/)
 assert.match(schrift(s),/AUSRÜCKWEG BELEGT/)
 assert(!gang(s,a,b))
 // Die vier Plätze werden tatsächlich nacheinander geräumt. Die
 // Besatzung läuft zu Fuss, der abgestellte Wagen bleibt stehen.
 for(let j=0;j<900&&!s.sw.technikersteg;j++){
  s.t+=1/30
  dienstSchritt(s,m,1/30,leer)
  ai(s,1/30,leer)
  schichtSchritt(s,leer,clear)
 }
 assert(alle.every(e=>!e.board&&e.x<95))
 assert.match(schrift(s),/LADEHOF/)
 assert(gang(s,a,b)&&gang(s,b,a))
 quer(s,115,136,12,84)
 Object.assign(s.p,{x:125.75,y:12,z:84})
 assert.equal(ground(s.p,s),'metal')
 assert(wall(s,{...s.p,y:14},{x:0,y:-1,z:0},4).body?.technikersteg)
 assert.match(aufgabe(s)[0],/Terrassenaufgang/)
 assert(!s.sw.done&&!s.sw.abzug)
 const neu=laden(s)
 assert(stand(neu,125.75,12,84))
 assert(!stand(start(12),125.75,12,84))
 console.log('Bern · Sendung, R3, Brücke beidseitig, Speichern und Pflichtziel')
}

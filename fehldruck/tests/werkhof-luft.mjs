// Die Zeitschritte laufen über denselben Eingang wie im Spiel. Nur die
// Wellen werden ohne Nachschub abgeschlossen, um exakte Zeitgrenzen zu prüfen.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {werkhofStart,hofEingabe,hofSchritt,hofAuftrag,starten} from '../werkhof.js'
import {startLuft,endeLuft,blick,hofFlugwarnung,ladezeit} from '../werkhof-luft.js'
import {kanalZ,randX,randZ,hqHoehe} from '../werkhof-plan.js'
import {clear,dist,len,vec,face,angle,add} from '../space.js'
import {getrennt} from '../handwahl.js'
import {waffenAktion} from '../aktionen.js'
import {makeGun,planGun} from '../weapons.js'
import {waehleTeil} from '../ausruestung.js'
import {fahrzeug,fahrdienst} from '../werkhof-fahrzeuge.js'
import {ladezeit as mission} from '../swiss-adlerauge-drohnen.js'
import {bordDaten} from '../swiss-bord.js'

const feuer={pressed:true,fire:true},nah=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' / '+b)
assert.equal(ladezeit,2);assert.equal(mission,10)
function probe(art,fps=60){
 const s=werkhofStart(newGame(),31),h=s.hof,dt=1/fps,ereignisse=[],emit=e=>ereignisse.push(e)
 Object.assign(s.p,{x:5.33,z:4})
 assert(startLuft(s,art,emit))
 const a=h.luft,tick=(i={},d=dt)=>hofEingabe(s,i,d,emit)
 function bis(t,i={}){
  assert(t>=h.zeit-1e-8)
  while(t>h.zeit+dt+1e-8)tick()
  tick(i,Math.max(0,t-h.zeit));nah(h.zeit,t)
 }
 function fertig(){
  assert.equal(h.phase,'welle');h.lauf=h.plan.menge;hofSchritt(s,dt,emit)
  assert.equal(h.phase,'pause');assert.equal(h.luft,a)
 }
 return {s,h,a,dt,tick,bis,fertig,emit,ereignisse}
}
// Ein Geschoss pro Probe. Beim Verlassen des Pults endet der Feuerstoss,
// das bereits abgefeuerte Geschoss fliegt bis zum Einschlag weiter.
for(const [art,id,kraft,radius,versatz] of [
 ['ac','gatling',96,3.6,[0,3,4]],
 ['predator','rocket',900,19,[0,11,16,21]]
]){
 for(const x of versatz){
  const {s,h,tick,emit,ereignisse}=probe(art)
  assert(starten(s));hofSchritt(s,.01,emit)
  const e=s.enemies[0],hp=e.hp
  Object.assign(e,{x,y:0,z:art==='ac'?-21:-10})
  tick(feuer)
  for(let j=0;j<15&&!h.ladungen.length;j++)tick()
  const [q]=h.ladungen
  assert.equal(q.kraft,kraft);assert.equal(q.radius,radius)
  assert(endeLuft(s))
  for(let j=0;j<360&&h.ladungen.length;j++)tick()
  const treffer=ereignisse.filter(e=>e.type==='boom'&&e.id===id)
  assert.equal(treffer.length,1);nah(treffer[0].ball,radius*.47)
  if(x>radius)assert.equal(e.hp,hp)
  else if(x===0||art==='predator')assert.equal(e.hp,0)
  else assert(e.hp>0&&e.hp<hp)
 }
}
assert.deepEqual(bordDaten.minigun,['gatling',.045,840,48,2.6])
for(const fps of [15,30,60,144]){
 const {s,h,a,tick,bis,fertig,ereignisse}=probe('predator',fps)
 assert(!a.waerme);assert.equal(blick(h).id,'droneWest')
 tick({aim:true,reload:true});assert(a.waerme);assert.equal(blick(h).fov,16)
 assert(starten(s));tick({...feuer,aim:true})
 const q=a.flug,ab=q.ab
 tick({aim:true,dx:.02,dy:-.02})
 const kurs=q.v
 s.mode='pause';step(s,{alt:true},.5)
 nah(h.zeit,ab+1/fps);assert.equal(q.v,kurs);s.mode='play'
 while(h.zeit<ab+1-1e-8)tick({aim:true},Math.min(1/fps,ab+1-h.zeit))
 fertig();assert.equal(a.flug,q);assert(a.waerme);assert(a.zoom)
 tick({alt:true,aim:true,...feuer});assert(!a.flug);assert.equal(a.wahl,0);assert.equal(h.ladungen.length,1)
 const richtung=q.v
 tick({alt:true});assert.equal(a.wahl,1);assert.equal(blick(h).id,'droneOst')
 assert(endeLuft(s));assert(startLuft(s,'ac'));assert(h.luft.waerme)
 tick({reload:true});assert(!h.luft.waerme)
 assert(endeLuft(s));assert(startLuft(s,'predator'));assert.equal(h.luft,a);assert(a.waerme)
 bis(ab+1.99,feuer);assert(!a.flug);assert.equal(a.grund,'Lädt');nah(a.schuss,ab+2)
 tick({},.005);tick(feuer,.005);assert(a.flug);assert.equal(q.v,richtung)
 const zweite=a.flug
 assert.equal(h.ladungen.length,2);assert.notEqual(q,zweite);nah(zweite.ab,ab+2)
 assert(starten(s));assert.equal(a.flug,zweite)
 bis(ab+3.8);assert(q.ende!==null);assert.equal(a.flug,zweite)
 assert.equal(h.ladungen.length,1);assert(!h.quittung)
 assert.equal(ereignisse.filter(e=>e.type==='shot').length,2)
 bis(ab+5.6);assert(zweite.ergebnis);assert.equal(a.flug,zweite)
 tick(feuer);assert(a.flug!==zweite&&a.flug.ende===null)
 assert.equal(ereignisse.filter(e=>e.type==='shot').length,3)
 assert(endeLuft(s));assert(startLuft(s,'ac'));assert(!h.luft.waerme)
}
for(const fps of [15,30,60,144]){
 const {s,h,a,tick,bis,fertig,ereignisse}=probe('ac',fps)
 assert(a.waerme);assert.equal(blick(h).fov,53)
 tick({reload:true,zoomCycle:true});bis(1)
 assert(!a.waerme);assert.equal(blick(h).fov,15)
 tick({zoomStep:1});bis(2);assert.equal(blick(h).fov,5)
 assert(starten(s));tick(feuer);fertig()
 assert(a.abzug&&a.stoss);assert.equal(a.waffe,'minigun')
 for(let j=0;j<fps*8&&!a.bord.minigun.hot;j++)tick({fire:true})
 assert(a.bord.minigun.hot);const heiss=a.bord.minigun.heat
 tick({alt:true});assert.equal(a.waffe,'spreng');tick(feuer)
 assert.equal(a.bord.spreng.mag,3)
 assert(a.bord.minigun.heat<heiss)
 tick({alt:true});assert.equal(a.waffe,'schwer');tick(feuer)
 const ab=h.zeit
 for(let j=1;j<30;j++){
  assert(starten(s));fertig();tick()
  assert.equal(a.waffe,'schwer');assert.equal(blick(h).fov,5);assert(!a.waerme)
  assert.equal(a.bord.spreng.mag,3);nah(a.bord.schwer.reload,ab+4-h.zeit)
 }
 assert.equal(h.fertig,30)
 assert(endeLuft(s));bis(ab+3.99);assert(startLuft(s,'ac'))
 tick(feuer,0);assert.equal(a.bord.schwer.mag,0)
 tick({},.01);assert.equal(a.bord.schwer.mag,1);tick(feuer)
 assert.equal(ereignisse.filter(e=>e.acWaffe==='schwer'&&e.air&&e.bord).length,2)
 assert(!a.bord.minigun.hot);assert(a.bord.minigun.heat<.22)
}
// Dach und Fahrzeugdach werden tatsächlich auf Höhe gehalten.
for(const fahrend of [false,true]){
 const {s,h,a,tick,emit}=probe('ac')
 const b=blick(h),p={x:0,y:0,z:fahrend?-19:4}
 if(fahrend){
  const v=fahrzeug('car',44)
  h.wagen.push(v);Object.assign(v,p);fahrdienst(s,v,.001,emit,emit,emit)
 }
 tick({dx:angle(face(b,p)-b.yaw),dy:Math.atan2(-b.y,dist(b,p))-b.pitch},0)
 const marke={x:a.x,y:a.y,z:a.z}
 assert(marke.y>(fahrend?.5:4),JSON.stringify({fahrend,marke}))
 for(let t=0;t<240;t++){
  tick({},1);const k=blick(h)
  nah(len(add(k,vec(k.yaw,k.pitch),len(k,marke)),marke),0)
  assert(k.pitch>=-1.49&&k.pitch<=-.11)
  for(const x of [-randX,randX])for(const z of [-randZ,kanalZ+3])
   assert(len(k,{x,y:0,z})<k.far)
 }
 nah(len(b,blick(h)),0)
}
{
 const {s,h,tick}=probe('predator')
 for(let n=0;n<300;n++){
  for(let j=0;j<2;j++){
   const b=blick(h)
   assert(clear(s,b,{x:0,y:0,z:-10}))
   for(const x of [-randX,randX])for(const z of [-randZ,kanalZ+3])
    assert(len(b,{x,y:0,z})<b.far)
   tick({alt:true},0)
  }
  tick({},1)
 }
}
// Die Spielfläche einschliesslich Kanal liegt vor der reinen Stadtkulisse
// aus world-werkhof. Die vier Projektionen begrenzen auch alle inneren Punkte.
{
 const {s,h,tick}=probe('ac')
 for(let t=0;t<240;t+=.5){
  const b=blick(h)
  assert(clear(s,b,{x:0,y:0,z:-21}));assert(clear(s,b,{x:0,y:hqHoehe,z:4}))
  assert(kanalZ+3+(b.z-kanalZ-3)*32/b.y<152)
  assert(-randZ+(b.z+randZ)*40/b.y> -149)
  assert(randX+(Math.abs(b.x)-randX)*28/b.y<173)
  tick({},.5)
 }
}
// Der Leitstand übernimmt auch mit manuell bedientem Akimbo beide
// Abzüge. H startet eine echte Welle, F gibt die Hände unverändert zurück.
for(const art of ['ac','predator']){
 const {s,h,dt,emit}=probe(art)
 assert(endeLuft(s))
 const basis=makeGun('vp9'),paar=planGun(basis,null,waehleTeil(basis,'akimbo',true))
 assert(paar.ok)
 const g=s.w.slots[s.w.slot]=paar.gun
 g.handwahl=true;assert(getrennt(s));const munition=[g.mag,g.left]
 assert(startLuft(s,art));assert(!getrennt(s));assert.equal(waffenAktion(s).key,'alt')
 for(let i=0;i<125;i++)step(s,{guide:i===0,aim:true,fire:true,pressed:i===0},dt,emit)
 assert.equal(h.phase,'welle');assert(h.lauf>=1&&s.enemies.length);assert(h.luft)
 assert(s.stats.shots>0);assert.deepEqual([g.mag,g.left],munition)
 step(s,{use:true},dt,emit);assert(!h.luft);assert(getrennt(s))
}
for(const art of ['treffer','zerstoert','abpraller']){
 const {s,h,tick,emit,ereignisse}=probe('ac')
 if(art==='treffer'){
  starten(s);hofSchritt(s,.01,emit)
  Object.assign(s.enemies[0],{x:0,y:0,z:-21})
 }else{
  const v=fahrzeug('tank',44)
  h.wagen.push(v);Object.assign(v,{x:0,z:-21});fahrdienst(s,v,.001,emit,emit,emit)
  if(art==='zerstoert'){tick({alt:true});tick({alt:true})}
 }
 tick(feuer)
 for(let j=0;j<65;j++)tick()
 assert.equal(h.quittung?.art,art)
 assert.equal(ereignisse.filter(e=>e.name==='bord_'+art).length,1)
 if(art==='zerstoert')assert.equal(h.quittung.text,'Zerstört')
}
// Der Kanal besitzt nur einen Einstieg. Selbst bei direktem Blick auf
// diesen Punkt darf die wartende Fähre den Rest der Welle nicht aufhalten.
for(const art of ['ac','predator'])for(const id of ['ferry','boat']){
 const {s,h,a,tick,emit}=probe(art)
 if(art==='ac')tick({},180)
 const b=blick(h),p=fahrzeug(id,1)
 if(art==='ac')Object.assign(a,{x:randX,y:0,z:kanalZ})
 else Object.assign(a,{yaw:face(b,p),pitch:Math.atan2(-b.y,dist(b,p))})
 tick({},0);starten(s)
 h.nach.push({id,front:'Kanal',weg:0,sabotage:false,platz:0,ab:h.zeit})
 hofSchritt(s,.01,emit)
 assert.equal(h.wagen[0]?.typ,id);assert.equal(h.nach.length,0)
}
// Aufschaltung unterbrechen, anschliessend echte Anflüge mit und ohne G.
for(const abwehr of [true,false]){
 const {s,h,a,tick,emit,ereignisse}=probe('ac')
 starten(s);hofSchritt(s,.01,emit)
 const e=s.enemies[0]
 Object.assign(e,{typ:'flak',posten:'Hof/flak',x:0,y:0,z:-21})
 function pruefen(){hofAuftrag(s,e,.01,emit);return hofFlugwarnung(s)}
 assert.equal(pruefen().lock,1)
 e.stun=s.t+1;assert.equal(pruefen().lock,0);delete e.stun
 assert.equal(pruefen().lock,1)
 tick({},3.4);assert.equal(pruefen().anflug,1);assert.equal(pruefen().lock,0)
 assert(ereignisse.some(e=>e.name==='raketenstart'))
 tick({grenade:abwehr},1)
 const w=hofFlugwarnung(s)
 assert.equal(w.anflug,abwehr?0:1)
 assert.equal(w.vorrat,abwehr?7:8)
 if(abwehr){
  assert.equal(a.flugschutz.taeuschung.ab.length,1);assert(!w.bereit)
  tick({flare:true});assert.equal(hofFlugwarnung(s).vorrat,7)
  tick({},5.5);assert(hofFlugwarnung(s).bereit);assert(!h.stoerung)
 }else{
  nah(w.rest,2.1);tick({},2.1);nah(h.stoerung,h.zeit+1.7)
 }
 assert(ereignisse.some(e=>e.name===(abwehr?'flares':'flugtreffer')))
}
console.log('OK · Luftsysteme bei 15/30/60/144 Hz, 30 Wellen, 2,00 s, Parallelflug, Orbit, Bordwaffen und Flugabwehr')

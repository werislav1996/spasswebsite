// Ereignisse und Grenzfälle mit lokalen Startzuständen. Die vollständigen
// Eingabefahrten samt Gefechten stehen in zweite-schicht.mjs und route.mjs.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {schichtAktion,schichtEvents,schichtPending,schichtZiel} from '../schicht-weg.js'
import {bahnsteig,boee,kuehlung,trennung} from '../schicht-lage.js'
import {pendelZ,fluchtwegeHB} from '../schicht-orte.js'
import {druckEreignisse} from '../druck-ereignisse.js'
import {ai,hurt,injure,notice,shot} from '../combat.js'
import {floorAt} from '../layout.js'
import {darkAt} from '../revier.js'
import {restore} from '../save.js'
import {eyes,smokeFree,clear,stand,path} from '../space.js'

const dt=1/120,events=[]
const emit=e=>events.push(e)
function ctx(id,x,y,z){
 const s=newGame(false,id)
 events.length=0
 Object.assign(s.p,{x,y,z})
 return s
}
function tick(s,fn,n=1){
 for(let i=0;i<n;i++){s.t+=dt;fn(s,emit)}
}
const reload=s=>restore(JSON.stringify(s),s.op)
{
 const s=ctx('server',31,0,53)
 tick(s,kuehlung,106)
 assert(s.flags.notnetz&&darkAt(s,s.p)&&!darkAt(s,{x:8,y:0,z:45}))
 assert(!smokeFree(s,{x:30,y:1.6,z:53},{x:32,y:1.6,z:58}))
 assert(smokeFree(s,{x:30,y:1.6,z:9},{x:32,y:1.6,z:12}))
 assert.equal(events.filter(e=>e.key==='kuehlB').length,1)
 // Die frühe Ankunft am Laufwerk ersetzt weder Strom noch Kühlung.
 Object.assign(s.p,{x:56,z:43.5})
 schichtAktion(s,'bankrot',emit);assert(!s.flags.bankrot)
 schichtAktion(s,'strom',emit);assert.deepEqual(schichtPending(s),['kaltA','kaltB'])
 schichtAktion(s,'kaltB',emit);schichtAktion(s,'bankrot',emit)
 assert.equal(s.mode,'play');assert.equal(s.stage,1)
 assert.match(schichtZiel(s)[0],/Laderampe/)
 const cp=reload(s)
 assert(cp?.flags.bankrot&&cp.actionAt.bankrot===s.actionAt.bankrot)
 assert(!reload({...s,klappe:1.1}))
 Object.assign(cp.p,{x:57.5,z:31})
 tick(cp,kuehlung,602)
 assert.equal(cp.klappe??0,0,'Lichtschranke an der Schnellspur')
 cp.p.z=28;tick(cp,kuehlung,208)
 assert.equal(cp.klappe,1);assert(!stand(cp,57.5,0,31))
 assert(stand(cp,52,0,31)&&stand(cp,62,0,31))
 assert(cp.flags.rueckleitung)
 Object.assign(cp.p,{x:57.5,y:5,z:5})
 schichtEvents(cp,emit)
 assert.equal(cp.mode,'finale')
}
{
 const s=ctx('bahnhof',34,0,42),a={x:21.2,y:1.6,z:40},b={x:27.2,y:1.6,z:40}
 for(const [x,z,X,Z] of fluchtwegeHB)for(let j=0;j<=100;j++)
  assert(stand(s,x+(X-x)*j/100,0,z+(Z-z)*j/100,.32),'Freier Fluchtweg zur Deckung')
 assert(clear(s,a,b));s.gleisZeit=s.t=10
 assert.equal(pendelZ(s.t),54)
 assert(!clear(s,a,b));assert(!stand(s,23.4,0,40))
 assert(stand(s,23.4,5,26))
 s.t=s.gleisZeit=6;s.p.x=23.4;s.p.z=pendelZ(6)+.45
 tick(s,bahnsteig,30)
 assert(s.gleisHalt);assert.equal(s.gleisZeit,6)
 s.p.x=17;s.stats.shots=1;tick(s,bahnsteig,3)
 assert(!s.gleisHalt&&s.gleisZeit>6&&s.schutzAt>0)
 const sicher=reload(s)
 assert.equal(sicher.schutzAt,s.schutzAt);assert.equal(sicher.gleisZeit,s.gleisZeit)
}
{
 const s=ctx('hotel',18,5,38.76)
 Object.assign(s.flags,{buch:true,hotelLift:true,cabinRide:true});s.actionAt={buch:1,hotelLift:2}
 s.stage=s.checkpoint=2;s.t=20
 assert(!stand(s,18,5,39.7))
 shot(s,{id:'pistol',pellets:1,origin:eyes(s.p),yaw:Math.PI,pitch:0,damage:38,seed:39,spread:0,range:10},emit)
 assert(s.damage.balkon1&&stand(s,18,5,39.7))
 assert(!stand(s,19,5,39.7),'Der tragende Pfosten bleibt')
 tick(s,schichtEvents,12)
 assert.equal(events.filter(e=>e.key==='hotelGlas').length,1)
 const wieder=reload(s)
 assert(wieder&&stand(wieder,18,5,39.7))
 assert(path(wieder,s.p,{x:6,y:5,z:41},6000).length)
}
for(const unterbrochen of [false,true]){
 let s=ctx('hotel',24,5,25.6),e=s.enemies.find(q=>q.posten==='hotel/Balkonfront')
 Object.assign(s.flags,{buch:true,hotelLift:true,cabinRide:true});s.actionAt={buch:1,hotelLift:2}
 s.stage=s.checkpoint=2;s.t=20
 tick(s,schichtEvents,16)
 assert(!s.flags.ueberBalkon&&!s.damage.balkon2)
 s.stats.alarms=1
 const bewegen=()=>{schichtEvents(s,emit);ai(s,dt,emit)}
 for(let j=0;j<600&&s.balkonAt==null;j++)tick(s,bewegen)
 assert(s.balkonAt!=null&&e.z>40&&!s.damage.balkon2)
 const warnung=events.find(q=>q.type==='sound'&&q.name==='metal'&&q.pos?.x===19.78)
 assert(warnung,'Warnschlag an der zweiten Scheibe')
 const erneut=reload(s)
 assert.equal(erneut?.balkonAt,s.balkonAt)
 const alt=e
 s=erneut;e=s.enemies[alt.id]
 assert.deepEqual([e.x,e.y,e.z,e.posten],[alt.x,alt.y,alt.z,alt.posten])
 if(unterbrochen)e.stun=s.t+5
 tick(s,bewegen,330)
 assert.equal(!!s.damage.balkon2,!unterbrochen)
 assert.equal(events.filter(q=>q.type==='sound'&&q.name==='paneBreak').length,unterbrochen?0:1)
 if(!unterbrochen){
  assert(e.z<40,'Posten kommt durch das geöffnete Fenster herein')
  assert(stand(s,19.78,5,39.7)&&!stand(s,19,5,39.7))
 }
}
for(const zustand of ['ko','dead','escaped','resigned']){
 const s=ctx('hotel',24,5,25.6),e=s.enemies.find(q=>q.posten==='hotel/Balkonfront')
 Object.assign(s.flags,{buch:true,hotelLift:true,cabinRide:true});s.actionAt={buch:1,hotelLift:2}
 s.stage=s.checkpoint=2;s.t=20;s.stats.alarms=1
 if(zustand==='ko'||zustand==='dead')injure(s,e,500,eyes(e),'rifle',emit,{ko:zustand==='ko'})
 else e[zustand]=true
 tick(s,schichtEvents,720)
 assert(!s.flags.ueberBalkon&&!s.damage.balkon2&&!s.balkonAt,zustand)
}
{
 const s=ctx('zug',2.3,0,199)
 tick(s,trennung,1400)
 assert(s.flags.zugTrennt&&!s.flags.wagenAb)
 assert(stand(s,1,0,192)&&stand(s,3.6,0,192))
 const e=s.enemies[0]
 s.p.z=189;tick(s,trennung,2);assert(!s.flags.wagenAb)
 schichtAktion(s,'post',emit);e.z=194
 tick(s,trennung,100);assert(!s.flags.wagenAb)
 e.z=187;tick(s,trennung,461)
 assert(s.flags.wagenAb&&s.wagenWeg>9)
 assert(!stand(s,1,0,191.9)&&!stand(s,3.6,0,191.9))
 assert.equal(floorAt(2,196,0,s),-50)
 const alt=reload(s)
 assert.equal(alt.wagenWeg,s.wagenWeg)
 assert(!reload({...alt,wagenWeg:0}))
 assert.equal(events.filter(e=>e.key==='zugTrennt').length,1)
 assert.equal(events.filter(e=>e.key==='zugAb').length,1)
}
for(const ko of [false,true]){
 const s=ctx('zug',2.3,0,189),e=s.enemies.find(q=>q.kind==='guard')
 schichtAktion(s,'post',emit)
 Object.assign(e,{x:2.3,y:0,z:196});s.t=7
 injure(s,e,770,{x:2.3,y:1.25,z:196},'rifle',emit,{ko})
 const anfang=e.drop.z
 tick(s,trennung,1550)
 assert.equal(!!s.flags.wagenAb,!ko,'Bewusstlose leben und bleiben auf dem Postwagen')
 const d=ko?0:46
 assert(Math.abs(e.drop.z-anfang-d)<1e-6&&Math.abs(e.z-196-d)<1e-6)
 assert.equal(floorAt(e.x,e.z,e.y,s),0,'Der Wagen trägt Körper und Waffe')
 assert(reload(s),'Sicherung des abgetrennten Wagens')
 if(!ko){
  e.drop.z+=12
  assert(!reload(s),'Unmöglicher Bodenfund hinter dem Postwagen')
 }
}
{
 const s=ctx('sturm',37,5,12)
 s.p.crouch=true;tick(s,boee,104)
 assert(s.stegVersatz>.4)
 assert.equal(floorAt(37,10.08,5,s),0)
 assert.equal(floorAt(37,14.24,5,s),5)
 assert(stand(s,s.p.x,s.p.y,s.p.z))
 assert(!stand(s,37,5,10+s.stegVersatz))
 assert.equal(reload(s).stegVersatz,s.stegVersatz)
 assert(!reload({...s,stegVersatz:2}))
 assert.deepEqual(schichtPending(s),['stromkai'])
 schichtAktion(s,'stromkai',emit);schichtAktion(s,'ketteA',emit)
 assert.deepEqual(schichtPending(s),['praege','seefunk'])
}
// Lautlose Überwältigung ersetzt eine Tötung auch bei den späten Aufträgen.
for(const [id,keys,gruppe,ziel] of [
 ['zug',['post','luke','bremse'],4,'brief'],
 ['sturm',['stromkai','ketteA','praege'],3,'original']
]){
 const s=newGame(false,id)
 for(const k of keys)schichtAktion(s,k,emit)
 schichtAktion(s,ziel,emit)
 assert.equal(s.mode,'play')
 assert(!schichtPending(s).includes(ziel))
 const e=s.enemies.find(e=>e.group===gruppe)
 injure(s,e,500,eyes(e),'baton',emit,{ko:true})
 assert(e.ko&&schichtPending(s).includes(ziel))
 schichtAktion(s,ziel,emit)
 assert.equal(s.mode,'finale')
}
function druckFreigabe(s){
 Object.assign(s.flags,{loge:true,buchwand:true,satzkasten:true})
 s.actionAt={loge:0,buchwand:0,satzkasten:0}
 schichtAktion(s,'ausgabe',emit)
 assert(!s.flags.druckLaeuft,'Druckwachen sperren die Maschine')
 for(const e of s.enemies)if(e.slot>=12)injure(s,e,500,eyes(e),'baton',emit,{ko:true})
}
for(const ausfall of [1,2]){
 const s=ctx('villa',39,0,36.9)
 druckFreigabe(s)
 s.t=10;s.stage=s.checkpoint=4;s.stats.alarms=1
 const posten=s.enemies.filter(e=>e.posten.startsWith('villa/Bibliotheksflügel'))
 injure(s,posten[0],170,eyes(posten[0]),'baton',emit,{ko:true})
 if(ausfall===2)posten[1].resigned=true
 const ids=s.enemies.map(q=>q.posten)
 schichtAktion(s,'ausgabe',emit)
 tick(s,schichtEvents,300)
 const ankunft=events.filter(e=>e.type==='watch'&&e.action==='reserve')
 assert.deepEqual(ankunft.map(q=>q.attacker),ausfall===2?[]:[posten[1].id])
 assert.deepEqual(s.enemies.map(q=>q.posten),ids,'Ausfälle bleiben unbesetzt')
 assert.equal(!!s.flags.villaSicher,ausfall===2)
}
for(const alarm of [false,true]){
 const s=ctx('villa',39,0,36.9)
 druckFreigabe(s)
 s.stage=s.checkpoint=4;s.t=10;s.stats.alarms=Number(alarm)
 const start=s.enemies.map(({x,y,z})=>[x,y,z])
 schichtAktion(s,'ausgabe',emit)
 assert.equal(s.mode,'play');assert(!schichtPending(s).length)
 if(!alarm){s.stats.detections=1;s.alert=1}
 tick(s,schichtEvents,272)
 assert.equal(!!s.flags.villaReserve,alarm)
 assert.equal(!!s.flags.villaLeise,!alarm)
 assert.deepEqual(s.enemies.map(({x,y,z})=>[x,y,z]),start)
 if(alarm)assert.deepEqual(s.enemies.filter(e=>e.dispatch).map(e=>e.posten),['villa/Bibliotheksflügel West','villa/Bibliotheksflügel Ost'])
 if(alarm){
  assert.deepEqual(schichtPending(s),[],'Bei Alarm läuft die Presse drei Sekunden länger')
  tick(s,schichtEvents,360)
 }
 tick(s,schichtEvents,11)
 assert.deepEqual(schichtPending(s),['probe'])
 assert(reload(s)?.flags.druckLaeuft)
 assert(!reload({...s,druckStart:s.t+1}))
 if(alarm)tick(s,schichtEvents,727)
 else schichtAktion(s,'probe',emit)
 assert.equal(s.mode,'finale')
}
{
 const s=ctx('villa',39,0,36.9)
 druckFreigabe(s)
 s.stats.alarms=1
 const wachen=['West','Ost'].map(seite=>s.enemies.find(e=>e.posten==='villa/Bibliotheksflügel '+seite))
 // Voralarm und der Lauf aus den echten Garnisonen brauchen Zeit.
 const abstand=e=>Math.hypot(e.x-44,e.z-35)
 const anfang=wachen.map(abstand)
 for(let n=0;n<5*120;n++){s.t+=dt;ai(s,dt,emit)}
 assert(s.flags.villaReady)
 schichtAktion(s,'ausgabe',emit)
 const alarm=s.t
 for(let n=0;n<6*120;n++){
  const vorige=wachen.map(({x,z})=>[x,z])
  s.t+=dt;schichtEvents(s,emit);ai(s,dt,emit)
  for(const [i,e] of wachen.entries()){
   assert(Math.hypot(e.x-vorige[i][0],e.z-vorige[i][1])<.05,'Reserve geht zu Fuss')
   assert(stand(s,e.x,e.y,e.z,.3),'Durchgang bleibt offen')
  }
 }
 // Ein Schütze, der nach einer Salve wieder in Deckung geht, steht beim
 // letzten Schritt bereits hinter dem Türrahmen. Tatsächliche Schüsse zählen.
 const ausPortal=e=>events.some(q=>q.type==='hostile'&&q.attacker===e.id&&q.time>alarm&&
   Math.abs(q.pos.z-24)<1.5&&Math.abs(q.pos.x-(e.slot===8?34:51))<2.3)
 assert(wachen.every((e,i)=>abstand(e)<anfang[i]-4||ausPortal(e)),
  'Beide Wachen rücken zur Presse vor oder nehmen den Raum aus der Tür unter Beschuss')
 assert(wachen.some(e=>e.z>26),'Mindestens ein Posten betritt die Privatdruckerei')
}
for(const imFeld of [false,true]){
 const s=ctx(null,imFeld?39:41,0,55),boss=s.enemies.at(-1)
 Object.assign(s.flags,{swap:true,broken:true})
 s.stage=s.checkpoint=5;s.t=93;s.energy=25
 Object.assign(boss,{x:38,y:0,z:55,missedAt:s.t,hp:93,shield:null})
 const press=()=>druckEreignisse(s,emit,notice,hurt,injure)
 tick(s,press,90);assert.equal(s.p.armor,30);assert.equal(boss.hp,93)
 tick(s,press,180)
 assert.equal(s.p.armor,imFeld?16:30);assert.equal(boss.hp,63)
 assert.equal(s.energy,25);assert.equal(s.stats.kills,0)
 assert.equal(events.filter(e=>e.key==='falzWarnung').length,1)
 assert.equal(events.filter(e=>e.word==='VERKLEMMT').length,1)
}
console.log('Kühlmittel, Schott, Flucht, Pendelzug, Glas, Kupplung, Sturmsteg, Druckkommando und Presseneinzug bestanden.')

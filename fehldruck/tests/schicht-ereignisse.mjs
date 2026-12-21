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
 // Die frühe Ankunft am Laufwerk ist gültig, selbst ohne erreichte Zwischenstände.
 Object.assign(s.p,{x:56,z:43.5})
 schichtAktion(s,'bankrot',emit)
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
 const s=ctx('hotel',25.25,5,38.31)
 Object.assign(s.flags,{hotelLift:true,cabinRide:true})
 s.stage=s.checkpoint=2;s.t=20
 assert(!stand(s,25.25,5,40))
 shot(s,{id:'pistol',pellets:1,origin:eyes(s.p),yaw:Math.PI,pitch:0,damage:38,seed:39,spread:0,range:10},emit)
 assert(s.damage.balkon1&&stand(s,25.25,5,40))
 assert(!stand(s,26.5,5,40),'Der tragende Pfosten bleibt')
 tick(s,schichtEvents,12)
 assert.equal(events.filter(e=>e.key==='hotelGlas').length,1)
 const wieder=reload(s)
 assert(wieder&&stand(wieder,25.25,5,40))
 assert(path(wieder,s.p,{x:5,y:5,z:50},6000).length)
}
for(const unterbrochen of [false,true]){
 const s=ctx('hotel',24,5,2.6),e=s.enemies[9]
 Object.assign(s.flags,{hotelLift:true,cabinRide:true})
 s.stage=s.checkpoint=2;s.t=20
 tick(s,schichtEvents,16)
 assert(!s.flags.ueberBalkon&&!s.damage.balkon2)
 s.stats.alarms=1
 const bewegen=()=>{schichtEvents(s,emit);ai(s,dt,emit)}
 for(let j=0;j<600&&s.balkonAt==null;j++)tick(s,bewegen)
 assert(s.balkonAt!=null&&e.z>40&&!s.damage.balkon2)
 assert.equal(reload(s)?.balkonAt,s.balkonAt)
 if(unterbrochen)e.stun=s.t+5
 tick(s,bewegen,330)
 assert.equal(!!s.damage.balkon2,!unterbrochen)
 if(!unterbrochen){
  assert(e.z<40,'Posten kommt durch das geöffnete Fenster herein')
  assert(stand(s,27.75,5,40)&&!stand(s,26.5,5,40))
 }
}
{
 const s=ctx('zug',6,0,87)
 tick(s,trennung,1400)
 assert(s.flags.zugTrennt&&!s.flags.wagenAb)
 assert(stand(s,2,0,82)&&stand(s,10,0,82))
 const e=s.enemies[0]
 s.p.z=79;e.z=84
 tick(s,trennung,100);assert(!s.flags.wagenAb)
 e.z=77;tick(s,trennung,461)
 assert(s.flags.wagenAb&&s.wagenWeg>9)
 assert(!stand(s,2,0,81.9)&&!stand(s,10,0,81.9))
 assert.equal(floorAt(4,86,0,s),-50)
 const alt=reload(s)
 assert.equal(alt.wagenWeg,s.wagenWeg)
 assert(!reload({...alt,wagenWeg:0}))
 assert.equal(events.filter(e=>e.key==='zugTrennt').length,1)
 assert.equal(events.filter(e=>e.key==='zugAb').length,1)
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
 assert.deepEqual(schichtPending(s),['praege','seefunk'])
}
for(const alarm of [false,true]){
 const s=ctx('villa',39,0,36.9)
 s.stage=s.checkpoint=4;s.t=10;s.stats.alarms=Number(alarm)
 const start=s.enemies.map(({x,y,z})=>[x,y,z])
 schichtAktion(s,'ausgabe',emit)
 assert.equal(s.mode,'play');assert(!schichtPending(s).length)
 if(!alarm){s.stats.detections=1;s.alert=1}
 tick(s,schichtEvents,272)
 assert.equal(!!s.flags.villaReserve,alarm)
 assert.equal(!!s.flags.villaLeise,!alarm)
 assert.deepEqual(s.enemies.map(({x,y,z})=>[x,y,z]),start)
 if(alarm)assert.deepEqual(s.enemies.filter(e=>e.dispatch).map(e=>e.id),[8,11])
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
 s.stats.alarms=1
 const wachen=[s.enemies[8],s.enemies[11]]
 // Voralarm und der Lauf aus den echten Garnisonen brauchen Zeit.
 const abstand=e=>Math.hypot(e.x-44,e.z-35)
 const anfang=wachen.map(abstand)
 for(let n=0;n<5*120;n++){s.t+=dt;ai(s,dt,emit)}
 assert(s.flags.villaReady)
 schichtAktion(s,'ausgabe',emit)
 for(let n=0;n<6*120;n++){s.t+=dt;schichtEvents(s,emit);ai(s,dt,emit)}
 assert(wachen.every((e,i)=>abstand(e)<anfang[i]-4||e.visible&&e.state==='combat'),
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

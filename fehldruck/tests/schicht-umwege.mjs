// Die Bedienproben benutzen echte F-Eingaben. Die vorbereiteten Zwischenstände
// sparen nur die Anreise und ersetzen keine vollständige Kampagnenfahrt.
import assert from 'node:assert/strict'
import {newGame,focus,step} from '../mission.js'
import {restore} from '../save.js'
import {editions} from '../extras.js'
import {dist,face,eyes,point,stand,smokeFree,move} from '../space.js'
import {schichtAktion,schichtEvents,schichtPending,schichtZiel} from '../schicht-weg.js'
import {druckVerzug,vorhangBreite} from '../schicht-orte.js'

const reload=s=>restore(JSON.stringify(s),s.op)
function start(op,x,y,z,stage,...erledigt){
 const s=newGame(false,op)
 s.stage=s.checkpoint=stage;s.t=10;s.actionAt={}
 Object.assign(s.p,{x,y,z})
 for(const [i,k] of erledigt.entries()){
  s.flags[k]=true;s.actionAt[k]=i
  if(k==='hotelLift')s.flags.cabinRide=true
 }
 assert(stand(s,x,y,z),op+' · Start begehbar')
 assert(reload(s),op+' · Bestehender Spielstand gültig')
 return s
}
function benutze(s,key){
 const p=s.p,b=point(editions[s.op].spots[key])
 const ziel=schichtZiel(s)
 p.yaw=face(p,b);p.pitch=Math.atan2(b.y-eyes(p).y,dist(p,b))
 assert.equal(focus(s)?.key,key)
 step(s,{use:true},1/120)
 assert(s.flags[key],key+' · F gedrückt')
 assert(!schichtPending(s).includes(key),'Nur einmal verwendbar')
 assert.deepEqual(schichtZiel(s),ziel,'Pflichtziel bleibt erhalten')
 const copy=reload(s)
 assert(copy?.flags[key],key+' · Beim Laden erhalten')
 assert(!schichtPending(copy).includes(key))
 delete copy.actionAt[key]
 assert(!reload(copy),key+' · Ohne Zeitstempel ungültig')
}
for(const trennen of [true,false]){
 const s=start('sturm',34.6,0,48.65,1,'stromkai'),events=[],emit=e=>events.push(e)
 s.stats.alarms=1
 schichtEvents(s,emit)
 assert(!s.flags.deckAlarm,'Streife erst am Steg anfordern')
 if(trennen)benutze(s,'kaiRelais')
 step(s,{},1/120)
 schichtAktion(s,'ketteA',emit)
 assert(!schichtPending(s).includes('kaiRelais'),'Nach dem Schwenken ist es zu spät')
 const reserve=()=>events.filter(e=>e.type==='watch'&&e.action==='reserve').length
 assert.equal(reserve()>0,!trennen,'Kranstreife')
 events.length=0
 Object.assign(s.p,{x:37,y:5,z:12})
 schichtEvents(s,emit)
 assert.equal(reserve()>0,!trennen,'Stegstreife')
 assert.equal(s.stats.alarms,1,'Kein Alarm aus der Statistik gelöscht')
 if(trennen){
  assert(reload(s),'Relais bleibt auch hinter dem Steg gültig')
  s.actionAt.kaiRelais=s.actionAt.ketteA+.1;s.t++;s.uiTime=s.t
  assert(!reload(s),'Trennen nach der Kranfahrt unzulässig')
 }
}
for(const [schutz,regeln,erwartet] of [[3,[],21],[26,[],30],[7,['ueberleben'],13]]){
 const s=start('sturm',49.8,10,61.62,4,'stromkai','ketteA','seefunk')
 s.rules=regeln
 assert(!schichtPending(s).includes('bordweste'),'Volle Weste bleibt unangetastet')
 s.p.armor=schutz
 benutze(s,'bordweste')
 assert.equal(s.p.armor,erwartet)
}
{
 const s=start('hotel',45.94,10,13,4,'buch','hotelLift','linse')
 assert(!schichtPending(s).includes('espresso'))
 s.energy=75;s.rules=['tempo']
 assert(!schichtPending(s).includes('espresso'))
 s.rules=[]
 benutze(s,'espresso')
 assert.equal(s.energy,175)
 const frei=z=>smokeFree(s,{x:40,y:11.56,z},{x:46,y:11.56,z})
 s.p.x=40.6
 assert(!frei(13))
 for(const richtung of [1,-1]){
  for(let i=0;i<116;i++){
   move(s,s.p,.05*richtung,0,.32)
   const spalt=3.5*(1-vorhangBreite(s))
   assert.equal(frei(13.5),spalt>.5)
   assert(!frei(11.3),'Seitenbahnen bleiben blickdicht')
   if(i===57)assert(spalt>1.1&&frei(13),'Mitte öffnet beim Durchgang')
  }
  assert(!frei(13),'Vorhang schliesst auf beiden Seiten')
 }
}
{
 const s=start('villa',25.14,0,14.27,2,'loge')
 benutze(s,'korrektur')
 s.flags.buchwand=true;s.actionAt.buchwand=s.t
 schichtAktion(s,'satzkasten',()=>{})
 assert(reload(s),'Freigabe bleibt beim Satzkasten erhalten')
 for(const [difficulty,zeit] of [['easy',1.5],['normal',3],['hard',4.5]]){
  s.difficulty=difficulty;s.flags.druckAlarm=true
  assert.equal(druckVerzug(s),0)
  assert.equal(druckVerzug({difficulty,flags:{druckAlarm:true}}),zeit)
 }
}
console.log('Deckruf an Kran und Steg, Bordweste, Espresso, Vorhang und Druckfreigabe samt Laden bestanden.')

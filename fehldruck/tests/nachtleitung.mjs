// Lokale Szenarien auf den begehbaren Seiten der neuen Schaltkästen.
import assert from 'node:assert/strict'
import {newGame,step,focus,locomotion} from '../mission.js'
import {face,eyes,stand,dist,clear,wall,vec} from '../space.js'
import {kontakt,leitungen,relaisTreffer} from '../nachtleitung.js'
import {restore} from '../save.js'
import {station,alarmStreife,kontrollgang,split,detach} from '../dienst-wege.js'
import {postenDienst} from '../dienstplan.js'
import {ai,notice} from '../combat.js'
import {impact} from '../environment.js'
const dt=1/120,still=()=>{}
const neu=id=>Object.assign(newGame(false,id),{difficulty:'normal'})
function stellen(s,x,z,an){
 const p=s.p
 Object.assign(p,{x,y:0,z,ground:true,vy:0})
 assert(stand(s,x,0,z,.32),s.op+' Stand '+[x,z])
 p.yaw=face(p,an);p.pitch=Math.atan2(an.y-eyes(p).y,dist(p,an))
}
for(const [id,q] of Object.entries(leitungen)){
 const start=kontakt(q,1.6),pos=kontakt(q)
 const s=neu(id)
 for(const u of [-.72,0,.72])for(const geduckt of [false,true]){
  s.p.crouch=geduckt;s.p.eye=geduckt?1.01:1.65
  stellen(s,start.x+u*Math.cos(q.a),start.z-u*Math.sin(q.a),pos)
  assert.equal(focus(s)?.key,'trennhebel',id+' Sichtwinkel '+u+' '+geduckt)
 }
 s.p.crouch=false;s.p.eye=1.65
 stellen(s,start.x,start.z,pos)
 assert.equal(focus(s)?.key,'trennhebel',id+' '+JSON.stringify(focus(s)))
 step(s,{use:true},dt)
 assert(s.flags.funkGetrennt&&s.flags.circuit1&&!s.flags.funkBruch,id)
 assert.notEqual(focus(s)?.key,'trennhebel')
 const alt=restore(JSON.stringify(s),id)
 assert(alt&&alt.flags.funkGetrennt&&alt.flags.circuit1,id+' Laden')
 const rufe=[]
 alarmStreife(alt,e=>rufe.push(e),[[start.x,0,start.z]],()=>true)
 assert.equal(rufe.length,0)
 const test=neu(id)
 stellen(test,start.x,start.z,pos)
 const p=test.p,hit=wall(test,eyes(p),vec(p.yaw,p.pitch),4)
 assert(hit.body&&hit.d<1.95,id+' Montage')
 // Der Rücken der Wand und das Schild über der Sicherung lösen nicht aus.
 relaisTreffer(test,hit.at,{x:-Math.sin(q.a),z:-Math.cos(q.a)},still)
 assert(!test.flags.funkGetrennt)
 impact(test,{...hit,at:{...hit.at,y:1.9}},{id:'pistol'},still,false)
 assert(!test.flags.funkGetrennt)
 for(let j=0;j<180;j++)step(test,{aim:true},dt)
 for(let j=0;j<90&&!test.flags.funkBruch;j++)step(test,{aim:true,fire:true,pressed:j%21===0},dt)
 assert(test.flags.funkBruch&&test.flags.funkGetrennt,id+' Schuss '+JSON.stringify([hit.body.kind,hit.at,test.stats.shots]))
 assert(restore(JSON.stringify(test),id)?.flags.funkBruch,id+' Bruch laden')
 console.log(id,'Handgriff, Schuss und Wiederaufnahme')
}
for(const [id,a,b] of [['vault',[114.5,26],[114.5,21]],['tunnel',[44,64],[51,64]]]){
 const s=neu(id),p=s.p,q=leitungen[id],start=kontakt(q,1.6)
 const punkt=([x,z])=>({x,y:0,z})
 assert(!clear(s,eyes(punkt(a)),eyes(punkt(b))),id+' Tür ist zuerst zu')
 stellen(s,start.x,start.z,kontakt(q))
 step(s,{use:true},dt)
 assert(clear(s,eyes(punkt(a)),eyes(punkt(b))),id+' Durchblick')
 for(const [von,nach] of [[a,b],[b,a]]){
  stellen(s,...von,punkt(nach))
  const plan=station(s,p)
  assert(plan&&stand(s,plan.entry.x,0,plan.entry.z,.34)&&stand(s,plan.exit.x,0,plan.exit.z,.34))
  for(const t of [plan.cover,plan.back])assert(stand(s,t.x,0,t.z,.34),id+' Deckung '+JSON.stringify(t))
  assert.deepEqual(kontrollgang(s,p),plan.exit,id+' Streife')
  assert(!kontrollgang(s,{...p,yaw:p.yaw+Math.PI}))
  for(let j=0;j<320&&dist(p,punkt(nach))>.06;j++)locomotion(s,{z:1},dt,still)
  assert(dist(p,punkt(nach))<.06,id+' Hin- und Rückweg '+[p.x,p.z])
 }
 // Die Wache am Durchbruch wird gedeckt. Das Ziel des zweiten Postens
 // bleibt auf seiner Seite der Tür.
 const [e,partner]=s.enemies
 Object.assign(e,punkt(a),{visible:true,state:'combat'})
 Object.assign(partner,punkt(a),{visible:true,state:'combat'})
 if(id==='vault'){e.z+=2;partner.x--;partner.z+=2}else{e.x--;partner.z++}
 const plan=station(s,e)
 assert(split(s,e,partner,()=>null,still),id+' Flanke')
 assert.deepEqual(e.wing.exit,plan.exit)
 assert.equal(partner.edge.mover,e.id)
 detach(s,e)
}
const vorher=neu('depot')
delete vorher.items.taser
delete vorher.flags.pruefstandBestueckt
const nachher=restore(JSON.stringify(vorher),'depot')
assert.equal(nachher?.items.taser.id,'taser')
Object.assign(nachher.p,{x:108.76,y:5,z:71.45,yaw:0,pitch:-.5})
assert.equal(focus(nachher)?.key,'taser')
step(nachher,{use:true},dt)
assert(nachher.w.slots.some(g=>g?.id==='taser'))
const erneut=restore(JSON.stringify(nachher),'depot')
assert(erneut&&erneut.items.taser?.id!=='taser')
// Eine feste Wache kann nach einem blockierten Rückweg wieder umkehren.
// Das frühere Format der leisen R-17-Fahrt muss weiterhin laden.
const alt=neu('tunnel'),posten=alt.enemies.find(e=>e.posten==='tunnel/Postbahn')
posten.kehre=alt.t+1.2;posten.halt=0
assert(restore(JSON.stringify(alt),'tunnel'))
posten.halt=1
assert(!restore(JSON.stringify(alt),'tunnel'))
delete posten.kehre;delete posten.halt
posten.x+=1;posten.stall=1.6
postenDienst(alt,posten,dt,still,still)
assert(posten.kehre>alt.t&&posten.halt===undefined)

// Hinter der geschlossenen Tür ist ein leises Geräusch ausser Hörweite.
// Nach dem Öffnen führt der Ruf nur bis zur Quelle des Geräuschs.
const team=neu('vault'),w=team.enemies[0]
Object.assign(w,{x:114.5,y:0,z:26.5,yaw:Math.PI,state:'patrol',checkBody:0})
const ton={x:114.5,y:0,z:21.5}
notice(team,ton,7,true)
assert.equal(w.state,'patrol')
team.flags.funkGetrennt=true
notice(team,ton,7,true)
assert.deepEqual(w.goal,ton)
assert.equal(w.state,'inspect')
// Der sichtbare Hebel verrät keine Spielerposition.
const lokal=neu('tower'),wache=lokal.enemies[0],ort=leitungen.tower
Object.assign(wache,kontakt(ort,2.1),{y:0,yaw:Math.PI/2,state:'patrol',checkBody:0})
lokal.flags.funkGetrennt=true
lokal.t=2
ai(lokal,dt,still)
assert(lokal.flags.funkGeprueft)
assert(dist(wache.goal,kontakt(ort,1.25))<.01)
assert.equal(lokal.stats.alarms,0)
console.log('30 Blickwinkel, Flanken, Gehör, Sicht, Umkehr und Werkzeugausgabe geprüft')

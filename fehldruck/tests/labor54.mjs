// Verlauf und Reaktionen über die echte Steuerung, auch nach Ende des Schusses.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {rank,duty} from '../dienst.js'
import {aufstellung53,aufnahme53,standbild53} from '../trefferhof53.js'
import {eyes,clear,stand} from '../space.js'
import {koerper} from '../impact-pose.js'
const szene=p=>aufstellung53(newGame('combat'),{id:'pistol',ladung:'normal',distanz:6,haltung:'stand',schutz:false,anzahl:1,tempo:1,...p})
const dt=1/120
function probe(p,druecken=1,dauer=520,yaw=0){
 const s=szene(p),band=aufnahme53(),e=s.enemies[0]
 s.p.yaw+=yaw
 let kontakt
 for(let i=0;i<dauer;i++){
  step(s,{fire:i>=12&&i<12+druecken,pressed:i===12,released:i===12+druecken},dt,a=>band.event(s,a))
  band.bild(s)
  if(s.draht53?.length)kontakt??=e.x
 }
 return {s,e,band,kontakt}
}
for(const [p,d] of [[{ladung:'fire'},1],[{id:'flamer'},20]]){
 const {band,e}=probe(p,d)
 assert(e.hp<60)
 assert(band.text.endsWith(Math.ceil(e.hp)+' LP'),[band.text,e.hp].join(' / '))
 for(const q of band.serie)if(q.text){
  const f=standbild53(q)
  assert.equal(q.schaden,Math.round((f.enemies[0].startLp54-f.enemies[0].hp)*10)/10)
  assert(q.text.endsWith(Math.ceil(f.enemies[q.fokus].hp)+' LP'))
 }
}
{
 const {s,e,kontakt}=probe({id:'taser',haltung:'lauf'},1,110,.15)
 assert(kontakt&&e.stun>s.t)
 assert(Math.abs(e.x-kontakt)<.01&&e.walk===0)
}
{
 const a=probe({},1,42,.11),b=probe({schutz:true},1,42,.11)
 assert(a.e.vorbei53?.aktiv&&b.e.vorbei53?.aktiv)
 assert(!rank(b.e,b.s)&&b.e.vest>0)
 assert.equal(a.e.stun,b.e.stun)
}
for(const distanz of [3,6,12,20]){
 const s=szene({anzahl:20,distanz,rang:'elite',rolle:'heavy',helm:false,weste:true,visier:true})
 for(const e of s.enemies){
  assert.equal(duty(e,s).id,'lmg')
  assert(rank(e,s)&&!rank(e,s).leader&&e.helmetOff&&e.vest&&e.visor)
  for(const dx of [-.59,0,.59])assert(stand(s,e.x+dx,0,e.z,.36,1.76),[distanz,e.id,e.x+dx,e.z].join(' / '))
 }
 assert(clear(s,eyes(s.p),koerper(s.enemies[0],s.t).chest))
}
for(const haltung of ['sprint','deckung','laden']){
 const s=szene({haltung,rang:'leiter',ziel:'head'}),e=s.enemies[0]
 for(let i=0;i<47;i++)step(s,{},dt,()=>{})
 assert(rank(e,s).leader)
 assert(haltung==='sprint'?e.x!==e.home.x:haltung==='deckung'?e.cover:e.reload>s.t)
}
const s=szene({}),b=aufnahme53()
for(let i=0;i<1990;i++){s.t+=dt;b.bild(s)}
assert.equal(b.serie.length,450)
assert(b.serie.at(-1).t-b.serie[0].t>14.9)
console.log('Nachbrand, Betäubung, Rang, Ausrüstung, 20 Ziele, 15 Sekunden und Ausgangslagen geprüft.')

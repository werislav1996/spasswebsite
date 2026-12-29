// Echte 120-Hz-Spielschritte, Fernsteuerung, Sichtmodi, Rückweg, Kollisionen
// und die Kontrollpunkte beider Spiele. Kein Browser oder Audiogerät nötig.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {makeGun,current,muzzle,applyDefault,updateWeapons} from '../weapons.js'
import {config} from '../ausruestung.js'
import {restore} from '../save.js'
import {lesen} from '../swiss-lauf.js'
import {shot,fly} from '../combat.js'
import {stand} from '../space.js'
import {sensor} from '../spezial120.js'
import {anzeige136} from '../anzeige136.js'
import {kamera136,steuern136,erfassen136,abwehrBereit138} from '../spezial136.js'
import {steuerung138,fahrt138,startBoden138} from '../bodendrohne138.js'
import {nachtVisier,waermeVisier} from '../swiss-waerme.js'
import {raupe138} from '../arsenal138.js'

const dt=1/120,feuer={fire:true,pressed:true}
let staende=0
function probe(id='murmeltier',load='normal',op='tower'){
 const s=newGame(false,op),w=s.w,events=[],emit=e=>events.push(e)
 s.difficulty='normal'
 s.t=s.uiTime=3
 if(s.sw){
  const fach=Object.keys(s.items).find(k=>s.items[k]?.id===id)
  assert(fach,id+' in '+op)
  ;[s.items[fach],w.slots[1]]=[w.slots[1],s.items[fach]]
 }else{
  s.startSide='pistol';s.startGuns=[id,'pump']
  w.slots=[s.startSide,...s.startGuns].map(makeGun)
 }
 w.slot=1
 const g=current(w)
 w.mods={[id]:{config:config(g),load,variant:''}}
 applyDefault(w,g)
 function taste(i={},n=1){for(let j=0;j<n;j++)step(s,i,dt,emit)}
 // Statische Fahrzeugschiessbahn. Die Kampagnen-KI und die Fahrt des
 // Ziels laufen hier nicht, alle Geschosse, optischen Modi und Treffer schon.
 function schussbahn(i={},n=1){
  for(let j=0;j<n;j++){
   s.t+=dt;s.uiTime=s.t
   const eingabe=steuern136(s,i,dt,emit)
   updateWeapons(s,eingabe,dt,a=>a.type==='shot'?shot(s,a,emit):emit(a))
   fly(s,dt,emit)
  }
 }
 function pruefen(){
  const raw=JSON.stringify(s),neu=s.sw?lesen(raw):restore(raw,s.op)
  assert(neu,op+' · '+id+' · '+load+' bei '+s.t)
  for(const name of ['boden138','drohne136','abwehr138'])assert.deepEqual(neu[name],s[name])
  assert.deepEqual(current(neu.w),g);staende++
 }
 function anzeige(){
  const zeilen=[],pruefe=(...x)=>x.forEach(a=>assert(Number.isFinite(a)))
  const c=new Proxy({},{get:()=>pruefe})
  anzeige136(s,g,c,640,360,p=>({visible:true,x:p.x,y:p.y}),text=>zeilen.push(text),muzzle,true,0,0)
  return zeilen.join(' ')
 }
 return {s,w,g,taste,events,schussbahn,pruefen,anzeige}
}
for(const load of ['normal','emp','explosive']){
 const {s,g,taste,pruefen,events,anzeige}=probe('murmeltier',load)
 const z=s.p.z,anzahl=raupe138(g,load).vorrat
 pruefen();taste(feuer);pruefen()
 const b=s.boden138
 assert.equal(g.mag,0);assert.equal(b.vorrat,anzahl)
 assert.equal(kamera136(s).art,'kette')
 assert.equal(sensor(s),null)
 taste({z:1,fire:true},60)
 assert.equal(sensor(s).art,'kette')
 assert.equal(b.vorrat,anzahl);assert.equal(s.p.z,z);assert(b.z<z-1.8)
 taste({alt:true});assert(nachtVisier(s));assert(!waermeVisier(s))
 taste({alt:true});assert(!nachtVisier(s));assert(waermeVisier(s))
 assert.match(anzeige(),/WÄRME/);pruefen()
 taste(feuer);assert.equal(b.vorrat,anzahl-1);pruefen()
 assert(events.some(e=>e.type==='trace'))
 if(load==='explosive')assert(events.some(e=>e.type==='boom'))
 taste({reload:true});assert(s.boden138.heim);pruefen()
 taste({},40);assert(!s.boden138);assert.equal(g.mag,1);assert.equal(g.reserve,load==='normal'?2:3)
 assert.equal(g.rounds?.[0]??'normal',load)
 pruefen();taste({},150);taste(feuer)
 assert.equal(s.boden138?.load,load)
}
for(const i of [{cancel:true},{wheel:1},{slot:0}]){
 const {s,taste,g,w}=probe()
 taste(feuer);taste(i);taste({},75)
 assert(!s.boden138);assert.equal(g.mag,0);assert.equal(kamera136(s),null)
 assert.equal(w.slot,i.cancel?1:i.wheel?2:0)
 assert(restore(JSON.stringify(s),s.op))
}
{
 const {s,taste,g,pruefen}=probe()
 Object.assign(s.p,{x:4,z:20,y:0,pitch:0,yaw:0})
 taste(feuer);taste({sprint:true,z:1},260)
 assert(s.boden138.y>4.7);assert.equal(s.p.y,0);pruefen()
 const defekt=structuredClone(s)
 defekt.boden138.route[1].x+=10
 assert.equal(restore(JSON.stringify(defekt),s.op),null)
 taste({reload:true});taste({},120);pruefen()
 taste({},165)
 assert(!s.boden138);assert.equal(g.mag,1);pruefen()
}
{
 // Der Bildwagen in SWISSMAN blockiert Fussgänger. Das Murmeltier
 // passt unter die Mitte des Wagens und erreicht die andere Seite.
 const s=newGame(false,'swiss05'),w=s.w
 w.slot=1;w.slots[1]=makeGun('murmeltier');w.slots[1].mag=0
 Object.assign(s.p,{x:19,y:4,z:16.5,yaw:0,pitch:0})
 startBoden138(s,{serial:0,load:'normal'},()=>{})
 for(let j=0;j<250;j++){
  steuerung138(s,{z:1},()=>{})
  fahrt138(s,dt,()=>{},{})
  if(j===92)assert(!stand(s,s.boden138.x,s.boden138.y,s.boden138.z,.21,.37))
 }
 assert(s.boden138.z<9)
}
{
 const {s,g,schussbahn,taste,pruefen}=probe()
 const e=s.enemies[0]
 Object.assign(e,{x:29,z:37,yaw:Math.PI})
 taste(feuer)
 schussbahn({},365)
 assert(s.boden138.hp<100)
 assert(s.boden138.kamera<100&&s.boden138.antrieb<100)
 pruefen();schussbahn({},920)
 assert(!s.boden138);assert.equal(g.mag,0)
}
{
 const {s,taste,g,pruefen,anzeige}=probe('hornisse')
 taste({alt:true});taste({},24);taste(feuer)
 taste({z:1},45);taste({x:1},36);pruefen()
 const d=s.drohne136,z=d.z,x=d.x
 taste({reload:true});taste({},9);assert(d.x<x);assert(Math.abs(z-d.z)<.25)
 assert.match(anzeige(),/RÜCKFLUG/);pruefen()
 taste({},65);assert(!s.drohne136);assert.equal(g.mag,1);pruefen()
}
const schaden=[]
for(const modus of ['normal','emp','kurz','stabil']){
 const id=['normal','emp'].includes(modus)?'murmeltier':'javelin'
 const {s,w,schussbahn,events,pruefen,anzeige}=probe(id,modus==='emp'?'emp':'normal','swiss11')
 const v=s.sw.konvoi.find(q=>q.id==='swiss11/gegenpanzer'),vorher=v.hp
 Object.assign(s.p,{x:782,y:6,z:198,yaw:0,pitch:id==='murmeltier'?.03:-.01})
 if(id==='javelin'){
  w.aim=1
  for(let j=0;j<(modus==='stabil'?184:86);j++)erfassen136(s,dt,()=>{})
  assert.equal(w.sucher136.wagen,v.id)
  assert.match(anzeige(),modus==='stabil'?/STABIL/:/ABWEHR/)
 }
 schussbahn(feuer);schussbahn({},28)
 if(id==='murmeltier')schussbahn(feuer)
 pruefen();schussbahn({},99);pruefen()
 if(modus==='emp'){
  assert(v.empBis>s.t);assert(!abwehrBereit138(s,v.id));assert.equal(v.hp,vorher)
 }else if(modus==='normal')assert(v.hp<vorher)
 else{
  assert.equal(events.some(e=>e.text?.includes('Täuschkörper')),modus==='kurz')
  assert(!abwehrBereit138(s,v.id))
  if(modus==='stabil')assert(v.waffenausfall&&!s.abwehr138)
  else{
   assert(s.abwehr138[0].bis>s.t)
   s.t+=12;assert(abwehrBereit138(s,v.id))
  }
  schaden.push(vorher-v.hp)
 }
}
assert(schaden[1]>schaden[0]*4)
console.log('Drohnen ·',staende,'Kontrollpunkte, drei Module, Treffer, Rückwege, Sicht und Gegenmassnahmen geprüft.')

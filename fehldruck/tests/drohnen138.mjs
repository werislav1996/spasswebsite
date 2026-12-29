// Echte 120-Hz-Spielschritte, Fernsteuerung, Sichtmodi, Rückweg, Kollisionen
// und die Kontrollpunkte beider Spiele. Kein Browser oder Audiogerät nötig.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {makeGun,current,muzzle,applyDefault,updateWeapons,commitConfig} from '../weapons.js'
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
 taste({aim:true});assert.equal(sensor(s).fov,32)
 taste({zoomStep:1});taste({zoomStep:1});assert.equal(sensor(s).fov,19)
 taste({zoomStep:-1},2);assert.equal(sensor(s).fov,82)
 assert.equal(b.vorrat,anzahl);assert.equal(s.p.z,z);assert(b.z<z-1.8)
 taste({alt:true});assert(nachtVisier(s));assert(!waermeVisier(s))
 taste({alt:true});assert(!nachtVisier(s));assert(waermeVisier(s))
 assert.match(anzeige(),/WÄRME/);pruefen()
 taste(feuer);assert.equal(b.vorrat,anzahl-1);pruefen()
 const spur=events.find(e=>e.type==='trace')
 assert(spur)
 const cam=sensor(s)
 assert(Math.hypot(spur.start.x-cam.x,spur.start.y-cam.y,spur.start.z-cam.z)>.4)
 if(load==='explosive')assert(events.some(e=>e.type==='boom'))
 taste({reload:true});assert(s.boden138.heim);pruefen()
 taste({},40);assert(!s.boden138);assert.equal(g.mag,1);assert.equal(g.reserve,2)
 assert.equal(g.rounds?.[0]??'normal',load)
 pruefen();taste({},150);taste(feuer)
 assert.equal(s.boden138?.load,load)
 assert.equal(s.boden138.vorrat,anzahl-1)
 assert(s.boden138.verbraucht142>.5)
 pruefen()
}
{
 // Ein einziges Gerät, drei Module und ein gemeinsamer Akku. Keine stille
 // Auffüllung, wenn ein anderes Modul dazwischen eingebaut wird.
 const {s,w,g,schussbahn,pruefen}=probe()
 for(const load of ['normal','emp','explosive']){
  if(load!==g.selected){
   assert(commitConfig(w,config(g),s.t,()=>{},load))
   schussbahn({},330)
  }
  schussbahn(feuer);schussbahn({},36);assert.equal(s.boden138.load,load)
  schussbahn(feuer);schussbahn({reload:true});schussbahn({},180)
  pruefen()
 }
 assert.equal(g.geraet142.munition,80-1-8-10)
 assert(g.geraet142.verbraucht>.9)
 assert(commitConfig(w,config(g),s.t,()=>{},'normal'))
 schussbahn({},330);schussbahn(feuer)
 assert.equal(s.boden138.vorrat,61)
 pruefen()
}
for(const i of [{cancel:true},{wheel:1},{slot:0}]){
 const {s,taste,g,w}=probe()
 taste(feuer);taste(i);taste({},75)
 assert.equal(s.boden138.dienst,'wache');assert.equal(g.mag,0);assert.equal(kamera136(s),null)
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
{
 // Direkt von der Wache zur Pistole, ohne vorher auf Folgen zu schalten.
 const {s,taste,w}=probe()
 taste(feuer);taste({},35);taste({under:true});taste({slot:0});taste({},90)
 assert.equal(s.boden138.dienst,'wache');assert.equal(kamera136(s),null)
 const vorher=w.slots[0].mag,z=s.boden138.z
 taste(feuer);taste({z:-1},44)
 assert.equal(w.slots[0].mag,vorher-1)
 assert.equal(s.boden138.z,z);assert(restore(JSON.stringify(s),s.op))
}
{
 // Auch wenn Martin selbst schiesst, bleiben die Drohne und ihr Magazin aktiv.
 const {s,w,g,taste,schussbahn,pruefen}=probe(),e=s.enemies[0]
 Object.assign(e,{x:29,z:37,yaw:Math.PI})
 taste(feuer);schussbahn({},28);schussbahn({under:true});schussbahn({},90)
 assert.equal(s.boden138.dienst,'wache');assert.equal(e.hp,0)
 assert(s.boden138.vorrat<80);pruefen()
 schussbahn({under:true});taste({slot:0});taste({z:-1},155)
 assert.equal(s.boden138.dienst,'folge');assert.equal(w.slot,0)
 assert(Math.abs(s.boden138.z-s.p.z)<2.2)
 const vorher=w.slots[0].mag
 taste(feuer);assert.equal(w.slots[0].mag,vorher-1)
 taste({slot:1});taste({},115);taste({under:true});pruefen()
 assert.equal(s.boden138.dienst,'hand')
 const antrieb=s.boden138.antrieb=45,kamera=s.boden138.kamera=64
 taste({reload:true});taste({},200);pruefen()
 assert.equal(g.geraet142.antrieb,antrieb);assert.equal(g.geraet142.kamera,kamera)
 assert(g.geraet142.verbraucht>3)
 const kopie=structuredClone(s)
 kopie.w.slots[1].geraet142.munition=81
 assert.equal(restore(JSON.stringify(kopie),s.op),null)
 taste(feuer);pruefen()
 assert.equal(s.boden138.kamera,kamera);assert.equal(s.boden138.antrieb,antrieb)
 taste({reload:true});taste({},215)
 const reserve=g.reserve
 taste({under:true});pruefen()
 assert.equal(g.reserve,reserve-1);assert(!g.geraet142)
 taste({},190);taste(feuer);assert.equal(s.boden138.vorrat,80);assert.equal(s.boden138.antrieb,100)
}
{
 const {s,schussbahn,pruefen}=probe('hornisse')
 const e=s.enemies[0]
 Object.assign(e,{x:29,z:37,yaw:Math.PI})
 schussbahn({alt:true});schussbahn({},25);schussbahn(feuer);schussbahn({},40)
 s.drohne136.pitch=-.065
 schussbahn({alt:true});assert.equal(s.peil142.id,e.id)
 schussbahn({under:true});schussbahn({},40)
 assert(s.drohne136.kreisen142);pruefen()
 e.generation=(e.generation??0)+1
 schussbahn({});assert(!s.drohne136.kreisen142)
 erfassen136(s,dt,()=>{});assert(!s.peil142)
}
for(const id of ['javelin','mortar']){
 const {s,w,schussbahn}=probe('javelin','normal','swiss11')
 const v=s.sw.konvoi.find(q=>q.id==='swiss11/gegenpanzer'),vorher=v.hp
 Object.assign(s.p,{x:782,y:6,z:198,yaw:0,pitch:-.01})
 const g=w.slots[1]=makeGun('hornisse')
 schussbahn({alt:true});schussbahn({},25);schussbahn(feuer);schussbahn({},40);schussbahn({alt:true})
 assert.equal(s.peil142.wagen,v.id)
 schussbahn({under:true});schussbahn({},75)
 assert(s.drohne136.kreisen142&&s.drohne136.x>783)
 schussbahn({reload:true});schussbahn({},160);assert(!s.drohne136);assert.equal(g.mag,1)
 w.slots[1]=makeGun(id)
 s.p.yaw=.35
 schussbahn({under:true});schussbahn({},70);schussbahn(feuer)
 assert.equal(s.peil142.system,id)
 if(id==='javelin')assert.equal(s.projectiles.at(-1).ziel136.wagen,v.id)
 schussbahn({},230);assert(v.hp<vorher)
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

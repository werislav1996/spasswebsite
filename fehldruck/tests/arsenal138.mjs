// Kontrollpunkte auch zwischen zwei Schritten und mitten im Projektilflug.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {shot,fly} from '../combat.js'
import {makeGun,current,applyDefault,updateWeapons} from '../weapons.js'
import {fitsSlot,config} from '../ausruestung.js'
import {validProjectiles} from '../flugbahn.js'
import {loadTypes} from '../munition.js'
import {restore} from '../save.js'
import {pruefeWaffe,pruefeMontage} from '../waffen-bestand.js'
import {vec,wall,len} from '../space.js'
import {karte} from '../swiss-karte.js'
import {sensor} from '../spezial120.js'
import {laufAktion} from '../aktionen.js'
import {leistung138} from '../technik138.js'
let staende=0
function spiel(id){
 const s=newGame(false,'tower'),w=s.w
 s.t=s.uiTime=5
 s.startSide=fitsSlot(id,0)?id:'pistol'
 s.startGuns=[s.startSide===id?'mp':id,'pump']
 w.slots=[s.startSide,...s.startGuns].map(makeGun)
 w.slot=s.startSide===id?0:1
 const g=current(w),alle=[],emit=a=>alle.push(a)
 function tick(i={},n=1){
  for(let j=0;j<n;j++){
   s.t+=1/120;s.uiTime=s.t
   updateWeapons(s,j?{fire:i.fire,aim:i.aim}:i,1/120,e=>e.type==='shot'?shot(s,e,emit):emit(e))
   fly(s,1/120,emit)
  }
 }
 function pruefen(){
  const art=id+' '+g.selected+' '+s.t+' '+w.reload?.at
  assert(pruefeWaffe(g,s,w.slot),'Waffe '+art)
  assert(pruefeMontage(s),'Montage '+art)
  assert(validProjectiles(s),'Flug '+art)
  const kopie=restore(JSON.stringify(s),s.op)
  assert(kopie,'Kontrollpunkt '+art)
  assert.deepEqual(current(kopie.w),g);staende++
 }
 function real(i={},n=1){
  for(let j=0;j<n;j++)step(s,i,1/120,e=>alle.push(e))
 }
 return {s,w,g,alle,tick,pruefen,real}
}

const abzug={fire:true,pressed:true}
for(const load of loadTypes('gotthard'))for(const dauer of [7,84,160]){
 const {s,w,g,alle,real,pruefen}=spiel('gotthard')
 w.mods={gotthard:{config:config(g),variant:'',load}}
 applyDefault(w,g)
 s.energy=200
 real({fire:true},dauer)
 assert.equal(alle.filter(q=>q.type==='shot').length,0)
 const u=leistung138(g,w,s.t)
 assert(u>0);pruefen()
 real({slowPress:true});real({},3)
 const q=s.projectiles.find(q=>q.item==='gotthard')
 assert(q);assert.equal(q.load,load);assert(q.energie138>=u)
 assert.equal(g.pause138>s.t,dauer===160)
 pruefen()
 const n=q.damage;q.damage+=1
 assert(!validProjectiles(s));q.damage=n
 real({},55);pruefen()
}
for(const id of ['mg42','pkm','m2']){
 const {s,g,w,alle,real,pruefen}=spiel(id)
 const mag=g.mag
 g.heat=.98;g.heatedAt=s.t
 assert.equal(laufAktion(s).text,'Laufwechsel')
 real({under:true});real({fire:true},88);pruefen()
 assert.equal(w.lauf138?.id,id)
 assert.equal(alle.filter(a=>a.type==='shot').length,0)
 real({},170);pruefen()
 assert.equal(g.heat,0);assert.equal(g.mag,mag)
}
{
 const {s,w,real,pruefen}=spiel('shield')
 real({under:true});real({},65)
 const strahl=y=>wall(s,{x:s.p.x,y,z:s.p.z},vec(0),2).body?.kind
 assert.equal(strahl(.9),'deckschirm');assert.notEqual(strahl(1.6),'deckschirm')
 pruefen()
 real({slot:0});real({},85)
 assert.equal(strahl(.9),'deckschirm')
 real({slot:1});real({},86);real({under:true})
 assert(!s.schild138);assert(!current(w).abgestellt138);pruefen()
}
for(const id of ['gaemse','luchs']){
 const {s,w,real,pruefen}=spiel(id)
 const z=s.p.z;s.p.pitch=-.18
 real({under:true})
 if(id==='luchs'){real({under:true});real(abzug)}
 real({},65);assert(s.bahn138);pruefen()
 real({under:true});real({},14);assert(s.fahrt138);pruefen()
 const stand=JSON.parse(JSON.stringify(s))
 stand.fahrt138.nach.z-=5;assert(!restore(JSON.stringify(stand),s.op))
 real({},110);assert(!s.fahrt138&&s.p.z<z-5)
 real({under:true});real({},126)
 assert(Math.abs(s.p.z-z)<.1);pruefen()
}
{
 const {s,w,real,pruefen}=spiel('luchs')
 s.p.pitch=-.25
 real({under:true});real(abzug);real({},100)
 assert(s.linse138);real({alt:true});assert.equal(sensor(s)?.art,'bolzen')
 const vor=s.p.z,dreh=s.linse138.yaw
 real({dx:.007,z:1},16);assert.equal(vor,s.p.z);assert.notEqual(s.linse138.yaw,dreh)
 pruefen();real({alt:true});assert(!sensor(s));pruefen()
}
{
 const {s,w,g,tick,pruefen}=spiel('sticky')
 s.p.pitch=-.19;tick(abzug);tick({},92)
 s.p.pitch=-.365;tick(abzug);tick({},92)
 assert.equal(s.haft120.length,2)
 tick({under:true});tick({alt:true})
 assert.deepEqual(s.haft120.map(a=>a.serial),[2]);pruefen()
 tick({},44);tick({under:true});tick({under:true})
 s.p.pitch=-.24;tick(abzug);tick({},182);pruefen()
 const a=s.haft120.at(-1),e=s.enemies[0]
 assert(a.scharf138<s.t)
 const hp=e.hp
 Object.assign(e,{x:a.x,y:0,z:a.z+.45});tick()
 assert(e.hp<hp);assert.deepEqual(s.haft120.map(q=>q.serial),[2]);pruefen()
}
{
 const {s,tick,pruefen}=spiel('harpoon')
 s.p.pitch=-.25;tick({under:true});tick(abzug);tick({},77)
 assert(s.haken138);pruefen()
 tick({reload:true},385);s.p.pitch=-.46;tick(abzug);tick({},90)
 assert(len(s.band138.a,s.band138.b)>2);pruefen()
}
{
 const {s,real,pruefen}=spiel('flamer')
 s.p.pitch=-.58;real({fire:true},36);real({},44)
 assert(s.fireZones.some(q=>q.kind==='fire'&&q.until-s.t>3));pruefen()
 real({},520);assert(!s.fireZones.length)
}
// Derselbe Holztürflügel muss auf beide Werkzeuge unterschiedlich reagieren.
for(const id of ['tomahawk','saw']){
 const {s,w,g,tick}=spiel(id),st=newGame(false,'swiss04')
 const b=karte(st.op).solids.find(b=>b.door!=null&&b.damageId)
 Object.assign(s,{op:st.op,sw:st.sw,damage:st.damage,flags:st.flags,enemies:st.enemies})
 const yaw=b.d>b.w?Math.PI/2:0,v=vec(yaw)
 const ab=n=>Object.assign(s.p,{x:b.x-v.x*n,y:b.y-1.22,z:b.z-v.z*n,yaw,pitch:-.13})
 if(id==='tomahawk'){
  ab(1.9);tick({alt:true,altHeld:true});tick({},22)
  assert(s.beil136.holz138&&s.beil136.ruht)
  ab(1);tick();assert(g.beil136&&w.ziehen138)
 }else{
  ab(.99);tick(abzug,185)
  assert.equal(s.sw.doors[b.door].open,1)
  assert(s.damage[b.damageId].level)
 }
}
console.log('Prototypen und Handgriffe ·',staende,'Kontrollpunkte geprüft')

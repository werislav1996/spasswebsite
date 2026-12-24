import assert from 'node:assert/strict'
import {fresh,checkpoint,collect,setKit,prefer,score} from '../progress.js'
import {snapshot,checkBackup,replaceBackup} from '../sicherung.js'
import {restore} from '../save.js'
import {fileRun,book,grade,flushBook} from '../bilanz.js'
import {step,focus} from '../mission.js'
import {stand,move,truck,smokeFree,yardLight} from '../space.js'
import {floorAt,gateLift,tedPosition} from '../layout.js'
import {staffTick,patrol,cuttings,fixtures,ignite,useStaff} from '../personal.js'
import {command,tickRadio,commands,validCrew} from '../nachtfunk.js'
import {allEditions} from '../extras.js'
import {deployed} from '../dienst.js'
import {saveProfiles} from '../werkstatt-profil.js'

const prefix='nassfutter.fehldruck.',data=new Map([['anderesSpiel','nicht überschreiben']])
let failedKey=null
const storage=globalThis.localStorage={
 get length(){return data.size},key(i){return [...data.keys()][i]},
 getItem(k){return data.get(k)??null},setItem(k,v){if(failedKey===k){failedKey=null;throw Error('Voll')}data.set(k,v)},removeItem(k){data.delete(k)}
}
const dt=1/120,events=[],emit=q=>events.push(q)
const start=()=>{const s=fresh();s.t=25;s.flags.call=s.flags.intro=s.flags.shot=true;s.vanAt=1;return s}
for(const [id,,,who] of commands){
 const s=start()
 if(id==='sideExit')s.flags.started=true
 events.length=0
 assert.equal(command(s,id,emit),true,id)
 assert(validCrew(s))
 assert.equal(command(s,id,emit),false,id+' doppelt')
 assert(events.some(e=>e.type==='motif'&&e.name===who))
 assert(events.some(e=>e.type==='say'&&e.text))
 if(id!=='sideExit')assert(restore(JSON.stringify(s)),id+' lässt sich nicht laden')
 const pos=truck(s)
 s.t+=4;tickRadio(s,emit,()=>{})
 if(id==='getCard'){
  assert(s.flags.remoteEntry&&!s.flags.entry);assert(restore(JSON.stringify(s)))
  assert.equal(s.stage,1);assert(deployed(s,s.enemies.find(e=>e.group===2)))
  s.t++;assert(stand(s,23,0,32));assert.equal(gateLift(s,'entry'),1)
 }
 if(id==='scent')assert(s.crew.clueUntil>s.t&&s.crew.clue)
 if(id==='trace')assert(s.crew.scoutUntil>s.t)
 if(id==='signal')assert(yardLight(s).blocked)
 if(id==='horn'||id==='coax')assert(s.crew.divertUntil>s.t)
 if(id==='vanCover')assert.equal(truck(s).z-pos.z,11)
 if(id==='sideExit')assert.equal(gateLift(s,'staff'),1)
 if(id==='pet')assert(tedPosition(s).visible)
}
{
 const s=start();command(s,'pet',emit);s.p.hurt=25.12;s.t+=.38
 tickRadio(s,emit,()=>{});assert(s.crew.cat.abort);s.t++;tickRadio(s,emit,()=>{});assert(!s.crew.cat)
}
for(const rules of [['spar'],['ueberleben'],['spar','ueberleben']]){
 const s=fresh(null,false,rules),g=s.w.slots[0]
 g.reserve=g.mag=0;step(s,{},dt)
 assert.equal(g.reserve,rules.includes('ueberleben')?0:3)
 g.reserve=0;step(s,{},dt);assert.equal(g.reserve,0)
 const re=restore(JSON.stringify(s));assert(re)
 step(re,{},dt);assert.equal(re.w.slots[0].reserve,0)
}
{
 const s=start(),p=s.p
 function walk(x,z){
  for(let n=0;n<320;n++){
   const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz)
   if(d<.08)return
   move(s,p,.078*dx/d,.078*dz/d)
   assert(floorAt(p.x,p.z,p.y,s)>=0)
  }
  assert.fail('Blockiert bei '+p.x+', '+p.z+' nach '+x+', '+z)
 }
 Object.assign(p,{x:98.2,z:52.95});walk(102,52.95)
 for(const z of [49,53,57.4,62.6]){
  walk(102,z);walk(106.1,z);walk(102,z)
 }
 walk(102,61.67);walk(98,61.67);walk(102,61.67);walk(102,64.8)
 assert(!stand(s,102,0,66));s.flags.started=true
 command(s,'sideExit',emit);s.t+=1.24;walk(102,68.2)
}
for(const [id,[x,y,z]] of Object.entries({...fixtures,...Object.fromEntries(Object.entries(cuttings).map(([k,v])=>[k,v[4]]))})){
 const s=start();let targets=0
 for(let i=0;i<16;i++){
  const t=i*Math.PI/8,px=x+Math.sin(t)*1.65,pz=z+Math.cos(t)*1.65
  if(!stand(s,px,0,pz))continue
  Object.assign(s.p,{x:px,z:pz,yaw:-t,pitch:Math.atan2(y-1.65,1.65)})
  if(focus(s)?.key===id)targets++
 }
 assert(targets>=2,id+' '+targets)
}
{
 const s=start();let notices=0,hits=0
 const tick=()=>staffTick(s,emit,()=>notices++,()=>hits++)
 for(let j=0;j<160;j++){
  const q=patrol(s,0);s.p.x=q.x+q.dx*4;s.p.z=q.z+q.dz*4;tick();s.t+=dt
 }
 assert.equal(notices,1);assert.equal(s.stats.detections,1)
 command(s,'signal',emit);s.t+=7;tick();assert.equal(s.exposedAt,undefined)
 Object.assign(s.p,{x:112,z:48.21});tick()
 assert(s.flags.staffFire&&s.flags.staffDark&&hits===1)
 useStaff(s,{key:'staffFuse'},emit);assert(s.flags.staffDark)
 useStaff(s,{key:'staffFoam'},emit);assert(!s.flags.staffFire)
 assert(!smokeFree(s,{x:110,y:1,z:47.41},{x:113,y:1,z:47.41}))
 useStaff(s,{key:'staffFuse'},emit);assert(!s.flags.staffDark)
 const next=restore(JSON.stringify(s));assert(next&&!next.flags.staffFire&&next.flags.staffSafe)
 s.t+=9;ignite(s,s.p,emit);assert(s.flags.staffFire)
}
{
 prefer('normal',null);setKit('mp','pump',false);collect('tower')
 assert(saveProfiles({mp:{load:'hard',grip:'weight'}}))
 assert(checkpoint(fresh()))
 for(const op of Object.keys(allEditions)){
  const s=fresh(op);assert(checkpoint(s),op)
  s.elapsed=2;score(s)
 }
 const a=start();a.elapsed=44;fileRun(a);fileRun(structuredClone(a));assert.equal(book.totals.clears,1)
 assert(flushBook(true))
 const raw=snapshot(storage),files=checkBackup(raw)
 assert.equal(Object.keys(files).filter(k=>k.startsWith('archiv.v1.mission')).length,11)
 assert(!raw.includes('anderesSpiel'))
 const pruefe=eintrag=>checkBackup(JSON.stringify({game:'FEHLDRUCK',version:1,files:eintrag}))
 const kurier=JSON.stringify({version:2,mods:{mp:{variant:'kurier'}}})
 const journal=JSON.parse(files['laufbahn.v1'])
 const mitKurier={...files,'werkstatt.v1':kurier}
 for(const version of [2,6,7,8]){
  const datei=JSON.stringify({version,mods:{mp:{variant:'kurier'}}})
  assert.throws(()=>pruefe({...mitKurier,'werkstatt.v1':datei}),/Gesperrte Variante/)
 }
 journal.found.kurier=true
 assert(pruefe({...mitKurier,'laufbahn.v1':JSON.stringify(journal)}))
 journal.guns.unbekannt={kills:1}
 assert.throws(()=>pruefe({...files,'laufbahn.v1':JSON.stringify(journal)}))
 const before=structuredClone(data)
 for(const bad of [{v2:'{}'},{'laufbahn.v1':'null'},{'archiv.v1.mission.tower.normal':files.v2},{abc:'1'},{v2:'{"__proto__":{}}'}]){
  assert.throws(()=>replaceBackup(storage,JSON.stringify({game:'FEHLDRUCK',version:1,files:bad})))
  assert.deepEqual(data,before)
 }
 data.delete(prefix+'v2');data.set(prefix+'archiv.v1.find.depot','1')
 const old=structuredClone(data)
 failedKey=prefix+'werkstatt.v1'
 assert.throws(()=>replaceBackup(storage,raw));assert.deepEqual(data,old)
 replaceBackup(storage,raw);assert.deepEqual(data,before)
 assert.equal(grade({op:'zweite',elapsed:364,stats:{detections:58,alarms:2}}).rank,'A')
}
console.log('Neun Funkaktionen, Abbruch bei Gefahr, Rationen, vier Zimmer zu Fuss, beide Türen, Kameras, Melder, Brand, Wolke und Sicherung einschliesslich aller elf Einsätze bestanden.')

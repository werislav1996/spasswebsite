import {sdLauf} from '../werkstatt-sd.js'
// Die Sollwerte sind absichtlich unabhängig von der Konfigurationstabelle.
import assert from 'node:assert/strict'
import {muzzleBlocked,createWeapons,makeGun,planConfig,weaponSpec,werkstattWerte,weaponKick,updateWeapons,
 commitConfig,fitVariant,fundKonflikt,variantFor,laserRay,select,current,VARIANTS,ladezeit} from '../weapons.js'
import {config,canPair,fitsSlot,fireModes,burstSize,setConfig} from '../ausruestung.js'
import {schlitten,laeufe,muendungen} from '../werkstatt-teile.js'
import {schussbild} from '../streuung.js'
import {schlittenVergleich} from '../werkstatt-vergleich.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {patronen} from '../beute.js'
import {newGame} from '../mission.js'
import {restore} from '../save.js'
import {launchSalvo} from '../flugbahn.js'

const soll={standard:{},match:{spread:.88,rate:1.05},light:{rate:.92,kick:1.10},heavy:{kick:.85,rate:1.08},
 tactical:{hip:.9,reload:1.05},stainless:{reload:.93,spread:1.05},extended:{range:1.1,kick:1.06}}
const nah=(a,b,ort='')=>assert(Math.abs(a-b)<1e-8,ort+' '+a+' statt '+b)
function probe(id,c={},v=null){
 const w=createWeapons(),events=[],dt=1/120
 w.slots[0]=makeGun(id)
 if(v)assert(fitVariant(w,v))
 const plan=planConfig(w,{...config(current(w),v),...c})
 assert(plan.ok,id+' '+JSON.stringify(c))
 const g=w.slots[0]=plan.gun,s={t:4,w,p:{speed:0,yaw:0,pitch:0,x:15,y:0,z:20,hp:100,ground:true}}
 const tick=(zahl=1,e={})=>{
  for(let i=0;i<zahl;i++){
   s.t+=dt
   updateWeapons(s,e,dt,q=>{if(q.type==='shot')events.push(q)})
  }
 }
 const umbau=teile=>{
  const n=patronen(g)
  assert(commitConfig(w,{...config(g),...teile},s.t))
  tick(180)
  assert(!w.install)
  assert.equal(patronen(g),n)
 }
 return {g,w,s,events,tick,umbau}
}
let n=0
for(const id of ['pistol','shield','compact','g18','b93','eagle']){
 for(const barrel of laeufe(id))for(const muzzle of muendungen(id))for(const slide of schlitten(id))
 for(const akimbo of canPair(id)?[false,true]:[false])for(const fireMode of fireModes(id)){
  if(slide==='extended'&&barrel!=='long'||sdLauf(barrel)&&muzzle!=='standard')continue
  const c={barrel,muzzle,akimbo,fireMode},r=probe(id,{...c,slide}),b=probe(id,c),k=soll[slide]
  const ort=id+' '+JSON.stringify({...c,slide})
  const a=weaponSpec(r.w),serie=weaponSpec(b.w)
  for(const key of ['damage','spread','rate','kick','range','ads','empty','tactical','cap','settle','reach']){
   nah(a[key],serie[key]*(k[key]??(['empty','tactical'].includes(key)?k.reload??1:1)),ort+' '+key)
  }
  const anzeigen=schlittenVergleich(r.w,r.g)
  if(slide!=='standard'){
   assert.match(anzeigen,/class="vorteil"/)
   assert.match(anzeigen,/class="nachteil"/)
   assert.equal(anzeigen.split('→').length,3)
  }else assert.equal(anzeigen,'')
  for(const q of [b,r]){
   q.tick(1,{pressed:true,fire:true,impulse:1})
   assert.equal(q.events.length,1,ort)
  }
  const alt=b.events[0],neu=r.events[0]
  nah(neu.spread,alt.spread*(k.spread??1)*(k.hip??1),ort+' Hüfte')
  nah(neu.range,alt.range*(k.range??1))
  nah(neu.damage,alt.damage)
  nah(weaponKick(r.s),weaponKick(b.s)*(k.kick??1))
  assert(weaponKick(r.s)>0)
  const alternierend=akimbo&&!(id==='b93'&&fireMode==='burst')
  const werte=new Map([b,r].map(q=>[q,(alternierend?q.g.nextAt:q.g.fireAt)-q.events[0].time]))
  const interval=q=>werte.get(q)
  nah(interval(r),interval(b)*(k.rate??1),ort+' Intervall')
  nah(interval(r),werkstattWerte(r.w).rate,ort+' Vergleich')
  if(fireMode==='burst'){
   for(const q of [b,r]){
    q.tick(73)
    assert.equal(q.events.length,burstSize(id),ort)
    for(let j=1;j<q.events.length;j++)nah(q.events[j].time-q.events[j-1].time,interval(q),ort+' Salve')
   }
   const pause=q=>(akimbo?q.g.nextAt:q.g.fireAt)-q.events.at(-1).time
   nah(pause(r),pause(b),ort+' Pause')
  }
  if(fireMode==='auto'){
   r.tick(24,{fire:true})
   assert(r.events.length>1)
   nah(r.events[1].time-r.events[0].time,interval(b)*(k.rate??1),ort+' Dauerfeuer')
  }
  if(!akimbo&&barrel==='standard'&&muzzle==='standard'){
   for(const q of [b,r]){
    q.tick(100)
    q.g.mag=0
    const zeit=ladezeit(q.w)
    q.tick(1,{reload:true})
    const reload=q.w.reload
    nah(reload.duration,zeit)
    const lock=reload.marks.find(([t,art])=>art==='lock')[0]
    q.tick(Math.floor(lock*120-1e-6))
    assert.equal(q.g.mag,0)
    q.tick(1)
    assert(q.g.mag>0)
   }
   nah(r.w.reload.duration,b.w.reload.duration*(k.reload??1))
  }
  n++
 }
}
for(const id of ['pistol','g18','b93','eagle','shield','compact']){
 const {w,g,umbau}=probe(id,{barrel:'long'})
 const serie=werkstattWerte(w)
 for(let i=0;i<10;i++){
  const teile=schlitten(id)
  umbau({slide:teile[1+i%(teile.length-1)],muzzle:'suppressor'})
  umbau({muzzle:'brake'})
  umbau({slide:'standard',muzzle:'standard'})
  assert.deepEqual(werkstattWerte(w),serie)
 }
}
{
 const {g,w,umbau}=probe('mp',{barrel:'long',muzzle:'brake'})
 const vor=structuredClone(g)
 assert.match(fundKonflikt(w,'kurier'),/Serienlauf/)
 assert.deepEqual(g,vor)
 umbau({barrel:'standard'})
 assert.match(fundKonflikt(w,'kurier'),/Mündung/)
 umbau({muzzle:'standard'})
 assert.equal(fundKonflikt(w,'kurier'),'')
}
for(const v of ['match','kurier','sturm']){
 const id=VARIANTS[v].id,{g,w,umbau,tick,events}=probe(id,{},v)
 const serie=weaponSpec(w)
 nah(serie.kick,VARIANTS[v].kick)
 if(v!=='kurier')for(let i=0;i<10;i++){
  umbau({barrel:'long'});umbau({barrel:'standard'})
  assert.deepEqual(weaponSpec(w),serie)
 }
 tick(1,{pressed:true,fire:true})
 assert.equal(events[0].silent,v==='kurier')
 assert.equal(variantFor(w),v)
 assert.equal(events[0].muzzle,g.muzzle)
}
for(const id of ['carbine','akm','mp7','b93']){
 const schaft={carbine:'telescopic',akm:'fold',mp7:'telescopic',b93:'wire'}[id]
 const test=c=>weaponSpec(probe(id,{akimbo:canPair(id),...c}).w)
 const a=test({schaft}),b=test({schaft,geklappt:true}),c=test({schaft:'none'})
 assert(a.ads>b.ads&&b.ads>c.ads&&a.kick<b.kick&&b.kick<c.kick,id+' Schaftstellung')
}
{
 const {g,w,s,tick,umbau,events}=probe('g18',{akimbo:true,slide:'tactical'})
 const normal=werkstattWerte(w,{...g,slide:'standard'}).hip
 for(let i=0;i<10;i++){
  nah(werkstattWerte(w).hip,normal*.9)
  umbau({laser:'on'})
  nah(werkstattWerte(w).hip,normal*.9*.76)
  assert.notDeepEqual(laserRay(s,'R').origin,laserRay(s,'L').origin)
  umbau({laser:'none'})
  nah(werkstattWerte(w).hip,normal*.9)
 }
 w.slots[1]=makeGun('mp')
 select(w,'mp',s.t);tick(120)
 assert.equal(current(w).id,'mp')
 select(w,'g18',s.t);tick(120)
 assert.equal(current(w),g)
 tick(1,{pressed:true});nah(events.at(-1).spread,normal*.9)
}
{
 const r=probe('carbine'),b=weaponSpec(r.w)
 const werte=(barrel,muzzle='standard')=>weaponSpec(probe('carbine',{barrel,muzzle}).w)
 nah(werte('short').ads,b.ads*.92);nah(werte('long').range,b.range*1.1)
 nah(werte('standard','brake').kick,b.kick*.81)
 const streu=barrel=>schussbild(r.s,{...r.g,barrel},werte(barrel)).spread
 r.w.aim=1;nah(streu('precision'),streu('standard')*.855)
 r.s.p.speed=2;nah(streu('precision'),streu('standard'))
 r.s.p.speed=0;r.w.aim=0
 const einzel=streu('standard')
 r.w.pulses=[{time:3.91,hand:'R'},{time:3.98,hand:'R'}]
 assert(streu('standard')>einzel)
 nah(streu('heavy')-einzel,(streu('standard')-einzel)*.79)
 for(const muzzle of ['suppressor','brake','standard']){
  r.umbau({muzzle})
  r.tick(1,{pressed:true})
  assert.equal(r.events.at(-1).silent,muzzle==='suppressor')
  r.tick(70)
 }
 assert.deepEqual(weaponSpec(r.w),b)
}
// Die Papierrolle im südlichen Lager liegt beim langen Lauf im Schussweg.
for(const barrel of ['short','long']){
 const s=newGame(),w=s.w,g=w.slots[1]=makeGun('carbine')
 w.slot=1;s.t=5;w.aim=1
 Object.assign(s.p,{eye:1.3,yaw:0,pitch:0,x:3.56,z:94.35})
 setConfig(g,{...config(g),barrel,muzzle:'brake'})
 const vorher=g.mag
 assert.equal(muzzleBlocked(s,'R'),barrel==='long')
 updateWeapons(s,{aim:true,pressed:true,fire:true},1/120)
 assert.equal(vorher-g.mag,barrel==='long'?0:1)
}
for(const v of [3,4,5,6,7])assert.equal(decodeProfiles({version:v,mods:{pistol:{config:config({id:'pistol'})}}}),null)
for(const id of ['pistol','shield','g18','b93','compact','eagle','fern']){
 const s=newGame(false,'tower'),w=s.w
 s.t=3;s.startSide=fitsSlot(id,1)?'pistol':id;s.startGuns=[fitsSlot(id,1)?id:'mp','lever']
 w.slots=[s.startSide,...s.startGuns].map(makeGun);w.slot=fitsSlot(id,1)?1:0
 const g=current(w)
 const c={...config(g),barrel:'long',muzzle:'brake',slide:schlitten(id).at(-1),carrier:id==='shield'?'strap':'factory'}
 setConfig(g,c)
 s.t+=1/120
 updateWeapons(s,{pressed:true,fire:true},1/120,e=>{if(e.type==='shot')launchSalvo(s,e,[e.direction])})
 assert(s.projectiles.length,id)
 assert.deepEqual(s.projectiles[0].setup,c)
 const v=restore(JSON.stringify(s),s.op)
 assert(v,id+' Geschoss')
 assert.deepEqual(v.projectiles,s.projectiles)
 assert.deepEqual(config(current(v.w)),c)
}
console.log(n+' Ausstattungen mit Schlitten, Intervallen und Schusswerten, Wechsel, Schäfte, Laser und fliegende Geschosse geprüft.')

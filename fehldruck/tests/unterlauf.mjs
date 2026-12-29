// Reale Waffenhandlungen mit manueller Spieluhr. Die Flugziele stehen in explosivschrot.mjs.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {restore} from '../save.js'
import {lesen} from '../swiss-lauf.js'
import {fresh,setKit} from '../progress.js'
import {config,validConfig,groups} from '../ausruestung.js'
import {current,commitConfig,planConfig,updateWeapons,makeGun,select,cartridge,zoom,weaponSpec,cancelReload,pickup,muzzle,muzzleBlocked,resetTrigger} from '../weapons.js'
import {unterTypen,unterVorrat,unterWahl,unterStatus,ausgabe} from '../unterlauf.js'
import {neuAntreten} from '../training.js'
import {naechste} from '../streuung.js'

const ids=['carbine','sg550','akm'],module=['werfer','repetier','automatik']
function rig(id='sg550',hz=120){
 const s=newGame(false,'tower'),w=s.w,events=[],dt=1/hz
 s.t=5;s.startSide='pistol';s.startGuns=[id,'lever'];s.w.slot=1
 w.slots=[s.startSide,...s.startGuns].map(makeGun)
 const g=current(w)
 function tick(i={},n=1){
  for(let j=0;j<n;j++){s.t+=dt;updateWeapons(s,i,dt,e=>events.push(e))}
 }
 function bis(ziel){
  for(let j=0;j<6*hz&&!ziel();j++)tick()
  assert(ziel(),String(ziel))
 }
 const fertig=()=>bis(()=>!w.install&&!w.switchUnder&&!w.reload&&!w.queuedReload&&s.t>=w.ready)
 function umbauen(c,load){
  assert(commitConfig(w,{...config(g),...c},s.t,()=>{},undefined,load))
  fertig()
 }
 function laden(){tick({reload:true});fertig()}
 function um(){tick({under:true});fertig()}
 function lesen(){
  const v=restore(JSON.stringify(s),s.op)
  assert(v,'Stand '+JSON.stringify({t:s.t,r:w.reload,a:w.install,u:g.under}))
  assert.deepEqual(v.w.slots,w.slots);assert.deepEqual(v.w.underStock,w.underStock)
  return v
 }
 const schüsse=()=>events.filter(e=>e.type==='shot')
 return {s,w,g,tick,bis,fertig,umbauen,laden,um,lesen,schüsse,events,dt}
}
let zahl=0
for(const id of ids)for(const support of module)for(const magazine of ['standard','long','drum']){
 for(const optic of ['iron','holo'])for(const laser of ['none','on'])for(const silencer of [false,true]){
  const {s,g,w,umbauen,um,laden,schüsse,tick}=rig(id)
  const cfg={...config(g),optic,muzzle:silencer?'suppressor':'standard',laser,magazine,support}
  const vor=structuredClone(w)
  assert(planConfig(w,cfg).ok);assert.deepEqual(w,vor)
  umbauen(cfg)
  const m=muzzle(s),main=[g.mag,g.selected,g.reserve,g.fireMode,g.alt]
  assert(!g.under.active);um();assert(g.under.active);assert(muzzle(s).y<m.y)
  if(!g.under.rounds.length)laden()
  const bild=naechste(s)[0]
  tick({fire:true,pressed:true})
  const q=schüsse()[0]
  assert.equal(q.id,support);assert(!q.silencer&&!q.silent);assert.equal(q.carrier,id)
  assert.deepEqual(q.kreis,bild.kreis);assert.deepEqual(main,[g.mag,g.selected,g.reserve,g.fireMode,g.alt])
  assert.deepEqual(config(g),cfg)
  zahl++
 }
}
assert.equal(zahl,216)
for(const id of ['pistol','mp5','pump','gl','lmg','m82','eagle','rotation','rifle','quad','uzi']){
 for(const support of module)assert(!validConfig({id},null,{...config({id}),support}))
}
for(const hz of [30,60,120])for(const support of module){
 const {s,g,w,umbauen,um,laden,tick,bis,lesen,fertig,schüsse,events}=rig('sg550',hz)
 const c={...config(g),support,magazine:'drum',optic:'prism',muzzle:'suppressor',laser:'on',fireMode:'burst'}
 const typ=support==='werfer'?'fire':'explosive'
 assert(commitConfig(w,c,s.t,()=>{},undefined,typ));tick({},3);lesen()
 bis(()=>w.install.locked);lesen();fertig()
 const main=structuredClone([config(g),g.mag,g.reserve,g.stock])
 tick({under:true});tick({},Math.floor(.12*hz));lesen()
 bis(()=>g.under.active);lesen();fertig()
 w.aim=1;assert(zoom(w)<1.3);w.aim=0
 assert.equal(unterTypen(g).length,4)
 tick({reload:true});assert(w.reload)
 tick({under:true});assert(!w.switchUnder)
 const r=w.reload
 for(const [at,a] of r.marks){
  if(a==='ready')break
  bis(()=>s.t+1/hz+1e-7>=r.start+at);lesen();tick();lesen()
 }
 fertig()
 assert.equal(cartridge(w,g),typ)
 const n=g.under.rounds.length
 tick({fire:true},hz*2)
 assert.equal(schüsse().length,support==='automatik'?n:1)
 assert(g.under.active);assert.deepEqual(main,[config(g),g.mag,g.reserve,g.stock]);lesen()
 if(support==='repetier'){
  assert.equal(events.filter(e=>e.type==='case').length,1)
  tick();tick({fire:true});assert.equal(schüsse().length,2);lesen()
  tick({},hz)
 }
 tick();tick({fire:true},hz)
 assert.equal(schüsse().length,n);assert(g.under.active)
 resetTrigger(w);assert(g.under.active)
 assert(select(w,2,s.t));tick({},hz);assert(select(w,1,s.t));tick({},hz);assert(g.under.active);lesen()
 tick({under:true,fire:true,pressed:true});tick({fire:true},hz);assert(!g.under.active)
 assert.equal(g.mag,main[1]);tick();tick({fire:true});tick({},hz)
 assert.equal(g.mag,main[1]-3);assert.equal(g.fireMode,'burst')
}
{
 const {s,w,g,tick,umbauen,um,laden,bis,lesen,fertig,schüsse}=rig()
 for(const support of ['vertical','angled','schraeg','kurz','werfer','automatik','repetier','none']){
  umbauen({support});assert.equal(!!g.under,module.includes(support));lesen()
 }
 for(let i=0;i<3;i++)for(const support of module){
  umbauen({support});um();laden();lesen()
  for(const k of unterTypen(g)){
   assert(unterWahl(w,k));laden();lesen()
   const stand=structuredClone(g.under)
   umbauen({magazine:g.magazine==='drum'?'long':'drum'})
   assert.deepEqual(g.under,stand)
  }
  umbauen({support:'none'});assert.deepEqual(w.underStock,ausgabe())
 }
 umbauen({support:'repetier'});um()
 tick({reload:true});tick({},88);assert.equal(g.under.rounds.length,0)
 cancelReload(w);assert.equal(unterVorrat(w,g),14)
 tick({reload:true});bis(()=>g.under.rounds.length===1);cancelReload(w)
 assert.equal(unterVorrat(w,g),13)
 unterWahl(w,'slug');laden()
 assert.deepEqual(g.under.rounds,['slug','slug','normal'])
 assert(unterWahl(w,'dragon'));laden()
 assert.deepEqual(g.under.rounds,['dragon','slug','normal'])
 assert.equal(unterVorrat(w,g,'slug'),11);assert.equal(unterVorrat(w,g,'dragon'),11)
 const abgelegt=pickup(w,makeGun('akm'),s.t);assert.equal(abgelegt,g)
 tick({},140);pickup(w,abgelegt,s.t);tick({},140);lesen()
 assert(g.under.active)
 tick({fire:true});tick({},69);tick({reload:true});tick({},10);tick({fire:true});tick({},32)
 assert.equal(schüsse().length,2)
 assert.equal(schüsse()[1].load,'slug')
 assert.equal(g.under.rounds.length,1)
 tick({},90);fertig()
 const x=structuredClone(s)
 for(const f of [q=>q.w.underStock.schrot.normal=14,q=>current(q.w).under.rounds.push('fire'),q=>current(q.w).under.ready+=40,
  q=>delete current(q.w).under,q=>q.w.underStock.schrot.normal=-1,q=>current(q.w).under.active=2]){
  const y=structuredClone(x);f(y);assert.equal(restore(JSON.stringify(y),y.op),null,String(f))
 }
}
{
 const {s,g,w,umbauen,tick,bis,um,lesen,fertig}=rig()
 umbauen({support:'werfer',fireMode:'burst'})
 tick({fire:true});assert.equal(w.burst,2)
 tick({fire:true,under:true});tick({fire:true},120);assert(g.under.active);assert.equal(g.mag,19)
 assert.equal(g.under.rounds.length,1)
 tick();tick({fire:true});assert(!g.under.rounds.length)
 tick();um();assert(!g.under.active);tick({},120);um();tick({reload:true})
 bis(()=>w.reload?.at===2)
 const v=lesen();assert(!current(v.w).under.spent)
 for(let i=0;i<240;i++){v.t+=1/120;updateWeapons(v,{},1/120)}
 fertig();assert.deepEqual(v.w.underStock,w.underStock);assert.deepEqual(current(v.w).under,g.under)
}
{
 const s=newGame(true)
 const dt=1/120,tick=(i={},n=1)=>{while(n--)step(s,i,dt)}
 pickup(s.w,'sg550',0);tick({},90)
 const g=current(s.w)
 assert(commitConfig(s.w,{...config(g),optic:'holo',support:'werfer',fireMode:'burst',muzzle:'suppressor',magazine:'drum',laser:'on'},s.t,()=>{},undefined,'fire'))
 tick({},200);tick({under:true});tick({},55);tick({reload:true});tick({},230)
 assert.equal(unterStatus(s.w,g),'Werfer · Brand · 1 / 11')
 tick({fire:true,pressed:true});tick({},80)
 assert(g.under.active);assert.equal(g.under.rounds.length,0)
 const v=neuAntreten(newGame(true),s)
 assert.deepEqual(v.w.underStock,s.w.underStock);assert(current(v.w).under.active)
}
// Eigene Ausrüstung nach der Ausgabe in jedem der zwölf Kampagnenkapitel.
for(let n=1;n<=12;n++){
 const id=ids[(n-1)%3],support=module[Math.floor((n-1)/3)%3]
 setKit(id,'pump',false,'eagle')
 const s=fresh('swiss'+String(n).padStart(2,'0')),w=s.w,g=current(w)
 assert.equal(g.id,id);assert(lesen(JSON.stringify(s)))
 function weiter(input,anzahl){
  for(let i=0;i<anzahl;i++){s.t+=1/120;updateWeapons(s,i?{}:input,1/120)}
 }
 weiter({},120)
 const sorte=support==='werfer'?'fire':'explosive'
 assert(commitConfig(w,{...config(g),magazine:'drum',support},s.t,()=>{},undefined,sorte))
 weiter({},260);weiter({under:true},60);weiter({reload:true},300)
 const v=lesen(JSON.stringify(s))
 assert(v,s.op);assert(current(v.w).under.active)
 assert.equal(current(v.w).under.rounds[0],sorte)
 assert.equal(current(v.w).magazine,'drum')
 assert.deepEqual(current(v.w),g);assert.deepEqual(v.w.underStock,w.underStock)
}
// Die Papierrolle im südlichen Lager endet bei 1,38 m, zwischen den beiden Achsen.
for(const id of ids)for(const support of module){
 const s=newGame(),w=s.w,g=makeGun(id)
 w.slots[1]=g;w.slot=1;s.t=5
 assert(commitConfig(w,{...config(g),support,magazine:'drum',laser:'on',muzzle:'suppressor'},s.t))
 function ticks(n,i={}){for(let j=0;j<n;j++){s.t+=1/120;updateWeapons(s,i,1/120)}}
 ticks(220)
 Object.assign(s.p,{eye:1.49,yaw:0,pitch:0,x:3.56,z:93.65})
 for(const lean of [-.18,0,.18]){
  s.p.lean=lean;w.aim=1
  assert(!muzzleBlocked(s,'R'))
  ticks(1,{under:true});ticks(88,{aim:true})
  if(!g.under.rounds.length){ticks(1,{reload:true});ticks(320,{aim:true})}
  assert(muzzleBlocked(s,'R'))
  const alt=structuredClone(g.under.rounds)
  ticks(1,{aim:true,pressed:true,fire:true});ticks(25,{aim:true,fire:true})
  assert.deepEqual(g.under.rounds,alt);assert.equal(w.serial,0)
  ticks(1,{under:true});ticks(90,{aim:true})
 }
}
for(const delay of [12,42]){
 const {g,w,s,umbauen,um,laden,tick,lesen,events}=rig()
 umbauen({support:'repetier'});um();laden()
 tick({fire:true});tick({},delay)
 select(w,2,s.t);tick({},150);lesen()
 const zeit=g.under.pause-g.under.pump
 assert(Math.abs(zeit-delay/120)<.001)
 select(w,1,s.t);tick({},150);lesen()
 assert.equal(events.filter(e=>e.type==='case').length,1)
 assert.equal(g.under.pump,null)
}
for(const support of module)for(const danach of [false,true]){
 const {g,w,s,umbauen,um,tick,lesen,bis}=rig()
 umbauen({support},support==='werfer'?'fire':'slug');um()
 const menge=unterVorrat(w,g)
 tick({reload:true})
 const r=w.reload,at=r.marks.find(([,k])=>k==='underInsert'||k==='underMag')[0]
 bis(()=>s.t+1/120+1e-7>=r.start+at)
 if(danach)tick()
 const v=lesen()
 cancelReload(w);cancelReload(v.w)
 assert.equal(unterVorrat(w,g),menge-(danach?{automatik:4,repetier:1,werfer:0}[support]:0))
 assert.deepEqual(v.w.underStock,w.underStock);assert.deepEqual(current(v.w),g)
 const alt=structuredClone(w.underStock)
 tick({reload:true});tick({},340)
 assert(g.under.active);assert.equal(unterVorrat(w,g),menge-{automatik:4,repetier:3,werfer:0}[support])
 assert(unterVorrat(w,g)<=unterVorrat({underStock:alt},g));lesen()
 tick({reload:true});assert(!w.reload)
}
console.log('27 Brüstungsproben, Pausen vor und nach dem Pumpauswurf und sechs Ladeabbrüche bestanden.')
console.log(zahl,'Kombinationen, 30/60/120 Hz, Ladegrenzen, Abbruch, Trägerwechsel, Sorten und 12 Kapitel geprüft.')

// Das kurze SIG übernimmt alle vier Module samt getrenntem Vorrat.
for(const support of [...module,'flamme']){
 const {g,w,umbauen,um,laden,lesen,tick,fertig,schüsse}=rig('sg553')
 umbauen({support,gehaeuse:'frei29b'})
 const vor=[g.mag,g.reserve,g.selected]
 um()
 if(!g.under.rounds.length)laden()
 lesen()
 const gesamt=g.under.rounds.length+unterVorrat(w,g)
 tick({pressed:true,fire:true})
 for(let j=0;j<120&&!schüsse().length;j++)tick({fire:true})
 assert.equal(schüsse()[0]?.carrier,'sg553',support)
 assert.equal(schüsse()[0]?.id,support)
 tick({},240);fertig();lesen()
 assert.deepEqual([g.mag,g.reserve,g.selected],vor)
 assert.equal(g.under.rounds.length+unterVorrat(w,g),gesamt-schüsse().length)
 um();umbauen({support:'none'});lesen()
 assert(!g.under)
}
for(const [id,magazine] of [['sg553','twin'],['sg550','coupled']]){
 const c={...config({id}),magazine,support:'flamme'}
 assert(!validConfig({id},null,c))
 assert(validConfig({id},null,{...c,support:'werfer'}))
}

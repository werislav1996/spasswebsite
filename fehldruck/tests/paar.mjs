import {teilwahl} from './teilwahl.mjs'
// Die gleiche 120-Hz-Uhr wie im Spiel. Keine Abhängigkeit von einer WebGL-Szene.
import assert from 'node:assert/strict'
import {GUNS,VARIANTS,makeGun,createWeapons,current,weaponSpec,commitConfig,
        updateWeapons,pickup,select,applyDefault,fitVariant,cancelReload,muzzle,muzzleBlocked,laserRay,zoom,supplies} from '../weapons.js'
import {sperrgrund,klappbar,config,validConfig,setConfig,upgradeGun,groups,slotIndex,slotNumber,fitsSlot,targetSlot,canPair} from '../ausruestung.js'
import {newGame} from '../mission.js'
import {restore} from '../save.js'
import {stand,eyes,vec,wall} from '../space.js'
const dt=1/120
const anzahl=g=>g.mag+g.left+g.reserve+(g.zweitMag??0)
// Eine gemischte Trommel oder zwei unterschiedlich bestückte Schächte
// ziehen auch aus den Reserven der jeweils gewählten Sondermunition.
const gesamt=g=>anzahl(g)+Object.values(g.stock??{}).reduce((summe,n)=>summe+n,0)
const schuss=e=>e.type==='shot'
function pruefstand(id='pistol',welt=false){
 // Die Zielmarkierung braucht eine freie Sichtlinie unter offenem Himmel.
 const s=id==='alpenblick'?newGame('schwer'):welt?newGame():{p:{x:0,y:0,z:0,pitch:0,yaw:0,eye:1.65,speed:0,ground:true},w:createWeapons()}
 s.t=s.uiTime=3
 const {w}=s
 if(id!=='pistol')pickup(w,makeGun(id),2)
 const g=current(w),protokoll=[]
 const emit=e=>protokoll.push(e)
 const weiter=(n=1,i={})=>{
  for(let j=0;j<n;j++){s.t+=dt;s.uiTime=s.t;updateWeapons(s,i,dt,emit)}
 }
 const uebernehmen=q=>commitConfig(w,{...config(g),...q},s.t,emit)
 const montieren=q=>{
  assert(uebernehmen(q),id+' Umbau '+JSON.stringify(q))
  weiter(160)
  assert(!w.install)
 }
 weiter()
 return {s,w,g,protokoll,weiter,uebernehmen,montieren,schuesse:()=>protokoll.filter(schuss)}
}

// Die Menüs liefern zulässige Kombinationen und schliessen Integralteile
// aus. Jede tatsächlich auswählbare Kombination läuft durch die Mechanik.
// --teil=1/6 bis --teil=6/6 verteilt das vollständige Kreuzprodukt auf
// mehrere Prozesse. Ohne Argument werden alle Kombinationen geprüft.
const [teil,von]=(process.argv[2]??'--teil=1/1').replace(/^--teil=/,'').split('/').map(Number)
assert(Number.isInteger(teil)&&Number.isInteger(von)&&teil>=1&&teil<=von)
let kombinationen=0
for(const id of Object.keys(GUNS).filter(k=>k!=='dual')){
 const varianten=[null,...Object.keys(VARIANTS).filter(k=>VARIANTS[k].id===id)]
 for(const v of varianten){
  const g=makeGun(id),optionen=groups(g,v)
  if(['match','kurier','sturm'].includes(v)||id==='vss')assert(!optionen.some(r=>r.key==='muzzle'))
  for(const {key,options} of optionen){
   assert(options.length>1)
   assert.notEqual(key,'daempfer')
   assert.notEqual(key,'silencer')
   assert(options.some(q=>!q.disabled))
  }
  for(const c of teilwahl(config(g,v),optionen,teil,von)){
   if(sperrgrund(id,c)||c.geklappt&&!klappbar(c.schaft)){assert(!validConfig(g,v,c));continue}
   const r=pruefstand(id);r.w.variant=v
   assert(validConfig(r.g,v,c))
   const start=gesamt(r.g)
   assert(commitConfig(r.w,c,r.s.t))
   r.weiter(Math.max(150,Math.ceil((r.w.install?.duration??0)/dt)+1))
   // Die Kammer- oder Magazinbelegung startet nach dem Einbau einen
   // eigenen Ladevorgang. Erst nach dem Verriegeln abdrücken.
   if(r.w.reload){
    r.weiter(Math.ceil(r.w.reload.duration/dt)+1)
    assert(!r.w.reload,id+' Ladevorgang nach Einbau')
   }
   assert.deepEqual(config(r.g),c)
   assert.equal(gesamt(r.g),start,id+' Gesamtvorrat nach Umbau')
   const laden=structuredClone(r.g)
   assert.deepEqual(JSON.parse(JSON.stringify(laden)),laden)
   assert(weaponSpec(r.w).ads>0)
   if(id==='alpenblick'){
    // Ein kurzer Druck ohne abgeschlossene Zielerfassung verbraucht nichts.
    r.weiter(1,{pressed:true,fire:true})
    r.weiter(40)
    assert.equal(r.schuesse().length,0,id+' kurzer Druck')
    assert.equal(r.g.mag,laden.mag)
    r.weiter(1,{pressed:true,fire:true})
    r.weiter(157,{fire:true})
    assert(r.w.punkt142?.fest,id+' bestätigt')
    assert.equal(r.schuesse().length,0,id+' erst beim Loslassen')
    assert.equal(r.g.mag,laden.mag)
   }
   else if(id==='gotthard')r.weiter(70,{fire:true})
   else if(id==='saw')r.weiter(38,{fire:true})
   else if(id==='compound')r.weiter(62,{fire:true,pressed:true})
   else if(id==='gatling')r.weiter(50,{fire:true})
   else if(id==='flamer')r.weiter(13,{fire:true})
   else r.weiter(1,{pressed:true})
   r.weiter(40)
   const a=r.schuesse()[0]
   if(id==='alpenblick')assert.equal(r.g.mag,laden.mag-1,id+' bestätigte Markierung')
   assert(a,id+' fehlender Schuss')
   assert.equal(a.owner,'player')
   for(const key of Object.keys(c))assert.equal(key==='carrier'?a.shieldCarrier??'factory':a[key],c[key],id+' '+key)
   assert.equal(a.silencer,['suppressor','duplex'].includes(c.muzzle)||['sdShort','sd','sdLong','sdHeavy'].includes(c.barrel))
   assert.equal(a.carrier,undefined)
   if(id==='gatling')assert(Number.isInteger(a.rotorIndex)&&a.rotorIndex>=0&&a.rotorIndex<=5)
   assert.equal(a.variant,v)
   assert(Math.abs(Math.hypot(...Object.values(a.direction))-1)<1e-7)
   kombinationen++
  }
  for(const bad of [{laser:'ja'},{silencer:0},{akimbo:0},{grip:'invalid'},{magazine:7},{support:'soft'},{extra:1},{fireMode:'Dauer'},{optic:'dot2'},{zoom:2}]){
   const c={...config(g),...bad}
   assert(!validConfig(g,v,c))
   const w=createWeapons()
   w.slots[0]=makeGun(id);w.variant=v
   const vorher=structuredClone(w)
   assert(!commitConfig(w,c,2));assert.deepEqual(w,vorher)
  }
 }
}
for(const [id,v] of [['mp','kurier'],['pistol','match'],['carbine','sturm']]){
 const g=makeGun(id)
 const c=config(g,v)
 assert(!validConfig(g,v,{...c,silencer:true}))
 assert(!validConfig(g,v,{...c,muzzle:'standard'}))
 assert(!groups(g,v).some(row=>row.key==='muzzle'||row.key==='silencer'))
}
{
 const s=newGame(),g=s.items.mp
 setConfig(g,{...config(g),muzzle:'suppressor',optic:'holo'})
 const vorher=structuredClone(g)
 assert(fitVariant(s.w,'kurier',s))
 assert.deepEqual(g,{...vorher,silencer:true,muzzle:'suppressor'})
 assert(restore(JSON.stringify(s)),'Kurier belegt die Mündung auch an der abgelegten Lettern')
}
assert(!validConfig({id:'mp'},'prisma',config({id:'mp'})))
assert(!validConfig({id:'mp'},'constructor',config({id:'mp'})))
assert(!validConfig({id:'mp'},['kurier'],config({id:'mp',silencer:true})))
assert(!validConfig({id:'dual'},null,config({id:'dual'})))
const neuePaare=['p210','p90','vector','bizon','ppsh','thompson','mp40','c96','vp9','cop357','gyrojet','calico','chronos','shockwave','sw500','rhino','lemat','double','w1887','hs10','p08','saa','m1911','m92','mac10','vz61','rsh12','judge','alien','axe','af2011']
const taktisch=['hornisse','murmeltier','alpenblick']
const nurSeite=['chronos','tomahawk','pistol','compact','taser','revolver','eagle','g18','b93','c96','sw500','p08','saa','m1911','vp9','m92','rhino','p210','cop357','lemat','gyrojet','calico','throwing','blade','rsh12','judge','alien','af2011']
const mp=['mp','mp5','uzi','mp7','fmg9','mp9','p90','vector','bizon','ppsh','thompson','mp40','mac10','vz61']
for(const id of Object.keys(GUNS)){
 assert.equal(canPair(id),['pistol','compact','revolver','mp','mp5','uzi','eagle','g18','b93','mp7','fmg9','mp9',...neuePaare].includes(id))
 assert.equal(fitsSlot(id,0),nurSeite.includes(id)||mp.includes(id))
 assert.equal(fitsSlot(id,2),id!=='dual'&&!nurSeite.includes(id))
 assert.equal(fitsSlot(id,1),fitsSlot(id,2))
 assert.equal(fitsSlot(id,3),taktisch.includes(id))
}
for(const i of [1,2,3])assert.equal(slotNumber(slotIndex(i)),i)
assert(!fitsSlot('unknown',1))
{
 const w=createWeapons()
 assert.equal(targetSlot(w,'mp'),1)
 assert.equal(targetSlot(w,'mp',2),2)
 pickup(w,makeGun('rocket'),0)
 assert.equal(targetSlot(w,'mp',0),2)
 pickup(w,makeGun('gl'),0)
 assert.equal(targetSlot(w,'mp5',0),0)
 const begin=w.slots.map(anzahl)
 supplies(w)
 assert.deepEqual(w.slots.slice(1).map(anzahl),begin.slice(1),'Keine Werfermunition aus Kisten')
}

// Bei 69 Prozent des Montagegriffs rastet links das echte Magazin ein.
// Die verschiedenen Ladevarianten sind auch beim Rücktausch unterscheidbar.
for(const id of ['pistol','mp','mp5','uzi','compact','revolver','eagle']){
 const r=pruefstand(id,id==='pistol'),{g,w}=r,cap=GUNS[id].cap
 Object.assign(g,{mag:Math.min(cap,7),reserve:cap+5})
 const rechts=g.mag
 const q={...config(g),akimbo:true}
 assert(r.uebernehmen(q))
 const beginn=structuredClone(w)
 assert(!r.uebernehmen(q));assert.deepEqual(w,beginn)
 r.weiter(Math.floor(.69*w.install.duration/dt))
 assert.deepEqual([g.mag,g.left,g.reserve],[rechts,0,cap+5])
 assert(!g.leftLoaded)
 if(id==='pistol')assert(restore(JSON.stringify(r.s)),'Vor erstem Einrasten fortsetzbar')
 r.weiter()
 assert.deepEqual([g.mag,g.left,g.reserve],[rechts,cap,5])
 assert(g.leftLoaded)
 if(id==='pistol')assert(restore(JSON.stringify(r.s)),'Nach Einrasten fortsetzbar')
 r.weiter(80)
 r.weiter(1,{inspect:true});r.weiter(330)
 assert.deepEqual(r.protokoll.filter(e=>e.inspection).map(e=>e.hand),['R','L','R'])
 for(let j=0;j<3;j++){r.weiter(1,{pressed:true});r.weiter(58)}
 assert.deepEqual(r.schuesse().map(a=>a.hand),['R','L','R'])
 assert.deepEqual([g.mag,g.left,g.reserve],[rechts-2,cap-1,5])
 assert.equal(anzahl(g),rechts+cap+2)
 if(id==='pistol')assert.deepEqual([g.mag,g.left,g.reserve],[5,11,5])
 r.montieren({akimbo:false})
 assert.equal(g.left,cap-1)
 r.montieren({akimbo:true})
 const vor=structuredClone(g)
 // Auch ein existierendes Paar auf einem MP-Hauptplatz muss zurückkehren.
 const wechsel=w.slot===0?'taser':'rocket',ziel=w.slot
 if(ziel){
  while(w.slots.includes(null))pickup(w,makeGun('bow'),r.s.t)
  select(w,ziel,r.s.t)
 }
 const alt=pickup(w,makeGun(wechsel),r.s.t,ziel)
 assert.deepEqual(alt,vor)
 assert.equal(current(w).id,wechsel)
 const weg=pickup(w,alt,r.s.t,ziel)
 assert.equal(weg.id,wechsel)
 assert.deepEqual(current(w),vor)
 assert(select(w,ziel,r.s.t))
 assert.deepEqual(current(w),vor)
}
for(const id of ['pistol','mp5','revolver','eagle']){
 const r=pruefstand(id),{g,w}=r
 g.mag=0;g.reserve=1
 r.montieren({akimbo:true})
 assert.deepEqual([g.mag,g.left,g.reserve],[0,1,0])
 r.montieren({akimbo:false})
 r.weiter(1,{reload:true})
 assert(w.reload)
 r.weiter(280)
 assert.deepEqual([g.mag,g.left,g.reserve],[1,0,0])
 g.reserve=7
 r.montieren({akimbo:true})
 assert.deepEqual([g.mag,g.left,g.reserve],[1,0,7])
 r.weiter(1,{pressed:true})
 assert.equal(r.schuesse()[0].hand,'R')
 g.reserve=0
 r.weiter(90)
 r.weiter(1,{pressed:true})
 assert(!w.reload && r.schuesse().length===1)
}
{
 const r=pruefstand('mp5'),{w,g}=r
 const preset={...config(g),optic:'holo',laser:'on',fireMode:'single',muzzle:'suppressor',akimbo:true}
 w.mods={mp5:{config:structuredClone(preset)}}
 applyDefault(w,g)
 assert.equal(g.left,0)
 r.weiter(105)
 assert.equal(g.left,30)
 r.montieren({akimbo:false})
 assert.equal(g.optic,'holo')
 const before=structuredClone(config(g))
 r.weiter(1,{alt:true});r.weiter(22)
 assert.deepEqual(config(g),{...before,fireMode:'auto'})
 assert.deepEqual(w.mods.mp5.config,preset)
 r.weiter(1,{pressed:true});r.weiter(55)
 const erste=structuredClone(r.schuesse()[0])
 r.montieren({laser:'none',muzzle:'standard',optic:'iron'})
 assert.deepEqual(r.schuesse()[0],erste)
 assert.equal(erste.laser,'on');assert(erste.silent)
}
for(const id of ['carbine','sg550','akm']){
 const r=pruefstand(id)
 r.montieren({optic:'prism'})
 r.weiter(90,{aim:true})
 assert.equal(zoom(r.w),4)
 r.montieren({optic:'holo'})
 r.weiter(90,{aim:true});assert.equal(zoom(r.w),1)
}
{
 const r=pruefstand('m82')
 r.weiter(98,{aim:true});assert.equal(zoom(r.w),4)
 r.weiter(1,{alt:true,aim:true});r.weiter(75,{aim:true})
 assert.equal(zoom(r.w),8);assert.equal(r.w.focus,1)
 r.weiter(1,{pressed:true,aim:true});r.weiter(91,{aim:true})
 assert.equal(r.protokoll.filter(e=>e.type==='case').length,1)
 assert.deepEqual(r.protokoll.filter(e=>e.type==='mechanic'&&e.action.startsWith('bolt')).map(e=>e.action),['boltBack','boltForward'])
}
{
 const hip=pruefstand('mp5'),licht=pruefstand('mp5')
 licht.montieren({laser:'on',muzzle:'suppressor'})
 for(const r of [hip,licht])r.weiter(1,{pressed:true})
 assert(licht.schuesse()[0].spread<hip.schuesse()[0].spread)
 assert(licht.schuesse()[0].origin.z<hip.schuesse()[0].origin.z)
 assert(!hip.schuesse()[0].silent&&licht.schuesse()[0].silent)
 const ray=laserRay(licht.s)
 assert(ray.origin.z>muzzle(licht.s).z&&ray.origin.x<muzzle(licht.s).x)
}
// Der reale westliche Rahmen der Logentür blockiert nur die linke Mündung.
{
 const r=pruefstand('pistol',true),{s,g}=r
 Object.assign(s.p,{x:8.14,y:0,z:60,yaw:0,pitch:0,eye:1.65})
 assert(stand(s,s.p.x,0,s.p.z))
 assert(!wall(s,eyes(s.p),vec(0),2).body)
 r.montieren({akimbo:true})
 assert(muzzleBlocked(s,'L'));assert(!muzzleBlocked(s,'R'))
 g.turn='L'
 r.weiter(1,{pressed:true})
 assert.equal(r.schuesse()[0].hand,'R')
 assert.deepEqual([g.mag,g.left],[11,12])
}

{
 const r=pruefstand('mp',true),{s,g}=r
 Object.assign(s.p,{x:8.14,y:0,z:60,yaw:0,pitch:0,eye:1.65})
 r.montieren({akimbo:true,fireMode:'burst'})
 assert(muzzleBlocked(s,'L'));assert(!muzzleBlocked(s,'R'))
 r.weiter(1,{pressed:true});r.weiter(80)
 assert.deepEqual(r.schuesse().map(e=>e.hand),['R','R','R'])
 assert.deepEqual([g.mag,g.left],[27,30])
 assert(!r.protokoll.some(e=>e.text==='Mündung versperrt'))
}
// Bei Doppelführung jede Entnahme, jeden Auswurf und beide Ladesperren
// einzeln unterbrechen. Zählen dürfen nur bereits verriegelte Magazine.
let schnitte=0
for(const id of ['pistol','mp','mp5','uzi','compact','revolver','eagle']){
 for(const [rechts,links] of [[0,1],[1,0],[1,2],[0,0],[GUNS[id].cap,0]]){
  function start(){
   const r=pruefstand(id)
   r.montieren({akimbo:true})
   Object.assign(r.g,{mag:rechts,left:links,reserve:GUNS[id].cap*2})
   if(id==='revolver'){r.g.spent=6-rechts;r.g.leftSpent=6-links}
   r.weiter(1,{reload:true})
   return r
  }
  const probe=start()
  assert.deepEqual(probe.w.reload.hands,rechts===GUNS[id].cap?['L']:rechts&&!links?['L','R']:['R','L'])
  for(const [t] of probe.w.reload.marks)for(const offset of [-1,1]){
   const r=start(),vor=anzahl(r.g)
   r.weiter(Math.floor(t/dt)+offset)
   cancelReload(r.w)
   assert.equal(anzahl(r.g),vor)
   const zwischen=structuredClone(r.g)
   r.weiter(410)
   assert.deepEqual(r.g,zwischen)
   r.weiter(1,{reload:true});r.weiter(465)
   assert.deepEqual([r.g.mag,r.g.left],[GUNS[id].cap,GUNS[id].cap])
   assert.equal(anzahl(r.g),vor)
   if(id==='revolver'){
    assert.equal(r.g.spent+r.g.leftSpent,0)
    assert.equal(r.protokoll.filter(e=>e.type==='case').length,12-rechts-links)
   }
   schnitte++
  }
 }
}
// Identische Impulse pro Weltschritt, einschliesslich 144 Bildern und leerer
// Reserve. Schuss, Auswurf, Streuung und Kontaktpunkte sind bildratenunabhängig.
let folgen=0
for(const id of ['pistol','compact','revolver','mp','mp5','uzi','eagle',...neuePaare])for(const mode of groups(makeGun(id),null).find(a=>a.key==='fireMode')?.options.map(q=>q.value)||[makeGun(id).fireMode]){
 function folge(fps){
  const r=pruefstand(id)
  r.montieren({akimbo:true,fireMode:mode})
  let tick=0
  for(let f=0;f<7*fps;f++)while(tick<Math.floor((f+1)*120/fps)){
    r.weiter(1,{fire:tick<315||tick>760,pressed:tick<315&&tick%47===0,reload:tick===335})
    tick++
  }
  r.weiter(100) // Auch die zuletzt ausgelösten Auswürfe und Salven beenden.
  return {g:r.g,ereignisse:r.protokoll}
 }
 const normal=folge(120)
 for(const fps of [30,60,144])assert.deepEqual(folge(fps),normal,id+' '+mode+' bei '+fps)
 const abgaben=normal.ereignisse.filter(schuss)
 assert(abgaben.some(a=>a.hand==='L')&&abgaben.some(a=>a.hand==='R'))
 // Die AF2011 zählt einen Abzug pro Hand, verschiesst aber zwei Patronen.
 assert.equal(normal.g.count*(id==='af2011'?2:1),abgaben.length,id)
 const ausgeworfen=normal.ereignisse.filter(e=>e.type==='case').length
 if(['rsh12','judge','sw500','rhino','lemat','cop357','double'].includes(id))assert.equal(ausgeworfen+normal.g.spent+normal.g.leftSpent,abgaben.reduce((n,q)=>n+(q.id==='double'&&q.alt?2:1),0),id)
 else if(id==='gyrojet')assert.equal(ausgeworfen,0)
 else if(!['revolver','saa'].includes(id))assert.equal(ausgeworfen,abgaben.length,id)
 folgen++
}
for(const [id,alt,links,akimbo,modus] of [
 ['dual',false,0,true,'single'],['pistol',true,4,false,'single'],['compact',true,0,false,'burst'],
 ['mp',true,0,false,'burst'],['carbine',true,0,false,'auto'],['rifle',true,0,false,'single']]){
 const g=upgradeGun({id,alt,left:links,silencer:id==='dual',fireAt:1},false,id==='pistol')
 assert.equal(g.akimbo,akimbo)
 assert.equal(g.fireMode,modus)
 assert.equal(g.leftLoaded,['dual','pistol'].includes(id))
 assert.equal(g.silencer,id==='pistol'||id==='dual')
 assert.equal(g.zoom,+(id==='rifle'))
}
console.log(kombinationen+' legale Ausrüstungen, '+schnitte+' Abbrüche, '+folgen+' Paarfolgen in 30/60/120/144 Hz, Türrahmen, Archiv und Ladungsbilanz geprüft.')

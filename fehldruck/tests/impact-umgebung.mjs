// A09 · Echte Stadtgeometrie, Schuss, Granatenflug, Weltschritte und Laden.
import './swiss-three.mjs'
import assert from 'node:assert/strict'
const {newGame}=await import('../mission.js')
const {allEditions}=await import('../extras.js')
const {breakables,solids}=await import('../layout.js')
const {karte}=await import('../swiss-karte.js')
const {oeffnen,türziel,tueren}=await import('../swiss-wege.js')
const {lesen}=await import('../swiss-lauf.js')
const {eyes,face,dist,clear,stand,wall,move,obstacle}=await import('../space.js')
const {impact,blastDamage,moveBolts,updateEinrichtung}=await import('../environment.js')
const {fly,shot}=await import('../combat.js')
const {restore}=await import('../save.js')
const {brandpunkt,branddauer}=await import('../brandstellen.js')

const dt=1/120,leise=()=>{},near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' ≠ '+b)
const buch=s=>s.sw?lesen(JSON.stringify(s)):restore(JSON.stringify(s),s.op)
const geladen=s=>{const q=buch(s);assert(q,'Kontrollpunkt '+s.op);assert.deepEqual(q.damage,s.damage);return q}
const teil=(s,id)=>(s.op?allEditions[s.op].breakables:breakables).find(b=>b.damageId===id)
function hochhaus(){
 const s=newGame(false,'tower')
 s.t=s.uiTime=20;s.stage=s.checkpoint=3
 // Der Kontrollpunkt nach der Aufzugfahrt setzt Ausweis und Originalband voraus.
 Object.assign(s.flags,{ausweis:true,negativ:true,lift:true,riding:true,warnLeft:true,warnRight:true})
 Object.assign(s,{openAt:18,liftExitAt:18.55})
 Object.assign(s.p,{x:25.1,y:10,z:5.915})
 assert(stand(s,s.p.x,10,s.p.z))
 return s
}
function schuss(s,p,id,emit=leise){
 const origin=eyes(s.p)
 shot(s,{id,pellets:1,origin,yaw:face(origin,p),pitch:Math.atan2(p.y-origin.y,dist(origin,p)),damage:37,seed:123,spread:0,range:55},emit)
}
function zeit(s,n,emit=leise){
 for(let k=0;k<n;k++){
  s.t+=dt;s.uiTime=s.t;moveBolts(s);updateEinrichtung(s,dt,emit)
 }
}
{
 const s=hochhaus(),g=teil(s,'sprung-20'),e=s.enemies.find(e=>e.group===3&&e.home.x===23)
 const hp=e.hp
 const front={x:24.7,y:11.25,z:g.z},dir={x:-1,y:0,z:0}
 const treffer=()=>wall(s,front,dir,2)
 assert.equal(treffer().body,g)
 impact(s,treffer(),{id:'ashtray'},leise)
 const schaden=s.damage[g.damageId]
 assert.equal(schaden.level,0)
 assert(schaden.v<0&&Math.abs(schaden.u)<.01)
 assert.equal(treffer().body,g)
 assert(!stand(geladen(s),g.x,10,g.z))
 Object.assign(e,{x:21.9,y:10,z:g.z,state:'idle'})
 Object.assign(s.p,{x:34,z:16})
 const bombe=()=>{
  s.projectiles=[{item:'grenade',x:front.x,y:10.15,z:g.z,vx:0,vy:0,vz:0,bounces:2,born:s.t-2.2}]
  fly(s,dt,leise)
 }
 // Die Fensterscheibe schützt Wache und Tisch bis zum Ende dieser Druckwelle.
 bombe()
 assert.equal(s.damage[g.damageId].level,1)
 assert.equal(e.hp,hp);assert(!s.damage['tisch-20'])
 assert(!treffer().body)
 for(const radius of [.31,.334]){
  const p={x:24.45,y:10,z:g.z}
  for(let j=0;j<45;j++)move(s,p,-.04,0,radius)
  assert(p.x<23)
  assert(!stand(s,g.x,10,g.back,radius))
 }
 zeit(s,45)
 bombe()
 assert(e.hp<hp);assert.equal(s.damage['tisch-20'].level,1)
}
{
 const s=hochhaus(),b=teil(s,'tisch-20'),id=b.damageId
 Object.assign(s.p,{x:21.75,z:5.4})
 impact(s,{body:b,at:{x:21.74,y:b.high,z:b.z}},{id:'bow'},leise)
 assert.equal(s.bolts.length,1)
 const pos={x:b.x,y:b.high-.07,z:b.back}
 schuss(s,pos,'rifle')
 assert.equal(s.damage[id].level,1)
 zeit(s,19)
 assert(s.bolts[0].loose)
 assert(s.damage[id+'-flasche'].y<b.high+.17)
 const neu=geladen(s)
 zeit(s,139);zeit(neu,139)
 assert.deepEqual(s.damage,neu.damage);assert.deepEqual(s.bolts,neu.bolts)
 assert(!s.bolts[0].loose);assert(s.bolts[0].y>10&&s.bolts[0].y<10.08)
 assert.equal(s.damage[id+'-flasche'].level,2)
 assert.equal(obstacle(s,teil(s,id+'-flasche')),null)
 const dose=s.damage[id+'-dose']
 assert(dose.rest&&dose.spin>2&&dose.y<10.1)
 const alt=structuredClone(s)
 delete alt.damage[id+'-dose'];delete alt.damage[id+'-flasche']
 const altstand=geladen(alt)
 for(const k of ['-dose','-flasche'])assert.equal(obstacle(altstand,teil(s,id+k)),null)
 const v=obstacle(s,b),blick=y=>clear(s,{x:v.x,y,z:v.back-.2},{x:v.x,y,z:v.front+.2})
 assert(stand(s,b.x,10,b.z)&&!stand(s,v.x,10,v.z))
 assert(!blick(v.high-.03)&&blick(v.high+.03))
 assert(geladen(s))
 for(const patch of [{x:1e5},{vx:23},{spin:72},{level:2},{at:s.t+1},{y:null}]){
  const bad=structuredClone(s)
  Object.assign(bad.damage[id+'-dose'],patch)
  assert.equal(buch(bad),null)
 }
}
{
 const s=newGame(),b=teil(s,'redaktionStuhl')
 impact(s,{body:b,at:b},{id:'pistol'},leise)
 zeit(s,49);const a=obstacle(s,b);zeit(s,50);const z=obstacle(s,b)
 assert(z.z>a.z&&z.front<22.61&&s.damage[b.damageId].slide<.65)
 zeit(s,200);assert.deepEqual(obstacle(s,b),z)
 assert.deepEqual(obstacle(geladen(s),b),z)
 const bild=breakables.find(b=>b.kind==='screen')
 const vorher=structuredClone(s.flags)
 impact(s,{body:bild,at:bild},{id:'pistol'},leise)
 assert.equal(obstacle(s,bild).mat,'metal')
 assert.deepEqual(geladen(s).flags,vorher)
 const tor=solids.find(b=>b.gate==='lock')
 impact(s,{body:tor,at:tor},{id:'grenade',staerke:3},leise)
 assert.equal(obstacle(s,tor),tor)
 assert(!tor.damageId&&tor.protectedBy)
}
{
 const s=newGame(false,'port'),m=allEditions.port
 stand(s,s.p.x,s.p.y,s.p.z)
 const b=m.breakables.find(b=>b.kind==='shelf')
 const a={x:b.x,y:1.25,z:b.back-1},q={...a,z:b.front+1}
 assert(!clear(s,a,q)&&!stand(s,b.x,0,b.z))
 const h=wall(s,a,{x:0,y:0,z:1},2)
 assert.equal(h.body,b)
 impact(s,h,{id:'pistol'},leise);assert(!clear(s,a,q))
 impact(s,h,{id:'rifle'},leise);assert(clear(s,a,q)&&stand(s,b.x,0,b.z))
 near(obstacle(geladen(s),b).high,.162)
 const c=teil(s,'port-dose')
 blastDamage(s,{x:c.x,y:c.y+.28,z:c.z+.36},leise,1.2,2)
 zeit(s,240)
 assert(s.damage[c.damageId].rest&&s.damage[c.damageId].spin>0)
 assert(geladen(s))
}
const sturmtueren=karte('swiss04').breakables.filter(b=>b.kind==='sdoor')
assert.equal(sturmtueren.length,2)
for(const b of sturmtueren){
 const s=newGame(false,'swiss04');s.difficulty='normal'
 const d=s.sw.doors[b.door]
 assert(!d.used&&!d.open)
 impact(s,{body:b,at:b},{id:'pistol'},leise)
 assert.equal(obstacle(geladen(s),b),b)
 impact(s,{body:b,at:b},{id:'rifle'},leise)
 assert(d.used&&d.open===1&&d.ziel===1)
 assert.equal(obstacle(s,b),null)
 assert(!oeffnen(s,b.door,leise,'sturm'))
 tueren(s,dt,leise)
 assert.equal(s.sw.breach,0);assert.notEqual(türziel(s)?.extra,b.door)
 const q=geladen(s)
 q.sw.doors[b.door].ziel=0
 assert.equal(buch(q),null)
}
for(const op of [null,'villa']){
 let s=newGame(false,op)
 const id=op?'villaLaster':'annahmePritsche',tank=teil(s,id),p=brandpunkt(tank)
 const src={...p,x:p.x+.6},hit=wall(s,src,{x:-1,y:0,z:0},2)
 assert.equal(hit.body,tank)
 impact(s,hit,{id:'pistol'},leise);assert(!s.damage[id])
 impact(s,hit,{id:'mp',load:'fire'},leise)
 assert.equal(s.damage[id].level,1);s=geladen(s)
 let n=0
 const explosion=e=>{if(e.type==='boom'&&e.id==='wrack')n++}
 s.t=branddauer(tank)-.01;fly(s,dt,explosion);assert.equal(n,0)
 s.t+=.02;fly(s,dt,explosion)
 assert.equal(n,1);assert.equal(s.damage[id].level,2)
 s=geladen(s)
 for(let j=0;j<5;j++){
  blastDamage(s,src,leise,3,3);s.t+=1;fly(s,dt,explosion)
 }
 assert.equal(n,1);assert.equal(obstacle(s,tank),tank)
 if(!op)assert.equal(s.damage.annahmeBallen.level,2)
}
for(const [id,m] of Object.entries({druck:{solids,breakables},...allEditions})){
 const ids=new Set(m.breakables.map(b=>b.damageId))
 assert.equal(ids.size,m.breakables.length,id)
 assert(m.breakables.every(b=>!b.protectedBy),id)
 assert(m.breakables.some(b=>b.kind==='can')&&m.breakables.some(b=>b.kind==='flask'),id)
}
console.log('A09 · Druckwellen, Laufweg, Rahmen, Tisch, Bolzen, Dose, Flasche, Stuhl, Regal, Anzeige, gesicherte Tür, beide Villa-Sturmtüren, zwei Wracks und Kontrollpunkte bestanden.')

// Dieselben Übergänge auch am echten Three.js-Szenengraphen prüfen.
globalThis.document={createElement:()=>({getContext:()=>({})})}
const {pressKit}=await import('../world-ink.js')
const {windowPiece,regalBild}=await import('../world-damage.js')
const {schirm}=await import('../world-arbeitsplatz.js')
const {einrichtungBild}=await import('../world-einrichtung.js')
const {magazin}=await import('../world-verlag.js')
{
 const s=hochhaus(),scene=new THREE.Group(),k=pressKit(scene),bewegung=[]
 const glas=teil(s,'sprung-20'),tisch=teil(s,'tisch-20'),dose=teil(s,'tisch-20-dose')
 const display=allEditions.tower.breakables.find(b=>b.kind==='schirm'&&b.anzeige==='daten')
 const regal=allEditions.tower.breakables.find(b=>b.kind==='shelf')
 assert(windowPiece(k,glas,bewegung))
 schirm(k,display,bewegung)
 regalBild(k,regal,bewegung,()=>magazin(k,regal,'tower'))
 for(const b of [tisch,dose])assert(einrichtungBild(k,b,bewegung))
 k.finish()
 const bild=()=>bewegung.forEach(fn=>fn(s))
 const objekt=(prefix,b)=>scene.getObjectByName(prefix+'-'+b.damageId)
 const hit=(body,id)=>impact(s,{body,at:body},{id},leise)
 bild()
 assert(objekt('intact',display).visible&&!objekt('dunkel',display).visible)
 hit(glas,'ashtray');bild()
 assert(objekt('intact',glas).visible&&objekt('anbruch',glas).visible)
 hit(glas,'pistol');hit(display,'pistol');hit(regal,'rifle');hit(tisch,'rifle')
 zeit(s,112);bild()
 assert(!objekt('intact',glas).visible&&!objekt('anbruch',glas).visible&&objekt('broken',glas).visible)
 assert(!objekt('intact',display).visible&&objekt('dunkel',display).visible)
 assert(!objekt('intact',regal).visible&&objekt('broken',regal).visible)
 for(const b of [dose,tisch]){
  const q=obstacle(s,b),obj=objekt('einrichtung',b)
  for(const a of ['x','y','z'])near(obj.position[a],q[a])
 }
}
console.log('A09 · Riss und Rahmen, dunkles Display, Regalbruch und Möbelpositionen am Three.js-Modell bestätigt.')

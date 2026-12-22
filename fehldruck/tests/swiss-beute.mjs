// Abwurf, Wiederaufnahme, echte Salven und gespeicherte Teilbestände.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {newGame} from '../mission.js'
import {lesen} from '../swiss-lauf.js'
import {ai,injure} from '../combat.js'
import {duty,posts} from '../dienst.js'
import {koerper} from '../impact-pose.js'
import {eyes} from '../space.js'
import {config,capacity} from '../ausruestung.js'
import {makeGun,current,updateWeapons} from '../weapons.js'
import {patronen,take} from '../beute.js'

const still=()=>{},dt=1/120
function start(n=1,difficulty='normal',carry=[]){
 const s=newGame(false,'swiss'+String(n).padStart(2,'0'),2,carry)
 s.t=8;s.difficulty=difficulty
 return s
}
function laden(s){
 const q=lesen(JSON.stringify(s))
 assert(q,'Spielstand '+s.op+' · '+s.difficulty+' · '+s.t)
 return q
}
function falsch(s,ändern){
 const q=structuredClone(s)
 ändern(q)
 assert.equal(lesen(JSON.stringify(q)),null,String(ändern))
}
const fund=(s,e)=>{injure(s,e,300,eyes(e),'rifle',still);return e.drop.gun}
const proben=[[1,0],[1,1],[1,2],[1,7],[1,10],[1,12],[1,23],[1,26],[2,4],[2,16],[5,14]]
const rollen=new Set()
for(const difficulty of ['easy','normal','hard'])for(const [n,i] of proben){
 const s=start(n,difficulty),e=s.enemies[i],post=duty(e,s)
 rollen.add(post)
 e.reload=s.t+1;e.ammo=0
 const g=fund(s,e),cap=capacity(g)
 assert.equal(g.id,post.id);assert.equal(g.mag,cap);assert.equal(g.spent,0)
 assert.equal(g.reserve,g.id==='lmg'?{easy:60,normal:40,hard:20}[difficulty]:
  cap*(difficulty==='easy'||difficulty==='normal'&&post===posts.escort?2:1))
 assert.equal(patronen(g),g.mag+g.reserve)
 assert.deepEqual(g.dienst,{mag:0,reserve:Math.min(post.reserve,g.reserve)})
 assert.deepEqual(laden(s).enemies[i].drop.gun,g)
}
assert.deepEqual(rollen,new Set(Object.values(posts).filter(p=>p.id)))
for(const [rules,reserve] of [[['spar'],10],[['ueberleben'],15],[['spar','ueberleben'],5],[['ohne'],30]]){
 const s=start()
 s.rules=rules
 const g=fund(s,s.enemies[2])
 assert.deepEqual([g.mag,g.reserve],[30,reserve]);laden(s)
}
{
 const s=start(12),e=s.enemies.find(q=>q.sw.rang==='Kommandant'),g=fund(s,e)
 assert.deepEqual([g.id,g.mag,g.reserve],['revolver',6,12]);laden(s)
}
for(const [n,i,mod] of [[1,2,{magazine:'drum',akimbo:true}],[1,7,{magazine:'long'}],
 [1,23,{magazine:'long'}],[1,10,{support:'werfer'}],[5,14,{magazine:'long'}]]){
 const s=start(n),e=s.enemies[i],id=duty(e,s).id,unter=structuredClone(s.w.underStock)
 s.w.mods={[id]:{config:{...config({id}),...mod},...(id==='rifle'?{variant:'prisma'}:{load:'explosive'})}}
 const g=fund(s,e)
 assert.equal(g.mag,capacity(g));assert.equal(g.left,mod.akimbo?capacity(g):0)
 assert.equal(g.reserve,id==='lmg'?40:id==='carbine'?40:capacity(g))
 assert.equal(g.selected,id==='rifle'?'hard':'normal')
 assert(Object.values(g.stock).every(q=>!q))
 if(id==='rifle')assert.deepEqual(g.rounds,Array(g.mag).fill('hard'))
 if(id==='carbine')assert.deepEqual(g.under.rounds,[])
 assert.deepEqual(s.w.underStock,unter);laden(s)
}
{
 const s=start(),e=s.enemies[2]
 function treffer(zone){
  injure(s,e,9,koerper(e,s.t)[zone],'eagle',still,{owner:'player',direct:true,contact:{zone,grade:1}})
 }
 treffer('armR')
 const haupt=e.drop.gun
 assert(e.impact.pistol&&!e.impact.own);assert.equal(e.ammo,6)
 assert.equal(haupt.herkunft,'2:drop')
 treffer('armL')
 assert.equal(e.drop.gun,haupt);assert.equal(e.sideDrop.gun.herkunft,'2:sideDrop')
 assert.equal(patronen(e.sideDrop.gun),24);laden(s)
 Object.assign(s.p,{x:e.x,y:e.y,z:e.z})
 take(s,'loot',-1-e.id,e.sideDrop,still)
 assert.equal(s.w.slots[0].reserve,60);assert(!e.sideDrop)
 assert.equal(patronen(laden(s).enemies[2].drop.gun),60)
}
{
 const s=start(),e=s.enemies[2]
 const g=fund(s,e)
 falsch(s,q=>q.enemies[2].drop.gun.herkunft='5:drop')
 falsch(s,q=>q.enemies[2].drop.gun.dienst.mag=13)
 falsch(s,q=>q.enemies[2].drop.gun.dienst.reserve=-1)
 falsch(s,q=>q.enemies[2].drop.gun.mag=31)
 falsch(s,q=>q.enemies[2].drop.gun.reserve=31)
 falsch(s,q=>q.sw.beutestand=2)
 falsch(s,q=>delete q.enemies[2].drop.gun.herkunft)
 falsch(s,q=>q.enemies[2].drop.gun.stock.explosive=-1)
 // Ein früherer Kontrollpunkt ohne Kennzeichnung speichert auch den
 // damaligen Sondervorrat. Weder fehlende Patronen noch Boni nachrüsten.
 delete s.sw.beutestand;delete g.herkunft;delete g.dienst
 Object.assign(g,makeGun('mp'),{mag:3,reserve:1})
 const alt=laden(s),rest=alt.enemies[e.id].drop.gun
 assert.equal(rest.herkunft,'2:drop');assert.deepEqual(rest.dienst,{mag:3,reserve:1})
 assert.equal(patronen(rest),patronen(g));assert.deepEqual(rest.stock,g.stock)
 assert.deepEqual(laden(alt).enemies[e.id].drop.gun,rest)
}
// Die Besatzung des intakten Begleitwagens kann bereits in Kapitel 10
// entwaffnet worden sein. Ihre dort verlorene Waffe bleibt dort.
{
 const carry=[{id:'swiss10/escort',kind:'van',hp:194,sitze:['watch','escort'].map((rolle,sitz)=>
  ({rolle,sitz,person:'swiss10/E/'+(22+sitz),hp:75,helm:false,entwaffnet:true}))}]
 const s=laden(start(11,'normal',carry))
 assert(s.enemies.slice(-2).every(e=>e.disarmed&&!e.drop))
}
for(const beimLaden of [false,true]){
 let s=start(),e=s.enemies[5]
 // Der Gemeinschaftshof ist frei begehbar. Nach der Entwaffnung läuft
 // die Simulation ohne Eingriffe bis zur Salve bzw. zum letzten Schuss.
 for(const q of s.enemies)if(q!==e)q.stun=100
 Object.assign(s.p,{x:e.x,y:e.y,z:e.z+5})
 Object.assign(e,{yaw:Math.PI,state:'combat',visible:true,goal:{x:s.p.x,y:s.p.y,z:s.p.z},lastSeen:s.t})
 const schlagen=()=>injure(s,e,11,{x:e.x,y:e.y+1.12,z:e.z},'punch',still)
 if(beimLaden){e.reload=s.t+.9;e.ammo=posts.patrol.ammo}
 schlagen()
 const schüsse=[],emit=a=>{if(a.type==='hostile'&&a.attacker===e.id)schüsse.push(s.t)}
 const bis=fertig=>{
  for(let i=0;i<1200&&!fertig();i++){s.t+=dt;ai(s,dt,emit)}
  assert(fertig(),'Zeitlimit bei Wiederaufnahme')
 }
 bis(()=>!!e.rearm)
 assert.equal(e.ammo,beimLaden?0:12)
 assert.equal(patronen(e.rearm.gun),60)
 if(beimLaden)bis(()=>e.reload>s.t)
 falsch(s,q=>q.enemies[5].ammo++)
 s=laden(s);e=s.enemies[5]
 const g=e.rearm.gun
 if(beimLaden){
  bis(()=>!e.rearm)
  assert.equal(schüsse.length,4);assert.deepEqual(g.dienst,{mag:0,reserve:0})
 }else{
  bis(()=>schüsse.length>=3)
  assert.equal(e.ammo,9);schlagen()
 }
 assert.equal(e.drop.gun,g);assert.equal(g.mag,30-schüsse.length)
 assert.equal(g.reserve,30);assert.deepEqual(laden(s).enemies[5].drop.gun,g)
}
{
 const s=start(),e=s.enemies[2],g=fund(s,e),ereignisse=[]
 Object.assign(s.p,{x:e.x,y:e.y,z:e.z})
 take(s,'loot',e.id,e.drop,still)
 assert.equal(current(s.w),g)
 Object.assign(s.p,{x:-6,y:0,z:79,yaw:0,pitch:0})
 s.t+=1
 updateWeapons(s,{pressed:true},dt,a=>ereignisse.push(a))
 assert(ereignisse.some(a=>a.type==='shot'&&a.id==='mp'))
 assert.equal(g.mag,29);assert.equal(g.reserve,30)
 assert.equal(current(laden(s).w).mag,29)
}
console.log('Swissman · 11 bewaffnete Posten × 3 Stufen, Anbauten, Seitenwaffe, Wiederaufnahme, Salve, Nachladen, Altstand und Geleit bestanden.')
// Optional mit dem unveränderten fehldruck-Verzeichnis aus 7a1d8c9.
if(process.argv[2]){
 const alt=async name=>import(pathToFileURL(resolve(process.argv[2],name+'.js')))
 const [mission,kampf,raum,lauf]=await Promise.all(['mission','combat','space','swiss-lauf'].map(alt))
 for(let n=1;n<=12;n++){
  const s=mission.newGame(false,'swiss'+String(n).padStart(2,'0'))
  s.difficulty='normal';s.t=8
  const e=s.enemies.find(q=>!q.board&&q.sw.rolle==='patrol')
  e.ammo=1;kampf.injure(s,e,400,raum.eyes(e),'rifle',still)
  e.drop.gun.reserve=2
  assert(lauf.lesen(JSON.stringify(s)),'Ungültiger Ausgangsstand '+s.op)
  const g=laden(laden(s)).enemies[e.id].drop.gun
  assert.deepEqual([g.mag,g.reserve,g.stock],[1,2,e.drop.gun.stock])
 }
 console.log('Alle 12 alten Kapitelstände mit Teilentnahme zweimal geladen.')
}

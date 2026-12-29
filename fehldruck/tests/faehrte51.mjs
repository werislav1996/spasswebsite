// node tests/faehrte51.mjs
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {injure} from '../combat.js'
import {koerper} from '../impact-pose.js'
import {restore} from '../save.js'
import {lesen} from '../swiss-lauf.js'
import {spurTakt,gueltigeSpuren,findeSpur,feucht51} from '../faehrte51.js'
import {sicht51,bodenspuren,tuerAbdruck,wagenAbdruck,nachfuehren} from '../anzeige-spuren.js'
import {karte} from '../swiss-karte.js'
const lade=s=>s.sw?lesen(JSON.stringify(s)):restore(JSON.stringify(s),s.op)
function welt(op='tower',schaden=45){
 const s=newGame(false,op),e=s.enemies[0]
 s.t=s.uiTime=10
 if(op==='tower')Object.assign(e,{x:16,y:0,z:21,yaw:Math.PI,vest:0})
 injure(s,e,schaden,koerper(e,s.t).chest,'pistol',()=>{},{direct:true,owner:'player',serial:12,contact:{zone:'chest',grade:1}})
 return {s,e}
}
function zeit(s,t){
 s.t=s.uiTime=t
 spurTakt(s)
}
for(const aktiviert of [false,true]){
 const {s,e}=welt()
 s.blutverlust51=aktiviert
 assert(e.blut51?.stark)
 const hp=e.hp
 zeit(s,11.04)
 assert.equal(e.hp,hp-Number(aktiviert))
 assert.equal(s.faehrte51[0].art,'tropfen')
 const q=lade(s)
 assert(q)
 assert.deepEqual(q.faehrte51,s.faehrte51)
 assert.deepEqual(q.enemies[0].blut51,e.blut51)
 const alt=structuredClone(s)
 for(const a of [null,{},NaN,1.3,-1]){
  const fehler=structuredClone(alt)
  fehler.faehrte51[0].nass=a
  assert(!lade(fehler))
 }
 const falscheZeit=structuredClone(s)
 falscheZeit.enemies[0].blut51.bis=105
 assert(!lade(falscheZeit))
 e.rescuedBy=1;e.z+=.27;zeit(s,11.5)
 assert.equal(s.faehrte51.at(-1).art,'zug')
 delete e.rescuedBy
 e.impact.posture='crawl';e.z+=.27;zeit(s,11.76)
 assert.equal(s.faehrte51.at(-1).art,'zug')
 e.verbandAt=s.t
 zeit(s,12.1)
 assert(!e.blut51)
 assert.equal(e.hp,hp-Number(aktiviert))
 assert.equal(s.faehrte51.length,3)
 const wache={x:16,y:0,z:25,id:1}
 assert(!findeSpur(s,wache,true,()=>false))
 assert(!findeSpur(s,e,true,()=>true))
 assert.equal(findeSpur(s,wache,true,()=>true),s.faehrte51.at(-1))
 assert(!findeSpur(s,wache,true,()=>true))
 Object.assign(s.p,wache)
 const stand=JSON.stringify(s)
 for(const gore of ['full','off','reduced','extreme']){
  const bilde=[]
  bodenspuren(s,{gore},(...args)=>bilde.push(args),{})
  assert.equal(bilde.length,3)
  if(gore==='off')assert(bilde.every(a=>a[7]===0x28262a))
 }
 assert.equal(JSON.stringify(s),stand)
 zeit(s,70)
 assert.equal(s.faehrte51.length,0)
}
{
 const {s,e}=welt()
 e.hp=2;s.blutverlust51=true
 for(let i=1;i<=120;i++)zeit(s,10+i*.1)
 assert.equal(e.hp,1);assert(!e.blut51);assert.equal(s.stats.kills,0)
}
{
 const {s,e}=welt()
 delete e.blut51
 e.hp=0;e.impact.lache={x:16,y:0,z:21,d:1,at:9}
 const a=s.enemies[1]
 for(const q of [a,s.p])Object.assign(q,{x:16,y:0,z:21,vy:0})
 zeit(s,10)
 assert(s.p.sohle51&&a.sohle51)
 for(let k=0;k<8;k++){
  s.p.x+=.57;a.z+=.6
  zeit(s,10+(k+1)*.24)
 }
 for(const id of [-1,a.id])assert.deepEqual(s.faehrte51.filter(q=>q.id===id).map(q=>q.art),
  ['rechts','links','rechts','links','rechts','links'])
 assert(!a.sohle51&&!s.p.sohle51)
 assert(gueltigeSpuren(s))
}
{
 const {s,e}=welt()
 for(let i=0;i<92;i++){
  e.x+=i%2?.46:-.46
  e.blut51.bis=s.t+9;zeit(s,s.t+.245)
 }
 assert.equal(s.faehrte51.length,64)
 s.faehrte51.push({...s.faehrte51.at(-1)})
 assert(!gueltigeSpuren(s))
}
{
 const s=newGame(false,'swiss01')
 s.difficulty='normal'
 const m=karte(s.op),r=m.rooms.find(q=>q.inside)
 assert(feucht51(s,{x:-4,y:50,z:-4})<1)
 assert.equal(feucht51(s,{x:r.x,y:r.y+.1,z:r.z}),1)
 assert.equal(feucht51({op:'tower'},{x:14,y:15,z:16}),.37)
 s.t=s.uiTime=10
 const e=s.enemies[0]
 s.faehrte51=[{x:e.x,y:e.y,z:e.z,id:e.id,nass:.82,d:.23,w:0,at:9,art:'tropfen'}]
 assert(lade(s)?.faehrte51?.length)
 s.faehrte51[0].art='falsch'
 assert(!lade(s))
 const q={x:2,z:2},b={door:0,w:3,d:.15,left:1,back:1}
 s.sw.doors[0].open=0
 q.tuer=tuerAbdruck(s,b,q)
 s.sw.doors[0].open=.5
 assert.equal(nachfuehren(s,q),.5)
 assert.equal(q.x,1.5)
 const v={x:1,y:0,z:13,yaw:0,id:42,kind:'van',hp:22}
 s.sw.konvoi=[v]
 const a={x:2,y:.7,z:13}
 a.wagen=wagenAbdruck(s,{fahrzeug:v.id},a,{x:-1,y:0,z:0})
 v.x=5;v.yaw=Math.PI/2
 assert(nachfuehren(s,a));assert(Math.abs(a.x-5)<.01&&Math.abs(a.z-14)<.02)
 v.weg=true
 assert(!nachfuehren(s,a))
}
{
 const s={t:10,p:{x:0,z:0},enemies:Array.from({length:18},(_,id)=>({id,hp:0,x:id,z:0,dead:1}))}
 const [wache,ko,brand,frisch]=s.enemies.slice(-4)
 ko.ko=true;wache.hp=10;brand.glow={until:15};frisch.dead=9
 const weg=sicht51(s,{koerper:'6'})
 assert.equal(weg.size,10)
 for(const q of [wache,ko,brand,frisch,s.enemies[0]])assert(!weg.has(q))
 assert(!sicht51(s,{koerper:'alle'}))
 assert.equal(sicht51(s,{low:true}).size,8)
}
console.log('Spuren, Sohlen, Verband, Nässe, Körperlimit, Sicht, Tür, Fahrzeug, optionale LP und beide Speicherformate geprüft.')
{
 const {fallAuswahl,fallProfil}=await import('../dienst-sturz.js')
 const s={t:5,p:{x:0,y:0,z:0},enemies:Array.from({length:11},(_,id)=>({id,hp:0,x:id,y:0,z:0,bodyFall:{nodes:[]}}))}
 const raw=JSON.stringify(s)
 for(const [physik,mobile,n] of [['auto',true,3],['auto',false,6],['einfach',false,1],['voll',true,6]]){
  fallProfil(s,{physik,mobile})
  const gruppe=fallAuswahl(s)
  assert.equal(gruppe.size,n)
  assert(gruppe.has(s.enemies[0]))
  assert.equal(JSON.stringify(s),raw)
 }
}

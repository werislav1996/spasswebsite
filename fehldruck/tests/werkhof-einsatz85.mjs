// Schachtfahrten, Zerstörung und Aussenposten über denselben Zustand wie im Spiel.
import assert from 'node:assert/strict'
import {newGame,step,focus} from '../mission.js'
import {werkhofStart,starten,hofSchritt} from '../werkhof.js'
import {move,stand,obstacle} from '../space.js'
import {impact} from '../environment.js'
import {werkhof} from '../werkhof-plan.js'
import {schaechte85,bauwerke85} from '../werkhof-trassen85.js'
import {bezirke84,revierSchritt84,vorteile84} from '../werkhof-bezirke84.js'
import {bauen,bauplan,deckungNeu,preisService,preisAlle,alleAuffüllen} from '../werkhof-basis82.js'
import {kapazitaet85,anzahl85} from '../werkhof-felder85.js'
import {erweitern85,bauzeit85,nachschub85,entwurf85,vorlage85} from '../werkhof-logistik85.js'
import {buche} from '../werkhof-kasse.js'
import {sichern,auspacken} from '../werkhof-stand.js'

const neu=()=>werkhofStart(newGame(),34),mem=new Map(),rufe=[]
globalThis.localStorage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)}
const emit=e=>{if(e.type==='sound')rufe.push(e.name)}
const genau=(a,b)=>assert(Math.abs(a-b)<1e-5,a+' ≠ '+b)
function laden(s){
 assert.equal(sichern(s),'gespeichert')
 return [...mem.values()].find(v=>v.includes('bauschaden'))
}
function pause(s){
 s.mode='play'
 assert(starten(s))
 s.hof.lauf=s.hof.plan.menge
 hofSchritt(s,1/120,emit)
 assert.equal(s.hof.phase,'pause')
 s.mode='paused'
}
function hin(s,x,y,z){
 assert(stand(s,x,y,z),'Stand '+[x,y,z])
 Object.assign(s.p,{x,y,z,vy:0,ground:true})
}
function weg(s,x,y,z){
 move(s,s.p,x-s.p.x,z-s.p.z)
 genau(s.p.x,x);genau(s.p.y,y);genau(s.p.z,z)
}
function schacht(s,y){
 assert.equal(focus(s)?.key,'schacht85')
 step(s,{use:true},1/120,emit)
 assert(s.hof.fahrt84)
 for(let n=0;n<198;n++)step(s,{},1/120,emit)
 assert(!s.hof.fahrt84&&s.p.ground)
 genau(s.p.y,y)
}
{
 const s=neu(),ug=-3.2
 for(const [j,a] of schaechte85.entries()){
  hin(s,a.x,0,a.z)
  schacht(s,ug)
  const route=[
   [[-40,-65],[-40,2],[-6,2]],[[-40,-19],[-40,2],[-6,2]],
   [[67,-19],[48,-19],[48,-9],[26,-9],[26,7],[4,7]],[[-40,2],[-6,2]]
  ][j]
  for(const [x,z] of route)weg(s,x,ug,z)
  for(const [x,z] of route.reverse())weg(s,x,ug,z)
  weg(s,a.x,ug,a.z)
  schacht(s,0)
 }
 assert.equal(rufe.filter(k=>k==='hofSchacht85').length,8)
 for(const [i,{x,z,a}] of bauwerke85.entries()){
  hin(s,x+a*14,0,z)
  weg(s,x,4,z)
  const b=werkhof.bruch.find(b=>b.damageId==='hof-rolltor85-'+i)
  assert(!stand(s,b.x,0,b.z))
  impact(s,{body:b,at:{x:b.x,y:b.y,z:b.z}},{id:'grenade',staerke:3},emit)
  assert(!obstacle(s,b))
  hin(s,x,0,z-4);weg(s,x,0,z+4)
 }
 pause(s)
 const t=auspacken(laden(s))
 for(const b of werkhof.bruch.filter(b=>b.art==='roll85'))assert(!obstacle(t,b))
}
{
 const s=neu(),h=s.hof,v=h.versorgung
 pause(s)
 buche(h,70000,'Probe','welle')
 const bis=h.bis
 assert(bauzeit85(s,emit)&&!bauzeit85(s,emit))
 genau(h.bis,bis+30)
 for(const r of bezirke84){
  const id=r.id,p={x:r.x+5,z:r.z,y:0}
  assert(!bauen(s,'sensor',p)&&!erweitern85(s,id,emit))
  h.reviere84=(h.reviere84||0)|1<<id
  vorteile84(h)
  assert(!bauen(s,'draht',{...schaechte85[id],y:0}))
  function platz(){
   for(let z=r.z-11;z<=r.z+11;z+=3)for(let x=r.x-14;x<=r.x+14;x+=3){
    if(bauen(s,'beton',{x,y:0,z}))return true
   }
   return false
  }
  for(let i=0;i<4;i++)assert(platz())
  assert(!platz()&&kapazitaet85(v,id)===4)
  const vor=h.geld
  assert(erweitern85(s,id,emit))
  assert.equal(h.geld,vor-1950)
  for(let i=0;i<4;i++)assert(platz())
  assert(!platz()&&anzahl85(v,id)===8)
 }
 h.nacht85=true;h.dachblick84=8
 const plan=vorlage85(h,0)
 assert.equal(plan.length,8)
 assert(!entwurf85(s,0,plan).ok)
 for(const p of plan.slice(0,2))assert(bauen(s,'verkauf',p))
 let geld=h.geld
 assert(!entwurf85(s,0,[...plan.slice(0,1),{...plan[1],art:'fehler'}]).ok)
 assert.equal(h.geld,geld);assert.equal(anzahl85(v,0),6)
 const vorschau=entwurf85(s,0,plan)
 assert(vorschau.ok&&vorschau.preis>0&&h.geld===geld)
 assert.deepEqual(vorschau.arten,['beton'])
 assert.equal(anzahl85(v,0),6)
 for(const p of plan.slice(0,2))assert(bauen(s,p.art,p))
 assert.equal(geld-h.geld,vorschau.preis)
 assert(!entwurf85(s,1,plan).ok)
 const r=bezirke84[0],b=v.bauten.find(b=>b.revier85===0),c=v.bauten.find(b=>b.revier85===1)
 h.phase='welle'
 s.enemies.push({hp:60,x:r.x,y:0,z:r.z,typ:'patrol'})
 revierSchritt84(s,64.2,emit);assert.equal(h.reviere84,15)
 revierSchritt84(s,.25,emit);assert.equal(h.reviere84,14)
 assert.equal(h.deckung83.length,24)
 h.phase='pause';s.enemies.length=0;h.nach.length=0
 b.rest=0;c.rest=0;h.budget85=250
 geld=h.geld
 const preis=preisService(c)
 assert.equal(nachschub85(h,emit),preis)
 assert.equal(geld-h.geld,preis);assert(c.rest>0&&b.rest===0)
 assert.equal(preisAlle(v,h),0)
 alleAuffüllen(h);assert.equal(b.rest,0)
 b.rest=25;deckungNeu(h)
 const stand=laden(s),t=auspacken(stand)
 assert(t.hof.nacht85&&t.hof.dachblick84===8&&t.hof.budget85===250)
 genau(t.hof.bis-t.hof.zeit,120)
 assert.equal(t.hof.deckung83.length,24)
 hin(t,r.x,0,r.z)
 for(let n=0;n<96;n++)step(t,{use:!n},1/30,emit)
 assert.equal(t.hof.reviere84,15)
 assert.equal(t.hof.deckung83.length,32)
 for(const [k,u] of [['budget85',100000],['bauzeit85',42],['nacht85',1],['dachblick84',9]]){
  const alt=JSON.parse(stand)
  alt.hof[k]=u
  assert.equal(auspacken(JSON.stringify(alt)),null,k)
 }
 pause(s)
 assert.equal(h.abschluss.hafen85,500)
 assert(!h.bauzeit85&&laden(s))
}
{
 const s=neu()
 pause(s)
 for(const x of [-2,2])assert(bauplan(s,'sensor',{x,y:0,z:1}).sperre)
 assert(bauen(s,'sensor',{x:2,y:0,z:-5}))
 const alt=JSON.parse(laden(s))
 alt.hof.versorgung.bauten[0].z=1
 assert(!auspacken(JSON.stringify(alt)))
 delete alt.hof.baujahr86
 delete alt.hof.baujahr85
 const t=auspacken(JSON.stringify(alt))
 assert(t&&t.hof.geld===s.hof.geld&&t.hof.versorgung.bauten[0].z!==1)
}
console.log('8.5 · 8 Schachtfahrten, 4 Dachwege, 4 Rolltore, 32 Aussenplätze, Rückeroberung, Vorlagen, Versorgung und alte Stände geprüft')

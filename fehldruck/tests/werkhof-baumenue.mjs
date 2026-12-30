import assert from 'node:assert/strict'
import {werkhofStart,hofSchritt,starten} from '../werkhof.js'
import {newGame,step} from '../mission.js'
import {bauen,bauplan,module82,gueltigeBasis} from '../werkhof-basis82.js'
import {startEgo83,bauEingabe83} from '../werkhof-ego83.js'
import {sammel87,modellAusbau} from '../werkhof-sammel87.js'
import {vorrat86} from '../werkhof-posten86.js'
import {buche} from '../werkhof-kasse.js'
import {sichern,auspacken,fortsetzen} from '../werkhof-stand.js'
import {sparten87} from '../werkhof-sparten87.js'
import {bezirke84} from '../werkhof-felder85.js'

const speicher=new Map(),dt=1/120,emit=()=>{}
globalThis.localStorage={getItem:k=>speicher.get(k)??null,setItem:(k,v)=>speicher.set(k,v)}
const neu=()=>{
 const s=werkhofStart(newGame(),31)
 buche(s.hof,50000,'Prüfung','bonus')
 Object.assign(s.p,{x:0,y:0,z:-2,yaw:0,pitch:-.51,ground:true})
 s.mode='paused'
 return s
}
assert.deepEqual(Object.values(sparten87).flat().sort(),Object.keys(module82).sort())
{
 const s=neu(),h=s.hof,v=h.versorgung,vor=h.geld
 const ziel=(art,serie=false)=>{
  s.mode='paused'
  assert(startEgo83(s,art,0,serie))
  s.mode='play'
 }
 const tick=i=>step(s,i,dt,emit)
 ziel('wache')
 tick({use:true});tick({})
 assert.equal(h.geld,vor)
 assert.equal(v.bauten.length,0)
 ziel('wache',true)
 tick({pressed:true});tick({fire:true})
 assert.equal(h.geld,vor-640)
 assert.equal(v.bauten.length,1)
 assert(h.ego83.sperre)
 tick({pressed:true})
 assert.equal(h.geld,vor-640)
 s.p.x=4
 tick({reload:true})
 tick({pressed:true})
 assert.equal(v.bauten.length,2)
 assert.equal(v.bauten[1].grundwinkel,Math.PI/2)
 tick({use:true});tick({})
 assert(!h.ego83)
 s.p.pitch=-.09
 ziel('drehen')
 tick({pressed:true});tick({})
 assert.equal(v.bauten[1].grundwinkel,Math.PI)
 ziel('versetzen')
 tick({pressed:true})
 assert.equal(h.ego83.ursprung,v.bauten[1])
 s.p.x=8;s.p.pitch=-.51
 tick({pressed:true});tick({})
 assert.equal(v.bauten[1].x,8)
 assert.equal(h.geld,vor-1280)
 ziel('verkauf')
 tick({pressed:true});tick({})
 assert.equal(v.bauten.length,1)
 assert.equal(h.geld,vor-960)
 ziel('wache')
 h.phase='welle'
 bauEingabe83(s,{pressed:true},dt,emit)
 assert(!h.ego83)
 assert.equal(h.geld,vor-960)
}
{
 const s=neu(),h=s.hof,v=h.versorgung
 for(const x of [0,4])assert(bauen(s,'wache',{x,y:0,z:-5}))
 assert(bauen(s,'sensor',{x:8,y:0,z:-5}))
 const [a,b,c]=v.bauten
 a.rest-=5;b.rest-=13
 const geld=h.geld,n=h.konto.nr
 assert(!bauen(s,'upgrade',a))
 const q=sammel87(s,[a,a],true,emit)
 assert(q.ok&&q.anzahl===1&&q.posten===2)
 assert.equal(geld-h.geld,320)
 assert.equal(h.konto.nr,n+1)
 assert.equal(a.rest,40);assert.equal(b.rest,32)
 assert.equal(a.stufe86,2);assert.equal(b.stufe86,2)
 assert.equal(c.stufe86,undefined)
 assert.equal(modellAusbau(s,['wache','wache'],true).preis,3200)
 for(const x of [0,4])assert(bauen(s,'verkauf',{x,y:0,z:-5}))
 assert(bauen(s,'wache',{x:0,y:0,z:-5}))
 const nachkauf=v.bauten.at(-1)
 assert.equal(nachkauf.stufe86,2)
 assert.equal(nachkauf.rest,45)
 assert(bauen(s,'wache',{x:4,y:0,z:-5}))
 s.mode='play';assert(starten(s))
 assert(!modellAusbau(s,['wache'],true,emit).ok)
 h.lauf=h.plan.menge
 hofSchritt(s,dt,emit)
 assert.equal(sichern(s),'gespeichert')
 const geladen=fortsetzen().hof.versorgung
 assert.equal(geladen.modellstufen.wache,2)
 assert.equal(geladen.bauten.at(-1).rest,45)
 const daten=JSON.parse([...speicher.values()].find(t=>t.includes('bauschaden')))
 const alt=daten.hof.versorgung
 delete alt.modellstufen
 delete alt.bauten[1].stufe86;alt.bauten[1].rest=32
 alt.bauten[2].stufe86=3;alt.bauten[2].rest=50
 const früher=auspacken(JSON.stringify(daten)).hof.versorgung
 assert.equal(früher.modellstufen.wache,3)
 assert.equal(früher.bauten[1].rest,50)
 assert.equal(früher.bauten[1].stufe86,3)
 assert.equal(früher.bauten[2].rest,50)
 for(const modellstufen of [[],null,{wache:4},{wache:3},{gibtsnicht:2},{wache:'2'}])
  assert(!gueltigeBasis({...v,modellstufen}))
}
{
 const s=neu(),h=s.hof,v=h.versorgung
 h.reviere84=1
 const r=bezirke84[0]
 assert(bauen(s,'wache',{x:0,y:0,z:-5}))
 assert(bauen(s,'wache',{x:r.x+4,z:r.z,y:0}))
 h.reviere84=0
 const vorher=h.geld
 h.geld=319
 assert(!sammel87(s,[v.bauten[0]],true,emit).ok)
 assert(v.bauten.every(b=>!b.stufe86))
 assert.equal(h.geld,319)
 h.geld=vorher
 assert(sammel87(s,[v.bauten[0]],3,emit).ok)
 assert.equal(vorher-h.geld,3520)
 assert(v.bauten.every(b=>b.stufe86===6&&b.rest===vorrat86(b)))
 assert(!modellAusbau(s,['wache'],false,emit).ok)
 assert.equal(bauplan(s,'wache',{x:4,y:0,z:-5}).teil.stufe86,6)
}
console.log('FPS-Bau, Mehrfachplatzierung, Werkzeuge, Modellstufen, Bezirke, Kosten und alte Spielstände OK')

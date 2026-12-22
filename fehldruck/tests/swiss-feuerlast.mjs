// Aus dem FEHLDRUCK-Verzeichnis optional mit einem weiteren Exportpfad starten.
import assert from 'node:assert/strict'
import {cpus,platform,arch} from 'node:os'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const root=process.argv[2]?pathToFileURL(resolve(process.argv[2])+'/'):new URL('../',import.meta.url)
const {newGame,step}=await import(new URL('mission.js',root))
const {karte}=await import(new URL('swiss-karte.js',root))
const {len,stand}=await import(new URL('space.js',root))
const ort=karte('swiss08').nodes.Wartungsbrücke
const vorlage=newGame(false,'swiss08')
vorlage.difficulty='normal'
Object.assign(vorlage.p,{x:ort.x,y:ort.y,z:ort.z,yaw:1.49,pitch:.07})
vorlage.stage=vorlage.sw.phase=vorlage.sw.reached=ort.phase
assert(stand(vorlage,ort.x,ort.y,ort.z))
const nahe=vorlage.enemies.filter(e=>!e.board&&!e.sw.reserve&&len(e,ort)<39).length
const ms=[]
let schuss
for(let j=-5;j<19;j++){
 const s=structuredClone(vorlage)
 let gegner=0
 const beobachte=q=>{if(q.type==='hostile')gegner++}
 const start=performance.now()
 for(let i=0;i<300;i++)step(s,{fire:true,pressed:i===0,aim:true},1/120,beobachte)
 const ende=performance.now()
 assert.equal(s.mode,'play')
 assert(s.stats.shots>=16)
 if(j>=0)ms.push(ende-start)
 schuss=[s.stats.shots,gegner]
}
ms.sort((a,b)=>a-b)
console.log(JSON.stringify({node:process.version,rechner:[platform(),arch(),cpus()[0].model],ort:ort.name,nahe,schuss,schritte:300,median:ms[9],p95:ms[18],ms}))

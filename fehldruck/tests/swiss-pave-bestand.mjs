// Referenzlauf im UNVERÄNDERTEN Worktree von PR 37. Nur echte Eingaben ab
// regulärem Flugbeginn. Ein eigener alter Stand behält ein Geschoss in der Luft.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const [spiel,spur,ziel]=process.argv.slice(2)
assert(ziel,'<alter Spielordner> <Stamm der 06-normal1-Spur> <Zielordner>')
const lade=name=>import(pathToFileURL(resolve(spiel,name+'.js')).href)
const {step}=await lade('mission'),{lesen}=await lade('swiss-lauf')
const aus=(file,value)=>writeFileSync(join(ziel,file+'.json'),JSON.stringify(value))
const s=lesen(readFileSync(spur+'-start.json','utf8'))
const i=JSON.parse(gunzipSync(readFileSync(spur+'.json.gz')))
const v=s.sw.ride.flotte[0],dt=1/120
assert(v.pave.version===3&&!v.pave.waffenVersion)
mkdirSync(ziel,{recursive:true})
let gespeichert=false
for(let j=0;j<130*120;j++){
 step(s,i[j],dt)
 if(j===85*120-1)aus('v3-bug',s)
 if(!gespeichert&&s.sw.ride.flug.some(q=>q.pave==='rakete'&&q.flug>3)){
  aus('v3-rakete',s);gespeichert=true;console.log('V3-Laufstand',j+1,v.pave.zeit,v.pave.raketen)
 }
}
assert(gespeichert)
const ergebnisse={}
for(const art of ['halten','einzel']){
 const s=lesen(readFileSync(join(ziel,'v3-bug.json'),'utf8')),v=s.sw.ride.flotte[0]
 const mg=[],raketen=[],z=art==='halten'
 for(let j=0;j<24*120;j++){
  step(s,{fire:j<360,alt:z?j===0:j%120===0,altHeld:z},dt,e=>{
   if(e.type==='shot'&&e.bord)(e.pave==='rakete'?raketen:mg).push([j,e.seite])
  })
  if(j===960&&!z)aus('v3-leer',s)
 }
 assert.equal(s.mode,'play');assert.equal(mg.length,51);assert.equal(raketen.length,z?1:8)
 assert.deepEqual(v.pave.raketen,z?[3,4]:[0,0])
 ergebnisse[art]={mg,raketen,bestand:v.pave.raketen,huelle:v.hp,station:v.pave.station}
 console.log(art,mg.length,raketen.length,v.pave.raketen)
}
aus('v3-ergebnisse',ergebnisse)

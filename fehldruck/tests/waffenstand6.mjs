// Referenz erzeugen: git archive cdd5b7f fehldruck/ | tar -x -C /tmp/alt
// node fehldruck/tests/waffenstand6.mjs /tmp/alt/fehldruck
import {erwartet} from './arsenal47-bestand-vergleich.mjs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {restore} from '../save.js'
import {lesen} from '../swiss-lauf.js'
const alt=Object.assign({},...await Promise.all(['progress','mission','weapons','flugbahn','save','swiss-lauf','ausruestung'].map(file=>
 import(pathToFileURL(resolve(process.argv[2],file+'.js'))))))
let n=0
function prüfe(s){
 const swiss=!!s.sw,raw=JSON.stringify(s)
 assert.equal(s.waffenstand,5)
 assert(swiss?alt.lesen(raw):alt.restore(raw,s.op),'Ungültige Quelle '+s.op)
 if(process.argv.includes('--quelle'))return ++n
 const read=x=>swiss?lesen(x):restore(x,s.op)
 const u=read(raw)
 assert(u,s.op||'Hauptspiel')
 assert.equal(u.waffenstand,8)
 assert.deepEqual(u.w.slots,s.w.slots.map(erwartet))
 assert.deepEqual(read(JSON.stringify(u)),u)
 assert.equal(read(JSON.stringify({...s,w:{...s.w,underStock:{}}})),null)
 n++
 return u
}
for(const op of [null,'tower','vault','hotel','port','depot',...Array.from({length:12},(_,j)=>'swiss'+String(j+1).padStart(2,'0'))])prüfe(op?.startsWith('swiss')?alt.fresh(op):alt.newGame(false,op))
for(const id of ['sg550','pump','double','rotation']){
 const s=alt.newGame(false,'tower')
 s.t=5;s.startSide='pistol';s.startGuns=[id,'lever'];s.w.slot=1
 s.w.slots=[s.startSide,...s.startGuns].map(alt.makeGun)
 const g=alt.current(s.w)
 if(id==='sg550'){
  alt.setConfig(g,{...alt.config(g),support:'angled',magazine:'long'})
  alt.updateWeapons(s,{reload:true},1/120)
  assert(s.w.reload)
  for(let i=0;i<240;i++){
   s.t+=1/120;alt.updateWeapons(s,{},1/120)
   if(i%60===0)prüfe(s)
  }
 }else{
  const spec=alt.loadedSpec(id,null,'explosive')
  assert.equal(spec.pellets,1)
  alt.launchSalvo(s,{...g,origin:{x:s.p.x,y:s.p.y+1.5,z:s.p.z},load:'explosive',damage:spec.damage,range:spec.range,serial:++s.w.serial},[{x:0,y:0,z:-1}])
  const u=prüfe(s)
  if(!process.argv.includes('--quelle'))assert.equal(u.projectiles[0].rays.length,1)
 }
}
console.log(n,'Referenzstände aus cdd5b7f',process.argv.includes('--quelle')?'validiert':'erfolgreich übernommen')

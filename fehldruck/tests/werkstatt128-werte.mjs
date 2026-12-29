// Alle Hauptladungen und beide unabhängigen Magazine gegen die abgegebenen
// Schüsse prüfen. Bei knappen Vorräten kann die tatsächliche Ladung abweichen.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {applyDefault,createWeapons,makeGun,weaponSpec,loadedSpec,planConfig,updateWeapons} from '../weapons.js'
import {config,validConfig,fireModes} from '../ausruestung.js'
import {loadTypes,setRounds} from '../munition.js'
import {shotNoise,knallFaktor} from '../schussknall.js'
import {schussweite} from '../swiss-schall.js'
import {vergleichsdaten,printStats} from '../werkstatt-daten.js'

const s=newGame()
s.t=5
Object.assign(s.p,{x:32.1,y:0,z:80.5,yaw:0,pitch:0,eye:1.65})
const meter=x=>String(Math.round(x*100)/100).replace('.',',')+' m'
function pruefe(id,wahl,load='normal',patronen){
 const w=s.w=createWeapons(),g=w.slots[0]=makeGun(id)
 const c={...config(g),...wahl},ort=[id,c.fireMode,c.muzzle,load,c.links,c.rechts].join(' ')
 assert(validConfig(g,null,c),ort)
 w.mods={[id]:{config:c,load}}
 w.aim=1
 applyDefault(w,g)
 if(patronen)setRounds(g,patronen)
 const blatt=printStats(id,weaponSpec(w,g),g)
 const werte=patronen?null:vergleichsdaten(id,w).werte
 if(c.akimbo){
  const plan=planConfig(w,c)
  assert(plan.ok&&plan.gun.left,ort)
  w.slots[0]=plan.gun
 }
 const schuesse=[]
 updateWeapons(s,{fire:true,pressed:true,aim:true},1/120,e=>{
  if(e.type==='shot')schuesse.push(e)
 })
 assert(schuesse.length,ort)
 const wert=name=>{
  const zeile=blatt.split('<dt>'+name+'</dt><dd>')[1]?.split('</dd>')[0].split('</del> ').at(-1)
  if(werte)assert.equal(zeile,werte[name],ort+' '+name)
  return zeile
 }
 const laut=fn=>meter(Math.max(...schuesse.map(fn)))
 assert.equal(wert('Knall · Hauptspiel'),laut(a=>shotNoise(a).report),ort)
 assert.equal(wert('Knall · Kampagne'),laut(a=>schussweite(id,a.silent)*knallFaktor(a)),ort)
 const schaden=schuesse.reduce((summe,a)=>{
  const spec=loadedSpec(a.id,a.variant,a.load)
  return summe+a.pellets*(spec.bodyDamage??a.damage)
 },0)
 const text=wert('Direktschaden')
 const ergebnis=text.split(' = ').at(-1).split(' × ').reduce((x,y)=>x*Number(y.replace(',','.')),1)
 assert.equal(ergebnis,schaden,ort+' · '+text)
 return text
}
const sorten=loadTypes('snake'),fach=['standard',...sorten]
let anzahl=0
for(const fireMode of fireModes('snake'))for(const muzzle of ['standard','suppressor']){
 let belegt=0
 for(const load of sorten)for(const links of fach)for(const rechts of fach){
  pruefe('snake',{fireMode,muzzle,links,rechts},load)
  belegt++
 }
 assert.equal(belegt,448)
 anzahl+=belegt
}
assert.equal(pruefe('snake',{fireMode:'both',links:'subsonic',rechts:'normal'}),'30 + 34 = 64')
assert.equal(pruefe('double',{fireMode:'both'}),'18 × 16 = 288')
assert.equal(pruefe('double',{fireMode:'both'},'normal',['slug','normal']),'112 + 9 × 16 = 256')
assert.equal(pruefe('double',{fireMode:'both'},'normal',['normal']),'9 × 16')
assert.equal(pruefe('nitro',{fireMode:'both'}),'2 × 228 = 456')
assert.equal(pruefe('nitro',{fireMode:'both'},'normal',['normal']),'228')
assert.equal(pruefe('af2011',{akimbo:true}),'2 × 39 = 78')
for(const id of ['double','nitro','af2011'])for(const fireMode of fireModes(id)){
 for(const load of loadTypes(id))pruefe(id,{fireMode},load)
}
console.log(anzahl,'Snake-Belegungen in fünf Feuerarten, jeweils mit und ohne Aufsatz, sowie drei weitere Doppelläufe geprüft.')

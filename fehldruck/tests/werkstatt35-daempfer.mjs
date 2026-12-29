// Die Tabellenwerte gegen die tatsächliche Mündung und das Schussereignis prüfen.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {createWeapons,makeGun,applyDefault,weaponSpec,muzzle,updateWeapons} from '../weapons.js'
import {config,validConfig} from '../ausruestung.js'
import {daempferStufe} from '../werkstatt-33.js'
import {sdModelle} from '../werkstatt-sd.js'
import {treffer} from '../werkstatt-suche.js'
import {vergleichsdaten,printStats} from '../werkstatt-daten.js'
import {shotNoise,knallFaktor} from '../schussknall.js'
import {schussweite} from '../swiss-schall.js'

const ids=treffer('Dämpfer abnehmbar')
assert.equal(ids.length,100)
const ohneSD=ids.filter(id=>!sdModelle[id])
assert.deepEqual(ohneSD.sort(),['revolver','sw500','shield','saa','rhino','m1919','lewis',
 'chauchat','bren','dp27','cop357','tkb059','corner','nitro','rsh12','alien','axe','af2011','snake','chronos','intervention','tomahawk'].sort())
const s=newGame()
s.t=5
Object.assign(s.p,{x:32.1,y:0,z:80.5,yaw:0,pitch:0,eye:1.65})
const zahl=n=>String(Math.round(n*100)/100).replace('.',',')
let schuesse=0
for(const id of ids){
 // Die Waffe kann ohne Kit verglichen werden, auch wenn der Aufsatz eines erfordert.
 const serie=vergleichsdaten(id,{mods:{}}).werte
 assert.equal(serie['Front zur Serie'],'0 cm',id)
 const gehaeuse=['none','kitmodern','kittaktik'][daempferStufe[id]??0]
 for(const aufsatz of ['standard','suppressor']){
  const w=s.w=createWeapons(),g=w.slots[0]=makeGun(id)
  w.slot=0;w.aim=1
  const start=muzzle(s)
  const c={...config(g),gehaeuse,muzzle:aufsatz}
  assert(validConfig(g,null,c),id)
  w.mods={[id]:{config:c}}
  applyDefault(w,g)
  const {werte}=vergleichsdaten(id,w)
  const blatt=printStats(id,weaponSpec(w,g),g)
  const delta=(start.z-muzzle(s).z)*100
  let schuss
  updateWeapons(s,{fire:true,pressed:true,aim:true},1/120,e=>{if(e.type==='shot')schuss=e})
  assert.equal(schuss?.muzzle,aufsatz,id)
  assert.equal(schuss.silencer,aufsatz==='suppressor',id)
  if(aufsatz==='suppressor')assert(delta>0,id)
  const soll={
   'Front zur Serie':(delta>0?'+':'')+zahl(delta)+' cm',
   'Knall · Hauptspiel':zahl(shotNoise(schuss).report)+' m',
   'Knall · Kampagne':zahl(schussweite(id,schuss.silent)*knallFaktor(schuss))+' m'
  }
  for(const [name,wert] of Object.entries(soll)){
   assert.equal(werte[name],wert,id+' '+name)
   assert(blatt.includes('<dt>'+name+'</dt><dd>'+(serie[name]===wert?'':'<del>'+serie[name]+'</del> ')+wert+'</dd>'),id+' '+name)
   if(aufsatz==='standard')assert.equal(serie[name],wert,id)
  }
  schuesse++
 }
}
console.log(ids.length,'Waffen mit abnehmbarem Dämpfer, davon',ohneSD.length,'ohne SD-Lauf,',schuesse,'Schall- und Längenproben')

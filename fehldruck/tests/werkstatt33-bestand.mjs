// Optional den entpackten fehldruck-Ordner aus 274f6a7 (3.2b) übergeben.
// Der gespeicherte Entwurf ist massgebend, auch nach Änderungen am Kit.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {decodeProfiles} from '../werkstatt-profil.js'
import {restore} from '../save.js'
import {ids32c} from '../werkstatt-32c.js'
import {ids32d} from '../werkstatt-32d.js'
import {neueSorte33} from '../munition.js'
import {alle112} from './arsenal112-liste.mjs'
const quelle=process.argv[2]?pathToFileURL(resolve(process.argv[2])+'/'):new URL('../',import.meta.url)
const {newGame}=await import(new URL('mission.js',quelle))
const {fitsSlot}=await import(new URL('ausruestung.js',quelle))
const {entwurf}=await import(new URL('werkstatt-vorschlag.js',quelle))
const {makeGun,commitConfig,updateWeapons}=await import(new URL('weapons.js',quelle))
const alt=o=>JSON.parse(JSON.stringify(o,(k,v)=>k==='zubehoer'||k==='beschlag'?undefined:v))
// Vor 3.2c bzw. 3.2d fehlte bei diesen Modellen das Detailfeld. Alte Entwürfe
// behalten die Standardausführung auch mitten im Kit-Wechsel.
function erwarteDetail(id,c){
 if(c&&(ids32c.includes(id)||ids32d.includes(id))&&!Object.hasOwn(c,'detail'))c.detail='standard'
}
let profile=0,staende=0
for(const id of alle112){
 for(const stufe of ['serie',false,true,'frei','kitmodern','kittaktik']){
  const p=entwurf(id,null,stufe)
  const eingang=alt({version:9,mods:{[id]:p}}),soll=structuredClone(eingang.mods)
  erwarteDetail(id,soll[id].config)
  Object.assign(soll[id].config,{zubehoer:'none',beschlag:'none'})
  assert.deepEqual(decodeProfiles(eingang),soll,id+' '+stufe)
  assert.deepEqual(eingang,alt(eingang))
  profile++
 }
 const s=newGame(false,'tower'),w=s.w
 w.slot=fitsSlot(id,1)?1:0
 s.startSide=w.slot?'pistol':id
 s.startGuns=[w.slot?id:'mp',id==='pump'?'carbine':'pump']
 w.slots=[s.startSide,...s.startGuns].map(makeGun)
 s.t=5
 const p=entwurf(id,null,process.argv[2]?'kittaktik':'frei')
 w.mods={[id]:p}
 assert(commitConfig(w,p.config,s.t),id)
 const t=w.install.duration
 for(const phase of [.25,.78,1.1]){
  while(s.t<5+phase*t){
   s.t+=1/120
   updateWeapons(s,{},1/120,()=>{})
  }
  const vorher=alt(s),nachher=restore(JSON.stringify(vorher),s.op)
  assert(nachher,id+' '+phase)
  for(const g of vorher.w.slots)erwarteDetail(g.id,g)
  erwarteDetail(id,vorher.w.mods[id].config)
  for(const c of [vorher.w.install?.before,vorher.w.install?.after])erwarteDetail(id,c)
  // Von 3.2b kommt bei sieben Modellen genau ein leeres Reservefach
  // hinzu. Auch der Munitionsstand vor dem Einrasten muss dazu passen.
  const sorte=neueSorte33(id),g=vorher.w.slots[w.slot]
  if(sorte&&g.baureihe===4){
   g.baureihe=7
   g.stock[sorte]=0
   if(vorher.w.install?.ammo)vorher.w.install.ammo.stock[sorte]=0
  }
  for(const k of ['slots','mods','install']){
   if(vorher.w[k]!=null)assert.deepEqual(alt(nachher.w[k]),vorher.w[k],id+' '+k)
   else assert.equal(nachher.w[k],vorher.w[k])
  }
  for(const g of nachher.w.slots)assert(g.zubehoer==='none'&&g.beschlag==='none')
  staende++
 }
}
assert.equal(profile,672)
assert.equal(staende,336)
console.log({profile,staende})

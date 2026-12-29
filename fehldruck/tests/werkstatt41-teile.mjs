// node tests/werkstatt41-teile.mjs
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {getrennt} from './werkstatt-kontakt.mjs'
import {config,groups,validConfig,waehleTeil,capacity,fitsSlot} from '../ausruestung.js'
import {neu136,zug136,funk136} from '../arsenal136.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {treffer} from '../werkstatt-suche.js'
import {current,hauptSpec,applyDefault,makeGun} from '../weapons.js'
import {newGame} from '../mission.js'
import {restore} from '../save.js'
import {schiessstand} from '../progress.js'
import {aufnahmen41,stiele41} from '../teile41.js'

globalThis.document={createElement:()=>({getContext:()=>({fillText(){},drawImage(){}})})}
const {benchModel}=await import('../arms.js')
let bilder=0,staende=0
const optionen=(g,key)=>groups(g).find(r=>r.key===key).options
function modell(id,c,mag=capacity({id,...c})){
 assert(validConfig({id},null,c),id+' '+JSON.stringify(c))
 const mods={[id]:{config:c}}
 assert.deepEqual(decodeProfiles({version:9,mods}),mods)
 const bild=benchModel(id,mods[id],false,false,{mag})
 const inseln=getrennt(bild)
 assert.equal(inseln.length,1,id+' '+c.gehaeuse+' '+c.extra+' '+c.support+' '+inseln.map(q=>q.name))
 bilder++
 return bild
}
const gelenke={chronos:'Fokusring',gaemse:'Greifer',javelin:'javelin-R',intervention:'intervention-R',tomahawk:'Tomahawk links',billard:'Granatkammer',hornisse:'Klappausleger',m2:'Faltstütze'}
for(const id of neu136){
 const basis={id,...config({id})}
 const formen=optionen(basis,'gehaeuse')
 const [titel,wahl]=aufnahmen41[id]
 const [serie,eins,zwei]=Object.keys(wahl)
 assert.equal(serie,'none')
 const kits=['kitmodern','kittaktik'].map(k=>entwurf(id,null,k).config.extra)
 assert.deepEqual(kits.sort(),[eins,zwei].sort())
 assert(!validConfig({id},null,{...config({id}),extra:'fremd'}))
 assert(treffer(titel,'136').includes(id),id+' '+titel)
 // Auch ein gespeicherter alter Basisentwurf bleibt ohne neue Extras.
 for(const stufe of ['serie','frei','kitmodern','kittaktik']){
  const plan=entwurf(id,null,stufe),s=newGame(false,'tower'),{w}=s
  w.slot=fitsSlot(id,0)?0:1
  s.startSide=w.slot?'pistol':id
  s.startGuns=[w.slot?id:'mp','lever']
  w.slots=[s.startSide,...s.startGuns].map(makeGun)
  s.t=3
  w.mods={[id]:plan}
  applyDefault(w,current(w))
  const geladen=restore(JSON.stringify(s),s.op)
  assert(geladen,id+' '+stufe+' Kontrollpunkt')
  assert.deepEqual(config(current(geladen.w)),plan.config)
  assert.deepEqual(current(geladen.w),current(w))
  staende++
 }
 for(const {value:gehaeuse} of formen){
  const c=waehleTeil(basis,'gehaeuse',gehaeuse)
  assert.deepEqual(optionen({id,...c},'extra').map(o=>o.value),Object.keys(wahl))
  for(const extra of [eins,zwei,serie]){
   for(const support of id==='tomahawk'?Object.keys(stiele41):[c.support]){
    const b=modell(id,{...c,extra,support})
    for(const k of [eins,zwei]){
     const q=b.getObjectByName(wahl[k][0])
     assert.equal(!!q,extra===k,id+' '+k)
     if(q){
      assert.equal(q.parent.name,gelenke[id])
      assert(q.children.some(o=>o.isMesh&&o.geometry.attributes.paint))
     }
    }
    if(id==='m2')assert.equal(!!b.getObjectByName('Serienbein'),extra===serie)
    if(id==='tomahawk'){
     assert.equal(!!b.getObjectByName('Axtrücken'),extra===serie)
     const name=support==='none'?'Stiel':stiele41[support][0]
     assert.equal(b.getObjectByName(name).parent.name,'Tomahawk links')
    }
   }
  }
 }
}
const gl=entwurf('billard',null,'kittaktik').config
const kurz=waehleTeil({id:'billard',...gl},'schaft','none')
assert.equal(kurz.beschlag,'none')
assert(!validConfig({id:'billard'},null,{...kurz,beschlag:'polster'}))
assert(optionen({id:'billard',...kurz},'beschlag').find(o=>o.value==='polster').disabled)
const lauf=modell('billard',kurz).getObjectByName('Verlängerter Lauf')
assert.equal(lauf.parent.name,'Granatkammer')
for(const [id,magazine,n] of [['chronos','compactDrum',32],['tomahawk','stick',24],['intervention','clear',7],['chronos','clear',12],['tomahawk','clear',12]]){
 const c={...config({id}),magazine}
 assert.equal(capacity({id,magazine}),n)
 const voll=modell(id,c,n),eins=modell(id,c,1),leer=modell(id,c,0)
 const vorrat=b=>b.getObjectByName('Magazin · '+magazine).getObjectByName('Sichtpatronen')
 assert(vorrat(voll).children[0].geometry.drawRange.count>vorrat(eins).children[0].geometry.drawRange.count)
 assert(!vorrat(leer))
 if(magazine==='clear')assert(voll.getObjectByName('Klarsichthülle').material.transparent)
}
assert.equal(zug136({extra:'felszahn',beschlag:'haken'}).weite,44)
assert.equal(zug136({extra:'eisgriff'}).weite,32)
assert.deepEqual(funk136({extra:'fachwerk',zubehoer:'antenne'}),{limit:16,radius:134})
assert.deepEqual(funk136({extra:'sprint',beschlag:'akku'}),{limit:29,radius:75})
const w=schiessstand('m2',{}).w
const rueckstoss=(stand,extra)=>hauptSpec({...w,m2Stand136:stand},{...current(w),extra}).kick
assert.equal(rueckstoss(null,'none'),rueckstoss(null,'gitterbein'))
assert(rueckstoss({},'gitterbein')<rueckstoss({},'none'))
assert(rueckstoss({},'kufe')>rueckstoss({},'none'))
console.log({modelle:neu136.length,bilder,staende})

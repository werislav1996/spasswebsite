// node tests/akimbo43-werkstatt.mjs
import assert from 'node:assert/strict'
import {waffenklassen} from '../werkstatt-klassen.js'
import {modelle,treffer,fundTreffer} from '../werkstatt-suche.js'
import {config,groups,validConfig,waehleTeil,canPair,fitsSlot,paarConfig} from '../ausruestung.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {ausgabeplan,bestaetigen,uebergang,planGueltig,sortiment} from '../startauswahl.js'
import {newGame} from '../mission.js'
import {makeGun,planGun,current} from '../weapons.js'
import {schiessstand} from '../progress.js'
import {patronen} from '../beute.js'
import {katalog} from '../werkhof-handel.js'

const ids=key=>waffenklassen.find(k=>k.key===key).ids
const klassen={
 pistolen:ids('pistolen'),mp:ids('mp'),
 revolver:['revolver','sw500','saa','rhino','lemat','rsh12','judge'],
 flinten:['double','w1887','hs10','shockwave','axe']
}
const paare=Object.values(klassen).flat()
const bisher='pistol compact revolver eagle mp mp5 uzi g18 b93 mp7 fmg9 mp9 w1887 hs10 p08 saa m1911 m92 mac10 vz61 rsh12 judge alien axe af2011'.split(' ')
assert.deepEqual(Object.values(klassen).map(l=>l.length),[17,14,7,5])
assert.equal(new Set(paare).size,43)
assert.equal(modelle.length,142)
assert.deepEqual(new Set(modelle.filter(canPair)),new Set(paare))
assert.deepEqual(new Set(katalog.flatMap(([,liste])=>liste).filter(canPair)),new Set(paare))
assert(!canPair('dual'))
assert.deepEqual(treffer('Pistole 08'),['p08'])
assert.deepEqual(treffer('Akimbo Pistole 49'),['p210'])
assert.deepEqual(treffer('MP 44'),['stg44'])
assert.deepEqual(treffer('MP-44'),['stg44'])
assert.deepEqual(treffer('MP 44','akimbo'),[])
for(const [wort,key] of [['Pistole','pistolen'],['MP','mp'],['Maschinenpistole','mp'],['Flinte','flinten'],['Schrotflinte','flinten']]){
 assert.deepEqual(treffer(wort),treffer('',key))
 assert.deepEqual(treffer(wort,'akimbo'),treffer('Akimbo',key))
 assert.deepEqual(treffer('Akimbo '+wort),treffer('Akimbo',key))
}
assert.deepEqual(treffer('Pistolen Laser','akimbo'),treffer('Akimbo Laser','pistolen'))
assert.deepEqual(treffer('Akimbo MP 40'),['mp40'])
assert.deepEqual(treffer('MP-43 Akimbo'),['double'])
for(const {key,label,name} of waffenklassen){
 const liste=modelle.filter(id=>klassen[key]?.includes(id))
 for(const wort of [label,name]){
  assert.deepEqual(treffer(wort,'akimbo'),liste,wort)
  assert.deepEqual(treffer('Akimbo '+wort),liste,wort)
  assert.deepEqual(treffer(wort+' Waffenpaar'),liste,wort)
 }
 assert.deepEqual(treffer('Akimbo',key),liste,key)
}
for(const id of modelle){
 assert.equal(!!fundTreffer(id,'Akimbo Pistolen'),klassen.pistolen.includes(id))
 const wahl=groups(makeGun(id)).find(r=>r.key==='akimbo')
 assert.deepEqual(wahl?.options.map(o=>o.value),paare.includes(id)?[false,true]:undefined,id)
}
const funde=new Set(bisher)
assert.deepEqual(treffer('','akimbo',funde,'gefunden'),modelle.filter(id=>funde.has(id)))
assert.equal(treffer('','akimbo',funde,'offen').length,18)

let vorlagen=0,plaene=0
for(const id of paare){
 const g=makeGun(id),roh=Object.freeze({...config(g),akimbo:true})
 const paar=waehleTeil(g,'akimbo',true)
 assert.deepEqual(paarConfig(id,roh),paar,id)
 const direkt=planGun(g,null,roh)
 assert(direkt.ok,id)
 assert.deepEqual(config(direkt.gun),paar)
 assert.equal(patronen(direkt.gun),patronen(g))
 const einzeln=planGun(direkt.gun,null,waehleTeil(direkt.gun,'akimbo',false)).gun
 assert.equal(einzeln.left,direkt.gun.left)
 assert.equal(patronen(einzeln),patronen(g))
 assert.deepEqual(config(planGun(einzeln,null,paar).gun),paar)
 for(const art of ['serie',false,true,'frei','kitmodern','kittaktik']){
  const profil=entwurf(id,null,art),basis=profil.config
  const c=waehleTeil({id,...basis},'akimbo',true)
  assert(validConfig(g,null,c),id+' '+art)
  assert.equal(c.optic,basis.optic)
  if(!funde.has(id))assert.equal(c.support,basis.support,id+' '+art)
  const mods={[id]:{...profil,config:c}}
  assert.deepEqual(decodeProfiles({version:9,mods}),mods,id)
  const probe=current(schiessstand(id,mods).w)
  assert.deepEqual(config(probe),c,id+' '+art)
  assert.deepEqual(waehleTeil(probe,'akimbo',false),{...c,akimbo:false})
  vorlagen++
 }
 for(const j of [0,1,2])if(fitsSlot(id,j)){
  const wahl=['pistol','carbine','pump'],modus=[]
  wahl[j]=id;modus[j]=true
  const s=newGame(false,'swiss02')
  assert(sortiment(s,j,true).includes(id))
  assert(bestaetigen(s,wahl,modus,true),id)
  assert.deepEqual(config(s.w.slots[j]),paar,id)
  const weiter=uebergang(newGame(false,'swiss03'),s)
  assert(planGueltig(weiter),id)
  assert.deepEqual(config(ausgabeplan(weiter,wahl,[],false).slots[j]),paar,id)
  const extra=ausgabeplan(newGame(false,'tower'),wahl,modus,true)
  assert.deepEqual(config(extra.slots[j]),paar,id)
  plaene++
 }
}
for(const id of ['double','shockwave']){
 const basis=config({id}),g={id,...basis,gehaeuse:'kittaktik',support:'angled',optic:'dot',
  ...(id==='double'?{schaft:'walnut',barrel:'long',fireMode:'both'}:{schaft:'draht',geklappt:true,zubehoer:'schaft'})}
 assert(validConfig(g,null,config(g)))
 const c=waehleTeil(g,'akimbo',true)
 assert.deepEqual(c,{...config(g),akimbo:true,geklappt:false,schaft:'none',zubehoer:'none',...(id==='double'?{barrel:'short'}:{})})
 for(const [key,value] of [['schaft',g.schaft],id==='double'?['barrel','long']:['zubehoer','schaft']]){
  const falsch={...c,[key]:value}
  assert(!validConfig(g,null,falsch))
  assert.equal(decodeProfiles({version:9,mods:{[id]:{config:falsch}}}),null)
  assert.deepEqual(waehleTeil({id,...c},key,value),{...falsch,akimbo:false})
  assert(!planGun(makeGun(id),null,{...c,[key]:'unbekannt'}).ok)
 }
}
console.log('43 Akimbo-Modelle,',vorlagen,'Vorlagen und',plaene,'Startplätze mit Kapitelwechsel und Sondermission geprüft.')

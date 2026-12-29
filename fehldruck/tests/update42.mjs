// node tests/update42.mjs · Werkstatt, Schiessstand und die beiden Sichtlinien in Bern.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {modelle,treffer} from '../werkstatt-suche.js'
import {neu37} from './arsenal100-liste.mjs'
import {pruefeKatalog} from './werkstatt-auswahl.mjs'
import {config,fitsSlot} from '../ausruestung.js'
import {current,GUNS,makeGun,capacity} from '../weapons.js'
import {saveProfiles} from '../werkstatt-profil.js'
import {schiessstand} from '../progress.js'
import {karte} from '../swiss-karte.js'
import {clear,eyes,face,len,stand} from '../space.js'
import {notice} from '../combat.js'

pruefeKatalog(modelle)
assert.deepEqual(treffer('').sort(),Object.keys(GUNS).filter(id=>id!=='dual').sort())
assert.deepEqual(treffer('','neu').sort(),[...neu37].sort())
const dmr=['svd','m14ebr','g28','sg550sn']
assert.deepEqual(treffer('','dmr'),dmr)
assert.deepEqual(treffer(' DMR ','alle'),dmr)
assert.deepEqual(treffer('DMRs'),dmr)
assert.deepEqual(treffer('Kapitel 7','neu'),['mp40','mosin','mg34'])
assert.deepEqual(treffer('Kapitel 12','neu'),['m1919','lewis','chauchat'])
assert.deepEqual(treffer('Kapitel 08 DMR'),['sg550sn'])
assert.deepEqual(treffer('XM-25'),['xm25'])
assert.deepEqual(treffer('xm 25'),['xm25'])
assert.deepEqual(treffer('Portierloge'),['xm25'])
assert.deepEqual(treffer('sg 550-1 sniper'),['sg550sn'])
assert.deepEqual(treffer('Schöllenen','dmr'),['svd','g28'])
assert.deepEqual(treffer('schoellenen','dmr'),['svd','g28'])
assert.deepEqual(treffer('XM25','dmr'),[])
assert.deepEqual(treffer('ohne Treffer'),[])
assert.throws(()=>schiessstand('dual'),RangeError)

const bestand=new Map([['nassfutter.fehldruck.swissman.v1.aktuell','gesichert']])
globalThis.localStorage={getItem:k=>bestand.get(k)??null,setItem:(k,v)=>bestand.set(k,v)}
const lang={...config(makeGun('g28')),magazine:'long'}
assert(saveProfiles({g28:{config:lang}}))
const vorher=new Map(bestand)
for(const id of modelle){
 assert(treffer(GUNS[id].name).includes(id),GUNS[id].name)
 const s=schiessstand(id),w=s.w,g=current(w)
 assert(s.practice&&s.training==='range'&&!s.op&&!s.drill)
 assert.equal(g.id,id)
 assert(fitsSlot(g.id,w.slot))
 assert.equal(w.optic,g.zoom)
 const liste=[...w.slots,...Object.values(w.rack)].filter(Boolean)
 assert.equal(liste.filter(q=>q.id==='pistol').length,1)
 if(id==='g28'){
  assert.deepEqual(config(g),lang)
  // Ein längeres Magazin behält beim Einbau die alte Ladung.
  assert.equal(capacity(g),20)
  assert.equal(g.mag,GUNS.g28.cap)
  step(s,{pressed:true,fire:true},1/120)
  assert.equal(g.mag,GUNS.g28.cap-1)
  assert.equal(current(schiessstand('g28').w).mag,GUNS.g28.cap)
 }
}
assert.deepEqual(bestand,vorher)
console.log(modelle.length,'Modelle,',neu37.length,'Modelle aus Arsenal 100, vier DMRs, Fundorte, Profile und getrennte Übungsvorräte geprüft.')

// Die Glasscheibe bleibt durchsichtig. Das Rollenregal bietet Deckung
// im Gang, nicht mehr auf der freien Seite derselben Regie.
for(const gedeckt of [true,false]){
 const s=newGame(false,'swiss12'),e=s.enemies[19],m=karte(s.op)
 const ziel=m.nodes.Rang,p=m.nodes.Projektorgang
 assert.equal(e.sw.rolle,'shield')
 for(const q of s.enemies)if(q!==e)q.drillAbsent=true
 Object.assign(s.p,{x:p.x+(gedeckt?0:4),y:p.y,z:p.z+(gedeckt?0:2),yaw:face(p,e)})
 assert(stand(s,s.p.x,s.p.y,s.p.z,.32))
 notice(s,ziel,220,false,'explosion',-1)
 for(let i=0;i<25*120&&!e.spur?.suche&&!e.spur?.sicht;i++)step(s,{},1/120)
 if(gedeckt){
  assert(e.spur.suche&&!e.spur.suche.sichern&&len(e,ziel)<.68)
  assert(!e.spur.sicht)
 }else{
  assert(e.spur.sicht)
  assert(clear(s,eyes(e),eyes(s.p),.03,true))
 }
 console.log('Bern',gedeckt?'Suche am Rang':'Sichtkontakt',s.t.toFixed(2)+' s')
}

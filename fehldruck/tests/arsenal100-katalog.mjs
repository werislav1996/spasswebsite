import {neu12} from './arsenal112-liste.mjs'
import {neu120,neu128,neu136} from './arsenal136-liste.mjs'
import {alle142,neu138,neu142} from './arsenal142-liste.mjs'
import {anzahlRahmen} from './werkstatt29a-liste.mjs'
// Unabhängige Modellliste und verschiedene Schreibweisen desselben Modells.
import assert from 'node:assert/strict'
import {alle100,neu37} from './arsenal100-liste.mjs'
import {neu100,arsenal100} from '../arsenal100-profile.js'
import {GUNS,makeGun,planGun,loadTypes} from '../weapons.js'
import {capacity,config,validConfig,canPair,groups} from '../ausruestung.js'
import {validAmmo} from '../munition.js'
import {patronen} from '../beute.js'
import {modelle,treffer,fundTreffer} from '../werkstatt-suche.js'
import {katalog} from '../werkhof-handel.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {grundmodelle,klassen,haupt,seite,uebung} from '../trageplan.js'
import {fundplaetze} from '../swiss-planmarke.js'
import {ausgabeplan} from '../startauswahl.js'
import {newGame} from '../mission.js'
import {lesen} from '../swiss-lauf.js'
import {karte} from '../swiss-karte.js'
import {folge,kennung} from '../swiss-reihenfolge.js'

const norm=s=>s.toLowerCase().normalize('NFD').replace(/akimbo|model(l)?\s*|[^a-z0-9]/g,'')
const namen=new Map()
function merken(id,name){
 const k=norm(name)
 assert(!namen.has(k)||namen.get(k)===id,name+' doppelt als '+namen.get(k)+' und '+id)
 namen.set(k,id)
}
assert.equal(new Set(alle100).size,100)
assert.equal(new Set(alle142).size,142)
assert.deepEqual(neu100,neu37)
assert.deepEqual(modelle.slice(63,100),neu37)
assert.deepEqual(treffer('','neu'),neu37)
assert.deepEqual(modelle.slice(100,112),neu12)
assert.deepEqual(treffer('','112'),neu12)
assert.deepEqual(treffer('Best of 12'),neu12)
for(const [start,ausgabe,begriff] of [[112,neu120,'Spezial 8'],[120,neu128,'Doppelspiel'],[128,neu136,'Einsatz 8'],[136,neu138,'Arsenal 138'],[138,neu142,'Arsenal 142']]){
 assert.deepEqual(modelle.slice(start,start+ausgabe.length),ausgabe)
 assert.deepEqual(treffer(begriff),ausgabe)
}
for(const liste of [grundmodelle,modelle,treffer(),katalog.flatMap(g=>g[1]),klassen.flatMap(g=>g[1]).filter(k=>k!=='dual'),uebung.filter(k=>k!=='dual')]){
 assert.equal(liste.length,142)
 assert.deepEqual(new Set(liste),new Set(alle142))
}
assert.equal(haupt.length,114)
assert.equal(seite.length,42)
assert.deepEqual(new Set([...haupt,...seite]),new Set(alle142))
// Zusätzliche Auslagen an den Nebenwegen von SWISSMAN 5.4.
const funde54={sticky:2,saw:2,luchs:2,gaemse:2,hornisse:4,murmeltier:2,steinwaechter:3,gletscher:2}
for(const [index,id] of alle142.entries()){
 merken(id,GUNS[id].name)
 assert(treffer(GUNS[id].name).includes(id))
 if(index>=63)assert.equal(fundplaetze(id).length,funde54[id]??1,id)
}
assert.equal(namen.size,142)
assert.equal(norm(GUNS.dual.name),norm(GUNS.pistol.name))
assert.equal(grundmodelle.filter(canPair).length,43)
assert.deepEqual(treffer('','akimbo'),modelle.filter(canPair))
assert.deepEqual(treffer('Akimbo','neu'),neu37.filter(canPair))
for(const [id,begriff] of Object.entries({hs10:'HS-10',benelli:'M1014',w1887:'M1887',w1897:'M1897',p08:'Parabellum',p210:'Pistole 49',
 saa:'Peacemaker',mac10:'Ingram M10',ppsh:'PPsch-41',m92:'Beretta M9',stg44:'MP 44',dp27:'DP-28',mag58:'M240',m1918:'Browning Automatic Rifle'})){
 merken(id,begriff)
 assert.deepEqual(treffer(begriff),[id],begriff)
}
// Eine getrennte Modellnummer darf nicht mit dem Versionsfilter 4.4
// zusammenfallen. Die Karte muss denselben Fund wie die Werkstatt zeigen.
for(const text of ['MP 44','mp-44','MP44','MP   44','MP 44 Neuzugang']){
 assert.deepEqual(treffer(text),['stg44'],text)
 assert.deepEqual(modelle.filter(id=>fundTreffer(id,text)),['stg44'],text+' Fundort')
}
assert(treffer('4.4').includes('mp5'))
assert.deepEqual(treffer('Winchester').sort(),['lever','w1887','w1897'])
assert.deepEqual(treffer('Akimbo Flinten'),['double','w1887','hs10','shockwave','axe'])
const s=newGame(false,'swiss02')
for(const id of seite.filter(id=>haupt.includes(id))){
 assert.equal(ausgabeplan(s,[id,id,'pump'],[],true),null)
 assert.equal(ausgabeplan(s,['pistol',id,id],[],true),null)
}
let umbauten=0
for(const id of neu37){
 const g=makeGun(id),c=config(g),teile=groups(g)
 assert.equal(g.mag,arsenal100[id].magazine.standard)
 assert(validConfig(g,null,c)&&validAmmo(g))
 assert.equal(teile.find(r=>r.key==='gehaeuse').options.length,1+anzahlRahmen(id),id)
 assert.equal(teile.some(r=>r.key==='akimbo'),canPair(id))
 const vorher=GUNS[id].pellets>1?['normal','slug']:id==='vp9'?['normal']:['normal','hard']
 assert.deepEqual(loadTypes(id).slice(0,vorher.length),vorher)
 assert(loadTypes(id).length>vorher.length,id+' zusätzliche Ladung')
 const teilewahl=teile.flatMap(r=>r.options.filter(o=>!o.disabled).map(o=>[r.key,o.value]))
 for(const [a,x] of teilewahl)for(const [b,y] of teilewahl){
  const t={...c,[a]:x,[b]:y}
  // Die erwarteten Sperren unabhängig von der Prüfung im Spiel festhalten.
  const gesperrt=id==='sg553'&&t.support==='flamme'&&['twin','compactDrum'].includes(t.magazine)||
   t.schaft==='none'&&(['garand','dp27'].includes(id)&&['hoch','wange'].includes(t.beschlag)||
    id==='mosin'&&t.beschlag==='etui'||['chauchat','m1919'].includes(id)&&t.beschlag==='platte')||
   id==='shockwave'&&t.akimbo&&(t.schaft!=='none'||t.zubehoer==='schaft')||
   t.geklappt&&!['fold','wire','telescopic','draht'].includes(t.schaft)||
   t.zoom&&!['scope','thermal','variable','hybrid'].includes(t.optic)||
   ['sdShort','sd','sdLong','sdHeavy'].includes(t.barrel)&&t.muzzle!=='standard'
  assert.equal(validConfig(g,null,t),!gesperrt,id+' '+JSON.stringify(t))
  if(gesperrt)continue
  const vorher=structuredClone(g),mods={[id]:{config:t}}
  assert.deepEqual(decodeProfiles({version:9,mods}),mods)
  const p=planGun(g,null,t,true,s.w)
  assert(p.ok,id+' '+p.reason)
  assert.deepEqual(g,vorher)
  assert(validAmmo(p.gun)&&p.gun.mag<=capacity(p.gun))
  assert.equal(patronen(g),patronen(p.gun))
  const rueck=planGun(p.gun,null,c,true,s.w)
  assert(rueck.ok&&validAmmo(rueck.gun))
  assert.equal(patronen(g),patronen(rueck.gun))
  umbauten++
 }
}
// Erst beim Import aus Ausgabe 3 die neuen Fächer füllen. Leergeschossene
// und getauschte Plätze bleiben auch beim zweiten Laden unverändert.
for(const n of folge){
 const op=kennung(n),m=karte(op),alt=newGame(false,op)
 alt.difficulty='normal'
 const neue=m.auslagen.filter(f=>f.ausgabe>=4)
 assert(neue.length>=2)
 assert.deepEqual(m.auslagen.slice(-neue.length),neue)
 alt.sw.auslagen=3
 for(const f of neue)delete alt.items[f.id]
 const [eins,zwei,drei]=m.auslagen.map(f=>f.id)
 alt.items[eins].mag=0
 ;[alt.items[zwei],alt.items[drei]]=[alt.items[drei],alt.items[zwei]]
 const jetzt=lesen(JSON.stringify(alt))
 assert.equal(jetzt?.sw.auslagen,11,op)
 for(const [key,g] of Object.entries(alt.items))assert.deepEqual(jetzt.items[key],g)
 for(const f of neue)assert.equal(jetzt.items[f.id].id,f.waffe)
 jetzt.items[neue[0].id].mag=0
 assert.deepEqual(lesen(JSON.stringify(jetzt)).items,jetzt.items)
 jetzt.sw.auslagen=3
 assert.equal(lesen(JSON.stringify(jetzt)),null)
}
console.log('142 verschiedene Grundmodelle, 43 Paaroptionen,',umbauten,'Teilekombinationen und 13 Übernahmen aus Ausgabe 3 geprüft.')

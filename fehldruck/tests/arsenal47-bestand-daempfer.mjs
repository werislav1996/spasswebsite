import {alt47} from './arsenal63-liste.mjs'
// node tests/arsenal47-bestand-daempfer.mjs [Pfad zur Ausgabe 2c43849/fehldruck]
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {makeGun,GUNS,commitConfig,current,updateWeapons} from '../weapons.js'
import {config,groups,validConfig,fitsSlot} from '../ausruestung.js'
import {decodeProfiles,saveProfiles,profiles} from '../werkstatt-profil.js'
import {newGame} from '../mission.js'
import {restore} from '../save.js'
import {lesen} from '../swiss-lauf.js'
import {karte} from '../swiss-karte.js'
import {fresh} from '../progress.js'
import {aktuell} from './arsenal47-bestand-vergleich.mjs'

const dt=1/120,neu=['double','lever','m60','mg42','shield']
const abnehmbar=Object.keys(GUNS).filter(id=>alt47.includes(id)&&groups(makeGun(id),null).some(row=>
 row.key==='muzzle'&&row.options.some(o=>o.value==='suppressor'&&!o.disabled)))
assert.equal(abnehmbar.length,33)
assert(neu.every(id=>abnehmbar.includes(id)))
function start(engine,id){
 const s=engine.newGame(false,'tower'),seite=fitsSlot(id,0)
 s.t=5;s.startSide=seite?id:'pistol';s.startGuns=[seite?'rifle':id,id==='lever'?'pump':'lever']
 s.w.slots=[s.startSide,...s.startGuns].map(engine.makeGun)
 s.w.slot=seite?0:1
 return s
}
const raw=s=>JSON.stringify(s)
const weiter=(s,engine,zeit)=>{while(s.t<zeit){s.t+=dt;engine.updateWeapons(s,{},dt)}}
const jetzt={makeGun,newGame,updateWeapons}
for(const id of Object.keys(GUNS).filter(id=>alt47.includes(id))){
 const g=makeGun(id),c={...config(g),muzzle:'suppressor'}
 assert(!Object.hasOwn(g,'daempfer'))
 assert(!groups(g,null).some(r=>r.key==='daempfer'))
 assert.equal(validConfig(g,null,c),abnehmbar.includes(id)||id==='vss',id)
 assert(!validConfig(g,null,{...c,silencer:true}))
 if(id==='vss')assert(!validConfig(g,null,{...c,muzzle:'standard'}))
 assert(!validConfig(g,null,{...config(g),daempfer:'standard'}))
 if(!abnehmbar.includes(id))continue
 const s=start(jetzt,id)
 for(const silencer of [true,false]){
  assert(commitConfig(s.w,{...c,muzzle:silencer?'suppressor':'standard'},s.t),id)
  for(const t of [.03,.32,.5]){
   weiter(s,jetzt,(silencer?5:5.5)+t)
   const v=restore(raw(s),s.op)
   assert(v&&v.waffenstand===9,id+' speichern')
   assert.deepEqual(v.w.install,s.w.install)
   assert.equal(current(v.w).silencer,t<.3?!silencer:silencer,id+' Montage')
  }
 }
}
const dateien=new Map(),schluessel='nassfutter.fehldruck.werkstatt.v1'
globalThis.localStorage={getItem:k=>dateien.get(k)??null,setItem:(k,v)=>dateien.set(k,v)}
function frueher(id,daempfer){
 const {muzzle,barrel,slide,carrier,gehaeuse,vorderschaft,detail,zubehoer,beschlag,...c}=config({id})
 if(id==='shield')c.schaft=carrier
 return {...c,silencer:true,daempfer}
}
const auswahl={revolver:{config:{...config({id:'revolver'}),muzzle:'suppressor'}}}
const altprofil={version:6,mods:{revolver:{config:frueher('revolver','schwerlang')}}}
dateien.set(schluessel,raw(altprofil))
assert.deepEqual(profiles(),auswahl)
assert.equal(dateien.get(schluessel),raw(altprofil),'Lesen verändert den Speicher nicht')
assert(saveProfiles(profiles()))
assert.deepEqual(JSON.parse(dateien.get(schluessel)),{version:8,mods:auswahl})
assert.equal(decodeProfiles({version:7,mods:altprofil.mods}),null)
assert.equal(decodeProfiles({version:6,mods:auswahl}),null)
for(const id of neu){
 const c=frueher(id,'standard')
 assert.equal(decodeProfiles({version:6,mods:{[id]:{config:c}}}),null)
}
const falscherStand=newGame()
falscherStand.items.revolver.daempfer='standard'
assert.equal(restore(raw(falscherStand),falscherStand.op),null)
console.log('33 Modelle mit je zwei Montageabläufen, 198 Zwischenstände und das gespeicherte Werkstattprofil geprüft.')

if(process.argv[2]){
 const src=pathToFileURL(resolve(process.argv[2])+'/')
 const alt=Object.assign({},...await Promise.all(['mission','progress','save','swiss-lauf','weapons','ausruestung','combat','werkstatt-profil','werkstatt-teile'].map(k=>import(new URL(k+'.js',src)))))
 function ohneForm(s,id,variant){
  if(!s||typeof s!=='object')return s
  if(Array.isArray(s))return s.map(o=>ohneForm(o,id,variant))
  id=s.id??s.carrier??s.item??id
  variant=s.carrierVariant??s.variant??variant
  if(Object.hasOwn(s,'daempfer'))return aktuell(id,s,variant)
  return Object.fromEntries(Object.entries(s).map(([k,v])=>[k,ohneForm(v,Object.hasOwn(GUNS,k)?k:id,variant)]))
 }
 const konvertiere=s=>{
  const eingang=raw(s),lade=x=>s.sw?lesen(x):restore(x,s.op)
  assert.equal(s.waffenstand,7)
  const quelle=s.sw?alt.lesen(eingang):alt.restore(eingang,s.op)
  assert(quelle,'Originalstand '+s.op+' '+current(s.w).id)
  const v=lade(eingang)
  assert(v,'Übernahme '+s.op+' '+current(s.w).id)
  assert.equal(v.waffenstand,9)
  assert(!raw(v).includes('"daempfer":'))
  assert.deepEqual(v.w,ohneForm(quelle.w))
  const faecher=ohneForm(quelle.items)
  if(quelle.sw){
   // Nur die nach diesem Stand neu eingeführten Auslagen kommen hinzu.
   const serienstand=fresh(s.op)
   for(const f of karte(s.op).auslagen)if(f.ausgabe>(quelle.sw.auslagen??0)){
    assert(!Object.hasOwn(faecher,f.id))
    faecher[f.id]=serienstand.items[f.id]
   }
  }
  assert.deepEqual(v.items,faecher)
  assert.deepEqual(v.projectiles,ohneForm(quelle.projectiles))
  assert.deepEqual(lade(raw(v)),v)
  staende++
  return v
 }
 let staende=0,profile=0
 for(const op of [null,'tower','depot','port','tunnel','vault','bahnhof','hotel','server','zug','sturm','villa',
  ...Array.from({length:13},(_,j)=>'swiss'+String(j+1).padStart(2,'0'))])
  konvertiere(op?.startsWith('swiss')?alt.fresh(op):alt.newGame(false,op))
 assert.deepEqual(abnehmbar.sort(),[...Object.keys(alt.schalldaempfer),...neu].sort())
 for(const [id,formen] of Object.entries(alt.schalldaempfer)){
  for(const daempfer of formen)for(const silencer of [false,true]){
   const c={...alt.config({id}),silencer,daempfer},profil={version:6,mods:{[id]:{config:c}}}
   assert(alt.decodeProfiles(profil))
   assert.deepEqual(decodeProfiles(profil),ohneForm(profil.mods))
   assert.equal(profil.mods[id].config.daempfer,daempfer)
   profile++
  }
  const s=start(alt,id),g=alt.current(s.w),nachher={...alt.config(g),silencer:true,daempfer:formen.at(-1)}
  s.w.mods={[id]:{config:nachher}}
  assert(alt.commitConfig(s.w,nachher,s.t))
  for(const zeit of [5.04,5.33,5.5]){
   weiter(s,alt,zeit)
   const v=konvertiere(s)
   weiter(v,jetzt,5.7)
   assert(current(v.w).silencer&&!v.w.install)
  }
 }
 const s=start(alt,'revolver'),g=alt.current(s.w)
 alt.setConfig(g,{...alt.config(g),silencer:true})
 assert(alt.commitConfig(s.w,{...alt.config(g),daempfer:'schwerlang'},s.t))
 assert(s.w.install)
 for(const zeit of [5.03,5.34]){
  weiter(s,alt,zeit)
  const v=konvertiere(s)
  assert.deepEqual(v.w.install.before,v.w.install.after)
  weiter(v,jetzt,5.7)
  assert(!v.w.install&&current(v.w).silencer)
  assert(restore(raw(v),v.op))
 }
 const falsch=structuredClone(s)
 falsch.w.install.after.daempfer='kurz'
 assert.equal(restore(raw(falsch),s.op),null)
 const ablage=alt.newGame()
 Object.assign(ablage.items.revolver,{silencer:true,daempfer:'schwerlang'})
 assert(konvertiere(ablage).items.revolver.silencer)
 weiter(s,alt,5.7)
 assert(alt.select(s.w,1,s.t))
 assert(konvertiere(s).w.outgoing.gun.silencer)
 for(const id of ['nail','rivet','bow','gl','rocket','quad','harpoon']){
  const schuss=start(alt,id)
  alt.updateWeapons(schuss,{pressed:true,fire:true},dt,a=>{if(a.type==='shot')alt.shot(schuss,a,()=>{})})
  assert.equal(schuss.projectiles.length,1)
  konvertiere(schuss)
 }
 console.log(staende+' Kontrollpunkte aus 2c43849 mit '+profile+' alten Form- und Montagekombinationen übernommen.')
}

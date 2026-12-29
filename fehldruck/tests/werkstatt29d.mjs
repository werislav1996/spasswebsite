// node tests/werkstatt29d.mjs
// Jeder Wechsel geht durch denselben Planer und dieselbe Speicherprüfung wie im Einsatz.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {restore} from '../save.js'
import {shot} from '../combat.js'
import {makeGun,current,commitConfig,updateWeapons,supplies} from '../weapons.js'
import {config,validConfig,groups,waehleTeil,fitsSlot} from '../ausruestung.js'
import {kitIds,kits,kitTraeger} from '../werkstatt-kits.js'
import {ids29d,kits29d,traeger29d} from '../werkstatt-29d.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {modelle,treffer} from '../werkstatt-suche.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {schiessstand} from '../progress.js'
import {patronen} from '../beute.js'
import {unterVorrat,moduleNamen} from '../unterlauf.js'
import {neu29d,neu29e} from './werkstatt29a-liste.mjs'

assert.deepEqual(ids29d,neu29d)
assert.deepEqual(Object.keys(kits29d),neu29d)
assert.equal(new Set(neu29d.map(id=>kits29d[id].kitmodern.name)).size,35)
assert.equal(new Set(modelle).size,100)
const traeger=['stg44','garand','stgw57','sks','fal','g3']
assert.deepEqual(neu29d.filter(traeger29d),traeger)
for(const k of ['2.9d','Modernisierungskit','Laser','Kombimodul']){
 assert.deepEqual(treffer(k,'29d').sort(),neu29d.slice().sort(),k)
}
assert.equal(treffer('Laser').length,86)
assert.equal(treffer('Automatikschrot').length,14)
assert.deepEqual(treffer('Unterlaufmodul','29d').sort(),traeger.slice().sort())
const alle=[...neu29d,...neu29e]
assert.deepEqual(kitIds,alle)
assert.equal(new Set(alle.map(id=>kits[id].kitmodern.name)).size,53)
assert.deepEqual(alle.filter(kitTraeger),[...traeger,'aug','famas'])
for(const k of ['2.9e','Modernisierungskit','Laser','Kombimodul'])
 assert.deepEqual(treffer(k,'29e').sort(),neu29e.slice().sort(),k)
assert.deepEqual(treffer('Unterlaufmodul'),treffer('Automatikschrot'))
assert.equal(treffer('Unterschall').length,10)
assert.equal(treffer('Matchpatrone').length,19)
let staende=0,wechsel=0,wahlen=0,paare=0,schuesse=0
const dt=1/60
function spiel(id){
 const s=newGame(false,'tower'),w=s.w,events=[]
 s.t=5;w.slot=fitsSlot(id,1)?1:0
 s.startSide=w.slot?'pistol':id;s.startGuns=[w.slot?id:'mp',id==='lever'?'carbine':'lever']
 w.slots=[s.startSide,...s.startGuns].map(makeGun)
 const g=current(w)
 function tick(input={},n=1){
  for(let j=0;j<n;j++){
   s.t+=dt;updateWeapons(s,input,dt,e=>{
    events.push(e)
   })
  }
 }
 function lesen(){
  const r=restore(JSON.stringify(s),s.op)
  assert(r,id+' '+g.gehaeuse+' '+g.support+' bei '+s.t)
  for(const k of ['install','reload','switchUnder','underStock','slots'])assert.deepEqual(r.w[k],w[k],id+' '+k)
  assert.deepEqual(r.projectiles,s.projectiles)
  staende++
 }
 function einbau(c){
  assert(commitConfig(w,c,s.t),id+' Einbau '+c.gehaeuse)
  const dauer=w.install.duration
  tick({},Math.ceil(dauer*.37/dt));lesen()
  tick({},Math.ceil(dauer*.41/dt));lesen()
  tick({},Math.ceil(dauer*.32/dt))
  assert(!w.install);assert.deepEqual(config(g),c)
  wechsel++
 }
 return {s,w,g,tick,lesen,einbau,events}
}
for(const id of modelle){
 const grund=config({id})
 if(!alle.includes(id)){
  for(const gehaeuse of ['kitmodern','kittaktik'])assert(!validConfig({id},null,{...grund,gehaeuse}),id)
  continue
 }
 assert.deepEqual(entwurf(id,null,'serie').config,grund)
 for(const art of ['kitmodern','kittaktik']){
  const profil=entwurf(id,null,art),mods={[id]:profil},c=profil.config
  assert.deepEqual(decodeProfiles({version:9,mods}),mods)
  const probe=current(schiessstand(id,mods).w)
  assert.deepEqual(config(probe),c)
  assert.equal(c.gehaeuse,art)
  assert.notEqual(c.laser,'none')
  if(c.akimbo)paare++
  const film=vorfuehrung(probe,profil,'install')
  assert(film.ablauf().marken.some(m=>m.art==='lock'))
  assert.deepEqual(config(current(film.zeige(film.dauer).w)),c)
  assert.deepEqual(config(current(film.zeige(0).w)),grund)
  assert.deepEqual(config(current(film.zeige(film.dauer).w)),c)
  // Alle angebotenen neuen Einzelwahlen prüfen, einschliesslich Rückbau
  // auf ein einfacheres Gehäuse bei noch ausgewählten Kit-Teilen.
  for(const g of [{id,...grund,gehaeuse:art},probe]){
   for(const row of groups(g)){
    assert(row.options.some(o=>o.value===g[row.key]&&!o.disabled),id+' '+row.key)
    for(const o of row.options){
     if(o.disabled)continue
     const teil=waehleTeil(g,row.key,o.value)
     assert(validConfig(g,null,teil),id+' '+row.key+' '+o.value)
     for(const form of ['kitmodern','none']){
      const ab=waehleTeil({id,...teil},'gehaeuse',form)
      assert(validConfig(g,null,ab),id+' Rückbau '+row.key+' '+o.value)
     }
     wahlen++
    }
   }
  }
  const {g,w,tick,lesen,einbau,events}=spiel(id)
  const bestand=patronen(g)
  einbau(c)
  assert.equal(patronen(g),bestand)
  tick({inspect:true});assert(w.inspect)
  tick({},260)
  assert(events.some(e=>e.inspection))
  tick({pressed:true,fire:true})
  tick({},140)
  assert(events.some(e=>e.type==='shot'&&e.id===id))
  if(!g.reserve)supplies(w,true)
  if(!w.reload)tick({reload:true})
  assert(w.reload,id+' Hauptlauf laden')
  tick({},Math.floor(w.reload.duration*.35/dt));lesen()
  tick({},500);assert(!w.reload)
  const nachher=patronen(g)
  einbau(grund);lesen()
  assert.equal(patronen(g),nachher)
 }
}
assert.equal(paare,8)
for(const id of alle.filter(kitTraeger))for(const support of Object.keys(moduleNamen)){
 const {s,w,g,tick,lesen,einbau,events}=spiel(id)
 const c={...entwurf(id,null,'kittaktik').config,support}
 for(const gehaeuse of ['none','kitmodern','kittaktik']){
  assert.equal(validConfig(g,null,{...config(g),gehaeuse,support}),gehaeuse==='kittaktik',id)
 }
 const vor=structuredClone(w.underStock)
 einbau(c)
 const haupt=patronen(g)
 const film=vorfuehrung(g,{config:c},'under')
 const marken=film.ablauf().marken.map(m=>m.art)
 for(const k of ['underSwitch','underOpen','underClose','shot'])assert(marken.includes(k),id+' '+support+' '+k)
 assert.equal(patronen(current(film.zeige(film.dauer).w)),haupt)
 tick({under:true});tick({},8);lesen()
 tick({},14);assert(g.under.active)
 if(!g.under.rounds.length){
  tick({reload:true});tick({},30);lesen();tick({},160)
 }
 const n=unterVorrat(w,g)+g.under.rounds.length
 tick({fire:true,pressed:true})
 const schuss=events.find(e=>e.type==='shot'&&e.id===support&&e.carrier===id)
 assert(schuss,id+' '+support)
 // Das Projektil direkt nach dem Schuss sichern. Die getrennte Waffenuhr
 // unten bewegt weder Welt noch Geschosse.
 const flug=structuredClone(s)
 shot(flug,schuss,()=>{})
 const geladen=restore(JSON.stringify(flug),flug.op)
 assert(geladen,id+' im Flug '+support)
 assert.deepEqual(geladen.projectiles,flug.projectiles)
 staende++
 assert.equal(n-1,unterVorrat(w,g)+g.under.rounds.length)
 lesen()
 tick({},150)
 assert.equal(patronen(g),haupt)
 einbau(waehleTeil(g,'gehaeuse','none'))
 assert(!g.under)
 vor[support==='werfer'?'granaten':support==='flamme'?'gel':'schrot'].normal--
 assert.deepEqual(w.underStock,vor)
 lesen()
 schuesse++
}
// Unveränderte 2.9d-Spielstände einschliesslich offener Montage übernehmen.
for(const [id,k] of [['vss','subsonic'],['m82','match']]){
 const {s,w,g,tick}=spiel(id)
 assert.equal(entwurf(id,null,'kittaktik').load,k)
 assert(g.stock[k]>0)
 assert(commitConfig(w,entwurf(id,null,'frei').config,s.t))
 tick({},6)
 delete g.baureihe
 delete g.stock[k]
 if(w.install.ammo)delete w.install.ammo.stock[k]
 const r=restore(JSON.stringify(s),s.op)
 assert(r,id+' Übernahme')
 assert.equal(current(r.w).stock[k],0)
 assert.equal(patronen(g),patronen(current(r.w)))
 delete g.stock.hard
 assert.equal(restore(JSON.stringify(s),s.op),null)
}
console.log({modelle:alle.length,wechsel,wahlen,paare,staende,schuesse})

import {montierbar,pruefeSuche} from './werkstatt-auswahl.mjs'
import {modul33} from '../werkstatt-33.js'
import {neu142} from '../arsenal142.js'
import {neu138} from '../arsenal138.js'
import {neu136} from '../arsenal136.js'
import {neu128} from '../arsenal128.js'
import {neu120} from '../arsenal120.js'
import {neu12} from './arsenal112-liste.mjs'
// node tests/werkstatt29d.mjs
// Jeder Wechsel geht durch denselben Planer und dieselbe Speicherprüfung wie im Einsatz.
import assert from 'node:assert/strict'
import {radUmbau} from '../aktionen.js'
import {waffenlicht} from '../world-ink.js'
import {newGame} from '../mission.js'
import {restore} from '../save.js'
import {shot} from '../combat.js'
import {makeGun,current,commitConfig,updateWeapons,supplies} from '../weapons.js'
import {config,validConfig,groups,waehleTeil,fitsSlot,canLight,canLaser,traeger as mitModul} from '../ausruestung.js'
import {kitIds,kits,kitTraeger} from '../werkstatt-kits.js'
import {ids29d,kits29d,traeger29d} from '../werkstatt-29d.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {modelle,treffer} from '../werkstatt-suche.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {schiessstand} from '../progress.js'
import {loadTypes,takesLoad} from '../munition.js'
import {patronen} from '../beute.js'
import {eyes,face,len} from '../space.js'
import {unterVorrat,moduleNamen} from '../unterlauf.js'
import {neu29d,neu29e,neu29f,neu29g,neu29h} from './werkstatt29a-liste.mjs'

assert.deepEqual(ids29d,neu29d)
assert.deepEqual(Object.keys(kits29d),neu29d)
assert.equal(new Set(neu29d.map(id=>kits29d[id].kitmodern.name)).size,35)
assert.equal(new Set(modelle).size,142)
const traeger=['stg44','garand','stgw57','sks','fal','g3']
assert.deepEqual(neu29d.filter(traeger29d),traeger)
for(const k of ['2.9d','Modernisierungskit','Laser','Kombimodul']){
 assert.deepEqual(treffer(k,'29d').sort(),neu29d.slice().sort(),k)
}
pruefeSuche('Laser',127,id=>montierbar(id,'laser','on'))
pruefeSuche('Automatikschrot',14,id=>montierbar(id,'support','automatik'))
assert.deepEqual(treffer('Unterlaufmodul','29d').sort(),traeger.slice().sort())
const alle=[...neu29d,...neu29e,...neu29f,...neu29g,...neu29h,...neu12,...neu120,...neu128,...neu136,...neu138,...neu142]
assert.deepEqual([...alle].sort(),[...modelle].sort())
for(const [code,liste] of [['29f',neu29f],['29g',neu29g],['29h',neu29h]]){
 for(const k of ['2.'+code.slice(1),'Modernisierungskit'])
  assert.deepEqual(treffer(k,code).sort(),liste.slice().sort(),k)
}
for(const k of ['Dreiersalve','Einzelfeuer','Dauerfeuer'])
 assert.deepEqual(treffer(k),modelle.filter(id=>id==='metalstorm'&&k==='Dreiersalve'||groups({id}).find(r=>r.key==='fireMode')?.options.some(o=>o.label===k)))
assert.deepEqual(kitIds,alle)
assert.equal(new Set(alle.map(id=>kits[id].kitmodern.name)).size,142)
assert.deepEqual(alle.filter(kitTraeger).sort(),[...traeger,'aug','famas',...Object.keys(modul33)].sort())
for(const k of ['2.9e','Modernisierungskit','Laser','Kombimodul'])
 assert.deepEqual(treffer(k,'29e').sort(),neu29e.slice().sort(),k)
assert.deepEqual(treffer('Unterlaufmodul').sort(),[...treffer('Automatikschrot'),...Object.keys(modul33)].sort())
for(const [wort,sorte] of [['Unterschall','subsonic'],['Matchpatrone','match']]){
 assert.deepEqual(treffer(wort),modelle.filter(id=>takesLoad(id)&&loadTypes(id).includes(sorte)))
}
let staende=0,wechsel=0,wahlen=0,paare=0,schuesse=0
const dt=1/60
function spiel(id){
 const s=newGame(false,id==='alpenblick'?'port':'tower'),w=s.w,events=[]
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
  if(w.reload&&(id==='judge'||id==='snake')){
   lesen()
   tick({},Math.ceil(w.reload.duration/dt)+1)
   assert(!w.reload)
  }
  wechsel++
 }
 return {s,w,g,tick,lesen,einbau,events}
}
for(const id of modelle){
 const grund=config({id})
 assert.deepEqual(entwurf(id,null,'serie').config,grund)
 // Die Modelle 101–142 haben eigene Gehäuse und weiterhin ihre bisherigen Vorlagen.
 if(neu12.includes(id)||neu120.includes(id)||neu128.includes(id)||neu136.includes(id)||neu138.includes(id)||neu142.includes(id)){
  assert(kits[id])
  for(const [art,key] of [[false,'klassik112'],[true,'modern112'],['frei','frei112']]){
   const profil=entwurf(id,null,art),mods={[id]:profil}
   assert.equal(profil.config.gehaeuse,key)
   assert.deepEqual(decodeProfiles({version:9,mods}),mods)
   assert.deepEqual(config(current(schiessstand(id,mods).w)),profil.config)
  }
 }
 for(const art of ['kitmodern','kittaktik']){
  const profil=entwurf(id,null,art),mods={[id]:profil},c=profil.config
  assert.deepEqual(decodeProfiles({version:9,mods}),mods)
  const probe=current(schiessstand(id,mods).w)
  assert.deepEqual(config(probe),c)
  assert.equal(c.gehaeuse,art)
  assert.equal(c.laser!=='none',canLight(id,art),id)
  assert.equal(validConfig({id},null,{...c,laser:'combo'}),canLaser(id,art),id)
  if(c.akimbo)paare++
  const film=vorfuehrung(probe,profil,'install')
  assert(film.ablauf().marken.some(m=>m.art==='lock'))
  assert.deepEqual(config(current(film.zeige(film.dauer).w)),c)
  assert.deepEqual(config(current(film.zeige(0).w)),grund)
  assert.deepEqual(config(current(film.zeige(film.dauer).w)),c)
  // Alle angebotenen neuen Einzelwahlen prüfen, einschliesslich Rückbau
  // auf ein einfacheres Gehäuse bei noch ausgewählten Kit-Teilen.
  for(const g of [{id,...grund,gehaeuse:art},probe]){
   const reihen=groups(g)
   assert.equal(new Set(reihen.map(q=>q.key)).size,reihen.length,id+' doppelte Zeile')
   for(const row of reihen){
    assert(row.options.some(o=>o.value===g[row.key]&&(!o.disabled||row.key==='muzzle'&&o.value==='standard')),id+' '+row.key)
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
  const {s,g,w,tick,lesen,einbau,events}=spiel(id)
  const bestand=patronen(g)
  einbau(c)
  assert.equal(patronen(g),bestand)
  tick({inspect:true});assert(w.inspect)
  tick({},260)
  assert(events.some(e=>e.inspection))
  if(id==='alpenblick'){
   // Die Markierung braucht freie Sicht zum Himmel, dann den Abzug lösen.
   const a=eyes(s.p),ziel={x:32.5,y:0,z:69.25}
   s.p.yaw=face(a,ziel);s.p.pitch=Math.asin((ziel.y-a.y)/len(a,ziel))
   tick({fire:true},90)
  }else tick({pressed:true,fire:true})
  if(id==='gatling'||id==='flamer'||id==='saw')tick({fire:true},36)
  tick({},id==='bow'||id==='compound'?25:140)
  assert(events.some(e=>e.type==='shot'&&e.id===id),id+' Schuss')
  if(id!=='bar'){
   if(!g.reserve)supplies(w,true)
   if(!w.reload)tick({reload:true})
   assert(w.reload,id+' Hauptlauf laden')
   tick({},Math.floor(w.reload.duration*.35/dt));lesen()
   tick({},500);assert(!w.reload)
  }
  const nachher=patronen(g)
  einbau(grund);lesen()
  assert.equal(patronen(g),nachher)
 }
}
assert.equal(paare,11)
for(const id of alle.filter(mitModul))for(const stufe of kitTraeger(id)?['kittaktik']:['kitmodern','kittaktik'])for(const support of Object.keys(moduleNamen)){
 const {s,w,g,tick,lesen,einbau,events}=spiel(id)
 const c={...entwurf(id,null,stufe).config,support,magazine:'standard'}
 for(const gehaeuse of ['none','kitmodern','kittaktik']){
  assert.equal(validConfig(g,null,{...config(g),gehaeuse,support}),!kitTraeger(id)||
   gehaeuse==='kittaktik'&&(!modul33[id]||modul33[id]===support),id)
 }
 if(modul33[id]&&modul33[id]!==support)continue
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
 if(c.detail&&flug.projectiles.length){
  // Ältere Geschosse kennen nur den Träger. Sie behalten seine bisherige Ausführung.
  const alt=structuredClone(flug)
  for(const p of alt.projectiles)delete p.setup.detail
  const uebernommen=restore(JSON.stringify(alt),alt.op)
  assert(uebernommen,id+' alter Flug '+support)
  for(const p of alt.projectiles)p.setup.detail='standard'
  assert.deepEqual(uebernommen.projectiles,alt.projectiles)
 }
 if(support==='werfer'){
  const geschoss=flug.projectiles.find(q=>q.item===support)
  assert.equal(geschoss.carrier,id)
  geschoss.range++
  assert.equal(restore(JSON.stringify(flug),flug.op),null,id+' überlange Modulflugbahn')
 }
 staende++
 assert.equal(n-1,unterVorrat(w,g)+g.under.rounds.length)
 lesen()
 tick({},150)
 assert.equal(patronen(g),haupt)
 einbau(waehleTeil(g,'gehaeuse','none'))
 if(!kitTraeger(id)){
  assert(g.under)
  einbau(waehleTeil(g,'support','none'))
 }
 assert(!g.under)
 vor[support==='werfer'?'granaten':support==='flamme'?'gel':'schrot'].normal--
 assert.deepEqual(w.underStock,vor)
 lesen()
 schuesse++
}
assert.equal(schuesse,84)
// Aktionsrad, normale Beleuchtung und die beiden älteren Lichtfassungen.
const lampen=alle.filter(id=>canLight(id,'kittaktik')&&!canLaser(id,'kittaktik'))
assert.deepEqual(lampen,['bow','taser','flare','xm25','rivet','shield','harpoon'])
for(const id of lampen){
 const {s,g,tick,lesen,einbau}=spiel(id)
 const c=entwurf(id,null,'kittaktik').config
 einbau(c)
 for(const laser of ['combo','on'])assert(!validConfig(g,null,{...c,laser}))
 for(const status of ['none','light']){
  assert(radUmbau(s,'laser',()=>{}))
  tick({},220);lesen()
  assert.equal(g.laser,status,id)
  assert.equal(waffenlicht(s),+(status==='light'),id)
  assert.equal(g.extra,c.extra)
 }
}
for(const id of ['shield','nail']){
 const alt={id,...config({id}),extra:'light'}
 assert(validConfig(alt,null,config(alt)))
 const kit={id,...waehleTeil(alt,'gehaeuse','kitmodern')}
 assert.equal(kit.laser,'light')
 assert.equal(kit.extra,'none')
 assert(!validConfig(kit,null,config({...kit,extra:'light'})))
 const ausbau=id==='shield'?'window':'clear'
 const beide={id,...waehleTeil(kit,'extra',ausbau)}
 assert(validConfig(beide,null,config(beide)))
 assert.equal(beide.laser,'light')
 assert.equal(waehleTeil(beide,'gehaeuse','none').extra,ausbau)
 if(id==='shield')assert.deepEqual(waehleTeil(kit,'gehaeuse','none'),config(alt))
}
for(const [id,magazine] of [['rotation','box'],['uzi','standard']]){
 const {g,einbau,tick,lesen}=spiel(id)
 const c={...config(g),gehaeuse:'kitmodern',magazine:'clear'}
 assert(!validConfig(g,null,{...c,gehaeuse:'none'}))
 einbau(c)
 tick({fire:true,pressed:true});tick({},100)
 const bestand=patronen(g),mag=g.mag
 einbau(waehleTeil(g,'gehaeuse','none'));lesen()
 assert.equal(g.magazine,magazine)
 assert.equal(patronen(g),bestand)
 assert.equal(g.mag,mag)
}
// Vorherige Spielstände einschliesslich offener Montage übernehmen.
for(const [id,k,stand] of [['vss','subsonic'],['m82','match'],['svd','match',3],['m14ebr','match',3],
 ['pistol','match',5],['scar','match'],['mp','subsonic']]){
 const {s,w,g,tick}=spiel(id)
 assert.equal(entwurf(id,null,id==='pistol'?'kitmodern':'kittaktik').load,k)
 assert.equal(g.stock[k],0)
 assert(commitConfig(w,entwurf(id,null,'frei').config,s.t))
 tick({},6)
 if(stand)g.baureihe=stand
 else delete g.baureihe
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

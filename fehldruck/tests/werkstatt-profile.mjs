import {sdLauf,sdModelle} from '../werkstatt-sd.js'
import {alle142} from './arsenal142-liste.mjs'
import {alt47} from './arsenal63-liste.mjs'
// node tests/werkstatt-profile.mjs [unveränderte Ausgabe 0ac730a1/fehldruck]
// Sollwerte aus der Abnahmetabelle, unabhängig von den Menüprofilen.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {GUNS,VARIANTS,makeGun,applyDefault,weaponSpec,planGun,loadTypes,takesLoad,
 current,commitConfig,updateWeapons,select,laserRay} from '../weapons.js'
import {newGame} from '../mission.js'
import {canLaser,canPair,groups,config,validConfig,waehleTeil,upgradeGun,muendungsText,wirksamerSchaft} from '../ausruestung.js'
import {unterTypen} from '../unterlauf.js'
import {decodeProfiles,saveProfiles,profiles} from '../werkstatt-profil.js'
import {restore} from '../save.js'
import {aktuell} from './arsenal47-bestand-vergleich.mjs'
const ziel={
 pistol:['SIG Sauer P226','KSV','DB',true],
 compact:['SIG Sauer P229','KSV','DB',true],
 revolver:['Smith & Wesson Model 29','KSVH','DB',true],
 eagle:['Desert Eagle .50 AE','KSVH','DB',true],
 taser:['TASER X26','–','–',false],
 mp:['HK UMP45','KSV','DB',true],
 mp5:['HK MP5A3','KSV','DB',true],
 uzi:['IMI Mini Uzi','KSV','DB',true],
 carbine:['Colt M4A1','KSVHPM','DB',true],
 sg550:['SIG SG 550','KSVPM','DB',true],
 akm:['AKM','KSVHM','DB',true],
 lever:['Winchester 1894','KSV','DB',true],
 lmg:['FN Minimi','KSHM','DB',true],
 gatling:['M134 Minigun','–','–',false],
 rifle:['Remington 700','SVHPM','DB',true],
 fern:['Accuracy International AWM','SVHPM','DB',true],
 m82:['Barrett M82A1','SHPM','DB',true],
 bow:['Compoundarmbrust','–','–',true],
 pump:['Remington 870','KSV','DB',true],
 double:['Baikal MP-43','CKSV','D',true],
 rotation:['USAS-12','KSV','DB',true],
 gl:['M79 Thumper','–','–',true],
 rocket:['RPG-7','–','–',false],
 flare:['Signalpistole','–','–',false],
 sechser:['Milkor MGL','–','–',true],
 quad:['M202 FLASH','–','–',false],
 nail:['Druckluft-Nagelpistole','CKS','–',true],
 rivet:['Schweres Nagelgewehr','SVH','–',true],
 flamer:['Flammenwerfer','–','–',false],
 bar:['Brechstange','–','–',false],
 shield:['Ballistikschild','KSV','DB',true],
 g18:['Glock 18','KSV','DB',true],
 b93:['Beretta 93R','KSV','DB',true],
 p90:['FN P90','SV','DB',false],
 vector:['KRISS Vector','KSV','DB',true],
 mp7:['HK MP7A1','KSV','DB',true],
 bizon:['PP-19 Bizon','KSV','DB',true],
 scar:['FN SCAR-H','KSVHPM','DB',true],
 aug:['Steyr AUG A1','KSVM','DB',false],
 famas:['FAMAS F1','KSVM','DB',false],
 g36c:['HK G36C','KSVM','DB',true],
 spas:['Franchi SPAS-12','KSV','DB',true],
 aa12:['AA-12','KSVH','DB',true],
 m60:['M60','SHM','DB',true],
 mg42:['MG 42','SHM','DB',true],
 vss:['VSS Vintorez','SRF','fest',true],
 harpoon:['Pneumatisches Harpunengewehr','–','–',true]
}
const sonder={
 dual:'SIG Sauer P226 Akimbo',kurier:'HK UMP45 SD',kurz:'HK UMP45 CQB',match:'SIG Sauer P226 Match',
 sturm:'Colt M4A1 Assault',prisma:'Remington 700 Prisma',sehne:'Compoundarmbrust Schnellzug'
}
const schlitten={
 pistol:['match','light','tactical','stainless','extended'],compact:['light','tactical','stainless'],
 g18:['match','light','tactical','stainless','extended'],b93:['match','light','stainless'],
 eagle:['heavy','tactical','stainless'],shield:['light','tactical','stainless']
}
const lauf={C:'compact61',K:'short',S:'standard',V:'long',H:'heavy',P:'precision',M:'sleeve',R:'rippe70',F:'band70'}
const fest={match:'compensator',sturm:'brake',kurier:'suppressor',vss:'suppressor'}
// Gabel- und Keilschaft werden als eigene Teile gespeichert und verwenden
// für den Anschlag die Werte von Skelettschaft bzw. Schaftauflage.
const neueSchaefte=new Set('mp mp5 vector mp7 bizon carbine sg550 akm scar g36c rifle m82 rotation aa12'.split(' '))
const wirkung={gabel:'skeleton',keil:'brace'}
const ids=Object.keys(ziel)
assert.equal(ids.length,47)
assert.deepEqual([...ids].sort(),[...alt47].sort())
assert.equal(alle142.length,142)
assert.deepEqual(Object.keys(GUNS).sort(),[...alle142,'dual'].sort())
assert.deepEqual(Object.keys(sonder).sort(),[...Object.keys(VARIANTS),'dual'].sort())
for(const [k,name] of Object.entries(sonder))assert.equal((VARIANTS[k]??GUNS[k]).name,name)
const dual=upgradeGun({id:'dual',silencer:false,alt:false,fireAt:1})
assert.equal(dual.id,'pistol')
assert.deepEqual(config(dual),{...config({id:'pistol'}),akimbo:true})
assert(upgradeGun({id:'pistol',alt:true,silencer:false}).silencer)
assert(!validConfig({id:'dual'},null,config(dual)))
const speicher=new Map()
globalThis.localStorage={getItem:k=>speicher.get(k)??null,setItem:(k,v)=>speicher.set(k,v)}
const roh=JSON.stringify
let einzeln=0,paare=0,matrix=0,gesperrt=0,geladen=0
const varianten=id=>[null,...Object.keys(VARIANTS).filter(k=>VARIANTS[k].id===id)]
for(const id of ids)for(const v of varianten(id)){
 const [name,laenge,anbau,abnehmbar]=ziel[id]
 assert.equal(GUNS[id].name,name)
 const ort=v??id,g=makeGun(id),basis=config(g,v),menue=groups({...g,...basis},v)
 const werte=k=>menue.find(row=>row.key===k)?.options.map(q=>q.value)
 const laufwahl=laenge==='–'||v==='kurz'||v==='kurier'?['standard']:Array.from(laenge,b=>lauf[b])
 if(!fest[ort]&&v!=='kurz')laufwahl.push(...(sdModelle[id]??[]))
 const muendung=fest[ort]?[fest[ort]]:anbau==='DB'?['standard','suppressor','brake']:anbau==='D'?['standard','suppressor']:['standard']
 if(id==='double')muendung.push('duplex')
 if(muendung.includes('brake')&&!fest[ort]&&id!=='shield')muendung.push('flash','linear')
 const schlittenwahl=['standard',...(schlitten[id]??[])],schaefte=werte('schaft')??[basis.schaft]
 const traeger=id==='shield'?['factory','strap']:['factory']
 for(const [key,options] of Object.entries({barrel:laufwahl,muzzle:muendung,slide:schlittenwahl,carrier:traeger})){
  assert.deepEqual(werte(key),options.length>1?options:undefined,ort+' '+key)
  assert.equal(basis[key],key==='carrier'?'factory':key==='muzzle'?muendung[0]:'standard')
 }
 if(werte('muzzle'))assert(menue.findIndex(r=>r.key==='barrel')<menue.findIndex(r=>r.key==='muzzle'))
 if(ort==='vss'||v==='kurier')assert.equal(muendungsText(id,v),'Schalldämpfer integriert')
 assert.equal(schaefte.length>1&&schaefte.includes('none'),abnehmbar,ort)
 for(const k of Object.keys(wirkung))assert.equal(schaefte.includes(k),neueSchaefte.has(id)||k==='gabel'&&['nail','rivet'].includes(id),ort+' '+k)
 if(id==='eagle')assert.deepEqual(schaefte,['none','heavy','draht'])
 if(id==='compact')assert.deepEqual(schaefte,['none','draht'])
 if(id==='shield')assert.deepEqual(schaefte,['none','light'])
 assert.deepEqual(werte('laser'),canLaser(id)?['none','on','light','combo']:undefined,ort)
 if(canLaser(id))assert.deepEqual(menue.find(r=>r.key==='laser').options.map(q=>q.label),['Ohne Modul','Laser','Taschenlampe','Kombimodul'])
 assert.deepEqual(werte('akimbo'),canPair(id)?[false,true]:undefined)
 assert.equal(werte('silencer'),undefined)
 assert.equal(new Set(menue.map(r=>r.key)).size,menue.length)
 const vorgabe=(c,wahl={})=>({[id]:{config:c,...(v?{variant:v}:{}),...wahl}})
 function pruefen(c,wahl={}){
  assert(validConfig(g,v,c),ort+' '+roh(c))
  const mods=vorgabe(c,wahl)
  assert(saveProfiles(mods),ort+' speichern')
  const neu=profiles()
  assert.deepEqual(neu,mods,ort+' lesen')
  const vorher=applyDefault({mods},makeGun(id)),nachher=applyDefault({mods:neu},makeGun(id))
  assert.deepEqual(config(nachher),c,ort+' montiert')
  assert.equal(nachher.silencer,['suppressor','duplex'].includes(c.muzzle)||sdLauf(c.barrel))
  assert.deepEqual(nachher,vorher)
  assert.deepEqual(weaponSpec({mods},vorher),weaponSpec({mods:neu},nachher))
  if(wahl.load)assert.equal(nachher.selected,wahl.load)
  if(wahl.underLoad)assert.equal(nachher.under.selected,wahl.underLoad)
  geladen++
 }
 function ablehnen(c){
  assert(!validConfig(g,v,c),ort+' '+roh(c))
  assert(!planGun(g,v,c).ok)
  assert.equal(decodeProfiles({version:8,mods:vorgabe(c)}),null)
  assert(!saveProfiles(vorgabe(c)))
  gesperrt++
 }
 pruefen(basis)
 for(const key of Object.keys(basis)){
  ablehnen({...basis,[key]:'fremd'})
  const fehlt={...basis};delete fehlt[key]
  if(key==='gehaeuse'||key==='vorderschaft'||key==='detail'||key==='beschlag'||key==='zubehoer'){
   // Das frühere Format enthielt diesen Schlüssel noch nicht.
   assert(!validConfig(g,v,fehlt)&&!planGun(g,v,fehlt).ok&&!saveProfiles(vorgabe(fehlt)))
   assert.deepEqual(decodeProfiles({version:8,mods:vorgabe(fehlt)}),vorgabe(basis))
  }else ablehnen(fehlt)
 }
 for(const teile of [{silencer:true},{laser:'off'},{daempfer:'standard'},{schaft:'none',geklappt:true}])ablehnen({...basis,...teile})
 for(const muzzle of ['standard','suppressor','duplex','brake','compensator','flash','linear'])if(!muendung.includes(muzzle))ablehnen({...basis,muzzle})
 for(const slide of ['standard','match','light','heavy','tactical','stainless','extended'])if(!schlittenwahl.includes(slide))ablehnen({...basis,slide})
 for(const barrel of Object.values(lauf))if(!laufwahl.includes(barrel))ablehnen({...basis,barrel})
 for(const barrel of laufwahl)for(const muzzle of muendung)for(const schaft of schaefte)
 for(const geklappt of [false,true])for(const akimbo of [false,true])for(const slide of schlittenwahl)for(const carrier of traeger){
  const c={...basis,barrel,muzzle,schaft,geklappt,akimbo,slide,carrier}
  const stellung=['fold','wire','telescopic','draht'].includes(schaft)
  if(sdLauf(barrel)&&muzzle!=='standard'||geklappt&&!stellung||akimbo&&!canPair(id)||slide==='extended'&&barrel!=='long'){ablehnen(c);continue}
  if(id==='double'&&akimbo&&(barrel!=='short'||schaft!=='none')){
   assert(!validConfig(g,v,c))
   assert.deepEqual(config(planGun(g,v,c).gun),{...c,barrel:'short',schaft:'none',geklappt:false})
   assert.equal(decodeProfiles({version:8,mods:vorgabe(c)}),null)
   assert(!saveProfiles(vorgabe(c)))
   gesperrt++
   continue
  }
  assert.equal(wirksamerSchaft(c),geklappt?'folded':wirkung[schaft]??schaft,ort+' '+schaft)
  assert.equal(groups({id,...c},v).some(r=>r.key==='geklappt'),stellung)
  pruefen(c)
  matrix++
 }
 // Jeder erreichbare Einzelwert wird einmal mit allen weiteren Menüwerten
 // kombiniert. Auch bedingte Zeilen (Zoom, Schaftstellung, Extended) aufziehen.
 const besucht=new Set(),wartend=[basis]
 while(wartend.length){
  const start=wartend.shift(),waffe={id,...start}
  for(const {key,options} of groups(waffe,v)){
   if(key==='muzzle'&&sdLauf(start.barrel)){
    assert.equal(options.length,1);assert(options[0].disabled);assert.equal(options[0].value,'standard')
    continue
   }
   assert(options.length>=2&&options.some(o=>!o.disabled))
   for(const {value,disabled} of options){
    const c=waehleTeil(waffe,key,value,v)
    if(disabled){
     assert.equal(typeof disabled,'string')
     if(key==='slide'||key==='barrel')assert.match(disabled,/verlängert/)
     ablehnen(c)
     continue
    }
    assert.equal(c[key],value)
    pruefen(c)
    if(start===basis)einzeln++
    else paare++
    const eintrag=key+'='+value
    if(besucht.has(eintrag))continue
    besucht.add(eintrag)
    wartend.push(c)
   }
  }
  for(const load of takesLoad(id)?loadTypes(id,v):[null]){
   const wahl=load?{load}:{}
   pruefen(start,wahl)
   for(const underLoad of unterTypen(start))pruefen(start,{...wahl,underLoad})
  }
 }
}
console.log('47 Grundwaffen, 7 Sonderformen, '+einzeln+' Einzelwahlen, '+paare+' paarweise Wechsel, '+matrix+' Kombinationen, '+geladen+' Speicherprüfungen, '+gesperrt+' Ablehnungen.')

// Historische Schlüssel müssen exakt zum Format passen. Standardwerte
// des neuen Formats dürfen einen beschädigten Altstand nicht verdecken.
const vorher={optic:'iron',silencer:true,laser:'off',fireMode:'single',zoom:0,akimbo:true}
const zehn={...vorher,magazine:'standard',grip:'factory',support:'none',extra:'none'}
const zwoelf={...zehn,schaft:'none',geklappt:false}
const p226={...config({id:'pistol'}),akimbo:true,muzzle:'suppressor'}
for(const [version,c] of [[2,vorher],[3,zehn],[4,zehn],[5,zehn],[6,{...zwoelf,daempfer:'kurz'}],[7,zwoelf]]){
 const lade=config=>decodeProfiles({version,mods:{pistol:{config}}})
 for(const laser of ['none','off','on']){
  assert.deepEqual(lade({...c,laser}),{pistol:{config:{...p226,laser:laser==='on'?'on':'none'}}})
 }
 const {laser,...fehlt}=c
 for(const falsch of [fehlt,{...c,barrel:'standard'},{...c,laser:'unbekannt'},{...c,silencer:1},p226])assert.equal(lade(falsch),null)
}
for(const [id,v] of [['pistol','match'],['carbine','sturm'],['mp','kurier'],['vss',null]]){
 const b=config({id},v)
 const {muzzle,barrel,slide,carrier,gehaeuse,vorderschaft,detail,zubehoer,beschlag,...c}=b
 for(const silencer of [false,true]){
  const mods={[id]:{variant:v??'',config:{...c,silencer}}}
  assert.deepEqual(decodeProfiles({version:7,mods})[id].config,b)
 }
}
for(const carrier of ['factory','strap']){
 const b=config({id:'shield'})
 const {barrel,slide,muzzle,carrier:alt,gehaeuse,vorderschaft,detail,zubehoer,beschlag,...c}=b
 const mods={shield:{config:{...c,schaft:carrier,silencer:true}}}
 assert.deepEqual(decodeProfiles({version:7,mods}).shield.config,{...b,carrier,muzzle:'suppressor'})
}
// Zehn echte Wechsel mit beiden Händen. Die andere Waffe darf weder
// das Modul noch den Schaft oder die bereits geladene linke Seite verlieren.
{
 speicher.clear()
 let s=newGame(false,'tower')
 s.t=4;s.startSide='g18';s.startGuns=['mp7','lever']
 s.w.slots=[s.startSide,...s.startGuns].map(makeGun);s.w.slot=0
 const weiter=()=>{for(let k=0;k<160;k++){s.t+=1/120;updateWeapons(s,{},1/120)}}
 const wechsel=(index,c)=>{
  assert(select(s.w,index,s.t))
  weiter()
  assert(commitConfig(s.w,c,s.t))
  weiter()
  const g=current(s.w)
  assert.deepEqual(config(g),c)
  if(c.laser==='on')assert.notDeepEqual(laserRay(s,'L').origin,laserRay(s,'R').origin)
  const vorher=s
  s=restore(roh(s),s.op)
  assert(s)
  assert.deepEqual(s.w.slots,vorher.w.slots)
 }
 const vorlage=[
  {...config(s.w.slots[0]),slide:'tactical',akimbo:true,schaft:'light'},
  {...config(s.w.slots[1]),akimbo:true,geklappt:true}
 ]
 for(let r=0;r<10;r++)for(const laser of ['on','none'])for(const index of [0,1]){
  wechsel(index,{...vorlage[index],laser})
 }
 for(const [index,c] of vorlage.entries()){
  const g=s.w.slots[index],serie=makeGun(g.id)
  assert.deepEqual(config(g),c)
  assert.equal(g.mag+g.left+g.reserve,serie.mag+serie.reserve)
 }
}
if(process.argv[2]){
 const src=pathToFileURL(resolve(process.argv[2])+'/')
 const alt=Object.assign({},...await Promise.all(['mission','save','weapons','ausruestung','werkstatt-profil','flugbahn'].map(k=>import(new URL(k+'.js',src)))))
 // Auch der Schuss in der Luft und die weggelegte Waffe behalten ihren
 // eigenen Zustand. Die aktuell gezogene Waffe ist dafür keine Vorlage.
 for(const laser of ['off','none','on']){
  const s=alt.newGame(false,'tower'),w=s.w
  s.t=5;s.startSide='pistol';s.startGuns=['mp','lever']
  w.slots=[s.startSide,...s.startGuns].map(alt.makeGun);w.slot=0
  const g=alt.current(w)
  alt.setConfig(g,{...alt.config(g),laser,silencer:true})
  alt.updateWeapons(s,{pressed:true},1/120,e=>{
   if(e.type==='shot')alt.launchSalvo(s,e,[e.direction])
  })
  assert.equal(s.projectiles.length,1)
  alt.select(w,'mp',s.t)
  const text=roh(s)
  assert(alt.restore(text,s.op))
  const neu=restore(text,s.op)
  assert(neu)
  const c=neu.projectiles[0].setup
  assert.equal(c.laser,laser==='off'?'none':laser)
  assert.equal(c.muzzle,'suppressor')
  assert.equal(neu.w.slots[0].laser,c.laser)
  assert.deepEqual(restore(roh(neu),s.op),neu)
  c.laser='off'
  assert.equal(restore(roh(neu),s.op),null)
 }
 let optionen=0,staende=0
 for(const id of ids)for(const v of varianten(id)){
  const g=alt.makeGun(id)
  for(const row of alt.groups(g,v))for(const o of row.options){
   if(o.disabled)continue
   const c=alt.waehleTeil(g,row.key,o.value)
   const eingang={version:7,mods:{[id]:{config:c,variant:v??''}}}
   assert(alt.decodeProfiles(eingang),id+' '+row.key)
   const text=roh(eingang)
   const neu=decodeProfiles(eingang)
   assert.equal(roh(eingang),text)
   assert.deepEqual(neu?.[id].config,aktuell(id,c,v),id+' '+v+' '+row.key+' '+o.value)
   assert.deepEqual(decodeProfiles({version:8,mods:neu}),neu)
   optionen++
  }
 }
 for(const [id,v,wahl] of [
  ['pistol',null,{laser:'off',akimbo:true,silencer:true}],['mp7',null,{laser:'on',akimbo:true,geklappt:true}],
  ['shield',null,{schaft:'strap',extra:'window',silencer:true}],['vss',null,{zoom:1}],
  ['mp','kurier',{laser:'off'}],['mp','kurz',{laser:'on',silencer:true}],['pistol','match',{laser:'on'}],
  ['carbine','sturm',{laser:'off'}],['gatling',null,{extra:'cooling'}]
 ]){
  const s=alt.newGame(false,'tower'),w=s.w,seite=alt.fitsSlot(id,0)
  s.t=4;s.startSide=seite?id:'pistol';s.startGuns=[seite?'rifle':id,'lever']
  w.slots=[s.startSide,...s.startGuns].map(alt.makeGun)
  w.slot=seite?0:1
  if(v)assert(alt.fitVariant(w,v,s))
  const g=alt.current(w),c={...alt.config(g),...wahl}
  if(id==='gatling')g.barrel=4
  w.mods={[id]:{config:c,variant:v??''}}
  assert(alt.commitConfig(w,c,s.t))
  for(const n of [1,39,160]){
   for(let j=0;j<n;j++){s.t+=1/120;alt.updateWeapons(s,{},1/120)}
   const text=roh(s),quelle=alt.restore(text,s.op)
   assert(quelle,id+' alter Ausgangsstand')
   const neu=restore(text,s.op)
   assert(neu,id+' Übernahme')
   assert.equal(neu.waffenstand,9)
   assert.deepEqual(alt.current(neu.w),aktuell(id,alt.current(quelle.w),v))
   assert.deepEqual(neu.w.mods[id].config,aktuell(id,c,v))
   if(quelle.w.install)for(const key of ['before','after']){
    assert.deepEqual(neu.w.install[key],aktuell(id,quelle.w.install[key],v))
   }
   assert.deepEqual(restore(roh(neu),s.op),neu)
   for(const kaputt of [{laser:'off'},{silencer:!alt.current(neu.w).silencer},{slide:'fremd'}]){
    const falsch=structuredClone(neu)
    Object.assign(alt.current(falsch.w),kaputt)
    assert.equal(restore(roh(falsch),s.op),null,id+' beschädigter Waffenstand 9')
   }
   staende++
  }
 }
 console.log(optionen+' echte Optionen und '+staende+' Kontrollpunkte aus 0ac730a1 übernommen.')
}

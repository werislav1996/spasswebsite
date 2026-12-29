import {sammeltHuelsen} from './paar-mechanik.js'
import {teilGueltig53} from './umbau53.js'
import {hatDetail} from './werkstatt-kits.js'
import {art100,huelsen100} from './arsenal100-mechanik.js'
// Das Schema der Waffen ist unabhängig von armory (Dienstplan und Fahrzeuge).
// Es wird ausschliesslich an der frisch geparsten Kopie umgestellt.
import {pruefeUnterlauf,pruefeModule} from './unterlauf-bestand.js'
import {retired,initialAmmo,validAmmo,takesLoad,validLoad,storeAmmo,loadTypes,bisherigeSorten,neueSorte28,neueSorte29fg,neueSorte33,zusatzSorte} from './munition.js'
import {GUNS,preference,makeGun,baureihe,variantFor,capacity,maxReserve,installDuration,planGun,drumReload,pruefeWechsel} from './weapons.js'
import {rahmenNachtragen,canPair,upgradeGun,validConfig,config,fitsSlot,setConfig,migrateConfig} from './ausruestung.js'
import {migrateMods,alteProfile,bisherigeProfile,profilOhneForm,entferneForm} from './werkstatt-profil.js'
import {teileBisSechs,teileAusWaffe,teileBisAchtAusWaffe,migrateParts} from './ausruestung.js'
import {gedaempft,neu47,neu63} from './werkstatt-teile.js'
import {arsenalUebernahme,suchbar} from './arsenal-ladung.js'
import {ausgaben} from './beute.js'
import {spielorte as editions} from './extras.js'
const obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v)
const zahl=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max
const zeit=(t,max)=>Number.isFinite(t)&&t>=0&&t<=max
const bool=v=>typeof v==='boolean'
const schwer=id=>id==='quad'||id==='gatling'
export function exemplare(s){
 return [...s.w.slots,s.w.outgoing?.gun,...(Array.isArray(s.abgelegt142)?s.abgelegt142.map(q=>q?.gun):[]),...Object.values(s.items),...s.enemies.flatMap(e=>[e?.drop?.gun,e?.sideDrop?.gun,e?.rearm?.gun])]
}
const frueher=id=>['revolver','compact'].includes(id)
function basis(g){
 return obj(g)&&typeof g.id==='string'&&Object.hasOwn(GUNS,g.id)&&zahl(g.mag,capacity(g))&&
  zahl(g.reserve,2048)&&zahl(g.count,1e8)&&zahl(g.spent,g.id==='striker'?12:g.id==='lemat'?9:6)&&bool(g.alt)&&bool(g.silencer)&&
  ['L','R'].includes(g.turn)&&Number.isFinite(g.fireAt)
}
function ersteAusgabe(s){
 const w=s.w
 if(!obj(w)||!obj(s.items)||!Array.isArray(w.slots)||w.slots.length!==3||!bool(w.dual)||
    !['pistol','dual'].includes(w.slots[0]?.id)||w.dual&&s.op||!w.dual&&(w.slots[0].left||w.slots[0].id==='dual')||
    !Array.isArray(s.enemies)||s.startSide!=null||s.altbestand!=null)return false
 if(!s.op&&w.dual!==(s.items.dual===null))return false
 const portiere=(g,quelle=false,links=false)=>{
  if(!basis(g)||!zahl(g.left,12)||!altmodell(g)||g.akimbo!==undefined||g.optic!==undefined||
    g.altPlatz!==undefined||g.left&&!['pistol','dual'].includes(g.id))return false
  upgradeGun(g,quelle,links,variantFor(w,g))
  erhalteBolzen(g)
  if(g.id!=='dual')g.grip=alterGriff(w,g)
  return true
 }
 for(const [j,g] of w.slots.entries())if(g){
  if(j&&['dual','pistol'].includes(g.id)||!portiere(g,false,!j&&w.dual))return false
  if(j&&frueher(g.id))g.altPlatz=j
 }
 if(w.outgoing&&!portiere(w.outgoing.gun,false,w.dual&&w.outgoing.gun?.id==='pistol'))return false
 if(w.reload?.id==='dual'){
  w.reload.id='pistol'
  w.reload.hands=['R','L']
 }
 if(w.inspect?.id==='dual')delete w.inspect
 for(const [key,g] of Object.entries(s.items))if(g&&(!portiere(g,true)||g.id==='dual'&&key!=='dual'))return false
 for(const e of s.enemies){
  if(!obj(e)||e.drop&&!portiere(e.drop.gun)||e.rearm&&!portiere(e.rearm.gun))return false
 }
 if(s.op){
  s.startGuns??=[...editions[s.op].guns]
  for(const id of Object.keys(ausgaben[s.op]||{})){
   if(schwer(id))continue
   if(Object.hasOwn(s.items,id))return false
   s.items[id]=makeGun(id)
  }
 }
 if(w.dual)s.logeLeer=true
 delete w.dual
 s.altbestand=true;s.waffenstand=3
 return true
}
const neu=['eagle','sechser','rotation']
function erhalteBolzen(g){
 if(g.id==='bow'&&g.reserve>maxReserve('bow'))g.altReserve=g.reserve
}
const altmodell=g=>!schwer(g.id)&&!neu.includes(g.id)&&['magazine','grip','support','extra','chambers','chamber','altReserve'].every(k=>!Object.hasOwn(g,k))
const alterGriff=(w,g)=>g.id==='pistol'&&g.akimbo&&w.mods?.dual?.grip||w.mods?.[g.id]?.config?.grip||'factory'
const gleich=(a,b)=>Object.entries(a).every(([k,v])=>b?.[k]===v)
const reihe=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
function zweiteAusgabe(s){
 const {w}=s
 if(!Array.isArray(w.slots)||w.slots.length!==3||!obj(s.items)||!Array.isArray(s.enemies))return false
 const portiere=g=>{
  if(!basis(g)||!altmodell(g))return false
  erhalteBolzen(g)
  const {optic,silencer,laser,fireMode,zoom,akimbo}=g
  const alt={optic,silencer,laser,fireMode,zoom,akimbo}
  if(g.id==='dual'){
   const c=config(g)
   if(!gleich(alt,{...config({id:'dual'}),silencer:false}))return false
   Object.assign(g,c)
   return true
  }
  const c=migrateConfig(g.id,variantFor(w,g),alt,alterGriff(w,g))
  if(!c)return false
  setConfig(g,c)
  return true
 }
 if(w.slots.some(g=>g!==null&&!portiere(g))||w.outgoing&&!portiere(w.outgoing.gun))return false
 for(const g of Object.values(s.items))if(g!==null&&!portiere(g))return false
 for(const e of s.enemies)if(!obj(e)||e.drop&&!portiere(e.drop.gun)||e.rearm&&!portiere(e.rearm.gun))return false
 const a=w.install
 if(a!=null){
  const g=w.slots[w.slot]
  if(!obj(a)||!g||!bool(a.locked)||!bool(a.loadLeft))return false
  const v=variantFor(w,g)
  for(const k of ['before','after']){
   a[k]=migrateConfig(g.id,v,a[k],alterGriff(w,{id:g.id,akimbo:a[k]?.akimbo}))
   if(!a[k])return false
  }
  // Version 2 stellte die Teile sofort um, die linke Ladung erst am
  // Einrastpunkt. Eine offene Montage läuft unter der neuen Regel weiter.
  if(!gleich(a.after,g)||a.loadLeft&&g.leftLoaded!==a.locked)return false
  if(!a.locked)setConfig(g,a.before)
  a.initial=g.mag
  a.initialLeft=a.loadLeft?0:g.left
  a.initialReserve=g.reserve+(a.loadLeft&&a.locked?g.left:0)
  a.wasLoaded=!a.loadLeft&&g.leftLoaded
 }
 for(const id of Object.keys(ausgaben[s.op]||{}))if(neu.includes(id)){
  if(Object.hasOwn(s.items,id))return false
  s.items[id]=makeGun(id)
 }
 s.waffenstand=3
 return true
}
function fruehererBestand(s){
 if(s.waffenstand===3)return true
 if(!obj(s.w))return false
 // Vor dem Zurücksetzen der Eingaben prüft die Werkstatt auch offene
 // Kontakte. Alte Stände hatten für alle Griffe die gleiche Schlagdauer.
 if(s.w.contact!=null){
  if(!obj(s.w.contact)||s.w.contact.serie!==undefined)return false
  s.w.contact.serie=true
 }
 // Bei älteren Wechseln fehlen die Anfangsbestände. Sie müssen ihren
 // bereits gespeicherten Ablauf beenden, ohne die Reserve zu schätzen.
 if(s.w.reload!=null){
  const r=s.w.reload
  if(!obj(r)||r.altPlan!==undefined||r.initialReserve!==undefined||r.zugang!==undefined)return false
  r.altPlan=true
 }
 if(s.w.mods!==undefined){
  const mods=migrateMods(s.w.mods)
  if(!mods)return false
  s.w.mods=mods
 }
 if(s.waffenstand===2)return zweiteAusgabe(s)
 return s.waffenstand===undefined&&ersteAusgabe(s)
}
function trommel(kammern,index,mag,n=6){
 return Array.isArray(kammern)&&kammern.length===n&&zahl(index,n-1)&&
  kammern.every(v=>['live','empty','spent'].includes(v))&&
  kammern.filter(k=>k==='live').length===mag&&(!mag||kammern[index]==='live')
}
const rohrFelder=['tubes','tube','seek']
const motorFelder=['spin','phase','temp','hot','motor','thermalAt','rotorIndex']
function schwererBestand(g,s){
 if(g.id==='quad'){
  if(!Array.isArray(g.tubes)||g.tubes.length!==4||!g.tubes.every(bool)||
     g.tubes.filter(Boolean).length!==g.mag||g.tube!==Math.max(0,g.tubes.indexOf(true))||!bool(g.seek)||g.seek&&!suchbar(g)||g.rounds&&new Set(g.rounds).size>1)return false
 }else if(rohrFelder.some(k=>Object.hasOwn(g,k)))return false
 if(g.id==='gatling'){
  if(!zeit(g.spin,1)||!zeit(g.phase,1)||!zeit(g.temp,1)||!zeit(g.thermalAt,s.t+1e-7)||
     !bool(g.hot)||!bool(g.motor)||!zahl(g.rotorIndex,5)||g.hot&&(g.temp<=.35||g.motor)||!g.hot&&g.temp>=1-1e-9)return false
 }else if(motorFelder.some(k=>Object.hasOwn(g,k)))return false
 return true
}
function zweitesMagazin(id,typ,n,aktiv,sorten){
 if(typ!=='coupled')return n===undefined&&aktiv===undefined&&sorten===undefined
 return ['g36c','sg550'].includes(id)&&zahl(n,30)&&bool(aktiv)&&(sorten===undefined||
  Array.isArray(sorten)&&sorten.length===n&&sorten.every(k=>validLoad(id,null,k)))
}
import {geraetGueltig142} from './drohnendienst142.js'
export function pruefeWaffe(g,s,platz=-1){
 if(!g||!teilGueltig53(g)||!geraetGueltig142(g,s))return false
 if(!s.sw&&(g?.dienst!==undefined||g?.herkunft!==undefined))return false
 if(!basis(g)||Object.hasOwn(g,'daempfer')||!zweitesMagazin(g.id,g.magazine,g.zweitMag,g.zweitAktiv,g.zweitRounds)||!pruefeUnterlauf(g,s.t)||!schwererBestand(g,s)||!validAmmo(g,variantFor(s.w,g))||!zahl(g.left,capacity(g))||!bool(g.leftLoaded)||
    !zahl(g.leftSpent,sammeltHuelsen(g.id)?capacity(g):0)||!g.leftLoaded&&(g.left||g.leftSpent||g.leftFireAt)||
    !zeit(g.leftFireAt,s.t+4)||!zeit(g.nextAt,s.t+4)||!zeit(g.fireAt,s.t+4)||
    !zahl(g.mag+g.left+g.reserve,2100)||g.heat!=null&&!zeit(g.heat,1)||g.heatedAt!=null&&!zeit(g.heatedAt,s.t+.01))return false
 if(Object.hasOwn(g,'detail')!==hatDetail(g.id))return false
 if(g.baureihe!==baureihe(g.id))return false
 if(g.pause138!==undefined&&(g.id!=='gotthard'||!zeit(g.pause138,s.t+2.301)))return false
 if(g.glas142!==undefined&&(g.id!=='shield'||!zahl(g.glas142,3)))return false
 if(g.stand142!==undefined&&(g.id!=='steinwaechter'||g.stand142!==true))return false
 if(g.salven142!==undefined&&(g.id!=='metalstorm'||![1,3,6].includes(g.salven142)))return false
 if(g.abgestellt138!==undefined&&(g.id!=='shield'||g.abgestellt138!==true))return false
 if(g.id==='tomahawk'?!bool(g.beil136):g.beil136!==undefined)return false
 if(g.id==='lemat'?!zahl(g.schrot,1)||!zahl(g.schrotReserve,8):g.schrot!==undefined||g.schrotReserve!==undefined)return false
 if(g.id==='lemat'&&g.leftLoaded?!zahl(g.leftSchrot,1):g.leftSchrot!==undefined)return false
 if(g.id==='sw500'&&g.leftLoaded){
  if(!trommel(g.leftChambers,g.leftChamber,g.left,capacity(g))||g.leftChambers.filter(k=>k==='spent').length!==g.leftSpent)return false
 }else if(g.leftChamber!==undefined||g.leftChambers!==undefined)return false
 if(g.id==='f2000'?!zahl(g.kanal,Math.min(3,g.count)):g.kanal!==undefined)return false
 if(g.id==='xm25'?!bool(g.luft):g.luft!==undefined)return false
 if(g.ksg?.pumpBis!=null&&(!zeit(g.ksg.pumpBis,s.t+.621)||g.ksg.pumpBis>g.fireAt))return false
 if(g.id==='sechser'||g.id==='sw500'){
  if(!trommel(g.chambers,g.chamber,g.mag,capacity(g))||g.chambers.filter(k=>k==='spent').length!==g.spent)return false
 }else if(g.chambers!==undefined||g.chamber!==undefined)return false
 // Alte Armbrüste konnten oberhalb der damaligen 15 Bolzen einen
 // Bestandsschutz tragen. Er darf die neue reguläre Grenze nicht senken.
 if(g.altReserve!==undefined&&(g.id!=='bow'||!zahl(g.altReserve,2048)||g.altReserve<=15))return false
 if(g.reserve>Math.max(g.altReserve??0,maxReserve(g.id)))return false
 if(g.handwahl!==undefined&&(!canPair(g.id)||!bool(g.handwahl)))return false
 if(g.spent&&(!huelsen100(g.id)&&!['revolver','double','gl','flare','sechser','sw500'].includes(g.id)||g.mag+g.spent>capacity(g)))return false
 if(g.silencer!==gedaempft(g.muzzle,g.barrel)||g.id!=='gatling'&&g.rotorIndex!==undefined)return false
 if(g.id==='dual')return platz===-1&&!s.op&&g.mag===0&&g.reserve===0&&g.leftLoaded&&
  !g.akimbo&&Object.entries(config({id:'dual'})).every(([k,v])=>g[k]===v)
 const c=config(g),v=variantFor(s.w,g)
 if(!validConfig(g,v,c)||!Object.keys(c).every(k=>g[k]===c[k])||setConfig({...g},c).alt!==g.alt||!canPair(g.id)&&
    (g.left||g.leftLoaded||g.leftFireAt||g.leftSpent)||g.leftSpent+g.left>capacity(g))return false
 if(g.altPlatz!==undefined&&(!s.altbestand||!frueher(g.id)||![1,2].includes(g.altPlatz)||platz!==-2&&g.altPlatz!==platz))return false
 return platz<0||fitsSlot(g.id,platz)||g.altPlatz===platz
}
export function pruefeMontage(s){
 const w=s.w,g=w.slots[w.slot],a=w.install,r=w.reload
 if(!pruefeModule(s)||w.dual!==undefined||s.altbestand!==undefined&&s.altbestand!==true||s.logeLeer!==undefined&&
   (s.logeLeer!==true||s.op||s.items.dual!==null))return false
 if(r?.hands!==undefined&&(!g.akimbo||!Array.isArray(r.hands)||!r.hands.length||
    new Set(r.hands).size!==r.hands.length||!r.hands.every(h=>h==='R'||h==='L')))return false
 if(r&&(!obj(r)||r.id!==g.id||!zweitesMagazin(g.id,r.kind==='koppeln'?g.magazine:null,r.initialZweit,r.initialZweitAktiv,r.initialZweitRounds)))return false
 if(r?.altPlan!==undefined){
  if(r.altPlan!==true||neu63.includes(g.id)||schwer(g.id)||neu.includes(g.id)||g.magazine!=='standard'||g.extra!=='none'||
     g.support!=='none'||g.grip==='rubber'||r.initialReserve!==undefined||r.zugang!==undefined)return false
 }else if(r&&r.kind!=='under'&&(g.id!=='sechser'||r.ammo)&&!pruefeWechsel(w,g,s.t))return false
 if(r?.id==='sechser'&&!r.ammo){
  if(g.id!=='sechser'||!trommel(r.chambers,r.chamber,r.initial)||!zahl(r.initialReserve,maxReserve(g.id))||
    !r.initialReserve||r.initial===6||!zeit(r.start,s.t)||r.closing!==false||r.empty!==!r.initial||
    r.initialLeft!==0||r.fast!==undefined)return false
  const basis={id:g.id,mag:r.initial,chamber:r.chamber,chambers:r.chambers,reserve:r.initialReserve}
  const plan=drumReload(basis,r.start),stand=[...r.chambers]
  if(!reihe(r.marks,plan.marks)||!reihe(r.order,plan.order)||plan.duration!==r.duration||
     !zahl(r.at,plan.marks.length-1))return false
  let mag=r.initial,kammer=r.chamber
  for(const [index,[offset,aktion,,j]] of plan.marks.entries()){
   if(index>=r.at){
    if(s.t>r.start+offset+1/120+1e-7)return false
    break
   }
   if(r.start+offset>s.t+1e-7)return false
   if(aktion==='eject')for(let k=0;k<6;k++)if(stand[k]==='spent')stand[k]='empty'
   if(aktion==='shell'){
    if(!mag)kammer=j
    stand[j]='live';mag++
   }
  }
  if(g.mag!==mag||g.chamber!==kammer||!reihe(g.chambers,stand)||!zahl(r.bonus??0,maxReserve(g.id)+6)||g.reserve!==r.initialReserve+r.initial-mag+(r.bonus??0))return false
 }
 if(a==null)return true
 const v=variantFor(w,g)
 if(!obj(a)||a.id!==g.id||w.reload||w.outgoing||w.mode||!zeit(a.start,s.t)||
    !bool(a.loadLeft)||!bool(a.locked)||!validConfig(g,v,a.before)||!validConfig(g,v,a.after)||
    !zahl(a.bonus??0,maxReserve(g.id))||!bool(a.wasLoaded)||a.loadLeft!==(a.after.akimbo&&!a.wasLoaded))return false
 if(a.load!==undefined&&!validLoad(g.id,v,a.load))return false
 const original={...g,...a.before,mag:a.initial,left:a.initialLeft,reserve:a.initialReserve,leftLoaded:a.wasLoaded}
 if(g.id==='sw500'&&!a.wasLoaded){
  delete original.leftChamber;delete original.leftChambers;delete original.leftChamberLoads
 }
 if(g.id==='lemat'&&a.loadLeft){
  if(!zahl(a.initialSchrot,8))return false
  original.schrotReserve=a.initialSchrot;delete original.leftSchrot
 }else if(a.initialSchrot!==undefined)return false
 if(!zweitesMagazin(g.id,a.before.magazine,a.initialZweit,a.initialZweitAktiv,a.initialZweitRounds))return false
 delete original.zweitMag;delete original.zweitAktiv;delete original.zweitRounds
 if(a.before.magazine==='coupled'){
  original.zweitMag=a.initialZweit
  original.zweitAktiv=a.initialZweitAktiv
  if(a.initialZweitRounds)original.zweitRounds=a.initialZweitRounds
 }
 if(!zahl(a.initial,capacity(original,v))||!zahl(a.initialLeft,capacity(original,v))||
    !a.wasLoaded&&a.initialLeft||!zahl(a.initialReserve,g.id==='bow'?2048:maxReserve(g.id)))return false
 if(a.ammo){
  delete original.rounds;delete original.leftRounds
  Object.assign(original,storeAmmo(a.ammo))
  if(!validAmmo(original,v)||original.selected!==g.selected)return false
 }
 const d=installDuration(g.id,a.before,a.after,a.loadLeft),zeitpunkt=a.start+.69*d
 if(a.duration!==d||s.t>a.start+d+1/120||a.locked&&s.t+1e-7<zeitpunkt||
    !a.locked&&s.t>zeitpunkt+1/120+1e-7)return false
 const plan=planGun(original,v,a.after)
 if(!plan.ok)return false
 const erwartet=a.locked?plan.gun:original
 return g.zweitMag===erwartet.zweitMag&&g.zweitAktiv===erwartet.zweitAktiv&&reihe(g.zweitRounds,erwartet.zweitRounds)&&
  (!a.ammo||JSON.stringify(storeAmmo(erwartet))===JSON.stringify(storeAmmo(g)))&&gleich(config(erwartet),g)&&g.mag===erwartet.mag&&g.left===erwartet.left&&
  g.leftSchrot===erwartet.leftSchrot&&g.schrotReserve===erwartet.schrotReserve&&
  g.leftChamber===erwartet.leftChamber&&reihe(g.leftChambers,erwartet.leftChambers)&&
  g.leftLoaded===erwartet.leftLoaded&&g.reserve===erwartet.reserve+(a.bonus??0)
}

// Ein Fundort bleibt als Tauschplatz bestehen. Ein dort abgelegtes anderes
// Modell zieht mit um. Der neue Kofferinhalt wird Altständen nie geschenkt.
const ersetzt={paint:'mp5',air:'flamer',baton:'fern'}
export const alteOrte=op=>op?({hotel:['fern'],server:['flamer'],vault:['mp5']}[op]||[]):Object.values(ersetzt)
function bisVierteAusgabe(s){
 const w=s.w,weg=g=>retired.includes(g?.id)
 if(!obj(w)||!Array.isArray(w.slots)||w.slots.length!==3||!obj(s.items)||!Array.isArray(s.enemies)||
    !Array.isArray(w.events)||!Array.isArray(w.pulses)||!Array.isArray(s.startGuns??[])||s.altFunde!==undefined)return false
 const active=weg(w.slots[w.slot])
 if(weg(w.slots[0])){
  const g=w.slots[0]=makeGun('pistol')
  if(s.waffenstand!==3){
   for(const key of ['magazine','grip','support','extra'])delete g[key]
   if(s.waffenstand===undefined){
    for(const key of ['optic','akimbo','zoom','laser','fireMode','leftLoaded','leftSpent','leftFireAt','nextAt'])delete g[key]
    w.dual=false
   }
  }
  if(s.waffenstand!==undefined&&(s.op||s.plus))s.startSide='pistol'
  else delete s.startSide
 }
 for(let i=1;i<3;i++)if(weg(w.slots[i]))w.slots[i]=null
 if(active){
  w.slot=w.slots.findIndex(Boolean)
  w.pulses=[];w.burst=0;w.buffer=-1;w.queuedReload=false;w.ready=s.t;w.mode=null
 }
 if(weg(w.outgoing?.gun)){delete w.outgoing;w.pulses=[];w.draw=-1;w.ready=s.t}
 for(const k of ['inspect','reload','install','mode','swing'])if(active||weg(w[k])){
  if(k==='reload'||k==='mode')w[k]=null;else delete w[k]
 }
 if(active||w.contact&&retired.includes(w.contact.id))delete w.contact
 w.events=w.events.filter(e=>!weg(e))
 if(w.mods)for(const id of retired)delete w.mods[id]
 if(w.mods?.rifle?.variant==='prisma'&&['normal','soft'].includes(w.mods.rifle.load))delete w.mods.rifle.load
 if(s.startGuns?.some(k=>retired.includes(k)))s.startGuns=s.startGuns.filter(k=>!retired.includes(k))
 const prior=!s.op&&Object.keys(ersetzt).some(key=>Object.hasOwn(s.items,key))||
   ['hotel','server','vault'].includes(s.op)&&s.armory===5&&s.items.bonus5?.id!==alteOrte(s.op)[0]
 if(prior||s.startGuns?.length<2)s.altFunde=true
 if(!s.op)for(const [key,neu] of Object.entries(ersetzt))if(Object.hasOwn(s.items,key)){
  if(Object.hasOwn(s.items,neu))return false
  s.items[neu]=s.items[key];delete s.items[key]
 }
 for(const [key,g] of Object.entries(s.items))if(weg(g))s.items[key]=null
 for(const e of s.enemies){
  if(!obj(e))return false
  delete e.paintUntil
  if(weg(e.drop?.gun)){e.altTausch=true;delete e.drop}
  if(weg(e.rearm?.gun))delete e.rearm
 }
 if(Array.isArray(s.marks))s.marks=s.marks.filter(q=>q?.effect!=='paint')
 if(!fruehererBestand(s))return false
 for(const g of exemplare(s))if(g&&takesLoad(g.id)){
  if(!zahl(g.mag,512)||!zahl(g.left,512)||g.id==='sechser'&&!Array.isArray(g.chambers))return false
  initialAmmo(g,preference(w,g),true)
 }
 const g=w.slots[w.slot],r=w.reload
 if(g?.baseLoad&&r&&!r.altPlan){
  if(!zahl(r.initial,512)||!zahl(r.initialLeft,512))return false
  r.ammo=storeAmmo(g)
  if(r.initial)r.ammo.rounds=Array(r.initial).fill(g.baseLoad)
  else delete r.ammo.rounds
  if(r.initialLeft)r.ammo.leftRounds=Array(r.initialLeft).fill(g.baseLoad)
  else delete r.ammo.leftRounds
 }
 s.waffenstand=4
 return true
}

// Ausgabe 4 führte bereits sortenreine Reserven und die Reihenfolge der
// Patronen. Nur die neu freigegebenen Sorten dürfen dort fehlen. Ein
// Werkstattprofil kann den Vorrat der Grundsorte in g.reserve halten.
const bisSechs=id=>!['quad','rocket','nail','rivet','flare'].includes(id)&&!(neu47.includes(id)||neu63.includes(id))&&takesLoad(id)
const alteSorte=k=>['normal','hard','soft','fire','explosive','slug','dragon','flash','gas'].includes(k)
const brand4=['eagle','revolver','akm','rifle','fern','m82','bow']
export function sorte4(id,v,k){
 if(schwer(id)||(neu47.includes(id)||neu63.includes(id))||!alteSorte(k)||!validLoad(id,v,k))return false
 if(v==='prisma')return k==='hard'
 if(k==='fire')return brand4.includes(id)
 if(k==='explosive')return id==='m82'||id==='bow'
 return true
}
function limit4(id,k){
 if(k==='fire')return id==='bow'?4:id==='akm'?24:8
 return {explosive:3,dragon:10,flash:5,gas:4,slug:16}[k]??capacity({id})*5
}
function vorrat4(g,a,v){
 const id=g.id
 if(!obj(a)||!obj(a.stock)||!sorte4(id,v,a.selected))return false
 for(const k of ['rounds','leftRounds','chamberLoads']){
  if(a[k]!==undefined&&(!Array.isArray(a[k])||a[k].some(q=>q!==null&&!sorte4(id,v,q))))return false
 }
 const keys=loadTypes(id).filter(k=>alteSorte(k)&&k!==(g.baseLoad??'normal'))
 const vorher=keys.filter(k=>sorte4(id,null,k))
 if(Object.keys(a.stock).length!==vorher.length||!vorher.every(k=>Object.hasOwn(a.stock,k)&&
    zahl(a.stock[k],limit4(id,k))))return false
 a.stock=Object.fromEntries(keys.map(k=>[k,Object.hasOwn(a.stock,k)?a.stock[k]:0]))
 return true
}
export function altbestand(s){
 if(s.waffenstand===5)return true
 const w=s.w
 if(![undefined,2,3,4].includes(s.waffenstand)||!obj(w)||!obj(s.items)||!Array.isArray(w.slots)||
    !Array.isArray(s.enemies)||!Array.isArray(s.startGuns??[])||s.startGuns?.some(schwer)||Object.keys(s.items).some(schwer))return false
 const guns=exemplare(s)
 if(guns.some(g=>schwer(g?.id))||Object.keys(w.mods??{}).some(schwer))return false
 if(s.waffenstand===4){
  for(const g of guns)if(g&&bisSechs(g.id)&&!vorrat4(g,g,variantFor(w,g)))return false
  const g=w.slots[w.slot]
  if(!g)return false
  for(const a of [w.reload,w.install]){
   if(a?.ammo!==undefined&&!vorrat4(g,a.ammo,variantFor(w,g)))return false
   if(a?.load!==undefined&&!sorte4(g.id,variantFor(w,g),a.load))return false
  }
  for(const [id,m] of Object.entries(w.mods??{}))if(m?.load!==undefined&&!sorte4(id,m.variant,m.load))return false
 }else if(!bisVierteAusgabe(s))return false
 s.waffenstand=5
 return true
}


// Nur ein vollständiger alter Bestand darf leere neue Fächer erhalten.
// Auch der Stand vor einem laufenden Wechsel gehört zu diesem Exemplar.
function sortenNachtragen(g,w){
 const neu=zusatzSorte(g.id)
 if(neueSorte33(g.id)){
  if(g.baureihe!==4)return true
 }else if(neu){
  const vor29fg=g.baureihe===5&&neueSorte28(g.id)&&neueSorte29fg(g.id)
  if(!vor29fg&&g.baureihe!==(neu63.includes(g.id)?3:undefined))return true
 }else if(!art100(g.id)||g.baureihe!==3)return true
 // Der P226 fehlten vor 2.8 beide Fächer. Ab Baureihe 5 muss
 // ihr Unterschallvorrat vollständig vorliegen und erhalten bleiben.
 const alt=neu?loadTypes(g.id).filter(k=>k!==neu&&(g.baureihe===5||k!==neueSorte28(g.id))):bisherigeSorten(g.id)
 const basis=g.baseLoad??'normal'
 if(!alt.includes(basis))return false
 const kopien=[g]
 if(g===w.slots[w.slot])for(const r of [w.install,w.reload]){
  if(r?.id!==g.id)continue
  if(r.load&&!alt.includes(r.load))return false
  if(r.ammo)kopien.push(r.ammo)
 }
 for(const q of kopien){
  if(!obj(q.stock)||!alt.includes(q.selected)||Object.keys(q.stock).length!==alt.length-1||
     alt.some(k=>k!==basis&&!Object.hasOwn(q.stock,k)))return false
  if(q.ksg&&!Array.isArray(q.ksg.rohre))return false
  for(const r of [q.rounds,q.leftRounds,q.ksg?.wahl,...(q.ksg?.rohre??[])])if(r!==undefined&&(!Array.isArray(r)||r.some(k=>!alt.includes(k))))return false
  for(const k of loadTypes(g.id))if(!alt.includes(k))q.stock[k]=0
 }
 g.baureihe=baureihe(g.id)
 return true
}
// Auch bei einem reinen Formwechsel läuft eine angebrochene Montage mit
// ihren ursprünglichen Zeiten zu Ende. Der Einrastpunkt bleibt erhalten.
export function neunteAusgabe(s,quelle){
 // Ausgabe 9 bleibt lesbar. Die Baureihe ist eine Erweiterung des
 // Exemplars und darf nie über die Migration früherer Formate entstehen.
 if(quelle!==9&&(s.w?.slots?.some?.(g=>neu63.includes(g?.id))||Object.keys(s.w?.mods||{}).some(id=>neu63.includes(id))||
    Object.values(s.items||{}).some(g=>neu63.includes(g?.id))||neu63.includes(s.w?.outgoing?.gun?.id)||
    Array.isArray(s.projectiles)&&s.projectiles.some(q=>neu63.includes(q?.item))))return false
 if(s.waffenstand===9){
  if(!Array.isArray(s.w?.slots)||!obj(s.items)||!Array.isArray(s.enemies)||!Array.isArray(s.projectiles))return false
  for(const g of exemplare(s)){
   if(g&&!sortenNachtragen(g,s.w))return false
   rahmenNachtragen(g?.id,g)
  }
  const a=s.w.install
  for(const c of [a?.before,a?.after])rahmenNachtragen(a?.id,c)
  for(const [id,q] of Object.entries(s.w.mods??{}))rahmenNachtragen(id,q?.config)
  for(const p of s.projectiles)rahmenNachtragen(p?.carrier??p?.item,p?.setup)
  return true
 }
 const w=s.w
 if(![6,7,8].includes(s.waffenstand)||!obj(w)||!Array.isArray(w.slots)||!obj(s.items)||!Array.isArray(s.enemies)||!Array.isArray(s.projectiles))return false
 if(s.waffenstand===7){
  if(w.mods!==undefined&&!profilOhneForm(w.mods))return false
  const a=w.install
  if(a){
   const aktiv=a.locked?a.after:a.before
   if(w.slots[w.slot]?.daempfer!==aktiv?.daempfer||!entferneForm(a.id,a.before)||!entferneForm(a.id,a.after))return false
  }
  for(const g of exemplare(s))if(g!=null&&!entferneForm(g.id,g))return false
  for(const p of s.projectiles)if(p?.setup!==undefined&&!entferneForm(p.carrier??p.item,p.setup))return false
 }
 // Alte Waffen speichern den Laufindex der Minigun unter «barrel».
 // Die neue Laufwahl ist ein separates Feld, auch während der Vorrotation.
 for(const g of exemplare(s))if(g?.id==='gatling'&&typeof g.barrel==='number'){
  if(g.rotorIndex!==undefined||!zahl(g.barrel,5))return false
  g.rotorIndex=g.barrel
  delete g.barrel
 }
 for(const p of w.pulses??[])if(typeof p.barrel==='number'){
  if(p.rotorIndex!==undefined||!zahl(p.barrel,5))return false
  p.rotorIndex=p.barrel;delete p.barrel
 }
 if(s.waffenstand===6){
  if(!siebteAusgabe(s,quelle))return false
 }else{
  if(w.mods!==undefined&&!bisherigeProfile(w.mods))return false
  for(const g of exemplare(s))if(g!=null){
   if(!obj(g)||['muzzle','barrel','slide','carrier'].some(k=>Object.hasOwn(g,k)))return false
   const v=variantFor(w,g),c=migrateParts(g.id,v,teileBisAchtAusWaffe(g))
   if(!c||!bool(g.alt)||g.id==='pistol'&&v!=='match'&&g.alt!==g.silencer)return false
   const alt=g.alt
   setConfig(g,c)
   if(alt!==g.alt&&v!=='match')return false
  }
  const a=w.install
  if(a)for(const key of ['before','after']){
   const c=migrateParts(a.id,variantFor(w,a),a[key])
   if(!c)return false
   a[key]=c
  }
  for(const p of s.projectiles)if(p?.setup!==undefined){
   const c=migrateParts(p.carrier??p.item,p.carrier?p.carrierVariant:p.variant,p.setup)
   if(!c)return false
   p.setup=c
  }
 }
 // Die ältesten Ausgaben erzeugen mit initialAmmo bereits die heutigen,
 // leeren Reservefächer. Ab Ausgabe 4 stammen sie aus dem alten Spielstand.
 for(const g of exemplare(s))if(g&&zusatzSorte(g.id)){
  if(quelle===undefined||quelle<=3)g.baureihe=baureihe(g.id)
  else if(!sortenNachtragen(g,w))return false
 }
 s.waffenstand=9
 return true
}
// Ausgabe 7 teilt die Stützhand auf. Beim direkten Umstieg von Ausgabe 6
// erzeugen wir bereits die heutige Konfiguration ohne Zwischenform.
function siebteAusgabe(s,quelle){
 const w=s.w
 if(w.mods!==undefined&&!alteProfile(w.mods,quelle===undefined||quelle===2))return false
 const umstellung=(id,c,v=variantFor(w,{id}))=>{
  if((neu47.includes(id)||neu63.includes(id)))return null
  // Die Übernahme aus Ausgabe 1 und 2 hat einzelne alte Teile bereits
  // in eine heutige Konfiguration einsortiert.
  if(quelle!==6&&c?.schaft!==undefined)return c
  return teileBisSechs(id,c,v)
 }
 for(const g of exemplare(s))if(g!=null){
  if(!obj(g)||(neu47.includes(g.id)||neu63.includes(g.id)))return false
  if(quelle===6&&['schaft','daempfer','geklappt','zweitMag','zweitAktiv','zweitRounds'].some(k=>Object.hasOwn(g,k)))return false
  if(g.schaft!==undefined)continue
  const c=umstellung(g.id,teileAusWaffe(g))
  if(!c)return false
  if(setConfig({...g},c).alt!==g.alt)return false
  setConfig(g,c)
 }
 if(w.install)for(const key of ['before','after']){
  const c=umstellung(w.install.id,w.install[key])
  if(!c)return false
  w.install[key]=c
 }
 for(const p of s.projectiles)if(p?.setup!==undefined){
  const c=umstellung(p.carrier??p.item,p.setup,p.carrier?p.carrierVariant:p.variant)
  if(!c)return false
  p.setup=c
 }
 return arsenalUebernahme(s,quelle)
}

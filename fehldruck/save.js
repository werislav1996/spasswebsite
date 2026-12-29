import {feldGueltig53} from './einsatz53.js'
import {stand53,laden53} from './spritzer-bestand53.js'
import {einzeln100} from './arsenal100-mechanik.js'
import {gangGueltig} from './gang-gelenke.js'
import {alteVerletzung,validImpact} from './impact-bestand.js'
import {validateFalls} from './dienst-sturz.js'
// Ein Spielstand enthält ausschliesslich Simulationsdaten. Eingabegeräte, Audio und
// Renderer haben eigene Lebenszyklen und werden bei der Wiederaufnahme neu verbunden.
import {auftrag} from './dienstplan.js'
import {FOKUS} from './fokus.js'
import {validierungKulisse} from './einsatz-ereignis.js'
import {validDuty} from './dienst-einsatz.js'
import {validCrew} from './nachtfunk.js'
import {validWorkshop} from './werkstatt-profil.js'
import {validRun,jobs} from './bilanz.js'
import {issuedGun,duty} from './dienst.js'
import {karte} from './swiss-karte.js'
import {thunerKoffer} from './swiss-thun-funde.js'
import {thunerWaffen} from './swiss-thun-inventar.js'
import {ladeAuslagen} from './swiss-versorgung.js'
import {zusatzwaffen} from './swiss-zuerich-fundorte.js'
import {vorschlag} from './trageplan.js'
import {retired,validLoad} from './munition.js'
import {alteOrte,altbestand,neunteAusgabe,exemplare,pruefeWaffe,pruefeMontage} from './waffen-bestand.js'
import {fruehereModule} from './unterlauf-bestand.js'
import {modul,unterTypen} from './unterlauf.js'
import {gueltig136} from './mechanik136.js'
import {bestand138} from './technik138.js'
import {flugstand136} from './spezial136.js'
import {validProjectiles,migrateFlights,alteGarben} from './flugbahn.js'
import {fitsSlot,fireModes,capacity} from './ausruestung.js'
import {additions,fundreserve} from './beute.js'
import {newGame} from './mission.js'
import {editions} from './extras.js'
import {LIFT} from './assignments.js'
import {alterZug} from './zug-bestand.js'
import {maxAblagen142} from './ablage142.js'
import {bahn} from './gueterzug.js'
import {alterSeefluegel,alteStandorte} from './schicht-bestand.js'
import {schichtFortschritt} from './schicht-weg.js'
import {leitstandId} from './swiss-adlerauge-funde.js'
import {GUNS,resetTrigger,VARIANTS,loads} from './weapons.js'
import {floorAt,breakables,solids} from './layout.js'
import {restoreGate} from './environment.js'
import {stand} from './space.js'

const KEY='nassfutter.fehldruck.v2'
const defaultState=newGame()
const finite=Number.isFinite
const between=(x,min,max)=>finite(x)&&x>=min&&x<=max
const integer=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max
const record=x=>!!x&&typeof x==='object'&&!Array.isArray(x)
const list=(a,n,check)=>Array.isArray(a)&&a.length<=n&&a.every(check)
export function pruefeSwissBestand(s,xyz){
  const quelle=s.waffenstand
  if(quelle===5&&(!fruehereModule(s)||!alteGarben(s)))return false
  if(!neunteAusgabe(s,quelle))return false
  for(const e of s.enemies)alteVerletzung(s,e)
  const start=[null,...vorschlag(karte(s.op).guns).map(id=>({id}))]
  // Vor den beiden Thuner Koffern war das Objekt vollständig leer.
  // Ein getauschtes oder leeres Fach bleibt beim Laden unangetastet.
  if(s.sw.auslagen===undefined&&s.op==='swiss11'&&record(s.items)&&!Object.keys(s.items).length)s.items=thunerWaffen()
  const m=karte(s.op)
  if(!ladeAuslagen(s,m))return false
  const funde=s.op==='swiss01'?zusatzwaffen:s.op==='swiss11'?thunerKoffer:{}
  const items=Object.fromEntries(Object.entries(funde).map(([key,id])=>[key,{id}]))
  for(const f of m.auslagen)items[f.id]={id:f.waffe}
  if(m.n===13&&Array.isArray(s.startGuns)&&!s.startGuns.includes('m82'))items[leitstandId]={id:'m82'}
  return safeTree(s)&&s.enemies.every(e=>gangGueltig(e)&&validImpact(s,e)&&validateFalls(s,e))&&shape(s,defaultState)&&shape(s.p,defaultState.p)&&shape(s.stats,defaultState.stats)&&
    swissBeute(s,xyz)&&inventory(s,{items,w:{slots:start}},xyz)&&list(s.bolts,12,b=>bolt(b,xyz))&&
    list(s.clouds,8,c=>xyz(c)&&finite(c.until))&&validProjectiles(s,xyz)&&gueltig136(s)&&flugstand136(s,xyz)&&bestand138(s,xyz)
}
// Vor dem ersten Beutestand gingen Dienstwaffen ohne Kennzeichnung durch
// den Tausch. Nur bei eindeutiger Herkunft nachtragen, nie Munition ergänzen.
function swissBeute(s,xyz){
 const alt=s.sw.beutestand===undefined,ids=new Set()
 if(!alt&&s.sw.beutestand!==1||!Array.isArray(s.w?.slots))return false
 function pruefen(g,owner,slot){
  if(!record(g)||alt&&(g.herkunft!==undefined||g.dienst!==undefined))return false
  if(owner){
   const id=owner.id+':'+slot
   if(alt){
    g.herkunft=id
    if(slot==='drop')g.dienst={mag:g.mag,reserve:g.reserve}
   }
   const alteReserve=slot==='drop'?duty(owner,s)?.reserve:6
   if(g.herkunft!==id||slot==='drop'&&!record(g.dienst)||
      g.reserve>Math.max(alteReserve,fundreserve(s,owner,g,slot)))return false
  }
  if(g.dienst!==undefined){
   if(slot!=='drop'||!owner)return false
   const post=duty(owner,s)
   if(!post?.id||!integer(g.dienst.mag,Math.min(g.mag,post.ammo))||
      !integer(g.dienst.reserve,Math.min(g.reserve,post.reserve)))return false
  }
  if(g.herkunft===undefined)return true
  if(typeof g.herkunft!=='string'||ids.has(g.herkunft)||!/^(0|[1-9]\d*):(drop|sideDrop)$/.test(g.herkunft))return false
  const [nummer,art]=g.herkunft.split(':'),ursprung=s.enemies[nummer]
  if(!ursprung?.disarmed||g.id!==(art==='drop'?issuedGun(ursprung,s):'pistol')||
     art==='sideDrop'&&(!ursprung.impact?.spent||ursprung.impact.own))return false
  ids.add(g.herkunft)
  return true
 }
 if(!s.w.slots.every(g=>g===null||pruefen(g)))return false
 if(s.abgelegt142!==undefined&&!list(s.abgelegt142,maxAblagen142,q=>record(q)&&pruefen(q.gun)))return false
 if(!record(s.items)||!Object.values(s.items).every(g=>g===null||pruefen(g)))return false
 for(const e of s.enemies){
  if(e.disarmed!==undefined&&!bool(e.disarmed)||e.disarmedAt!==undefined&&!between(e.disarmedAt,0,s.t+.001)||
     e.ammo!==undefined&&!integer(e.ammo,20))return false
  if(e.rearm){
   const from=s.enemies[e.rearm.from]
   if(!from||!pruefen(e.rearm.gun,from,'drop'))return false
  }
  for(const slot of ['drop','sideDrop']){
   const q=e[slot]
   if(q&&(!xyz(q)||!(q.exchanged?pruefen(q.gun):pruefen(q.gun,e,slot))))return false
  }
 }
 s.sw.beutestand=1
 return true
}
const raum=s=>p=>s?.sw?record(p)&&between(p.x,-8000,8000)&&between(p.y,-10,1000)&&between(p.z,-8000,8000):
 record(p)&&between(p.x,-5,117)&&between(p.y,-2,24)&&
  between(p.z,-5,s?.op==='zug'&&s.wagenplan===1&&between(p.x,-5,bahn.breite+5)?bahn.ende+3:s?.op==='port'&&between(p.x,0,59)?99:!s?.op&&between(p.x,2,43)?98:95)
// Das Schichtmodul prüft den Weg zusätzlich gegen Trennzeit und Beschleunigung.
// Nur Tote und abgelegte Waffen fahren hinter der Kupplung weiter.
function lage(s,e,p){
  if(s.op!=='zug')return raum(s)(p)
  if(!record(p)||!between(p.x,0,bahn.breite)||!between(p.y,-.5,5.5))return false
  if(!s.flags?.wagenAb)return between(p.z,0,bahn.ende)
  if(between(p.z,0,bahn.kupplung))return true
  return between(s.wagenWeg,0,46)&&(p===e.drop||p===e.sideDrop||e.hp===0&&!e.ko&&e.state==='dead')&&
    between(p.z,bahn.kupplung+s.wagenWeg-1e-6,bahn.ende+s.wagenWeg+1e-6)
}
function bolt(p,xyz){
  if(!xyz(p))return false
  const n=[p.nx,p.ny,p.nz]
  if(!n.every(v=>v==null)&&(!n.every(v=>[-1,0,1].includes(v))||n.reduce((a,v)=>a+Math.abs(v),0)!==1))return false
  return p.anchor==null||(['cart','17','42'].includes(p.anchor)&&record(p.offset)&&['x','y','z'].every(k=>between(p.offset[k],-4,4)))
}
const bool=x=>typeof x==='boolean'
let memory=null,volatile=false

function shape(obj,defaults){
  if(!record(obj))return false
  for(const [key,value] of Object.entries(defaults)){
    if(!Object.hasOwn(obj,key))return false
    if(typeof value==='number'&&!finite(obj[key]))return false
    if(typeof value==='boolean'&&!bool(obj[key]))return false
    if(typeof value==='string'&&typeof obj[key]!=='string')return false
  }
  return true
}
function safeTree(x,depth=0){
  if(depth>12)return false
  if(typeof x==='number')return finite(x)&&Math.abs(x)<1e10
  if(x===null||bool(x))return true
  if(typeof x==='string')return x.length<128
  if(Array.isArray(x))return x.length<=512&&x.every(item=>safeTree(item,depth+1))
  return record(x)&&Object.keys(x).every(k=>!['constructor','__proto__','prototype'].includes(k)&&safeTree(x[k],depth+1))
}
function inventory(s,initial,xyz=raum(s)){
  const w=s.w,gun=g=>pruefeWaffe(g,s)
  if(!shape(w,defaultState.w)||!shape(s.items,initial.items)||Object.keys(s.items).length!==Object.keys(initial.items).length||!integer(w.slot,3)||
     !integer(w.grenades,2)||!list(w.slots,4,(g,j)=>g===null||pruefeWaffe(g,s,j))||![3,4].includes(w.slots.length)||
     !w.slots[w.slot]||!w.slots[0]||!pruefeMontage(s))return false
  if(!feldGueltig53(s))return false
  if(!validWorkshop(w))return false
  if(!Object.entries(s.items).every(([k,g])=>g===null||gun(g)&&(g.id!=='dual'||k==='dual')))return false
  // Jeder Tausch verschiebt genau eine Waffe. Erbeutete Pistolen liefern nur Munition.
  if(w.variant!=null&&!Object.hasOwn(VARIANTS,w.variant)||w.load!=null&&!['normal','hard','soft'].includes(w.load))return false
  const side=s.startSide??'pistol'
  if(!fitsSlot(side,0)||s.startSide!==undefined&&!s.op&&!s.plus)return false
  if(s.startGuns!==undefined&&(!s.op&&!s.plus||!list(s.startGuns,2,id=>typeof id==='string'&&
     (fitsSlot(id,1)||s.altbestand&&['compact','revolver'].includes(id)))||new Set([...s.startGuns,side]).size!==s.startGuns.length+1||!s.altFunde&&s.startGuns.length!==2))return false
  if(w.optikAb!==undefined&&!between(w.optikAb,0,s.t+1e-7))return false
  if(w.wallSide!=null&&!between(w.wallSide,-1,1))return false
  const starting=s.startGuns?.map(id=>({id}))??initial.w.slots.slice(1)
  const stock=[side,...[...starting,...Object.values(initial.items)].filter(g=>g&&!(s.logeLeer&&g.id==='dual')).map(g=>g.id)]
  if(s.startGeraet53!==undefined){
    if(!s.op||!s.startGuns||!fitsSlot(s.startGeraet53,3)||s.startGuns.includes(s.startGeraet53))return false
    stock.push(s.startGeraet53)
  }
  if(s.altFunde!==undefined){
    if(s.altFunde!==true)return false
    for(const id of alteOrte(s.op)){
      const j=stock.lastIndexOf(id)
      if(j>=0)stock.splice(j,1)
    }
  }
  const carried=w.slots.filter(Boolean).map(g=>g.id)
  if(carried.length!==new Set(carried).size)return false
  const guns=[...carried,...Object.values(s.items).filter(Boolean).map(g=>g.id)]
  if(s.abgelegt142!==undefined){
    if(!list(s.abgelegt142,maxAblagen142,q=>record(q)&&[1,2,3].includes(q.platz)&&
      between(q.yaw,-Math.PI*2,Math.PI*2)&&(s.op==='zug'?lage(s,{drop:q},q):xyz(q))&&
      pruefeWaffe(q.gun,s,q.platz)&&!q.gun.stand142&&!q.gun.abgestellt138&&q.gun.funk142==null))return false
    for(const q of s.abgelegt142)guns.push(q.gun.id)
  }
  const taken=new Set()
  for(const e of s.enemies)if(e.rearm){
    const q=e.rearm
    if(s.armory!==5||!record(q)||!integer(q.from,s.enemies.length-1)||!e.disarmed||e.hp<=0||
       taken.has(q.from)||!s.enemies[q.from].disarmed||s.enemies[q.from].drop||!gun(q.gun))return false
    const origin=s.enemies[q.from]
    if(q.gun.id!==issuedGun(origin,origin.legacyDrop?{armory:4}:s)||e.ammo!==(q.gun.dienst??q.gun).mag)return false
    taken.add(q.from)
    guns.push(q.gun.id)
  }
  for(const e of s.enemies){
    if(e.disarmed){
      if(['boss','melee'].includes(e.kind))return false
      const id=issuedGun(e,e.legacyDrop?{armory:4}:s)
      if(e.altTausch!==undefined&&(e.altTausch!==true||e.drop))return false
      // Entwaffnete Besatzungen aus Kapitel 10 liessen die Waffe dort.
      const ohneWaffe=s.sw?.carry.some(v=>v.sitze.some(q=>q.person===e.posten&&q.entwaffnet))
      if(!ohneWaffe&&(id!=='pistol'||e.drop||e.altTausch||taken.has(e.id)))stock.push(id)
    }
    if(e.sideDrop){
      const q=e.sideDrop
      if(!e.impact?.spent||e.impact.own||!e.disarmed||!lage(s,e,q)||!gun(q.gun)||
        q.exchanged!=null&&!bool(q.exchanged)||!q.exchanged&&q.gun.id!=='pistol')return false
      stock.push('pistol');guns.push(q.gun.id)
    }
    if(e.drop){
      if(!e.disarmed||!lage(s,e,e.drop)||e.drop.exchanged!=null&&!bool(e.drop.exchanged)||!gun(e.drop.gun))return false
      guns.push(e.drop.gun.id)
    }
  }
  if(stock.sort().join(',')!==guns.sort().join(','))return false
  if(['focus','optic','impulse'].some(k=>w[k]!==undefined&&!between(w[k],0,1))||
     w.reducedMotion!==undefined&&!bool(w.reducedMotion))return false
  const a=w.outgoing
  if(a!=null&&(!record(a)||!pruefeWaffe(a.gun,s,-2)||!['start','lower','aim','optic','focus','draw','drop'].every(k=>finite(a[k]))))return false
  if(w.swing!=null&&(!record(w.swing)||w.slots[w.slot].id!=='bar'||!between(w.swing.start,0,s.t)||
    !between(w.swing.duration,.1,1)||!bool(w.swing.alt)||!bool(w.swing.hit)))return false
  // C96, LeMat und Model 500 können pro Hand einen ganzen Satz
  // Patronenmarken zuzüglich Griff, Auswurf und Verschluss enthalten.
  const r=w.reload,waffe=w.slots[w.slot],einzeln=einzeln100(waffe.id)
  // Die leere M1919 mit Gurttrommel braucht bis zu 6,08 s. Den exakten
  // Ablauf validiert pruefeWechsel einschliesslich aller Zeitmarken.
  const langesPaar=waffe.akimbo&&['c96','sw500','lemat'].includes(waffe.id)
  const marken=langesPaar?2*capacity(waffe)+11:waffe.id==='axe'?26:einzeln?22:20
  const dauer=einzeln||langesPaar||waffe.id==='axe'?10:waffe.id==='m1919'&&waffe.magazine==='beltDrum'?7:6
  if(r&&(!record(r)||r.id!==w.slots[w.slot].id||!finite(r.start)||!between(r.duration,.1,dauer)||
    !list(r.marks,marken,m=>Array.isArray(m)&&between(m[0],0,dauer)&&typeof m[1]==='string'&&
      (m[2]===undefined||m[2]==='L'||m[2]==='R'))||!integer(r.at,r.marks.length)))return false
  if(w.mode&&(!record(w.mode)||!finite(w.mode.start)||!between(w.mode.duration,.01,1)))return false
  return list(w.pulses,8,e=>record(e)&&finite(e.time)&&finite(e.seed)&&
    (e.linkeLadung===undefined||(w.outgoing?.gun??waffe).id==='double'&&e.alt===true&&validLoad('double',null,e.linkeLadung))&&
    (e.fireMode===undefined||fireModes(w.outgoing?.gun.id??w.slots[w.slot].id).includes(e.fireMode))&&(e.under===undefined?(e.load===undefined||validLoad(w.outgoing?.gun.id??w.slots[w.slot].id,null,e.load)):
      e.under===(w.outgoing?.gun??w.slots[w.slot]).support&&unterTypen({support:e.under}).includes(e.load))&&['L','R'].includes(e.hand))&&
    list(w.events,40,e=>record(e)&&finite(e.time)&&['case','mechanic'].includes(e.type)&&
      (Object.hasOwn(GUNS,e.id)||modul({support:e.id})&&e.type==='case'&&e.action==='eject')&&typeof e.action==='string')
}
const states=['patrol','suspect','inspect','report','combat','search','return','ko','dead','flee']
function enemy(e,i,initial,s){
  const xyz=raum(s)
  const spawn=initial.enemies[i]
  if(!spawn||!record(e)||!gangGueltig(e)||e.slot!==spawn.slot||e.posten!==spawn.posten||
     e.generation!==undefined&&!integer(e.generation,1e8)||e.helmAb!==undefined&&!e.helmetOff||
     (e.kopfBis!==undefined)!==(e.kopfArt!==undefined))return false
  if(e.verschüttet!=null||e.quetschZeit!=null){
   if(s.op!=='port'||!s.flags?.crane||e.verschüttet!==true||e.hp!==0||e.ko||
      !between(e.quetschZeit,.22,1.59)||s.kranTreffer==null)return false
  }
  if(e.kaiRuf!=null&&(s.op!=='port'||![2,23].includes(i)||e.kaiRuf!==true))return false
  if(e.kaiZiel!=null&&(!e.kaiRuf||!xyz(e.kaiZiel)||e.kaiZiel.x!==45||e.kaiZiel.y!==0||e.kaiZiel.z!==(i===2?72.1:75.3)))return false
  const weg=auftrag(initial,spawn)[4]
  // Frühere Umkehrmanöver setzten auch bei einem festen Posten den
  // Haltepunkt auf null, obwohl er keine Folge von Haltestellen hat.
  if(!weg&&e.halt===0&&finite(e.kehre))delete e.halt
  if(e.halt!=null&&(!weg||!integer(e.halt,weg.length))||
    e.wartet!=null&&!finite(e.wartet)||e.kehre!=null&&!finite(e.kehre))return false
  // Historische Hafenposten bleiben am überlieferten Dienstort.
  const altKai=s.op==='port'&&((i===2&&e.home?.x===35&&e.home.z===79)||(i===23&&e.home?.x===57&&e.home.z===81))&&e.home.y===0
  if(!shape(e,spawn)||!lage(s,e,e)||e.kind!==spawn.kind||(e.group!==spawn.group&&!(initial.op==='depot'&&spawn.trigger==='signal'&&e.group===3))||e.id!==i||
     !states.includes(e.state)||!between(e.hp,0,spawn.hp)||!xyz(e.home)||
     !altKai&&!['x','y','z'].every(k=>e.home[k]===spawn.home[k])||!list(e.route,256,xyz))return false
  const other=q=>integer(q,initial.enemies.length-1)
  if(e.fetch!=null&&(!other(e.fetch.from)||!finite(e.fetch.until)||e.fetch.grab!=null&&!finite(e.fetch.grab))||
     e.support!=null&&(!other(e.support.id)||!xyz(e.support)||!finite(e.support.until))||
     e.stain!=null&&(!lage(s,e,e.stain)||!finite(e.stain.at)||e.stain.found!=null&&!bool(e.stain.found))||
     e.vest!=null&&!between(e.vest,0,80)||e.legacyDrop!=null&&(!bool(e.legacyDrop)||!e.disarmed)||
     e.fallStyle!=null&&!['side','knees','back','slide','grip'].includes(e.fallStyle))return false
  if((e.hp===0)!==['dead','ko'].includes(e.state)||e.hp>0&&(e.ko||e.dead>=0)||
     !e.hp&&(!!e.ko!==(e.state==='ko')||!between(e.dead,0,s.t+.001)))return false
  if(e.wind>0&&!xyz(e.aim))return false
  if(e.burstLeft!=null&&!integer(e.burstLeft,4)||e.ammo!=null&&!integer(e.ammo,20))return false
  for(const k of ['shotAt','burstAt','pinUntil','rearmAt','retryAt','rallyAt','warnedAt','checkedAt','markUntil','coverAt','barkAt'])if(e[k]!=null&&!finite(e[k]))return false
  if(e.tableHit!=null&&!xyz(e.tableHit)||e.volley!==undefined&&!integer(e.volley,4)||
     e.zone!==undefined&&!['head','torso','arm','shoulder','leg'].includes(e.zone))return false
  if(e.shield!==null&&(!spawn.shield||!list(e.shield,2,x=>x===0||x===1)||e.shield.length!==2))return false
  if(e.goal&&!xyz(e.goal)||e.cover&&!xyz(e.cover))return false
  if(e.flank!=null&&e.flank!==true&&!xyz(e.flank))return false
  if(e.watch!=null&&(!xyz(e.watch)||!integer(e.watch.id,initial.enemies.length-1)||!finite(e.watch.at)))return false
  if(e.spotted!=null&&!bool(e.spotted)||e.found!=null&&!bool(e.found)||e.impactWeight!=null&&!between(e.impactWeight,0,1))return false
  if(e.dragFrom!=null&&!xyz(e.dragFrom)||e.disarmed!=null&&!bool(e.disarmed))return false
  return ['relayAt','withdrawUntil','impactYaw','signalAt','searchAt','disarmedAt','limpUntil','limpSide','shoulderUntil','shoulderSide','armUntil','until','sensed','slam','push','fall','fallFrom','vy','breakAt','missedAt','deployAt','leadX','leadZ','peekAt','seekAt'].every(key=>e[key]===undefined||finite(e[key]))
}
function progress(s){
  const k=s.checkpoint,f=s.flags
  if(!integer(k,6)||k<1||s.stage!==Math.min(5,k)||!record(f)||!Object.values(f).every(bool))return false
  if(Boolean(f.entry)!==(k>=2)||Boolean(f.plate)!==(k>=4)||Boolean(f.swap)!==(k>=5)||
     Boolean(f.bossDead)!==(k===6)||f.started)return false
  // Alte Sicherungen haben keine Gesprächsmarken. Nur abgeschlossene
  // Entscheidungen dürfen als Teil eines aktiven Spielstands zurückkehren.
  for(const key of ['list','foto','tour']){
   const chosen=f[key+'Decided'],at=s[key+'At']
   if(!!chosen!==(f[key]!==undefined))return false
   if(f[key]?!between(at,0,s.t):at!==undefined)return false
  }
  if(f.listDecided&&(!f.call||!between(s.vanAt,0,s.t))||f.list&&!between(s.listAt,s.vanAt,f.entry?s.entryAt:s.t))return false
  if(f.fotoDecided&&(k<3||!f.proof||s.mask<.997||!between(s.proofAt,0,s.t-1.05+1e-6))||
     f.foto&&!between(s.fotoAt,s.proofAt+1.05-1e-6,f.plate?s.plateAt:s.t))return false
  if(f.tourDecided&&(!f.bossDead||!f.list&&!f.postTed)||f.tour&&s.tourAt<s.victoryAt)return false
  if(f.tedSent&&(!f.calledTed||!between(s.tedAt,0,s.t))||
     f.postTed&&(!f.tedSent||!f.ted||s.t-s.tedAt<1.89-1e-6))return false
  if(f.caseClosed&&(!f.archiv||!f.abzug||!f.nachtrag))return false
  if(f.service&&(!f.archiv||!f.plate||!finite(s.serviceAt)))return false
  if(f.remoteEntry&&(!f.call||!between(s.remoteEntryAt,s.vanAt,s.t)))return false
  if(k>=2&&(!f.call||!finite(s.entryAt)||s.vanAt>s.t))return false
  if(k>=4&&(!f.proof||s.mask<.997||!finite(s.proofAt)||!finite(s.plateAt)))return false
  if(k>=5&&(!f.stopped||!f.side||!finite(s.stopAt)||!finite(s.bossAt)))return false
  if(k===6&&(!finite(s.victoryAt)||s.enemies.at(-1).hp!==0||!bool(f.crushed)))return false
  if(k<6&&s.enemies.at(-1).hp===0)return false
  if(f.calledTed&&s.tedAt>s.t||f.blind&&!f.warning)return false
  for(const flag of ['roll','conveyor','bundle','warning'])
    if(f[flag]&&!finite(s[flag==='warning'?'blindAt':flag+'At']))return false
  return true
}

import {schadenGueltig} from './einrichtung.js'
const parts=new Map(breakables.map(b=>[b.damageId,b]))
const materials=new Set([...solids.map(b=>b.mat),'concrete','wet'])
function surroundings(s){
  const xyz=raum(s)
  const map=editions[s.op]
  const fixtures=map?new Map(map.breakables.map(b=>[b.damageId,b])):parts
  const surfaces=map?new Set([...materials,...map.solids.map(b=>b.mat)]):materials
  if(!schadenGueltig(s,fixtures))return false
  if(s.tracks!=null&&(s.op||!list(s.tracks,18,p=>xyz(p)&&p.y===0&&between(p.yaw,-1e6,1e6)&&
     integer(p.ink,2)&&s.damage['farbe'+p.ink]&&bool(p.left)&&between(p.at,0,s.t))))return false
  if(s.sole!=null&&(!record(s.sole)||!integer(s.sole.ink,2)||!s.damage['farbe'+s.sole.ink]||
     !integer(s.sole.steps,8)||!bool(s.sole.left)))return false
  if(!list(s.marks,32,m=>xyz(m)&&(m.effect==null||m.effect==='nail')&&surfaces.has(m.mat)&&[m.nx,m.ny,m.nz].every(finite)&&
    Math.abs(Math.hypot(m.nx,m.ny,m.nz)-1)<.01&&(m.id===undefined||fixtures.get(m.id)?.kind==='roll'||!!fixtures.get(m.id)?.brand)))return false
  if(s.uiTime!==undefined&&!between(s.uiTime,s.t-1e-6,1e9)||
     s.tableUiAt!==undefined&&!between(s.tableUiAt,0,s.uiTime))return false
  if([s.dispatchMotor,s.dispatchPhase,s.dispatchLift].every(k=>k===undefined))return true
  const u=s.dispatchPhase
  return !!s.flags.swap&&between(u,0,1)&&between(s.dispatchLift,0,1)&&
    Math.abs(u*u*(3-2*u)-s.dispatchLift)<1e-6&&[-1,0,1].includes(s.dispatchMotor)
}

// Nur alte Versionen werden gegen die damaligen Gruppen geprüft. Die Zuordnung
// trennt echte Besitz- und Maschinenzustände von ausgemusterten Laufaufträgen.
const formerSteps={
  tower:[['pass','current'],['index','reel','lift'],['original','studio'],['west','east','air']],
  depot:[['orders','keyring'],['a','b'],['signal','print'],['brake','couple','tram']],
  port:[['bill','seal','manifest'],['bow','stern'],['winch','crane'],['radio','proofBox','boat']],
  tunnel:[['bag','postmark','routeCard'],['points','carriage'],['valveWest','valveEast','pressure'],['capsule','address','sendTube']],
  vault:[['receipt','sealBook'],['ledger','duplicate','compare'],['witness','copy','secure'],['relay','screen','publish']]
}
function assignmentProgress(s,m){
  const {stage,checkpoint,flags:f,op}=s
  if(f?.funkGetrennt&&!['tower','depot','port','tunnel','vault'].includes(op)||
     f?.torGeprueft&&!['vault','tunnel'].includes(op)||
     (f?.funkBruch||f?.funkGeprueft||f?.torGeprueft)&&!f?.funkGetrennt)return false
  if(!integer(stage,m.sections.length)||!stage||stage!==checkpoint||!record(f)||!Object.values(f).every(bool))return false
  if(['list','listDecided','foto','fotoDecided','tour','tourDecided','tedSent','postTed','caseClosed'].some(k=>Object.hasOwn(f,k))||
     ['listAt','fotoAt','tourAt'].some(k=>Object.hasOwn(s,k)))return false
  if(m.chronik)return schichtFortschritt(s,m)
  const old=s.einsatzWeg===undefined
  if(s.actionAt!=null&&(!record(s.actionAt)||!Object.entries(s.actionAt).every(([k,t])=>
     (old?formerSteps[op].flat().includes(k):Object.hasOwn(m.tasks,k)||op==='port'&&k==='radio')&&between(t,0,s.t))))return false
  if(old){
    for(const [i,group] of formerSteps[op].entries())for(const k of group){
      if(!!f[k] !== (i<stage-1))return false
      if(['lift','crane','duplicate'].includes(k))continue
      // Der alte Wagen enthielt lediglich ein Journal. Die adressierte
      // Kapsel wartet beim Laden der früheren Endstation bereits dort.
      delete f[k];if(s.actionAt)delete s.actionAt[k]
    }
    for(const k of ['printReady','lockTarget','entry','gauge','settle','falling','mistake'])delete s[k]
    if(f.crane){f.radio=true;(s.actionAt??={}).radio=s.actionAt.crane??s.t}
    s.einsatzWeg=1;s.lineTime=op==='tunnel'&&stage>=3?m.delivery.duration:0
    s.lineAt=s.t
  }
  if(s.einsatzWeg!==1||!between(s.lineTime,0,m.delivery?.duration??(op==='depot'?46/.78:0))||
     s.lineAt!=null&&!between(s.lineAt,0,s.t))return false
  if(op==='tower'){
    if(!!f.lift!==(stage>=3)||!!f.riding!==!!f.lift||f.air)return false
    if(f.lift){
      if(!between(s.openAt,0,s.t+LIFT.opening+.001))return false
      s.liftExitAt=s.openAt+LIFT.clear
      if(s.t>s.openAt+.26)f.warnLeft=f.warnRight=true
    }
  }
  // Aus älteren Sicherungen nur bereits absolvierte, unumkehrbare
  // Übergänge übernehmen. Die blosse Abschnittsnummer genügt nicht.
  if(s.auftragsplan===undefined){
    if(op==='tower'&&f.lift)f.ausweis=f.negativ=true
    if(op==='port'&&f.crane)f.zollschein=f.plombenNr=f.kranCode=true
    if(op==='tunnel'&&f.carriage)f.laufzettel=f.weichenplan=true
    if(op==='vault'&&f.duplicate)f.eingang=f.konto=true
    s.auftragsplan=1
  }
  const gruppen=m.steps.flat()
  if(s.auftragsplan!==1||gruppen.at(-1).every(key=>f[key]))return false
  let offen=false
  for(const gruppe of gruppen){
    if(offen&&gruppe.some(key=>f[key]))return false
    if(gruppe.some(key=>!f[key]))offen=true
  }
  if(op==='tunnel'&&f.verdichter&&s.actionAt?.verdichter==null)return false
  if(op==='port'&&(f.boat||!!f.crane!==(stage===4)||!!f.radio!==!!f.crane||
      s.hoist!=null&&!between(s.hoist,0,1)||f.crane&&s.hoist!==1))return false
  if(op==='port'){
   if(s.kranZeit!=null||s.kranWeiter!=null||s.kranBild!=null)return false
   if(s.kranTreffer!=null&&(!f.crane||!integer(s.kranTreffer,s.enemies.length)||s.enemies.filter(e=>e.verschüttet).length!==s.kranTreffer))return false
   if(!f.crane){delete s.hoist;delete s.hoistAt;delete s.unlocked}
  }
  if(s.cartProgress!=null&&!between(s.cartProgress,0,1)||s.cartTarget!=null&&![0,1].includes(s.cartTarget)||
     s.cartHeld!=null&&!bool(s.cartHeld)||s.ventReady!=null&&!between(s.ventReady,0,s.t+14.001))return false
  if(s.shuntTime!=null&&!between(s.shuntTime,0,s.t+.001))return false
  return true
}
export function restore(raw,op=null){
  // Fremde Sicherungsdateien können anstelle eines Patronenfelds auch
  // nicht iterierbare Werte enthalten. Fehler betreffen nur diese Kopie.
  try{return restoreCopy(raw,op)}catch(error){
    if(error instanceof TypeError||error instanceof RangeError)return null
    throw error
  }
}
function restoreCopy(raw,op){
  if(typeof raw!=='string'||raw.length>520000)return null
  let s
  try{s=JSON.parse(raw)}catch{return null}
  if(!record(s)||s.probe53!==undefined||s.sw!==undefined||s.conversation!=null||s.reply!=null||(s.op??null)!==op||op!==null&&!Object.hasOwn(editions,op))return null
  const vorUmbau=s.kartenstand===undefined
  if(vorUmbau)s.kartenstand=1
  if(s.kartenstand!==1)return null
  // Abgebrochene manuelle Bedienung vor dem Umbau. Der Ort des alten
  // Pults bleibt als begehbarer Teil der Kranbrücke erhalten. Die neue
  // Zwischensequenz selbst erzeugt grundsätzlich keinen Zwischenstand.
  if(op==='port'&&s.mode==='crane'&&s.kranZeit==null&&s.kranTreffer==null&&
     s.stage===3&&!s.flags?.crane&&between(s.hoist,0,1)&&s.hoist<1)s.mode='play'
  // Bei alten Fortschritten gelten die damaligen Waffen und die frühere
  // Startposition des Wagens. Ein Neubeginn verwendet den neuen Dienstplan.
  const xyz=raum(s)
  if(s.armory===undefined)s.armory=4
  if(s.energy===undefined)s.energy=FOKUS.max
  if(s.focusUsed===undefined)s.focusUsed=false
  if(!integer(s.energy,FOKUS.max)||!bool(s.focusUsed))return null
  if(s.remapped!=null&&(!bool(s.remapped)||s.armory!==5)||
     s.plus!=null&&(!bool(s.plus)||s.op||s.plus&&s.startGuns?.length!==2&&!s.altFunde&&[4,5,6,7,8,9].includes(s.waffenstand))||
     s.legacyVan!=null&&(!bool(s.legacyVan)||s.op||!s.flags?.call)||
     s.runId!=null&&!validRun(s.runId)||s.rosterSeed!=null&&!integer(s.rosterSeed,2147483647)||
     s.emergencyAt!=null&&(!integer(s.emergencyAt,5)||s.emergencyAt<1)||
     s.rules!=null&&(!list(s.rules,Object.keys(jobs).length,r=>typeof r==='string'&&Object.hasOwn(jobs,r))||
     new Set(s.rules).size!==s.rules.length))return null
  for(const key of ['bellAt','catVanAt'])if(s[key]!=null&&!between(s[key],0,s.t))return null
  if(s.duel||s.duelId!=null||s.personal!=null&&(!record(s.personal)||!Object.entries(s.personal).every(([id,q])=>
     (Object.hasOwn(GUNS,id)||retired.includes(id))&&record(q)&&Object.keys(q).length===3&&['hits','kills','heads'].every(k=>integer(q[k],1e9)))))return null
  if(![4,5].includes(s.armory)||s.reachAt!==undefined&&!between(s.reachAt,0,s.t))return null
  // v2 bis 19b7547 speicherte nur die Arrayposition. Die komplette Liste
  // bleibt erhalten, einschliesslich Partnern, Funk, Beute und Gruppen.
  const alt=!Object.hasOwn(s,'schutzplan')
  if(alt)s.schutzplan=1
  if(s.difficulty!=null&&!['easy','normal','hard'].includes(s.difficulty))return null
  if(![1,2].includes(s.schutzplan)&&!(s.schutzplan===3&&(op==='zug'||op==='sturm')))return null
  const initial=op||s.armory===4||s.schutzplan===1?newGame(false,op,s.schutzplan,[],s.difficulty):defaultState,n=initial.enemies.length
  if(alt){
   if(!Array.isArray(s.enemies)||s.enemies.length!==n)return null
   for(const [i,e] of s.enemies.entries()){
    if(!record(e)||e.slot!==undefined||e.posten!==undefined)return null
    e.slot=initial.enemies[i].slot;e.posten=initial.enemies[i].posten
    if(!op&&e.kind==='boss'&&!s.flags?.swap&&e.hp===300&&e.x===51&&e.y===5&&e.z===38){
     e.x=54.24;e.z=34.26
    }
   }
  }
  if(op==='hotel'&&!alterSeefluegel(s,initial))return null
  if(op==='zug'?!alterZug(s,initial):s.wagenplan!=null)return null
  const versionVorUpgrade=s.waffenstand
  if(![6,7,8,9].includes(versionVorUpgrade)){
    if(!altbestand(s)||versionVorUpgrade!==5&&!migrateFlights(s,versionVorUpgrade)||
       !fruehereModule(s)||!alteGarben(s))return null
  }
  if(!neunteAusgabe(s,versionVorUpgrade))return null
  if(op==='depot'&&s.flags&&s.items&&s.flags.pruefstandBestueckt===undefined){
   if(!Object.hasOwn(s.items,'taser'))s.items.taser=structuredClone(initial.items.taser)
   s.flags.pruefstandBestueckt=true
  }
  // Die MP5 im Hochhaus ist ein regulärer Ausgabepunkt, auch im alten Dienstplan.
  if(s.armory===4)for(const key of op?['bonus5']:additions)delete initial.items[key]
  // Stände vom alten Dienstplan behalten ihr altes Inventar. Beim ersten
  // Laden eines 5er-Stands tauchen neue, noch unberührte Fundorte auf.
  if(!op&&s.armory===5&&record(s.items)){
   const added=['flare','rivet','shield','flamer','fern']
   if(![4,5,6,7,8,9].includes(versionVorUpgrade)&&!added.some(id=>Object.hasOwn(s.items,id)))for(const id of added)if(initial.items[id])s.items[id]=s.altFunde&&alteOrte(null).includes(id)?null:structuredClone(initial.items[id])
  }
  // Unberührte Ausgabepunkte sind Bestandteil der jeweiligen Karte.
  // In Ausgabe 5 darf ein bereits getauschter oder leerer Koffer so bleiben.
  if(![5,6,7,8,9].includes(versionVorUpgrade))for(const id of ['quad','gatling']){
   if(initial.items[id])s.items[id]=structuredClone(initial.items[id])
  }
  // Gleicher v2-Schlüssel. Unbekannte oder ungültige Werte bleiben Fehler.
  for(const k of ['foamAt','burnAt','exposedAt','cameraAt','falzAt'])if(s[k]!=null&&(s.op||!between(s[k],0,s.t)))return null
  if(s.damage===undefined)s.damage={}
  if(s.marks===undefined)s.marks=[]
  for(const e of s.enemies)alteVerletzung(s,e)
  if(!safeTree(s)||!shape(s,defaultState)||s.version!==2||s.mode!=='play'||s.reading!=null||s.practice||s.t<0||
    !shape(s.p,defaultState.p)||!xyz(s.p)||!between(s.p.hp,.01,100)||!between(s.p.armor,0,30)||
    !between(s.p.eye,.99,1.7)||!between(s.p.pitch,-1.48,1.48)||!between(s.p.lean,-.48,.48)||
    !shape(s.stats,defaultState.stats)||!list(s.stats.seconds,5,x=>finite(x)&&x>=0)||s.stats.seconds.length!==5||
    !list(s.enemies,n,(e,i)=>enemy(e,i,initial,s))||s.enemies.length!==n||!inventory(s,initial)||!validDuty(s)||!validierungKulisse(s)||!validCrew(s)||
    !(op?assignmentProgress(s,editions[op]):progress(s))||!surroundings(s))return null
  if(!['kills','ko','alarms','shots','hits','heads'].every(k=>integer(s.stats[k],1e9)))return null
  if(s.stats.detections!=null&&!integer(s.stats.detections,1e9))return null
  if(s.replay!=null&&!bool(s.replay)||
     s.retries!=null&&!integer(s.retries,1e6)||s.penalty!=null&&!between(s.penalty,0,1e9))return null
  if(s.placements!=null&&(!record(s.placements)||!Object.entries(s.placements).every(([k,q])=>
    ['bottle','bottle2','chair','ashtray'].includes(k)&&!s.flags[k]&&xyz(q)&&integer(q.durability,4))))return null
  restoreGate(s)
  if(!list(s.bolts,12,b=>bolt(b,xyz))||!list(s.clouds,8,c=>xyz(c)&&finite(c.until))||
     !validProjectiles(s,xyz)||!gueltig136(s)||!flugstand136(s,xyz)||!bestand138(s,xyz))return null
  if(s.pose&&(!record(s.pose)||!finite(s.pose.start)||!between(s.pose.duration,.05,4)))return null
  if(s.salvo!==undefined&&!integer(s.salvo,3)||s.pose?.id==='throw'&&
     (!['grenade','bottle','ashtray'].includes(s.pose.item)||s.pose.high!==undefined&&!bool(s.pose.high)))return null
  if(s.held!==null&&(!['chair','bottle','ashtray'].includes(s.held)||!s.flags[s.heldKey]||!integer(s.durability,4)))return null
  // Abgespeicherte Bahnen dürfen weder Teleports noch Dauerbeschleunigung erlauben.
  const m=s.p.motion
  if(s.moveTime!=null&&!between(s.moveTime,0,Math.max(s.t,s.t*FOKUS.player/FOKUS.rate)+.05))return null
  if(s.w.lowerUntil!=null&&!between(s.w.lowerUntil,0,s.t+.24)||
     s.p.sprinting!=null&&!bool(s.p.sprinting)||
     ['recover','bumpUntil'].some(k=>s.p[k]!=null&&!between(s.p[k],0,s.t+.4)))return null
  if(m!=null){
   if(!record(m)||s.transit||!s.p.crouch||!between(m.start,0,s.t)||s.t-m.start>=m.duration)return null
   if(m.age==null)m.age=s.t-m.start+1/120
   if(!between(m.age,0,m.duration)||m.age+1e-6<s.t-m.start||m.age>(s.t-m.start+1/60)*FOKUS.player/FOKUS.rate+.001)return null
   if(m.kind==='dive'){
    if(!xyz(m)||m.duration!==.68||![-1,1].includes(m.side)||!finite(m.dx)||!finite(m.dz)||
      Math.abs(Math.hypot(m.dx,m.dz)-4)>1e-5)return null
    const u=m.age/m.duration
    if(Math.hypot(s.p.x-m.x-m.dx*u,s.p.z-m.z-m.dz*u,s.p.y-m.y-2.64*u*(1-u))>.002)return null
   }else if(m.kind!=='slide'||m.duration!==.6||!between(m.initial,4.6,5.82)||!finite(m.a))return null
  }
  if(vorUmbau&&!alteStandorte(s))return null
  if(s.transit){
    if(!xyz(s.transit.to)||!xyz(s.transit.from)||!finite(s.transit.start)||
      !between(s.transit.duration,.1,2)||!['vault','hook','ladder'].includes(s.transit.kind))return null
  }else{
    const {x,y,z}=s.p
    if(y<0||y>(s.op?16:8)||floorAt(x,z,y,s)<0||!stand(s,x,y,z,.308,s.p.crouch?1.1:1.74))return null
  }
  if(s.reporting!=null){
    if(!integer(s.reporting.id,n-1))return null
    s.reporting=s.enemies[s.reporting.id]
  }
  // Alte v2-Stände können noch eine gefallene Werkskarte enthalten.
  if(!s.op&&s.dropCard!=null)s.dropCard=null
  // Alte v2-Stände haben den Wurf bereits beim Tastendruck ausgelöst.
  if(s.pose?.id==='throw'&&s.pose.high===undefined)s.pose.released=true
  if(s.flags.blind&&s.salvo===undefined)s.salvo=3
  // Eine alte Betätigung des Abzugs oder der Zielsuche ist keine Eingabe
  // nach dem Laden. Der physische Füllstand und die Restwärme bleiben.
  for(const g of exemplare(s))if(g?.id==='gatling'){g.motor=false;g.spin=0}
  if(s.flug4Bis&&!s.projectiles.some(q=>q.legacy4))delete s.flug4Bis
  // Bereits gezündete Salven der Metal-Storm-Kassette laufen nach dem Laden aus.
  const kassette=s.w.slots[s.w.slot],rest=s.w.burst,gehalten=s.w.held
  resetTrigger(s.w)
  if(kassette.id==='metalstorm'){
    if(!integer(rest,Math.min(kassette.mag,(kassette.salven142||3)-1)))return null
    s.w.burst=rest
    s.w.held=gehalten===true
  }
  if(s.w.slots[s.w.slot].id==='bow'&&s.w.slots[s.w.slot].mag===0&&!s.w.reload)s.w.queuedReload=true
  return laden53(s)?s:null
}
export function save(s){
  if(s.hof)return false
  let raw
  try{raw=stand53(s);if(!restore(raw))return false}catch{return false}
  memory=raw
  try{
    globalThis.localStorage.setItem(KEY,raw)
    volatile=globalThis.localStorage.getItem(KEY)!==raw
  }catch{volatile=true}
  return !volatile
}
export function load(){
  if(volatile)return restore(memory)
  try{return restore(globalThis.localStorage.getItem(KEY))}
  catch{return restore(memory)}
}

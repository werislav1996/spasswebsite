import {feldstation86} from './werkhof-felder85.js'
import {umbauPosten} from './werkstatt-bank-preise.js'
import {buche} from './werkhof-kasse.js'
import {handVorrat} from './arsenal112-mechanik.js'
import {feld63} from './arsenal63-profile.js'
import {speicher50,rohre50,duesen50} from './teile50.js'
import {schaftText,griffText} from './werkstatt-teile.js'
import {klassen,platznamen} from './trageplan.js'
import {fitsSlot,targetSlot,validConfig,config} from './ausruestung.js'
import {GUNS,makeGun,planGun,select,maxReserve,pickup,resetTrigger} from './weapons.js'
import {ausgabe,fach,summeUnterlauf} from './unterlauf.js'
import {reserveOf,addReserve} from './munition.js'
import {schrank85,pult88} from './werkhof-hqbau84.js'
import {stationen,hqHoehe} from './werkhof-plan.js'
import {dist,clear,eyes} from './space.js'

const preise={...feld63('preis'),pistol:250,compact:300,revolver:400,eagle:500,g18:550,b93:500,taser:500,
 mp:600,mp5:710,uzi:650,p90:820,vector:850,mp7:800,bizon:780,
 carbine:900,sg550:1050,akm:990,lever:940,scar:1180,aug:1100,famas:1080,g36c:1150,
 pump:700,double:750,spas:990,aa12:1350,rifle:1200,fern:1400,vss:1350,m82:1900,
 lmg:1500,m60:1670,mg42:1800,gatling:2500,bow:550,gl:950,rocket:1450,flare:500,
 sechser:1400,rotation:1650,quad:2300,nail:500,rivet:750,flamer:1600,bar:500,shield:900,harpoon:850}
export function grundpreis(id){return Object.hasOwn(preise,id)?preise[id]:null}
export const katalog=klassen.map(([name,ids])=>[name,ids.filter(id=>id!=='dual'&&GUNS[id])])
export function station(s){
 if(!s.hof||s.hof.luft||!s.p.ground||s.p.motion)return null
 for(const pos of pult88)if(s.hof.maxHp>=pos.hp&&Math.abs(s.p.y-pos.y)<.32&&dist(s.p,pos)<1.58&&clear(s,eyes(s.p),{...pos,y:pos.y+1.28},.16))
  return {key:'pult',text:'Luftunterstützung · Flugpult',pos,count:1,index:1}
 const feld=feldstation86(s)
 if(feld)return feld
 if(s.hof.maxHp>=10000&&Math.abs(s.p.y)<.35&&dist(s.p,schrank85)<2.25&&clear(s,eyes(s.p),schrank85,.45))
  return {key:'schrank',text:schrank85.text,pos:schrank85,count:1,index:1}
 if(Math.abs(s.p.y-hqHoehe)>.35)return null
 for(const [key,q] of Object.entries(stationen)){
  if(dist(s.p,q)>2.65)continue
  const treffer=clear(s,eyes(s.p),q,key==='reparatur'?1.28:.78)
  if(treffer)return {key,text:q.text,pos:q,count:1,index:1}
 }
 return null
}
const imEinsatz=g=>g?.stand142||g?.funk142!=null||g?.abgestellt138||g?.id==='tomahawk'&&!g.beil136

export function reparaturPreis(h){
 const max=h.maxHp??1000
 return Number.isFinite(h.hp)&&Number.isFinite(max)?Math.ceil(2*Math.min(150,Math.max(0,max-h.hp))):0
}

// Dieselbe Berechnung speist die Vorschau und unmittelbar vor der Buchung
// den tatsächlichen Kauf. Ohne Änderungswunsch wird die Reserve angeboten.
// Ein Preis für alle getragenen Waffen. Sorten nutzen bereits dieselbe
// Reserve. Geladene Unterlaufpatronen sind Teil des gemeinsamen Limits.
export function munition87(s,w=s.w){
 const kauf=[],faecher=new Set(),grenzen=ausgabe()
 let preis=0,menge=0
 for(const g of w.slots)if(g){
  const max=maxReserve(g.id),n=max-reserveOf(g)
  if(n>0&&grundpreis(g.id)){
   preis+=Math.ceil(grundpreis(g.id)*.37*n/max);menge+=n
   kauf.push(()=>addReserve(g,g.selected??'normal',n))
  }
  if(g.under)faecher.add(fach(g))
 }
 if(faecher.size){
  for(const g of [...w.slots,...Object.values(s.items),...s.enemies.flatMap(e=>[e.drop?.gun,e.sideDrop?.gun,e.rearm?.gun])])
   if(g?.under)grenzen[fach(g)].normal-=g.under.rounds.length
  for(const f of faecher){
   const n=grenzen[f].normal-summeUnterlauf(w.underStock[f])
   if(n<=0)continue
   preis+=n*({gel:3,granaten:34,schrot:8}[f]);menge+=n
   kauf.push(()=>{w.underStock[f].normal+=n})
  }
 }
 return {preis,menge,auffuellen(){for(const fn of kauf)fn()}}
}

export function angebot(s,id,wahl,c){
 if(!Object.hasOwn(preise,id))return null
 const h=s.hof,w=s.w,slot=targetSlot(w,id,wahl??w.slot)
 if(slot<0||!fitsSlot(id,slot))return null
 const alt=w.slots[slot],besitz=alt?.id===id,basis=besitz?alt:makeGun(id)
 const vor=config(basis),plan=c&&planGun(basis,null,c,true,w)
 if(c&&!plan.ok)return null
 const g=plan?.gun??basis
 const posten=c?umbauPosten(vor,config(g),config(makeGun(id))):[]
 const umbau=posten.length>0,kosten=posten.reduce((sum,p)=>sum+p.preis,0)
 const schrot=id==='lemat'&&g.alt,sorte=g.selected??'normal',reserve=reserveOf(g)
 const max=maxReserve(id),paket=besitz&&!umbau?munition87(s):null
 const fund=!!h.fund&&id==='rocket'&&(!besitz||!umbau&&!g.mag&&!reserve)
 const grund=fund?0:besitz?umbau?0:paket.preis:preise[id]
 const preis=grund+kosten
 // Eine Quittung gilt für genau ein bezahltes Exemplar. Ein abgelegtes
 // Modell oder ein Gratisfund hat ohne zugehörigen Kauf keinen Rückwert.
 const gesperrt=imEinsatz(alt)&&(!besitz||umbau)
 const verkauf=besitz&&id!=='pistol'&&!imEinsatz(alt)&&g.einkauf80===preise[id]&&h.quittungen80?.[id]===preise[id]
  ?Math.floor(preise[id]/2):0
 // Im Schrank liegen Serienmodelle. Beim Auffüllen die tatsächlich
 // montierten Teile anzeigen, auch nach einem Umbau im Einsatz.
 const teile=speicher50[id]?[rohre50[id][1][g.barrel][0],
  id==='gletscher'?(duesen50[g.zubehoer]?.[0]??(g.zubehoer==='duese'?'Fächerdüse':'Runddüse')):null,
  id==='steinwaechter'||id==='metalstorm'?schaftText[g.schaft][0]:null,
  id==='alpenblick'?griffText[g.grip]?.[0]:null,
  speicher50[id][g.magazine]].filter(Boolean).join(' · '):'Magazin'
 return {id,slot,waffe:GUNS[id].name,platz:platznamen[slot],alt:alt?GUNS[alt.id].name:'frei',
  ...(g.akimbo?{links:handVorrat(g,'L')}:{}),
  gun:g,stock:plan?.stock,grund,posten,kosten,umbau,verkauf,gesperrt,besitz,fund,preis,teile,mag:handVorrat(g,'R'),reserve,max,sorte,schrot,munition:'Reserve',kaufbar:!gesperrt&&(!besitz||umbau||fund||paket.preis>0)&&h.geld>=preis}
}
function verkaufen(s,a,w){
 const h=s.hof
 if(!a?.verkauf)return false
 // Platz 0 bleibt immer besetzt. Für die zurückgegebene Dienstpistole
 // entsteht keine neue Quittung.
 if(a.slot===0){
  const basis=makeGun('pistol')
  if(w.slot===0)pickup(w,basis,s.t,0,true)
  else w.slots[0]=basis
 }else{
  if(a.slot===w.slot&&!select(w,0,s.t))return false
  w.slots[a.slot]=null
 }
 if(!buche(h,a.verkauf,a.waffe,'verkauf',a.id))return false
 delete h.quittungen80[a.id]
 return true
}
export function buchen(s,id,wahl,teile){
 const h=s.hof
 if(!h||s.mode!=='play'||h.luft||s.p.hp<=0||h.hp<=0||h.zeit<h.kasse||!(h.fernkauf90&&h.shop==='schrank')&&station(s)?.key!==h.shop)return false
 if(id==='reparatur'){
  const preis=reparaturPreis(h)
  if(h.shop!==id&&!h.tablet10||h.phase==='welle'||!preis||!buche(h,-preis,'Hauptquartier','reparatur'))return false
  h.hp=Math.min(h.maxHp??1000,h.hp+150)
 }else{
  if(h.shop!=='schrank'||s.w.reload||s.w.install||s.pose)return false
  const verkauf=teile==='verkauf',a=angebot(s,id,wahl,verkauf?null:teile)
  if(!a||!verkauf&&!a.kaufbar)return false
  const w=structuredClone(s.w)
  if(verkauf){
   if(!verkaufen(s,a,w))return false
  }else if(a.besitz&&!a.umbau){
   if(a.fund)addReserve(w.slots[a.slot],a.sorte,a.max-a.reserve)
   else munition87(s,w).auffuellen()
   if(!buche(h,-a.preis,a.fund?a.waffe:'Munition','munition',a.fund?id:null))return false
  }else{
   const g=a.gun,alt=w.slots[a.slot]
   if(!validConfig(g,null,config(g)))return false
   pickup(w,g,s.t,a.slot,true)
   if(w.slots[a.slot]!==g)return false
   if(a.stock){w.underStock=a.stock;w.pulses.length=0}
   // Erst nach Prüfung der Gesamtsumme buchen, getrennt für die Bilanz.
   if(!a.besitz&&!buche(h,-a.grund,a.waffe,'waffe',id))return false
   if(a.umbau&&!buche(h,-a.kosten,a.waffe,'umbau',id))return false
   if(!a.besitz){
    const belege=h.quittungen80??={}
    if(alt)delete belege[alt.id]
    if(a.grund)belege[id]=g.einkauf80=a.grund
    else delete belege[id]
    h.letzterKauf={id,platz:a.slot,teile:config(g)}
   }
  }
  resetTrigger(w);s.w=w
  if(!verkauf&&a.fund)h.fund=h.fundMoeglich=false
  if(!verkauf&&h.sparziel?.id===id)h.sparziel=null
 }
 h.kasse=h.zeit+.42
 return true
}

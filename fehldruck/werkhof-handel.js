import {handVorrat} from './arsenal112-mechanik.js'
import {feld63} from './arsenal63-profile.js'
import {speicher50,rohre50,duesen50} from './teile50.js'
import {schaftText,griffText} from './werkstatt-teile.js'
import {klassen,platznamen} from './trageplan.js'
import {fitsSlot,targetSlot,validConfig,config} from './ausruestung.js'
import {GUNS,makeGun,maxReserve,pickup,resetTrigger} from './weapons.js'
import {bank,limit,reserveOf,addReserve,loadName} from './munition.js'
import {stationen} from './werkhof-plan.js'
import {dist,clear,eyes} from './space.js'

const preise={...feld63('preis'),pistol:250,compact:300,revolver:400,eagle:500,g18:550,b93:500,taser:500,
 mp:600,mp5:710,uzi:650,p90:820,vector:850,mp7:800,bizon:780,
 carbine:900,sg550:1050,akm:990,lever:940,scar:1180,aug:1100,famas:1080,g36c:1150,
 pump:700,double:750,spas:990,aa12:1350,rifle:1200,fern:1400,vss:1350,m82:1900,
 lmg:1500,m60:1670,mg42:1800,gatling:2500,bow:550,gl:950,rocket:1450,flare:500,
 sechser:1400,rotation:1650,quad:2300,nail:500,rivet:750,flamer:1600,bar:500,shield:900,harpoon:850}
export const katalog=klassen.map(([name,ids])=>[name,ids.filter(id=>id!=='dual'&&GUNS[id])])
export function station(s){
 if(!s.hof||s.hof.luft||!s.p.ground||s.p.motion||s.p.y>.35)return null
 for(const [key,q] of Object.entries(stationen)){
  if(dist(s.p,q)>2.65)continue
  const treffer=clear(s,eyes(s.p),q,key==='reparatur'?1.28:.78)
  if(treffer)return {key,text:q.text,pos:q,count:1,index:1}
 }
 return null
}
export function angebot(s,id,wahl){
 if(!Object.hasOwn(preise,id))return null
 const h=s.hof,w=s.w,slot=targetSlot(w,id,wahl??w.slot)
 if(slot<0||!fitsSlot(id,slot))return null
 const alt=w.slots[slot],besitz=alt?.id===id,g=besitz?alt:makeGun(id)
 // Bei der LeMat legt die aktuell gewählte Kammer fest, was nachgekauft wird.
 const schrot=id==='lemat'&&g.alt
 const sorte=g.selected??'normal',basis=bank(g,sorte)==='reserve',reserve=schrot?g.schrotReserve:reserveOf(g,sorte)
 const max=schrot?8:basis?maxReserve(id):limit(id,sorte),fehlt=Math.max(0,max-reserve)
 const fund=h.fund&&id==='rocket'&&(!besitz||!g.mag&&!g.reserve)
 const preis=fund?0:besitz?Math.ceil(preise[id]*.37*fehlt/(max||1)):preise[id]
 // Im Schrank liegen Serienmodelle. Beim Auffüllen die tatsächlich
 // montierten Teile anzeigen, auch nach einem Umbau im Einsatz.
 const teile=speicher50[id]?[rohre50[id][1][g.barrel][0],
  id==='gletscher'?(duesen50[g.zubehoer]?.[0]??(g.zubehoer==='duese'?'Fächerdüse':'Runddüse')):null,
  id==='steinwaechter'||id==='metalstorm'?schaftText[g.schaft][0]:null,
  id==='alpenblick'?griffText[g.grip]?.[0]:null,
  speicher50[id][g.magazine]].filter(Boolean).join(' · '):'Magazin'
 return {id,slot,waffe:GUNS[id].name,platz:platznamen[slot],alt:alt?GUNS[alt.id].name:'frei',
  ...(g.akimbo?{links:handVorrat(g,'L')}:{}),
  besitz,fund,preis,teile,mag:handVorrat(g,'R'),reserve,max,sorte,schrot,munition:schrot?'Schrotreserve':basis?'Reserve':loadName(id,sorte),kaufbar:(!besitz||fehlt>0)&&h.geld>=preis}
}
export function buchen(s,id,wahl){
 const h=s.hof
 if(!h||s.mode!=='play'||h.luft||s.p.hp<=0||h.hp<=0||h.zeit<h.kasse||station(s)?.key!==h.shop)return false
 if(id==='reparatur'){
  if(h.shop!==id||h.phase==='welle'||h.hp>=1000||h.geld<300)return false
  h.geld-=300;h.hp=Math.min(1000,h.hp+150)
 }else{
  if(h.shop!=='schrank'||s.w.reload||s.w.install||s.pose)return false
  const a=angebot(s,id,wahl)
  if(!a?.kaufbar)return false
  const w=structuredClone(s.w)
  if(a.besitz&&a.schrot)w.slots[a.slot].schrotReserve=a.max
  else if(a.besitz)addReserve(w.slots[a.slot],a.sorte,a.max-a.reserve)
  else{
   const g=makeGun(id)
   if(!validConfig(g,null,config(g)))return false
   pickup(w,g,s.t,a.slot)
   if(w.slots[a.slot]!==g)return false
  }
  resetTrigger(w);s.w=w;h.geld-=a.preis
  if(a.fund)h.fund=h.fundMoeglich=false
 }
 h.kasse=h.zeit+.42
 return true
}

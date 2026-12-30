import {etagen87,express87,pult87,kern87,dach87,sani88,karte88,halle88,pult88} from './werkhof-hqbau84.js'
import {gueltig87,letzterStand87,kreisAn87,festung87} from './werkhof-festung87.js'
import {schaechte85} from './werkhof-trassen85.js'
import {gueltigeZiele86} from './werkhof-anflug86.js'
import {strom86} from './werkhof-posten86.js'
import {technik86,schalte86,gueltigeTechnik86,standort86} from './werkhof-technik86.js'
// Mechanischer Zustand, Reserve, Abholungen und Generatorwahl werden gespeichert.
// Anflüge, Warnungen und laufende Bewegungen enden mit dem aktuellen Einsatz.
import {werkhof,hqHoehe,aggregat,ausserhalbHof} from './werkhof-plan.js'
import {haustore86,podium86,lasten86,aktivDeck86,lift84,leiter84,schutzdeck84,hoch85,hilfe85,pult85,flugort85} from './werkhof-hqbau84.js'
import {loeschen85} from './werkhof-abwehr85.js'
import {buche,credits} from './werkhof-kasse.js'
import {clear,eyes,dist,face,clamp,sound,stand,overlaps} from './space.js'
import {current,maxReserve,variantFor,resetTrigger} from './weapons.js'
import {capacity} from './ausruestung.js'
import {reserveOf,addReserve} from './munition.js'

const treppeOben={x:3.2,z:12},treppeUnten={x:4.65,z:12}
const schaltwerk={x:5.6,z:14,y:-3.2},lager={x:2.8,z:1,y:-3.2},konsole={x:1.52,y:8.26,z:7}
const still=()=>{}
const bauteile=werkhof.bruch.filter(b=>b.anlage84)
const hilfsdiesel=bauteile.find(b=>b.anlage84==='ersatz')
const huellen=werkhof.solids.filter(b=>b.tor84)
const verbaut=(h,b)=>!b.abAusbau||b.abAusbau<=h.maxHp
const schaden=s=>bauteile.filter(b=>verbaut(s.hof,b)&&s.damage?.[b.damageId])
const namen={funk:'Radarverteiler',strom:'Notstromverteiler',netz:'Kellergenerator',ersatz:'Ersatzgenerator'}
const freigegeben=(h,t)=>h.maxHp>=(t.hp||(t.ug?20000:4000))
const festigkeit=t=>t.hp?940:t.ug?320:t.treppe?96:168
const soldat=e=>e.hp>0&&!e.abgerechnet&&!e.resigned&&!e.escaped&&!e.hang83
const nachricht=(h,text)=>{h.meldung=text;h.warnBis=h.zeit+2.2}
const nah=(p,q,h)=>Math.abs(p.y-h)<.38&&dist(p,q)<1.54
const stelle=(art,text,pos,extra={})=>({key:'hq84-'+art,text,pos,count:1,index:1,...extra})
const schloss=(h,t)=>h.quartier84?.tore?.[t.id]||0
const zustand=h=>h.quartier84??={tore:{}}
export function gueltigHQ84(h){
 const q=h.quartier84
 if(q===undefined)return true
 if(!q||typeof q!=='object'||Array.isArray(q)||Object.keys(q).some(k=>!['reserve','tore','magazin','rest','generator85','hilfe85','park86','licht86','laden86','auto86','preset86','kern87','strom87','turm87'].includes(k)))return false
 if(q.auto86!==undefined&&typeof q.auto86!=='boolean'||q.preset86!==undefined&&!gueltigeZiele86(q.preset86))return false
 if(!gueltig87(h,q)||!gueltigeTechnik86(h,q))return false
 if(q.generator85!==undefined&&(typeof q.generator85!=='boolean'||h.maxHp<10000))return false
 if(q.hilfe85!==undefined&&(h.maxHp<10000||!Number.isInteger(q.hilfe85)||q.hilfe85<1||q.hilfe85>h.fertig+1))return false
 if(q.reserve!==undefined&&(typeof q.reserve!=='boolean'||h.maxHp<7500))return false
 if(q.magazin!==undefined&&(!Number.isInteger(q.magazin)||q.magazin<1||q.magazin>h.fertig+1))return false
 if(!q.tore||typeof q.tore!=='object'||Array.isArray(q.tore))return false
 if(q.rest!==undefined&&(!q.rest||typeof q.rest!=='object'||Array.isArray(q.rest)))return false
 for(const [id,halt] of Object.entries(q.rest||{})){
  const tor=haustore86.find(t=>freigegeben(h,t)&&t.id===id)
  if(!tor||q.tore[id]!==0||!Number.isFinite(halt)||halt<=0||halt>festigkeit(tor))return false
 }
 for(const [id,halt] of Object.entries(q.tore)){
  const tor=haustore86.find(t=>freigegeben(h,t)&&t.id===id)
  if(!tor||h.maxHp<4000||!Number.isFinite(halt)||halt!==-1&&(halt<0||halt>festigkeit(tor)))return false
 }
 return true
}

function torEntfernung(p,t){
 const dx=Math.max(0,Math.abs(p.x-t.x)-t.w/2),dz=Math.max(0,Math.abs(p.z-t.z)-t.d/2)
 return Math.hypot(dx,dz)
}
function schadpunkt(s){
 for(const b of schaden(s))if(Math.abs(s.p.y+1-b.y)<1.36&&dist(s.p,b)<2.1)return b
}
// Bei der Flucht hat eine erreichbare Ausstiegsluke Vorrang vor der
// Wartungstaste. Der Aufzug hält im EG auf beiden Seiten der Markierung.
export function hqFokus84(s){
 const p=s.p,h=s.hof
 if(!h||h.shop||s.pose||h.mg83||h.ego83||h.fahrt84||!p.ground||Math.abs(p.x)>13||p.z< -4||p.z>18)return
 if(h.maxHp>=40000){
  if(dist(p,express87)<.96){
   const n=etagen87.findIndex(q=>Math.abs(p.y-q.y)<.3)
   if(n>=0){
    const runter=etagen87[n].y===dach87(h)||n>0&&p.z>express87.z+.06
    const stock=etagen87[n+(runter?-1:1)]
    return stelle('express','Express '+(runter?'↓ ':'↑ ')+stock.name+' · Nord ↑ / Süd ↓',{...express87,y:p.y},{ziel:stock.y})
   }
  }
  if(h.maxHp>=75000&&p.y< -2&&dist(p,kern87)<1.3)
   return stelle('kern87',h.quartier84?.kern87?'Tiefenkern erneuern · 4’500 Cr':'Tiefenkern · Bereit',kern87)
  if(h.maxHp>=100000){
   if(pult88.some(q=>q.hp<=h.maxHp&&nah(p,q,q.y)))return
   if(nah(p,sani88,sani88.y))return stelle('hilfe',h.quartier84?.hilfe85===h.welle?'Sanität · Nachschub nächste Welle':'Lazarett · +75 Gesundheit und +25 Panzerung',sani88)
   if(Math.abs(p.y-karte88.y)<.3&&Math.abs(p.x-karte88.x)<2.36&&Math.abs(p.z-karte88.z)<1.77)
    return stelle('leitstelle','Einsatzkarte · Leitstelle',karte88)
   if(nah(p,halle88,0))return stelle('leitstelle','Fahrzeughalle · Leitstelle',halle88)
  }
  const pult=pult87.find(q=>!(q.hp>h.maxHp)&&nah(p,q,q.y))
  if(pult)return stelle('leitstelle','Militärkommando · Leitstelle',pult)
 }
 if(h.maxHp>=20000){
  if(dist(p,lasten86)<1.14&&[-3.2,0,hqHoehe].some(y=>Math.abs(p.y-y)<.23)){
   const ziel=p.y< -1?hqHoehe:-3.2
   return stelle('last','Lastenaufzug · '+(ziel<0?'Keller':'Dach'),{...lasten86,y:p.y},{ziel})
  }
  if(p.y>12)for(const t of podium86){
   if(!aktivDeck86(h,t.id))continue
   const oben=Math.abs(p.y-t.y)<.3
   if(oben&&dist(p,t.start)<.94)return stelle('seil','Seilrutsche · '+schaechte85[t.id].name,t.start,{rampe:t})
   const ab=oben?t.oben:t.unten,ziel=oben?t.unten:t.oben
   if(Math.abs(p.y-ab.y)<.3&&dist(p,ab)<1.21)
    return stelle('aussicht',oben?'Abstieg zum Dach':'Plattform · '+t.name,ab,{ziel:ziel.y,ausstieg:ziel})
  }
 }
 if(nah(p,lift84,-3.2)||nah(p,lift84,0)||nah(p,lift84,hqHoehe)){
  const ziel=p.y>1||p.y< -1?0:p.z>lift84.z?-3.2:hqHoehe
  return stelle('lift','Aufzug · '+(ziel===0?'EG':ziel<0?'Keller':'Dach'),{...lift84,y:p.y},{ziel})
 }
 if(nah(p,leiter84,0)||nah(p,leiter84,hqHoehe))
  return stelle('leiter','Fluchtleiter · '+(p.y<1?'Dach':'EG'),{...leiter84,y:p.y},{ziel:p.y<1?hqHoehe:0})
 if(h.maxHp>=5500&&(nah(p,treppeUnten,hqHoehe)||nah(p,treppeOben,schutzdeck84))){
  const oben=p.y>14
  return stelle('deck',oben?'Abstieg zum Dach':'Drohnenplattform',{...(oben?treppeOben:treppeUnten),y:p.y},{ziel:oben?hqHoehe:schutzdeck84})
 }
 if(h.maxHp>=15000&&p.y>12)for(const turm of hoch85){
  const oben=p.y>14,ab=oben?turm.oben:turm.unten,ziel=oben?turm.unten:turm.oben
  if(nah(p,ab,ab.y))return stelle('aussicht',oben?'Abstieg zum Dach':turm.name,ab,{ziel:ziel.y,ausstieg:ziel,mitte:turm.mitte})
 }
 if(p.y< -2&&dist(p,lager)<2.31&&h.maxHp<20000)
  return stelle('magazin',h.quartier84?.magazin===h.welle?'Kellerdepot · Nachschub nächste Welle':'Kellerdepot · Ein Magazin nehmen',lager)
 const b=schadpunkt(s)
 if(b)return stelle('relais',namen[b.anlage84]+' reparieren · 90 Cr',b,{teil:b})
 if(p.y< -2&&dist(p,schaltwerk)<2.25){
  const n=werkhof.bruch.filter(t=>hausSchaden(s,t)).length
  return stelle('werkstatt',n?'Haus instand setzen · '+credits(n*45):'Hauswerkstatt · Alle Teile intakt',schaltwerk,{anzahl:n})
 }
 if(h.maxHp>=10000){
  const pult=pult85.find(q=>nah(p,q,q.y)||h.maxHp>=20000&&q===pult85[1]&&p.x<.6&&Math.abs(p.y-q.y)<.32&&Math.abs(p.z-q.z)<1.85)
  if(pult)return stelle('leitstelle','Leitstelle · Tore, Drohne und Haustechnik',pult)
  const hilfe=hilfe85.find(q=>nah(p,q,q.y))
  if(hilfe)return stelle('hilfe',h.quartier84?.hilfe85===h.welle?'Sanität · Nachschub nächste Welle':h.maxHp>=20000?'Sanität · +75 Gesundheit und +25 Panzerung':'Sanität · +50 Gesundheit und +15 Panzerung',hilfe)
  if(p.y< -2&&dist(p,hilfsdiesel)<1.92)
   return stelle('diesel','Ersatzgenerator · '+(h.quartier84?.generator85?'Automatik':'Dauerbetrieb'),{x:5.93,y:-2.1,z:3})
 }
 if(h.maxHp>=7500&&nah(p,konsole,8.26))
  return stelle('reserve',h.quartier84?.reserve?'Reservekern erneuern · 1’400 Cr':'Reservekern · Bereit',konsole)
 if(h.maxHp<4000)return
 let tor,d=1.67
 for(const t of haustore86){
  if(!freigegeben(h,t))continue
  if(Math.abs(p.y-t.y)>.36)continue
  const r=torEntfernung(p,t)
  if(r<d){d=r;tor=t}
 }
 if(tor){
  const n=schloss(h,tor)
  return stelle('sperre',tor.name+(n<0?' reparieren · 120 Cr':n?' öffnen · '+Math.ceil(n)+' Halt':' verriegeln'),tor)
 }
}
function ersetzen(s,teile){
 for(const b of teile)delete s.damage[b.damageId]
 // Die Scheiben sind instanziert. Ein neuer Schadensstand aktualisiert
 // auch die sichtbaren Fenster unmittelbar nach einer Reparatur.
 if(teile.some(b=>b.art==='glas'))s.damage={...s.damage}
 if(teile.length)s.hof.geflickt86=s.hof.zeit
}
function hausSchaden(s,b){
 return verbaut(s.hof,b)&&!!s.damage[b.damageId]&&(b.anlage84||
  Math.abs(b.x)<8.4&&Math.abs(b.z-7)<6.5&&['glas','leuchte','schott'].includes(b.art))
}
function frei(s,b){
 const belegt=p=>overlaps(b,p.x,p.y,p.z,.48,1.87)
 return !belegt(s.p)&&!s.enemies.some(e=>soldat(e)&&belegt(e))&&!(s.hof.soldaten87||[]).some(t=>t.hp>0&&belegt(t))
}
function buchen(h,n,text){
 if(buche(h,-n,text,'reparatur'))return true
 nachricht(h,'Es fehlen '+credits(n-h.geld))
 return false
}
export function synchronisiereHQ84(s){
 const h=s.hof
 const aus=!!s.damage['hof-relais-netz']?.level
 h.generatorDefekt85=h.maxHp>=10000&&!!s.damage['hof-relais-ersatz']?.level
 h.notbetrieb85=h.maxHp>=10000&&!h.generatorDefekt85&&(aus||!!h.quartier84?.generator85)
 h.netzDefekt84=!!s.damage['hof-relais-strom']?.level||aus&&!h.notbetrieb85
 h.radarDefekt84=!!s.damage['hof-relais-funk']?.level
}
function bedieneTor(s,t,emit){
 const h=s.hof,q=zustand(h),halt=schloss(h,t)
 if(halt<0&&!buchen(h,120,t.name))return
 if(!halt){
  if(!t.treppe&&!strom86(h,{}))return nachricht(h,'Tor ohne Strom · Generator einschalten')
  if(huellen.some(b=>b.tor84===t.id&&q.laden86?.[b.laden86]===undefined&&!frei(s,b)))return nachricht(h,'Schliessbereich freihalten')
 }
 // Entriegeln füllt beschädigte Sperren nicht wieder auf.
 if(halt>0&&halt<festigkeit(t))(q.rest??={})[t.id]=halt
 q.tore[t.id]=halt?0:(q.rest?.[t.id]??festigkeit(t))
 if(q.rest&&halt<=0)delete q.rest[t.id]
 ;(h.antrieb84??={})[t.id]=h.zeit
 nachricht(h,t.name+(halt<0?' instand gesetzt':halt?' geöffnet':' verriegelt'))
 sound(emit,halt<0?'hofReparatur84':t.hp?'hofPanzertor87':'hofTor84',t)
}
function fahrbeginn(s,f,emit){
 const h=s.hof,p=s.p,express=f.key==='hq84-express',last=f.key==='hq84-last',lift=last||f.key==='hq84-lift',deck=f.key==='hq84-deck'
 const ziel=f.ausstieg?f.ausstieg:deck?f.ziel===hqHoehe?treppeUnten:treppeOben:f.pos
 if(lift&&!strom86(h,{})&&(last||p.y>=0&&f.ziel>=0))return nachricht(h,'Aufzug ausser Betrieb · Fluchtleiter benutzen')
 if(!stand(s,ziel.x,f.ziel,ziel.z)||h.deckung83?.some(b=>overlaps(b,ziel.x,f.ziel,ziel.z,.33,1.77)))
  return nachricht(h,'Ausstieg blockiert')
 h.fahrt84={art:express?'express':last?'last':lift?'lift':deck?'deck':f.ausstieg?'aussicht':'leiter',mitte:f.mitte,ab:h.zeit,von:p.y,bis:f.ziel,x:p.x,z:p.z,
  zielX:ziel.x,zielZ:ziel.z,dauer:express?.37+Math.abs(p.y-f.ziel)/10:.65+Math.abs(p.y-f.ziel)/(lift?4.85:3.58)}
 p.ground=false;p.speed=p.vy=0
 resetTrigger(s.w)
 sound(emit,express?'hofExpress87':last?'hofLast86':lift?'hofLift84':f.ausstieg?'hofTurmleiter85':'hofLeiter84',p)
}
function abfahrt(s,rampe,emit){
 const h=s.hof,p=s.p,ziel=schaechte85[rampe.id]
 if(!stand(s,ziel.x,0,ziel.z)||s.enemies.some(e=>soldat(e)&&Math.abs(e.y)<1.5&&dist(e,ziel)<.83))
  return nachricht(h,'Ausstieg am '+ziel.name+' blockiert')
 const f={art:'seil',id:rampe.id,ab:h.zeit,von:rampe.y+1.16,bis:0,x:rampe.start.x,z:rampe.start.z,einstieg:{x:p.x,z:p.z},
  zielX:ziel.x,zielZ:ziel.z,dauer:dist(p,ziel)/19+.43}
 // Nachträgliche Bauten am Relais dürfen die Fahrbahn nicht schneiden.
 // Die Prüfung läuft nur beim Einhängen, nicht im Physiktakt.
 const schritte=Math.ceil(dist(p,ziel)*2)
 for(let j=1;j<schritte;j++){
  const a=standort86(f,j/schritte)
  if(!stand(s,a.x,a.y,a.z))return nachricht(h,'Seilweg zum '+ziel.name+' blockiert')
 }
 h.fahrt84=f
 p.ground=false;p.speed=p.vy=0;p.yaw=face(p,ziel)
 resetTrigger(s.w)
 sound(emit,'hofSeil86',p)
}
function fahren(s,emit){
 const h=s.hof,f=h.fahrt84,p=s.p
 if(!f)return
 const u=clamp((h.zeit-f.ab)/f.dauer),v=clamp((h.zeit-f.ab-.31)/(f.dauer-.31))
 const e=v*v*(3-2*v),x=clamp((h.zeit-f.ab)/.34),mittig=f.art==='deck'?4.42:f.mitte??f.zielX
 p.ground=false;p.speed=p.vy=0;p.sprinting=false
 if(f.art==='seil'){
  const d=clamp((u-.075)/.925),r=d*d*(2.32-1.32*d)
  Object.assign(p,standort86(f,r))
  if(!d){
   const rest=1-u/.075
   p.y-=rest*1.16
   p.x+=(f.einstieg.x-f.x)*rest;p.z+=(f.einstieg.z-f.z)*rest
  }
 }else{
  p.x=f.x+(mittig-f.x)*x+(f.zielX-mittig)*clamp((u-.79)/.21)
  p.z=f.z+(f.zielZ-f.z)*x
  p.y=f.von+(f.bis-f.von)*e
 }
 if(!['lift','last','seil','express'].includes(f.art)){
  const n=Math.floor(Math.abs(p.y-f.von)/.68)
  if(n!==(f.sprosse||0)){f.sprosse=n;sound(emit,'metal',p)}
 }
 if(u>=1){
  p.y=f.bis;p.ground=true
  delete h.fahrt84
  h.sperre=true
  sound(emit,f.art==='seil'?'hofAnkunft86':'latch',p)
 }
}
export function hqBedienen84(s,i,emit=still){
 const h=s.hof
 if(h.fahrt84)return true
 if(!i.use||i.inputLocked||s.w.reload||s.w.install)return false
 const f=hqFokus84(s)
 if(!f)return false
 if(f.key==='hq84-magazin'){
  const g=current(s.w)
  if(h.quartier84?.magazin===h.welle||!g||g.under?.active)return true
  const n=Math.min(maxReserve(g.id)-reserveOf(g),capacity(g,variantFor(s.w,g)))
  if(!Number.isInteger(n)||n<=0){nachricht(h,'Reserve voll');return true}
  addReserve(g,g.selected??'normal',n)
  zustand(h).magazin=h.welle
  nachricht(h,'Kellerdepot · +'+n+' Reserve');sound(emit,'latch',lager)
 }else if(f.key==='hq84-relais'){
  if(!frei(s,f.teil)){nachricht(h,'Reparaturbereich besetzt');return true}
  if(!buchen(h,90,'Reparatur · '+namen[f.teil.anlage84]))return true
  delete s.damage[f.teil.damageId]
  synchronisiereHQ84(s);nachricht(h,namen[f.teil.anlage84]+' wieder betriebsbereit')
  sound(emit,'hofReparatur84',f.teil)
 }else if(f.key==='hq84-werkstatt'){
  if(!f.anzahl)return true
  const teile=werkhof.bruch.filter(b=>hausSchaden(s,b))
  if(!teile.every(b=>frei(s,b))){nachricht(h,'Reparaturbereich besetzt');return true}
  if(!buchen(h,45*teile.length,'Hauswerkstatt'))return true
  ersetzen(s,teile)
  synchronisiereHQ84(s);nachricht(h,teile.length+' Hausteile ersetzt');sound(emit,'hofReparatur84',schaltwerk)
 }else if(f.key==='hq84-kern87'){
  if(!h.quartier84?.kern87)return true
  if(h.phase==='welle'){nachricht(h,'Tiefenkern in der Pause erneuern');return true}
  if(!buchen(h,4500,'Tiefenkern'))return true
  h.quartier84.kern87=false
  nachricht(h,'Tiefenkern bereit');sound(emit,'hofReparatur84',kern87)
 }else if(f.key==='hq84-reserve'){
  if(!h.quartier84?.reserve)return true
  if(h.phase==='welle'){nachricht(h,'Reserve in der Pause erneuern');return true}
  if(!buchen(h,1400,'Reservekern'))return true
  h.quartier84.reserve=false
  nachricht(h,'Reservekern bereit');sound(emit,'hofReparatur84',konsole)
 }else if(f.key==='hq84-leitstelle'){
  resetTrigger(s.w)
  sound(emit,'hofLeitstelle85',f.pos)
  emit({type:'hofLeitstelle'})
 }else if(f.key==='hq84-hilfe'){
  const p=s.p
  if(h.quartier84?.hilfe85===h.welle||p.hp<=0)return true
  const hp=Math.min(h.maxHp>=20000?75:50,100-p.hp),panzer=Math.min(h.maxHp>=20000?25:15,(h.versorgung.weste?60:30)-p.armor)
  if(!hp&&!panzer){nachricht(h,'Gesundheit und Panzerung voll');return true}
  p.hp+=hp;p.armor+=panzer
  zustand(h).hilfe85=h.welle
  nachricht(h,'Sanität · +'+hp+' Gesundheit · +'+panzer+' Panzerung')
  if(f.pos===sani88)h.behandlung88=h.zeit
  sound(emit,f.pos===sani88?'hofSanitaet88':'hofSani85',f.pos)
 }else if(f.key==='hq84-diesel')leitstelle85(s,'netz',emit)
 else if(f.key==='hq84-sperre')bedieneTor(s,f.pos,emit)
 else if(f.key==='hq84-seil')abfahrt(s,f.rampe,emit)
 else fahrbeginn(s,f,emit)
 h.bauNr=(h.bauNr||0)+1
 return true
}

// Ein einzelner Techniker kann genau eine Leitungsstelle auf seinem
// Anmarsch ausschalten. Die Störung überdauert den Wellenwechsel.
function sabotage(s,e,dt,emit){
 if(e.typ!=='techniker'||e.anschluss84||!e.haus)return false
 const b=bauteile.find(q=>verbaut(s.hof,q)&&q.anlage84!=='netz'&&!s.damage[q.damageId]?.level&&
  Math.abs(q.y-e.y-1)<1.2&&dist(q,e)<3&&clear(s,eyes(e),q,.39))
 if(!b){e.sabotage84=0;return false}
 e.walk=e.wind=e.sabotage=0;e.visible=false;e.yaw=face(e,b);e.raise=s.t
 e.sabotage84=(e.sabotage84||0)+dt
 if(e.sabotage84<1.65){
  s.hof.meldung='Sabotage · '+namen[b.anlage84];s.hof.warnBis=s.hof.zeit+.25
 }else{
  e.anschluss84=true
  s.damage[b.damageId]={level:1,at:s.t,from:1}
 }
 return true
}
export function hqSperre84(s,e,dt,emit=still){
 const h=s.hof
 if(sabotage(s,e,dt,emit))return true
 if(h.maxHp<4000||!h.quartier84?.tore||Math.abs(e.x)>11.5||e.z< -2.5||e.z>16)return false
 for(const t of haustore86){
  if(!freigegeben(h,t))continue
  const halt=schloss(h,t)
  if(halt<=0||Math.abs(e.y-t.y)>.67||torEntfernung(e,t)>(t.treppe?1.58:1.85))continue
  e.walk=e.wind=e.sabotage=e.erfasst=0;e.visible=false
  e.yaw=face(e,t);e.raise=s.t;e.probe=s.t+2
  const rest=halt-(e.typ==='pionier'?96:e.kind==='boss'?66:32)*dt
  h.quartier84.tore[t.id]=rest>1e-6?rest:-1
  if(rest<=1e-6||Math.ceil(halt/32)!==Math.ceil(rest/32)){
   const pos={x:e.x,y:e.y+1.12,z:e.z}
   sound(emit,rest<=1e-6?'hofBruch84':'metal',pos)
   emit({type:'impact',pos,mat:'metal',force:7})
   nachricht(h,t.name+(rest<=1e-6?' durchbrochen':' unter Beschuss'))
  }
  return true
 }
 return false
}

const suchhoehe=h=>h.maxHp>=40000?Math.max(27,dach87(h)+4.5):24
const kernstoerung=(h,e,p)=>{e.markiert83=h.zeit+5;e.stun=Math.max(e.stun||0,p)}
export function hqRettung84(s,emit=still){
 const h=s.hof
 if(h.maxHp>=75000&&h.phase==='welle'&&s.p.hp>0){
  letzterStand87(h,emit)
  if(h.hp<=0&&h.quartier84?.reserve&&!h.quartier84.kern87){
   h.quartier84.kern87=true;h.hp=9500;h.notsignal84=h.zeit+3
   for(const e of s.enemies)if(soldat(e)&&dist(e,aggregat)<28){
    kernstoerung(h,e,s.t+6);e.sabotage=0
   }
   nachricht(h,'Tiefenkern +9’500 · Notabwehr ausgelöst')
   sound(emit,'hofTiefenkern87',kern87)
   return
  }
 }
 if(h.hp<=0&&(h.maxHp<7500||h.quartier84?.reserve||s.p.hp<=0))sound(emit,'hofAusfall86')
 if(h.hp>0||h.phase!=='welle'||h.maxHp<7500||h.quartier84?.reserve||s.p.hp<=0)return
 zustand(h).reserve=true
 const gross=h.maxHp>=15000
 h.hp=gross?1800:900;h.notsignal84=h.zeit+3
 for(const e of s.enemies)if(soldat(e)&&dist(e,aggregat)<(gross?20:14)){
  kernstoerung(h,e,s.t+(gross?5:3.5));e.sabotage=0
 }
 nachricht(h,'Reservekern +'+h.hp+' · Notabwehr ausgelöst')
 sound(emit,'hofReserve84',aggregat)
}
function drohne(s,emit){
 const h=s.hof
 if(h.maxHp<5500||h.phase!=='welle'||h.dunkel83||h.radarDefekt84||h.nextFlug84>h.zeit||h.suche85>h.zeit)return
 h.suche85=h.zeit+1
 const start={x:0,y:schutzdeck84+1.12,z:12}
 let ziel,abstand=45
 for(const e of s.enemies){
  if(!soldat(e))continue
  const d=dist(aggregat,e)
  if(d>=abstand||!clear(s,{...start,y:suchhoehe(h)},eyes(e),.4))continue
  ziel=e;abstand=d
 }
 if(!ziel)return
 h.nextFlug84=h.zeit+22
 h.drohne84={ab:h.zeit,start,ziel:{x:ziel.x,y:Math.max(ziel.y+5,19),z:ziel.z}}
 sound(emit,'hofSchwarm84',start)
}
export function hqSchritt84(s,dt,emit=still){
 const h=s.hof
 fahren(s,emit)
 if(h.netzDefekt84||h.radarDefekt84||h.generatorDefekt85||s.damage['hof-relais-ersatz']||s.damage['hof-relais-strom']||s.damage['hof-relais-funk']||s.damage['hof-relais-netz']){
  const lief=h.notbetrieb85
  synchronisiereHQ84(s)
  if(!lief&&h.notbetrieb85)sound(emit,'hofDiesel85',hilfsdiesel)
  for(const b of bauteile){
   if(!verbaut(h,b))continue
   const q=s.damage[b.damageId]
   if(!q?.level||q.geborgen||q.ausgelöst84)continue
   q.ausgelöst84=true
   sound(emit,'hofBruch84',b)
   sound(emit,b.anlage84==='funk'?'hofFunk84':'hofNetz84')
   nachricht(h,namen[b.anlage84]+' ausgefallen')
   emit({type:'impact',pos:{x:b.x,y:b.y,z:b.z},mat:'metal',force:8})
  }
 }
 technik86(s,dt,emit)
 festung87(s,dt,emit)
 if(h.maxHp>=20000&&h.welle>0&&h.quartier84?.magazin!==h.welle&&!h.fahrt84&&s.p.ground&&
    Math.abs(s.p.y+3.2)<.38&&dist(s.p,lager)<2.48&&!s.w.reload&&!s.w.install){
  const g=current(s.w)
  if(g&&!g.under?.active){
   const n=Math.min(maxReserve(g.id)-reserveOf(g),2*capacity(g,variantFor(s.w,g)))
   if(n>0&&Number.isInteger(n)){
    addReserve(g,g.selected??'normal',n)
    zustand(h).magazin=h.welle
    nachricht(h,'Munitionsraum · +'+n+' Reserve');sound(emit,'hofLieferung86',lager)
   }
  }
 }
 if(h.maxHp>=10000)automatik85(s,dt,emit)
 drohne(s,emit)
 const d=h.drohne84
 if(!d)return
 if(h.zeit>d.ab+7||h.radarDefekt84||h.dunkel83||h.phase!=='welle'){delete h.drohne84;return}
 if(!d.gescannt&&h.zeit>=d.ab+3.2){
  const pos={x:d.ziel.x,y:suchhoehe(h),z:d.ziel.z}
  for(const e of s.enemies)if(soldat(e)&&dist(e,pos)<(d.auftrag?18:12)&&clear(s,pos,eyes(e),.3)){
   kernstoerung(h,e,s.t+(d.auftrag?2.7:1.8))
   if(d.auftrag)e.markiert83=h.zeit+12
  }
  d.gescannt=true
  sound(emit,'hofRadar',d.ziel)
 }
}

// Dieselbe Kalkulation für Vorschau und Buchung. Geöffnete Flügel
// behalten ihren Resthalt und werden nur bei tatsächlichem Schaden bezahlt.
function auftrag85(s){
 const h=s.hof,teile=werkhof.bruch.filter(b=>hausSchaden(s,b)),tore=[]
 let preis=2*(h.maxHp-h.hp)+teile.length*45
 for(const t of haustore86){
  if(!freigegeben(h,t))continue
  const halt=schloss(h,t)||h.quartier84?.rest?.[t.id]
  if(!halt||halt===festigkeit(t))continue
  preis+=halt<0?120:Math.ceil(120*(festigkeit(t)-halt)/festigkeit(t))
  tore.push(t)
 }
 return {teile,tore,preis}
}
export const reparatur85=s=>auftrag85(s).preis
export function leitstelle85(s,aktion,emit=still){
 const h=s.hof
 function antwort(ok,text,preis=0){
  if(h){
   nachricht(h,text)
   if(ok)h.bauNr=(h.bauNr||0)+1
  }
  return {ok,text,preis}
 }
 if(!h||h.maxHp<10000||h.hp<=0||s.p.hp<=0||h.phase==='niederlage')return antwort(false,'Haustechnik ab HQ 3')
 const neu=schalte86(s,aktion,emit,frei)
 if(neu)return antwort(neu.ok,neu.text)
 if(aktion==='netz'){
  if(s.damage[hilfsdiesel.damageId]?.level)return antwort(false,'Ersatzgenerator beschädigt')
  const q=zustand(h)
  q.generator85=!q.generator85
  synchronisiereHQ84(s)
  sound(emit,'hofDiesel85',hilfsdiesel)
  return antwort(true,'Ersatzgenerator · '+(q.generator85?'Dauerbetrieb':'Automatik'))
 }
 if(aktion==='drohne'){
  const ziel=h.marke83
  if(!Number.isFinite(ziel?.x)||!Number.isFinite(ziel.z)||ausserhalbHof(ziel.x,ziel.z))return antwort(false,'Ziel auf der Einsatzkarte markieren')
  if(h.phase!=='welle'||h.dunkel83||h.radarDefekt84)return antwort(false,'Drohne benötigt Strom und Radar im Angriff')
  if(h.drohne84?.auftrag||h.drohne84?.gescannt||!h.drohne84&&h.nextFlug84>h.zeit)
   return antwort(false,'Drohne lädt · '+Math.max(0,Math.ceil(h.nextFlug84-h.zeit))+' s')
  h.nextFlug84=h.zeit+22
  const start={x:0,y:schutzdeck84+1.12,z:12}
  h.drohne84={auftrag:true,ab:h.zeit,start,umleitung:flugort85(h),ziel:{x:ziel.x,y:19,z:ziel.z}}
  sound(emit,'hofFlug85',start)
  return antwort(true,'Drohne zur Zielmarke · 18 m Scanradius')
 }
 if(aktion==='reparatur'){
  if(h.phase==='welle')return antwort(false,'Gesamtreparatur nur in der Baupause')
  const {teile,tore,preis}=auftrag85(s)
  if(!preis)return antwort(false,'Haus, Tore und Kern sind intakt')
  if(teile.some(b=>!b.nurStrahl&&!frei(s,b)))return antwort(false,'Reparaturbereich besetzt')
  if(!buchen(h,preis,'Leitstelle · Gesamtreparatur'))return antwort(false,h.meldung)
  ersetzen(s,teile)
  for(const t of tore){
   const q=h.quartier84
   q.tore[t.id]=schloss(h,t)>0?festigkeit(t):0
   if(q.rest)delete q.rest[t.id]
  }
  h.hp=h.maxHp
  synchronisiereHQ84(s)
  sound(emit,'hofService85',konsole)
  return antwort(true,'Haus, Tore und Kern repariert · '+credits(preis),preis)
 }
 const alle=aktion==='zu'||aktion==='auf',schliessen=aktion==='zu'
 if(!alle){
  const tor=haustore86.find(t=>freigegeben(h,t)&&t.id===aktion)
  if(!tor)return antwort(false,'Unbekannte Sperre')
  const halt=schloss(h,tor)
  bedieneTor(s,tor,emit)
  const ok=schloss(h,tor)!==halt
  return antwort(ok,h.meldung,ok&&halt<0?120:0)
 }
 let n=0,blockiert=0
 for(const t of haustore86){
  if(!freigegeben(h,t))continue
  const vorher=schloss(h,t)
  if(vorher<0){blockiert++;continue}
  if((vorher>0)===schliessen)continue
  bedieneTor(s,t,still)
  if(schloss(h,t)===vorher)blockiert++
  else n++
 }
 if(n)sound(emit,'hofTor84')
 return antwort(!!n,n+' Sperren '+(schliessen?'geschlossen':'geöffnet')+(blockiert?' · '+blockiert+' blockiert':''))
}

const geschosse85=[-3.2,0,4.26,8.26,hqHoehe,schutzdeck84].map(y=>({x:0,y,z:7}))
function automatik85(s,dt,emit){
 const h=s.hof
 if(h.dunkel83||h.hp<=0||h.phase!=='welle'){
  h.luftalarm85='';h.flick85=0
  return
 }
 if(!(h.luftprobe85>h.zeit)){
  h.luftprobe85=h.zeit+.24
  const alarm=h.radarDefekt84||h.stoerung>h.zeit?'':luftlage85(s)
  if(alarm&&!h.luftalarm85&&!(h.letztalarm85>h.zeit)){
   h.letztalarm85=h.zeit+8
   sound(emit,'hofLeitwarn85')
  }
  h.luftalarm85=alarm
 }
 if(h.maxHp<55000&&!(h.sprinkler85>h.zeit)&&(h.wracks?.length||h.gluht83)){
  h.sprinkler85=h.zeit+.4
  for(const p of geschosse85){
   if(!loeschen85(s,p,p.y<12?10:15))continue
   h.wasser85={ab:h.zeit,p}
   h.sprinkler85=h.zeit+2
   sound(emit,'hofBrandwache85',p)
  }
 }
 if(h.maxHp<15000||!kreisAn87(h,4)||h.gefahr>h.zeit||h.hp>=h.maxHp){
  h.flick85=0
  return
 }
 h.flick85=(h.flick85||0)+dt
 if(h.flick85>=(h.maxHp>=55000?4:8)){
  h.flick85=0
  h.hp=Math.min(h.maxHp,h.hp+(h.maxHp>=55000?85:20))
  h.wartung85=h.zeit
  sound(emit,'hofService85',aggregat)
 }
}

function luftlage85(s){
 const heli=s.hof.wagen.find(v=>v.kind==='heli'&&v.hp>0&&dist(v,aggregat)<(s.hof.maxHp>=55000?158:105))
 let ziel=heli,art=heli?.typ==='transportheli'?'Truppentransport':'Helikopter'
 for(const e of s.enemies){
  if(!(e.hp>0)||e.abgerechnet||e.escaped||e.resigned)continue
  if(e.typ==='drohne'&&e.salven83){ziel=e;art='Angriffsdrohne';break}
  if(e.hang83&&!e.hang83.schwimmen85){ziel=e;art='Luftlandung'}
 }
 if(!ziel)return ''
 const seite=Math.abs(ziel.x)>Math.abs(ziel.z-7)?ziel.x>0?'Ost':'West':ziel.z>7?'Süd':'Nord'
 return 'Luftalarm · '+art+' · '+seite
}

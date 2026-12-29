// Hausdienst und begehbare Rückzugslinie. Im Pausenstand landen nur der
// mechanische Zustand, verbrauchte Reserve und letzte Magazinabholung.
import {werkhof,hqHoehe,aggregat} from './werkhof-plan.js'
import {sperren84,lift84,leiter84,schutzdeck84} from './werkhof-hqbau84.js'
import {buche,credits} from './werkhof-kasse.js'
import {clear,eyes,dist,face,clamp,sound,stand,overlaps} from './space.js'
import {current,maxReserve,variantFor,resetTrigger} from './weapons.js'
import {capacity} from './ausruestung.js'
import {reserveOf,addReserve} from './munition.js'

const treppeOben={x:3.2,z:12},treppeUnten={x:4.65,z:12}
const schaltwerk={x:5.6,z:14,y:-3.2},lager={x:2.8,z:1,y:-3.2},konsole={x:1.52,y:8.26,z:7}
const still=()=>{}
const bauteile=werkhof.bruch.filter(b=>b.anlage84)
const huellen=werkhof.solids.filter(b=>b.tor84)
const schaden=s=>bauteile.filter(b=>s.damage?.[b.damageId])
const namen={funk:'Radarverteiler',strom:'Notstromverteiler',netz:'Kellergenerator'}
const festigkeit=t=>t.treppe?96:168
const soldat=e=>e.hp>0&&!e.abgerechnet&&!e.resigned&&!e.escaped&&!e.hang83
const nachricht=(h,text)=>{h.meldung=text;h.warnBis=h.zeit+2.2}
const nah=(p,q,h)=>Math.abs(p.y-h)<.38&&dist(p,q)<1.54
const stelle=(art,text,pos,extra={})=>({key:'hq84-'+art,text,pos,count:1,index:1,...extra})
const schloss=(h,t)=>h.quartier84?.tore?.[t.id]||0
const zustand=h=>h.quartier84??={tore:{}}
export function gueltigHQ84(h){
 const q=h.quartier84
 if(q===undefined)return true
 if(!q||typeof q!=='object'||Array.isArray(q)||Object.keys(q).some(k=>!['reserve','tore','magazin','rest'].includes(k)))return false
 if(q.reserve!==undefined&&(typeof q.reserve!=='boolean'||h.maxHp<7500))return false
 if(q.magazin!==undefined&&(!Number.isInteger(q.magazin)||q.magazin<1||q.magazin>h.fertig+1))return false
 if(!q.tore||typeof q.tore!=='object'||Array.isArray(q.tore))return false
 if(q.rest!==undefined&&(!q.rest||typeof q.rest!=='object'||Array.isArray(q.rest)))return false
 for(const [id,halt] of Object.entries(q.rest||{})){
  const tor=sperren84.find(t=>t.id===id)
  if(!tor||q.tore[id]!==0||!Number.isFinite(halt)||halt<=0||halt>festigkeit(tor))return false
 }
 for(const [id,halt] of Object.entries(q.tore)){
  const tor=sperren84.find(t=>t.id===id)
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
 if(!h||h.shop||s.pose||h.mg83||h.ego83||h.fahrt84||!p.ground||Math.abs(p.x)>11||p.z< -2||p.z>18)return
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
 if(p.y< -2&&dist(p,lager)<2.31)
  return stelle('magazin',h.quartier84?.magazin===h.welle?'Kellerdepot · Nachschub nächste Welle':'Kellerdepot · Ein Magazin nehmen',lager)
 const b=schadpunkt(s)
 if(b)return stelle('relais',namen[b.anlage84]+' reparieren · 90 Cr',b,{teil:b})
 if(p.y< -2&&dist(p,schaltwerk)<2.25){
  const n=werkhof.bruch.filter(t=>hausSchaden(s,t)).length
  return stelle('werkstatt',n?'Haus instand setzen · '+credits(n*45):'Hauswerkstatt · Alle Teile intakt',schaltwerk,{anzahl:n})
 }
 if(h.maxHp>=7500&&nah(p,konsole,8.26))
  return stelle('reserve',h.quartier84?.reserve?'Reservekern erneuern · 1’400 Cr':'Reservekern · Bereit',konsole)
 if(h.maxHp<4000)return
 let tor,d=1.67
 for(const t of sperren84){
  if(Math.abs(p.y-t.y)>.36)continue
  const r=torEntfernung(p,t)
  if(r<d){d=r;tor=t}
 }
 if(tor){
  const n=schloss(h,tor)
  return stelle('sperre',tor.name+(n<0?' reparieren · 120 Cr':n?' öffnen · '+Math.ceil(n)+' Halt':' verriegeln'),tor)
 }
}
function hausSchaden(s,b){
 return Math.abs(b.x)<8.4&&Math.abs(b.z-7)<6.5&&!!s.damage[b.damageId]&&
  (b.anlage84||b.art==='glas'||b.art==='leuchte'||b.art==='schott')
}
function frei(s,b){
 const belegt=p=>overlaps(b,p.x,p.y,p.z,.48,1.87)
 return !belegt(s.p)&&!s.enemies.some(e=>soldat(e)&&belegt(e))
}
function buchen(h,n,text){
 if(buche(h,-n,text,'reparatur'))return true
 nachricht(h,'Es fehlen '+credits(n-h.geld))
 return false
}
export function synchronisiereHQ84(s){
 const h=s.hof
 h.netzDefekt84=!!(s.damage['hof-relais-netz']?.level||s.damage['hof-relais-strom']?.level)
 h.radarDefekt84=!!s.damage['hof-relais-funk']?.level
}
function bedieneTor(s,t,emit){
 const h=s.hof,q=zustand(h),halt=schloss(h,t)
 if(halt<0&&!buchen(h,120,t.name))return
 if(!halt){
  if(!t.treppe&&h.dunkel83)return nachricht(h,'Tor ohne Strom · Generator einschalten')
  if(huellen.some(b=>b.tor84===t.id&&!frei(s,b)))return nachricht(h,'Schliessbereich freihalten')
 }
 // Entriegeln füllt beschädigte Sperren nicht wieder auf.
 if(halt>0&&halt<festigkeit(t))(q.rest??={})[t.id]=halt
 q.tore[t.id]=halt?0:(q.rest?.[t.id]??festigkeit(t))
 if(q.rest&&halt<=0)delete q.rest[t.id]
 ;(h.antrieb84??={})[t.id]=h.zeit
 nachricht(h,t.name+(halt<0?' instand gesetzt':halt?' geöffnet':' verriegelt'))
 sound(emit,halt<0?'hofReparatur84':'hofTor84',t)
}
function fahrbeginn(s,f,emit){
 const h=s.hof,p=s.p,lift=f.key==='hq84-lift',deck=f.key==='hq84-deck'
 const ziel=deck?f.ziel===hqHoehe?treppeUnten:treppeOben:f.pos
 if(lift&&h.dunkel83&&p.y>=0&&f.ziel>=0)return nachricht(h,'Aufzug ausser Betrieb · Fluchtleiter benutzen')
 if(!stand(s,ziel.x,f.ziel,ziel.z)||h.deckung83?.some(b=>overlaps(b,ziel.x,f.ziel,ziel.z,.33,1.77)))
  return nachricht(h,'Ausstieg blockiert')
 h.fahrt84={art:lift?'lift':deck?'deck':'leiter',ab:h.zeit,von:p.y,bis:f.ziel,x:p.x,z:p.z,
  zielX:ziel.x,zielZ:ziel.z,dauer:.65+Math.abs(p.y-f.ziel)/(lift?4.85:3.58)}
 p.ground=false;p.speed=p.vy=0
 resetTrigger(s.w)
 sound(emit,lift?'hofLift84':'hofLeiter84',p)
}
function fahren(s,emit){
 const h=s.hof,f=h.fahrt84,p=s.p
 if(!f)return
 const u=clamp((h.zeit-f.ab)/f.dauer),v=clamp((h.zeit-f.ab-.31)/(f.dauer-.31))
 const e=v*v*(3-2*v),x=clamp((h.zeit-f.ab)/.34),mittig=f.art==='deck'?4.42:f.zielX
 p.ground=false;p.speed=p.vy=0;p.sprinting=false
 p.x=f.x+(mittig-f.x)*x+(f.zielX-mittig)*clamp((u-.79)/.21)
 p.z=f.z+(f.zielZ-f.z)*x
 p.y=f.von+(f.bis-f.von)*e
 if(f.art!=='lift'){
  const n=Math.floor(Math.abs(p.y-f.von)/.68)
  if(n!==(f.sprosse||0)){f.sprosse=n;sound(emit,'metal',p)}
 }
 if(u>=1){
  p.y=f.bis;p.ground=true
  delete h.fahrt84
  h.sperre=true
  sound(emit,'latch',p)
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
  for(const b of teile)delete s.damage[b.damageId]
  synchronisiereHQ84(s);nachricht(h,teile.length+' Hausteile ersetzt');sound(emit,'hofReparatur84',schaltwerk)
 }else if(f.key==='hq84-reserve'){
  if(!h.quartier84?.reserve)return true
  if(h.phase==='welle'){nachricht(h,'Reserve in der Pause erneuern');return true}
  if(!buchen(h,1400,'Reservekern'))return true
  h.quartier84.reserve=false
  nachricht(h,'Reservekern bereit');sound(emit,'hofReparatur84',konsole)
 }else if(f.key==='hq84-sperre')bedieneTor(s,f.pos,emit)
 else fahrbeginn(s,f,emit)
 h.bauNr=(h.bauNr||0)+1
 return true
}

// Ein einzelner Techniker kann genau eine Leitungsstelle auf seinem
// Anmarsch ausschalten. Die Störung überdauert den Wellenwechsel.
function sabotage(s,e,dt,emit){
 if(e.typ!=='techniker'||e.anschluss84||!e.haus)return false
 const b=bauteile.find(q=>q.anlage84!=='netz'&&!s.damage[q.damageId]?.level&&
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
 for(const t of sperren84){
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

const kernstoerung=(h,e,p)=>{e.markiert83=h.zeit+5;e.stun=Math.max(e.stun||0,p)}
export function hqRettung84(s,emit=still){
 const h=s.hof
 if(h.hp>0||h.phase!=='welle'||h.maxHp<7500||h.quartier84?.reserve||s.p.hp<=0)return
 zustand(h).reserve=true
 h.hp=900;h.notsignal84=h.zeit+3
 for(const e of s.enemies)if(soldat(e)&&dist(e,aggregat)<14){
  kernstoerung(h,e,s.t+3.5);e.sabotage=0
 }
 nachricht(h,'Reservekern +900 · Notabwehr ausgelöst')
 sound(emit,'hofReserve84',aggregat)
}
function drohne(s,emit){
 const h=s.hof
 if(h.maxHp<5500||h.phase!=='welle'||h.dunkel83||h.radarDefekt84||h.nextFlug84>h.zeit)return
 h.nextFlug84=h.zeit+1
 const start={x:0,y:schutzdeck84+1.12,z:12}
 let ziel,abstand=45
 for(const e of s.enemies){
  if(!soldat(e))continue
  const d=dist(aggregat,e)
  if(d>=abstand||!clear(s,{...start,y:24},eyes(e),.4))continue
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
 if(h.netzDefekt84||h.radarDefekt84||s.damage['hof-relais-strom']||s.damage['hof-relais-funk']||s.damage['hof-relais-netz']){
  synchronisiereHQ84(s)
  for(const b of bauteile){
   const q=s.damage[b.damageId]
   if(!q?.level||q.geborgen||q.ausgelöst84)continue
   q.ausgelöst84=true
   sound(emit,'hofBruch84',b)
   sound(emit,b.anlage84==='funk'?'hofFunk84':'hofNetz84')
   nachricht(h,namen[b.anlage84]+' ausgefallen')
   emit({type:'impact',pos:{x:b.x,y:b.y,z:b.z},mat:'metal',force:8})
  }
 }
 drohne(s,emit)
 const d=h.drohne84
 if(!d)return
 if(h.zeit>d.ab+7||h.radarDefekt84||h.dunkel83||h.phase!=='welle'){delete h.drohne84;return}
 if(!d.gescannt&&h.zeit>=d.ab+3.2){
  const pos={x:d.ziel.x,y:24,z:d.ziel.z}
  for(const e of s.enemies)if(soldat(e)&&dist(e,pos)<12&&clear(s,pos,eyes(e),.3)){
   kernstoerung(h,e,s.t+1.8)
  }
  d.gescannt=true
  sound(emit,'hofRadar',d.ziel)
 }
}

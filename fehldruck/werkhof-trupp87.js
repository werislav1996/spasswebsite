import {windradius87} from './werkhof-flotte87.js'
import {marschweg88} from './werkhof-marsch88.js'
import {garnison88,befehle88,funktion88,sonderziel88,rang88} from './werkhof-gruppen88.js'
import {enemies,active} from './combat.js'
import {gangSchritt} from './gang.js'
import {stand,move,smokeFree,clear,eyes,face,dist,len,sound} from './space.js'
import {floorAt} from './layout.js'
import {randX,randZ} from './werkhof-plan.js'
import {buche} from './werkhof-kasse.js'
import {bezirke84,imBesitz,ausbau86} from './werkhof-felder85.js'
import {sichern87} from './werkhof-bezirke84.js'
import {module82,bauPause,deckungNeu,hqStufe} from './werkhof-basis82.js'
import {aktiv85} from './werkhof-posten85.js'
import {vorrat86} from './werkhof-posten86.js'
import {schaden86,wagen86} from './werkhof-treffer86.js'
import {ort87} from './werkhof-abwehr87.js'
import {versorgen87} from './werkhof-nachschub87.js'

const rolle=(name,preis,hp,profil,mag,radius,takt,schaden,info)=>({name,preis,hp,profil,mag,radius,takt,schaden,info})
export const rollen87={
 infanterie:rolle('Infanterist',1200,135,'patrol',30,37,.28,32,'Sturmgewehr · 37 m'),
 schuetze:rolle('Scharfschütze',2400,95,'ausguck',10,87,1.35,148,'Präzisionsfeuer · 87 m'),
 mg:rolle('MG-Schütze',2650,165,'heavy',80,49,.13,30,'Dauerfeuer · 49 m'),
 sanitaet:rolle('Sanitäter',1850,110,'escort',18,28,.42,22,'Heilt und birgt Verwundete'),
 technik:rolle('Pionier',1950,120,'riegel',24,32,.32,27,'Repariert Deckungen'),
 panzer:rolle('Panzerabwehr',3250,145,'breach',5,66,2.2,84,'Vorrang Fahrzeuge · 460 Schaden'),
 drohne:rolle('Drohnenpilot',2500,95,'escort',18,58,1.4,24,'Markiert Gegner für den Trupp'),
 fahrer:rolle('Fahrer',1600,130,'nahschutz',22,27,.23,21,'Versorgt Einsatzfahrzeuge'),
 fuehrung:rolle('Gruppenführer',3200,155,'riegel',30,45,.26,38,'Koordiniert Schnellfeuer im Umkreis von 22 m'),
 grenadier:rolle('Grenadier',3450,130,'breach',6,53,1.93,125,'Splitterwirkung bis 4 m bei freier Sicht'),
 schwer:rolle('Schwere Infanterie',3650,265,'heavy',60,48,.16,39,'Schwere Schutzplatten · langsamer Vormarsch'),
 aufklaerer:rolle('Aufklärer',2300,105,'ausguck',24,62,.53,52,'Markiert Sichtkontakte bis 80 m'),
 funker:rolle('Funker',2850,110,'radio',20,34,.4,28,'Ortet bis 28 m und fordert Verstärkung an'),
 besatzung:rolle('Fahrzeugbesatzung',2100,145,'nahschutz',24,33,.24,22,'Steigt auf Befehl in ein freies Fahrzeug ein'),
 flugabwehr:rolle('Flugabwehrsoldat',3700,140,'breach',4,105,2.6,80,'Bekämpft Luftziele mit Vorrang'),
 versorgung:rolle('Versorgungssoldat',1750,125,'escort',30,36,.3,27,'Verteilt Reservemagazine im Umkreis von 8 m')
}
export const befehle87={halten:'Stellung halten',hq:'HQ verteidigen',erobern:'Bezirk sichern',folgen:'Begleiten',bergen:'Verwundete bergen',reparieren:'Posten reparieren',patrouille:'Patrouille zur Marke',weg:'Wegpunkte auf Karte',etage:'HQ-Etage halten',besetzen:'Fahrzeug besetzen',eskorte:'Konvoi eskortieren',rueckzug:'Geordnet zurückziehen'}
const punkt=({x,y,z})=>({x,y,z})
const befestigt=(h,b)=>b.art==='kaserne'&&b.rest>0&&aktiv85(h,b)
export const plaetze87=h=>Math.min(hqStufe(h)>=16?24:16,4+Math.max(0,hqStufe(h)-11)*2+Math.max(0,hqStufe(h)-15)*2+2*(h.versorgung.bauten||[]).filter(b=>befestigt(h,b)).length)
export const bezahlt87=h=>h.soldaten87.filter(e=>e.dienst==='stamm').length
const tor=id=>({x:((id>>1)%7-3)*1.3,y:0,z:id%2?-3.8-Math.floor(id/14)*1.6:17.8+Math.floor(id/14)*1.6})
function frei(s,p,weit=6){
 for(let i=0;i<96;i++){
  const d=weit*Math.sqrt(i/96),x=p.x+d*Math.cos(i*2.4),z=p.z+d*Math.sin(i*2.4)
  if(Math.abs(x)>randX||Math.abs(z)>randZ)continue
  const y=floorAt(x,z,p.y,s)
  if(Math.abs(y-p.y)>1||!stand(s,x,y,z)||s.hof.soldaten87.some(e=>len(e,{x,y,z})<.88))continue
  return {x,y,z}
 }
}
function soldat(h,rolle,p,dienst='stamm',bezirk=4,slot=0){
 const r=rollen87[rolle],e=enemies([[[p.x,p.y,p.z,'guard']]])[0]
 let id=0
 while(h.soldaten87.some(b=>b.id===id))id++
 Object.assign(e,{id,phase:id,typ:'verbündet',dienst,rolle,profil:r.profil,slot,bezirk,hp:r.hp,maxHp:r.hp,
  mag:r.mag,magMax:r.mag,gruppe88:id%4,reserve88:4,befehl:dienst==='stamm'?'hq':'halten',basis:punkt(p),weg:[],schuss:0})
 h.soldaten87.push(e)
 return e
}
function aendern(h){h.bauNr=(h.bauNr||0)+1;h.truppPruefen87=0}
export function rekrut87(s,rolle,bezirk,emit){
 const h=s.hof,r=rollen87[rolle]
 if(!bauPause(s)||!Object.hasOwn(rollen87,rolle)||bezahlt87(h)>=plaetze87(h)||
   bezirk!==4&&(!bezirke84[bezirk]||!imBesitz(h,bezirke84[bezirk])))return false
 const p=frei(s,bezirk===4?tor(h.soldaten87.length):{...bezirke84[bezirk],y:0})
 if(!p||!buche(h,-r.preis,r.name+' · Sold','abwehr',null,bezirk))return false
 const e=soldat(h,rolle,p,'stamm',bezirk)
 if(bezirk!==4)e.befehl='halten'
 aendern(h);sound(emit,'hofBereit87')
 return true
}
export function befehl87(h,e,befehl,id,emit){
 if(!h.soldaten87.includes(e)||!Object.hasOwn(befehle87,befehl)||!e.hp||
    befehl==='erobern'&&!bezirke84[id]||befehl==='patrouille'&&!h.marke83)return false
 if(!befehle88(h,e,befehl,id))return false
 e.befehl=befehl;e.basis=punkt(e);e.weg=[];e.sicherung=0;e.rueck=false;e.neu=0;e.signalAt=0;e.formation=null;e.pruef=0
 if(befehl==='erobern')e.zielBezirk=id
 else delete e.zielBezirk
 if(befehl==='patrouille')e.marke=punkt(h.marke83)
 else delete e.marke
 aendern(h);sound(emit,befehl==='weg'?'hofZiel88':befehl==='rueckzug'?'hofRueckzug88':'hofBefehl87',e)
 return true
}
export function transport87(s,art,pos,emit,radiusFaktor=1){
 const h=s.hof
 if(!h||!pos)return false
 if(art==='fracht')return versorgen87(h,pos,windradius87.fracht*radiusFaktor,8)>0
 if(art==='bergung'){
  let n=0
  for(const e of h.soldaten87)if(!e.hp&&len(e,pos)<windradius87.bergung*radiusFaktor){
   const p=frei(s,tor(e.id))
   if(p){Object.assign(e,p,{hp:e.maxHp,befehl:'hq',basis:p,dead:-1,weg:[],mag:e.magMax,reserve88:4});delete e.zielBezirk;delete e.marke;delete e.route88;delete e.sitz88;delete e.lift88;n++}
  }
  if(n)aendern(h)
  return !!n
 }
 if(art!=='trupp')return false
 let n=0
 for(const rolle of ['infanterie','sanitaet','mg']){
  if(h.soldaten87.filter(e=>e.dienst==='luft').length>=6)break
  const p=frei(s,pos)
  if(p){soldat(h,rolle,p,'luft').seil88=s.t;n++}
 }
 if(n){aendern(h);sound(emit,'hofBereit87',pos)}
 return n>0
}
// Garnisonen und eingeflogene Trupps sind keine durch Kauf erworbenen Plätze.
// Pro Ausbaustufe und Standort gibt es genau eine feste Planstelle.
function garnison(s,emit){
 const h=s.hof
 for(let j=h.soldaten87.length-1;j>=0;j--){
  const b=h.soldaten87[j]
  if(b.dienst==='wache'&&!imBesitz(h,bezirke84[b.bezirk]))h.soldaten87.splice(j,1)
 }
 for(const r of bezirke84)if(imBesitz(h,r)){
  for(let slot=0;slot<ausbau86(h.versorgung,r.id)-4;slot++){
   if(h.soldaten87.some(e=>e.dienst==='wache'&&e.bezirk===r.id&&e.slot===slot))continue
   const p=frei(s,{x:r.x+(slot-1)*3,y:0,z:r.z+2.3})
   if(p)soldat(h,garnison88[slot],p,'wache',r.id,slot)
  }
 }
 if(h.phase==='welle'&&!h.plan.blockade88){
  // Pro Standort und Welle genau ein Gegenstoss, auch nach einem
  // zweiten Verlust. Funker rufen ein einziges Reserveteam zum HQ.
  if(h.gegenwelle88!==h.welle){h.gegenwelle88=h.welle;h.gegen88=0}
  for(const r of bezirke84)if(h.besetzt86&1<<r.id&&ausbau86(h.versorgung,r.id)>=10&&!(h.gegen88&1<<r.id)){
   for(const art of ['fuehrung','schwer','sanitaet']){
    const p=frei(s,tor(h.soldaten87.length))
    if(!p)continue
    const e=soldat(h,art,p,'reserve')
    e.zielBezirk=r.id;e.befehl='erobern'
   }
   h.gegen88|=1<<r.id;sound(emit,'hofVerstaerkung88')
  }
  if(h.funkwelle88!==h.welle&&h.soldaten87.some(e=>e.hp&&e.rolle==='funker')&&
     (h.hp<h.maxHp*.5||h.soldaten87.filter(e=>!e.hp).length>=3)){
   h.funkwelle88=h.welle;h.eingreif87=true;sound(emit,'hofVerstaerkung88')
  }
 }
 if(h.eingreif87){
  h.eingreif87=false
  for(const rolle of ['mg','panzer','sanitaet']){
   const p=frei(s,tor(h.soldaten87.length))
   if(p)soldat(h,rolle,p,'reserve').befehl='hq'
  }
  sound(emit,'hofBereit87')
 }
}
export function truppPause87(h){
 h.soldaten87=h.soldaten87.filter(e=>e.dienst==='stamm'||e.dienst==='wache')
 h.konvoi87=[]
 for(const e of h.soldaten87){
  if(!h.feldmodus88){e.mag=e.magMax;e.reserve88=4;e.hp=Math.min(e.maxHp,e.hp+50)}
  e.reload=0;e.schuss=0;if(e.hp)e.dead=-1;e.weg=[]
 }
}
function laufen(s,e,p,dt){
 const h=s.hof,d=len(e,p)
 if(d<.93||!(dt>0))return
 if(e.weg.length&&len(e,e.weg[0])<.28)e.weg.shift()
 if(e.weg[0]?.fahrt88){
  const q=e.weg.shift()
  if(stand(s,q.x,q.y,q.z))e.lift88={ab:s.t,von:punkt(e),q}
  else e.weg=[]
  return
 }
 // Wegsuche nur bei Hindernissen, höchstens eine Suche in einem Welttakt.
 if(!e.weg.length&&!(e.neu>s.t)&&!(h.suche87>s.t)&&
   (e.fest>.32||Math.abs(e.y-p.y)>1||!clear(s,eyes(e),eyes(p),.8))){
  h.suche87=s.t+.095;e.neu=s.t+.84
  e.weg=marschweg88(s,e,p);e.fest=0
 }
 const q=e.weg[0]||p,yaw=face(e,q),x=e.x,z=e.z
 const weg=Math.min(dt*(e.trage88?2.7:e.befehl==='folgen'||e.befehl==='eskorte'?6.4:e.rolle==='schwer'?3.45:4.2),dist(e,q))
 move(s,e,Math.sin(yaw)*weg,-Math.cos(yaw)*weg)
 e.walk=Math.hypot(e.x-x,e.z-z)/dt
 if(e.walk<.4){e.fest=(e.fest||0)+dt;if(e.fest>.32)e.weg=[]}
 else {e.yaw=yaw;e.fest=0}
}
function hilfe(s,e,emit){
 const h=s.hof,arzt=e.rolle==='sanitaet',fahrer=e.rolle==='fahrer'
 let ziel,nahe=arzt||fahrer||e.rolle==='technik'?15:0
 const bergen=e.befehl==='bergen',reparieren=e.befehl==='reparieren'
 if(bergen||reparieren)nahe=90
 if(arzt||bergen){
  for(const q of h.soldaten87){
   if(q.getragen88>s.t||q===e||q.hp>=q.maxHp||q.hp&&(!arzt||bergen))continue
   const d=len(e,q)
   if(d<nahe&&(!ziel||!q.hp||ziel.hp)){ziel=q;nahe=d}
  }
 }
 if(!ziel&&(reparieren||fahrer||e.rolle==='technik')){
  for(const b of h.versorgung.bauten||[]){
   const m=module82[b.art],a=ort87(b)
   if(!aktiv85(h,b)||!(fahrer?m.mobil:m.höhe||m.mobil)||b.rest>=vorrat86(b)&&!(a.hp<a.max))continue
   const d=len(e,a)
   if(d<nahe){ziel=b;nahe=d}
  }
 }
 if(!ziel)return null
 const pos=ort87(ziel)
 if(nahe>2.6)return pos
 if(e.hilfe>s.t)return e
 if(!clear(s,eyes(e),eyes(pos),1.45))return pos
 e.hilfe=s.t+(arzt||fahrer||e.rolle==='technik'?2:4);e.signalAt=s.t;e.yaw=face(e,ziel)
 if(ziel.rolle){
  if(bergen&&!ziel.hp){
   e.trage88=ziel;e.weg=[];sound(emit,'hofTragen88',e);return e
  }
  ziel.hp=Math.min(ziel.maxHp,ziel.hp+(arzt?60:28));ziel.dead=-1
  sound(emit,'hofHilfe87',ziel)
 }else{
  e.werkzeug88=s.t+1.3
  if(pos!==ziel)pos.hp=Math.min(pos.max,pos.hp+110)
  ziel.rest=Math.min(vorrat86(ziel),ziel.rest+(fahrer?90:55))
  if(module82[ziel.art].höhe)deckungNeu(h)
  sound(emit,'hofFeld85',ziel)
 }
 return e
}
// Je zwei Soldaten sichern die Flanken. Die mittlere Feuerlinie
// bleibt frei. An Türen nur dann eine Flanke wählen, wenn dort Platz ist.
function begleiten(s,e){
 const p=s.p,c=Math.cos(p.yaw),a=Math.sin(p.yaw)
 const i=e.reihe87>>1,seite=e.reihe87%2?1:-1
 const quer=seite*(2.25+1.43*(i%3)),hinten=1.35+Math.floor(i/3)*1.64+(i%3)*.32
 if(len(e,p)>15)return punkt(p)
 for(const f of [1,.66,.38]){
  const x=p.x+c*quer*f-a*hinten,z=p.z+a*quer*f+c*hinten,y=floorAt(x,z,p.y,s)
  if(Math.abs(x)>randX||Math.abs(z)>randZ||Math.abs(y-p.y)>.58||!stand(s,x,y,z))continue
  const q={x,y,z}
  if(clear(s,eyes(p),eyes(q),.28))return q
 }
 return len(e,p)>3?punkt(p):null
}
function marsch(s,e,dt,emit){
 const h=s.hof
 if(!(e.pruef>s.t)){
  e.pruef=s.t+.35
  funktion88(s,e,emit)
  e.hilfsziel=e.trage88||['weg','etage','rueckzug','besetzen','eskorte'].includes(e.befehl)?null:hilfe(s,e,emit)
  if(e.befehl==='folgen')e.formation=begleiten(s,e)
 }
 let q=sonderziel88(s,e,emit)||e.hilfsziel
 if(!q)switch(e.befehl){
  case 'hq':q=tor(e.id);break
  case 'folgen':
   q=e.formation
   if(q&&len(e,q)<.93){e.yaw=s.p.yaw;e.weg=[]}
   break
  case 'erobern':{
   const r=bezirke84[e.zielBezirk]
   q={...r,y:0}
   if(imBesitz(h,r)){
    if(len(e,q)<3.5){e.befehl='halten';e.basis=punkt(e);e.weg=[];delete e.zielBezirk}
    break
   }
   if(len(e,q)<3.5&&clear(s,eyes(e),r,.35)&&!s.enemies.some(b=>active(s,b)&&!b.escaped&&len(b,q)<7)){
    e.sicherung=(e.sicherung||0)+dt
    if(e.sicherung>=5){sichern87(h,r,emit);aendern(h)}
    return
   }
   e.sicherung=0
   break
  }
  case 'patrouille':
   q=e.rueck?e.basis:e.marke
   if(len(e,q)<1.5){e.rueck=!e.rueck;e.weg=[]}
   break
  default:q=e.basis
 }
 if(q&&q!==e)laufen(s,e,q,dt)
}
function feuer(s,e,emit){
 const h=s.hof,r=rollen87[e.rolle]
 if(h.phase!=='welle'||e.schuss>s.t||e.reload>s.t)return false
 if(!e.mag){
  if(h.feldmodus88&&!e.reserve88)return false
  if(h.feldmodus88)e.reserve88--
  e.mag=e.magMax;e.reload=0
 }
 let ziel,end,d=r.radius
 const start=eyes(e),luft=e.rolle==='flugabwehr',panzer=e.rolle==='panzer'||luft
 if(e.rolle==='drohne')start.y+=3.4
 function pruefe(q,p){
  const a=len(start,p)
  if(a>d||!clear(s,start,p,.22,true,q.box?q.id:null)||!smokeFree(s,start,p))return
  ziel=q;end=p;d=a
 }
 if(panzer)for(const q of h.wagen)if(q.hp>0&&q.box&&(!luft||q.front==='Luft'))pruefe(q,{x:q.x,y:q.box.y,z:q.z})
 if(!ziel)for(const q of s.enemies)if(active(s,q)&&!q.abgerechnet&&!q.escaped&&dist(e,q)<d)pruefe(q,eyes(q))
 if(!ziel){e.schuss=s.t+.21;return false}
 e.yaw=face(e,end);e.shotAt=e.raise=s.t;e.schuss=s.t+r.takt;e.state='combat'
 e.mag--
 if(!e.mag){sound(emit,h.feldmodus88&&!e.reserve88?'hofMangel88':'hofNachladen88',e);e.reload=s.t+2.65;e.schuss=Math.max(e.schuss,e.reload)}
 if(e.rolle==='drohne'){ziel.markiert87=s.t+6;ziel.markiert83=h.zeit+6}
 const leitung=h.soldaten87.some(b=>b!==e&&(b.rolle==='fuehrung'||b.dienst==='wache'&&!b.slot)&&b.hp&&dist(b,e)<(b.rolle==='fuehrung'?22:16))
 if(leitung)e.schuss=Math.max(e.reload,s.t+r.takt*.85)
 const rang=rang88(e),bonus=(ziel.markiert87>s.t?1.25:1)*(1+.06*rang)
 if(ziel.box)wagen86(e,s,ziel.id,luft?640:460,'m2',end,emit,null,false,'soldat87')
 else schaden86(e,s,ziel,Math.round(r.schaden*bonus),end,'steinwaechter',emit,{owner:'player',direct:true,hofWaffe:'soldat87',source:start})
 if(e.rolle==='grenadier'){
  for(const q of s.enemies)if(q!==ziel&&active(s,q)&&!q.escaped&&len(end,eyes(q))<4&&clear(s,end,eyes(q),.15)){
   schaden86(e,s,q,68,eyes(q),'steinwaechter',emit,{owner:'player',direct:false,hofWaffe:'soldat87',source:end})
  }
  emit({type:'impact',pos:end,mat:'concrete',force:8});sound(emit,'hofGranate',end)
 }
 if(rang88(e)>rang){e.befordert88=s.t;sound(emit,'hofRang88',e)}
 emit({type:'trace',id:panzer?'m2':'sg550',start,end,load:'tracer'})
 sound(emit,panzer?'hofZug87':e.rolle==='drohne'?'hofDrohne87':'hofTrupp87',start)
 return true
}
export function truppSchritt87(s,dt,emit){
 const h=s.hof
 if(h.eingreif87||(h.reviere84||h.besetzt86||h.soldaten87.length)&&!(h.truppPruefen87>h.zeit)){
  garnison(s,emit);h.truppPruefen87=h.zeit+1
 }
 if(!h.soldaten87.length)return
 let reihe=0
 for(const e of h.soldaten87){
  const ducken=!e.walk&&e.hp&&(e.hit>s.t-1.8&&e.hit>0||e.werkzeug88>s.t||e.reload>s.t||e.state==='combat'&&['schuetze','mg','aufklaerer'].includes(e.rolle))
  e.walk=0
  e.deckung88=Math.max(0,Math.min(1,(e.deckung88||0)+(ducken?1:-1)*dt*3.6))
  if(!e.hp){delete e.trage88;delete e.fahrzeug88;continue}
  if(e.ausstieg88){e.ausstieg88=false;e.aus88=s.t}
  if(e.lift88){
   const {ab,von,q}=e.lift88,t=Math.min(1,(s.t-ab)/q.fahrt88)
   for(const k of ['x','y','z'])e[k]=von[k]+t*(q[k]-von[k])
   if(t===1)delete e.lift88
   continue
  }
  if(e.fahrzeug88){
   sonderziel88(s,e,emit)
   if(e.fahrzeug88){Object.assign(e,punkt(ort87(e.fahrzeug88)));continue}
  }
  if(e.dead>=0)e.dead=-1
  if(e.seil88!=null&&s.t-e.seil88<1.1)continue
  if(e.befehl==='folgen')e.reihe87=reihe++
  if(e.trage88||e.befehl==='rueckzug'||!feuer(s,e,emit)&&!(s.t-e.shotAt<.17)){e.state='patrol';marsch(s,e,dt,emit)}
 }
 gangSchritt(s,dt,emit,h.soldaten87)
}
// Begrenzte Feuerwechsel lassen den eigentlichen Auftrag und die
// Wegführung bestehen. Kein Verbündeter gehört zur Gegner-Restzahl.
export function abwehrTrupp87(s,e,emit){
 const h=s.hof
 if(e.auftrag||e.kind==='melee'||e.ausweich87>s.t||e.shot>s.t||e.reload>s.t||e.visible||dist(e,s.p)<6||
   (!h.soldaten87.length&&!h.konvoi87.length)||e.truppSuche87>s.t)return false
 e.truppSuche87=s.t+.33
 let ziel,d=32
 const start=eyes(e)
 for(const gruppe of [h.soldaten87,h.konvoi87])for(const q of gruppe){
  if(!q.hp||q.seil88!=null&&s.t-q.seil88<1.1||q.fahrzeug88||q.fertig||dist(q,e)>d)continue
  const a=eyes(q),l=len(a,start)
  if(l<d&&clear(s,start,a,.22)&&smokeFree(s,start,a)){ziel=q;d=l}
 }
 if(!ziel)return false
 e.walk=0;e.yaw=face(e,ziel);e.shotAt=e.raise=s.t;e.shot=s.t+.8
 if((e.salve87=(e.salve87||0)+1)%3===0)e.ausweich87=s.t+3
 const schutz=ziel.rolle==='schwer'?.65:ziel.deckung88>.6?.72:1
 ziel.hp=Math.max(0,ziel.hp-Math.ceil((e.kind==='sniper'?48:e.kind==='boss'?60:22)*schutz))
 ziel.hit=s.t;ziel.impactYaw=face(ziel,e)
 emit({type:'trace',id:'carbine',start,end:eyes(ziel),load:'tracer'})
 sound(emit,'hofTrupp87',start)
 if(!ziel.hp){
  ziel.dead=s.t;ziel.walk=0;ziel.fallStyle='knees'
  h.meldung=ziel.lkw?bezirke84[ziel.bezirk].name+' · LKW verloren':rollen87[ziel.rolle].name+' verwundet'
  h.warnBis=h.zeit+2.8;sound(emit,ziel.lkw?'hofVerlust84':'hofVerwundet87',ziel)
 }
 return true
}

// Nur dauerhafte Truppdaten speichern. Gegner, Schussziele, Wegsuche und
// Renderobjekte werden weder serialisiert noch aus dem Spielstand übernommen.
export function truppStand87(h){
 return h.soldaten87.filter(b=>b.dienst==='stamm'||b.dienst==='wache'||b.dienst==='luft').map(e=>({
  gruppe88:e.gruppe88,reserve88:e.reserve88,route88:e.route88,stock88:e.stock88,lkw88:e.lkw88,
  sitz88:e.befehl==='besetzen'?(h.versorgung.bauten||[]).indexOf(e.sitz88):undefined,
  ...punkt(e.lift88?.von||e),rolle:e.rolle,dienst:e.dienst,slot:e.slot,bezirk:e.bezirk,hp:e.hp,mag:e.mag,yaw:e.yaw,
  basis:e.basis,befehl:e.befehl,marke:e.marke,zielBezirk:e.zielBezirk,rueck:!!e.rueck,
  treffer86:e.treffer86||0,abschuss86:e.abschuss86||0
 }))
}
const ort=q=>q&&Number.isFinite(q.x)&&Number.isFinite(q.z)&&Number.isFinite(q.y)&&
 Math.abs(q.x)<=randX&&Math.abs(q.z)<=randZ&&q.y>=-8&&q.y<=48
const ganz=(n,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0&&n<=max
export const name87=v=>typeof v==='string'&&v.trim()===v&&v.length<=24&&!/[<>\u0000-\u001f]/.test(v)
export function ladeTrupp87(s,liste=[]){
 const h=s.hof
 if(!Array.isArray(liste)||liste.length>54)return false
 for(const b of h.versorgung.bauten||[])if(b.name87!==undefined&&!name87(b.name87)||b.gruppe88!==undefined&&!ganz(b.gruppe88,3))return false
 const k=h.bilanz87
 if(k!==undefined&&(!Array.isArray(k)||k.length!==5||k.some(q=>!ganz(q?.ein)||!ganz(q.aus))||
    k.reduce((a,b)=>a+b.ein,0)>h.verdient||k.reduce((a,b)=>a+b.aus,0)>h.konto.ausgaben))return false
 for(const q of liste){
  if(!ort(q)||!ort(q.basis)||!Object.hasOwn(rollen87,q.rolle)||!Object.hasOwn(befehle87,q.befehl)||
     !['stamm','wache','luft'].includes(q.dienst)||!ganz(q.slot,5)||!ganz(q.bezirk,4)||!Number.isFinite(q.yaw)||
     !ganz(q.mag,rollen87[q.rolle].mag)||!ganz(q.hp,rollen87[q.rolle].hp)||typeof q.rueck!=='boolean'||
     !ganz(q.treffer86)||!ganz(q.abschuss86,q.treffer86))return false
  if(!ganz(q.gruppe88??0,3)||!ganz(q.reserve88??4,4))return false
  if(q.befehl==='weg'&&(!Array.isArray(q.route88)||!q.route88.length||q.route88.length>8||!q.route88.every(ort)))return false
  if(q.befehl==='etage'&&!ganz(q.stock88,11)||q.befehl==='eskorte'&&!ganz(q.lkw88,3))return false
  if(q.befehl==='besetzen'&&!Number.isInteger(q.sitz88))return false
  if(q.dienst==='luft'&&(q.slot||q.bezirk!==4||!['infanterie','mg','sanitaet'].includes(q.rolle)||
    h.soldaten87.filter(e=>e.dienst==='luft').length>=6))return false
  if(q.befehl==='patrouille'?!ort(q.marke)||q.marke.y!==0:q.marke!==undefined)return false
  if(q.befehl==='erobern'?!ganz(q.zielBezirk,3):q.zielBezirk!==undefined)return false
  if(q.dienst==='wache'&&(q.bezirk===4||q.slot>=ausbau86(h.versorgung,q.bezirk)-4||
    h.soldaten87.some(e=>e.dienst==='wache'&&e.slot===q.slot&&e.bezirk===q.bezirk)||
    q.rolle!==garnison88[q.slot]))return false
  if(q.dienst==='stamm'&&(q.slot!==0||bezahlt87(h)>=Math.min(hqStufe(h)>=16?24:16,8+Math.max(0,hqStufe(h)-11)*2+Math.max(0,hqStufe(h)-15)*2)))return false
  if(q.dienst==='wache'&&!imBesitz(h,bezirke84[q.bezirk]))continue
  const p=stand(s,q.x,q.y,q.z)&&Math.abs(floorAt(q.x,q.z,q.y,s)-q.y)<.65?punkt(q):frei(s,q)||frei(s,tor(h.soldaten87.length))
  if(!p)return false
  const e=soldat(h,q.rolle,p,q.dienst,q.bezirk,q.slot)
  for(const k of ['mag','hp','yaw','befehl','rueck','zielBezirk','treffer86','abschuss86'])e[k]=q[k]
  if(!e.hp){e.dead=Math.max(0,s.t-1);e.fallStyle='knees'}
  e.gruppe88=q.gruppe88??e.gruppe88;e.reserve88=q.reserve88??4
  if(q.befehl==='weg')e.route88=q.route88.map(punkt)
  if(q.befehl==='etage')e.stock88=q.stock88
  if(q.befehl==='eskorte')e.lkw88=q.lkw88
  if(q.befehl==='besetzen'){
   const b=h.versorgung.bauten?.[q.sitz88]
   if(q.sitz88===-1)e.befehl='halten'
   else if(!b||!module82[b.art].mobil||h.soldaten87.some(a=>a.sitz88===b))return false
   else e.sitz88=b
  }
  e.basis=punkt(q.basis)
  if(q.marke)e.marke=punkt(q.marke)
 }
 return true
}

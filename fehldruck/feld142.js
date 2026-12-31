import {zoomFunk,optik,feuerlinie,schusswaerme} from './fernoptik.js'
import {waschen53} from './spritzer52.js'
// Bewaffnete Geräte verbleiben in Weltkoordinaten. Es gibt genau einen
// Gurt, denselben für die Schulter, die Automatik und die Funksteuerung.
import {add,angle,clamp,clear,dist,eyes,face,len,move,smokeFree,sound,stand,vec,wall} from './space.js'
import {feldmarken53,sektor53,rang53} from './funk53.js'
import {wahl53,sperre53,abwurf53,anmelden53,flug53,nachschub53,steuern53,sensor53} from './flug53.js'
import {frei142} from './drohnendienst142.js'
import {abloeschen} from './wirkung.js'
import {bodenImGebiet,floorAt} from './layout.js'
import {roundsOf,setRounds} from './munition.js'
import {aktiv} from './schwer.js'
import {focusTick} from './fokus.js'
import {weite50,breite50} from './teile50.js'

export const ort=({x,y,z})=>({x,y,z})
export const hoch=(p,d)=>({x:p.x,y:p.y+d,z:p.z})
const hand=s=>s.w.slots[s.w.slot]
const einheit=(p,a)=>{const d=len(a,p)||1;return {x:(a.x-p.x)/d,y:(a.y-p.y)/d,z:(a.z-p.z)/d}}
const blick=(p,a)=>({...ort(p),yaw:face(p,a),pitch:Math.asin(clamp((a.y-p.y)/(len(a,p)||1),-1,1))})
const info=(emit,text)=>emit({type:'hint',text,duration:1.4})
const griff=(s,emit,action='lock')=>emit({type:'mechanic',time:s.t,action,id:hand(s).id,hand:'R'})
const nah=(a,b,r=2.1)=>len(a,b)<r
const sichtbar=(s,a,b)=>clear(s,a,b,.09)&&smokeFree(s,a,b)
const gegner=(s,e)=>e&&aktiv(s,e)&&!e.resigned&&!e.ko&&!e.board&&!e.escaped&&!e.verschüttet
const fahrzeuge=s=>s.schwer142?.wagen||s.sw?.konvoi||s.hof?.wagen||[]
const aktiv142=(s,g)=>s.p.hp&&!s.transit&&!s.sw?.seat&&!s.w.outgoing&&!s.pose&&hand(s)===g
export function aufbauen142(s,g,emit){
 const {p,t,w}=s
 if(g.stand142){
  if(s.turm142&&!nah(p,s.turm142)){info(emit,'Zum Stativ gehen');return}
  delete s.turm142;delete g.stand142
 }else{
  if(s.turm142||!g.mag){info(emit,s.turm142?'Geschütz bereits im Einsatz':'Zuerst Gurt einsetzen');return}
  const a=add(p,vec(p.yaw),1.38)
  a.y=floorAt(a.x,a.z,p.y,s)
  if(!p.ground||p.motion||Math.abs(a.y-p.y)>.28||!stand(s,a.x,a.y,a.z,.58,1.35)||
   !clear(s,eyes(p),hoch(a,.85))||s.enemies.some(e=>gegner(s,e)&&dist(a,e)<.95)){
   info(emit,'Freien, ebenen Standplatz wählen');return
  }
  g.stand142=true
  s.turm142={...a,yaw:p.yaw,pitch:0,hp:g.beschlag==='stand'?145:95,ab:t+.75,schuss:-1,fern:false}
 }
 w.aufbau142={start:t,weg:!g.stand142};w.ready=t+.75
 griff(s,emit,g.stand142?'lock':'unlatch')
 info(emit,g.stand142?'Wache aktiv · B zur Turmkamera':'Geschütz aufgenommen')
}
export function aktion142(s,g,i,emit){
 const {w,t}=s
 if(w.aufbau142&&t>=w.aufbau142.start+.75)delete w.aufbau142
 if(g.stand142&&!s.turm142)delete g.stand142
 if(!s.flags||s.papier||w.outgoing||w.install||w.inspect||i.inputLocked||i.cancel||s.sw?.seat||s.transit)return false
 if(g.id==='steinwaechter'){
  if(i.under&&t>=w.ready&&!w.reload){aufbauen142(s,g,emit);return true}
  if(g.stand142){
   if(i.alt&&s.turm142.abwehr53)info(emit,'Abfangmodul aktiv · im Einsatzmenü MG wählen')
   else if(i.alt&&t>=w.ready&&s.turm142.hp>0)s.turm142.fern=true
   else if(i.reload)info(emit,'Zum Nachladen Geschütz einpacken')
   w.buffer=-1;return true
  }
 }
 if(g.id==='metalstorm'&&i.alt&&!w.reload&&!w.burst){
  g.salven142=({1:3,3:6,6:1})[g.salven142||3];griff(s,emit)
  info(emit,'Metal Storm · '+g.salven142+' Schuss');return true
 }
 return false
}
export const dauer142=g=>g.zubehoer==='ziel'?.65:1
function lichtziel(s,g){
 if(s.schaufenster142===true)return {...add(eyes(s.p),vec(s.p.yaw,s.p.pitch),55),wagen:null}
 const von=eyes(s.p),r=wall(s,von,vec(s.p.yaw,s.p.pitch),weite50(g))
 if(!r.body||r.d<7||r.body.gate||r.body.kind==='deckschirm')return null
 const p=ort(r.side??r.at)
 if(wall(s,hoch(p,.15),{x:0,y:1,z:0},33,undefined,false,null,null,r.body.fahrzeug).body&& !r.body.bahn142)return null
 return {...p,wagen:r.body.fahrzeug??null}
}
// Die Markierung muss ohne Unterbruch auf derselben Stelle bleiben.
// Ein Fahrzeug darf in der Zeit zwischen Freigabe und Einschlag ausweichen.
export function erfassen142(s,g,i,run,emit){
 const {w,t}=s
 const abbrechen=()=>{delete w.laser142;delete w.punkt142}
 if(!g.mag||!s.flags||s.papier||s.anflug142||run||i.reload||i.cancel||i.inputLocked||w.inspect||w.triggerLock||w.reload||t<Math.max(g.fireAt,w.ready)){
  abbrechen();return s.anflug142?null:i
 }
 if(i.fire||i.pressed){
  const p=lichtziel(s,g)
  w.buffer=-1;w.held=false
  const sperre=sperre53(s,wahl53(s))
  if(!p||sperre||s.luftwahl53==='kiste'&&!abwurf53(s,p)){
   if(i.pressed||w.laser142!=null)info(emit,sperre||(s.luftwahl53==='kiste'?'Freie Landefläche ab 7 m':'Freies Ziel unter offenem Himmel · ab 7 m'))
   abbrechen();return null
  }
  if(!w.punkt142||w.punkt142.wagen!==p.wagen||!p.wagen&&len(p,w.punkt142)>1.8){
   w.laser142=t;w.punkt142=p;griff(s,emit,'string')
  }
  if(p.wagen)w.punkt142={...p,fest:!!w.punkt142.fest}
  if(t-w.laser142>=dauer142(g)&&!w.punkt142.fest){
   w.punkt142.fest=true;griff(s,emit,'lock');info(emit,'Ziel bestätigt · Feuer loslassen')
  }
  return null
 }
 if(w.laser142!=null){
  const p=lichtziel(s,g),fest=w.punkt142?.fest&&p&&len(w.punkt142,p)<2
  abbrechen()
  if(!fest){info(emit,'Markierung aufgehoben');return null}
  w.freigabe142=p
  return {...i,pressed:true}
 }
 return i
}
export function start142(s,a,emit){
 const {w,t}=s,p=w.freigabe142
 delete w.freigabe142
 if(!p||s.anflug142)return
 const v=fahrzeuge(s).find(v=>v.id===p.wagen)
 const von=hoch(p,32)
 s.anflug142={...von,von,ziel:ort(p),start:t,dauer:2.15,serial:a.serial,
  wagen:p.wagen,versatz:v?add(p,v,-1):null,live:true,filter:hand(s).beschlag==='filter'}
 anmelden53(s,s.anflug142,emit)
}
export function kamera142(s){
 if(!s.p?.hp||s.sw?.seat||s.pose||s.w?.outgoing)return
 const q=s.anflug142,d=s.turm142,r=s.durchblick142
 if(q?.live&&hand(s).id==='alpenblick')return sensor53(q)??{...blick(q,q.ziel),pitch:-1.569,fov:58,art:'anflug'}
 if(d?.fern&&hand(s).id==='steinwaechter'&&d.hp>0)return optik(d,hand(s),s.t)
 if(r?.bis>s.t&&hand(s).id==='gotthard'&&focusTick(s)){
  const p=add(r.start,r.v,Math.min(r.weg,Math.max(0,s.t-r.ab)*r.weg/.22))
  return {...blick(p,add(p,r.v)),art:'durchblick',fov:81}
 }
}
export function lenken142(s,i){
 const d=s.turm142,q=s.anflug142,r=s.durchblick142
 if(!d?.fern&&!q?.live&&!r)return i
 const k=kamera142(s)
 if(k&&i.inputLocked&&!i.cancel&&!i.wheel&&i.slot==null){
  if(d)d.feuer=false
  if(q)q.feuer53=false
  return i
 }
 if(!k||i.alt||i.slot!=null||i.wheel||i.cancel||i.reload||i.inputLocked||r&&(i.fire||i.under||i.dx||i.dy)){
  if(d?.fern)d.fern=false
  if(q){q.live=false;q.feuer53=false}
  delete s.durchblick142
  return k?{...i,alt:false,pressed:false,fire:false}:i
 }
 if(k.art==='anflug')steuern53(q,i)
 if(k.art==='turm'){
  d.yaw=angle(d.yaw+(i.dx||0)*(d.zoom?.5:1))
  d.pitch=clamp(d.pitch+(i.dy||0)*(d.zoom?.5:1),-.7,.94)
  d.feuer=!!(i.pressed||i.fire);zoomFunk(d,i)
 }
 return {inputLocked:true}
}
export function durchblick142(s,q,r,v,blatt){
 if(q.item!=='gotthard'||!focusTick(s)||q.energie138<.42||hand(s)?.id!=='gotthard'||s.durchblick142)return
 const anfang=add(r,v,-.26)
 s.durchblick142={start:anfang,ab:s.t,bis:s.t+.26,weg:Math.min(2.4,(blatt.left||.35)+1.4),v:ort(v)}
}
function anflug(s,q,dt,emit,api){
 const fahr=fahrzeuge(s).find(v=>v.id===q.wagen&&v.hp>0)
 if(!['predator','kiste'].includes(q.art53)&&fahr&&q.versatz&&(!q.basis53||dist(q.basis53,fahr)<54)&&s.t-q.start<q.dauer-.36)q.ziel=add(fahr,q.versatz)
 if(!aktiv142(s,hand(s))||hand(s).id!=='alpenblick')q.live=false
 if(flug53(s,q,dt,emit,api))return
 const u=clamp((s.t-q.start)/q.dauer),v=einheit(q,q.ziel)
 const weg=len(q,q.ziel)
 const hit=api.aimHit(s,q,v,Math.min(weg+.17,weg*dt/Math.max(dt,q.dauer-s.t+q.start)+.07))
 if(hit.body||hit.victim||u>=1||weg<.25){
  const at=hit.body||hit.victim?hit.at:q.ziel
  if(hit.victim||hit.body?.fahrzeug||q.wagen!=null||s.enemies.some(e=>gegner(s,e)&&len(e,at)<4&&clear(s,hoch(at,.13),hoch(e,.8),.12)))
   emit({type:'signalHit',id:'alpenblick'})
  const a={id:'rocket',damage:320,serial:q.serial,origin:q.von,load:'normal',hand:'R'}
  delete s.anflug142
  api.contactHit(s,hit.body||hit.victim?hit:{at,side:hoch(at,.12)},a,emit,true,v)
  return
 }
 Object.assign(q,add(q.von,add(q.ziel,q.von,-1),u))
}
function geschuetz(s,d,dt,emit,api){
 const g=s.w.slots.find(g=>g?.id==='steinwaechter'&&g.stand142)
 if(!g){delete s.turm142;return}
 if(!aktiv142(s,g))d.fern=false
 if(!d.hp||s.t<d.ab||!g.mag){if(!d.hp)d.fern=false;return}
 const von=hoch(d,.91),radius=g.zubehoer==='sensor'?45:30
 if(d.abwehr53){
  // Ausschliesslich feindliche, noch fliegende Granaten. Eigene Würfe
  // und Geschosse hinter Hindernissen können nicht abgefangen werden.
  const i=s.projectiles.findIndex(q=>q.owner==='guard'&&q.item==='guardGrenade'&&
   len(q,von)<12&&s.t-q.born>.12&&sektor53(d,q)&&sichtbar(s,von,q))
  if(i<0||g.mag<3)return
  const q=s.projectiles[i]
  const delta=angle(face(von,q)-d.yaw)
  d.yaw=angle(d.yaw+clamp(delta,-dt*9,dt*9))
  d.pitch=clamp(Math.atan2(q.y-von.y,dist(von,q)),-.7,.94)
  if(Math.abs(delta)>.13||!frei142(s,von,einheit(von,q),{d:len(von,q)}))return
  s.projectiles.splice(i,1)
  setRounds(g,roundsOf(g).slice(3));d.ab=s.t+.58;d.schuss=s.t;s.stats.shots+=3
  emit({type:'trace',start:von,end:ort(q),id:g.id,load:'tracer',hand:'R'})
  emit({type:'raupenschuss',id:g.id,pos:von})
  emit({type:'impact',mat:'metal',pos:ort(q),force:9})
  sound(emit,'metal',ort(q));api.notice(s,von,29)
  info(emit,'Steinwächter · Granate abgefangen');return
 }
 if(!d.fern){
  if(d.alarm53&&!s.enemies.some(e=>gegner(s,e)&&e.state==='combat'))return
  let ziel,naechstes=radius,prioritaet=Infinity
  for(const e of s.enemies)if(gegner(s,e)){
   const a=hoch(e,e.impact?.posture==='down'?.32:1.02),weg=len(von,a)
   if(weg>=radius||!sektor53(d,a))continue
   const rang=rang53(s,d,e)
   if(!Number.isFinite(rang)||rang>prioritaet||rang===prioritaet&&weg>=naechstes||!sichtbar(s,von,a))continue
   ziel=a;naechstes=weg;prioritaet=rang
  }
  if(!ziel){
   const zielwinkel=d.bogen53?angle(d.mitte53+Math.sin(s.t*.78)*d.bogen53*Math.PI/360):angle(d.yaw+.36*dt)
   d.yaw=angle(d.yaw+clamp(angle(zielwinkel-d.yaw),-dt*1.8,dt*1.8));return
  }
  const k=dt*3.7,delta=angle(face(von,ziel)-d.yaw)
  d.yaw=angle(d.yaw+clamp(delta,-k,k))
  d.pitch=clamp(Math.asin(clamp((ziel.y-von.y)/naechstes,-1,1)),-.7,.94)
  if(Math.abs(delta)>.045)return
 }else if(!d.feuer)return
 const {v,hit,von:mund,zu}=feuerlinie(s,d,g,api.aimHit)
 if(zu||!d.fern&&hit.d>radius)return
 if(!d.fern&&(!gegner(s,hit.victim)||!Number.isFinite(rang53(s,d,hit.victim))||!frei142(s,mund,v,hit)))return
 const liste=roundsOf(g),load=liste.shift()
 schusswaerme(d,s.t);setRounds(g,liste);d.ab=s.t+(d.spar53&&!d.fern?.38:.097);d.schuss=s.t;d.feuer=false
 s.stats.shots++
 const a={id:g.id,damage:42,serial:++s.w.serial,origin:mund,load,hand:'R'}
 emit({type:'trace',start:mund,end:hit.at,id:g.id,load:'tracer',stand142:true})
 emit({type:'raupenschuss',id:g.id,pos:mund})
 api.notice(s,mund,29)
 if(hit.body||hit.victim)api.contactHit(s,hit,a,emit,true,v)
 if(!g.mag)info(emit,'Steinwächter · Gurt leer')
}
export function feldschritt142(s,dt,emit,api){
 if(s.lichtbogen142?.bis<=s.t)delete s.lichtbogen142
 if(s.spaene142?.length&&s.t-s.spaene142[0].start>4)s.spaene142=s.spaene142.filter(k=>s.t-k.start<=4)
 if(!s.haft120?.length)delete s.laserpaar142
 if(s.schaum142?.length&&s.schaum142.some(b=>b.bis<=s.t))s.schaum142=s.schaum142.filter(b=>b.bis>s.t)
 if(s.strahl142?.bis<=s.t)delete s.strahl142
 feldmarken53(s);nachschub53(s,emit)
 if(s.anflug142)anflug(s,s.anflug142,dt,emit,api)
 if(s.turm142)geschuetz(s,s.turm142,dt,emit,api)
 if(s.durchblick142?.bis<=s.t)delete s.durchblick142
}


// Schaum schichtet sich nur auf einem Boden oder an einer bestehenden
// Schicht auf. Keine feste Barriere darf eine Figur einschliessen.
export function loeschen142(s,p,r,emit){
 if(s.film53?.length)s.film53=s.film53.filter(q=>len(q,p)>r||!clear(s,hoch(p,.04),hoch(q,.04),.08))
 waschen53(s,p,r,.68)
 if(s.fireZones?.length)s.fireZones=s.fireZones.filter(z=>z.kind!=='fire'||len(z,p)>r||!clear(s,hoch(p,.04),hoch(z,.04),.14))
 // Jeder noch glühende Gegenstand hat eine eigene Position. Die
 // Löschwolke kann den Besitzer oder nur die abgeworfene Tasche treffen.
 for(const e of s.enemies){
  let nass=false
  if((e.burn||e.glow?.bisFlamme>s.t)&&len(e,p)<r&&clear(s,p,hoch(e,.52),.1)){
   if(e.burn)nass=abloeschen(s,e)
   else{e.glow={anchor:e.glow.anchor,until:s.t+.39};nass=true}
  }
  if(e.zeug51)for(const q of e.zeug51){
   if(q.glutBis52>s.t&&len(q,p)<r&&clear(s,p,hoch(q,.04),.08)){
    q.rauchBis53=s.t+.53;delete q.glutBis52
    if(emit&&!nass)sound(emit,'hilfe51',ort(q),{action:'doused',target:e.id})
   }
  }
  if(emit&&nass)sound(emit,'hilfe51',ort(e),{action:'doused',target:e.id})
 }
}
import {bauen53} from './steg53.js'
export function schaum142(s,a,emit,aimHit){
 const g=hand(s),v=vec(a.yaw,a.pitch),start=eyes(s.p),hit=aimHit(s,start,v,weite50(g))
 const p=hit.side||hit.at
 s.strahl142={von:ort(a.origin),nach:ort(p),bis:s.t+.116}
 loeschen142(s,p,2.6,emit)
 if(bauen53(s,a,hit,emit))return
 if(hit.victim){
  const e=hit.victim
  if(!gegner(s,e))return
  emit({type:'signalHit',id:'gletscher',target:e.id})
  e.schaumBis142=s.t+(e.kind==='boss'?.55:2.8)
  e.stun=Math.max(e.stun||0,e.schaumBis142)
  e.burstLeft=e.wind=0;e.aim=null;s.hit=s.t
  return
 }
 const b=hit.body
 if(!b||b.fahrzeug||b.gate||b.requires||b.bahn142)return
 const liste=s.schaum142??=[]
 let k=b.kind==='schaum142'&&b
 if(!k){
  const boden=floorAt(p.x,p.z,p.y+.12,s)
  if(!bodenImGebiet(s,p.x,p.z,boden)||p.y-boden>1.86)return
  const mitte={x:p.x,y:boden,z:p.z}
  if(!b.floor&&p.y-boden>.2){mitte.x-=v.x*.38;mitte.z-=v.z*.38}
  const quer=Math.abs(v.z)>Math.abs(v.x),breite=breite50(g)
  const w=quer?breite:.58,d=quer?.58:breite
  k=liste.find(q=>dist(q,mitte)<.65&&Math.abs(q.low-boden)<.3)
  if(!k){
   if(!stand(s,mitte.x,boden,mitte.z,.21,.4)||!clear(s,start,hoch(mitte,.19),.08))return
   k={kind:'schaum142',dynamic:true,mat:'paper',...mitte,w,d,left:mitte.x-w/2,right:mitte.x+w/2,
    back:mitte.z-d/2,front:mitte.z+d/2,low:boden,h:0,hp:0}
  }
 }
 if([s.p,...s.enemies].some(e=>e.hp>0&&e.x>k.left-.35&&e.x<k.right+.35&&e.z>k.back-.35&&e.z<k.front+.35&&Math.abs(e.y-k.low)<1.85))return
 const h=Math.min(1.96,k.h+.32)
 if(!clear(s,{x:k.x,y:k.low+.05,z:k.z},{x:k.x,y:k.low+h,z:k.z},.05)&&!k.h)return
 if(!k.h){if(liste.length>=16)liste.shift();liste.push(k)}
 k.h=h;k.high=k.low+h;k.y=k.low+h*.5;k.hp=Math.min(150,k.hp+26);k.bis=s.t+22
}
export function schaden142(s,hit,a,emit){
 const b=hit.body
 if(b?.kind==='schaum142'){
  b.hp-=a.load==='fire'||a.load==='explosive'||a.id==='saw'?165:Math.max(6,a.damage||18)
  if(b.hp<=0)s.schaum142=s.schaum142.filter(k=>k!==b)
  emit({type:'impact',pos:hit.at,mat:'paper',force:3})
 }
 if(b?.kind==='deckschirm'&&s.schild138&&Math.abs(hit.at.y-b.y-1.07)<.105&&dist(hit.at,b)<.42){
  const g=s.w.slots.find(g=>g?.abgestellt138)
  if(g){g.glas142=Math.min(3,(g.glas142||0)+1);s.schild138.glas142=g.glas142}
 }
}
function mittig(p,a,b){
 const v=add(b,a,-1),n=v.x*v.x+v.y*v.y+v.z*v.z
 const u=clamp(((p.x-a.x)*v.x+(p.y-a.y)*v.y+(p.z-a.z)*v.z)/(n||1))
 return add(a,v,u)
}
export function strahlpaar142(s,aufraeumen=false){
 const p=s.laserpaar142,f=s.haft120
 if(!p||!f)return
 const a=f.find(q=>q.serial===p.a),b=f.find(q=>q.serial===p.b)
 if(!a||!b||len(a,b)>24){if(aufraeumen)delete s.laserpaar142;return}
 if(clear(s,a,b,.09))return [a,b]
}
export function ausloeser142(s){
 const paar=strahlpaar142(s,true)
 if(!paar||s.t<s.laserpaar142.ab)return
 const [a,b]=paar
 if(s.enemies.some(e=>{
  if(!gegner(s,e))return false
  const q=mittig(hoch(e,.82),a,b)
  return dist(e,q)<.42&&q.y>e.y-.07&&q.y<e.y+1.84&&clear(s,q,hoch(e,.8),.1)
 }))return s.laserpaar142
}
// Soldaten benötigen eine Sichtlinie und Zeit zur Reaktion. Jede Wache
// merkt sich ihr Ziel nur bis zur nächsten Prüfung, nie über die Wand.
export function reagiere142(s,e,dt,emit){
 const d=s.turm142
 if(e.schaumBis142>s.t){e.walk=0;return true}
 if(e.schaumBis142)delete e.schaumBis142
 // Die eigene Brandflucht kennt die Strahlrichtung und die erreichbare
 // Löschstelle. Einer einzelnen Feuerzone auszuweichen kann zurück in
 // den Strahl führen und die Löschhilfe dauerhaft unterbrechen.
 if(e.burn||e.hilftBrand!=null)return false
 if(!d?.hp&&!s.haft120?.length&&!s.fireZones?.length)return false
 if(!gegner(s,e)||e.stun>s.t||e.schlaf||e.assisting!=null||e.impact&&e.impact.posture!=='stand'||e.wind||e.burstLeft)return false
 const von=eyes(e),k=s.t
 if(s.haft120?.length||s.fireZones?.length){
  const hazard=q=>Math.abs(q.y-e.y)<1.84&&dist(e,q)<3.55&&
   (q.kind==='fire'||Math.abs(angle(face(e,q)-e.yaw))<1.16)&&sichtbar(s,von,hoch(q,.055))
  const q=s.haft120?.find(hazard)||s.fireZones?.find(q=>q.kind==='fire'&&hazard(q))
  if(q&&e.kind!=='boss'&&e.state!=='report'){
   const r=vec(face(q,e)+.42*Math.sin(e.id*5))
   move(s,e,r.x*dt*2.8,r.z*dt*2.8,.33);e.walk=1;e.route=[]
   if(!q.kind&&!(q.entdeckt142>k)){q.entdeckt142=k+4;emit({type:'hint',text:'Wache weicht der Haftladung aus',duration:1})}
   return true
  }
 }
 if(!d?.hp||e.kind==='boss'||e.disarmed||e.reload>k||dist(e,d)>27||dist(e,s.p)<3)return false
 const ziel=hoch(d,.87)
 if(!(d.schuss>0&&k-d.schuss<3)&&Math.abs(angle(face(e,ziel)-e.yaw))>1)return false
 if(!sichtbar(s,von,ziel))return false
 e.yaw=face(e,d);e.walk=0
 if(!e.wache142||k-e.wache142.pruefung>.12)e.wache142={ab:k+.62+(e.id%5)*.092,pruefung:k}
 const a=e.wache142
 a.pruefung=k
 if(k>=a.ab){
  a.ab=k+1.32;d.hp=Math.max(0,d.hp-12)
  emit({type:'trace',start:von,end:ziel,id:'carbine',hand:'R',load:'tracer'})
  sound(emit,'metal',ziel);emit({type:'impact',mat:'metal',force:4,pos:ziel})
  if(!d.hp)info(emit,'Steinwächter ausgefallen · am Stativ bergen')
 }
 return true
}

// Kontrollpunkte prüfen die Energie des Geschützes und die realen
// Abmessungen des Schaums. Anzeigezustände enthalten keine Spiellogik.
export function bestand142(s,xyz){
 const {t,w}=s,g=hand(s)
 const wert=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b
 const punkt=q=>q&&[q.x,q.y,q.z].every(x=>wert(x,-9000,9000))
 const zeit=x=>wert(x,0,t+.01)
 const bool=x=>typeof x==='boolean'
 const d=s.turm142,r=s.anflug142,p=s.laserpaar142
 if(d!==undefined){
  const turm=w.slots.find(a=>a?.id==='steinwaechter'&&a.stand142)
  if(!d||!turm||!xyz(d)||!Number.isFinite(d.yaw)||!wert(d.pitch,-.71,.95)||
    !wert(d.hp,0,145)||!Number.isInteger(d.hp)||!wert(d.ab,0,t+.76)||!wert(d.schuss,-1,t+.01)||!bool(d.fern))return false
 }
 if(w.aufbau142!==undefined&&(!zeit(w.aufbau142?.start)||!bool(w.aufbau142.weg)))return false
 if(w.laser142!==undefined&&(!zeit(w.laser142)||g.id!=='alpenblick'||!punkt(w.punkt142)))return false
 if(r!==undefined&&(!punkt(r)||!punkt(r.von)||!punkt(r.ziel)||!zeit(r.start)||(r.art53===undefined&&r.dauer!==2.15)||!bool(r.live)||
  !bool(r.filter)||!Number.isInteger(r.serial)||!wert(r.serial,0,w.serial)||r.versatz&&!punkt(r.versatz)||len(r,r.ziel)>(r.art53?210:60)))return false
 if(s.schaum142!==undefined&&(!Array.isArray(s.schaum142)||s.schaum142.length>16||s.schaum142.some(b=>
  !b||!xyz(b)||![b.left,b.right,b.back,b.front,b.low,b.high].every(Number.isFinite)||
  b.kind!=='schaum142'||b.mat!=='paper'||b.dynamic!==true||!wert(b.bis,0,t+22.01)||!wert(b.hp,1,150)||!wert(b.h,.3,1.96)||
  !(b.w===.58&&[.85,1.2,1.6,1.95].includes(b.d)||b.d===.58&&[.85,1.2,1.6,1.95].includes(b.w))||
  b.x-b.w/2!==b.left||b.x+b.w/2!==b.right||b.z-b.d/2!==b.back||b.z+b.d/2!==b.front||
  b.y!==b.low+b.h/2||b.high!==b.low+b.h)))return false
 if(p!==undefined&&(!p||p.a===p.b||!wert(p.ab,0,t+.81)||
   ![p.a,p.b].every(id=>Number.isInteger(id)&&s.haft120?.some(q=>q.serial===id))))return false
 if(s.spaene142!==undefined&&(!Array.isArray(s.spaene142)||s.spaene142.length>4||
    s.spaene142.some(k=>!punkt(k)||!zeit(k.start)||!Number.isFinite(k.boden))))return false
 if(s.holz142!==undefined&&(!s.sw||!s.holz142||Object.entries(s.holz142).some(([i,n])=>
   !/^[0-9]$/.test(i)||!wert(n,0,120))))return false
 for(const a of [s.strahl142,s.lichtbogen142])if(a!==undefined&&(!punkt(a?.von)||!punkt(a?.nach)||!wert(a.bis,0,t+.27)))return false
 const k=s.durchblick142
 if(k!==undefined&&(!punkt(k?.start)||!punkt(k.v)||!zeit(k.ab)||!wert(k.bis,0,t+.27)||!wert(k.weg,0,2.5)))return false
 if(s.schild138?.glas142!==undefined&&!wert(s.schild138.glas142,0,3))return false
 if(s.schild138?.breit142!==undefined&&!bool(s.schild138.breit142))return false
 return true
}

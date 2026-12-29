// Die besetzten Wagen der Mittelland-Etappe fahren auf dem echten Strassennetz.
import {angle,clamp,clear,dist,face,len} from './space.js'
import {achse,lokal,eigeneFahrt,vorOrt} from './swiss-fuhrpark.js'
import {floorAt} from './layout.js'
import {karte} from './swiss-karte.js'
import {geleitWaffe} from './swiss-dachstation.js'

const kennung={
 'swiss03/verfolger':'verfolger','swiss03/kolonne':'kolonne',
 'swiss03/R1':'R1','swiss03/vorhut':'vorhut','swiss03/dorf':'dorf','swiss03/hof':'hof'
}
export const bewaffnet=v=>!!v.geleit&&geleitWaffe(v)
const punkt=({x,y,z})=>({x,y,z})

// Die gleiche Bogenlänge steuert die seitliche Spur, den Bremsweg und die
// Position nach dem Laden. Eine neue Messung ändert nie den Fahrfortschritt.
const cache=new WeakMap()
function bahn(kurs){
 if(cache.has(kurs))return cache.get(kurs)
 let sum=0
 const werte=kurs.map((p,i)=>{
  if(i)sum+=len(kurs[i-1],p)
  return {...p,bei:sum}
 })
 const linie={werte,sum}
 cache.set(kurs,linie)
 return linie
}
function auf(linie,weg,seite=0){
 const a=linie.werte
 let l=0,r=a.length-1
 while(r-l>1){const m=(l+r)>>1;if(a[m].bei<=weg)l=m;else r=m}
 const p=a[l],q=a[r],f=clamp((weg-p.bei)/Math.max(.0001,q.bei-p.bei))
 const yaw=face(p,q),ort={x:p.x+f*(q.x-p.x),y:p.y+f*(q.y-p.y),z:p.z+f*(q.z-p.z),yaw}
 // Beim Spurwechsel die Normale an der Naht beider Kurvenstücke
 // interpolieren. Sonst könnte ein Versatz an einer Ecke springen.
 if(seite){
  const vor=l?face(a[l-1],p):yaw,nach=r+1<a.length?face(q,a[r+1]):yaw
  // Am Abzweig gehört die Normale noch zur gemeinsamen Zufahrt. Dadurch
  // bleibt die seitliche Position beim einmaligen Kursentscheid stetig.
  const inKurve=p.name==='Ausfahrt Süd'?1:.5,ausKurve=q.name==='Ausfahrt Süd'?0:.5
  ort.yaw+=(1-f)*inKurve*angle(vor-yaw)+f*ausKurve*angle(nach-yaw)
 }
 return {...(seite?achse(ort,seite,0):ort),index:weg>=linie.sum?a.length-1:l}
}
export function geleitStart(v,map,alt=false){
 const rolle=kennung[v.id]
 if(!rolle)return
 const kurs=map.konvoi[rolle],linie=bahn(kurs)
 let weg=0
 if(alt&&v.strecke){
  const frueher=bahn([v.ursprung,...v.kurs])
  weg=linie.sum*clamp(v.strecke/Math.max(.1,frueher.sum))
 }
 v.geleit={weg,spur:0,quer:0,ausweichen:0,absicht:rolle==='verfolger'||rolle==='R1'?'aufholen':'voraus',ast:rolle}
 v.ursprung=punkt(kurs[0]);v.kurs=kurs.slice(1).map(punkt)
 if(alt){
  const p=auf(linie,weg)
  Object.assign(v,punkt(p),{yaw:p.yaw,turret:p.yaw,fahrt:p.index})
 }
}
export function geleitGueltig(v,map,t){
 const rolle=kennung[v.id],g=v.geleit
 if(!rolle)return g===undefined
 if(!g||g.ast!==rolle&&!(rolle==='vorhut'&&g.ast==='obst'))return false
 const kurs=map.konvoi[g.ast],linie=bahn(kurs)
 const zahl=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max
 if(!zahl(g.weg,0,linie.sum)||!zahl(g.spur,-5.3,5.3)||!zahl(g.quer,-3.8,3.8)||
   !zahl(g.ausweichen,-5.3,5.3)||!['aufholen','einscheren','voraus','ausweichen','abbruch'].includes(g.absicht)||
   !['pruefen','wechsel','bremsen'].every(k=>g[k]===undefined||zahl(g[k],0,t+3))||
   !['waffenausfall','defekt'].every(k=>v[k]===undefined||typeof v[k]==='boolean')||
   g.sperre!==undefined&&(g.sperre!==true||!bewaffnet(v)))return false
 const p=auf(linie,g.weg,g.spur)
 return dist(v,p)<.1&&v.fahrt===p.index&&Array.isArray(v.kurs)&&v.kurs.length===kurs.length-1&&
  v.ursprung&&len(v.ursprung,kurs[0])<.001&&v.kurs.every((a,i)=>a&&len(a,kurs[i+1])<.001)
}
export function aufbruch(s,v,map){
 const auto=eigeneFahrt(s)
 if(v.id==='swiss03/verfolger')return auto?.id==='car1'&&auto.km>1
 // Erst nach dem ersten Teilstück hinter dem Zubringer wird der Fahrer
 // des Produktionsleiters alarmiert, auch bei der Fahrt am Ufer.
 if(v.id==='swiss03/kolonne'){
  if(auto?.id!=='car1'||dist(auto,map.nodes.Zubringer)<148)return false
  for(const ast of ['car1','ufer']){
   const linie=bahn(map.routes[ast]),gabel=linie.werte.find(p=>p.name==='Zubringer')
   if(auto.km<gabel.bei+180)continue
   const meldung=auf(linie,gabel.bei+184)
   if(dist(auto,meldung)<15&&lokal(meldung,auto).z<=0)return true
  }
  return false
 }
 return auto?.id==='car2'&&auto.km>2&&dist(auto,v)<82
}

function sichtbar(s,v,auto){
 return clear(s,achse(v,0,0,1.65),achse(auto,0,0,1.42),.03,false,v.id)
}
function luecke(s,v,ort,abstand){
 for(const w of [...s.sw.konvoi,...s.sw.ride.flotte]){
  if(w===v||!vorOrt(w)||Math.abs(w.y-ort.y)>3||dist(w,ort)>abstand+8)continue
  const q=lokal(ort,w)
  if(Math.abs(q.x)<2.55&&Math.abs(q.z)<abstand)return false
 }
 return true
}
// Die Vorhut entscheidet einmal vor der Gabelung nach dem sichtbaren
// Fahrkurs. Ist Martin nicht zu sehen, bleibt der Landstrassenauftrag.
function abzweig(s,v,map,linie,auto,sicht,log){
 const g=v.geleit
 if(g.ast!=='vorhut'||g.wechsel!=null)return linie
 const i=linie.werte.findIndex(p=>p.name==='Ausfahrt Süd')
 if(i<0||linie.werte[i].bei-g.weg>1)return linie
 g.wechsel=s.t
 const andere=map.konvoi.obst
 // Nur eine deutliche Ausrichtung zur Mosterei ändert den Auftrag.
 if(sicht&&Math.abs(angle(auto.yaw-face(andere[i],andere[i+1])))+.15<
    Math.abs(angle(auto.yaw-face(linie.werte[i],linie.werte[i+1])))){
  g.ast='obst';v.kurs=andere.slice(1).map(punkt)
  log(s,v.id,'Abzweig Mosterei',v)
  return bahn(andere)
 }
 log(s,v.id,'Abzweig Milchhof',v)
 return linie
}

// Der Zielpunkt darf nur auf dem eigenen Kurs vorwärts wandern. Seitliche
// Beschleunigung und Lenkwinkel sind begrenzt. Eine belegte Spur sperrt
// die Bewegung wie bei allen anderen Fahrzeugen im Dienst.
export function eskortieren(s,v,dt,emit,frei,besetzt,halt,log){
 const map=karte(s.op),g=v.geleit,auto=eigeneFahrt(s)
 const defekt=v.defekt||!(s.enemies[v.sitze[0]]?.hp>0)
 const jagd=g.ast==='verfolger',vorhut=g.ast==='vorhut'||g.ast==='obst'||v.anlass==='landjagd'
 const passend=auto?.id===(vorhut?'car2':'car1')&&auto.state==='fahrt'
 const d=passend?dist(v,auto):Infinity
 const sicht=d<156&&sichtbar(s,v,auto)
 let linie=bahn(map.konvoi[g.ast])
 if(vorhut)linie=abzweig(s,v,map,linie,auto,sicht,log)
 const rest=linie.sum-g.weg,rel=sicht?lokal(v,auto):null
 let tempo=v.tempo,spur=0
 if(jagd||g.ast==='R1'){
  // Die Grundlinie ist die linke Spur. Erst vor dem Spieler, mit Abstand
  // und freier Lücke, kann der Fahrer in Martins Spur einlenken.
  const innen=3.8
  if(g.absicht==='aufholen'&&sicht&&rel.z>13&&rel.z<73&&Math.abs(rel.x)<11&&v.speed>12&&
    v.speed>=auto.speed-1&&v.speed-auto.speed<12&&luecke(s,v,auf(linie,g.weg,innen),11)&&
    frei(s,v,{...auf(linie,g.weg+Math.max(8,v.speed),innen),kind:'car'})){
   g.absicht='einscheren';g.wechsel=s.t
   log(s,v.id,'Einscheren',v)
  }
  if(g.absicht==='einscheren'){
   if(!sicht||rel.z<8||rel.z>78||!luecke(s,v,auf(linie,g.weg,innen),7)){
    g.absicht='abbruch';log(s,v.id,'Lücke verloren',v)
   }else if(g.spur>innen-.4){
    g.absicht='voraus';g.bremsen=s.t+.71;log(s,v.id,'Bremsen',v)
   }
  }
  if(g.absicht==='voraus'&&(!sicht||rel.z<10||rel.z>81||Math.abs(rel.x)>16)){
   g.absicht='ausweichen';log(s,v.id,'Spur freigeben',v)
  }
  if(g.absicht==='voraus'||g.absicht==='einscheren')spur=innen
  if(g.absicht==='voraus'){
   if(s.t<g.bremsen)tempo=Math.max(15,auto.speed-3)
   else tempo=clamp(auto.speed+(25-rel.z)*.37,16,v.tempo)
  }
  if(g.absicht==='ausweichen'&&g.spur<.15)g.absicht='aufholen'
  if(g.absicht==='abbruch'&&g.spur<.15&&s.t-g.wechsel>3)g.absicht='aufholen'
  // Nur die Eskorte, die Martin tatsächlich bis zur Einfahrt im Blick hat,
  // zieht links vor der Buszufahrt quer. Ein früher abgesetzter Begleiter
  // ohne Kontakt hält am Rand und lässt die direkte Spur frei.
  if(rest<95){
   if(!g.sperre&&sicht&&rel.z>8&&rel.z<73&&rest>16&&
     !s.sw.konvoi.some(w=>w!==v&&w.geleit?.sperre)){
    g.sperre=true;log(s,v.id,'Sperre vor der Tankstelle',v)
   }
   spur=g.sperre?3.65+clamp(1.55-rest*.32,0,1.55):0
  }
 }else if(vorhut){
  if(sicht&&rel.z>6&&rel.z<68)tempo=clamp(auto.speed+(30-rel.z)*.39,15,v.tempo)
  if(sicht&&rel.z<13)spur=-3.35
  // Die Milchroute bietet freie Sicht bis zum Dorfeingang. Der Wagen
  // hält seine Arbeitsseite für Bordfeuer, solange die zweite Spur frei
  // ist. Hinter den Obstbäumen sucht er den ersten offenen Quergang.
  // Eine abgerissene Sichtverbindung verrät Martins Wahl nicht.
  if(sicht&&rel.z>16&&rel.z<68&&rest>74){
   const obst=g.ast==='obst'||g.ast==='hof'
   const dorf=g.ast==='vorhut'||g.ast==='dorf'
   const links=map.nodes.Bäckerei.x
   if(obst&&v.x>map.nodes.Apfelhang.x&&v.x<map.nodes.Durchlass.x){
    const ausfahrt=v.x>map.nodes.Hofeinfahrt.x
    spur=ausfahrt?-2.36:1.85
    tempo=clamp(auto.speed+((ausfahrt?18:36)-rel.z)*.44,16,v.tempo)
   }else if(dorf&&v.x>map.nodes.Dorfeingang.x-84&&v.x<map.nodes.Dorfende.x){
    spur=v.x<links?2.45:-1.82
    tempo=clamp(auto.speed+(35-rel.z)*.3,17,v.tempo)
   }
  }
  if(rest<36&&v.anlass!=='landjagd'){
   if(!g.sperre){g.sperre=true;log(s,v.id,'Sperre am Forstweg',v)}
   spur=Math.max(0,4.8-rest*.48)
  }
 }else{
  // Der schwarze Wagen bremst in der Röhre vor der Innenkurve.
  const roehre=map.nodes.Röhre
  if(dist(v,roehre)<95)tempo=Math.min(tempo,23)
  // Die Zufahrt fällt von der Schnellstrasse auf 80 km/h ab. Der
  // Fahrer hält diese Geschwindigkeit bis zum echten Abzweig am
  // Rasthof, auch wenn Martin anhält oder die Uferstrasse nimmt.
  if(v.x>=map.nodes.Bremszone.x&&v.x<map.nodes.Halten.x)tempo=Math.min(tempo,80/3.6)
 }
 // Krümmung im Bremsweg, nicht der Abstand zu einer festen Weltachse.
 for(const vor of [0,21,44,72]){
  const bis=Math.min(linie.sum,g.weg+vor),a=auf(linie,bis-8),b=auf(linie,bis),c=auf(linie,bis+8)
  if(dist(a,b)<1||dist(b,c)<1)continue
  const knick=Math.abs(angle(face(a,b)-face(b,c)))
  tempo=Math.min(tempo,Math.sqrt(85/Math.max(.001,knick)+2*v.bremse*vor))
 }
 if(defekt){
  const seite=g.spur>2.1?1:-1
  spur=clamp(g.spur+seite*2.1+Math.sin(g.weg*.29)*.94,-3,5)
  tempo=0
 }else{
  if(v.hp<v.maxHP*.53)tempo*=.74
  const vor=Math.min(rest,Math.max(7,v.speed*1.2))
  if(s.t>=(g.pruefen??0)){
   g.pruefen=s.t+.12
   const pass=t=>{
    const p={...auf(linie,g.weg+vor,t),kind:v.kind}
    return frei(s,v,p)&&luecke(s,v,p,5.8)
   }
   if(!pass(spur)){
    const neu=[spur-3.6,spur+3.6,0].find(q=>Math.abs(q)<=5&&pass(q))
    if(neu!=null){g.ausweichen=neu;g.pruefen=s.t+.7}
    else g.ausweichen=0
   }else g.ausweichen=0
  }
  if(g.ausweichen)spur=g.ausweichen
  for(const w of [...s.sw.konvoi,...s.sw.ride.flotte]){
   if(w===v||!vorOrt(w)||Math.abs(w.y-v.y)>2||dist(v,w)>55)continue
   const q=lokal(v,w)
   if(Math.abs(q.x)<2.4&&q.z<0)tempo=Math.min(tempo,Math.sqrt(Math.max(0,w.speed)**2+2*v.bremse*Math.max(0,-q.z-6)))
  }
 }
 const soll=Math.min(tempo,Math.sqrt(2*v.bremse*rest))
 const kraft=jagd?7.4:v.beschl
 const speed=clamp(soll,Math.max(0,v.speed-v.bremse*dt*(defekt?1.6:1)),v.speed+kraft*dt)
 if(!speed&&defekt||rest<.00001){halt(s,v,emit,defekt);return}
 const quer=clamp(clamp((spur-g.spur)*2.6,-3.65,3.65),g.quer-dt*6.8,g.quer+dt*6.8)
 const quergrenze=speed*(g.sperre&&rest<15?.5:.24)
 const seite=clamp(g.spur+clamp(quer,-quergrenze,quergrenze)*dt,-5.3,5.3)
 const weg=Math.min(linie.sum,g.weg+speed*dt),p=auf(linie,weg,seite)
 const yaw=speed>.001?face(v,p):v.yaw
 const neu={...punkt(p),kind:v.kind,yaw:angle(v.yaw+clamp(angle(yaw-v.yaw),-dt*1.36,dt*1.36))}
 const boden=floorAt(p.x,p.z,v.y+.16,s)
 // Auf einer Weiche können sich die zwei geneigten Deckplatten knapp
 // überlappen. Die Federung nimmt einen solchen Wechsel in mehreren Takten.
 neu.y=clamp(boden,v.y-dt*4.5,v.y+dt*4.5)
 if(!Number.isFinite(boden)||Math.abs(boden-v.y)>.54||besetzt(s,v,neu)||!frei(s,v,neu)){
  if(!v.stau){v.stau=s.t;log(s,v.id,'Fahrweg besetzt',v)}
  v.speed=0;v.bremslicht=true
  if(defekt||s.t-v.stau>1.7)halt(s,v,emit,true)
  return
 }
 delete v.stau
 v.bremslicht=speed<v.speed-.0001||defekt
 v.strecke+=len(v,neu)
 Object.assign(v,neu,{speed,fahrt:p.index,zustand:defekt?'ausfall':'unterwegs'})
 Object.assign(g,{spur:seite,quer,weg})
 if(weg===linie.sum)halt(s,v,emit,defekt)
}

// Schall entsteht am Ereignis. Die gemischte Lautstärke im Browser ist hier ohne Einfluss.
import {karte,untergrund} from './swiss-karte.js'
import {eyes,len,wall,add} from './space.js'
import {hoerfaktor55} from './nachwirkung55.js'
import {noiseAt} from './soundscape.js'
import {spur} from './swiss-verfolgung.js'

const offen={steinwaechter:99,gletscher:9,metalstorm:84,alpenblick:2,gotthard:118,murmeltier:9,chronos:49,gaemse:8,javelin:113,intervention:143,tomahawk:46,billard:38,hornisse:13,m2:167,luchs:4,nitro:147,rsh12:89,judge:62,alien:42,axe:74,af2011:70,snake:101,
 cop357:53,martini:117,tkb059:98,lemat:58,gyrojet:34,gm94:72,fg42:88,ash12:95,piat:80,calico:51,f2000:78,neostead:82,
 pistol:47,compact:44,dual:47,shield:47,eagle:55,revolver:54,mp:59,mp5:55,uzi:63,sg550:84,carbine:77,akm:91,
 lever:77,rifle:110,pump:77,double:86,rotation:82,lmg:111,gatling:119,fern:125,m82:148,
 gl:77,rocket:95,sechser:77,quad:95,flare:47,werfer:80,flamer:24,rivet:42,nail:22}
const leise={chronos:6,intervention:22,tomahawk:8,luchs:2,nitro:31,rsh12:22,judge:13,alien:8,axe:18,af2011:16,snake:22,
 fg42:19,ash12:21,calico:10,f2000:16,neostead:23,pistol:9,compact:8,dual:9,lever:17,eagle:16,revolver:16,mp:12,mp5:10,uzi:13,carbine:16,sg550:18,akm:21,
 rifle:19,pump:22,rotation:25,fern:23,m82:30}
export const schussweite=(id,gedaempft=false)=>gedaempft?(leise[id]??10):(offen[id]??77)
const pos=({x,y,z})=>({x,y,z})
function boden(m,p){
 const h=untergrund(m,p.x,p.z,p.y)
 return {x:p.x,z:p.z,y:h<0?p.y:h}
}
function anschluss(m,p){
 const h=boden(m,p)
 let min=Infinity,k
 // Innen nur den Raum, in dem das Ereignis tatsächlich stattfindet,
 // als Einstieg benutzen. Der nächste Türmittelpunkt kann hinter einer Wand liegen.
 for(const {r} of m.boden(p.x,p.z)){
  if(r?.i!=null&&Math.abs(r.y-h.y)<.28&&Math.abs(r.x-p.x)<r.w/2&&Math.abs(r.z-p.z)<r.d/2)return r
 }
 for(const q of m.near(p.x,p.z)){
  const d=len(q,h)+3*Math.abs(q.y-h.y)
  if(d<min){min=d;k=q}
 }
 return k
}
function tuer(s,i){
 if(i==null||s.damage?.['sturm-'+i]?.level)return 0
 return (1-s.sw.doors[i].open)*(s.sw.n===8?26:12)
}
// Ein begrenzter Durchlauf je verdecktem Schallereignis, geteilt von allen
// Hörern. Die Türkosten werden erst beim Betreten der jeweiligen Kante gelesen.
function laufzeiten(s,m,p,radius){
 const start=anschluss(m,p),kosten=new Map()
 if(!start)return kosten
 const wartend=[start.i]
 kosten.set(start.i,len(p,start))
 while(wartend.length){
  let j=0
  for(let i=1;i<wartend.length;i++)if(kosten.get(wartend[i])<kosten.get(wartend[j]))j=i
  const [a]=wartend.splice(j,1)
  for(const [b,d] of m.links[a]){
   const q=m.points[b],w=kosten.get(a)+d+tuer(s,q.door)
   if(w>radius||w>=(kosten.get(b)??Infinity))continue
   kosten.set(b,w)
   if(!wartend.includes(b))wartend.push(b)
  }
 }
 return kosten
}
function abschirmung(s,quelle,ohr,d,radius){
 if(d<.04)return 0
 const v={x:(ohr.x-quelle.x)/d,y:(ohr.y-quelle.y)/d,z:(ohr.z-quelle.z)/d}
 let weg=0,verlust=0
 for(let i=0;i<5&&weg<d-.03;i++){
  const hit=wall(s,add(quelle,v,weg),v,d-weg-.02),b=hit.body
  if(!b)break
  if(b.door!=null)verlust+=tuer(s,b.door)
  else if(b.kind==='sglass'||b.mat==='glass')verlust+=4
  else if(b.floor||b.kind==='sroof'||b.kind==='swall'||b.kind==='Tunnelwand'||b.kind==='Tunneldecke'){
   verlust+=s.sw.n===8?78:44
  }else verlust+=b.mat==='wood'?3:b.mat==='metal'?7:10
  // Die Graphalternative bleibt verfügbar, auch wenn die direkte
  // Strecke die Hörgrenze schon sicher überschritten hat.
  if(d+verlust>radius+1.5)break
  // Geneigte Treppenbeläge sind einzelne Flächen ohne Begrenzungsbox.
  if(b.left==null){weg+=hit.d+.025;continue}
  // Die ferne Fläche finden, damit derselbe massive Körper nur einmal zählt.
  const ende=(a,b,x,u)=>Math.abs(u)<1e-8?Infinity:((u>0?b:a)-x)/u
  weg=Math.max(weg+hit.d,Math.min(ende(b.left,b.right,quelle.x,v.x),ende(b.low,b.high,quelle.y,v.y),ende(b.back,b.front,quelle.z,v.z)))+.025
 }
 return verlust
}
export function schallfeld(s,wo,radius,art){
 const m=karte(s.op),ziel=boden(m,wo),quelle=pos(wo)
 if(quelle.y-ziel.y<.26)quelle.y+=art==='step'?.18:1
 let kosten
 return {ziel,quelle,kosten(e){
  const ohr=eyes(e),d=len(quelle,ohr)
  if(d>radius)return Infinity
  const verlust=abschirmung(s,quelle,ohr,d,radius)
  // Eine offene Treppe kann den direkten Weg durch eine Decke umgehen.
  if(verlust<9||d+verlust<=radius*.32||radius<6)return d+verlust
  kosten??=laufzeiten(s,m,quelle,radius)
  const q=anschluss(m,e)
  const weg=q&&kosten.has(q.i)?kosten.get(q.i)+len(q,ohr):Infinity
  return Math.min(d+verlust,weg)
 }}
}
export function hoerweite(s,e,wo,radius,leise){
 if(e.board||e.resigned||e.schlaf||e.sw?.reserve&&s.sw.reserve[e.group-7]?.status==='bereit')return 0
 const villa=s.sw.n===4
 const maske=Math.max(noiseAt(s,e),noiseAt(s,wo))
 const schutz=villa?([1,.68,.55,.69,1,.83][e.sw.phase]??1):1
 return radius*hoerfaktor55(e,s.t,leise)*schutz*(1-.64*maske)*(villa&&leise&&s.p.crouch?.41:1)
}
// Ein kurzer Feuerstoss behält die Dämmung derselben Schallstrecke.
// Die Distanz bleibt aktuell. Bewegt sich eine Tür im Hörbereich, wird
// noch vor der nächsten Kugel neu gemessen. Der Cache ist kein Spielstand.
const salven=new WeakMap()
function salve(s,wo,schuetze,radius){
 let quellen=salven.get(s.sw)
 if(!quellen)salven.set(s.sw,quellen=new Map())
 let q=quellen.get(schuetze)
 if(q&&q.t<=s.t&&s.t-q.t<=.23&&len(q,wo)<.44&&q.radius===radius&&
    q.tueren.every(([id,offen,bruch])=>s.sw.doors[id].open===offen&&s.damage?.['sturm-'+id]?.level===bruch))return q
 const tueren=karte(s.op).doors.filter(d=>len(d,wo)<radius+1).map(({id})=>[id,s.sw.doors[id].open,s.damage?.['sturm-'+id]?.level])
 q={...pos(wo),t:s.t,radius,tueren,hoerer:[]}
 quellen.set(schuetze,q)
 return q
}
const rang={shot:3,explosion:3,mechanism:0,step:1,door:1,impact:1,glass:1,sound:1}
export function gueltigerSchall(s,e,zeit){
 const a=e.akustik
 return a===undefined||a&&Object.hasOwn(rang,a.art)&&zeit(a.t)&&Number.isFinite(a.bis)&&a.bis>=a.t&&a.bis-(a.zuletzt??a.t)<=(rang[a.art]===3?3.801:1.151)&&
  (a.zuletzt===undefined||zeit(a.zuletzt)&&a.zuletzt>=a.t&&a.zuletzt-a.t<.341)&&
  Number.isInteger(a.schuetze)&&a.schuetze>=-2&&a.schuetze<s.enemies.length&&[a.x,a.y,a.z].every(n=>Number.isFinite(n)&&Math.abs(n)<1e5)&&
  Number.isFinite(a.staerke)&&a.staerke>=0&&a.staerke<=220
}
export function hoeren(s,wo,radius,leise,art,schuetze,aktiv){
 const stark=rang[art]===3,t=s.t
 if(stark&&s.op==='swiss01'){
  const nah=(x,z,r)=>Math.hypot(wo.x-x,wo.z-z)<Math.min(radius,r)
  if(nah(16,22,56))s.sw.vorhangAb??=t
  if(nah(20,167,51))s.sw.fluchtAb??=t
 }
 let feld,hoerer=0
 const serie=art==='shot'?salve(s,wo,schuetze,radius):null
 for(const e of s.enemies){
  if(e.id===schuetze||!aktiv(s,e)||e.ko||e.board||e.schlaf||Math.abs(wo.x-e.x)>radius||Math.abs(wo.z-e.z)>radius)continue
  if((wo.x-e.x)**2+(wo.z-e.z)**2>radius*radius)continue
  const reichweite=hoerweite(s,e,wo,radius,leise)
  if(!reichweite)continue
  feld??=schallfeld(s,wo,radius,art)
  const altweg=serie?.hoerer[e.id],d=len(feld.quelle,eyes(e))
  let kosten
  if(altweg&&len(e,altweg)<.48&&Math.abs(altweg.kosten-reichweite)>1.25)kosten=d+altweg.verlust
  else{
   kosten=feld.kosten(e)
   if(serie&&Number.isFinite(kosten))serie.hoerer[e.id]={...pos(e),kosten,verlust:kosten-d}
  }
  // Ein unmittelbar am Putz hörbarer Schlag bleibt ein lokaler Reiz.
  // Das Ohr führt zur eigenen Wandseite, nicht blind in den Nachbarraum.
  const klopfen=art==='sound'&&!leise&&d<3.5&&kosten>reichweite&&d<reichweite*.4&&s.sw.n!==8
  const rest=reichweite-(klopfen?d*2.5:kosten)
  if(rest<0)continue
  hoerer++
  // Von der Gegenseite ist ein Gewehr einer Fenstergruppe zuzuordnen.
  // Das genaue Ziel am Hang muss die Fernwache selbst wieder sehen.
  if(s.sw.n===13&&e.id>=10&&schuetze===-1){
   if(art==='shot'&&wo.y>35&&Math.abs(wo.x)<18&&Math.abs(wo.z)<8){
    e.akustik={x:wo.x< -7?-14:wo.x>7?14:0,y:37,z:0,art,t,schuetze,staerke:Math.min(220,rest),bis:t+3.8}
   }
   continue
  }
  const alt=e.akustik,gleich=alt&&alt.art===art&&alt.schuetze===schuetze&&len(alt,wo)<1.65
  if(stark||!leise)e.heardUntil=Math.max(e.heardUntil||0,t+(stark?3.8:2.5))
  // Die Wache bleibt aufmerksam, aber kein neuer Weg für jede Kugel einer Salve.
  if(gleich&&t-alt.t<.34){
   alt.zuletzt=t;alt.bis=t+(stark?3.8:1.15)
   continue
  }
  if(alt&&alt.bis>t&&!gleich){
   const alter=t-(alt.zuletzt??alt.t)
   // Die letzte Kugel bestimmt den Abstand zum Folgereiz. Ein späterer
   // Schritt oder eine Tür kann eine Fluchtrichtung verraten. Verschluss
   // und entfernte Einschläge verdrängen den Schützen nicht.
   // Das Zuschlagen direkt auf dem laufenden Weg bestätigt die Route.
   // Würde die Klinke zum Ziel, bliebe der Nachfolger vor der Schwelle.
   if(art==='door'&&rang[alt.art]===3&&e.route.some(p=>p.door!=null&&len(p,feld.ziel)<.85))continue
   if(!stark&&rang[alt.art]>rang[art]&&
      (alter<(art==='step'?.52:1.3)||['mechanism','impact','glass'].includes(art)))continue
   if(stark&&schuetze>=0&&alt.schuetze===-1&&rang[alt.art]===3&&alter<1.6)continue
   if(rang[alt.art]===rang[art]&&rest<alt.staerke*.72&&alter<.42)continue
  }
  e.akustik={...pos(wo),art,t,schuetze,staerke:Math.min(220,rest),bis:t+(stark?3.8:1.15)}
  // Bestätigte Sichtung und laufender Funkspruch haben Vorrang. Das Gewehr
  // eines Kollegen gibt nur dessen Stellung preis.
  if(e.visible||e.state==='report'||e.state==='suspect'||e.rueckzug||
     e.state==='combat'&&t-e.lastSeen<(schuetze>=0?3.2:.25))continue
  if(e.einsatz&&e.dispatch||e.amKabel)continue
  if(e.spur?.hinweis&&['sight','radio','call'].includes(e.spur.hinweis.art)&&
     t-e.spur.hinweis.t<(schuetze>=0?4:art==='step'?.18:leise?.6:.2))continue
  const neu=!e.goal||len(e.goal,feld.ziel)>1.3||!['inspect','search'].includes(e.state)
  if(neu){e.think=0;e.route=[]}
  e.goal=pos(klopfen?e:feld.ziel);e.evidence='sound'
  if(e.state!=='combat')e.state='inspect'
  e.until=t+(leise?3.5:6)
  e.suspicion=Math.max(e.suspicion,stark?.76:leise?.2:.69)
  spur(s,e,e.goal,stark?art:'sound')
 }
 return hoerer
}

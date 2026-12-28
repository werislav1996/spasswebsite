import {aufziehen,klingeln,uhrGriff} from './swiss-villa-wache.js'
import {notice} from './combat.js'
import {lieferzeichen,r17Lesen} from './swiss-zuerich-r17.js'
import {nachtspur} from './swiss-nachtspur.js'
import {oberalpLaden,oberalpSchritt} from './swiss-oberalp-lage.js'
import {beginn,bahnhof,notziel,nachschub} from './swiss-adlerauge.js'
import {pultAktion,uebernehmen} from './swiss-adlerauge-drohnen.js'
import {karte,untergrund} from './swiss-karte.js'
import {len,dist,eyes,clear,sound,angle,face,wall} from './space.js'
import {türziel} from './swiss-wege.js'
import {filmgeraet,nachtschicht,stromgriff,umlegen} from './swiss-reduit-einsatz.js'
import {reduitDienstwaffen} from './swiss-reduit-funddienst.js'
import {startDienst,gefahr,zuweisen,pumpenruf} from './swiss-dienst.js'
import {senderSchritt} from './swiss-sender.js'
import {einspeisen,nachbau,sendekontrolle,projektorpult} from './swiss-bildbeweis.js'
import {buchse,ankuppeln,nachziehen} from './swiss-abschleppdienst.js'
import * as fahrt from './swiss-fahrt.js'
import {ausfahrtOffen} from './swiss-flugplatz.js'
import {unbewaffnet,kofferGriff,ausruesten} from './swiss-auftakt.js'
import {thunerWaffen} from './swiss-thun-inventar.js'
import {klotenBeleg,übernahmeFrei} from './swiss-kloten-verladung.js'
import {absichern,zuercherWaffen,auslagenFuellen} from './swiss-versorgung.js'
import {makeGun} from './weapons.js'
import {vorschlag} from './trageplan.js'
const punkt=q=>({x:q.x,y:q.y,z:q.z})
export function vorbereiten(s,id,carry=[]){
 const m=karte(id)
 s.op=id;s.items={};s.flags.shot=true
 s.w.slots=[s.w.slots[0],...vorschlag(m.guns).map(makeGun)];s.w.slot=1;s.w.grenades=2
 Object.assign(s.p,punkt(m.start),{yaw:m.start.yaw,pitch:m.start.pitch||0})
 s.stats.seconds=[0,0,0,0,0,0]
 s.sw={v:1,orientierung:0,bau:2,glasplan:1,ortsplan:m.ortsplan??1,ausbau:1,n:m.n,phase:1,reached:1,seat:null,passed:{},doors:m.doors.map(()=>({open:0,ziel:0,used:false,art:'normal'})),
  tram:0,rollweg:0,evidence:false,signal:0,connected:false,breach:0,done:false,carry,route:0,hand:0,meters:0,active:0,repeat:0,bildzeit:0,nochmals:0,
  rows:m.sections.map(name=>({name,m:0,t:0,bildzeit:0,first:null,from:null,end:'',ready:[],arrived:[],acts:0,wait:0}))}
 if(m.n===1)s.sw.verkehr={nacht:0}
 if(m.n===2)s.sw.verkehr={gepaeck:0,r17:0}
 if(m.n===1){
  s.items=zuercherWaffen()
  s.sw.quartier=1
  s.sw.nachtwerk=1
  s.sw.nachtplan=1
  s.sw.auftakt={tv:false,nei:false,ausgeruestet:false}
 }
 if(m.n===3)s.sw.strasse=2
 if(m.n===11){
  s.items=thunerWaffen();s.sw.vergleich=null
  s.sw.werk={version:1,funk:0,ziel:[],flug:[]}
 }
 if(m.n===12)s.sw.sendeschritt=0
 auslagenFuellen(s,m)
 s.sw.fussplan=1
 s.sw.rows[0].from=0
 startDienst(s,m,carry)
 if(m.n===8)reduitDienstwaffen(s,m)
 fahrt.startFahrt(s,m)
 if(m.n===13)beginn(s)
 if(m.n===9)oberalpLaden(s)
 return s
}
function schaltpunkt(m){
 const k=m.n===5?'Bildwagen':m.n===12?'Bildtechnik':m.n===2?'Fahrzeughalle':null
 return k&&m.nodes[k]
}
export function handgriff(s){
 if(unbewaffnet(s))return kofferGriff(s)||türziel(s)
 const sw=s.sw,m=karte(s.op)
 if(m.n===4||m.n===8){
  const griff=m.n===4?uhrGriff(s,m):stromgriff(s)
  if(griff)return griff
 }
 if(m.n===13)return pultAktion(s)||notziel(s)||türziel(s)
 const ziel=Object.keys(m.routes).length&&fahrt.fahrtZiel(s,m)
 if(ziel)return {...ziel,key:'fahrt',text:ziel.text||ziel.label}
 if(sw.seat)return null
 const projektor=m.n===12&&sw.sendeschritt===1
 const pos=projektor?projektorpult(m):m.n===5?buchse(sw,m.nodes.Bildwagen):schaltpunkt(m)
 if(pos&&(!sw.connected||projektor||sw.bergung?.offen&&!sw.bergung.zieht)&&(m.n===2?übernahmeFrei(sw)&&len(s.p,pos)<=3.25:len(s.p,pos)<3.6)&&
    clear(s,eyes(s.p),{...pos,y:pos.y+1.15},.35))
  return {key:'sendung',pos,text:m.n===2?'Geländewagen übernehmen':projektor?'Réduit und Thun zuschalten':m.n===12?'Original einspeisen':'Kamera anschliessen'}
 return türziel(s)
}
export function bediene(s,k,emit){
 if(k==='notfach'&&s.sw.n===13)return nachschub(s,emit)
 if(k==='drohne'&&s.sw.n===13)return uebernehmen(s,emit)
 if(k==='waffenkoffer')return ausruesten(s,emit)
 const m=karte(s.op)
 if(k==='wecker'&&m.n===4)return aufziehen(s,m,emit)
 if(k==='strom'&&m.n===8)return umlegen(s,m,emit,pumpenruf)
 if(k==='fahrt'){fahrt.einsteigen(s,m,emit);return true}
 if(k!=='sendung')return false
 if(m.n===12)return handgriff(s)?.key==='sendung'&&einspeisen(s,m,emit)
 if(m.n===5&&s.sw.bergung?.offen){
  if(handgriff(s)?.key!=='sendung')return false
  s.sw.bergung.offen=false;s.sw.rows[s.stage-1].acts++
  sound(emit,'camera');emit({type:'hint',text:'Einspeisung wiederhergestellt · Beitrag läuft weiter'})
  emit({type:'swissSave',beleg:true})
  return true
 }
 if(m.n===2&&(!übernahmeFrei(s.sw)||handgriff(s)?.key!=='sendung'))return false
 if(!s.sw.connected){
  s.sw.connected=true;s.sw.rows[s.stage-1].acts++
  sound(emit,'camera');emit({type:'hint',text:m.n===2?'Flughafen · Ausfahrt Richtung Luzern':'Bildleitung steht · Signal schützen'})
 }
 return true
}
function pflicht(m,sw){
 const N=m.nodes
 const fahrzeug=id=>sw.ride.flotte.find(q=>q.id===id)||m.routes[id][0]
 if([2,5,12].includes(m.n)&&!sw.connected)return schaltpunkt(m)
 if(m.n===4&&!sw.evidence)return N.Schnitt
 if(m.n===8&&!sw.evidence)return N.Regie
 if(m.n===3&&!sw.passed.car1)return fahrzeug('car1')
 if(m.n===3&&!sw.passed.car2)return fahrzeug('car2')
 if(m.n===9&&!sw.passed.gondel)return m.routes.gondel[0]
 if([6,9].includes(m.n)&&!sw.passed.heli)return m.routes.heli[0]
 if(m.n===10&&!sw.passed.ac)return N.Fernstation
 if(m.n===11&&!sw.passed.tank)return fahrzeug('tank')
 if(m.n===11&&!sw.evidence)return N.Kulissenbau
 if([5,12].includes(m.n)&&sw.signal<1)return schaltpunkt(m)
 return m.exit
}
export {aufgabe} from './swiss-auftrag.js'
function abschnitt(s,phase,emit,grund){
 const sw=s.sw
 if(phase<=sw.phase||phase>6)return
 sw.rows[sw.phase-1].end=grund
 s.stage=sw.phase=phase
 sw.rows[phase-1].from=sw.active
 if(phase<6&&sw.n!==13){
  absichern(s,phase,emit)
  s.checkpoint=phase
  emit({type:'swissSave'})
 }
}
// Die Zielmarke gehört zum Monitor, Pult oder Original im Raum. Eine
// freie Linie zur Raummitte genügt bei diesen beiden Pflichtbelegen nicht.
// Die Monitore und die Klappe am Rednerpult stehen versetzt zur Mitte
// ihres Kollisionskörpers. Blickziel, HUD und Kamera benutzen dieselbe Fläche.
function villenmotiv(s,m,sehen){
 if(Math.abs(s.p.y-m.nodes.Schnitt.y)>1.3)return
 const a=eyes(s.p)
 let best,minimum=Infinity
 for(const b of m.motive){
  const {x,y,z,raum,typ}=b,ziel=m.nodes[raum]
  if(raum==='Regie'&&s.sw.nachtspur?.gestoppt)continue
  if(Math.abs(s.p.y-ziel.y)>1.3||dist(s.p,ziel)>Math.max(3.1,ziel.w*.44))continue
  const d=len(a,b)
  // Von hinten und beinahe im Profil ist das Bild nicht lesbar.
  if((a.x-x)*b.nx+(a.z-z)*b.nz<.22*d)continue
  const dx=angle(face(a,b)-s.p.yaw),dy=Math.atan2(y-a.y,dist(a,b))-s.p.pitch
  const abweichung=(dx/.49)**2+(dy/.39)**2
  if(sehen&&abweichung>1||abweichung>=minimum)continue
  const hit=wall(s,a,{x:(x-a.x)/d,y:(y-a.y)/d,z:(z-a.z)/d},d,undefined,true).body
  const o=b.traeger
  if(hit&&!(hit.x===o.x&&hit.y===o.y&&hit.z===o.z))continue
  best={x,y,z,raum,typ};minimum=abweichung
 }
 return best
}
const filmorte={Regie:'mischpult',Schnittplatz:'fern',Filmarchiv:'koffer'}
export function filmziel(s,m,name,sehen){
 const a=eyes(s.p)
 for(const b of m.props){
  if(b.room!==name||b.type!==filmorte[name]&&!(name==='Regie'&&b.type==='fern'))continue
  if(m.n===8&&!filmgeraet(b))continue
  const p={x:b.x,y:b.y+b.h*.31,z:b.z}
  const d=len(a,p)
  if(sehen&&(Math.abs(angle(face(a,p)-s.p.yaw))>.77||Math.abs(Math.atan2(p.y-a.y,dist(a,p))-s.p.pitch)>.55))continue
  if(b.type==='fern'&&(a.z-b.z)*Math.cos(b.angle)+(a.x-b.x)*Math.sin(b.angle)<.1)continue
  const hit=wall(s,a,{x:(p.x-a.x)/d,y:(p.y-a.y)/d,z:(p.z-a.z)/d},d,undefined,true).body
  if(!hit||hit.x===b.x&&hit.y===b.y&&hit.z===b.z)return p
 }
}
function beleg(s,m,emit){
 const sw=s.sw,N=m.nodes
 if(m.n===2)return klotenBeleg(s,m,emit)
 if(sw.evidence)return
 if(m.n===4){
  const motiv=villenmotiv(s,m,true)
  if(!motiv)return
  sw.evidence=true
  sw.belegort=motiv.raum
  emit({type:'hint',text:'Original gesichert · zum Badesteg',motiv,duration:4})
  sound(emit,'camera')
  return
 }
 if(m.n===11){
  const motiv=nachbau(s,m)
  if(!motiv)return
  sw.vergleich=motiv;sw.evidence=true
  emit({type:'hint',text:'Bern · Vorlage und Nachbau gesichert',duration:4})
  sound(emit,'camera')
  emit({type:'swissSave',beleg:true})
  return
 }
 if(m.n!==8)return
 for(const k of ['Regie','Schnittplatz','Filmarchiv']){
  const p=N[k]
  if(!p||Math.abs(s.p.y-p.y)>1.3||dist(p,s.p)>Math.max(3.1,Math.min(7,(p.w||7)*.44)))continue
  if(!filmziel(s,m,k,true))continue
  sw.evidence=true
  emit({type:'hint',text:'Machtübergabe in Bern · Kopie gesichert',duration:4})
  sound(emit,'camera')
  return
 }
}
export function verlauf(s,vor,i,dt,emit){
 const m=karte(s.op),sw=s.sw,p=s.p,row=sw.rows[s.stage-1],d=len(vor,p)
 if(sw.done)return
 sw.active+=dt;row.t+=dt
 if(d<2){row.m+=d;sw.meters+=d}
 if(d<.0001&&!i.fire&&!i.use&&!i.aim&&!i.dx&&!i.dy&&!sw.seat)row.wait+=dt
 if(i.use||i.pressed||i.reload||i.alt||i.grenade||i.melee||s.stats.shots>vor.schuesse)row.acts++
 if(row.first===null&&s.alert)row.first=sw.active
 for(const r of sw.reserve){
  if(r.status==='bereit'&&!row.ready.includes(r.id))row.ready.push(r.id)
  if(r.ankunft!=null&&!row.arrived.includes(r.id))row.arrived.push(r.id)
 }
 if(unbewaffnet(s))return
 if(m.n===13)return bahnhof(s,m,emit,abschnitt)
 if(m.n===4)klingeln(s,m,emit,notice)
 if(m.n<=4)nachtspur(s,m,emit)
 if(m.n===9)oberalpSchritt(s,emit)
 if(m.n===8){
  nachtschicht(s,dt,emit)
  if(!sw.umleitung&&!sw.evidence&&len(p,m.nodes.Kabelgang)<9){
   if(sw.gerettet===8)umlegen(s,m,emit,pumpenruf,true)
   else if(!sw.stromhinweis){
    sw.stromhinweis=true
    emit({type:'hint',text:'Kabelgang · am Schaltschrank den Pumpendienst ablenken oder durch die Maschinenhalle',duration:5})
   }
  }
 }
 if(m.n===1&&sw.tram>.86&&Math.hypot(p.x-20.5,p.z-167)<36)sw.ansageAb??=s.t
 const zone=untergrund(m,p.x,p.z,p.y,true)
 if(!sw.seat&&zone&&Math.abs(zone.y-p.y)<1.25){
  const ph=zone.phase
  if(!(m.n===10&&ph>=4&&!sw.passed.ac)&&!(m.n===9&&ph>=5&&!sw.passed.heli)&&
     !(m.n===4&&ph===6&&!sw.evidence)&&!([5,12].includes(m.n)&&ph>=5&&!sw.connected)&&
     !(ph===6&&(m.n===11&&(!sw.evidence||!sw.passed.tank)||[5,12].includes(m.n)&&sw.signal<1)))
   abschnitt(s,ph,emit,zone.name||m.sections[ph-1])
 }
 abschnitt(s,sw.reached,emit,'Fahrt')
 beleg(s,m,emit)
 if(m.n===1&&!sw.evidence){lieferzeichen(s,m,emit);return}
 if(m.n===1&&r17Lesen(s))return
 if(m.n===12&&sw.connected&&sw.signal<1){
  abschnitt(s,5,emit,'Original eingespeist')
  sendekontrolle(s,m,emit,zuweisen)
 }
 if(sw.connected&&sw.signal<1&&m.n===5){
  if(sw.bergung?.offen)return nachziehen(s,dt,emit)
  const pos=buchse(sw,schaltpunkt(m))
  abschnitt(s,5,emit,'Kamera angeschlossen')
  senderSchritt(s,pos,emit)
  ankuppeln(s,emit)
  if(sw.bergung?.offen)return
  const teil=Math.floor(sw.signal*3)
  if(!sw.unterbruch&&!gefahr(s,pos))sw.signal=1
  else if(!sw.unterbruch)sw.signal=Math.min(1,sw.signal+dt/65)
  if(sw.signal<1&&teil<Math.floor(sw.signal*3)){
   sound(emit,'radio',pos)
   emit({type:'hint',text:teil?'Letzter Bildteil · Ufertreppe und Kai sichern':'Zweiter Bildteil · Zugang vom Kehrplatz sichern',duration:3})
  }
  if(sw.signal===1){sw.sendestart=s.t;sound(emit,'camera');emit({type:'hint',text:'Die Spur wird vom Pass überlagert. Zum Seehangar!',duration:4})}
 }
 if(m.n===12&&sw.signal===1&&sw.abzug==null&&p.x>119&&p.y>=19.55)sw.abzug=s.t
 // Der bestätigte Handgriff gilt auch dann, wenn der letzte Schritt im
 // selben Takt vom Wagen wegführt. Alte Bestätigungen bleiben gültig.
 if(sw.seat||pflicht(m,sw)!==m.exit)return
 if(m.n===2){
  if(!sw.connected||!übernahmeFrei(sw))return
 }else if(len(p,m.exit)>3.25||[5,12].includes(m.n)&&sw.signal!==1)return
 if(m.n===10&&ausfahrtOffen(s))return
 abschnitt(s,6,emit,m.exit.name)
 sw.done=true;sw.rows[5].end=m.exit.name;sw.breach=0
 s.mode='report'
}

import {lieferzeichen,r17Lesen} from './swiss-zuerich-r17.js'
import {beginn,bahnhof,richtung,notziel,nachschub} from './swiss-adlerauge.js'
import {pultAktion,uebernehmen} from './swiss-adlerauge-drohnen.js'
import {karte,untergrund,abschnitt as fortschritt} from './swiss-karte.js'
import {len,dist,eyes,clear,sound,angle,face,wall} from './space.js'
import {weg,naechster,türziel} from './swiss-wege.js'
import {reduitZiel,reduitHinweis,filmgeraet} from './swiss-reduit-einsatz.js'
import {reduitDienstwaffen} from './swiss-reduit-funddienst.js'
import {startDienst,gefahr} from './swiss-dienst.js'
import {senderSchritt} from './swiss-sender.js'
import * as fahrt from './swiss-fahrt.js'
import {flugauftrag,ausfahrtOffen} from './swiss-flugplatz.js'
import {unbewaffnet,koffer,kofferGriff,ausruesten,zieltext} from './swiss-auftakt.js'
import {thunerWaffen} from './swiss-thun-inventar.js'
import {klotenBeleg,übernahmeFrei,klotenZiel} from './swiss-kloten-verladung.js'
import {absichern,zuercherWaffen} from './swiss-versorgung.js'
import {makeGun} from './weapons.js'
import {vorschlag} from './trageplan.js'
const punkt=q=>({x:q.x,y:q.y,z:q.z})
export function vorbereiten(s,id,carry=[]){
 const m=karte(id)
 s.op=id;s.items={};s.flags.shot=true
 s.w.slots=[s.w.slots[0],...vorschlag(m.guns).map(makeGun)];s.w.slot=1;s.w.grenades=2
 Object.assign(s.p,punkt(m.start),{yaw:m.start.yaw,pitch:m.start.pitch||0})
 s.stats.seconds=[0,0,0,0,0,0]
 s.sw={v:1,bau:2,ausbau:1,n:m.n,phase:1,reached:1,seat:null,passed:{},doors:m.doors.map(()=>({open:0,ziel:0,used:false,art:'normal'})),
  tram:0,rollweg:0,evidence:false,signal:0,connected:false,breach:0,done:false,carry,route:0,hand:0,meters:0,active:0,repeat:0,bildzeit:0,nochmals:0,
  rows:m.sections.map(name=>({name,m:0,t:0,bildzeit:0,first:null,from:null,end:'',ready:[],arrived:[],acts:0,wait:0}))}
 if(m.n===1){
  s.items=zuercherWaffen()
  s.sw.quartier=1
  s.sw.nachtwerk=1
  s.sw.nachtplan=1
  s.sw.auftakt={tv:false,nei:false,ausgeruestet:false}
 }
 if(m.n===3)s.sw.strasse=2
 if(m.n===11)s.items=thunerWaffen()
 s.sw.rows[0].from=0
 startDienst(s,m,carry)
 if(m.n===8)reduitDienstwaffen(s,m)
 fahrt.startFahrt(s,m)
 if(m.n===13)beginn(s)
 return s
}
function schaltpunkt(m){
 const k=m.n===5?'Bildwagen':m.n===12?'Bildtechnik':m.n===2?'Fahrzeughalle':null
 return k&&m.nodes[k]
}
export function handgriff(s){
 if(unbewaffnet(s))return kofferGriff(s)||türziel(s)
 const sw=s.sw,m=karte(s.op)
 if(m.n===13)return pultAktion(s)||notziel(s)||türziel(s)
 const ziel=Object.keys(m.routes).length&&fahrt.fahrtZiel(s,m)
 if(ziel)return {...ziel,key:'fahrt',text:ziel.text||ziel.label}
 if(sw.seat)return null
 const pos=schaltpunkt(m)
 if(pos&&!sw.connected&&(m.n===2?übernahmeFrei(sw)&&len(s.p,pos)<=3.25:len(s.p,pos)<3.6)&&
    clear(s,eyes(s.p),{...pos,y:pos.y+1.15},.35))
  return {key:'sendung',pos,text:m.n===2?'Geländewagen übernehmen':'Kamera anschliessen'}
 return türziel(s)
}
export function bediene(s,k,emit){
 if(k==='notfach'&&s.sw.n===13)return nachschub(s,emit)
 if(k==='drohne'&&s.sw.n===13)return uebernehmen(s,emit)
 if(k==='waffenkoffer')return ausruesten(s,emit)
 const m=karte(s.op)
 if(k==='fahrt'){fahrt.einsteigen(s,m,emit);return true}
 if(k!=='sendung')return false
 if(m.n===2&&(!übernahmeFrei(s.sw)||handgriff(s)?.key!=='sendung'))return false
 if(!s.sw.connected){
  s.sw.connected=true;s.sw.rows[s.stage-1].acts++
  sound(emit,'camera');emit({type:'hint',text:m.n===2?'Flughafen · Ausfahrt Richtung Luzern':'Bildleitung steht · Signal schützen'})
 }
 return true
}
const hinweise={
 1:'R17 am Lieferwagen finden',2:'Den Geländewagen übernehmen',3:'Villa Meggen · zur beleuchteten Einfahrt',4:'Originalaufnahme im Dach sichern',
 5:'Bildleitung auf der Brücke',6:'Pave Low am See',7:'Den Lastwagen zur Festung folgen',8:'Vorschau in Regie oder Schnitt',
 9:'Über das Hotel ins Haslital',10:'Zur Fernstation · Bodencrew schützen',11:'Unter das Glasdach',12:'Die Aufnahme auf den Sender bringen'}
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
 if([5,12].includes(m.n)&&sw.signal<1)return schaltpunkt(m)
 return m.exit
}
// Verzweigungen von der tatsächlich begangenen Seite aus betrachten. Auf
// langen Alternativwegen soll der Pfeil nicht zur kürzeren Parallelroute
// umkehren. Das physische Ziel eines verlassenen Wagens fährt mit dem Wagen.
function weiterAufWeg(s,m,p,ziel){
 let gefunden,abstand=Infinity
 for(const {w} of m.wegachsen?.(p.x,p.z)??m.boden(p.x,p.z)){
  if(!w)continue
  const {a,b}=w,u=fortschritt(w,p.x,p.z),L=len(a,b)
  if(L<12||u*L<2.5||(1-u)*L<2.5)continue
  const d=Math.hypot(a.x+(b.x-a.x)*u-p.x,a.z+(b.z-a.z)*u-p.z,3*(a.y+(b.y-a.y)*u-p.y))
  if(d>w.w/2||d>=abstand)continue
  gefunden=w;abstand=d
 }
 if(!gefunden)return null
 const a=m.points[gefunden.a.i],b=m.points[gefunden.b.i]
 const nachA=weg(s,a,ziel),nachB=weg(s,b,ziel)
 if(!nachA.length||!nachB.length)return null
 if(len(nachA[0],b)<.03)return b
 if(len(nachB[0],a)<.03)return a
 const laenge=(p,route)=>route.reduce((sum,t,i)=>sum+len(i?route[i-1]:p,t),0)
 return laenge(a,nachA)<laenge(b,nachB)?a:b
}
const guides=new WeakMap()
export function aufgabe(s){
 if(unbewaffnet(s)){
  if(!s.sw.auftakt.nei)return ['Zürich · 22.15 Uhr',null,'Zürich · 22.15 Uhr']
  let q=guides.get(s)
  if(!q||s.t>q.t+.24||len(s.p,q.p)>.58){
   const wegpunkt=weg(s,s.p,karte(s.op).nodes.Schlafzimmer).find(v=>dist(v,s.p)>1.65)
   q={t:s.t,p:punkt(s.p),wegpunkt}
   guides.set(s,q)
  }
  const ziel=q.wegpunkt
  return [zieltext,ziel?[ziel.x,ziel.y+1.05,ziel.z]:[koffer.x,koffer.y,koffer.z],zieltext]
 }
 const m=karte(s.op),sw=s.sw,p=s.p
 const [ziel,auftrag]=m.n===13?richtung(s,m):[m.n===8?reduitZiel(m,s):pflicht(m,sw)]
 if(m.n===1&&!sw.evidence&&dist(p,m.exit)<12){
  const b=m.props.find(q=>q.type==='ausgabe')
  return ['R17 am Lieferwagen finden',[b.x,b.y-b.h/2+1.73,b.z-.67],'R17 am Lieferwagen finden']
 }
 if(auftrag&&ziel.z<-40)return [auftrag,[ziel.x,ziel.y+1.25,ziel.z],auftrag]
 if(m.n===3&&sw.seat){
  const ziel=sw.seat==='car1'?'Raststätte · Tunnel oder Ufer':'Villa Meggen · Dorf oder Mosterei'
  return [ziel,null,ziel]
 }
 if(sw.seat==='ac')return [flugauftrag(s).auftrag,null]
 if(sw.seat==='heli'&&sw.ride.paveVersion===3){
  const v=sw.ride.flotte.find(q=>q.id==='heli'),t=v.pave.zeit
  const lebt=id=>sw.konvoi.some(q=>q.id==='swiss06/'+id&&q.hp>0&&!q.defekt&&!q.escaped)
  const auftrag=v.state==='halt'?'Aussteigen · zum Werfttor':
   t<40?'Wachboote abfangen':t<80?lebt('begleitheli')?'Kran · Begleitheli abfangen':'Verladung am Kran':
   t<112?lebt('rampe')?'Lastwagen an der Rampe stoppen':'Pier · Ausfahrt prüfen':
   t<141?'Seearm · Durchfahrt sichern':
   t<184?lebt('transportheli')?'Werft · Landung verhindern':'Werkstatt · Gepanzerte abfangen':
   t<212?lebt('rampe')?'Dienstweg · Lastwagen abfangen':'Werft · Ausfahrt sichern':
   lebt('R2')?'Fähre vor dem Kai stoppen':lebt('boot3')?'Letztes Boot abfangen':'Landefeld sichern'
  return [auftrag,null]
 }
 if(sw.seat)return [({heli:'Bordgeschütz · Transport verfolgen',gondel:'Bergstation',tank:'Unterführung oder Ostring',lift:'Lift'})[sw.seat]||'Aussteigen',null]
 let q=guides.get(s)
 if(!q||q.ziel!==ziel||s.t>q.t+.26||len(p,q.p)>1.3){
  const list=weg(s,p,ziel)
  const einstieg=m.n!==1&&sw.phase===1&&len(p,m.start)<3.4?m.guides[0][1]:null
  const ufer=m.n===12&&p.y<2&&Math.abs(p.z-m.start.z)<4.1?m.nodes.Uferlift:null
  const ausfahrt=ufer||einstieg||weiterAufWeg(s,m,p,ziel)
  // Im langen Verbindungsgang darf der Kompass nicht bis zur Mitte
  // zurück zum bereits verlassenen Raum zeigen.
  if(list.length>1){
   const [a,b]=list,ab=len(a,b),ap=len(a,p),bp=len(b,p)
   if(ap+bp<ab+1.8&&bp<ab)list.shift()
  }
  const next=ausfahrt||list.find(t=>len(t,p)>2.55)||ziel
  const ort=naechster(m,next),name=ort.anzeige||ort.name||m.doors[ort.door]?.name||ziel.name
  q={ziel,t:s.t,p:punkt(p),name,next};guides.set(s,q)
 }
 if(m.n===4&&!sw.evidence){
  const bild=villenmotiv(s,m,false)
  if(bild)return ['Aufnahme ansehen · '+bild.raum,[bild.x,bild.y,bild.z],'Aufnahme ansehen']
 }
 if(m.n===8&&!sw.evidence)for(const k of ['Regie','Schnittplatz','Filmarchiv']){
  const o=m.nodes[k]
  if(Math.abs(p.y-o.y)>1.3||dist(p,o)>Math.max(3.1,Math.min(7,o.w*.44)))continue
  const bild=filmziel(s,m,k,false)
  if(bild)return ['Aufnahme ansehen · '+k,[bild.x,bild.y,bild.z],'Aufnahme ansehen']
 }
 if(auftrag)return [auftrag,[q.next.x,q.next.y+1.14,q.next.z],sw.phase<3||sw.phase===6?q.name:auftrag]
 if(m.n===8)return reduitHinweis(m,s,ziel,q)
 if(m.n===2&&!sw.connected)return klotenZiel(s,m,q)
 if(m.n===3&&!sw.passed.car2){
  const text=sw.passed.car1?'Gelber Werkstattwagen · Villa Meggen':'Zum Geländewagen · Raststätte'
  return [text,[q.next.x,q.next.y+1.14,q.next.z],q.name||text]
 }
 const text=sw.connected&&sw.signal<1&&[5,12].includes(m.n)?
  (sw.unterbruch?'Kontakt am Sender lösen':'Sendung '+Math.min(3,Math.floor(sw.signal*3)+1)+'/3 · '+Math.floor(sw.signal*100)+' %'):
  (ziel===m.exit?m.exit.name:hinweise[m.n])
 const kompakt=sw.connected&&sw.signal<1&&[5,12].includes(m.n)?
  (sw.unterbruch?'Sender freihalten':'Sendung '+Math.floor(sw.signal*100)+' %'):q.name
 return [text+(q.name&&q.name!==text?' · '+q.name:''),[q.next.x,q.next.y+1.14,q.next.z],kompakt]
}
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
  if(sw.n!==3)emit({type:'hint',text:'Kontrollpunkt · '+sw.rows[phase-1].name,duration:2.4})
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
function filmziel(s,m,name,sehen){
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
 const obj=({8:['Regie','Schnittplatz','Filmarchiv'],11:['Requisite','Kulissenbau']})[m.n]
 if(!obj)return
 for(const k of obj){
  const p=N[k]
  if(!p||Math.abs(s.p.y-p.y)>1.3||dist(p,s.p)>Math.max(3.1,Math.min(7,(p.w||7)*.44)))continue
  if(m.n===8){
   if(!filmziel(s,m,k,true))continue
  }else if(!clear(s,eyes(s.p),{x:p.x,y:p.y+1.32,z:p.z},.21))continue
  sw.evidence=true
  emit({type:'hint',text:({8:'Machtübergabe in Bern · Kopie gesichert',11:'Original und Nachbau gesichert'})[m.n],duration:4})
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
 if(m.n===1&&sw.tram>.86&&Math.hypot(p.x-20.5,p.z-167)<36)sw.ansageAb??=s.t
 const zone=untergrund(m,p.x,p.z,p.y,true)
 if(!sw.seat&&zone&&Math.abs(zone.y-p.y)<1.25){
  const ph=zone.phase
  if(!(m.n===10&&ph>=4&&!sw.passed.ac)&&!(m.n===9&&ph>=5&&!sw.passed.heli)&&
     !(m.n===4&&ph===6&&!sw.evidence)&&!([5,12].includes(m.n)&&ph>=5&&!sw.connected))
   abschnitt(s,ph,emit,zone.name||m.sections[ph-1])
 }
 abschnitt(s,sw.reached,emit,'Fahrt')
 beleg(s,m,emit)
 if(m.n===1&&!sw.evidence){lieferzeichen(s,m,emit);return}
 if(m.n===1&&r17Lesen(s))return
 if(sw.connected&&sw.signal<1&&[5,12].includes(m.n)){
  const pos=schaltpunkt(m)
  abschnitt(s,5,emit,'Kamera angeschlossen')
  senderSchritt(s,pos,emit)
  if(!sw.unterbruch&&!gefahr(s,pos))sw.signal=1
  else if(!sw.unterbruch)sw.signal=Math.min(1,sw.signal+dt/(m.n===5?65:70))
  if(sw.signal===1){sw.sendestart=s.t;sound(emit,'camera');emit({type:'hint',text:m.n===5?'Die Spur wird vom Pass überlagert. Zum Seehangar!':'Die Aufnahme ist auf Sendung. Zur Dachterrasse!',duration:4})}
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

import {clamp,dist,face,len,vec,add,wall,sound,clear,ground} from './space.js'
import {floorAt} from './layout.js'
import {wachbetrieb} from './trainingsart.js'
import {koerper,kapsel,volumen} from './impact-pose.js'
import {gewicht52,vorbereiten52,bewegen52,stuetzen52,gleiten52,pruefeHalt52} from './sturz52.js'
import {sturzart,bewegung51,fallarten51} from './sturz51.js'
import {nachwunde52,druckwunde53} from './impact-wunden.js'
import {nachbrand53} from './wirkung.js'
import {profile} from './impact-profile.js'
import {ruhePose,gelenke,radien,mitte,ort,ruhepunkt,ruheWerte,ergaenzen} from './impact-gelenke.js'
import {beugen55} from './gelenke55.js'
import {front55,schieben55} from './fahrkontakt55.js'
import {auflage,kontakt,hang,kippen55,tischkontakt52,koerperKontakt53,aufHolm54} from './impact-kontakt.js'
import {verlust51,abtrennen,teileStoss,pruefeTeile,losesTeil52,anstossen52} from './impact-teile.js'
export {verlust51,abtrennen,dropGun,weaponStep} from './impact-teile.js'
export {ruhePose} from './impact-gelenke.js'

export const fallBudget=6
// Nur die Auflösung bereits gefallener Körper ändern. Der Spielstand
// bleibt unabhängig vom lokalen Grafikprofil und auf jedem Gerät lesbar.
const fallGrenze=new WeakMap(),feder54=new WeakMap()
export function fallProfil(s,o){
 feder54.set(s,o.motion?0:clamp(o.nachfedern54??1))
 fallGrenze.set(s,o.physik==='einfach'?1:o.physik!=='voll'&&(o.low||o.mobile)?3:fallBudget)
}
const knoten=(p,vx=0,vy=0,vz=0)=>({...ort(p),vx,vy,vz})
const achsen=['x','y','z']
const koerperteil=[null,null,null,'head',null,null,'armL','armR','legL','legR','armL','armR','legL','legR']
const frisch=(s,e)=>e.dead>=0&&s.t-e.dead<=.08&&e.kind!=='boss'&&wachbetrieb(s)&&e.fallStyle&&!e.verschüttet&&!e.board

// Die Nähe entscheidet zuerst. Eine bereits laufende Bewegung erhält
// einen kleinen Vorsprung, damit die letzte Budgetstelle nicht flackert.
export function fallAuswahl(s){
 const kandidaten=[]
 for(const e of s.enemies){
  if(e.hp>0||e.verschüttet||e.board)continue
  const b=e.bodyFall
  if(b?!(b.nodes||b.simple):!frisch(s,e))continue
  const wert=len(s.p,e)-Math.min(b?.strength??e.push??0,10)*.43-(b?.nodes?1.4:0)
  kandidaten.push({e,wert})
 }
 kandidaten.sort((a,b)=>a.wert-b.wert||a.e.id-b.e.id)
 return new Set(kandidaten.slice(0,fallGrenze.get(s)??fallBudget).map(q=>q.e))
}
function punktAufWeg(s,from,to,r){
 const d=len(from,to)
 if(d<.01)return to
 const v={x:(to.x-from.x)/d,y:(to.y-from.y)/d,z:(to.z-from.z)/d},h=wall(s,from,v,d+r)
 return h.body?add(from,v,Math.max(0,h.d-r)):to
}

// Unmittelbar beim Tod wird die Haltung gesichert. Die Projektilzeit kann
// der Weltzeit voraus sein. Bis zum nächsten Weltschritt bleibt sie stehen.
export function fallUebergabe(s,e,pose=koerper(e,s.t),info={}){
 if(e.bodyFall||e.hp>0||!frisch(s,e))return
 verlust51(s,e,pose,info,info.pressure)
 const push=clamp(e.push||0,0,11),a=vec(e.fall??e.yaw)
 const last=e.impact?.last,at=last?.point||pose.chest
 const step=vec(e.travelYaw??e.yaw),walk=clamp(info.walk||e.walk||0,0,4)
 const low=(pose.low||0)>.47,limp=e.zone==='leg'&&!low
 const feet=mitte(pose.footL,pose.footR)
 feet.y=Math.max(feet.y,e.y+radien[0])
 const b=e.bodyFall={art:sturzart(s,e,pose,info,push),arc:0,yaw:e.fall??e.yaw,roll:0,fold:0,still:0,time:s.t,
  start:s.t,strength:push,air:false}
 vorbereiten52(s,e,b,pose,info)
 // Beim langsamen Zusammensinken fangen die Hände die Restenergie ab.
 if(b.stuetz52?.art==='sinken')b.abgefedert54=true
 const gewicht=gewicht52(s,e)
 // Die Höhe des Treffers bestimmt das Kippen, der seitliche Hebel die
 // entgegengesetzte Drehung der Schultern. Ein liegendes Ziel rutscht.
 const twist=clamp(((at.z-pose.hip.z)*a.x-(at.x-pose.hip.x)*a.z)*push*2.7,-7,7)
 const hoehe=clamp(at.y-pose.hip.y,-.7,.92)
 const speed=low?[.83,.96,1]:limp?[1.24,.66,.34]:[.21,.73,1]
 // Sprengdruck und ein äusserer Schub können von unten heben. Der direkte Geschosstreffer
 // schiebt nach hinten und belastet zuerst die Füsse.
 const druck=info.explosive||info.pressure>0||!info.id&&!last
 const sprunghoehe=push>=5.85&&!low&&druck?clamp(6.86+(push-6)*.29,6.7,8.3):push*.13
 const n=gelenke.map((name,i)=>{
  const j=i===0||i===8||i===9?0:i===1||i>=12?1:2
  const p=i===0?feet:i<=2?pose[name]:punktAufWeg(s,j===2?pose.chest:pose.hip,pose[name],radien[i])
  const k=(push*(speed[j]+(low?0:.23*(j-1)*hoehe))+
   (j!==2||low?0:e.electricAt===e.dead?.44:e.ko?1.5:1.02))/gewicht
  const lift=(sprunghoehe+(last?.dir?.y||0)*push*.46)/gewicht
  return knoten(p,a.x*k+step.x*walk+twist*(p.z-pose.hip.z),
   (e.vy||0)+lift,a.z*k+step.z*walk-twist*(p.x-pose.hip.x))
 })
 // Für die erste Auswahl wird nur die kompakte Lage und der Schwung der
 // drei Hauptkontakte gehalten. Es sind nie mehr als sechs volle Sätze aktiv.
 b.simple=n.slice(0,3);b.rest=ruheWerte(e,n)
 b.twist=twist
 e.push=e.vy=0
 kennwerte(e,b,b.simple)
}
function kennwerte(e,b,n){
 const [feet,hip,top]=n,d=dist(feet,top)
 b.arc=clamp(Math.atan2(d,top.y-feet.y),0,2.5)
 b.fold=clamp((len(feet,hip)+len(hip,top)-len(feet,top))*3.7)
 if(d>.045)b.yaw=face(feet,top)
}

function distanz(a,b,lo,hi=lo,faktor=.5){
 const d=len(a,b)||.0001,f=1-clamp(d,lo,hi)/d
 if(!f)return
 const dx=(a.x-b.x)*f,dy=(a.y-b.y)*f,dz=(a.z-b.z)*f
 a.x-=dx*faktor;a.y-=dy*faktor;a.z-=dz*faktor
 b.x+=dx*(1-faktor);b.y+=dy*(1-faktor);b.z+=dz*(1-faktor)
}
function begrenzen(n,limp,fehlt,schnitt,knick=0){
 const [feet,hip,top,head,l,r]=n
 for(let i=0;i<3;i++){
  distanz(feet,hip,.67-.235*knick,.805)
  distanz(hip,top,.344,.406)
  distanz(feet,top,(limp?.75:.949)-.218*knick,1.19)
  if(!head)continue
  // Die Abstände an beiden Seiten des Dreiecks halten den Kopf oberhalb
  // des Schultergürtels. Die Extremitäten ziehen den Rumpf nur leicht.
  distanz(top,head,.328,.436,fehlt?.head?0:.08)
  distanz(hip,head,.65,.845,fehlt?.head?0:.035)
  distanz(l,r,.401,.477)
  for(const side of [0,1]){
   const shoulder=n[4+side],hand=n[6+side],foot=n[8+side],elbow=n[10+side],knee=n[12+side]
   distanz(top,shoulder,.207,.268,.05);distanz(hip,shoulder,.441,.553,.045)
   distanz(shoulder,head,.33,.451,fehlt?.head?0:.46)
   const arm=side?'armR':'armL',leg=side?'legR':'legL'
   if(!fehlt?.[arm]||schnitt?.[arm]==='hand'){
    distanz(shoulder,elbow,.283,.349,.07);distanz(elbow,hand,.238,.35)
    distanz(shoulder,hand,.228,.646,.046);distanz(hip,hand,.233,1.11,.03)
   }else{
    // Die Ersatzsilhouette übt keinen Zug aus und löst keine Kontakte aus.
    if(schnitt?.[arm]==='forearm')distanz(shoulder,elbow,.283,.349,.07)
    else Object.assign(elbow,mitte(shoulder,hip))
    Object.assign(hand,ort(hip))
   }
   if(!fehlt?.[leg]||schnitt?.[leg]==='foot'){
    distanz(feet,foot,.11,.295,.06)
    distanz(hip,knee,.366,.479,.05);distanz(knee,foot,.317,.433)
    distanz(hip,foot,.616-.23*knick,.885,.06)
   }else{
    if(schnitt?.[leg]==='shin')distanz(hip,knee,.366,.479,.05)
    else Object.assign(knee,mitte(hip,feet))
    Object.assign(foot,ort(feet))
   }
  }
  if(!fehlt?.legL&&!fehlt?.legR){
   distanz(n[8],n[9],.188,.523)
   distanz(n[12],n[13],.182,.552)
  }
 }
}
function erweitern(e,b){
 const n=b.simple
 const pose=b.rest?gelenke.map((_,i)=>ruhepunkt(e,b.rest,i)):ergaenzen(e,n)
 const twist=b.twist||0
 return n.concat(pose.slice(3).map((p,i)=>{
  const q=i===5||i===6?n[0]:i>=9?n[1]:n[2]
  return knoten(p,q.vx+twist*(p.z-q.z),q.vy,q.vz-twist*(p.x-q.x))
 }))
}
// Erst an der endgültigen Auflage färbt sich der Boden. Eine erneute
// Druckwelle bewegt den Körper, lässt die erste Spur aber auf ihrem Deck.
function bodenspur(s,e,p){
 const w=e.impact,h=w?.last
 if(!h?.lethal||w.lache||e.ko||h.at!==e.dead||h.load==='soft'||h.material!=='body')return
 const {x,z}=p,y=floorAt(x,z,p.y+.02,s)
 if(!Number.isFinite(y)||p.y-y>.44||p.y-y<.06||!clear(s,p,{x,y:y+.025,z}))return
 // Auf einer Stufenkante verkleinern, niemals über den Rand drucken.
 const groesse=h.headBreak?1.34:h.sever?1.18:.72+.30*clamp(h.impulse/6)
 for(let d=groesse;d>=.26;d*=.57){
  let passt=true
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4
   if(Math.abs(floorAt(x+d*.46*Math.cos(a),z+d*.46*Math.sin(a),y+.04,s)-y)>.035){
    passt=false;break
   }
  }
  if(passt){w.lache={x,y,z,at:s.t,d};return}
 }
}
function schlaf(e,b,n){
 b.rest=ruheWerte(e,n.length===3?ergaenzen(e,n):n)
 delete b.nodes;delete b.simple;delete b.stop;delete b.twist;delete b.stuetz52
 b.air=false
}
// Bei einer zerstörten Tischplatte genügt die Prüfung derjenigen Kontakte,
// die tatsächlich getragen haben. Auf stabilem Boden entfällt sie ganz.
function unterlage(s,e,b){
 if(!b.support)return false
 for(let i=0;i<3;i++)if(b.support&(1<<i)&&!auflage(s,ruhepunkt(e,b.rest,i),radien[i]))return true
 return false
}
function wecken(s,e,b){
 if(!b.nodes&&!b.simple)b.simple=[0,1,2].map(i=>knoten(ruhepunkt(e,b.rest,i)))
 b.time=b.start=s.t;b.still=0;b.landed=false;b.air=false
 delete b.support;delete b.stop;delete b.nach;delete b.prall;delete b.stuetz52
 return b.nodes||b.simple
}
function alteLage(e,b){
 // Speicherstände des früheren Dreipunktmodells enthalten nach der Ruhe
 // noch Fallwinkel und Fussort. Daraus genau diese Lage rekonstruieren.
 const axis=vec(b.yaw,Math.PI/2-b.arc),f={x:e.x,y:e.y+radien[0],z:e.z}
 const n=[f,add(f,axis,.73),add(f,axis,1.15)].map(p=>knoten(p))
 return ruheWerte(e,ergaenzen(e,n))
}

// Die Spur wurde bereits gegen lebende Ziele und Deckung geprüft. Ein
// Nachtreffer ist rein visuell und verbraucht die fliegende Kugel nicht.
const kontaktKnoten={head:3,chest:2,abdomen:1,armL:10,armR:11,legL:12,legR:13}
function lokal(n,i,v,k){
 const p=n[i]
 p.vx=clamp(p.vx+v.x*k,-17,17)
 p.vy=clamp(p.vy+k*(.62+v.y*.42),-17,10)
 p.vz=clamp(p.vz+v.z*k,-17,17)
}
export function nachstoss(s,start,v,limit,a,emit,born=s.t){
 const id=a.id,profil=profile[a.load==='slug'?'slug':id]
 if(!(limit>0)||a.thermal||a.explosive||s.duel||!wachbetrieb(s)||s.rules?.includes('friedlich')||
   (!profil&&id!=='harpoon')||id==='javelin'||id==='hornisse'||a.load==='soft'||a.load==='explosive')return
 let ziel,pose,zone,grade,teil,d=limit
 for(const e of s.enemies){
  const b=e.bodyFall
  if(e.hp||!b||e.dead<0||e.dead+.04>=born||b.nachAt>s.t-.075||e.ko||e.board||e.verschüttet||
     e.resigned||e.escaped||e.drillAbsent||e.kind==='boss')continue
  if(e.parts){
   const q=losesTeil52(s,e,start,v,d)
   if(q){d=q.d;ziel=e;zone=q.zone;teil=q}
  }
  const x=e.x-start.x,y=e.y-start.y,z=e.z-start.z,t=clamp(x*v.x+y*v.y+z*v.z,0,d)
  if((x-t*v.x)**2+(y-t*v.y)**2+(z-t*v.z)**2>2.5**2)continue
  const p=ruhePose(e)||ruhePose({...e,bodyFall:{...b,rest:alteLage(e,b)}})
  volumen(p,(name,lo,hi,r)=>{
   const hit=kapsel(lo,hi,r,start,v,d)
   if(hit){d=hit.d;ziel=e;pose=p;zone=name;grade=hit.grade;teil=null}
  },e.impact)
 }
 if(!ziel)return
 const at=add(start,v,d)
 if(!clear(s,start,at,.001))return
 const weight=clamp(((profil?.stress||68)+(a.damage||0)*.45)/89,.48,3.25)
 const ereignis={type:'nachstoss',id,target:ziel.id,generation:ziel.generation||0,at,velocity:ort(v),
  weight,bodyZone:zone,load:a.load,dir:Math.atan2(v.x,-v.z)}
 if(teil){
  anstossen52(s,ziel,teil,v,weight)
  emit({...ereignis,losesTeil52:true,detail:teil.key.slice(5)||ziel.impact?.schnitt52?.[zone]})
  return ziel
 }
 const b=ziel.bodyFall
 if(!b.nodes&&!b.simple&&!b.rest)b.rest=alteLage(ziel,b)
 const n=wecken(s,ziel,b)
 b.nachAt=s.t
 const i=kontaktKnoten[zone],kern=i>=12?0:i===1?1:2
 const wunde=nachwunde52(s,ziel,pose,zone,at,v,a,grade)
 if(a.load==='fire'||a.load==='dragon')nachbrand53(s,ziel,zone,a,at,emit)
 if(wunde?.abtrennen)abtrennen(s,ziel,zone,v,weight+1.6,pose)
 if(wunde?.helmAb)abtrennen(s,ziel,'helmet',v,weight+1.2,pose)
 b.strength=weight
 lokal(n,kern,v,weight*(kern===i?1:.57))
 lokal(n,kern===1?2:1,v,weight*.26)
 if(i!==kern){
  if(n.length>3)lokal(n,i,v,weight*1.33)
  else b.nach={i,...ort(v)}
 }
 emit({...ereignis,...wunde})
 return ziel
}

// Vor dem ersten Schaden und vor dem Bruch aufrufen. Hier werden weder
// Treffer noch Beute gebucht. Bereits gelöste Teile prüfen ihre eigene Sicht.
export function druckstoss(s,src,reach,power){
 if(!(power>0&&reach>0)||!wachbetrieb(s))return
 for(const e of s.enemies){
  if(e.ko||e.board||e.verschüttet||e.resigned||e.escaped||e.kind==='boss')continue
  if(e.drop||e.sideDrop||e.parts||e.zeug51)teileStoss(s,e,src,reach,power)
  if(e.hp>0||e.dead<0||len(src,e)>reach+2.45)continue
  let b=e.bodyFall
  if(!b&&!e.fallStyle)continue
  if(!b)b={yaw:e.fall??e.yaw,arc:1.55,roll:0,fold:0}
  const kn=b.nodes||b.simple
  const alt=kn?null:b.rest||alteLage(e,b)
  const ziele=[]
  for(let i=0;i<3;i++){
   const q=kn?kn[i]:ruhepunkt(e,alt,i),d=len(src,q)
   if(d<reach&&clear(s,src,q,.001))ziele.push({q,d,i})
  }
  if(!ziele.length)continue
  if(alt)b.rest=alt
  e.bodyFall=b
  // Auch eine spätere, ausreichend nahe Druckwelle kann eine noch
  // befestigte Tasche lösen. Bereits fliegende Teile erhielten ihren
  // eigenen, auf Sicht geprüften Impuls oben in teileStoss.
  const mitte=ziele.filter(z=>z.i===1||z.i===2).sort((a,b)=>a.d-b.d)[0]
  if(mitte){
   const {q,d}=mitte,staerke=power*(1-d/reach)
   if(staerke>2){
    const velocity={x:(q.x-src.x)/(d||1),y:(q.y-src.y)/(d||1),z:(q.z-src.z)/(d||1)}
    const pose=ruhePose(e)
    verlust51(s,e,pose,{explosive:true,velocity},staerke*10)
    // Explosivschrot kann die laufende Garbe bereits vor der Welle
    // gewertet haben. Nur ein späterer, eigener Impuls zählt als Nachtreffer.
    if(s.t>e.dead+.04)druckwunde53(s,e,pose,mitte.i===1?'abdomen':'chest',q,velocity,staerke)
   }
  }
  const n=wecken(s,e,b)
  delete b.abgefedert54
  b.strength=clamp(power,0,11)
  for(const {q,d,i} of ziele){
   const force=clamp(power*(1-d/reach)/gewicht52(s,e),0,11),norm=dist(src,q)||1
   const dx=(q.x-src.x)/norm,dz=(q.z-src.z)/norm
   const lift=clamp((q.y-src.y)/(d||1)*.48+.49,.14,1)
   for(let j=0;j<n.length;j++){
    if((j===0||j===8||j===9?0:j===1||j>=12?1:2)!==i)continue
    const p=n[j]
    p.vx=clamp(p.vx+dx*force,-17,17);p.vz=clamp(p.vz+dz*force,-17,17)
    p.vy=clamp(p.vy+lift*force,-17,10)
   }
  }
 }
}

const gelenkzug54=[[2,3],[4,10],[5,11],[10,6],[11,7],[1,12],[1,13],[12,8],[13,9]]
export function bodyStep(s,e,dt,emit,allow=true){
 if(dt<=0)return !!e.bodyFall
 if(!e.bodyFall)fallUebergabe(s,e)
 const b=e.bodyFall
 if(!b)return false
 const fahrzeug=front55(s,e,b,dt)
 if(!b.nodes&&!b.simple){
  if(!fahrzeug&&!unterlage(s,e,b))return true
  wecken(s,e,b)
 }
 if(b.nodes&&(!allow||b.nodes.length===3)){
  b.simple=b.nodes.slice(0,3)
  delete b.nodes
 }
 if(allow&&b.simple){
  b.nodes=erweitern(e,b)
  delete b.simple
 }
 delete b.rest;delete b.twist
 const n=b.nodes||b.simple
 if(b.nach&&b.nodes)lokal(n,b.nach.i,b.nach,b.strength*1.33)
 delete b.nach
 b.start??=e.dead
 const age=s.t-b.start
 // Beim Taser erfolgt die Spannung vor dem einmaligen Einknicken.
 if(e.electricAt===e.dead&&s.t-e.dead<.115){
  b.time=s.t;b.air=false;b.arc=.026*Math.abs(Math.sin((s.t-e.dead)*108));return true
 }
 const pause=b.stuetz52?.art==='sinken'?b.stuetz52.dauer:0
 bewegung51(e,b,n,s.t-e.dead-pause,dt)
 const knick=bewegen52(s,e,b,n,age,dt)
 const [feet,hip,top]=n,was=n.map(ort)
 const masse=gewicht52(s,e)
 if(fahrzeug){
  schieben55(n,fahrzeug,masse)
  if(!b.prall&&emit){
   b.prall=true
   sound(emit,'anprall51',ort(fahrzeug.p),{art:'fahrzeug',surface:'metal',speed:fahrzeug.geschw,target:e.id})
  }
 }
 if(age<2.2)koerperKontakt53(s,e,n,dt,masse)
 // Geschwindigkeiten längs der Gelenke dämpfen, freie Drehung erhalten.
 // Die vorhandenen Längengrenzen sichern auch den vereinfachten Sturz.
 if(n.length===14&&!b.abgefedert54&&age<1.7)for(const [a,c] of gelenkzug54){
  if(e.impact?.missing?.[koerperteil[a]]||e.impact?.missing?.[koerperteil[c]])continue
  const u=n[a],v=n[c],x=v.x-u.x,y=v.y-u.y,z=v.z-u.z
  const rel=(v.vx-u.vx)*x+(v.vy-u.vy)*y+(v.vz-u.vz)*z
  const f=clamp(rel*Math.min(.29,dt*6.4)/(x*x+y*y+z*z+.001),-2,2)
  u.vx+=x*f;u.vy+=y*f;u.vz+=z*f
  v.vx-=x*f;v.vy-=y*f;v.vz-=z*f
 }
 for(const p of n){
  p.vy=Math.max(-17,p.vy-17.6*dt)
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt
 }
 const fehlt=e.impact?.missing,schnitt=e.impact?.schnitt52
 begrenzen(n,e.zone==='leg',fehlt,schnitt,knick)
 beugen55(e,n,was,age)
 const prall=!b.prall&&emit&&age<1.65?{art0:b.art,speed:1.5}:null
 let speed=0,contacts=0,support=0
 for(let i=0;i<n.length;i++){
  const p=n[i],old=was[i],r=radien[i]
  if(b.stop){
   const w=b.stop,k=(p.x-w.x)*w.dx+(p.z-w.z)*w.dz
   if(k>0){p.x-=k*w.dx;p.z-=k*w.dz}
  }
  if(fehlt?.[koerperteil[i]]){
   const rest=schnitt?.[koerperteil[i]]
   if(!rest||i<10&&(rest==='forearm'||rest==='shin')){p.vx=p.vy=p.vz=0;continue}
  }
  const vorherVy=p.vy
  let land=kontakt(s,ort(old),p,r,i<=2,i<=5?emit:null,i<=5?prall:null,fahrzeug?.id)
  if(!land&&i<8&&(b.art==='holm'||b.art==='ueberwurf')&&aufHolm54(s,p,old,r)){
   land=true
   if(i===1&&age<1.6)kippen55(n,dt,masse)
  }
  if(b.stuetz52?.art==='moebel')
   land=tischkontakt52(s,b.stuetz52,p,r,land,i<=2?prall:null)
  if(land&&i<3){
   if(prall&&(b.art==='stufe'||b.art==='treppe')&&-p.vy>prall.speed){
    prall.speed=-p.vy;prall.art='stufe';prall.surface=ground(p,s);prall.pos=ort(p)
   }
   if(p.vy<-(e.ko?5.3:3.85)&&!b.landed){
    sound(emit,'punch',ort(p),{surface:ground(p,s),fallSpeed:-p.vy,target:e.id})
    b.landed=true
   }
   contacts++
   if(p.y-r>.065)support|=1<<i
  }
  const handkontakt=(i===6||i===7)&&b.stuetz52?.hand&&b.stuetz52.gegriffen==null
  const tempo=handkontakt?Math.hypot(p.vx,p.vy,p.vz):0
  const damping=Math.exp(-dt*(land?(b.reibung52??9.3):i<3?.87:2.7))
  for(const k of achsen)p['v'+k]=clamp((p[k]-old[k])/dt,-17,17)*damping
  // Beim Freistellen der Tischkante korrigiert der Radius den Ort.
  // Diese Korrektur darf keinen zweiten Sprungimpuls erzeugen.
  if(land&&b.stuetz52?.art==='moebel')p.vy=Math.min(p.vy,Math.max(0,vorherVy))
  if(land&&!b.abgefedert54&&age<1.7&&vorherVy<-2.25&&!handkontakt&&b.stuetz52?.art!=='moebel'){
   const belag=ground(p,s)
   const haerte=['paper','filz','snow','earth'].includes(belag)?.34:belag==='metal'?1:.75
   const rueckgabe=(i<3?.085:i===3?.11:.18)*haerte*(feder54.get(s)??1)
   p.vy=Math.max(p.vy,Math.min(i<3?.67:1.36,-vorherVy*rueckgabe/masse))
   if(i<3&&(b.art==='stufe'||b.art==='treppe')){
    // Das jeweils freie Knie geht dem Aufprall am nächsten Absatz
    // voraus, die Unterarme bremsen die Drehung um die Körperachse.
    if(n.length===14){
     const seite=(Math.round(age*7)+e.id)%2,k=Math.min(.73,-vorherVy*.145)
     if(!fehlt?.[koerperteil[12+seite]])n[12+seite].vy+=k
     if(!fehlt?.[koerperteil[7-seite]])n[7-seite].vy-=k*.55
    }
    // Ein harter Absatz überträgt einen Teil des Drehimpulses zum Oberkörper.
    const d=vec(b.yaw),stoss=Math.min(.46,-vorherVy*.064)*haerte
    top.vx=clamp(top.vx+d.x*stoss,-17,17);top.vz=clamp(top.vz+d.z*stoss,-17,17)
   }
  }
  if(handkontakt)stuetzen52(s,e,b,n,i,age,land,tempo,emit)
  if(land&&i<3)hang(s,p,p.y-r,dt)
  if(i<3)speed=Math.max(speed,Math.hypot(p.vx,p.vy,p.vz))
 }
 gleiten52(e,b,n,age,prall,emit)
 if(prall?.pos){
  b.prall=true
  sound(emit,'anprall51',prall.pos,{art:prall.art,surface:prall.surface,speed:prall.speed,target:e.id})
 }
 if(age>=pause&&contacts&&dist(feet,top)<.76&&top.y-feet.y>.63){
  const a=vec((e.fall??e.yaw)+(age>.37?(e.direction||1)*1.34:0))
  top.vx+=a.x*16*dt;top.vz+=a.z*16*dt
 }
 kennwerte(e,b,n)
 const descent=Math.max(0,e.y-(feet.y-radien[0]))
 if(descent&&contacts&&age>.23)b.roll=clamp(b.roll+(e.direction||1)*descent*2.64,-7.1,7.1)
 e.x=feet.x;e.y=feet.y-radien[0];e.z=feet.z
 b.time=s.t;b.still=contacts>=2&&speed<.23&&b.arc>.92?b.still+dt:0
 b.air=!contacts
 if(!fahrzeug&&(b.still>.14||age>2.65&&contacts>=2||age>4.15&&contacts)){
  if(support)b.support=support
  bodenspur(s,e,top)
  schlaf(e,b,n)
 }
 return true
}

const values=(o,fields,max)=>o&&fields.every(k=>Number.isFinite(o[k])&&Math.abs(o[k])<max)
export function validateFalls(s,e){
 if(!pruefeTeile(s,e))return false
 const b=e.bodyFall
 if(b==null)return true
 if(!values(b,['arc','yaw','roll','fold','time','still'],1e8)||e.hp>0||e.dead<0||b.arc<0||b.arc>2.5||
  b.fold<0||b.fold>1||b.still<0||b.stop&&!values(b.stop,['x','z','dx','dz'],s.sw?8010:256)||
  b.time>s.t+.002||b.time<0||typeof b.air!=='boolean'||b.landed!=null&&typeof b.landed!=='boolean'||
  b.start!=null&&(!Number.isFinite(b.start)||b.start<e.dead||b.start>b.time+.002)||
  b.strength!=null&&(!Number.isFinite(b.strength)||b.strength<0||b.strength>11)||
  b.twist!=null&&(!b.simple||!Number.isFinite(b.twist)||Math.abs(b.twist)>7))return false
 if(!pruefeHalt52(s,b))return false
 if(b.prall!=null&&typeof b.prall!=='boolean')return false
 if(b.art!=null&&!fallarten51.includes(b.art))return false
 if(b.nachAt!=null&&(!Number.isFinite(b.nachAt)||b.nachAt<e.dead||b.nachAt>s.t+.002))return false
 if(b.nach!=null&&(!b.simple||b.nachAt==null||!b.strength||!values(b.nach,achsen,1.001)||
    ![3,10,11,12,13].includes(b.nach.i)))return false
 if(b.support!=null&&(!b.rest||b.nodes||b.simple||!Number.isInteger(b.support)||b.support<1||b.support>7))return false
 if(b.abgefedert54!==undefined&&b.abgefedert54!==true)return false
 if(b.rest!=null&&(b.nodes||!Array.isArray(b.rest)||b.rest.length!==gelenke.length*3||
    b.rest.some(v=>!Number.isInteger(v)||Math.abs(v)>40000)))return false
 if(b.simple!=null&&(b.nodes||!Array.isArray(b.simple)||b.simple.length!==3))return false
 if(b.nodes!=null&&(!Array.isArray(b.nodes)||![3,gelenke.length].includes(b.nodes.length)))return false
 for(const p of b.nodes??b.simple??[])if(!values(p,achsen,s.sw?8010:256)||!values(p,['vx','vy','vz'],24)||len(e,p)>4)return false
 return true
}

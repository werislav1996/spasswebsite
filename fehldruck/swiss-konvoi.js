// Jede Fahrt führt dieselben Figuren von ihrem ursprünglichen Sitz auf die Strasse.
// Es gibt keinen Abgleich mit der Kamera und keine Ersatzbesatzung.
import {notice} from './combat.js'
import {sitz,ausstieg,achse,lokal,fahrzeugMasse,fuhrparkSperre,fahrzeugSchaden} from './swiss-fuhrpark.js'
import {add,vec,angle,face,clear,dist,len,sound,eyes,clamp,stand} from './space.js'
import {floorAt} from './layout.js'
import {bordziel,gegenflug,verloren} from './swiss-bordabwehr.js'

const daten={
 // Rumpfpunkte, Marschgeschwindigkeit, Beschleunigung und Verzögerung
 van:[194,11,3.2,6.7],bus:[225,8,2.3,4.4],car:[137,23,4.9,8.5],tram:[280,7.5,1.9,4],
 tow:[253,10,2.3,6],tractor:[170,7,2,5],truck:[230,10,2.5,5],
 boat:[155,14,2.7,4],ferry:[340,5.5,1.1,1.9],heli:[245,31,5.8,6.4],
 snow:[202,12,2.3,4.9],tank:[490,8.1,1.9,5],apc:[355,11,2.7,5]
}
export function konvoiGrenzen(v,plan){
 if(v.kind!==plan.kind||!Object.hasOwn(daten,v.kind))return false
 const [max,tempo,beschl,bremse]=daten[v.kind]
 return v.maxHP===max&&v.tempo===(plan.tempo??tempo)&&v.beschl===beschl&&v.bremse===bremse&&
  (v.bremslicht==null||typeof v.bremslicht==='boolean')&&Number.isFinite(v.strecke)&&v.strecke>=0&&Number.isFinite(v.turret)&&Number.isFinite(v.pitch)&&
  Number.isFinite(v.rotor)&&v.rotor>=0&&v.rotor<=1&&
  (v.id!=='swiss06/R1'||Number.isFinite(v.ursprung?.yaw)&&Number.isFinite(v.bootstor)&&v.bootstor>=0&&
   v.bootstor<=1&&(!v.strecke||v.bootstor===1))
}
const pos=({x,y,z})=>({x,y,z})
const alive=e=>e&&e.hp>0&&!e.escaped&&!e.resigned
const wasser=k=>k==='boat'||k==='ferry'
export const fahrzeugBoxen=fuhrparkSperre
export function protokoll(s,id,aktion,p,e){
 const log=s.sw.protokoll
 if(log.length>=224)log.shift()
 log.push({t:s.t,id,aktion,...pos(p),...(e!=null?{figur:e}:{})})
}
const gehindert=(v,p,m=.48)=>{
 const {w,d,h}=fahrzeugMasse(v.kind),q=lokal(v,p)
 return q.y<h&&q.y>-1.58&&Math.abs(q.x)<w*.5+m&&Math.abs(q.z)<d*.5+m
}
function besetzt(s,v,p){
 if(gehindert(p,s.p))return true
 // In der Luft und auf dem Wasser gibt es keine Fahrbahnrasterprobe.
 // Auch dort bleiben die tatsächlichen Rümpfe füreinander Hindernisse.
 if(wasser(v.kind)||v.kind==='heli'){
  for(const q of s.sw.konvoi){
   if(q===v||q.escaped)continue
   const rand=(q.kind==='heli'?5:fahrzeugMasse(q.kind).w*.57)
   if(gehindert(p,q,rand))return true
  }
 }
 for(const q of s.sw.ride?.flotte||[])if(!q.gone&&q.kind!=='ac'&&gehindert(p,q,fahrzeugMasse(q.kind).w*.53))return true
 return s.enemies.some(e=>alive(e)&&!e.board&&gehindert(p,e,.36))
}
// Neun Kontaktflächen einschliesslich beider Achsen, keine Hülle über den
// ganzen Kurvenradius. Die eigene Karosserie darf nicht zur Sperre werden.
function frei(s,v,p=v){
 const {w,d,h}=fahrzeugMasse(v.kind)
 if(wasser(v.kind)||v.kind==='heli'||v.hub&&p.y<v.hub-.06)return true
 const ignorieren=b=>b.fahrzeug===v.id
 const n=Math.max(2,Math.ceil(d/1.45))
 for(let i=0;i<=n;i++)for(const j of [-1,0,1]){
  const q=achse(p,j*(w*.5-.24),(i/n-.5)*(d-.43))
  // Vorder- und Hinterachse stehen an der Kehre auf verschiedenen
  // Fahrbahnhöhen. Die Achse muss auf ihrer Seite Bodenkontakt haben.
  const f=floorAt(q.x,q.z,p.y+.16,s)
  if(Math.abs(f-p.y)>.62||!stand(s,q.x,f,q.z,.214,h-.1,ignorieren))return false
 }
 return true
}
function bucht(s,v,ursprung,ziel,anlauf){
 const yaw=face(ursprung,ziel),r=fahrzeugMasse(v.kind)
 const start={...ursprung,yaw,kind:v.kind}
 if(wasser(v.kind)||v.kind==='heli'||v.hub)return [start]
 // Wird der Halt im selben Ortsabschnitt genannt, muss der Wagen bereits
 // während der Anfahrt zu sehen sein. Die freie Spur wird nur beim Aufbau gesucht.
 const winkel=[0,Math.PI/2,-Math.PI/2,Math.PI,.7854,-.7854]
 if(anlauf)for(const turn of winkel){
  const p={...start,yaw:yaw+turn}
  for(const vorlauf of [11,7,4.5]){
   const off=achse(p,0,vorlauf)
   const k={...p,...off}
   if(frei(s,v,k)&&frei(s,v,p)&&frei(s,v,{...p,...achse(p,0,vorlauf*.5)}))return [k,p]
  }
 }
 for(const radius of [0,1.65,3,4.8,7,9,12,16])for(const turn of winkel){
  const q=achse(start,radius*Math.cos(turn),radius*Math.sin(turn))
  for(const winkel of [0,Math.PI/2]){
   const p={...start,...q,yaw:yaw+winkel}
   if(!frei(s,v,p))continue
   if(anlauf){
    for(const n of [7,4.5,2.4]){
     const k={...p,...achse(p,0,n)}
     if(frei(s,v,k)&&frei(s,v,{...p,...achse(p,0,n/2)}))return [k,p]
    }
   }
   if(!anlauf)return [p]
  }
 }
 return [start]
}
const ortVor=(p,v,d)=>add(p,vec(face(p,v)),d)
function setzen(e,v){
 const p=sitz(v,e.seat)
 Object.assign(e,p)
 e.duck=.39;e.eye=1.56-e.duck;e.walk=0;e.push=0;e.vy=0
 if(e.drop){
  Object.assign(e.drop,achse(v,lokal(v,p).x,lokal(v,p).z,p.y-v.y+.44))
  delete e.drop.motion
 }
}
export function fahrdienst(s,map,gruppe,start,folge,config,kennung){
 const {kind,id,anlass}=config,key=kennung||s.op+'/'+id
 const [maxHP,tempo,beschl,bremse]=daten[kind]
 const v={id:key,kind,hp:maxHP,maxHP,tempo:config.tempo??tempo,beschl,bremse,speed:0,door:0,
  rotor:0,anlass:anlass??'reserve',sitze:gruppe.map(e=>e.id),zustand:'bereit',strecke:0,
  bleiben:!!config.bleiben,weiter:!!config.weiter,rampe:!!config.rampe,pilot:!!config.pilot,
  warnung:0,turret:0,pitch:0}
 const vorgegeben=!config.stand&&map.konvoi?.[key.split('/')[1]]
 let kurs=vorgegeben?.length?vorgegeben:folge
 const ziel=kurs[1]||kurs[0]||add(start,vec(gruppe[0].yaw),7)
 if(config.lift)v.hub=start.y
 const init=vorgegeben?.length?[{...kurs[0],yaw:face(kurs[0],ziel)}]:bucht(s,v,start,ziel,!kurs.length&&config.rangieren)
 Object.assign(v,pos(init[0]),{yaw:init[0].yaw})
 if(!vorgegeben?.length)kurs=[...init.slice(1),...kurs]
 else kurs=kurs.slice(1)
 if(key==='swiss11/schuetze'){
  const b=map.nodes['Deckung Ost']
  kurs=[{x:b.x-9,y:b.y,z:b.z+8},...kurs]
 }
 if(map.n===11&&config.anlass==='querung'){
  // Auf der Werksstrasse queren die Wagen die Panzerfahrbahn, dann halten
  // sie auf getrennten Seiten des Vorplatzes. Der Ostring ist zweispurig.
  const ost=config.id==='ausweich'
  if(ost)v.z-=6.5
  else v.x+=3.45
  kurs=kurs.map((p,i)=>i===kurs.length-1?{...p,x:p.x+(ost?12:3.45),z:p.z+(ost?8:12)}:
   {...p,z:p.z-6.5})
 }
 // Der Wachkutter belegt den ersten Anleger bereits. R1 passiert ihn
 // wasserseitig und vertäut am zweiten Poller desselben Zielgebiets.
 if(key==='swiss06/R1')kurs=kurs.map((q,i)=>i===1?{...q,z:q.z+18}:i===2?{...q,x:q.x-18}:q)
 if(key==='swiss09/R3'&&!vorgegeben&&kurs.length){
  // Getrennte Flughöhen und seitliche Staffelung für die zwei Maschinen.
  const q=kurs.at(-1)
  kurs=[...kurs.slice(0,-1),{...q,x:q.x-31,y:q.y+24,z:q.z+17}]
 }
 if(kind==='ferry'&&kurs.length){
  // Die Mitte der Kaimauer ist ein Ortsname. Das Schiff endet mit dem
  // Rampenscharnier am Rand, gute zwei Meter vor dem ersten Fusspunkt.
  const kai=kurs.at(-1),an=ortVor(kai,kurs.at(-2)||v,6.5+(kai.w||29)*.5)
  kurs=[...kurs.slice(0,-1),an]
 }
 if(map.n===11&&config.lift&&kurs.length)kurs=[...kurs.slice(0,-1),ortVor(kurs.at(-1),v,8.2)]
 if(config.lift){
  v.y-=5.8
  kurs=[{...pos(v),y:start.y},...kurs]
 }
 if(kind==='heli'&&kurs.length&&!vorgegeben){
  const h=Math.max(v.y,...kurs.map(p=>p.y))+Math.min(62,Math.max(23,dist(v,kurs[0])*.28))
  const ende=kurs.at(-1)
  kurs=[{...pos(v),y:h},...kurs.map(p=>({...pos(p),y:Math.max(h,p.y)})),pos(ende)]
 }
 v.kurs=kurs.map(pos);v.fahrt=0
 v.ursprung=pos(v)
 if(v.kurs.length&&dist(v,v.kurs[0])>1)v.yaw=face(v,v.kurs[0])
 if(key==='swiss06/R1'){v.bootstor=0;v.ursprung.yaw=v.yaw}
 v.turret=v.yaw
 gruppe.forEach((e,i)=>{
  e.board=v.id;e.seat=i;setzen(e,v);e.home=pos(e)
 })
 s.sw.konvoi.push(v)
 return v
}
// Mit dem ostwärtigen Schwenk über dem Rollweg erreicht die zweite
// Flugkurve die Ausweichspur. Die Eskorte rückt auf den dortigen Abzug aus.
export function abflug(s){
 const v=s.sw.ride?.flotte.find(w=>w.id==='ac')
 return !v?.optik||s.sw.reached>=5||v.optik.x>22&&v.optik.z>60
}
export function abfahrt(s,v,emit){
 if(v.zustand!=='bereit')return
 v.zustand='anfahren';v.start=s.t
 if(v.kind!=='heli'&&dist(v,s.p)<32)sound(emit,'latch',pos(v))
 protokoll(s,v.id,'Abfahrt',v)
}
function halt(s,v,emit,defekt=false){
 v.speed=0;v.stand=s.t;v.bremslicht=!!v.hp
 if(v.weiter&&!defekt&&v.hp>0){
  v.escaped=true;v.zustand='abgefahren'
  for(const id of v.sitze){const e=s.enemies[id];if(e.board)e.escaped=true}
 }else if(v.bleiben&&!defekt)v.zustand='Posten'
 else v.zustand='öffnen'
 if(dist(v,s.p)<29)sound(emit,'metal',pos(v))
 protokoll(s,v.id,v.zustand==='abgefahren'?'Ausweichspur':defekt?'Nothalt':'Halt',v)
}
export function transportTreffer(s,v,schaden,emit=()=>{},ursache='waffe'){
 if(!v||v.escaped||v.hp<=0||!(schaden>0)||!Number.isFinite(schaden))return false
 const faktor=['apc','tank'].includes(v.kind)&&schaden<66?.2:1
 v.hp=Math.max(0,v.hp-schaden*faktor);v.hit=s.t
 if(!v.hp){
  v.zustand='ausfall';v.defekt=true;verloren(v)
  protokoll(s,v.id,'Ausfall · '+ursache,v)
  notice(s,achse(v,0,0,.85),165,false,'explosion')
  sound(emit,'explode',pos(v),{klasse:2,ball:1.5})
  emit({type:'boom',pos:achse(v,0,0,.85),klasse:2,ball:1.65,mat:'metal'})
 }
 return true
}
export function einschlagWagen(s,id,schaden,emit){
 const v=s.sw.konvoi.find(q=>q.id===id)
 if(v)return transportTreffer(s,v,schaden,emit)
 const q=s.sw.ride?.flotte?.find(q=>q.id===id)
 if(q&&q.id!==s.sw.seat)return fahrzeugSchaden(s,q,schaden,emit)
}
function platz(s,v,e,p){
 const f=floorAt(p.x,p.z,p.y,s)
 if(!Number.isFinite(f)||Math.abs(f-p.y)>.72||!stand(s,p.x,f,p.z,.31,1.73,b=>b.fahrzeug===v.id))return false
 if(len(s.p,p)<.87||s.enemies.some(q=>q!==e&&alive(q)&&!q.board&&len(q,p)<.78))return false
 p.y=f
 return true
}
function ausladen(s,v,dt,emit){
 if(v.door<1){
  if(!v.door&&dist(v,s.p)<37)sound(emit,'door',pos(v))
  v.door=Math.min(1,v.door+dt/(v.kind==='ferry'?1.38:.62))
  if(v.door===1)protokoll(s,v.id,'Tür offen',v)
  return
 }
 let e=s.enemies[v.ausstieg?.figur]
 if(!e||!alive(e)){
  // Ein Treffer in der Öffnung lässt die Person genau an der im letzten
  // Takt erreichten Position. Der nächste Sitz wird erst danach aufgerufen.
  if(e){delete e.board;delete e.seat}
  delete v.ausstieg
  e=v.sitze.map(id=>s.enemies[id]).find(q=>alive(q)&&q.board&&!(q.seat===0&&v.pilot))
  if(!e){v.zustand='abgesetzt';return}
  const p=ausstieg(v,e.seat)
  if(!platz(s,v,e,p)){
   if(!v.blockiert)protokoll(s,v.id,'Ausstieg blockiert',v,e.id)
   v.blockiert=true;return
  }
  delete v.blockiert
  const von=pos(e)
  v.ausstieg={figur:e.id,von,nach:pos(p),u:0,dauer:Math.max(.68,len(von,p)/1.69)}
  protokoll(s,v.id,'Ausstieg',e,e.id)
 }
 const a=v.ausstieg
 if(!platz(s,v,e,a.nach))return
 const u=a.u=Math.min(1,a.u+dt/a.dauer)
 for(const k of ['x','y','z'])e[k]=a.von[k]+(a.nach[k]-a.von[k])*u
 e.duck=.39*(1-u);e.eye=1.56-e.duck;e.yaw=face(a.von,a.nach)
 e.walk=1.45;e.phase+=dt*6.8
 if(u<1)return
 delete v.ausstieg;delete e.board;delete e.seat
 e.home=pos(e);e.ausstieg=s.t;e.think=0;e.route=[];e.state='patrol';e.suspicion=0;e.walk=0
 if(v.id==='swiss06/boot3'){
  e.einsatz=['Kaimauer','Landefeld','Aussentor'];e.befehl=0
  delete e.wartet;delete e.dispatch
 }
 e.check=s.t+.08;e.shot=Math.max(s.t+.42,e.shot);e.wind=0;e.reload=0;e.aim=null;e.visible=false
 protokoll(s,v.id,'Zu Fuss',e,e.id)
 if(dist(s.p,e)<18)sound(emit,'step',pos(e),'metal')
}

// Die Landung kann an genau dieser Stelle ausfallen. Die Warteposition aus
// dem Anflug wird dann auch für den Abbruch benutzt, niemals ein Ersatzplatz.
function fahren(s,v,dt,emit,injure){
 if(v.kind==='heli')v.rotor=Math.min(1,v.rotor+dt*.97)
 const kaputt=v.defekt||!alive(s.enemies[v.sitze[0]])
 if(kaputt){
  v.speed=Math.max(0,v.speed-dt*v.bremse*1.6)
  if(v.kind==='heli'){
   const boden=Math.max(0,floorAt(v.x,v.z,v.y,s))
   if(v.y>boden+.03){
    v.sturz=Math.min(23,(v.sturz||0)+11.3*dt)
    v.y=Math.max(boden,v.y-v.sturz*dt)
    v.yaw+=dt*.34
    return
   }
   if(v.sturz>6){
    for(const id of v.sitze){
     const e=s.enemies[id]
     if(alive(e))injure(s,e,Math.round(v.sturz*5.1),eyes(e),'fall',emit,{owner:'environment',environment:true})
    }
    v.zustand='Wrack';v.speed=0;v.rotor=0;protokoll(s,v.id,'Notlandung',v);return
   }
  }
  if(v.hub&&v.y<v.hub-.04||v.rampe||v.kind==='boat'){
   v.speed=0;v.zustand='Wrack';return
  }
  if(!v.speed){halt(s,v,emit,true);return}
 }
 if(v.bootstor!=null&&v.bootstor<1&&!kaputt){
  const ausfahrt={...v,...achse(v.ursprung,0,-5.2)}
  if(besetzt(s,v,ausfahrt)){
   if(!v.stau){v.stau=s.t;protokoll(s,v.id,'Bootstor blockiert',v)}
   return
  }
  if(!v.bootstor&&len(s.p,v)<70)sound(emit,'gateOpen',v)
  v.bootstor=Math.min(1,v.bootstor+dt/2.1)
  if(v.bootstor===1){delete v.stau;protokoll(s,v.id,'Bootstor offen',v)}
  return
 }
 const ziel=v.kurs[v.fahrt]
 if(!ziel){halt(s,v,emit,kaputt);return}
 const d=len(v,ziel),eben=dist(v,ziel),winkel=eben>.01?face(v,ziel):v.yaw
 const ende=v.fahrt===v.kurs.length-1,landung=ende&&v.kind==='heli'&&eben<.4
 const hebung=v.hub&&v.fahrt===0
 if(landung&&!v.bleiben&&v.zustand!=='abdrehen'){
  const anflug={...v,...ziel}
  if(besetzt(s,v,anflug)){
   v.zustand='abdrehen';v.ausgewichen=true;v.kurs=v.kurs.slice(0,v.fahrt)
   v.kurs.push(...v.kurs.slice().reverse(),v.ursprung);v.pilot=true;v.bleiben=true
   protokoll(s,v.id,'Landefläche belegt',v);return
  }
 }
 const turn=(v.kind==='heli'?1.4:wasser(v.kind)?.64:1.51)*dt
 const yaw=v.yaw+clamp(angle(winkel-v.yaw),-turn,turn)
 const max=hebung?1.48:eben<.4&&v.kind==='heli'?5.75:v.tempo
 const naechster=v.kurs[v.fahrt+1]
 const folge=naechster&&dist(v.kurs[v.fahrt-1]||v.ursprung,ziel)>.2&&dist(ziel,naechster)>.2
 const kurve=folge?Math.abs(angle(face(ziel,naechster)-winkel)):Math.PI
 const auslauf=!folge?0:Math.min(max,(v.kind==='heli'?15:5)/Math.max(.2,kurve))
 let zieltempo=Math.min(max,Math.sqrt(auslauf**2+2*v.bremse*d))
 // In Schattenried kreuzen sich beide Begleitwagen an der Einmündung.
 // Der aus der Hallengasse kommende Wagen bremst vor der Haltelinie, bis
 // die Heckstossstange des Transporters die Kreuzung verlassen hat.
 if(v.weiter&&v.kind==='car'&&s.sw.n===10&&d<51){
  const vortritt=s.sw.konvoi.find(q=>q.weiter&&q.kind==='van'&&!q.escaped)
  if(vortritt&&dist(vortritt.kurs[0],ziel)<.1&&dist(vortritt,ziel)<36&&
    (vortritt.fahrt===0&&vortritt.hp&&vortritt.speed>.1||dist(vortritt,ziel)<7.5)){
   zieltempo=Math.min(zieltempo,Math.sqrt(2*v.bremse*Math.max(0,d-10)))
  }
 }
 const speed=kaputt?v.speed:clamp(zieltempo,Math.max(0,v.speed-v.bremse*dt),v.speed+v.beschl*dt)
 const schritt=Math.min(d,speed*dt),u=schritt/Math.max(1e-9,d)
 const p={kind:v.kind,x:v.x+(ziel.x-v.x)*u,y:v.y+(ziel.y-v.y)*u,z:v.z+(ziel.z-v.z)*u,yaw}
 const probe=hebung?{...p,y:v.hub}:p
 // Der Bediener sieht die gesamte Ausfahrt. Liegt die Kette eines Panzers
 // am oberen Rand, beginnt auch die Hubbewegung darunter noch nicht.
 const gesperrt=hebung&&s.sw.ride?.flotte.some(q=>q.kind==='tank'&&Math.abs(q.y-v.hub)<2.5&&
  Math.abs(q.x-v.x)<4.4&&q.z>=v.kurs.at(-1).z-11&&q.z<v.z+5)
 if(gesperrt||hebung&&besetzt(s,v,probe)||!hebung&&besetzt(s,v,p)||!frei(s,v,p)){
  if(!v.stau){v.stau=s.t;protokoll(s,v.id,'Fahrweg besetzt',v)}
  v.speed=0
  if(!hebung&&!v.rampe&&v.kind!=='heli'&&v.kind!=='boat'&&!v.bleiben&&s.t-v.stau>.7)halt(s,v,emit,true)
  return
 }
 delete v.stau
 if(v.zustand!=='abdrehen')v.zustand='unterwegs'
 v.bremslicht=speed<v.speed-.0001||kaputt
 Object.assign(v,p);v.speed=speed;v.strecke+=schritt
 if(schritt>=d-1e-7){
  v.speed=Math.min(v.speed,auslauf);v.fahrt++
  if(v.fahrt===v.kurs.length)halt(s,v,emit,kaputt)
 }
}
// Der Turm visiert eine gemessene Richtung an. Unterbricht eine Hallenwand
// die Sicht, wird der vorgemerkte Schuss verworfen. Fahrer feuern nicht.
function gegenfeuer(s,v,dt,emit,feuern){
 if(!v.hp||v.escaped||v.door||!['tank','apc','boat','snow','heli'].includes(v.kind)){verloren(v);return}
 const e=s.enemies[v.sitze[1]]
 if(!alive(e)||!e.board||e.stun>s.t||e.disarmed||e.burn){verloren(v);return}
 const src=achse(v,0,0,fahrzeugMasse(v.kind).h-.18),ziel=eyes(s.p),d=len(src,ziel)
 if(bordziel(s,v,src,dt,emit,protokoll))return
 if(d>116||d<2||s.t<(v.suche??0))return
 v.suche=s.t+.083
 if(!clear(s,src,ziel,.03)){delete v.ziel;return}
 const yaw=face(src,ziel),delta=angle(yaw-v.turret)
 v.turret+=clamp(delta,-.092,.092)
 v.pitch=Math.atan2(ziel.y-src.y,dist(src,ziel))
 if(Math.abs(delta)>.13||s.t<(v.laden??0))return
 if(!v.ziel){
  v.ziel=ziel;v.warnung=s.t+(v.kind==='tank'?1.3:.79)
  sound(emit,'heavyWarn',src,'lmg');return
 }
 if(v.warnung>s.t)return
 const panzer=v.kind==='tank'
 feuern(s,e,src,v.ziel,false,emit,{id:panzer?'m82':'lmg',damage:panzer?31:7,range:116,burst:1})
 v.laden=s.t+(panzer?3.73:1.28);delete v.ziel
}
export function konvoiSchritt(s,dt,emit,injure,feuern){
 gegenflug(s,dt,emit,protokoll)
 for(const v of s.sw.konvoi){
  if(v.escaped)continue
  if(['anfahren','unterwegs','ausfall','abdrehen'].includes(v.zustand))fahren(s,v,dt,emit,injure)
  if(v.zustand==='öffnen')ausladen(s,v,dt,emit)
  for(const id of v.sitze){
   const e=s.enemies[id]
   if(e.board&&id!==v.ausstieg?.figur)setzen(e,v)
  }
  if(v.zustand!=='bereit')gegenfeuer(s,v,dt,emit,feuern)
 }
}

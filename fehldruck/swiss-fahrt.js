import {fahrzeugkontakt,gueltigeKontakte} from './swiss-fahrzeugkontakt.js'
import {heliAchse,heliBlick,heliMotor,heliSchuss,lafetteGueltig,neueLafette,schwenken} from './swiss-heligeschuetz.js'
import {anlegen,bordAbzug,bordDaten,bordGueltig,bordUhren} from './swiss-bord.js'
import {dachAchse,dachBlick,dachDaten,dachEinbau,dachGeschoss,dachGueltig,dachHilfe,dachStoss,dachUhren,dachWaffe} from './swiss-dachstation.js'
import {unterPause} from './unterlauf.js'
import {liftseite,schwelleFrei} from './swiss-reduit-einsatz.js'
import {antrieb,fahrwerk,panzerBlick,panzerSchuss,pruefeAntrieb} from './swiss-strassenantrieb.js'
// Führerstände der Operation Alpenrot. Nur die AC-Fernoptik entfernt sich von Martin.
import {vec,face,angle,dist,len,add,eyes,stand,clear,clamp,sound,wall} from './space.js'
import {floorAt} from './layout.js'
import {cancelReload,wechselAbbruch} from './weapons.js'
import {eigeneFahrt,fahrzeugMasse,achse,lokal,fahrzeugSchaden} from './swiss-fuhrpark.js'
import {vorOrt} from './swiss-fahrzeugrahmen.js'
import {helideck} from './swiss-oberalp-lage.js'
import {einschlagWagen} from './swiss-konvoi.js'
import {flugschutzStart,flugschutzEnde,flugschutzSchritt,flugschutzGueltig} from './swiss-flugabwehr.js'
import {bordbilanz,bestaetigen} from './swiss-trefferbild.js'
import {gepanzert,panzerDruck} from './swiss-panzerwirkung.js'
import {platzBereit,platzStart,platzEnde,flugauftrag,pruefeFlugplatz} from './swiss-flugplatz.js'
import {zeitleiste,flugfaktor} from './swiss-orbit.js'
import {abwehrGueltig} from './swiss-bordabwehr.js'
import {glasbruch} from './swiss-glas.js'
import {durchbruch} from './swiss-thun-sperren.js'
import {karte} from './swiss-karte.js'
import {aimHit,schussbahn,active,injure,notice} from './combat.js'
import {paveWeg,landung} from './swiss-pave-route.js'
import {einbau,bugFeuer,bugDaten,alteBugDaten,paveSitz,paveUhren,paveFlug} from './swiss-pave-waffen.js'
import {raketenflug,reichweite,seeKontakt} from './swiss-pave-rakete.js'
import {pruefePave,pruefePaveSchuss} from './swiss-pave-pruefung.js'
export {fuhrparkSperre} from './swiss-fuhrpark.js'
const PI=Math.PI,HALB=PI/2
const fahrten={
 car1:['car','Geländewagen',340],car2:['car','Werkstattwagen',340],tank:['tank','Vorführpanzer',630],
 heli:['heli','Kamerahelikopter',420],ac:['ac','Fernstation',450],gondel:['gondel','Gondel',1],lift:['kabine','Aufzug',1]
}
const lauf=v=>v.kind==='gondel'||v.kind==='kabine'
const strasse=v=>v.kind==='car'||v.kind==='tank'
const ort=p=>({x:p.x,y:p.y,z:p.z})
const mix=(a,b,t)=>a+(b-a)*t
const naht=(a,b,u)=>({x:mix(a.x,b.x,u),y:mix(a.y,b.y,u),z:mix(a.z,b.z,u)})
const meldung=(emit,text)=>emit({type:'hint',text,duration:3.15})
const hilfe={
 car:'W / S · Gas und Bremse     A / D · Lenken     B · Rückblick',
 heli:'Seitengeschütz · Feuer   ·   Zielen für Zoom   ·   B wechselt die Ladung',
 tank:'WASD · Fahren    B · Kanone / MG    Rad / M · Zoom    R · Wärmebild',
 ac:'B / RB · Bordwaffe   ·   Mausrad / Y / Zoom · 53° / 15° / 5°',
 gondel:'In der Kabine frei bewegen · Ausstieg an der Haltestelle',
 kabine:'Aufzug · In der Kabine frei bewegen'
}
// Bogenlänge auf der tatsächlich befahrenen Kurve. Ein Wegzeitgeber kann
// keine nicht durchfahrene Landung freigeben. Kurvenpunkte bleiben im Plan.
const strecken=new WeakMap()
function strecke(map,id){
 let plan=strecken.get(map)
 if(!plan)strecken.set(map,plan={})
 if(plan[id])return plan[id]
 const w=id==='schutzkurs'?map.schutzkurs:id==='altorbit'?map.altorbit:id==='altflug'?map.altflug:map.routes?.[id]
 if(!w||w.length<2)return null
 const p=[{...w[0],at:0}]
 let sum=0
 for(let j=0;j+1<w.length;j++){
  const a=w[j],b=w[j+1],d=len(a,b),vor=w[j-1]||a,nach=w[j+2]||b
  const schritte=['ac','altorbit','schutzkurs','heli','altflug'].includes(id)?Math.max(3,Math.ceil(d/12)):1
  for(let k=1;k<=schritte;k++){
   const t=k/schritte,u=1-t,q=naht(a,b,t)
   if(schritte>1)for(const key of ['x','y','z']){
    const da=d/Math.max(.001,len(a,vor)+d),db=d/Math.max(.001,len(b,nach)+d)
    q[key]=a[key]*(1-t*t*(1+2*u))+b[key]*t*t*(1+2*u)+u*u*t*da*(b[key]-vor[key])-u*t*t*db*(nach[key]-a[key])
    if(key==='y')q.y=clamp(q.y,Math.min(a.y,b.y),Math.max(a.y,b.y))
   }
   if(!len(p.at(-1),q))continue
   sum+=len(p.at(-1),q)
   p.push({...q,at:sum,phase:k===schritte?b.phase:a.phase})
  }
 }
 return plan[id]={p,sum}
}
function position(weg,d){
 let l=0,r=weg.p.length-1
 while(r-l>1){const n=(r+l)>>1;if(weg.p[n].at<=d)l=n;else r=n}
 const a=weg.p[l],b=weg.p[r],u=clamp((d-a.at)/(b.at-a.at))
 return {...naht(a,b,u),phase:u<1?a.phase:b.phase}
}
function fahrweg(map,v){
 if(v.pave)return paveWeg
 if(v.kind==='ac'&&v.flugschutz)return strecke(map,'schutzkurs')
 if(v.kind==='ac'&&v.platzVersion!==3&&map.altorbit)return strecke(map,'altorbit')
 return strecke(map,v.kind==='heli'&&!v.tief&&map.altflug?'altflug':v.id)
}
export function fluganteil(map,sw){
 if(sw.passed.heli)return 1
 const v=sw.ride?.flotte?.find(v=>v.id==='heli')
 return v?clamp(v.meter/fahrweg(map,v).sum):0
}
function fahrzeug(map,id){
 const [kind,,maxHP]=fahrten[id],weg=strecke(map,id)
 if(!weg||weg.sum<.5)return null
 const start=id==='ac'?map.nodes?.Fernstation:weg.p[0]
 if(!start)return null
 let yaw=face(weg.p[0],weg.p[1])
 if(id==='lift')yaw=weg.p[0].yaw??0
 return {id,kind,...ort(start),yaw,hp:maxHP,maxHP,door:lauf({kind})?1:0,speed:0,km:0,
  state:'bereit',meter:0,bremse:false,reverse:false,reload:0,hot:false,heat:0,secondary:false,zoom:false,
  pull:0,steer:0,turret:yaw,pitch:0,bank:0,hit:-2,look:false}
}
export function startFahrt(s,map){
 const sw=s.sw
 sw.seat=null;sw.passed??={};sw.konvoi??=[]
 sw.ride={flotte:[],flug:[],zeit:0,schuss:0}
 for(const id of Object.keys(fahrten)){
  if(!map.routes?.[id])continue
  const v=fahrzeug(map,id)
  if(v&&strasse(v))antrieb(v)
  if(v&&sw.n===3)dachEinbau(v)
  if(v?.kind==='heli'){v.tief=true;v.lafette=neueLafette()}
  if(v?.kind==='heli'&&sw.n===6){einbau(v);sw.ride.paveVersion=3}
  if(v?.kind==='ac'){anlegen(v);sw.ride.bordVersion=1;platzBereit(s,v)}
  if(v?.kind==='kabine')v.halte=[map.routes[id][0].y,map.routes[id].at(-1).y]
  if(v){flugschutzStart(sw,v);sw.ride.flotte.push(v)}
 }
 const auto=sw.ride.flotte.find(v=>v.id==='car1')
 if(auto&&sw.n===3){
  sw.seat=auto.id;sw.belegt=auto.id;auto.state='fahrt'
  s.p.yaw=auto.yaw;s.p.pitch=-.055
  fest(s.p,fahrer(auto))
 }
}
function fahrer(v){
 if(v.pave)return paveSitz(v)
 if(v.kind==='ac')return v.sessel||v
 if(v.kind==='tank')return achse(v,0,-.48,.78)
 if(v.kind==='heli')return achse(v,.84,.24,.45)
 if(lauf(v))return achse(v,v.innenX||0,v.innenZ||0,.075)
 return achse(v,-.46,-.88)
}
function fest(p,q){
 p.x=q.x;p.y=q.y;p.z=q.z
 Object.assign(p,{step:0,speed:0,eye:1.56,vy:0,lean:0,crouch:false,sprinting:false,ground:true,motion:null})
}
function wechsel(s,emit){
 unterPause(s.w.slots[s.w.slot],s.t)
 wechselAbbruch(s.w);cancelReload(s.w)
 s.w.aim=0;s.w.sprint=0;s.w.focus=0
 s.pose=s.transit=null
 emit({type:'sitzwechsel'})
}
function frei(s,v,q){
 const y=floorAt(q.x,q.z,v.y,s)
 if(!Number.isFinite(y)||Math.abs(y-v.y)>.54)return null
 if(!stand(s,q.x,y,q.z,.345,1.78,b=>b.fahrzeug===v.id))return null
 if(s.enemies?.some(e=>!e.board&&e.hp>0&&Math.abs(e.y-y)<1.7&&dist(e,q)<.68))return null
 return {x:q.x,y,z:q.z}
}
function ausgang(s,v,map){
 if(v.kind==='ac')return ort(v.einstieg)
 const {w,d}=fahrzeugMasse(v.pave?'pave':v.kind)
 const ziel=map.n===8&&v.id==='lift'?liftseite(map,v):v.kind==='heli'?(map.nodes.Aussentor||map.exit):v.kind==='gondel'?map.nodes.Bergstation:null
 const seite=ziel?Math.sign(lokal(v,ziel).x)||1:lauf(v)?1:-1
 const anfang=lauf(v)?0:v.kind==='car'?-.72:.24
 for(const sign of [seite,-seite]){
  for(const z of [anfang,0,d*.24,-d*.25]){
   const q=frei(s,v,achse(v,sign*(w/2+.64),z))
   if(q&&clear(s,achse(v,sign*(w/2+.025),z,1.48),{...q,y:q.y+1.48}))return q
  }
 }
 if(lauf(v))for(const sign of [-1,1]){
  const q=frei(s,v,achse(v,0,sign*(d/2+.65)))
  if(q)return q
 }
 return null
}
const ziel=(v,text,p,aktion)=>({key:'fahrt',label:text,text,pos:ort(p),id:v.id,aktion})
export function fahrtZiel(s,map){
 const {sw,p}=s
 if(!sw.ride)return null
 if(sw.n===9&&p.x>=394)helideck(s)
 const v=eigeneFahrt(s)
 if(v){
  if(!['fahrt','halt'].includes(v.state)||lauf(v)&&v.door<.96||v.kind==='heli'&&v.state!=='halt')return null
  if(lauf(v)&&v.state!=='halt')return null
  if(v.kind==='ac'){
   const {fertig,sekunden,abbruchtext}=flugauftrag(s)
   if(v.state!=='halt'&&!fertig&&(sekunden<zeitleiste(sw.flugplatz).abbruch||sw.flugplatz?.alt))return null
   return ziel(v,fertig||v.state==='halt'?'Fernstation verlassen':'Abbrechen · '+abbruchtext,p,'aus')
  }
  if(strasse(v)&&Math.abs(v.speed)>1.1)return null
  return ziel(v,'Aussteigen',p,'aus')
 }
 for(const q of sw.ride.flotte){
  if(!vorOrt(q))continue
  if(!['bereit','abgestellt'].includes(q.state)||sw.passed[q.id]&&['ac','heli'].includes(q.id))continue
  const bez=q.pave?'Pave Low':fahrten[q.id][1]
  if(lauf(q)){
   const weg=strecke(map,q.id),anders=q.reverse?weg.p[0]:weg.p.at(-1)
   if(len(p,anders)<=3.1&&len(p,q)>3.25)return ziel(q,bez+' rufen',anders,'ruf')
  }
  const {w,d}=fahrzeugMasse(q.pave?'pave':q.kind)
  const a=lokal(q,p)
  if(Math.abs(a.y)>1.55||Math.abs(a.x)>w/2+1.72||Math.abs(a.z)>d/2+1.47)continue
  const rand=Math.max(Math.abs(a.x)/(w/2+.06),Math.abs(a.z)/(d/2+.06),1)
  if(!clear(s,eyes(p),achse(q,a.x/rand,a.z/rand,1.5)))continue
  // Wer schon im Raum kämpft, bleibt auch hinter verriegelten Türen
  // gefährlich. Solange Martin unter Beschuss steht, behält er die Kontrolle.
  if(q.kind==='ac'){
   const r=map.nodes.Fernstation
   const gefahr=s.enemies.some(e=>active(s,e)&&!e.board&&!e.ko&&!e.schlaf&&
    (e.visible||e.state!=='patrol')&&Math.abs(e.y-r.y)<1&&
    Math.abs(e.x-r.x)<r.w/2+.35&&Math.abs(e.z-r.z)<r.d/2+.35)
   if(gefahr)return {...ziel(q,'Fernstation zuerst sichern',q,'ein'),bedroht:true}
  }
  if(!q.hp)return ziel(q,'Notbetrieb einschalten und einsteigen',q,'ein')
  return ziel(q,q.kind==='ac'?'Wärmebild einschalten':bez+' · Einsteigen',q,'ein')
 }
 return null
}
export function einsteigen(s,map,emit=()=>{}){
 const q=fahrtZiel(s,map)
 if(!q)return false
 if(q.bedroht){meldung(emit,q.text);return false}
 const v=s.sw.ride.flotte.find(c=>c.id===q.id),p=s.p
 if(q.aktion==='ruf'){
  v.state='ruf';v.zeit=0
  sound(emit,'gateOpen',q.pos)
  return true
 }
 if(q.aktion==='ein'){
  if(!v.hp){
   // Die abgestellte Vorführmaschine kann aus eigener Kraft anfahren,
   // selbst wenn sie vor Erreichen ihres Einstiegs beschädigt wurde.
   v.hp=Math.ceil(v.maxHP*.38);v.notsystem=true
   sound(emit,'gateStop',v)
  }
  v.state='ein';v.zeit=0;v.einstieg={...ort(p),yaw:p.yaw,pitch:p.pitch}
  v.innenX=v.innenZ=0;v.look=false
  if(dachWaffe(v))Object.assign(v.dach,{seite:0,hoehe:-.055,sperre:true,blockiert:false})
  if(v.kind==='ac')v.sessel=ort(achse(v,0,.93))
  v.speed=0;s.sw.seat=v.id
 }else{
  const ende=ausgang(s,v,map)
  if(!ende){meldung(emit,'Ausstieg belegt · Fahrzeug versetzen');return false}
  flugschutzEnde(v)
  v.ausgang=ende;v.state='aus';v.zeit=0;v.speed=0;v.zoom=false
  if(v.kind==='tank'){v.stufe=0;v.zielen=v.waerme=false;antrieb(v).glas=0}
  if(dachWaffe(v)){v.dach.sperre=true;v.look=false}
  if(v.kind==='ac'){v.stufe=v.stoss=0;v.abzug=v.sperre=v.zielen=false}
  if(strasse(v)){
   Object.assign(antrieb(v),{glas:0,last:0,lastL:0,lastR:0,schwenk:0,heben:0,hub:0,nicken:0,rollen:0,
    neigen:0,feder:0,kippen:0,wechsel:0,stoss:0,bremslicht:0})
   v.bremse=false;v.steer=0
  }
  if(v.kind==='ac'){platzEnde(s,emit);p.yaw=v.einstieg.yaw;p.pitch=v.einstieg.pitch}
 }
 wechsel(s,emit);sound(emit,'latch')
 return true
}
function phase(s,n){
 if(Number.isInteger(n)&&n>=1&&n<=6&&n>s.sw.phase)s.sw.reached=Math.max(s.sw.reached||0,n)
}
function übergang(s,map,v,dt,emit){
 v.zeit+=dt
 const ein=v.state==='ein',fern=v.kind==='ac',p=s.p
 const t=clamp(v.zeit/(fern?.45:1.03)),öffnung=clamp(t/.23),f=clamp((t-.23)/.55),u=f*f*(3-2*f)
 v.door=v.kind==='heli'?(ein?öffnung:clamp((1-t)/.22)):
  lauf(v)?(ein?clamp((1-t)/.22):1):Math.min(öffnung,clamp((1-t)/.22))
 const anfang=ein?v.einstieg:fahrer(v),ende=ein?fahrer(v):v.ausgang
 fest(p,naht(anfang,ende,u))
 if(map.n===8&&v.id==='lift'&&ein)v.door=1
 if(ein&&!lauf(v)&&!fern){
  const richtung=v.yaw+(v.kind==='heli'?HALB:0)
  p.yaw=angle(v.einstieg.yaw+angle(richtung-v.einstieg.yaw)*u)
  p.pitch=mix(v.einstieg.pitch,v.kind==='heli'?-.23:-.055,u)
 }
 if(t<1)return
 v.zeit=0
 if(ein){
  v.state='fahrt';v.turret=p.yaw;v.pitch=p.pitch
  if(fern){
   const weg=fahrweg(map,v)
   v.optik=ort(weg.p[0])
   const ziel=platzStart(s,v,emit)
   p.yaw=face(v.optik,ziel);p.pitch=Math.atan2(ziel.y-v.optik.y,dist(v.optik,ziel))
  }
  if(lauf(v))sound(emit,'gateOpen',p)
  if(!dachWaffe(v))meldung(emit,hilfe[v.kind])
  else if(v.id==='car2'&&!v.dach.bekannt){
   v.dach.bekannt=true;meldung(emit,'Werkstattwagen · Schweres MG · Kurze Feuerstösse')
  }
  s.sw.belegt=v.id
 }else{
  v.state='abgestellt';s.sw.seat=null;delete s.sw.belegt
  if(fern){p.yaw=v.einstieg.yaw;p.pitch=v.einstieg.pitch;delete v.optik}
  if(lauf(v))v.door=1
  delete v.ausgang;delete v.einstieg
  sound(emit,'latch')
 }
 wechsel(s,emit)
}

function strassenfahrt(s,map,v,i,dt,emit){
 const panzer=v.kind==='tank'
 const vor={x:v.x,y:v.y,z:v.z,yaw:v.yaw}
 fahrwerk(s,map,v,i,dt,emit)
 fahrzeugkontakt(s,v,vor,dt,emit)
 fest(s.p,fahrer(v))
 if(!panzer)s.p.eye=1.509
 // Auf einer Ausweichstrecke zählen nur die wirklich angefahrenen Orte.
 for(const key of (panzer?['ostring','waschplatz']:['ufer','obst'])){
  for(const a of map.routes[key]||[])if(a.phase&&len(a,v)<18)phase(s,a.phase)
 }
 for(const id of (panzer?['tank']:['car1','car2'])){
  const weg=strecke(map,id)
  if(!weg)continue
  const ende=weg.p.at(-1),entfernung=len(v,ende)
  if(entfernung<=(panzer?22:19)){
   s.sw.passed[id]=true;phase(s,ende.phase)
  }
  for(const a of weg.p)if(a.phase&&len(a,v)<21)phase(s,a.phase)
 }
}
function innen(v,p,i,dt){
 const rel=p.yaw-v.yaw,c=Math.cos(rel),t=Math.sin(rel)
 const x=i.x||0,z=i.z||0,f=2.12*dt/Math.max(1,Math.hypot(x,z))
 v.innenX=clamp((v.innenX||0)+(c*x+t*z)*f,-1.06,1.06)
 v.innenZ=clamp((v.innenZ||0)+(t*x-c*z)*f,-.94,1.2)
}
// Gondel und Lift bedienen den Gegenhalt auch bei Rückkehr. Eine gerufene
// Kabine läuft leer, also weder den Spieler noch dessen Fortschritt versetzen.
function seilfahrt(s,map,v,i,dt,move,emit){
 const weg=strecke(map,v.id),leer=v.state==='ruf',p=s.p
 if(!leer)innen(v,p,i,move)
 if(v.state!=='halt'){
  if(map.n===8&&v.id==='lift'&&v.door&&!schwelleFrei(s,v)){
   if(!leer)fest(p,fahrer(v))
   return
  }
  v.door=Math.max(0,v.door-dt*2.1)
  if(!v.door){
   const rest=v.reverse?v.meter:weg.sum-v.meter
   const a=v.kind==='kabine'?3.3:5.5
   v.speed=Math.min(v.speed+a*dt,v.kind==='kabine'?3.43:8.8,Math.sqrt(2*a*rest)+.12)
   v.meter=clamp(v.meter+(v.reverse?-1:1)*v.speed*dt,0,weg.sum)
   const q=position(weg,v.meter)
   Object.assign(v,ort(q))
   if(!leer)phase(s,q.phase)
   if(v.reverse?v.meter<=0:v.meter>=weg.sum){
    v.state=leer?'bereit':'halt';v.speed=0;v.reverse=!v.reverse
    if(!leer){s.sw.passed[v.id]=true;meldung(emit,'Haltestelle · F zum Aussteigen')}
    sound(emit,'gateStop',v)
   }
  }
 }
 if(!leer)fest(p,fahrer(v))
}
function fliegen(s,map,v,dt,emit){
 const weg=fahrweg(map,v),flug=v.kind==='heli',p=s.p
 const rest=weg.sum-v.meter
 const reiseflug=flug?(s.sw.n===6?20.8:21.7):clamp(weg.sum*flugfaktor(s.sw.flugplatz)/zeitleiste(s.sw.flugplatz).dauer,7,30)
 const vMax=flug?Math.min(reiseflug,Math.sqrt(2*5.4*rest)+.2):reiseflug
 v.speed=flug?Math.min(v.speed+6.5*dt,vMax):vMax
 const m=Math.min(weg.sum,v.meter+v.speed*dt)
 const q=position(weg,m),vor=position(weg,Math.min(m+17,weg.sum))
 if(flug){
  const ring=dist(q,vor)>.1?face(q,vor):v.yaw
  const dreh=clamp(angle(ring-v.yaw),-dt*.83,dt*.83)
  v.yaw=angle(v.yaw+dreh)
  v.bank+=(clamp(-dreh/Math.max(.001,dt)*.18,-.22,.22)-v.bank)*(1-Math.exp(-dt*1.9))
  p.yaw=angle(p.yaw+dreh)
  Object.assign(v,ort(q));fest(p,fahrer(v))
  schwenken(v,p,dt,dreh,rest,(vor.y-q.y)/17)
 }else{
  // Martin selbst steht weder über dem Hof noch auf einem zweiten Grundriss.
  // Der aktuelle Auftreffpunkt bleibt im Visier. Auch auf einem Heli
  // wird nur der feste Raumpunkt gehalten. Ein bewegtes Ziel läuft weiter.
  const grund=map.nodes.Rollweg.y,pitch=clamp(p.pitch,-1.49,-.11)
  const richtung=vec(p.yaw,pitch),weite=(grund-v.optik.y)/Math.sin(pitch)
  const bezug=v.platzVersion===3?wall(s,v.optik,richtung,weite).at:add(v.optik,richtung,weite)
  p.yaw=face(q,bezug)
  p.pitch=clamp(Math.atan2(bezug.y-q.y,dist(q,bezug)),-1.49,-.11);v.optik=ort(q)
 }
 phase(s,q.phase)
 v.meter=m
 if(m>=weg.sum){
  v.speed=0;v.bank=0;v.state='halt'
  if(flug)s.sw.passed[v.id]=true
  else platzEnde(s,emit,true)
  sound(emit,'latch')
  meldung(emit,flug?'Aufgesetzt · F zum Aussteigen':'Orbit beendet · F zum Aufstehen')
 }
}
export function fahrtBlick(s,map,options={}){
 const v=eigeneFahrt(s)
 if(!v)return null
 const p=s.p
 if(v.state==='ein'||v.state==='aus')return {...eyes(p),yaw:p.yaw,pitch:p.pitch,fov:67,far:1150}
 if(v.kind==='heli')return heliBlick(s,v)
 if(v.kind==='tank')return panzerBlick(v,options)
 if(v.kind==='car'){
  const a=antrieb(v)
  if(dachWaffe(v)&&!v.look)return dachBlick(v,p,options)
  const b=v.look?achse(v,0,2.39,1.58):eyes(p),u=options.motion?0:1
  return {...b,y:b.y+a.hub*u,yaw:v.look?angle(v.yaw+PI):p.yaw,
   pitch:(v.look&&dachWaffe(v)?-.055:p.pitch)+(v.look?-1:1)*a.nicken*.47*u,roll:a.rollen*.49*u,fov:74,far:1350}
 }
 const optik=v.kind==='ac'
 const q=optik?v.optik:v.look?achse(v,0,1.88,1.57):eyes(p)
 return {...ort(q),yaw:v.look?angle(v.yaw+PI):p.yaw,pitch:p.pitch,
  roll:(v.bank||0)*.32,fov:optik?v.bildwinkel:74,far:optik?3100:1350}
}

// Jedes Geschoss wird im selben Kartenraum wie die Handwaffen weitergeführt.
// Aufgetroffene Druckgeschosse merken sich den Körperkontakt separat. Kein
// doppelter Treffer durch die Druckwelle und kein Effekt hinter einer Decke.
const rohre={
 heli:[['gatling',.042,818,74,0],['gl',.71,264,150,4.4]],
 tank:[['rocket',2.6,464,350,6],['lmg',.094,708,48,0]],
 ac:bordDaten
}
export function bordwaffe(v){return v.pave?.station==='bug'?bugDaten.bugmg:dachWaffe(v)?dachDaten[v.id]:v.kind==='ac'?bordDaten[v.waffe]:rohre[v.kind]?.[+v.secondary]}
const ladung=q=>q.pave==='bugmg'||q.pave==='rakete'?(q.version===4?bugDaten:alteBugDaten)[q.pave]:q.art==='car'?dachDaten[q.auto]:q.art==='ac'?bordDaten[q.waffe]:rohre[q.art][+q.sek]
const paveQuelle=(v,pave,seite,rueck=0)=>({pave,seite,abschuss:{
 zeit:v.pave.zeit,quer:v.pave.quer,bank:v.bank,nicken:v.lafette.nicken,rueck}})
function schiessen(s,map,v,i,dt,emit){
 if(v.pave&&(v.state!=='fahrt'||v.pave.station!=='tuer')){
  if(v.pave.station==='bug')bugFeuer(s,v,i,(name,seite,achse,ziel=null)=>{
   const {basis,start,richtung,block,yaw,pitch}=achse
   const quelle=block.body?basis:start
   const q={...ort(quelle),nr:++s.sw.ride.schuss,quelle:ort(quelle),richtung,art:'heli',
    ...paveQuelle(v,name,seite),sek:name==='rakete',flug:0,version:4,kammer:achse.kammer,ziel}
   if(q.sek)Object.assign(q,{ursprung:{...richtung},alter:0,verloren:false,bahn:[],teil:ziel?v.pave.lock.teil:null})
   if(block.body)einschlag(s,q,block,emit)
   else s.sw.ride.flug.push(q)
   s.stats.shots++
   const id=bugDaten[name][0]
   emit({type:'shot',id,pave:name,seite,yaw,pitch,version:q.version,kammer:q.kammer,ziel,origin:quelle,time:s.t,bord:true,schuss:q.nr})
   notice(s,quelle,id==='lmg'?111:175,false,'shot',-1)
  },dt,emit)
  return
 }
 const ac=v.kind==='ac',auto=dachWaffe(v)
 if(ac){
  if(!bordAbzug(v,i,dt,emit))return
 }else{
  if(auto&&(v.look||v.dach.sperre||v.dach.blockiert))return
  if(i.alt&&!auto){
   // Die gewählte Waffe bleibt die Schnittstelle für Abzug und Instrumente.
   if(v.kind==='tank'){
    const andere=v.zweitwaffe??={reload:0,heat:0,hot:false}
    for(const k of ['reload','heat','hot'])[v[k],andere[k]]=[andere[k],v[k]]
   }
   v.secondary=!v.secondary
   sound(emit,'latch')
  }
  if(v.kind!=='tank')v.zoom=!!i.aim
  if(v.kind==='heli'&&!heliSchuss(v,i,dt))return
  if(!(i.fire||i.pressed)||v.hot||v.reload>0||i.inputLocked||i.use||v.state!=='fahrt')return
 }
 const blick=fahrtBlick(s,map),[id,intervall]=bordwaffe(v)
 const heli=v.kind==='heli'?heliAchse(v):null
 const dach=auto?dachAchse(v):null
 const richtung=dach?.richtung||heli?.richtung||vec(blick.yaw,blick.pitch)
 let start,block
 if(auto){
  start=dach.start;block={body:null}
 }else if(heli){
  start=heli.start
  block=wall(s,heli.basis,richtung,len(heli.basis,start))
 }else if(v.kind==='tank'){
  ;({start,block}=panzerSchuss(s,v,blick,richtung))
 }else{
  start=add(blick,richtung,.93)
  const d=len(blick,start)
  block=wall(s,blick,{x:(start.x-blick.x)/d,y:(start.y-blick.y)/d,z:(start.z-blick.z)/d},d)
 }
 const quelle=block.body?ort(v.kind==='tank'?block.at:heli?.basis||blick):start
 const seriennummer=++s.sw.ride.schuss
 const q={...ort(quelle),nr:seriennummer,quelle:ort(quelle),richtung,art:v.kind,...(ac?{waffe:v.waffe}:{sek:v.secondary}),flug:0}
 if(auto)q.auto=v.id
 if(v.pave)Object.assign(q,paveQuelle(v,id,1,heli.rueck))
 if(block.body)einschlag(s,q,block,emit)
 else s.sw.ride.flug.push(q)
 s.stats.shots++
 emit({type:'shot',id,yaw:auto?v.turret:blick.yaw,pitch:heli||auto?v.pitch:blick.pitch,origin:quelle,time:s.t,bord:true,
  ...(ac?{acWaffe:v.waffe}:auto?{auto:v.id}:v.pave?{pave:id,seite:1,schuss:q.nr}:{})})
 if(ac)return
 notice(s,quelle,id==='lmg'?111:id==='m82'?148:175,false,'shot',-1)
 if(auto){v.reload=intervall;dachStoss(v,emit);return}
 v.reload=intervall;v.pull=id==='gatling'?.36:id==='lmg'?.2:id==='m82'?.42:1
 v.heat=Math.min(1,v.heat+(id==='gatling'?(v.pave?.016:.024):id==='lmg'?.046:id==='m82'?.083:.16))
 if(v.heat>=1)v.hot=true
}
function bordtreffer(s,q,w,kraft,emit,p,station=false,direkt=false){
 const v=s.sw.konvoi.find(v=>v.id===w)
 if(!v)return einschlagWagen(s,w,kraft,emit,ladung(q)[0],station,{at:p,bord:true,druck:!direkt})
 if(!vorOrt(v)||v.hp<=0)return
 const vorher={hp:v.hp,turm:v.waffenausfall,motor:v.antriebAus||v.antriebsausfall}
 if(direkt&&v.kind==='tank'&&q.waffe==='minigun'){
  bestaetigen(s,v,'abpraller',p,emit)
  return
 }
 einschlagWagen(s,w,kraft,emit,ladung(q)[0],station,{at:p,bord:true,druck:!direkt})
 // Ein blockiertes Laufwerk lässt die unabhängig versorgte Waffe in Betrieb.
 if(direkt&&!station&&!v.antriebsausfall&&v.hp>0&&v.hp<v.maxHP*.21&&gepanzert(v)&&v.anlass==='luftdienst'){
  v.antriebAus=true
 }
 bordbilanz(s,v,vorher,p,emit)
}
function einschlag(s,q,hit,emit){
 const [id,,,basis,radius]=ladung(q),kraft=basis*(q.glasFaktor??1)
 const spur=q.version===4?{pave:q.pave,schuss:q.nr,version:4,wasser:!!hit.wasser,seite:q.seite,
  fahrzeug:hit.body?.fahrzeug,teil:hit.body?.kind}:null
 const p=hit.at,w=hit.body?.fahrzeug,dir=q.richtung,a=add(p,dir,-.035)
 if(q.art==='tank'&&s.sw.werk){
  if(radius){
   const getroffen=karte(s.op).sperren.filter(b=>{
    if(b===hit.body)return true
    if(s.damage[b.damageId]||len(a,b)>radius+b.d)return false
    const nah={x:clamp(a.x,b.left,b.right),y:clamp(a.y,b.low,b.high),z:clamp(a.z,b.back,b.front)}
    return len(a,nah)<radius&&clear(s,a,nah)
   })
   for(const b of getroffen)durchbruch(s,b,emit)
  }else if(hit.body?.werkTeil&&hit.body.mat==='wood')durchbruch(s,hit.body,emit)
 }
 if(w)bordtreffer(s,q,w,kraft,emit,p,!!hit.body.station,true)
 // Deckung am Einschlagszeitpunkt prüfen. Auch indirekte Treffer gehen durch die Bordbilanz.
 if(radius)panzerDruck(s,a,radius,kraft,w,(id,wert,at)=>bordtreffer(s,q,id,wert,emit,at))
 if(hit.victim){
  const hp=hit.victim.hp
  injure(s,hit.victim,kraft,p,id,emit,{source:q.quelle,owner:'player',direct:true,distance:q.flug,hard:true})
  if(hit.victim.hp<hp)bestaetigen(s,hit.victim,'treffer',p,emit)
 }
 if(!radius){
  if(q.art==='ac')notice(s,a,74,false,'impact',-1)
  if(hit.body||spur)emit({type:'impact',mat:hit.body?.mat,pos:p,...spur,force:q.auto==='car2'?9:5,...(w?{normal:{x:-dir.x,y:-dir.y,z:-dir.z}}:{}),...(q.art==='ac'?{acWaffe:q.waffe}:{})})
  return
 }
 emit({type:'boom',klasse:radius<3||q.waffe==='spreng'?2:3,ball:radius*.47,pos:p,mat:hit.body?.mat,
  ...(q.pave?{pave:q.pave,schuss:q.nr}:{}),...spur})
 sound(emit,'explode',q.art==='ac'?null:p,{klasse:q.waffe==='minigun'?1:3,ball:radius*.47})
 for(const e of s.enemies){
  if(e===hit.victim||!active(s,e))continue
  const ziel={x:e.x,y:e.y+1-(e.duck||0),z:e.z},d=len(ziel,a)
  if(d>radius||!clear(s,a,ziel))continue
  const f=(1-d/radius)*kraft*.82
  const hp=e.hp
  injure(s,e,f,ziel,id,emit,{owner:'player',source:a,environment:true,explosive:true,druck:f,impuls:Math.min(1,f/115)})
  if(e.hp<hp)bestaetigen(s,e,'treffer',ziel,emit)
 }
 const dienst=!s.sw.flugplatz?.alt&&s.sw.flugplatz?.wagen
 for(const v of dienst?[...s.sw.konvoi,dienst]:s.sw.konvoi){
  if(v.id===w||!vorOrt(v)||v.hp<=0||gepanzert(v))continue
  const ziel=achse(v,0,0,1.22),d=len(a,ziel)
  if(d<radius&&clear(s,a,ziel,.03,false,v.id))bordtreffer(s,q,v.id,kraft*(1-d/radius),emit,ziel)
 }
 glasbruch(s,hit,emit)
 notice(s,a,Math.min(220,115+radius*14),false,'explosion')
}
function bodentreffer(s,q,d,weg){
 const hit=aimHit(s,q,d,weg)
 if(hit.body?.floor)seeKontakt(s,hit,d)
 return hit
}
function flugzeit(s,dt,emit){
 const ladungen=s.sw.ride.flug
 for(let j=ladungen.length-1;j>=0;j--){
  const q=ladungen[j]
  if(q.version===4&&q.pave==='rakete'){
   const hit=raketenflug(s,q,dt,bodentreffer)
   if(hit)einschlag(s,q,hit,emit)
   if(hit||q.flug>=reichweite)ladungen.splice(j,1)
   continue
  }
  const profil=ladung(q),d=profil[2]*dt
  const hit=profil[4]?aimHit(s,q,q.richtung,d):schussbahn(s,q,q.richtung,d,emit,q)
  if(q.version===4&&hit.body?.floor)seeKontakt(s,hit,q.richtung)
  if(hit.victim||hit.body){
   einschlag(s,q,hit,emit);ladungen.splice(j,1)
  }else{
   Object.assign(q,hit.at);q.flug+=d
   if(q.flug>1350)ladungen.splice(j,1)
  }
 }
}
function kuehlen(w,dt){
 w.heat=Math.max(0,w.heat-dt*(w.hot?.31:.13))
 if(w.heat<=.26)w.hot=false
}
// dt läuft in Welttakten, real in Spielergeschosszeit und move auf der
// Bewegungsuhr. Daher kein zweites Anwenden des Fokusfaktors.
export function fahren(s,map,i={},dt,real,emit=()=>{},move=real){
 const f=s.sw.ride
 if(!f||s.mode!=='play')return false
 if(f.flug.length&&real)flugzeit(s,real,emit)
 f.zeit+=real
 for(const v of f.flotte){
  if(v.kind==='heli'&&vorOrt(v))heliMotor(v,dt)
  if(v.pave)paveUhren(v,dt,emit)
  if(v.state==='ruf')seilfahrt(s,map,v,{},dt,0,emit)
  if(lauf(v)&&['bereit','halt','abgestellt'].includes(v.state))v.door=clamp(v.door+dt*2.1)
  v.pull=Math.max(0,v.pull-real*3.75)
  if(v.kind==='ac')bordUhren(v,dt)
  if(v.kind==='tank'){
   const rest=(v.secondary?v.zweitwaffe:v)?.reload
   if(rest>.49&&rest-dt<=.49)sound(emit,'chainLoad',v)
   if(v.zweitwaffe){
    v.zweitwaffe.reload=Math.max(0,v.zweitwaffe.reload-dt)
    kuehlen(v.zweitwaffe,dt)
   }
  }
  v.reload=Math.max(0,v.reload-dt)
  if(dachWaffe(v)){dachUhren(v,dt,emit,v.id===s.sw.seat);continue}
  kuehlen(v,dt)
 }
 const v=eigeneFahrt(s)
 if(!v)return false
 if(v.state==='ein'||v.state==='aus'){übergang(s,map,v,move,emit);return true}
 if(i.inputLocked||!s.p.hp)i={inputLocked:true}
 // Den ersten Stickimpuls abwarten, damit das Pad dieselbe Chance hat
 // wie die bereits vor Kapitelbeginn erkannte Touch-Steuerung.
 if(dachWaffe(v)&&v.id==='car1'&&!v.dach.bekannt&&!i.inputLocked&&
    (i.x||i.z||i.dx||i.dy||i.aim||i.alt||i.fire||i.pressed||f.zeit>=1.1)){
  v.dach.bekannt=true
  if(f.zeit<5.2)emit({type:'hint',text:dachHilfe(),duration:5.2})
 }
 if(!dt)i={...i,alt:false,pressed:false}
 if(strasse(v))strassenfahrt(s,map,v,i,move,emit)
 else if(lauf(v))seilfahrt(s,map,v,i,dt,move,emit)
 else if(v.pave&&v.state==='fahrt'){
  const q=paveFlug(v,s.p,i,dt,emit)
  i=q.druck;fest(s.p,fahrer(v));phase(s,q.phase)
  if(v.pave.zeit>=landung){
   v.state='halt';v.speed=v.bank=0;s.sw.passed.heli=true;fest(s.p,fahrer(v))
   sound(emit,'latch');meldung(emit,'Aufgesetzt · F zum Aussteigen')
  }
 }else if(v.state==='fahrt')fliegen(s,map,v,dt,emit)
 if(v.flugschutz&&dt)flugschutzSchritt(s,v,fahrtBlick(s,map),i,dt,emit)
 if(s.mode==='play'&&(rohre[v.kind]||dachWaffe(v))&&dt)schiessen(s,map,v,i,dt,emit)
 return true
}
const z=(a,max=16000)=>Number.isFinite(a)&&Math.abs(a)<=max
const punkt=q=>q&&z(q.x)&&z(q.y,2000)&&z(q.z)
const zahl=(n,limit)=>z(n,limit)&&n>=0
export function pruefeFahrt(s,map){
 const {seat,ride:r,passed}=s.sw
 // 2 × 32 MG-Geschosse (1350 m / 868 m/s × 20 Hz) + zwei volle
 // Raketenladungen. Acht Plätze für Übergänge und alte Flugstände.
 if(!r||!abwehrGueltig(s)||!Array.isArray(r.flotte)||!Array.isArray(r.flug)||
  r.flug.length>(s.sw.n===10?64:s.sw.n===6&&r.flotte.some(v=>v?.pave?.waffenVersion===4)?88:42)||!zahl(r.zeit,1e7)||
  !Number.isSafeInteger(r.schuss)||r.schuss<0||!passed||Array.isArray(passed))return false
 const soll=Object.keys(fahrten).filter(id=>map.routes?.[id]&&fahrzeug(map,id))
 if(r.paveVersion!==undefined&&(s.sw.n!==6||r.paveVersion!==3)||
   s.sw.n===6&&s.sw.dienstVersion===3&&r.paveVersion!==3)return false
 if(typeof passed!=='object'||Object.entries(passed).some(([id,gilt])=>!soll.includes(id)||gilt!==true))return false
 if(s.sw.belegt!=null&&s.sw.belegt!==seat||r.treffer!=null&&!zahl(r.treffer,s.t+.001))return false
 if(soll.length!==r.flotte.length||seat!==null&&!soll.includes(seat))return false
 for(const [j,v] of r.flotte.entries()){
  if(v?.id==='ac'&&v.maxHP===1&&v.hp===1&&!s.sw.schutzflug)v.hp=v.maxHP=fahrten.ac[2]
  if(v?.id!==soll[j]||!punkt(v)||fahrten[v.id][0]!==v.kind||fahrten[v.id][2]!==v.maxHP||!zahl(v.hp,v.maxHP))return false
  if(!flugschutzGueltig(s,v))return false
  if(strasse(v)?!pruefeAntrieb(v)||!gueltigeKontakte(s,v):v.kontakte!==undefined)return false
  if(v.pave!==undefined?v.kind!=='heli'||r.paveVersion!==3||!pruefePave(v,s.sw):v.kind==='heli'&&r.paveVersion!==undefined)return false
  if(s.sw.n===3&&v.kind==='car'?!dachGueltig(v):v.dach!==undefined)return false
  if(map.bounds&&['x','y','z'].some((k,i)=>v[k]<map.bounds[i][0]-6||v[k]>map.bounds[i][1]+6))return false
  if(!z(v.yaw,7)||!z(v.turret,7)||!z(v.pitch,1.6)||!z(v.bank,.3)||!z(v.speed,40)||!zahl(v.km,1e7)||!zahl(v.door,1)||!z(v.steer,1.01))return false
  if(!zahl(v.heat,1)||!zahl(v.pull,1)||!zahl(v.reload,3)||!z(v.hit,1e7)||!zahl(v.meter,fahrweg(map,v).sum+.01))return false
  if(['hot','reverse','secondary','zoom','look','bremse'].some(k=>typeof v[k]!=='boolean'))return false
  if(v.kind==='tank'){
   const w=v.zweitwaffe
   if(w!==undefined&&(!w||!zahl(w.reload,2.6)||!zahl(w.heat,1)||typeof w.hot!=='boolean'))return false
   if(v.stufe!==undefined&&![0,1,2].includes(v.stufe))return false
   if(['motorBis','turmBis','ketteBis'].some(k=>v[k]!==undefined&&!zahl(v[k],s.t+3.61)))return false
   if(['zielen','waerme'].some(k=>v[k]!==undefined&&typeof v[k]!=='boolean'))return false
  }
  if(!['bereit','ein','fahrt','halt','aus','ruf','abgestellt'].includes(v.state)||v.state==='ruf'&&!lauf(v))return false
  if(['ein','fahrt','halt','aus'].includes(v.state)!==(v.id===seat))return false
  if(v.id===seat&&v.state!=='ein'&&s.sw.belegt!==seat)return false
  if(v.id===seat&&(!v.hp||v.state==='ein'&&!punkt(v.einstieg)||v.state==='aus'&&!punkt(v.ausgang)))return false
  if(v.id===seat&&['fahrt','halt'].includes(v.state)&&len(s.p,fahrer(v))>.06)return false
  if(v.state==='ein'||v.id===seat&&v.kind==='ac'){
   if(!punkt(v.einstieg)||!z(v.einstieg.yaw,7)||!z(v.einstieg.pitch,1.6))return false
  }
  if(v.kind==='ac'){
   const weg=fahrweg(map,v)
   if(!pruefeFlugplatz(s,v,weg.sum))return false
   if(v.id===seat&&(!punkt(v.sessel)||len(v.sessel,achse(v,0,.93))>.01))return false
   if(v.id===seat&&v.state!=='ein'&&(!punkt(v.optik)||len(v.optik,position(weg,v.meter))>.01))return false
  }
  if(v.kind==='heli'&&(!lafetteGueltig(v)||passed.heli&&v.meter<fahrweg(map,v).sum-.01))return false
  if(['ein','aus'].includes(v.state)&&!zahl(v.zeit,1.04))return false
  if(lauf(v)&&(!z(v.innenX??0,1.1)||!z(v.innenZ??0,1.21)))return false
  if(v.kind==='kabine'&&(!Array.isArray(v.halte)||v.halte.length!==2||v.halte[0]!==map.routes[v.id][0].y||v.halte[1]!==map.routes[v.id].at(-1).y))return false
  if(v.kind==='ac'&&(!bordGueltig(v,r)||len(v,map.nodes.Fernstation)>.01))return false
  if(lauf(v)||v.kind==='heli'&&!v.pave){
   const erwartet=position(fahrweg(map,v),v.meter)
   if(len(v,erwartet)>.01)return false
  }
 }
 const serien=new Set()
 for(const q of r.flug){
  if(!punkt(q)||!punkt(q.quelle)||!punkt(q.richtung)||!Number.isSafeInteger(q.nr)||q.nr<1||q.nr>r.schuss||serien.has(q.nr))return false
  if(!zahl(q.flug,1350)||q.glasFaktor!==undefined&&(!zahl(q.glasFaktor,.88)||q.glasFaktor<.01))return false
  if(q.art==='car'){
   if(s.sw.n!==3||!soll.includes(q.auto)||!dachGeschoss(q,r))return false
  }else if(!rohre[q.art]||!soll.includes(q.art)||q.auto!==undefined)return false
  if(q.art==='ac'?('sek' in q||!Object.hasOwn(bordDaten,q.waffe)||typeof q.waffe!=='string'):('waffe' in q||typeof q.sek!=='boolean'))return false
  const t=q.richtung
  if(r.paveVersion===3?q.art!=='heli'||!pruefePaveSchuss(r.flotte.find(v=>v.pave),q,ladung(q)[2],s.sw):q.pave!==undefined||q.abschuss!==undefined||q.version===4)return false
  if(q.art==='ac'){
   const v=r.flotte.find(w=>w.kind==='ac')
   const weg=fahrweg(map,v),b=position(weg,v.meter)
   const alt=q.waffe.startsWith('alt-')
   if(alt&&!s.sw.flugplatz?.alt)return false
   // In der früheren Endstellung war Schiessen auch über den Horizont möglich.
   const endschuss=alt&&v.meter>=weg.sum-.01&&['halt','aus','abgestellt'].includes(v.state)
   // Bogenlänge seit dem Abschuss begrenzt den Abstand zur damaligen
   // Mündung. Die Geschossuhr kann im Fokus nur schneller laufen.
   if(['bereit','ein'].includes(v.state)||t.y>=0&&!endschuss||len(b,q.quelle)>1.1+30*q.flug/ladung(q)[2])return false
    if(v.platzVersion===3){
     // Vom tatsächlichen Projektilursprung über die 93 cm lange Mündung
     // zur damals erreichten Bahn. Auch im Fokus läuft die Optik nicht vor.
     const start=add(q.quelle,t,-.93),frueh=v.meter-.02-weg.sum*flugfaktor(s.sw.flugplatz)/zeitleiste(s.sw.flugplatz).dauer*q.flug/ladung(q)[2]
     if(!weg.p.some((p,i)=>{
      if(!i||p.at<frueh)return false
      const a=weg.p[i-1]
      if(a.at>v.meter)return false
      const d=p.at-a.at
      const u=clamp(((start.x-a.x)*(p.x-a.x)+(start.y-a.y)*(p.y-a.y)+(start.z-a.z)*(p.z-a.z))/(d*d))
      return a.at+d*u>=frueh&&a.at+d*u<=v.meter+.015&&len(start,naht(a,p,u))<.015
     }))return false
    }
  }
  if(Math.abs(1-Math.hypot(t.x,t.y,t.z))>1e-6||!(q.version===4&&q.pave==='rakete')&&len(q,add(q.quelle,t,q.flug))>.015)return false
  serien.add(q.nr)
 }
 return true
}

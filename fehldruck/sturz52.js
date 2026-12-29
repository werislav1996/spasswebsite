// Kurze Übergänge bis zur freien Bewegung. Der Haltepunkt liegt in der
// Spielwelt. Nur ein wirklich berührtes Hindernis trägt das Körpergewicht.
import {clamp,ground,sound,vec,wall} from './space.js'
import {floorAt} from './layout.js'
import {duty} from './dienst.js'
import {stuetzlast56} from './gelenke55.js'
import {ort} from './impact-gelenke.js'

const belag={metal:6.7,wet:4.7,wood:8.1,tile:6.4,snow:11.8,earth:12.2,filz:13.5}
const unten={x:0,y:-1,z:0}
const griffe=['sinken','wand','moebel','hand']
const flaechen=['metal','wood','glass','concrete']
const frei=(e,i)=>{
 const arm=i===6?'armL':'armR'
 return !e.impact?.missing?.[arm]&&!(e.impact?.damage?.[arm]>=100)
}
export function gewicht52(s,e){
 const schwer=e.kind==='heavy'||e.shield||duty(e,s)?.id==='lmg'
 const panzer=e.vest>0||e.impact?.last?.material==='plate'
 const ausruestung=schwer ? .17 : panzer ? .10 : 0
 const verlust=e.impact?.missing
 let abzug=0
 if(verlust)for(const key of ['armL','armR','legL','legR']){
  if(!verlust[key])continue
  const art=e.impact.schnitt52?.[key]
  abzug+=art==='hand'?.007:art==='foot'?.015:art==='forearm'?.024:art==='shin'?.05:key.startsWith('arm')?.045:.098
 }
 // Derselbe Dienstposten behält seine Statur beim Laden und im Film.
 const dienst=duty(e,s)?.id
 const statur=dienst==='pump'||dienst==='double'?.057:dienst==='compact'||e.kind==='melee'?-.056:
  dienst==='rifle'||dienst==='carbine'?.032:0
 return clamp(1+statur+ausruestung-abzug,.78,1.23)
}

export function vorbereiten52(s,e,b,p,info){
 const reibung=belag[ground(e,s)]
 if(reibung)b.reibung52=reibung
 if(e.ko||b.strength>=5.85||p.low>.45||e.vy<-1||info.thermal||info.explosive)return
 const dir=vec(e.fall??e.yaw)
 const blick=Math.cos((e.fall??e.yaw)-e.yaw)
 const seite=Math.sin((e.fall??e.yaw)-e.yaw)
 const hand=seite<0?6:7
 const erste=frei(e,hand)?hand:13-hand
 const haende=frei(e,erste)&&blick>-.29
 if(b.art==='wand'||b.art==='kante'){
  const moebel=b.art==='kante'
  const start=moebel?{x:p.hip.x,y:e.y+.51,z:p.hip.z}:p.chest
  const h=wall(s,start,dir,1.48)
  if(!h.body||h.body.kind==='pane'||h.body.kind==='guardBar')return
  const {mat,high,left,right,back,front}=h.body
  const quer=Math.min(Math.abs(h.at.x-left),Math.abs(h.at.x-right))<
   Math.min(Math.abs(h.at.z-back),Math.abs(h.at.z-front))
  const dx=quer?Math.sign(dir.x):0,dz=quer?0:Math.sign(dir.z)
  if(!dx&&!dz||moebel&&(!Number.isFinite(high)||high-e.y<.35||high-e.y>1.18))return
  b.stuetz52={art:moebel?'moebel':'wand',hand:haende?erste:0,
   beide:haende&&Math.abs(seite)<.56,dx,dz,x:h.at.x,z:h.at.z,y:moebel?high:h.at.y,
   material:flaechen.includes(mat)?mat:'concrete'}
  return
 }
 // Ein leichter, tödlicher Rumpftreffer lässt die Beine erst nach dem
 // Einknicken los. Keine Verzögerung der Trefferwertung oder Entwaffnung.
 if(info.id&&!info.heavy&&b.strength<2.25&&(info.walk||0)<.8&&
   ['sacken','bauch','anschlag','deckung','laden'].includes(b.art)&&
   (info.bodyZone==='abdomen'||info.bodyZone==='chest')){
  b.stuetz52={art:'sinken',dauer:(b.art==='bauch'?.44:.32)-b.strength*.05}
  return
 }
 if(haende&&['stolpern','knie','sprint','seite','umdrehen','stufe','treppe','griffverlust','sacken'].includes(b.art))
  b.stuetz52={art:'hand',hand:erste,beide:Math.abs(seite)<.52}
}

// Gedämpfte Annäherung mit begrenzter Handgeschwindigkeit. Auch die
// ausgestreckte Hand durchläuft danach Gelenkgrenzen und Kollisionsprüfung.
function greifen(q,x,y,z,dt){
 const g=1-Math.exp(-dt*39),k=1/Math.max(.036,Math.hypot(x-q.x,y-q.y,z-q.z)/7)
 q.vx+=((x-q.x)*k-q.vx)*g
 q.vy+=((y-q.y)*k-q.vy)*g
 q.vz+=((z-q.z)*k-q.vz)*g
}
export function bewegen52(s,e,b,n,t,dt){
 const h=b.stuetz52
 if(!h)return 0
 const [f,m,o]=n
 if(t>1.3){delete b.stuetz52;return 0}
 if(h.art==='sinken'){
  const u=clamp(t/h.dauer),halt=1-clamp((u-.64)/.36)
  if(!halt)return 0
  const brems=Math.exp(-16*dt*halt)
  for(const q of [f,m,o]){
   q.vx*=brems;q.vz*=brems
   q.vy+=(17.6-9*q.vy)*dt*halt
  }
  m.vy-=3.6*dt
  const v=vec(e.yaw)
  o.vx+=dt*v.x*4;o.vz+=dt*v.z*4
  if(n[6])for(const i of [6,7])if(frei(e,i)){
   const r=(i===6?-1:1)*.073
   greifen(n[i],m.x+v.x*.205-v.z*r,m.y+.128,m.z+v.z*.205+v.x*r,dt)
  }
  return .68*u
 }
 const wand=h.art==='wand',tisch=h.art==='moebel'
 // Ein kippender Tisch kann während des Abstützens wegklappen. Den
 // ursprünglichen Griffpunkt dann sofort lösen, auch vor der Ruhephase.
 if(tisch){
  const auflage=wall(s,{x:h.x+h.dx*.036,y:h.y+.053,z:h.z+h.dz*.036},unten,.08)
  if(!auflage.body||Math.abs(auflage.at.y-h.y)>.016){delete b.stuetz52;return 0}
 }
 const vor=vec(e.fall??e.yaw)
 const dauer=t-(h.seit??t)
 if(wand&&h.seit!=null&&dauer<.54){
  // Die Schulter bleibt kurz an der Wand. Der Rumpf rutscht abwärts,
  // während die Füsse vor der Wand auf dem Boden nach aussen gleiten.
  const druck=dt*(1-dauer/.54)
  o.vx+=h.dx*11*druck;o.vz+=h.dz*11*druck
  o.vy+=druck*(9-5*o.vy)
  f.vx-=h.dx*24*druck;f.vz-=h.dz*24*druck
  m.vy-=druck*6
 }
 if(tisch&&t<.56){
  const abstand=(h.x-m.x)*h.dx+(h.z-m.z)*h.dz
  if(abstand<.44&&abstand>-.35){
   // Das Becken kippt an der Kante. Mit ausreichendem Schwung heben
   // sich die Beine nach, bei langsamem Fall bleibt der Bauch aufliegen.
   const fort=b.strength>=3.5
   const k=dt*clamp(1-t/.62)
   o.vx+=h.dx*(fort?24:11)*k;o.vz+=h.dz*(fort?24:11)*k
   if(fort){
    m.vy+=k*clamp((h.y+.25-m.y)*130-6*m.vy+17,0,47)
    f.vy+=k*31
   }
  }
 }
 const absetzen=h.gegriffen!=null?t-h.gegriffen:-1
 if(absetzen>=0&&absetzen<.14)o.vy+=dt*(12-5*o.vy)*(1-absetzen/.14)
 if(n[6]&&h.hand&&absetzen<.18&&t<.84){
  for(const i of [6,7]){
   if(!frei(e,i)||h.hand!==i&&(!h.beide||t<.067))continue
   const arm=n[i-2],seite=(i===6?-1:1)*.178
   if(tisch||wand){
    const tiefe=wand?-.042:.187
    const y=wand?Math.min(arm.y+.04,h.y):h.y+(t<.09?.21:.058)
    greifen(n[i],h.x+h.dx*tiefe-h.dz*seite,y,h.z+h.dz*tiefe+h.dx*seite,dt)
   }else{
    const x=arm.x+vor.x*.241,z=arm.z+vor.z*.241
    const y=Math.max(arm.y-.85,floorAt(x,z,arm.y,s)+.021)
    greifen(n[i],x,y,z,dt)
   }
  }
 }
 return wand&&h.seit!=null?clamp(1-dauer/.62):tisch?.32:0
}

export function stuetzen52(s,e,b,n,i,t,land,tempo,emit){
 const h=b.stuetz52
 if(!h?.hand||h.gegriffen!=null||!frei(e,i)||i!==h.hand&&!h.beide)return
 const q=n[i],wand=h.art==='wand'
 if(wand){
  if(!wall(s,q,{x:h.dx,y:0,z:h.dz},.109).body)return
 }else if(!land||h.art==='moebel'&&Math.abs(q.y-h.y-.087)>.037)return
 h.gegriffen=t
 stuetzlast56(e,n,i,h)
 if(emit)sound(emit,'stuetze52',ort(q),{art:h.art,surface:h.material||ground(q,s),
  speed:Math.max(1.5,tempo),target:e.id})
}

export function gleiten52(e,b,n,t,prall,emit){
 const h=b.stuetz52
 if(h?.art!=='wand')return
 if(h.seit==null&&prall?.art==='wand')h.seit=t
 if(h.seit!=null&&!h.gerieben&&t-h.seit>.075&&n[2].vy<-.35){
  h.gerieben=true
  if(emit)sound(emit,'stuetze52',ort(n[2]),{art:'gleiten',surface:h.material,speed:-n[2].vy,target:e.id})
 }
}

export function pruefeHalt52(s,b){
 if(b.reibung52!=null&&!Object.values(belag).includes(b.reibung52))return false
 const h=b.stuetz52
 if(h==null)return true
 if(!griffe.includes(h.art)||!b.nodes&&!b.simple)return false
 if(h.art==='sinken')return Number.isFinite(h.dauer)&&h.dauer>=.20&&h.dauer<=.44
 if(![0,6,7].includes(h.hand)||typeof h.beide!=='boolean'||h.gerieben!=null&&typeof h.gerieben!=='boolean')return false
 for(const zeit of [h.gegriffen,h.seit])
  if(zeit!=null&&(!Number.isFinite(zeit)||zeit<0||zeit>1.31||zeit>b.time-b.start+.002))return false
 if(h.art==='hand')return true
 return flaechen.includes(h.material)&&[h.x,h.y,h.z].every(q=>Number.isFinite(q)&&Math.abs(q)<(s.sw?8010:256))&&
  [-1,0,1].includes(h.dx)&&[-1,0,1].includes(h.dz)&&Math.abs(h.dx)+Math.abs(h.dz)===1
}

// Spuren entstehen in Weltzeit. Gehbewegung, Wetter und Sicht sind auch
// bei ausgeschalteter Druckfarbe dieselben. Der Renderer hat keinen Schreibzugriff.
import {stofflauf56} from './fluss56.js'
import {hinzufuegen54,quellenGueltig54,bindenGueltig55} from './wundort54.js'
import {koerper} from './impact-pose.js'
import {ablauf53,auswaschen53,auftragen53,auftraege53} from './spritzer-bestand53.js'
import {loeschquelle52} from './brandorte52.js'
import {dist,ground,clear} from './space.js'
import {floorAt} from './layout.js'
import {karte} from './swiss-karte.js'
import {wetterlage,dachfelder,ueberdacht} from './swiss-wetter.js'

// Nur die Spurdauer beeinflusst die Nutzbarkeit. Qualitäts- und Gewaltstufe
// ändern die Farbe, niemals die Chance, eine Spur aufzuspüren.
const einstellungen=new WeakMap(),regenprobe=new WeakMap(),kontakt55=new WeakSet()
export const dauer51=o=>Math.round(5+50*(o.spurdauer??.5))
// Ein abgelaufener Hinweis darf beim Verlängern der Spurdauer nicht
// wieder auftauchen. Die Lache bleibt als abgeschlossene Auflage markiert,
// damit eine spätere Druckwelle sie nicht von Neuem entstehen lässt.
function abgelaufen(s,q,max=Infinity){
 if(!q)return false
 if(!q.abgelaufen53&&spurRest52(s,q,null,max)<=0)q.abgelaufen53=true
 return q.abgelaufen53
}
export function spurProfil52(s,o){
 if(o.gore==='uncut'&&o.blutmenge!==0&&o.ausruestung52!==0)kontakt55.add(s)
 else kontakt55.delete(s)
 const neu=dauer51(o),alt=einstellungen.get(s)
 if(alt===neu)return
 if(alt==null){einstellungen.set(s,neu);return}
 einstellungen.set(s,Math.min(alt,neu))
 const d=einstellungen.get(s)
 if(s.faehrte51)s.faehrte51=s.faehrte51.filter(q=>spurRest52(s,q)>0)
 const schuh=q=>{
  if(q?.sohle51?.at!=null&&spurRest52(s,q.sohle51)<=0)delete q.sohle51
 }
 schuh(s.p)
 ablauf53(s.p,s.t,d)
 for(const g of s.w?.slots||[])ablauf53(g,s.t,d)
 for(const q of s.abgelegt142||[])ablauf53(q.gun,s.t,d)
 for(const e of s.enemies){
  abgelaufen(s,e.impact?.lache)
  abgelaufen(s,e.stain,16)
  schuh(e)
  ablauf53(e,s.t,d)
  ablauf53(e.drop?.gun,s.t,d)
  ablauf53(e.sideDrop?.gun,s.t,d)
 }
 einstellungen.set(s,neu)
}
export function spurRest52(s,q,o=null,max=Infinity){
 if(q.abgelaufen53)return -1
 const dauer=o?dauer51(o):einstellungen.get(s)??30
 return Math.min(max,dauer)*(q.nass??1)-(s.t-q.at)
}
export function spurLesbar52(s,q,max){
 return s.t>=q.at&&spurRest52(s,q,null,max)>0&&Math.abs(floorAt(q.x,q.z,q.y+.055,s)-q.y)<.055
}
const daecher=new WeakMap(),grenze=64
export function feucht51(s,q){
 if(ground(q,s)==='wet')return .37
 if(!s.sw)return 1
 const w=wetterlage(s.sw.n,s.t)
 if(w.schnee||w.menge<.09)return 1
 const m=karte(s.op)
 if(!daecher.has(m))daecher.set(m,dachfelder(m))
 return ueberdacht(daecher.get(m),q.x,q.y+.06,q.z)?1:1-.7*w.menge
}
const ort=e=>({x:e.x,y:e.y,z:e.z})
const setzen=(a,q)=>{a.x=q.x;a.y=q.y;a.z=q.z}
const rund=x=>Math.round(x*1000)/1000
function druck(s,e,art,x,z,d,w){
 const y=floorAt(x,z,e.y+.14,s)
 if(!Number.isFinite(y)||Math.abs(e.y-y)>.22)return
 const q={x:rund(x),y:rund(y),z:rund(z),d:rund(d),w:rund(Math.atan2(Math.sin(w),Math.cos(w))),
  art,id:e===s.p?-1:e.id,at:s.t}
 q.nass=rund(feucht51(s,q))
 const a=s.faehrte51??=[]
 if(a.length===grenze)a.shift()
 a.push(q)
}
export function blutbeginn(s,e,info,wert,pose){
 if(info.lethal||info.ko||!e.hp){delete e.blut51;delete e.sohle51;return}
 if(!e.impact||e.impact.last?.at!==s.t||info.thermal||info.abgefangen||info.neutral||info.boss||
    e.impact.last?.material!=='body'||info.load==='soft'||e.resigned)return
 const stark=wert>=43||e.hp<=28||info.explosive||Object.keys(e.impact.missing).length>0
 // Auch einzelne Körner und leichte Serientreffer können eine kleine
 // Stelle hinterlassen, ohne das optionale LP-Intervall auszulösen.
 if(!stark&&wert<(info.pellets>1||info.explosive?5:9))return
 const alt=e.blut51
 if(alt&&alt.bis>s.t&&!(e.verbandAt>=alt.seit&&e.verbandAt!==alt.versorgt55)){
  alt.bis=Math.max(alt.bis,s.t+(stark?9:4));alt.stark||=stark
  alt.links=info.bodyZone?.endsWith('L')??false
 }else e.blut51={...ort(e),seit:s.t,bis:s.t+(stark?9:4),takt:s.t+1,stark,links:info.bodyZone?.endsWith('L')??false,ab:s.t+.18}
 hinzufuegen54(e,pose||koerper(e,s.t),s.t,info,stark)
}
function tropfen(s,e,b){
 const t=s.t
 if(e.verbandAt>=b.seit&&e.verbandAt!==b.versorgt55||!e.hp||e.board||e.ko||e.resigned||e.escaped||e.drillAbsent){
  delete e.blut51;return
 }
 if(t>=b.takt&&b.takt<=b.bis){
  // Die optionale Erschöpfung kann niemanden selbständig töten.
  // Eine ältere schwere Stelle kann schon geschlossen sein, während
  // eine leichtere noch sichtbar ist. Das Fälligkeitsdatum zählt.
  if(s.blutverlust51&&b.stark&&e.hp>1&&(!b.stellen54?.length||
     b.stellen54.some(q=>q.stark&&q.bis>=b.takt-1e-6))){
   const vorher=e.hp
   e.hp=Math.max(1,e.hp-1)
   if(s.probe53)e.blutLp55=(e.blutLp55||0)+vorher-e.hp
  }
  b.takt+=1
 }
 if(t>b.bis){delete e.blut51;return}
 if(b.stellen54?.length){
  b.stellen54=b.stellen54.filter(q=>t<=q.bis)
  // Ein älterer Spielstand kann noch eine allgemeine Quelle ohne Orte haben.
  if(b.stellen54.length)b.stark=b.stellen54.some(q=>q.stark)
 }
 if(t<b.ab)return
 const zieht=e.rescuedBy!=null||e.impact?.posture==='crawl'
 const d=dist(b,e)
 if(zieht&&d<.135||!zieht&&d<.28&&t<b.ab+.67)return
 const w=Math.atan2(e.x-b.x,b.z-e.z),breite=b.links?-.125:.125
 if(zieht&&d<=.84&&Math.abs(b.y-e.y)<.16&&clear(s,{...b,y:b.y+.12},{x:e.x,y:e.y+.12,z:e.z})){
  druck(s,e,'zug',(b.x+e.x)*.5,(b.z+e.z)*.5,Math.min(.86,d+.13),w)
 }else if(!e.vy&&b.stellen54?.length){
  const p=koerper(e,t)
  for(const q of b.stellen54){
   if(t-q.ab<.18||q.naechste>t)continue
   const a=stofflauf56(p,e,q,t).b,breite=(q.stark?.193:.114)*(.76+.24*Math.min(1,q.bis-t))
   const ok=clear(s,{x:e.x,y:a.y,z:e.z},a,.01)
   druck(s,e,'tropfen',ok?a.x:e.x,ok?a.z:e.z,breite,e.yaw+t)
   q.naechste=t+(q.stark?.21:.49)
  }
 }else if(!e.vy){
  const x=e.x+breite*Math.cos(e.yaw),z=e.z+breite*Math.sin(e.yaw)
  druck(s,e,'tropfen',x,z,(b.stark?.205:.125)*(1+.2*Math.sin(17*t)),e.yaw+t)
 }
 setzen(b,e);b.ab=t+(zieht?.1:b.stark?.21:.35)
}
// Verbinde nur frische Ränder auf demselben freien Boden. Die Brücke
// bekommt die kürzere Restzeit, auch wenn die jüngere Lache noch wächst.
export function verbindung53(s,a,b,o=null){
 if(Math.abs(a.y-b.y)>.035||Math.abs(a.x-b.x)>1.34||Math.abs(a.z-b.z)>1.34)return
 const d=dist(a,b)
 if(d<.06||d>(a.d+b.d)*.47)return
 const alter=Math.min(s.t-a.at,s.t-b.at)
 if(alter<.26||d>(a.d+b.d)*.47*Math.min(1,.18+.55*alter))return
 const x=(a.x+b.x)*.5,z=(a.z+b.z)*.5,y=a.y
 const rest=Math.min(spurRest52(s,a,o),spurRest52(s,b,o))
 if(rest<=0||Math.abs(floorAt(x,z,y+.06,s)-y)>.035||!clear(s,{...a,y:y+.075},{...b,y:y+.075}))return
 const w=Math.atan2(a.x-b.x,b.z-a.z)
 return {x,y,z,d:Math.min(a.d,b.d)*.65,w,lang:d+.13,rest,alter}
}
function sohle(s,e,lachen){
 if(e.vy||e.board||e.escaped||e.drillAbsent||e.resigned||e!==s.p&&(!e.hp||e.rescuedBy!=null||e.impact&&e.impact.posture!=='stand')||
    e===s.p&&(s.sw?.seat||s.transit||e.ground===false))return
 let b=e.sohle51
 if(b&&(s.t>=b.bis||b.at!=null&&spurRest52(s,b)<=0||dist(b,e)>2.4||Math.abs(b.y-e.y)>.66)){delete e.sohle51;b=null}
 for(const l of lachen){
  if(Math.abs(e.y-l.y)>.2||Math.abs(e.x-l.x)>1||dist(e,l)>l.d*.39)continue
  if(!b)b=e.sohle51={...ort(e),links:false}
  b.at=l.at;b.nass=l.nass
  b.bis=s.t+Math.min(4,spurRest52(s,l,null,24));b.rest=6
  return
 }
 if(!b||dist(b,e)<.465)return
 const w=Math.atan2(e.x-b.x,b.z-e.z),seite=b.links?-.116:.116
 druck(s,e,b.links?'links':'rechts',e.x+seite*Math.cos(w),e.z+seite*Math.sin(w),.23+.021*b.rest,w)
 setzen(b,e);b.links=!b.links
 if(--b.rest<=0)delete e.sohle51
}
const naesse53=new WeakMap()
function nassreinigen(s,key,p,dauer){
 if(!key||!ablauf53(key,s.t,dauer))return
 if(loeschquelle52(s,p))auswaschen53(key,.27)
 else if(s.sw)auswaschen53(key,.085*(1-feucht51(s,p)))
}
// Bewegt eine Druckwelle einen Körper erneut, zeichnet nur der über den
// Boden schleifende Brustkontakt eine Spur. Kein Strich während des Flugs.
function schleifen53(s,e,l){
 const q=(e.bodyFall?.nodes||e.bodyFall?.simple)?.[2]
 if(!q||e.ko||!spurLesbar52(s,l,24))return
 // Der gespeicherte Geschwindigkeitsvektor genügt zur Rekonstruktion
 // des letzten Spurentakts, auch direkt nach dem Laden.
 const d=Math.hypot(q.vx,q.vz)*.075
 if(!(d>.046)||Math.abs(q.vy)>.74)return
 const y=floorAt(q.x,q.z,q.y+.03,s)
 if(q.y-y>.27||q.y-y<.02||Math.abs(y-e.y)>.17)return
 const f=.075*Math.min(1,.72/d)
 const p={x:q.x-q.vx*f,y:y+.1,z:q.z-q.vz*f}
 if(Math.abs(floorAt(p.x,p.z,p.y,s)-y)>.08||!clear(s,p,q))return
 const x=(q.x+p.x)/2,z=(q.z+p.z)/2,w=Math.atan2(q.vx,-q.vz)
 druck(s,e,'zug',x,z,Math.min(d,.72)+.13,w)
}
// Ein Abdruck pro Griff. Der Richtungsvektor liegt in der lokalen
// Ausrichtung des Helfers und bleibt wie die übrigen Aufträge im Film.
function griff55(s,e){
 const a=s.enemies[e.rescuedBy]
 if(!a||a.assisting!==e.id||a.ko||!a.hp||!(a.behandlung!=null||s.t-e.wasDragged<.22)||
   Math.abs(a.y-e.y)>.45||dist(a,e)>1.21)return
 const seed=(Math.trunc(e.blut51.seit*10007)+457*e.id+3251*a.id)>>>0
 if(auftraege53(a)?.some(q=>q.seed===seed))return
 const x=e.x-a.x,z=e.z-a.z,y=e.impact?.posture==='ground'?-.65:-.16,d=Math.hypot(x,y,z)
 const c=Math.cos(a.yaw),b=Math.sin(a.yaw)
 if(!clear(s,{...a,y:a.y+.84},{...e,y:e.y+.84+y}))return
 auftragen53(a,{at:s.t,menge:e.blut51.stark?.58:.33,x:(x*c+z*b)/d,y:y/d,z:(z*c-x*b)/d,seed})
}
export function spurTakt(s){
 if(s.spurUhr51>s.t)return
 s.spurUhr51=s.t+.075
 let braucht=!!s.faehrte51?.length||!!s.p.sohle51
 const lachen=[]
 const waschen=!(naesse53.get(s)>s.t),dauer=einstellungen.get(s)??30
 if(waschen){
  naesse53.set(s,s.t+.26)
  if(!s.sw?.seat){
   nassreinigen(s,s.p,s.p,dauer)
   nassreinigen(s,s.w?.slots[s.w.slot],s.p,dauer)
  }
  for(const q of s.abgelegt142||[])nassreinigen(s,q.gun,q,dauer)
 }
 const regen=s.sw&&!(regenprobe.get(s)>s.t)
 if(regen)regenprobe.set(s,s.t+.66)
 for(const e of s.enemies){
  if(e.blut51){
   if(e.rescuedBy!=null&&kontakt55.has(s))griff55(s,e)
   tropfen(s,e,e.blut51);braucht=true
  }
  if(e.sohle51)braucht=true
  if(waschen){
   nassreinigen(s,e,e,dauer)
   nassreinigen(s,e.drop?.gun,e.drop,dauer)
   nassreinigen(s,e.sideDrop?.gun,e.sideDrop,dauer)
  }
  abgelaufen(s,e.stain,16)
  const l=e.impact?.lache
  if(!l||abgelaufen(s,l)||e.verschüttet||e.drillAbsent||e.escaped||s.t-l.at>=24)continue
  if(l.nass==null)l.nass=rund(feucht51(s,l))
  else if(l.nass>.37&&(regen||!s.sw&&ground(l,s)==='wet'))l.nass=Math.min(l.nass,rund(feucht51(s,l)))
  if(abgelaufen(s,l))continue
  if(e.bodyFall)schleifen53(s,e,l)
  if(s.t-l.at>.4&&spurLesbar52(s,l,24))lachen.push(l)
 }
 if(lachen.length||braucht){
  const anz=lachen.length
  for(let i=1;i<anz;i++)for(let j=0;j<i&&lachen.length<anz+32;j++){
   const a=lachen[i],b=lachen[j],mitte=verbindung53(s,a,b)
   if(mitte){
    const kurz=spurRest52(s,a,null,24)<spurRest52(s,b,null,24)?a:b
    lachen.push({...mitte,at:kurz.at,nass:kurz.nass})
   }
  }
  sohle(s,s.p,lachen)
  for(const e of s.enemies)if(e.sohle51||lachen.length)sohle(s,e,lachen)
  const a=s.faehrte51
  if(a?.length){
   let j=0
   for(const q of a){
    if(regen&&q.nass>.37)q.nass=Math.min(q.nass,rund(feucht51(s,q)))
    if(spurRest52(s,q)>0)a[j++]=q
   }
   a.length=j
  }
 }
}
// Die Wache kann nur die sichtbare Fortsetzung der Spur entdecken.
// Eine Meldung fasst benachbarte Abdrücke zusammen, ohne Sicht durch Wände.
export function findeSpur(s,e,tracker,sehen){
 const a=s.faehrte51
 for(let i=(a?.length||0)-1;i>=0;i--){
  const q=a[i]
  if(q.found||q.id===e.id||dist(e,q)>(tracker?10:6)||!spurLesbar52(s,q,tracker?19:11)||
     !sehen({x:q.x,y:q.y+.04,z:q.z},.06))continue
  for(let j=i;j>=0&&q.at-a[j].at<3;j--)if(a[j].id===q.id&&dist(q,a[j])<2)a[j].found=true
  return q
 }
}
const zeit=(x,max)=>Number.isFinite(x)&&x>=0&&x<=max+.001
const punkt=q=>q&&[q.x,q.y,q.z].every(v=>Number.isFinite(v)&&Math.abs(v)<8010)
const feuchte=n=>Number.isFinite(n)&&n>=.25&&n<=1
function schuh(s,b){
 return b==null||punkt(b)&&(b.at===undefined&&b.nass===undefined||zeit(b.at,s.t)&&feuchte(b.nass))&&zeit(b.bis,s.t+4)&&Number.isInteger(b.rest)&&b.rest>0&&b.rest<=6&&typeof b.links==='boolean'
}
export function gueltigeSpuren(s){
 const a=s.faehrte51
 if(s.blutverlust51!=null&&typeof s.blutverlust51!=='boolean'||s.spurUhr51!=null&&!zeit(s.spurUhr51,s.t+.08)||!schuh(s,s.p?.sohle51))return false
 if(a!=null&&(!Array.isArray(a)||a.length>grenze||!a.every((q,i)=>punkt(q)&&zeit(q.at,s.t)&&(!i||q.at>=a[i-1].at)&&
  Number.isInteger(q.id)&&q.id>=-1&&q.id<4096&&zeit(q.d,.86)&&q.d>=.075&&feuchte(q.nass)&&Number.isFinite(q.w)&&Math.abs(q.w)<=3.143&&
  ['links','rechts','zug','tropfen'].includes(q.art)&&(q.found==null||typeof q.found==='boolean'))))return false
 return s.enemies.every(e=>{
  const b=e?.blut51,l=e?.impact?.lache
  if(l?.abgelaufen53!==undefined&&l.abgelaufen53!==true||e?.stain?.abgelaufen53!==undefined&&e.stain.abgelaufen53!==true)return false
  return !!e&&bindenGueltig55(e)&&schuh(s,e.sohle51)&&(l?.nass==null||feuchte(l.nass))&&(l?.found==null||typeof l.found==='boolean')&&
   (b==null||punkt(b)&&quellenGueltig54(b,s.t)&&zeit(b.seit,s.t)&&zeit(b.takt,s.t+1)&&zeit(b.ab,s.t+.38)&&zeit(b.bis,s.t+9)&&b.bis>=b.seit&&
    typeof b.stark==='boolean'&&typeof b.links==='boolean')
 })
}

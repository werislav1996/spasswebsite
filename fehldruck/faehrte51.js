// Spuren entstehen in Weltzeit. Gehbewegung, Wetter und Sicht sind auch
// bei ausgeschalteter Druckfarbe dieselben. Der Renderer hat keinen Schreibzugriff.
import {dist,ground,clear} from './space.js'
import {floorAt} from './layout.js'
import {karte} from './swiss-karte.js'
import {wetterlage,dachfelder,ueberdacht} from './swiss-wetter.js'

// Nur die Spurdauer beeinflusst die Nutzbarkeit. Qualitäts- und Gewaltstufe
// ändern die Farbe, niemals die Chance, eine Spur aufzuspüren.
const einstellungen=new WeakMap(),regenprobe=new WeakMap()
export const dauer51=o=>Math.round(5+50*(o.spurdauer??.5))
export function spurProfil52(s,o){einstellungen.set(s,dauer51(o))}
export function spurRest52(s,q,o=null,max=Infinity){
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
export function blutbeginn(s,e,info,wert){
 if(info.lethal||info.ko||!e.hp){delete e.blut51;delete e.sohle51;return}
 if(!e.impact||e.impact.last?.at!==s.t||info.thermal||info.abgefangen||info.neutral||info.boss||
    e.impact.last?.material!=='body'||info.load==='soft'||e.resigned)return
 const stark=wert>=43||e.hp<=28||info.explosive||Object.keys(e.impact.missing).length>0
 if(!stark&&wert<16)return
 const alt=e.blut51
 if(alt&&alt.bis>s.t&&!(e.verbandAt>=alt.seit)){
  alt.bis=Math.max(alt.bis,s.t+(stark?9:4));alt.stark||=stark
  alt.links=info.bodyZone?.endsWith('L')??false
 }else e.blut51={...ort(e),seit:s.t,bis:s.t+(stark?9:4),takt:s.t+1,stark,links:info.bodyZone?.endsWith('L')??false,ab:s.t+.18}
}
function tropfen(s,e,b){
 const t=s.t
 if(e.verbandAt>=b.seit||!e.hp||e.board||e.ko||e.resigned||e.escaped||e.drillAbsent){
  delete e.blut51;return
 }
 if(t>=b.takt&&b.takt<=b.bis){
  // Die optionale Erschöpfung kann niemanden selbständig töten.
  if(s.blutverlust51&&b.stark&&e.hp>1)e.hp=Math.max(1,e.hp-1)
  b.takt+=1
 }
 if(t>b.bis){delete e.blut51;return}
 if(t<b.ab)return
 const zieht=e.rescuedBy!=null||e.impact?.posture==='crawl'
 const d=dist(b,e)
 if(zieht&&d<.135||!zieht&&d<.28&&t<b.ab+.67)return
 const w=Math.atan2(e.x-b.x,b.z-e.z),breite=b.links?-.125:.125
 if(zieht&&d<=.84&&Math.abs(b.y-e.y)<.16&&clear(s,{...b,y:b.y+.12},{x:e.x,y:e.y+.12,z:e.z})){
  druck(s,e,'zug',(b.x+e.x)*.5,(b.z+e.z)*.5,Math.min(.86,d+.13),w)
 }else if(!e.vy){
  const x=e.x+breite*Math.cos(e.yaw),z=e.z+breite*Math.sin(e.yaw)
  druck(s,e,'tropfen',x,z,(b.stark?.205:.125)*(1+.2*Math.sin(17*t)),e.yaw+t)
 }
 setzen(b,e);b.ab=t+(zieht?.1:b.stark?.21:.35)
}
function sohle(s,e,lachen){
 if(e.vy||e.board||e.escaped||e.drillAbsent||e.resigned||e!==s.p&&(!e.hp||e.rescuedBy!=null||e.impact&&e.impact.posture!=='stand')||
    e===s.p&&(s.sw?.seat||s.transit||e.ground===false))return
 let b=e.sohle51
 if(b&&(s.t>=b.bis||dist(b,e)>2.4||Math.abs(b.y-e.y)>.66)){delete e.sohle51;b=null}
 for(const l of lachen){
  if(Math.abs(e.y-l.y)>.2||Math.abs(e.x-l.x)>1||dist(e,l)>l.d*.39)continue
  if(!b)b=e.sohle51={...ort(e),links:false}
  b.bis=s.t+Math.min(4,spurRest52(s,l,null,24));b.rest=6
  return
 }
 if(!b||dist(b,e)<.465)return
 const w=Math.atan2(e.x-b.x,b.z-e.z),seite=b.links?-.116:.116
 druck(s,e,b.links?'links':'rechts',e.x+seite*Math.cos(w),e.z+seite*Math.sin(w),.23+.021*b.rest,w)
 setzen(b,e);b.links=!b.links
 if(--b.rest<=0)delete e.sohle51
}
export function spurTakt(s){
 if(s.spurUhr51>s.t)return
 s.spurUhr51=s.t+.075
 let braucht=!!s.faehrte51?.length||!!s.p.sohle51
 const lachen=[]
 const regen=s.sw&&!(regenprobe.get(s)>s.t)
 if(regen)regenprobe.set(s,s.t+.66)
 for(const e of s.enemies){
  if(e.blut51){tropfen(s,e,e.blut51);braucht=true}
  if(e.sohle51)braucht=true
  const l=e.impact?.lache
  if(!l||e.verschüttet||e.drillAbsent||s.t-l.at>=24)continue
  if(l.nass==null)l.nass=rund(feucht51(s,l))
  else if(l.nass>.37&&(regen||!s.sw&&ground(l,s)==='wet'))l.nass=Math.min(l.nass,rund(feucht51(s,l)))
  if(s.t-l.at>.4&&spurLesbar52(s,l,24))lachen.push(l)
 }
 if(lachen.length||braucht){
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
 return b==null||punkt(b)&&zeit(b.bis,s.t+4)&&Number.isInteger(b.rest)&&b.rest>0&&b.rest<=6&&typeof b.links==='boolean'
}
export function gueltigeSpuren(s){
 const a=s.faehrte51
 if(s.blutverlust51!=null&&typeof s.blutverlust51!=='boolean'||s.spurUhr51!=null&&!zeit(s.spurUhr51,s.t+.08)||!schuh(s,s.p?.sohle51))return false
 if(a!=null&&(!Array.isArray(a)||a.length>grenze||!a.every((q,i)=>punkt(q)&&zeit(q.at,s.t)&&(!i||q.at>=a[i-1].at)&&
  Number.isInteger(q.id)&&q.id>=-1&&q.id<4096&&zeit(q.d,.86)&&q.d>=.075&&feuchte(q.nass)&&Number.isFinite(q.w)&&Math.abs(q.w)<=3.143&&
  ['links','rechts','zug','tropfen'].includes(q.art)&&(q.found==null||typeof q.found==='boolean'))))return false
 return s.enemies.every(e=>{
  const b=e?.blut51,l=e?.impact?.lache
  return !!e&&schuh(s,e.sohle51)&&(l?.nass==null||feuchte(l.nass))&&(l?.found==null||typeof l.found==='boolean')&&
   (b==null||punkt(b)&&zeit(b.seit,s.t)&&zeit(b.takt,s.t+1)&&zeit(b.ab,s.t+.38)&&zeit(b.bis,s.t+9)&&b.bis>=b.seit&&
    typeof b.stark==='boolean'&&typeof b.links==='boolean')
 })
}

// Winkel in Radiant. Auf der Ebene senkrecht zur mittleren Schussrichtung
// addieren sich die Varianzen von Ladungsmitte und einzelnem Korn.
import {mitLaser,schlittenFaktoren,wirksamerSchaft} from './werkstatt-teile.js'
import {granatwerfer} from './werkstatt-klassen.js'
import {handlich} from './arms-100-daten.js'
import {instant} from './flugbahn.js'
import {vec} from './space.js'
import {handVorrat} from './arsenal112-mechanik.js'
import {breath,weaponKick,weaponSpec,current,muzzleBlocked} from './weapons.js'

export const leiterwaffe=id=>id==='werfer'||id==='mortar'||id==='sticky'||granatwerfer.includes(id)
export function laufblick(s,g,id){
 if(!s.flags||s.papier||g.akimbo)return false
 if(leiterwaffe(id)||['intervention','luchs','piat','rocket','harpoon','rivet','nail'].includes(id))return true
 return instant.has(id)&&!handlich(id)&&
  !['shield','pistol','compact','eagle','revolver','g18','b93','corner','uzi','mp7','gaemse','hornisse','murmeltier'].includes(id)
}
const q90=Math.sqrt(2*Math.log(10))
// Gegenüber dem Einzelmodell steigt die Abweichung je Hand. Der enge
// Grundkegel der P210 bleibt erhalten, schwere Paare verlangen mehr Ruhe.
const paar={
 p210:1.42,c96:1.63,vp9:1.46,cop357:1.85,gyrojet:1.64,calico:1.72,chronos:1.51,
 p90:1.81,vector:1.88,bizon:1.85,ppsh:2.02,thompson:2.08,mp40:1.76,
 sw500:2.48,rhino:1.62,lemat:1.97,shockwave:2.14,double:2.25,
 rsh12:2.54,axe:2.06,judge:1.88,alien:1.44,af2011:2.1,g18:1.65,b93:1.59,mp7:1.73,pistol:1.5,compact:1.53,revolver:1.59,eagle:1.9,mp:1.69,mp5:1.65,uzi:1.8}
const folge={steinwaechter:.5,gletscher:.1,metalstorm:.37,alpenblick:.01,gotthard:.93,murmeltier:.12,m2:1.1,chronos:.28,tomahawk:.44,intervention:1.1,alien:.16,snake:.54,rsh12:1.58,af2011:1.06,judge:.64,nitro:1.67,m14ebr:1.09,pkm:.86,stgw57:.81,g11:.47,fmg9:.52,mp9:.59,sw500:1.47,
 g18:.69,b93:.42,p90:.41,vector:.37,mp7:.51,bizon:.49,scar:.77,aug:.43,famas:.61,g36c:.48,vss:.41,spas:.67,aa12:.89,m60:.79,mg42:1.13,automatik:1.08,repetier:.48,pistol:.25,compact:.38,eagle:1.42,revolver:.39,mp:.47,mp5:.32,uzi:.77,sg550:.34,akm:.85,carbine:.56,lmg:.65,gatling:.55,quad:0,rotation:1.16}
const clamp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
// Nur lesen. Derselbe Zustand wird vor dem Schuss, beim Zeichnen und auf
// dem Vergleichsblatt benutzt. Keine Bindung an die Zahl gerenderter Bilder.
export function schussbild(s,g,spec,hand='R',time=s.t){
 const {p,w}=s,under=g.under?.active,id=under?g.support:g.id,a=w.aim||0,pair=!!g.akimbo
 const stock=!pair&&g.support!=='none'?g.support:wirksamerSchaft(g)
 const braced=(w.brace||0)>.65&&p.ground!==false&&!p.motion&&p.speed<.36&&!pair
 const knee=['lmg','m60','mg42','mg34','m1919','lewis','chauchat','bren','dp27','m1918','mag58','rpd'].includes(id)&&p.crouch&&p.ground!==false&&p.speed<.36&&!p.motion
 const packets=w.pulses||[]
 const settle=spec.settle*(stock==='angled'?.77:stock==='pad'?.82:1)
 const pause=settle*1.25+spec.rate*.47
 let heat=0,last=-Infinity
 for(let i=packets.length-1;i>=0;i--){
  const q=packets[i]
  if(q.hand!==hand||q.under!==(under?id:undefined))continue
  const age=Math.max(0,time-q.time)
  if(age>pause*2.5)break
  if(last===-Infinity)last=q.time
  heat+=1-smooth(age/(pause*2.5))
 }
 const ruhig=time-last>=pause*2.5&&p.speed<.36&&!p.motion&&p.ground!==false
 const shock=1-smooth((time-last)/pause)
 const chain=clamp((heat-1)/3.6)
 const rush=g.grip==='rush',weight=g.grip==='weight'
 const hip=under?1:1+((schlittenFaktoren[g.slide]?.hip??1)-1)*(1-a)
 const praezise=!under&&g.barrel==='precision'&&ruhig?1-.145*smooth(a):1
 const factor=hip*praezise*(w.stand53&&braced?.52:1)*(braced?(stock==='bipod'?.29:stock==='brace'?.37:.48):knee?.50:p.crouch?.73:1)*
   (1+Math.min(1,(p.speed||0)*.15))*(p.ground===false||p.motion?1.19:1)*
   (mitLaser(g.laser)?1-.24*(1-a):1)*(pair?paar[id]||1.6:1)*(weight?.83:rush?1.08:1)
 const sequence=(!under&&g.barrel==='heavy'?.79:1)*(folge[id]??.36)*(rush?1.19:1)*(!under&&g.fireMode==='burst'?.89:1)*
   (stock==='vertical'?.62:stock==='angled'?.9:1)*(braced||knee?.39:1)
 const sustained=sequence*chain
 const plume=sequence*(.73*shock+1.91*chain)
 const cocked=id==='revolver'&&g.alt,precision=['wa2000','mosin','m95','s18','g28','sg550sn','svd','m14ebr','k31','sks'].includes(id)||id==='rifle'||id==='fern'||id==='m82'||id==='vss'
 const aim=(1-(pair?.32:id==='gatling'?.42:id==='lmg'?.61:.93)*a)*(precision?1-.78*smooth(w.focus||0):1)
 const charge=spec.pellets>1
 const base=spec.spread*.515*(id==='gatling'?1+1.45*smooth(((g.temp||0)-.35)/.65):1)
 const cone=charge?base*(id==='pump'?.86:id==='double'&&g.fireMode==='both'&&handVorrat(g,hand)>=2?1.13:1)*(1-.16*a):0
 const center=charge?base*(.20+plume*.8)*factor*(1-.46*a):
   cocked?0:base*aim*factor*(1+plume)*(precision?1+2.65*(1-a):1)*(id==='lever'&&g.alt?2.15:1)
 const sigma=Math.hypot(cone,center)
 const drift=breath(s,false)
 const recoil=weaponKick(s,.5,false)
 // Kleine, zeitbasierte Bewegung. Modell und Absehen nutzen dasselbe
 // Schussbild, auch bei schwankender Bildrate und reduziertem Wanken.
 const lauf=laufblick(s,g,id)&&a<.77
 const gang=lauf&&!w.reducedMotion?.004*clamp((p.speed||0)/3.2)*(1-smooth(a/.77)):0
 const phase=(s.moveTime??time)*8
 return {...(lauf?{laufblick:true}:{}),yaw:p.yaw+gang*Math.sin(phase)+drift.yaw+sustained*.011,pitch:p.pitch+gang*.63*Math.cos(phase*2)+drift.pitch+recoil+sustained*.018+(id==='compact'&&g.fireMode==='burst'&&shock>.12?.012:0),
  spread:sigma/.515,kreis:{mitte:center,korn:cone,radius:Math.atan(q90*sigma),...(charge&&!under&&g.bau53?.form?{form:g.bau53.form}:{})},ruhig}
}
export function naechste(s){
 const w=s.w,g=current(w)
 if(g.id==='bar')return []
 const set=[]
 for(const hand of g.akimbo?[g.turn,g.turn==='L'?'R':'L']:['R']){
  const l=hand==='L'
  if(g.akimbo&&(!handVorrat(g,hand)||muzzleBlocked(s,hand)))continue
  const frei=Math.max(s.t,w.ready||0,w.lowerUntil||0,g.akimbo?g.nextAt||0:0,(g.under?.active?g.under.ready:l?g.leftFireAt:g.fireAt)||0)
  // Eine bereits laufende Salve löst an der Verschlussgrenze aus.
  // Ohne vorgemerkten Abzug bleibt der Erholungsverlauf direkt ablesbar.
  const zeit=w.burst>0||w.buffer>=frei?frei:s.t
  set.push({hand,frei,...schussbild(s,g,weaponSpec(w,g,hand),hand,zeit)})
 }
 if(set.length>1&&set[0].frei>set[1].frei)set.reverse()
 return set
}
// Die Abweichung der Ladungsmitte wird pro Abzug genau einmal gezogen.
// Zwei Normalverteilungen ergeben eine kreissymmetrische Verteilung. Der
// Abstand in der Tangentialebene folgt somit einer Rayleigh-Verteilung.
export function richtungen(a){
 let seed=a.seed>>>0
 const offset=a.kreis?.5:0
 const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)+offset)/4294967296
 if(!a.kreis)return Array.from({length:a.pellets},()=>vec(a.yaw+(a.spread||0)*(rng()*2-1),a.pitch+(a.spread||0)*(rng()*2-1)))
 // Nachbar-Seeds aus der Serie vor der ersten Ziehung mischen.
 seed=Math.imul(seed^(seed>>>16),0x45d9f3b)
 seed=Math.imul(seed^(seed>>>16),0x45d9f3b)
 seed^=seed>>>16
 const normal=k=>{
  const r=k*Math.sqrt(-2*Math.log(rng())),t=2*Math.PI*rng()
  return [r*Math.cos(t),r*Math.sin(t)]
 }
 const [u,v]=normal(a.kreis.mitte),d=vec(a.yaw,a.pitch)
 const co=Math.cos(a.yaw),si=Math.sin(a.yaw),cp=Math.cos(a.pitch),sp=Math.sin(a.pitch)
 return Array.from({length:a.pellets},()=>{
  const k=a.kreis.korn?normal(a.kreis.korn):[0,0]
  const form=a.kreis.form
  const x=u+k[0]*(form===1?1.47:form===2?.39:1),y=v+k[1]*(form===1?.39:form===2?1.47:1),n=1/Math.sqrt(1+x*x+y*y)
  return {x:(d.x+co*x-si*sp*y)*n,y:(d.y+cp*y)*n,z:(d.z+si*x+co*sp*y)*n}
 })
}

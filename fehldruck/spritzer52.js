// Kosmetisch. Die Karten hängen an der Figur bzw. am einzelnen Inventarstück,
// nie an einer Modellnummer. Kein Zufallszug der Simulation.
import {auftragen53,ablauf53,auswaschen53,auftraege53} from './spritzer-bestand53.js'
import {profile} from './impact-profile.js'
import {clamp,clear,eyes,vec} from './space.js'
import {dauer51,farbe51} from './anzeige-spuren.js'

const neutral=new Set(['soft','marker','gas','flash','smoke','signal','emp','reel','buoy','decoy'])
const werfer=new Set(['gl','rocket','sechser','quad','xm25','gm94','piat','tvrocket','mortar','sticky'])
const ladung={hard:.85,armor:.78,fire:.84,dragon:.77,subsonic:.65,match:.94,tracer:.96,slug:1.22,
 bird:.69,heavy:1.18,explosive:1.32,impulse:.86,buck:1.09}
export function auswurf52(e){
 const a=profile[e.id],l=e.load
 if(e.ko||e.neutral||e.thermal||e.abgefangen||e.boss||e.id==='taser'||e.id==='gletscher'||e.id==='alpenblick'||e.id==='flamer'||e.id==='flare'||neutral.has(l))return 0
 const grund=a?.grosskaliber?1.33:a?.schrot?1.08:a?.schwer?1.12:a?.bis>=24?1:a?.bis>=15?.9:
  werfer.has(e.id)?1.21:e.id==='harpoon'?1.09:e.id==='bar'?.68:.79
 return clamp(grund*(ladung[l]??(e.explosive?1.28:1))*(e.headBreak?1.17:e.segment52||e.abtrennen?1.07:1),.36,1.7)
}
const glas=new WeakMap()
export const staerke52=o=>o.gore==='uncut'||o.gore==='extreme'?farbe51(o):0
function spritz(key,s,menge,x,y,z){
 const alt=auftraege53(key)?.at(-1)
 // Auch zwei Kontakte im selben Bild erhalten eigene, speicherbare Anker.
 const seed=(Math.trunc(s.t*10007)+75+(alt?.seed||0)*31)>>>0
 auftragen53(key,{at:s.t,menge:clamp(menge),x,y,z,seed})
}
function spritzGlas(key,t,winkel,menge){
 const a=glas.get(key)||[]
 if(a.length===3)a.shift()
 a.push({at:t,winkel,menge:clamp(menge)})
 glas.set(key,a)
}
export function waschen53(s,p,r,menge){
 if(!(r>0&&menge>0))return
 function kontakt(q,key,h=0){
  if(!q||!auftraege53(key))return
  const ort={x:q.x,y:q.y+h,z:q.z}
  if(Math.hypot(ort.x-p.x,ort.y-p.y,ort.z-p.z)<=r&&clear(s,p,ort,.015))auswaschen53(key,menge)
 }
 if(!s.sw?.seat){
  kontakt(s.p,s.p,1)
  kontakt(s.p,s.w?.slots[s.w.slot],1)
 }
 for(const e of s.enemies){
  kontakt(e,e,e.hp?.98:.18)
  kontakt(e.drop,e.drop?.gun)
  kontakt(e.sideDrop,e.sideDrop?.gun)
 }
 for(const q of s.abgelegt142||[])kontakt(q,q.gun)
}
export function uebertrag52(s,e,o){
 if(!staerke52(o)||!e.at||s.papier||s.mode!=='play')return
 const ziel=s.enemies[e.target],stoss=e.type==='nachstoss'
 if(!ziel||ziel.ko||ziel.board||ziel.drillAbsent||o.versteckt51?.has(ziel))return
 const druck=auswurf52(e)
 if(!druck)return
 const a=e.at,v=e.velocity||vec(e.dir||0)
 const tempo=Math.hypot(v.x,v.y??0,v.z)||1
 const stark=clamp((.48+.46*(e.weight??.3)+(e.pellets>1?.26:0))*druck*(stoss?.63:1),.12,1.56)
 const uncut=o.gore==='uncut'
 // Enger Fächer hinter dem Austritt. Nur die Vorwärtsrichtung profitiert
 // von der zusätzlichen Reichweite, nie der Bildschirm des Schützen.
 const durch=uncut&&(e.headBreak||e.sever||e.through||profile[e.id]?.grosskaliber)
 const radius=1.48+1.85*stark,max=radius+(durch?1.45:0)
 function kontakt(key,p,spieler=false,yaw=0){
  const x=a.x-p.x,z=a.z-p.z,y=a.y-p.y,d=Math.hypot(x,y,z)
  if(d>=max||d<.001)return
  const blick=spieler?vec(s.p.yaw,s.p.pitch):v
  const frontal=(x*blick.x+y*(blick.y??0)+z*blick.z)/(spieler?d:d*tempo)
  if(spieler&&frontal<.23)return
  const weite=durch&&!spieler?radius+1.45*clamp((-frontal-.56)/.44):radius
  const menge=(1-d/weite)*stark*(spieler?1.33:1-.48*frontal)
  if(!(menge>=.057)||!clear(s,a,p))return
  // Einfallsrichtung im lokalen Blicksystem. Beim Nachladen oder Drehen
  // der Wache wandern die Flecken mit derselben Oberfläche.
  const c=Math.cos(yaw),b=Math.sin(yaw)
  const dx=(x*c+z*b)/d,dz=(z*c-x*b)/d,dy=y/d
  if(o.ausruestung52!==0){
   const cp=spieler?Math.cos(s.p.pitch||0):1,sp=spieler?Math.sin(s.p.pitch||0):0
   const auftrag=k=>spritz(k,s,menge,dx,dy*cp+dz*sp,dz*cp-dy*sp)
   auftrag(key)
   if(spieler&&s.w?.slots[s.w.slot])auftrag(s.w.slots[s.w.slot])
  }
  if(spieler&&o.kamera52!==0&&frontal>.48)spritzGlas(key,s.t,-dx,menge)
  return true
 }
 if(!s.sw?.seat)kontakt(s.p,eyes(s.p),true,s.p.yaw)
 if(o.ausruestung52===0)return
 let n=o.low||o.mobile?3:uncut?12:8
 const nahe=[]
 function kandidat(key,p,yaw){
  const d=(p.x-a.x)**2+(p.y-a.y)**2+(p.z-a.z)**2
  if(d<max*max)nahe.push({key,p,d,yaw})
 }
 for(const e of s.enemies){
  if(e.board||e.escaped||e.drillAbsent||e.verschüttet)continue
  if(e.drop)kandidat(e.drop.gun,e.drop,-e.drop.yaw||0)
  if(e.sideDrop)kandidat(e.sideDrop.gun,e.sideDrop,-e.sideDrop.yaw||0)
  if(e===ziel||e.ko||Math.abs(e.x-a.x)>max||Math.abs(e.z-a.z)>max||o.versteckt51?.has(e))continue
  if(!e.hp){
   if(uncut&&e.bodyFall){
    const r=e.bodyFall.nodes||e.bodyFall.simple
    kandidat(e,r?.[2]||{x:e.x,y:e.y+.18,z:e.z},e.yaw)
   }
   continue
  }
  kandidat(e,{x:e.x,y:e.y+Math.min(1.18,eyes(e).y-e.y),z:e.z},e.yaw)
 }
 for(const q of s.abgelegt142||[])kandidat(q.gun,q,-q.yaw)
 // Nur tatsächlich erreichbare Träger belegen einen Platz. Das Stockwerk
 // und die Entfernung zählen vor der Reihenfolge in der Gegnerliste.
 nahe.sort((a,b)=>a.d-b.d)
 for(const {key,p,yaw} of nahe)if(key&&kontakt(key,p,false,yaw)&&!--n)break
}
export function schichten53(key,t,o){
 if(!staerke52(o)||o.ausruestung52===0){
  if(!o.film53)auswaschen53(key,1)
  return
 }
 const a=ablauf53(key,t,dauer51(o))
 if(!a)return
 const faktor=staerke52(o)*(o.ausruestung52??1),dauer=dauer51(o)
 const result=[]
 for(const q of a){
  const alter=t-q.at
  if(alter>=0)result.push({q,alter,dichte:q.menge*faktor*clamp((dauer-alter)/2)})
 }
 return result
}
export function fleck52(key,t,o){
 return schichten53(key,t,o)?.at(-1)
}
export function objektiv52(c,s,o,w,h){
 const auftrag=glas.get(s.p)
 if(!auftrag)return
 while(auftrag.length&&s.t-auftrag[0].at>=2.6)auftrag.shift()
 if(!auftrag.length||!staerke52(o)||o.kamera52===0){glas.delete(s.p);return}
 if(s.mode!=='play'||s.papier||s.sw?.seat||s.montage)return
 for(const q of auftrag)if(q.at<=s.t)linse(c,o,w,h,q,s.t-q.at)
}
function linse(c,o,w,h,q,a){
 const kraft=q.menge*staerke52(o)*(o.kamera52??.62)*(o.flash?.5:1)
 const f=clamp(1-a/2.6),fluss=o.motion?0:1-Math.exp(-a*1.86)
 c.save()
 for(let i=0;i<(o.low?9:19);i++){
  // Freie Mitte auch bei kleinem Display und Zoom.
  const k=i*2.4+q.at*14,ax=Math.cos(k),ay=Math.sin(k)
  const x=w*(.5+ax*(.36+.13*Math.cos(i*37))-.06*q.winkel)
  const y=h*(.49+ay*.45),r=(.003+.018*Math.cos(i*5.63)**8)*Math.min(h,w)*(.65+kraft)
  const lauf=r*fluss*(i%4)*1.34
  c.globalAlpha=.75*f*f*Math.min(1,kraft*1.85)
  c.fillStyle=i%3?'#68101b':'#350c19'
  c.beginPath();c.ellipse(x,y+lauf,r,r*1.25,ax*.4,0,Math.PI*2);c.fill()
  if(lauf>0)c.fillRect(x-r*.48,y,r*.96,lauf)
  c.beginPath();c.ellipse(x+2*r,y-r*1.43,r*.38,r*.56,k,0,Math.PI*2);c.fill()
 }
 c.restore()
}

// Kosmetisch. Die Karten hängen an der Figur bzw. am einzelnen Inventarstück,
// nie an einer Modellnummer. Kein Zufallszug der Simulation, keine Speicherlast.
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
const stoff=new WeakMap(),glas=new WeakMap()
export const staerke52=o=>o.gore==='extreme'?farbe51(o):0
function spritz(q,key,s,winkel,menge){
 const alt=q.get(key)
 const rest=alt&&alt.at<=s.t?clamp(1-(s.t-alt.at)/3):0
 q.set(key,{at:s.t,winkel,menge:clamp(menge+rest*(alt?.menge||0)*.46),generation:key.generation})
}
export function uebertrag52(s,e,o){
 if(!staerke52(o)||!e.at||s.papier||s.mode!=='play')return
 const ziel=s.enemies[e.target],stoss=e.type==='nachstoss'
 if(!ziel||ziel.ko||ziel.board||ziel.drillAbsent||o.versteckt51?.has(ziel))return
 const druck=auswurf52(e)
 if(!druck)return
 const a=e.at,v=e.velocity||vec(e.dir||0)
 const stark=clamp((.48+.46*(e.weight??.3)+(e.pellets>1?.26:0))*druck*(stoss?.63:1),.12,1.56)
 const radius=1.48+1.85*stark
 function kontakt(key,p,spieler){
  const x=a.x-p.x,z=a.z-p.z,y=a.y-p.y,d=Math.hypot(x,y,z)
  if(d>=radius||d<.001)return
  const blick=spieler?vec(s.p.yaw,s.p.pitch):v
  const frontal=(x*blick.x+y*blick.y+z*blick.z)/d
  if(spieler&&frontal<.23||!clear(s,a,p))return
  const menge=(1-d/radius)*stark*(spieler?1.33:1-.48*frontal)
  if(menge<.057)return
  const seite=(x*blick.z-z*blick.x)/d
  if(o.ausruestung52!==0){
   spritz(stoff,key,s,seite,menge)
   const w=spieler&&s.w?.slots[s.w.slot]
   if(w)spritz(stoff,w,s,seite,menge)
  }
  if(spieler&&o.kamera52!==0&&frontal>.48)spritz(glas,key,s,seite,menge)
 }
 if(!s.sw?.seat)kontakt(s.p,eyes(s.p),true)
 if(o.ausruestung52===0)return
 let n=o.low||o.mobile?3:8
 for(const e of s.enemies){
  if(e===ziel||!e.hp||e.ko||e.board||e.escaped||e.drillAbsent||e.verschüttet||Math.abs(e.x-a.x)>radius||Math.abs(e.z-a.z)>radius)continue
  kontakt(e,{x:e.x,y:e.y+Math.min(1.18,eyes(e).y-e.y),z:e.z},false)
  if(!--n)break
 }
}
export function fleck52(key,t,o){
 const q=stoff.get(key)
 if(!q||q.generation!==key.generation)return
 const alter=t-q.at,rest=dauer51(o)-alter
 if(alter<0||rest<=0||!staerke52(o)||o.ausruestung52===0){stoff.delete(key);return}
 return {q,alter,dichte:q.menge*staerke52(o)*(o.ausruestung52??1)*clamp(rest/2)}
}
export function objektiv52(c,s,o,w,h){
 const q=glas.get(s.p)
 if(!q)return
 const a=s.t-q.at
 if(a<0||a>=2.6||!staerke52(o)||o.kamera52===0){glas.delete(s.p);return}
 if(s.mode!=='play'||s.papier||s.sw?.seat||s.montage)return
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

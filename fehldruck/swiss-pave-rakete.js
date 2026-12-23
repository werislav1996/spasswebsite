// Zielerfassung am wirklichen Fahrzeugkörper. Das Visier merkt sich das
// lokale Teilstück. Bewegt sich der Rumpf, wandert die Markierung mit.
import {karte} from './swiss-karte.js'
import {imSee,seespiegel} from './swiss-seeprofil.js'
import {add,angle,clamp,dist,face,len,smokeFree,wall} from './space.js'
import {achse,fahrzeugMasse} from './swiss-fuhrpark.js'
import {kabinenpunkt} from './swiss-heligeschuetz.js'

export const ton=(emit,aktion)=>emit({type:'paveton',aktion})
function besetzt(s,w){
 return w&&w.hp>0&&!w.defekt&&!w.gone&&!w.departed&&!w.weg&&!w.offmap&&!w.escaped&&
  w.gesunken==null&&w.zustand!=='Wrack'&&w.sitze?.some(j=>{
   const e=s.enemies[j]
   return e?.board===w.id&&e.hp>0&&!e.escaped&&!e.resigned
  })
}
const teile=[[0,0,.36],[0,-.37,.32],[0,.37,.32],[-.37,0,.32],[.37,0,.32],[0,0,.67],
 [-.34,-.34,.27],[.34,-.34,.27],[-.34,.34,.27],[.34,.34,.27]]
export const ankerzahl=teile.length
function punkt(w,j){
 const [x,z,y]=teile[j],m=fahrzeugMasse(w.kind)
 return achse(w,x*m.w,z*m.d,m.h*y)
}
const richtung=(p,t,d=len(p,t))=>({x:(t.x-p.x)/d,y:(t.y-p.y)/d,z:(t.z-p.z)/d})
function sichtbar(s,p,w,anker=0){
 for(let j=0;j<teile.length;j++){
  const teil=j===0?anker:j===anker?0:j,t=punkt(w,teil),d=len(p,t)
  if(d<.01)continue
  const hit=wall(s,p,richtung(p,t,d),d+.01)
  if(hit.body?.fahrzeug===w.id&&smokeFree(s,p,hit.at))return {teil,punkt:hit.at}
 }
}
function kandidat(s,v,auge,w,bisher){
 if(!besetzt(s,w))return
 const p=punkt(w,0),d=dist(auge,p),yaw=angle(face(auge,p)-v.yaw),pitch=Math.atan2(p.y-auge.y,d)
 if(d<7||d>1300||Math.abs(yaw)>.68||pitch<-.86||pitch>.23)return
 const b=v.pave.bug,abstand=Math.hypot((yaw-b.yaw)*Math.cos(pitch),pitch-b.pitch)
 if(abstand>(bisher?.136:.068)+Math.min(.055,1.8/d))return
 const teil=sichtbar(s,auge,w,bisher?.teil)
 if(teil)return {id:w.id,abstand,...teil}
}
export function erfassen(s,v,dt,emit){
 const a=v.pave,alt=a.lock
 if(a.modus!=='lock'||a.station!=='bug'){a.lock=null;return}
 const auge=kabinenpunkt(v,.64,1.99,-2.29)
 if(alt){
  const w=s.sw.konvoi.find(w=>w.id===alt.id),q=kandidat(s,v,auge,w,alt)
  if(!q){
   if(!alt.verlust&&emit)ton(emit,'verlust')
   alt.verlust+=dt||1e-8
   if(alt.verlust>=.2-1e-9||!besetzt(s,w))a.lock=null
   return
  }
  alt.teil=q.teil;alt.punkt=q.punkt;alt.verlust=0
  if(alt.fortschritt<1){
   alt.fortschritt=Math.min(1,alt.fortschritt+dt/.55)
   if(alt.fortschritt>1-1e-9){alt.fortschritt=1;if(emit)ton(emit,'erfasst')}
  }
 }else if(dt){
  let neu
  for(const w of s.sw.konvoi){
   const q=kandidat(s,v,auge,w)
   if(q&&(!neu||q.abstand<neu.abstand))neu=q
  }
  if(neu){
   a.lock={id:neu.id,teil:neu.teil,punkt:neu.punkt,fortschritt:Math.min(1,dt/.55),verlust:0}
   ton(emit,'suche')
  }
 }
}

// Spielergeschosszeit. Das Integral liefert auch bei angeschnittenen
// Teilschritten dieselbe Weglänge, inklusive Übergang zur Reisegeschwindigkeit.
export const lenktakt=1/30,drehung=1.35*lenktakt,reichweite=1350
export function strecke(t){
 const u=Math.min(t,.70)
 return 65*u+105*u*u+212*(t-u)
}
const skalar=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z
function lenken(s,q){
 const w=s.sw.konvoi.find(w=>w.id===q.ziel)
 const ziel=besetzt(s,w)&&sichtbar(s,q,w,q.teil)
 if(!ziel){q.verloren=true;return}
 // Ein bewegter Rumpf kann den Flugpunkt bereits berühren. Der nächste
 // Abschnitt meldet dann Distanz null, ohne eine Nullrichtung zu normieren.
 if(len(q,ziel.punkt)<1e-6)return
 const v=q.richtung,d=richtung(q,ziel.punkt),winkel=Math.acos(clamp(skalar(v,d),-1,1))
 if(winkel<1e-7||winkel>Math.PI*.65)return
 const u=Math.min(winkel,drehung),k=Math.sin(u)/Math.sin(winkel)
 q.richtung=add(add({x:0,y:0,z:0},v,Math.cos(u)-Math.cos(winkel)*k),d,k)
 q.bahn.push([q.alter,q.richtung.x,q.richtung.y,q.richtung.z])
}
export function raketenflug(s,q,dt,test){
 // Innerhalb eines Lenktakts liegt eine Gerade. Jeden Abschnitt separat
 // schneiden, damit auch ein dünnes Hindernis vor einer Kurve gewinnt.
 while(dt>1e-10&&q.flug<reichweite){
  const tick=Math.floor(q.alter/lenktakt+1e-8)
  if(q.ziel&&!q.verloren&&tick>0&&Math.abs(q.alter-tick*lenktakt)<1e-9)lenken(s,q)
  const zeit=Math.min(dt,(tick+1)*lenktakt-q.alter)
  const d=Math.min(reichweite-q.flug,strecke(q.alter+zeit)-q.flug)
  const hit=test(s,q,q.richtung,d)
  q.alter+=zeit;dt-=zeit
  if(hit.victim||hit.body)return hit
  Object.assign(q,hit.at);q.flug+=d
 }
 return null
}

// Erst nach dem Schnitt mit Deck, Rumpf und Gelände die allgemeine
// Nullfläche am See auf die sichtbare Wasserhöhe projizieren.
export function seeKontakt(s,hit,d){
 if(!imSee(karte(s.op),hit.at))return
 hit.at=add(hit.at,d,seespiegel/d.y)
 hit.body={floor:true,mat:'wet'}
 hit.wasser=true
}

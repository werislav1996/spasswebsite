import {notice} from './combat.js'
import {kabinenpunkt} from './swiss-heligeschuetz.js'
import {rolltore} from './swiss-schattenried-feld.js'
import {roehren} from './swiss-roehren.js'
import {dachAchse,dachWaffe,geleitWaffe} from './swiss-dachstation.js'
// Die Kollision, das Modell und sämtliche Sitzplätze benutzen denselben lokalen
// Wagenrahmen. +x zeigt zur Beifahrerseite, -z nach vorn, y=0 an die Fahrbahn.
// Hier kein Zugriff auf THREE/DOM, damit Simulation und Prüfstand identisch sind.
import {karte} from './swiss-karte.js'
const modelle={
 van:[2.18,2.55,5.7],bus:[2.55,3.24,8.8],car:[2.02,2.05,4.7],heli:[2.65,3.4,6.2],
 boat:[2.8,2.7,7],ferry:[5.8,3.65,12],tank:[3.55,2.95,7.4],apc:[3.1,2.85,6.4],
 lift:[4.6,3,7.4],tow:[2.45,2.75,7.4],tractor:[2.15,2.45,4.8],snow:[3.45,3.1,6.2],
 truck:[2.5,3.22,7.8],tram:[2.6,3.3,12],gondel:[3.4,2.75,3.6],kabine:[3.4,2.75,3.6],
 ac:[1.45,1.35,.9]
}
modelle.pave=[3.20,3.75,7.20]
const masse=Object.fromEntries(Object.entries(modelle).map(([key,[w,h,d]])=>[key,Object.freeze({w,h,d})]))
export function fahrzeugMasse(kind){return masse[kind]??masse.van}
export function achse(v,x,z,y=0){
 const c=Math.cos(v.yaw||0),d=Math.sin(v.yaw||0)
 return {x:v.x+c*x-d*z,y:v.y+y,z:v.z+d*x+c*z,yaw:v.yaw||0}
}
export function lokal(v,p){
 const c=Math.cos(v.yaw||0),d=Math.sin(v.yaw||0),x=p.x-v.x,z=p.z-v.z
 return {x:c*x+d*z,y:p.y-v.y,z:c*z-d*x}
}
export function platz(kind,index){
 const {w,h,d}=fahrzeugMasse(kind),gross=['bus','tram','truck','tow','ferry'].includes(kind)
 const x=Math.min(.78,w*.228)*(index%2?1:-1)
 const z=-d*(kind==='car'?.161:gross?.345:.255)+Math.floor(index/2)*(gross?1.54:1.15)
 const y=kind==='heli'?.63:kind==='ferry'?.53:kind==='boat'?.24:Math.min(.87,h-1.88)
 return {x,y,z}
}
export function sitz(v,index){
 const {x,y,z}=platz(v.kind,index)
 return achse(v,x,z,y)
}
export function ausstieg(v,index){
 const {w,d}=fahrzeugMasse(v.kind)
 // Festmacher am Werftkai. Der Bootsführer tritt vor dem Poller auf
 // die Kaimauer, der zweite Mann nutzt die freie Heckseite.
 if(v.id==='swiss06/boot3')return achse(v,-w/2-.77,index===0?-2.16:.42)
 if(v.kind==='ferry')return achse(v,index%2?.55:-.55,-d/2-2.48)
 const z=platz(v.kind,index).z
 if(v.anlass==='luftdienst')return achse(v,(index%2?1:-1)*(w/2+.68),z)
 return achse(v,(index===0?-1:1)*(w/2+.59),z)
}
export const eigeneFahrt=s=>s.sw?.seat?s.sw.ride?.flotte?.find(v=>v.id===s.sw.seat):null
export function fahrzeugSchaden(s,v,schaden,emit=()=>{}){
 if(!v||v.hp<=0||!Number.isFinite(schaden)||schaden<=0||['gondel','kabine'].includes(v.kind))return false
 v.hp=Math.max(0,v.hp-schaden)
 v.hit=s.t
 if(!v.hp){
  const ort=v.kind==='ac'?v.optik:achse(v,0,0,.91)
  if(ort){
   notice(s,ort,180,false,'explosion')
   emit({type:'boom',pos:ort,klasse:3,ball:2.8,mat:'metal'})
  }
  emit({type:'sound',name:'explode',pos:v.kind==='ac'?null:v})
  if(s.sw.seat===v.id){
   // Eine blockierte Landung oder ein Totalschaden darf die Route nicht
   // ohne Fahrzeug zurücklassen. Der letzte Kontrollpunkt bleibt intakt.
   s.p.hp=0;s.mode='dead';s.died=s.t;emit({type:'dead'})
  }
 }
 return true
}
export function pruefeKabine(s,amount,src,emit){
 const v=eigeneFahrt(s)
 if(!v||!['car','tank','heli'].includes(v.kind))return false
 return fahrzeugSchaden(s,v,amount*(v.kind==='tank'?.26:v.kind==='heli'?.72:.84),emit)
}

// Die grobe Hülle dient der Nachbarschaftssuche. Die schmalere eigentliche
// Probe rotiert mit dem Wagen. Fenster bleiben durchschiessbar.
function hülle(v,wand){
 const {w,h,d}=wand||fahrzeugMasse(v.pave?'pave':v.kind),x=v.x,y=v.y,z=v.z
 const c=Math.cos(v.yaw||0),t=Math.sin(v.yaw||0),a=w*.5,b=d*.5
 const rw=Math.abs(c)*a+Math.abs(t)*b,rd=Math.abs(c)*b+Math.abs(t)*a
 const gepanzert=v.kind==='tank'||v.kind==='apc',kabine=['gondel','kabine'].includes(v.kind)
 const oben=y+(wand?h:v.hp<=0?.95:gepanzerteHöhe())
 function gepanzerteHöhe(){return gepanzert?h-.5:v.kind==='heli'?1.31:v.kind==='boat'?.78:1.05}
 function test(px,py,pz,r=.32,hh=1.75){
  if(py+.22>=oben||py+hh<=y+.03)return false
  const dx=px-x,dz=pz-z,lx=Math.abs(c*dx+t*dz),lz=Math.abs(c*dz-t*dx)
  if(kabine&&v.door>.86&&lx<a-.15)return lz>b-.12-r&&lz<=b+r
  const ex=Math.max(lx-a,0),ez=Math.max(lz-b,0)
  return ex*ex+ez*ez<=r*r
 }
 function strahl(p,dir,range){
  const dx=p.x-x,dz=p.z-z,ox=c*dx+t*dz,oz=c*dz-t*dx,ux=c*dir.x+t*dir.z,uz=c*dir.z-t*dir.x
  let lo=0,hi=range
  for(const [o,u,min,max] of [[p.y,dir.y,y,oben],[ox,ux,-a,a],[oz,uz,-b,b]]){
   if(Math.abs(u)<1e-9){if(o<min||o>max)return Infinity;continue}
   const q=(min-o)/u,r=(max-o)/u
   lo=Math.max(lo,Math.min(q,r));hi=Math.min(hi,Math.max(q,r))
   if(hi<=lo)return Infinity
  }
  return lo
 }
 return {x,y:(oben+y)/2,z,w:rw*2,d:rd*2,h:oben-y,left:x-rw,right:x+rw,low:y,high:oben,
  back:z-rd,front:z+rd,fahrzeug:v.id,kind:wand?(wand.kind||'bootshaus'):'fahrzeug',mat:wand?.mat||'metal',test,strahl}
}
// Nur ankommende Bordgeschosse prüfen das eigene Fahrzeug. Die
// Kamera, der Fahrer und die eigenen Läufe sehen weiterhin durch ihre Kabine.
export function aufFahrzeug(v,p,richtung,max){
 const m=fahrzeugMasse(v.pave?'pave':v.kind)
 if(v.pave){
  // In das Koordinatensystem des Rumpfs wechseln. Die drei Achsen
  // stammen aus derselben Drehung wie Augenpunkt und Waffenlager.
  const rechts=kabinenpunkt(v,1,0,0),oben=kabinenpunkt(v,0,1,0),hinten=kabinenpunkt(v,0,0,1)
  const lokal=(x,y,z)=>{
   const skalar=q=>x*(q.x-v.x)+y*(q.y-v.y)+z*(q.z-v.z)
   return {x:skalar(rechts),y:skalar(oben),z:skalar(hinten)}
  }
  const ursprung=lokal(p.x-v.x,p.y-v.y,p.z-v.z),richtungLokal=lokal(richtung.x,richtung.y,richtung.z)
  return hülle({x:0,y:0,z:0},{w:m.w-.12,h:m.h-.38,d:m.d-.25}).strahl(ursprung,richtungLokal,max)
 }
 if(dachWaffe(v)||geleitWaffe(v)){
  return Math.min(...wagenTeile(v).map(b=>b.strahl(p,richtung,max)))
 }
 return hülle(v,{w:m.w-.12,h:m.h-.38,d:m.d-.25}).strahl(p,richtung,max)
}
// Unterbau, Kabine und Drehkranz sind getrennte Ziele. Damit schlägt
// ein Streifschuss über der Haube nicht schon am vorderen Stossfänger ein.
function wagenTeile(v){
 const teil=(y,w,h,d,z=0)=>hülle({...achse(v,0,z,y),id:v.id,kind:v.kind},{w,h,d,kind:'fahrzeug'})
 const teile=[teil(0,2.02,1.05,4.7),teil(1.05,1.96,.57,3.96,.315),teil(1.76,2,.27,4.06,.315)]
 if(dachWaffe(v)||geleitWaffe(v)){
  const h=dachAchse(v).basis.y-v.y
  teile.push({...teil(2.03,.83,h-2.03+.16,.87),station:true})
 }
 return teile
}
// Der Flughafenwagen im Kapitel 02 geht an der Nordausfahrt in 03 über.
// Die lackierte Karosserie hält die Fahrertür frei neben dem Übergabepunkt.
const vorfahrt=[Object.freeze({id:'car1',kind:'car',x:208.43,y:0,z:257.7,yaw:0,hp:340,maxHP:340,door:.7})]
export const zivil=s=>s.sw.n===2?vorfahrt:s.sw.flugplatz?.wagen&&!s.sw.flugplatz.alt?
 [...s.sw.ride.flotte,s.sw.flugplatz.wagen]:s.sw.ride?.flotte

// Beide Haltestellen besitzen einen eigenen Abschluss. Die Türen gehen nur
// an der Ebene auf, in der die Kabine physisch in den Schacht eingerastet ist.
export function schachtOffen(v,y){
 return Math.abs(v.y-y)<.012?v.door:0
}
function schacht(boxen,v){
 const {x,z}=v
 function kasten(x,y,z,w,h,d){
  boxen.push({x,y,z,w,h,d,kind:'schacht',mat:'metal',left:x-w/2,right:x+w/2,low:y-h/2,
   high:y+h/2,back:z-d/2,front:z+d/2})
 }
 // Die fest verschalte Schachtstrecke, Kabinenboden und -dach schirmen
 // den Fahrgast auch zwischen den Halten und auf schrägen Sichtlinien ab.
 const unten=Math.min(...v.halte),oben=Math.max(...v.halte),höhe=oben-unten-3.33
 kasten(x,v.y+.019,z,3.4,.103,3.6)
 kasten(x,v.y+2.66,z,3.4,.18,3.6)
 kasten(x,oben+3.843,z,3.88,.214,4.137)
 for(const a of [-1,1]){
  kasten(x+a*2.081,oben-höhe*.5-.27,z,.086,höhe,3.812)
  kasten(x,oben-höhe*.5-.27,z+a*2.112,3.987,höhe,.116)
 }
 for(const y of v.halte){
  const offen=schachtOffen(v,y)
  for(const a of [-1,1]){
   kasten(x+a*1.82,y+2.779,z,.296,.526,3.86)
   kasten(x,y+1.273,z+a*1.898,3.63,2.55,.079)
   kasten(x+a*1.802,y+1.223+offen*2.54,z,.075,2.45,3.698)
  }
 }
}
// Die Liegehalle der Hafenstreife ist ortsfest, auch nach ihrer Abfahrt.
export function bootshaus(v){
 if(v.id!=='swiss06/R1'||!v.ursprung||!Number.isFinite(v.ursprung.yaw)&&!v.kurs?.[0])return null
 const p=v.ursprung,q=v.kurs?.[0]
 return {x:p.x,y:p.y,z:p.z,yaw:p.yaw??Math.atan2(q.x-p.x,p.z-q.z)}
}
function liegehalle(boxen,v){
 const p=bootshaus(v)
 if(!p)return
 function wand(x,y,z,w,h,d,mat='wood'){
  boxen.push(hülle(achse(p,x,z,y),{w,h,d,mat}))
 }
 for(const a of [-1,1])wand(a*3.44,-.32,0,.2,4.79,10.2)
 wand(0,-.32,5,6.8,4.79,.2)
 wand(0,3.94,-5,6.84,.58,.26,'metal')
 wand(0,4.42,0,7.43,.28,11.11,'metal')
 const auf=v.bootstor||0
 if(auf<1)wand(0,auf*3.94,-5,6.68,(1-auf)*3.94,.15,'metal')
}
// Statische Profile teilen sich die Daten mit dem Weltmodell und dem Kollisionsindex.
export const tunnelprofil=roehren
import {talSchranken} from './swiss-adlerauge-fahrzeuge.js'
// Wanne und drehbarer Turm verwenden für Strahlen und Druckwellen
// dieselben Abmessungen. Das Turmlager folgt swiss-werkpanzer.js.
export function panzerKontur(v){
 const {w,h,d}=fahrzeugMasse(v.kind),apc=v.kind==='apc'
 const turm={...achse(v,0,-.23,h-.5),yaw:v.turret??v.yaw}
 return [{p:v,w,h:h-.5,d},{p:turm,w:w*(apc?.46:.776),h:.65,d:apc?1.72:3.263}]
}
const standort=new WeakMap()
export function wrackKontur(s){standort.delete(s)}
function mitProfil(s,gruppe){
 if(!gruppe.alle){
  const fest=tunnelprofil(karte(s.op))
  gruppe.alle=fest.length?[...fest,...gruppe.boxes]:gruppe.boxes
 }
 return gruppe.alle
}
export function fuhrparkSperre(s,statisch=true){
 const sw=s.sw
 if(!sw)return []
 const cached=standort.get(s),bahn=sw.adlerauge?.zug?.zeit
 if(cached&&cached.t===s.t&&cached.key===sw.seat&&cached.move===s.moveTime&&
   cached.k===sw.konvoi?.length&&cached.bahn===bahn)return statisch?mitProfil(s,cached):cached.boxes
 const boxes=[]
 for(const flotte of [sw.konvoi,zivil(s)])if(flotte)for(const v of flotte){
  if(v.kind==='kabine'&&v.halte)schacht(boxes,v)
  if(v.id==='swiss06/R1')liegehalle(boxes,v)
  if(v.id===sw.seat||v.kind==='ac'||v.escaped||v.gone||v.departed||v.weg||v.offmap||v.gesunken!=null)continue
  if(sw.n===3&&v.kind==='car')boxes.push(...wagenTeile(v))
  else if(flotte===sw.konvoi&&sw.n!==13&&(v.kind==='tank'||v.kind==='apc')){
   if(!v.hp)boxes.push({...hülle(v),panzerwrack:true})
   else for(const [i,{p,w,h,d}] of panzerKontur(v).entries()){
    boxes.push({...hülle({...p,id:v.id,kind:v.kind},{w,h,d,kind:'fahrzeug'}),station:i===1})
   }
  }
  else if(sw.dienstVersion===3&&v.hp>0&&v.anlass==='luftdienst'){
   boxes.push(hülle(v))
   const teil=(y,w,h,d,z=0)=>hülle({...achse(v,0,z,y),kind:v.kind,id:v.id},{w,h,d,kind:'fahrzeug'})
   // Durch die offene Schiebetür sind Sitztreffer möglich. Ein steiler
   // Treffer von oben trifft dagegen zuerst Haube, Motor oder Rotorkopf.
   if(v.kind==='heli')boxes.push(teil(2.5,2.39,.36,5.13,.08),teil(2.84,1.35,.43,2.34,.25),teil(1.24,2.17,1.28,1,2.25))
  }
  else if(sw.n===13){
   const m=fahrzeugMasse(v.kind)
   boxes.push(hülle(v,{...m,h:v.kind==='heli'?2.72:m.h-.25,kind:'fahrzeug'}))
  }else boxes.push(hülle(v))
 }
 if(sw.n===10)boxes.push(...rolltore(s))
 if(sw.n===13)boxes.push(...talSchranken(s))
 const gruppe={t:s.t,key:sw.seat,move:s.moveTime,k:sw.konvoi?.length,bahn,boxes}
 standort.set(s,gruppe)
 return statisch?mitProfil(s,gruppe):boxes
}
export function fahrklang(s,loop){
 const v=eigeneFahrt(s)
 let fremd=0,fremdPan=0
 let rotor=0,diesel=0,kette=0,pan=0,rpm=1,schiff=0,welle=0,richtung=0,fahrt=1
 for(const q of s.sw.konvoi||[]){
  if(q.escaped||q.gone||q.hp<=0)continue
  const x=q.x-s.p.x,z=q.z-s.p.z,d=Math.hypot(x,q.y-s.p.y,z)
  if(v&&q.speed&&(v.kind==='tank'||v.kind==='car')){
   const gain=(q.kind==='apc'?.32:.245)/(1+(d/(q.kind==='apc'?157:46))**2)
   if(gain>fremd){fremd=gain;fremdPan=(Math.cos(s.p.yaw)*x+Math.sin(s.p.yaw)*z)/(d||1)}
  }
  if(q.kind==='heli'&&q.rotor){
   const trupp=v?.kind==='ac'&&s.sw.flugplatz?.trupp&&q.anlass==='luftdienst'
   rotor=Math.max(rotor,(trupp?.37:.46)*q.rotor/(1+(d/(trupp?260:83))**2))
  }
  if(q.speed&&(q.kind==='boat'||q.kind==='ferry')){
   const gain=.41/(1+(d/65)**2)
   if(gain>schiff){
    schiff=gain;richtung=(Math.cos(s.p.yaw)*x+Math.sin(s.p.yaw)*z)/(d||1)
    fahrt=.7+Math.min(.63,q.speed*.04);welle=schiff*Math.min(.81,q.speed*.11)
   }
  }else if(!v&&q.speed&&q.kind!=='heli'){
   const gain=.34/(1+(d/28)**2)
   if(gain>diesel){diesel=gain;pan=(Math.cos(s.p.yaw)*x+Math.sin(s.p.yaw)*z)/(d||1)}
  }
 }
 if(v){
  const a=Math.abs(v.speed||0)
  if(v.kind==='heli')rotor=Math.max(rotor,.43*(v.lafette?.rotor??1))
  if(v.kind==='car'||v.kind==='tank'){
   const f=v.antrieb,last=f?.last||0,drehung=Math.abs((f?.lastL||0)-(f?.lastR||0))
   diesel=(v.kind==='tank'?.3:.216)+.072*last+Math.min(.122,a*.006+drehung*.03)
   if(s.sw.n===3&&v.id==='car2'){
    const ende=karte(s.op).routes.car2.at(-1)
    diesel*=.38+.62*Math.min(1,Math.hypot(v.x-ende.x,v.z-ende.z)/103)
   }
   rpm=v.kind==='tank'?.68+a*.029+.096*drehung+.132*last:.77+.24*Math.min(1,a/7)+.209*last+.198*(a/7%1)
  }
  if(v.kind==='gondel'||v.kind==='kabine'||v.kind==='ac')kette=.13
 }
 loop('diesel',schiff,richtung,.14,6400,fahrt,'fahrBoot')
 loop('quayWater',welle,richtung,.16,11200,fahrt,'fahrKiel')
 loop('diesel',diesel,pan,.14,9800,rpm,'fahrDiesel')
 const f=v?.antrieb,auto=v?.kind==='car',tank=v?.kind==='tank',tempo=Math.abs(v?.speed||0)
 loop('diesel',fremd,fremdPan,.14,7600,tank?.83:1.45,'fahrGegner')
 loop('diesel',f?.hall?diesel*.46:0,-.31,.37,1430,rpm*.948,'fahrHall')
 loop('tyres',auto?Math.min(.29,tempo*(.004+.0037*Math.abs(v.steer)+.005*(f?.bremslicht||0))):0,
  auto?v.steer*.39:0,.072,8400,.57+Math.min(.96,tempo*.026),'fahrReifen')
 for(const side of [-1,1]){
  const a=Math.abs((side<0?f?.lastL:f?.lastR)||0)
  loop('belt',tank?Math.min(.194,.045*Math.sqrt(a)*(1+.75*(f?.gleis||0))):0,side*.56,.044,6500,
   .61+Math.min(.85,a*.063)+side*.012,side<0?'fahrKetteLinks':'fahrKetteRechts')
 }
 const h=s.sw.ride?.flotte.find(q=>q.kind==='heli')
 const dreh=h?.lafette?.rotor||0
 if(h&&dreh&&!v)rotor=Math.max(rotor,.36*dreh/(1+((h.x-s.p.x)**2+(h.z-s.p.z)**2)/2500))
 const innen=v?.pave?.station==='bug'?1:v?.pave?.station==='vor'?v.pave.wechsel:v?.pave?.station==='zurueck'?1-v.pave.wechsel:0
 loop('rotor',rotor*(1-.4*innen),0,.15,13100-10700*innen,h?.lafette&&dreh?.51+.86*dreh:1.37,'fahrRotor')
 loop('belt',kette,0,.12,7200,.82+Math.min(.6,Math.abs(v?.speed||0)*.06),'fahrKette')
}
export {fuhrpark} from './swiss-cockpit.js'

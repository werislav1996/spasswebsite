import {stromlos142} from './installation142.js'
import {waermeSicht} from './swiss-waerme.js'
import {sperrenBild} from './swiss-thun-sperren.js'
import {wegzeichen} from './swiss-wegzeichen.js'
import {deckhaut} from './swiss-belaege.js'
import {standPruefung} from './swiss-marktstand.js'
import {glasbild} from './swiss-glas.js'
import {portalBild} from './swiss-uebergaenge.js'
import {torbild} from './swiss-hallentore.js'
import {versorgungsbild} from './swiss-fundbild.js'
import {drohnenBild} from './swiss-adlerauge-anzeige.js'
import {drohnenBlick} from './swiss-adlerauge-drohnen.js'
import {kartenweite} from './swiss-sicht.js'
import {einbauBild} from './swiss-gefechtsbild.js'
import {wegAchse,roehrenBild} from './swiss-roehren.js'
// Operation Alpenrot. Ein Druckbogen pro Ort, ein gemeinsamer Instanzsatz für
// Architektur und Inventar. Die Geometrie kommt aus derselben Karte wie die Physik.
import {hausTeil,wohnbild} from './swiss-zuerich-bild.js'
import {wohnungstuer} from './swiss-zuerich-hausbild.js'
import {strassenBau} from './swiss-zuerich-strasse.js'
import {waffenlicht,pressKit,black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
import {ortsbild} from './swiss-ortsraum.js'
import {ortsbau} from './swiss-ortsbau.js'
import {kontrolleBild} from './swiss-fahrbild.js'
import {geologie} from './swiss-kulisse-fels.js'
import {betriebsbild} from './swiss-betriebsbild.js'
import {bruchSpur,regalBild} from './world-damage.js'
import {stairwork} from './world.js'
import {raumBild} from './swiss-innenbild.js'
import {mobiliar} from './swiss-requisiten-bild.js'
import {horizont,umfeld,licht,haut} from './swiss-kulisse.js'
const T=globalThis.THREE,P=Math.PI,R=P/2,gelb=0xfcbc43
const innen=(m,x,y,z)=>m.rooms.find(r=>Math.abs(r.y-y)<.22&&Math.abs(r.x-x)<=r.w/2+.04&&Math.abs(r.z-z)<=r.d/2+.04)
function boden(k,m,c){
 // Unter Strassen und Gehwegen bleibt die Grasnarbe knapp unter dem Belag.
 for(const r of m.wiesen)k.box(r.x,r.y-.323,r.z,r.w,.6,r.d,r.farbe,23)
 for(const deck of m.decks){
  if(m.hafenDecks?.has(deck))continue
  const [l,re,h,v,y]=deck
  const x=(l+re)*.5,z=(h+v)*.5,w=re-l,d=v-h,r=innen(m,x,y,z)
  const [art,farbe]=deckhaut(m,r||m.podeste?.find(q=>Math.abs(q.y-y)<.1&&Math.abs(q.x-x)<.1&&Math.abs(q.z-z)<.1),c.floor)
  k.box(x,y-.115,z,w,.23,d,farbe,art)
 }
 stairwork(k,m.stiegen?m.ramps.filter(r=>r.length<8):m.ramps,m.stiegen?[]:m.rails,true)
}
function innenraum(m,x,y,z){return m.rooms.some(r=>r.inside&&y>=r.y-.25&&y<r.y+r.h&&Math.abs(r.x-x)<r.w/2+.29&&Math.abs(r.z-z)<r.d/2+.29)}
export function weg(k,m,c,e){
 const {w,kind,zuerich}=e
 if(zuerich||e.nurWeg||['indoor','air','cable'].includes(kind))return
 if(e.austritt&&!e.austritt.nurWeg)weg(k,m,c,e.austritt)
 const profil=e.treppe||wegAchse(e)
 if(!profil)return
 const {a,b,x,y,z,L}=profil
 const A=Math.atan2(x,z),winkel=-Math.atan2(y,L),d=Math.hypot(L,y)
 const platz=(v=0,u=.5,h=0)=>[a.x+x*u+v*z/L,a.y+y*u+h,a.z+z*u-v*x/L]
 const block=(v,u,H,W,D,h,clr,t=0,rx=winkel)=>k.box(...platz(v,u,H),W,h,D,clr,t,rx,A)
 const str=kind==='road'||kind==='tunnel',stufen=kind==='stairs'&&Math.abs(y)>.05,see=kind==='water',steg=kind==='bridge'
 const hoehe=m.n===11?6.2:4.9,innen=m.n===8
 // Der physische Korridor hat runde Enden. Bei einer schräg angeschnittenen
 // Schwelle liegen die Enden neben dem ursprünglichen Raumknoten.
 for(const p of [a,b])if(!stufen&&m.n!==1&&(!e.austritt||p!==b)&&p.w===0&&p.i!=null&&m.points[p.i]?.w){
  k.cyl(p.x,p.y-.138,p.z,w,.239,w,str?0x515150:c.floor,str?4:5)
 }
 if(stufen){
  const [art,farbe]=deckhaut(m,e,light)
  const {n}=profil
  // Tragplatte und Setzstufen schliessen die Unterseite vom ersten
  // Antritt bis zum letzten Podest. Metallstege behalten ihre Wangen.
  block(0,.5,-.212,w-.038,d,.186,slate,17)
  // Geschlossene Stirn am Podest. Auf schrägen Läufen bleibt der
  // Querriegel rechtwinklig zur Achse und reicht bis zur Wange.
  for(const u of [0,1])block(0,u,-.173,w-.026,.108,.312,charcoal,6,0)
  for(let i=0;i<n;i++){
   const u=(i+.5)/n
   block(0,u,-.117,w,L/n,.234,farbe,art,0)
   const nase=Math.sign(y)*(L/n-.086)/(2*L)
   block(0,u-nase,.002+y*nase,w-.089,.064,.012,i%7?charcoal:gelb,0,0)
  }
 }else{
  const [art,farbe]=deckhaut(m,e,c.floor)
  block(0,.5,-.119,w,d+.02,.21,see?0x355767:farbe,see?20:art)
 }
 if(see)return
 // Unterbau von Rampen und Galerien. Die Kerne der Villa bleiben frei.
 if(!stufen&&!steg&&m.n!==7&&m.n!==9&&kind!=='water'&&Math.max(a.y,b.y)>0){
  block(0,.5,-2.34,w-.11,d,4.37,0x787367,17)
  if(Math.max(a.y,b.y)>5&&L>8)for(let j=4;j<L;j+=13){
   const p=platz(0,j/L)
   k.box(p[0],p[1]*.5-1.75,p[2],w*.45,p[1]+1.8,1.16,slate,17,0,A)
  }
 }
 if(str){
  if(!e.ast){
   for(const i of [-1,1])block(i*(w/2-.47),.5,.003,.13,d,.018,paper)
   for(let j=3;j<L-2;j+=8)block(0,j/L,.006,.145,3.6,.022,paper)
  }
  if(kind==='tunnel'){
   for(let i=2;i<L;i+=13){
    block(0,i/L,hoehe-.33,w,.38,.34,charcoal)
    for(const v of [-1,1])block(v*w*.28,i/L,hoehe-.55,1.9,.34,.1,white,12)
   }
  }
 }
 // Die innen liegende Servicetreppe folgt im Gefälle der Druckleitung.
 // Enden bleiben über die volle Breite für Querungen und Podeste offen.
 if(innen&&kind==='stairs'&&L>11){
  for(const j of [-1,1]){
   for(let l=0;l<3;l++)block(j*(w/2-.18-.21*l),.5,3.18,.167,d,.17,l===0?0x985137:steel,6)
  }
  for(let j=1;j<L;j+=6){
   block(0,j/L,3.27,1.39,.28,.16,black)
   block(0,j/L,3.17,1.33,.19,.07,0xc8eae3,12)
   block(0,j/L,3.36,w+.04,.14,.13,steel,6)
  }
 }
 if(L>6||stufen)for(const s of [-1,1]){
  const v=s*w*.5
  if(kind==='tunnel'||e.ast||(innen&&kind==='walk'))continue
  if(stufen||steg){
   const seite=profil.seiten.find(q=>Math.sign(q.v)===s)
   if(!seite)continue
   const {von:l,bis:r}=seite,mitte=(r+l)*.5,lang=(r-l)*d
   // Der Träger bleibt unter dem ganzen Lauf, auch bei einem offenen Ausgang.
   block(v,.5,-.203,.16,d,.41,charcoal)
   for(const H of [.055,.48,1.04])block(v,mitte,H,.069,lang,.068,H>1?c.accent:charcoal)
   const n=Math.max(1,Math.ceil(lang/2.8))
   for(let j=0;j<=n;j++)block(v,l+(r-l)*j/n,.52,.089,.089,1.06,charcoal,0,0)
  }else if(str){
   for(let i=6;i<L-3;i+=15){
    const [px,py,pz]=platz(v,i/L)
    if(innenraum(m,px,py,pz))continue
    block(v,i/L,.445,.139,.137,.89,light,0,0)
    block(v,i/L,.736,.147,.15,.177,black,0,0)
    block(v,i/L,.765,.155,.16,.066,s===1?red:paper,12,0)
   }
  }
 }
}
function konstruktion(k,b,m,c,bewegt){
 const {x,y,z,w,h,d,kind,mat}=b,breit=w>d,l=Math.max(w,d),u=y-h*.5,t=Math.min(d,w)
 if(b.taktik){einbauBild(k,b);return}
 if(b.werkTeil)return sperrenBild(k,b,bewegt)
 if(b.fenster&&!b.zuerich)return
 if(b.bau){if(!b.modell)k.box(x,y,z,w,h,d,b.farbe,b.stil);return}
 if(b.zuerich){if(!hausTeil(k,b))strassenBau(k,b);return}
 if(kind==='sprop'||kind==='sflug')return
 const band=(dx,Y,len,H,D,color,mode=0,dz=0)=>k.box(x+(breit?dx:dz),Y,z+(breit?dz:dx),breit?len:D,H,breit?D:len,color,mode)
 if(kind==='sdoor'){
  const q=k.begin(x,y,z)
  q.name='Tür '+(m.doors[b.door]?.name??b.door)
  const wood=b.mat==='wood'||[1,4,9].includes(m.n)
  band(0,y,l,h,t,wood?0x825435:0x465760,wood?19:6)
  band(0,u+.16,l,.25,t+.024,steel,7)
  band(0,u+h-.27,l,.09,t+.027,c.accent)
  band(l*.39,u+1.09,.14,.34,t+.056,black)
  band(l*.39,u+1.08,.052,.26,t+.105,light)
  band(-l*.36,u+1.61,.066,.48,t+.015,wood?0xe4c59a:petrol,12)
  if(m.n===1)wohnungstuer(k,m.doors[b.door])
  k.end()
  bewegt.push(s=>{
   const f=1-(s.sw.doors[b.door]?.open||0)
   q.visible=f>.003
   q.scale[breit?'x':'z']=Math.max(.001,f)
   q.position[breit?'x':'z']=(breit?x:z)-(1-f)*l*.5
  })
  if(b.damageId)bruchSpur(k,b,bewegt)
  for(const side of [-1,1])band(side*(l*.5+.037),y,.08,h+.04,t+.078,charcoal)
  band(0,y+h*.5+.042,l+.15,.08,t+.11,charcoal)
  return
 }
 if(kind==='sglass'||mat==='glass'){
  band(0,y,l,h,Math.min(t,.041),0x9cc9da,8)
  const n=Math.ceil(l/2.12)
  for(let i=0;i<=n;i++)band((i/n-.5)*l,y,.064,h,t+.022,charcoal)
  for(const H of [.04,h-.04])band(0,u+H,l,.088,t+.052,slate)
  if(h>2)band(0,u+1,l,.056,t+.024,paper)
  return
 }
 if(kind==='sroof'){
  const belag=b.belag??0
  k.box(x,y-belag/2,z,w,h-belag,d,c.roof,17)
  return
 }
 if(kind==='swall'){
  // Küchentheke und Aufsatz stammen aus den gesonderten Sichtkörpern der Villa.
  if(m.n===4&&mat==='wood'&&x===20.54){
   k.box(x,y,z,w,h,d,h>1?0x33646b:0xa57952,h>1?0:19)
   if(h>1){
    k.box(x,y+h/2-.043,z,w+.041,.089,d+.024,0xecdab2,3)
    for(const s of [-1,1])for(let i=0;i<5;i++){
     k.box(x+s*(w/2+.01),y,z+(i-2)*.668,.023,.899,.637,0x285358)
     k.box(x+s*(w/2+.026),y+.29,z+(i-2)*.668,.023,.026,.292,0xc8a657)
    }
   }else for(let i=0;i<11;i++){
    const z0=z+(i-5)*.265
    k.box(x,y,z0,w+.013,h-.035,.213,[0x7a4134,0x374958,0x897d4b,0xefe0b9][i%4],19)
    k.box(x,y+.093,z0,w+.024,.035,.214,0xd2b981)
   }
   return
  }
  const villa=m.n===4,altbau=[1,5,12].includes(m.n),hoch=h>4.61
  const farbe=hoch?c.industry:villa?0xddd0b6:c.wall
  k.box(x,y,z,w,h,d,farbe,mat==='metal'?6:altbau&&hoch?2:17)
  if(h>.32)band(0,u+.092,l,.18,t+.039,villa?0x61412f:charcoal)
  if(h>1.9){
   band(0,u+h-.115,l,.18,t+.044,hoch?slate:villa?0xa4754d:light)
   if(m.n===8){
    band(0,u+.59,l,1.17,t+.022,0x4e6861,17)
    if(h>=3.6&&l>=5&&t<.42){
     // Oberhalb der Schilder verlaufen Frischwasser und Rücklauf.
     // Rohrschellen und Kupplungen sitzen jeweils auf dem Wandstück.
     for(const s of [-1,1]){
      const z0=s*(t/2+.089)
      for(const [i,col] of [0x577785,0x944e39].entries()){
       const Y=u+h-.44-.19*i
       band(0,Y,l-.21,.107,.117,col,6,z0)
       for(let j=.34;j<l-.18;j+=3.15)band(j-l/2,Y,.064,.159,.203,steel,6,z0)
      }
     }
    }
   }
   if(!villa&&!altbau)band(0,u+1.19,l,.112,t+.023,c.accent)
   if(hoch)for(let j=3;j<l;j+=6.5){
    band(j-l/2,y,.21,h,t+.13,slate)
    band(j-l/2,u+1.27,.24,.54,t+.14,gelb,11)
   }
  }
  return
 }
 k.box(x,y,z,w,h,d,mat==='wood'?0x996439:mat==='metal'?steel:slate,mat==='metal'?6:5)
}
function raum(k,m,r,c){
 const {x,y,z,w,d,h,inside}=r
 if(!inside||w<1.55||d<1.55||h<2.52)return
 if(raumBild(k,m,r,c))return
 const nodeck=r.offen??/stiege|treppe|aufgang|abgang|Fahrspur|Schacht|Abstieg|Lauf/i.test(r.name)
 if(nodeck)return
 const warm=/Wohn|zimmer|küche|Gäste|Schlaf|Küche|Bibliothek|Diele|Bad|Suite|Hotel|Balkon|Regie|Atelier/.test(r.name)
 const h1=y+h-.08,hell=warm?0xffdfa0:0xe0f3fa
 const nx=Math.max(1,Math.ceil(w/9)),nz=Math.max(1,Math.ceil(d/9))
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
  const X=x+w*((i+.5)/nx-.5),Z=z+d*((j+.5)/nz-.5)
  if(m.n===4&&r.name==='Wohnzimmer'&&X>2.42&&X<7.51&&Z>5.22&&Z<8.78)continue
  if(warm){
   k.cyl(X,h1-.055,Z,.53,.12,.53,0x6d5948)
   k.cyl(X,h1-.129,Z,.47,.06,.47,hell,12)
  }else{
   k.box(X,h1-.075,Z,Math.min(w*.73,2.51),.15,.37,charcoal)
   k.box(X,h1-.157,Z,Math.min(w*.62,2.38),.042,.274,hell,12)
  }
  k.flat(X,y+.014,Z,Math.min(8,w/nx),Math.min(8,d/nz),warm?0xddaa51:0x90acbc,13)
 }
 if(h>4.3)for(let i=2;i<d-.5;i+=6){
  k.box(x,h1-.19,z-d*.5+i,w,.35,.19,slate)
  k.box(x,h1-.36,z-d*.5+i,w,.06,.28,charcoal)
 }
}
// Die Presse bündelt in kurzen Hallensegmenten. Auf der Autobahn und aus
// der Luft verwenden wir grössere Kacheln und dieselben Geometrieattribute.
// Bewegliche Einzelgruppen bleiben einzeln steuerbar.
function abschnitte(root,m,c){
 const gruppen=new Map(),mass=[6,9,10].includes(m.n)?144:84
 for(const o of root.children){
  if(!o.isInstancedMesh||!o.boundingSphere)continue
  const {center:p,radius}=o.boundingSphere
  if(radius>mass*.85)continue
  const key=[o.geometry.type,o.geometry.attributes.position.count,o.geometry.parameters?.radiusTop,o.material.id,Math.floor(p.x/mass),Math.floor(p.z/mass)].join('/')
  if(!gruppen.has(key))gruppen.set(key,[])
  gruppen.get(key).push(o)
 }
 for(const items of gruppen.values()){
  if(items.length<2)continue
  const n=items.reduce((sum,a)=>sum+a.count,0),g=items[0].geometry.clone()
  const pigment=new T.InstancedBufferAttribute(new Float32Array(n*4),4),atlas=new T.InstancedBufferAttribute(new Float32Array(n*4),4)
  g.setAttribute('pigment',pigment);g.setAttribute('atlas',atlas)
  const block=new T.InstancedMesh(g,items[0].material,n)
  let pos=0
  for(const o of items){
   block.instanceMatrix.array.set(o.instanceMatrix.array,pos*16)
   pigment.array.set(o.geometry.attributes.pigment.array,pos*4)
   atlas.array.set(o.geometry.attributes.atlas.array,pos*4)
   pos+=o.count;o.removeFromParent();o.geometry.dispose();o.dispose?.()
  }
  block.computeBoundingSphere();block.matrixAutoUpdate=false
  root.add(block)
 }
 const stationaer=root.children.filter(o=>o.isInstancedMesh&&o.boundingSphere)
 return (s,blick)=>{
  if(s.sw.seat==='ac'){for(const g of stationaer)g.visible=true;return}
  const {x,y,z}=blick||drohnenBlick(s)||s.p
  for(const g of stationaer){
   const {center:p,radius}=g.boundingSphere
   g.visible=(p.x-x)**2+(p.y-y)**2+(p.z-z)**2<(radius+c.weite+27)**2
  }
 }
}
export function buildSwiss(scene,map,images,camera){
 const root=new T.Group(),k=pressKit(root),bewegt=[],c=licht(map.n),far=camera?.far,near=camera?.near
 // Kleine Beschläge und Anschriften in Zürich und Schattenried brauchen keine 74 Pixel
 // Druckhöhe. Haupttafeln und die drei Seiten des R17 bleiben hochaufgelöst.
 if(map.n===1||map.n===10){
  const sign=k.sign
  k.sign=(text,x,y,z,w,h,a,fg,bg,roll,tilt,hoehe)=>{
   const klein=h<=.46&&text!=='ZÜRICH FLUGHAFEN'&&text!=='R17'
   return sign(text,x,y,z,w,h,a,fg,bg,roll,tilt,hoehe??(klein?42:undefined))
  }
 }
 // Im Terminal teilen sich Türschilder, Wegweiser und Betriebsmarken
 // einen Druckbogen. Die R17-Vorlage hat ihre eigene feste Auflösung.
 if(map.n===2){
  const sign=k.sign
  k.sign=(text,x,y,z,w,h,a,fg,bg,roll,tilt,hoehe)=>
   sign(text,x,y,z,w,h,a,fg,bg,roll,tilt,Math.min(hoehe??74,h<=.48?34:h<=.85?44:h<=1.35?54:66))
 }
 root.name='SWISSMAN · '+map.zone
 if(camera){camera.far=kartenweite(map.n);camera.updateProjectionMatrix()}
 boden(k,map,c)
 portalBild(k,map)
 torbild(k,map)
 glasbild(k,map,bewegt)
 for(const w of map.ways)weg(k,map,c,w)
 roehrenBild(k,map,c)
 for(const b of map.solids)konstruktion(k,b,map,c,bewegt)
 for(const r of map.rooms)raum(k,map,r,c)
 for(const b of map.props){
  if(b.bruchgut)regalBild(k,b,bewegt,()=>mobiliar(k,b,map,bewegt))
  else mobiliar(k,b,map,bewegt)
 }
 betriebsbild(k,map,bewegt)
 if(map.n===1)wohnbild(k,map)
 umfeld(k,map,c,bewegt)
 kontrolleBild(k,map,bewegt)
 ortsbau(k,map,bewegt)
 ortsbild(k,map)
 versorgungsbild(k,map,bewegt)
 if(map.n===13)drohnenBild(k,bewegt)
 wegzeichen(k,map,bewegt)
 k.finish()
 const sichtbar=abschnitte(root,map,c)
 haut(root,k,c,map)
 geologie(root,k,c)
 horizont(root,k,map,c,bewegt)
 if(new URLSearchParams(globalThis.location?.search).get('pruefung')==='staende')standPruefung(root,map,T)
 scene.add(root)
 return {id:map.id,root,kit:k,
  update(s,dt,options={},blick){
   sichtbar(s,blick)
   if(k.uniforms.strom142)k.uniforms.strom142.value=+stromlos142(s)
   k.uniforms.tick.value=options.motion?0:s.t
   k.uniforms.lampe.value=waffenlicht(s);k.uniforms.infrarot.value=+waermeSicht(s,camera)
   k.uniforms.details.value=options.low||options.mobile?.32:1
   for(const f of bewegt)f(s,options)
  },
  dispose(){
   root.removeFromParent()
   if(camera){camera.near=near;camera.far=far;camera.updateProjectionMatrix()}
   const mat=new Set()
   root.traverse(o=>{
    if(o.geometry){o.geometry.dispose();o.dispose?.()}
    if(o.material)mat.add(o.material)
   })
   mat.forEach(v=>v.dispose())
   k.uniforms.sheet.value.dispose()
   bewegt.length=0
  }
 }
}

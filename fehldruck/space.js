import {bodenTempo88} from './werkhof-stadt88.js'
import {schutz86} from './werkhof-hqbau84.js'
import {schachtOffen} from './werkhof-haus82.js'
import {installation142} from './installation142.js'
import {holzreste53} from './schnitt53.js'
import {trennwaende142} from './trennwand142.js'
import {sicht} from './impact-pose.js'
import {werkhof,ausserhalbHof} from './werkhof-plan.js'
import {holmbreite} from './swiss-treppen.js'
import {trainingsplatz} from './trainingsart.js'
import {hof} from './trainingshof.js'
import {unterbau} from './arbeitsplatz.js'
import {schichtBoden} from './schicht-ausbau.js'
import {kippt,klappKoerper,kleinteil,kleinkoerper} from './einrichtung.js'
import {tacticSolid} from './dienst-raum.js'
import {spielorte as editions,extraPose} from './extras.js'
import {solids, floorAt, decks, ramps, rails, gateLift, machineProgress, damageScale, DEPART_AT} from './layout.js'
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), point=([x,y,z])=>({x,y,z})
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z), len=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
export const face=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z), angle=a=>Math.atan2(Math.sin(a),Math.cos(a))
export const vec=(yaw,pitch=0)=>({x:Math.sin(yaw)*Math.cos(pitch),y:Math.sin(pitch),z:-Math.cos(yaw)*Math.cos(pitch)})
export const add=(p,v,n=1)=>({x:p.x+v.x*n,y:p.y+v.y*n,z:p.z+v.z*n})
export const eyes=p=>p.impact?sicht(p):({x:p.x+Math.cos(p.yaw??0)*(p.lean||0),y:p.y+(p.eye||1.56),z:p.z+Math.sin(p.yaw??0)*(p.lean||0)})
export const sound=(emit,name,pos=null,detail)=>emit({type:'sound',name,pos,detail})
import {karte,untergrund} from './swiss-karte.js'
import {bewegteBauten} from './swiss-requisiten.js'
import {fuhrparkSperre,tunnelprofil,eigeneWanne,aufFahrzeug} from './swiss-fuhrpark.js'
export function ground(p,s){
 if(s?.schwer142?.fuss)return s.schwer142.fuss.ground(p)
 if(s?.hof&&p.y<0)return schachtOffen(p.x,p.z)?'metal':'concrete'
 if(s?.hof)return p.y>.25||p.z>25&&Math.abs(p.x)<4?'metal':Math.abs(p.x)<8&&p.z>1&&p.z<13||Math.abs(p.x)>20&&Math.abs(p.z)<11?'concrete':'wet'
 if(s?.sw)return untergrund(karte(s.op),p.x,p.z,p.y||0,'belag',s)||(s.sw.n===9?'snow':'concrete')
 const belag=schichtBoden(p,s)
 if(belag)return belag
 if(!s?.op&&p.x>100&&p.z<66)return p.z<51?'metal':p.z<55?'tile':p.z<60?'wood':'paper'
 if(!s?.op&&s?.damage){
  for(const id of ['wasserWest','wasserFalz'])if(s.damage[id]){
   const x=id==='wasserWest'?1.94:56.1,z=id==='wasserWest'?59.66:33.68
   if(p.y<.09&&Math.hypot(p.x-x,p.z-z)<1.32)return 'wet'
  }
 }
 if(s?.op==='tunnel'){
  if(p.y>0||p.x<47&&p.z>=34&&p.z<=37)return 'metal'
  if(p.x<47&&p.z>42)return 'concrete'
  if(p.x<47&&p.z>38&&p.z<40.25&&(Math.abs(p.x-10)<1.55||Math.abs(p.x-26)<1.55))return 'metal'
  return 'wet'
 }
 if(s?.op==='vault')return p.y>0?'metal':'tile'
 if(s?.op==='tower')return p.y>14?'wet':p.y%5?'metal':'tile'
 if(s?.op==='depot')return p.y>.05||p.x>=48&&p.x<=51.5&&p.z>=59&&p.z<=76?'metal':'concrete'
 if(s?.op==='port')return p.y>.05||p.x>59?'metal':'wet'
 return p.z>66?'wet':p.y>0.4?(p.x>64&&p.z<32?'tile':'metal'):p.z<32?'metal':p.x>64?'paper':'concrete'
}
export function truck(s){
 const approach=s.armory===5&&!s.legacyVan&&!s.practice
 const f=s.flags,k=clamp((s.t-s.vanAt)/(approach?5.1:3.6)),u=k*k*(3-2*k),pi=Math.PI
 // Die Fahrt von der Annahme durch das Hoftor bis zum Versand bleibt auch nach dem Laden stetig.
 const lane=s.stage<3?0:clamp((s.t-(s.officeAt??s.t-20))/13.6)
 const car=(x,z,angle,speed=0,steer=0)=>({x,z,y:0,angle,speed,steer,turn:u})
 if(!lane&&approach){
  const a=s.t-s.crew?.driveAt
  if(a>=0&&a<13){
   const h=Math.min(1,a/4,(13-a)/4),v=h*h*(3-2*h)
   return car(25,46+11*v,0,(a<4?1:a>9?-1:0)*16.5*h*(1-h))
  }
  // Erst gerade durch die Pforte, dann leicht einschlagen und parallel zur Rampe ausrichten.
  const v=clamp((u-.41)/.45),steer=Math.sin(2*pi*v)
  return car(22.9+2.1*v*v*(3-2*v),71.8-25.8*u,-.25*Math.sin(pi*v),-25.8*6*k*(1-k)/5.1,-.49*steer)
 }
 if(!lane)return car(25-.76*Math.sin(u*pi),61-15*u,.156*Math.cos(pi*u)*Math.sin(pi*u),-25*k*(1-k),-.42*Math.sin(2*pi*u))
 const length=22+4*pi+50+3.5*pi
 let m=lane**2*(3-2*lane)*length
 const speed=length*6*lane*(1-lane)/13.6
 if(m<22){
  const v=clamp(m/12)
  return car(25-2.03*v*v*(3-2*v),46+m,-.213*Math.sin(pi*v),speed,-.21*Math.sin(2*pi*v))
 }
 m-=22
 if(m<4*pi)return car(30.97-8*Math.cos(m/8),68+8*Math.sin(m/8),m/8,speed,.39)
 m-=4*pi
 if(m<50)return car(30.97+m,76,pi/2,speed)
 m-=50
 if(lane<1)return car(80.97+3.5*Math.sin(m/3.5),72.5+3.5*Math.cos(m/3.5),pi/2+m/3.5,speed,.61)
 const v=f.started?clamp((s.t-s.printAt-DEPART_AT)/8.2):0
 const x=80.97-96*v,shift=clamp((43-x)/22)
 return car(x,69+10*shift*shift*(3-2*shift),-pi/2+.61*Math.sin(shift*pi),v>0&&v<1?11.71:0,.22*Math.sin(2*pi*shift))
}
function box(x,y,z,w,h,d,mat='metal'){
 return {left:x-w/2,right:x+w/2,low:y-h/2,high:y+h/2,back:z-d/2,front:z+d/2,mat}
}
// Räumliche Vorauswahl für die grossen Kampagnenpläne. Die Bitmaske
// gibt die Kandidaten wieder in Kartenreihenfolge aus. Damit entscheidet
// bei bündigen Bauteilen derselbe Kontakt wie bei der vollständigen Suche.
function strahlindex(all,movingParts){
 const beweglich=new Set(movingParts),fest=[],immer=new Uint32Array(Math.ceil(all.length/32))
 for(let i=0;i<all.length;i++){
  if(beweglich.has(all[i]))immer[i>>5]|=1<<(i&31)
  else fest.push(i)
 }
 const maske=immer.slice(),treffer=[]
 function knoten(ids){
  const b={left:Infinity,low:Infinity,back:Infinity,right:-Infinity,high:-Infinity,front:-Infinity}
  for(const i of ids){
   const q=all[i]
   b.left=Math.min(b.left,q.left);b.low=Math.min(b.low,q.low);b.back=Math.min(b.back,q.back)
   b.right=Math.max(b.right,q.right);b.high=Math.max(b.high,q.high);b.front=Math.max(b.front,q.front)
  }
  if(ids.length<=7){b.ids=ids;return b}
  const x=b.right-b.left,z=b.front-b.back
  const achse=b.high-b.low>Math.max(x,z)?'y':x>z?'x':'z'
  ids.sort((i,j)=>all[i][achse]-all[j][achse])
  const h=ids.length>>1
  b.a=knoten(ids.slice(0,h));b.b=knoten(ids.slice(h))
  return b
 }
 function suche(b,p,q,d){
  if(slab(p,q,b,d)>=d)return
  if(b.ids){for(const i of b.ids)maske[i>>5]|=1<<(i&31);return}
  suche(b.a,p,q,d);suche(b.b,p,q,d)
 }
 const wurzel=knoten(fest)
 return (p,q,d)=>{
  maske.set(immer);suche(wurzel,p,q,d)
  treffer.length=0
  for(let j=0;j<maske.length;j++)for(let n=maske[j];n;n&=n-1){
   const i=31-Math.clz32(n&-n)
   treffer.push(all[j*32+i])
  }
  return treffer
 }
}
function collisionMap({solids,decks,ramps,rails,stufenkante=0,treppensperren=[],treppenteile=[]},kampagne=false){
 const floors=decks.map(([a,b,c,d,y])=>({x:(a+b)/2,y:y-.12,z:(c+d)/2,w:b-a,h:.23,d:d-c,mat:'metal',floor:true}))
 // Eine grobe Hülle pro Geländer/Treppe. Erst bei Schnitt prüfen wir die
 // einzelnen Stufen, Holme und Pfosten. Körper bleiben vor den Holmen stehen.
 const groups=[],barriers=[...treppensperren]
 for(const gelaender of rails){
  const [x,z,xx,zz,y]=gelaender
  const cx=(x+xx)/2,cz=(z+zz)/2,w=Math.abs(xx-x),d=Math.abs(zz-z),n=Math.ceil(Math.hypot(w,d)/2.1)
  barriers.push({x:cx,y:y+.49,z:cz,w:w+holmbreite,h:1.04,d:d+holmbreite,sicherung:true,gelaender})
  const parts=[.98,.43,.057].map((h,i)=>{
   const r=[.083,.045,.11][i];return box(cx,y+h,cz,w+r,r,d+r)
  })
  for(let j=0;j<=n;j++)parts.push(box(x+(xx-x)*j/n,y+.48,z+(zz-z)*j/n,.073,1.04,.073))
  groups.push({bounds:box(cx,y+.5,cz,w+.12,1.12,d+.12),parts})
 }
 for(const [x,xx,z,zz,axis,start,end,stufen] of ramps){
  const dx=xx-x,dz=zz-z,h=axis==='x',n=stufen??Math.round(Math.abs(end-start)*5.6),parts=[]
  for(let j=0;j<n;j++){
   const t=(j+.5)/n,y=start+(end-start)*t
   // Im Werkhof ragen die Stufenkanten wie im Bild 7 mm über. Ein
   // senkrechter Schuss in die Fuge trifft dadurch die obere Stufe.
   parts.push(box(x+dx*(h?t:.5),y-.09,z+dz*(h?.5:t),h?dx/n+stufenkante:dx,.19,h?dz:dz/n+stufenkante))
   for(const side of [0,1]){
    const cx=x+dx*(h?t:side),cz=z+dz*(h?side:t),w=h?dx/n:.079,d=h?.079:dz/n
    barriers.push({x:cx,y:y+.48,z:cz,w,h:1.16,d,sicherung:true})
    parts.push(box(cx,y-.18,cz,h?w:.23,.23,h?.23:d))
    if(j%4===0)parts.push(box(x+dx*(h?j/n:side),start+(end-start)*j/n+.42,z+dz*(h?side:j/n),.059,1.17,.059))
   }
  }
  const slope=(end-start)/(h?dx:dz)
  groups.push({bounds:box((x+xx)/2,(start+end)/2+.4,(z+zz)/2,dx+.26,Math.abs(end-start)+1.56,dz+.26),parts,
   hand:{axis,slope,intercept:start+1.02-slope*(h?x:z),bars:[0,1].map(i=>box(x+dx*(h?.5:i),0,z+dz*(h?i:.5),h?dx:.081,.081,h?.081:dz))}})
 }
 // Dünne Hölzer lassen einen Resttreffer zu. Die tatsächliche
 // Weglänge im Material entscheidet erst beim Schuss über den Austritt.
 for(const b of solids)if(b.kind==='supply'&&b.mat==='wood'&&Math.min(b.w,b.d)<=.84)b.penetrable=true
 // Die Hülle blockiert Laufwege. Die Strahlen prüfen in offenen Möbeln die Bauteile.
 for(const b of solids){
  // Die lokalen Bauprogramme modellieren Glas und Brüstungen auch aus
  // einzelnen Streben. Der Sims darunter ist kein Überstieg über die Füllung.
  if(kampagne&&(b.kind==='sglass'||b.kind==='swall'||/brüstung|handlauf|geländer|holm|wange|leitplanke|zaun/i.test(b.id)))b.sicherung=true
  const teile=unterbau(b)
  if(teile)b.innen=teile
 }
 const grid=new Map(),shortRays=new Map(),all=[...solids.filter(b=>!['rollLoose','rollLanded','bundleA','bundleB'].includes(b.kind)),...floors,...treppenteile]
 for(const b of [...all,...barriers]){
  b.left=b.x-b.w/2;b.right=b.x+b.w/2;b.low=b.y-b.h/2;b.high=b.y+b.h/2;b.back=b.z-b.d/2;b.front=b.z+b.d/2
  // Kurze Strahlen für Mündung und Wandabstand brauchen nur die Nachbarschaft.
  // Für fahrende Körper gehört der ganze Fahrweg in die Nachbarschaft.
  const margin=b.dynamic?5.2:kippt(b)||b.kind==='fuellung'?1.55+Math.max(b.w,b.d,b.h):1.55
  for(let i=Math.floor((b.left-margin-(b.sweepX||0))/4);i<=Math.floor((b.right+margin+(b.sweepX||0))/4);i++)
  for(let j=Math.floor((b.back-margin-(b.sweepZ||0))/4);j<=Math.floor((b.front+margin+(b.sweepZ||0))/4);j++){
    const id=i+j*1048576;if(!grid.has(id))grid.set(id,[]);grid.get(id).push(b)
    if(!b.nurKoerper&&(b.kind||b.floor||b.mat)){if(!shortRays.has(id))shortRays.set(id,[]);shortRays.get(id).push(b)}
  }
 }
 const movingParts=all.filter(b=>b.door!=null||b.dynamic||b.gate||b.kind==='serviceDoor'||b.kind==='fuellung'||kippt(b)||kleinteil(b))
 return {all,grid,groups,shortRays,movingParts,auswahl:kampagne?strahlindex(all,movingParts):null}
}
const original=collisionMap({solids,decks,ramps,rails})
const uebungshof=collisionMap(hof)
const extraMaps=new Map(),swissMaps=new WeakMap()
let hofgeometrie,bahngeometrie,huttwilgeometrie
function geometry(s){
 if(s.hof)return hofgeometrie??=collisionMap(werkhof,true)
 // Der offene Geländestrahl ergänzt eine leere Hindernisliste. Sie darf
 // den Zwischenspeicher der Schiessbahn beim Kartenwechsel nicht ersetzen.
 if(s.schwer142?.huttwil)return huttwilgeometrie??=collisionMap(s.schwer142.karte)
 if(s.schwer142)return bahngeometrie??=collisionMap(s.schwer142.karte)
 if(trainingsplatz(s))return uebungshof
 if(!s.op)return original
 if(s.sw){
  const m=karte(s.op)
  if(!swissMaps.has(m))swissMaps.set(m,collisionMap({...m,solids:m.solids.concat(m.glasteile,m.standteile,m.anlagen,tunnelprofil(m),installation142(m),trennwaende142(m))},true))
  return swissMaps.get(m)
 }
 if(!extraMaps.has(s.op))extraMaps.set(s.op,collisionMap(editions[s.op]))
 return extraMaps.get(s.op)
}
const moving=new WeakMap()
export function machineBoxes(s){
 let cache=moving.get(s)
 const key=s.flags.roll*1||0,code=key+(s.flags.conveyor?2:0)+(s.flags.bundle?4:0)
 if(cache&&s.t===cache.time&&cache.code===code)return cache.boxes
 const boxes={
  roll:box(14+9*machineProgress(s,'roll'),1.175,20.5,2.35,2.35,3.2,'paper'),
  conveyor:box(77-9*machineProgress(s,'conveyor'),1.675,50,3.13,1.71,1.77,'paper'),
  bundle:box(51,8.07-2.44*machineProgress(s,'bundle'),38.05,2.63,1.4,1.58,'paper')
 }
 if(machineProgress(s,'bundle')===1)boxes.bundle=null
 moving.set(s,{time:s.t,code,boxes})
 return boxes
}
export function obstacle(s,b){
 if(b.art==='lastenluke86'&&s.hof?.fahrt84?.art==='last')return null
 if(b.tor84&&!schutz86(s.hof,b))return null
 if(b.deck86!==undefined&&s.hof?.quartier84?.park86&1<<b.deck86)return null
 if(b.abAusbau&&!(s.hof?.maxHp>=b.abAusbau))return null
 if(b.technikersteg&&!s.sw?.technikersteg)return null
 if(b.kind==='planke142')return s.holz142?.[b.planke142]>=120?null:holzreste53(s,b)
 if(b.kind==='installation142'&&s.installation142?.[b.art]!=null)return null
 if(b.werkTeil&&!s.sw?.werk)return null
 if(b.door!=null&&s.sw){
  const u=s.sw.doors[b.door].open
  if(u>.997)return null
  if(!u)return b
  return b.w>b.d?{...b,x:b.x-b.w*u/2,w:b.w*(1-u),right:b.right-b.w*u}:
   {...b,z:b.z-b.d*u/2,d:b.d*(1-u),front:b.front-b.d*u}
 }
 if(b.damageId&&kleinteil(b))return kleinkoerper(s,b)
 if(b.damageId&&s.damage?.[b.damageId]?.level){
  if(b.kind==='screen'||b.kind==='schirm')return {...b,mat:'metal'}
  if(b.kind==='shelf'||b.bruchgut){
   const low=b.low??b.y-b.h/2
   return {...b,y:low+.081,h:.162,low,high:low+.162}
  }
  // Karosserie und verkohlter Ballen bleiben auch nach dem Brand Deckung.
  if(b.brand)return b
  if(kippt(b)||b.kind==='fuellung')return klappKoerper(s,b)
  if(b.kind==='serviceDoor'){
   const elapsed=s.t-s.damage[b.damageId].at
   if(!s.flags['quiet_'+b.damageId])return elapsed<.28?b:null
   const u=clamp(elapsed/.65),rise=b.h*u*u*(3-2*u)
   return u<1?{...b,y:b.y+rise,low:b.low+rise,high:b.high+rise}:null
  }
  if(b.kind!=='roll')return null
  const w=b.w*damageScale(s,b),r=w/2
  return {...b,w,d:w,left:b.x-r,right:b.x+r,back:b.z-r,front:b.z+r}
 }
 if(b.dynamic){
  const offset=extraPose(s,b)
  if(offset?.gone)return null
  const {dx=0,dy=0,dz=0}=offset||{}
  if(b.dynamic==='postzug'){
   const left=Math.max(.19,b.left+dx),right=Math.min(46.7,b.right+dx)
   return right>left?{...b,left,right,x:(left+right)*.5,w:right-left}:null
  }
  return {...b,x:b.x+dx,y:b.y+dy,z:b.z+dz,left:b.left+dx,right:b.right+dx,
   low:b.low+dy,high:b.high+dy,back:b.back+dz,front:b.front+dz}
 }
 if((b.kind==='gate'||b.kind==='shutter'||b.kind==='freight')&&(b.gate==='dispatch'||b.gate==='entry'&&s.flags.remoteEntry||s.flags[b.gate])){
  const fraction=gateLift(s,b.gate)
  if(!b.travel&&fraction>=.994)return null
  const rise=(b.travel??b.h)*fraction
  return {...b,low:b.low+rise,high:b.high+rise}
 }
 return (b.gate&&s.flags[b.gate]||b.requires&&!s.flags[b.requires])?null:b
}
export function truckBox(s){
 const v=truck(s),co=Math.abs(Math.cos(v.angle)),si=Math.abs(Math.sin(v.angle))
 const w=co*1.24+si*3.5,d=co*3.5+si*1.24
 return {left:v.x-w,right:v.x+w,back:v.z-d,front:v.z+d,low:0,high:3,mat:'metal'}
}
const empty=[]
export const overlaps=(b,x,y,z,r,h)=>b&&b.high>y+.23&&b.low<y+h&&x>b.left-r&&x<b.right+r&&z>b.back-r&&z<b.front+r
export function stand(s,x,y,z,r=.33,h=1.77,pass=null){
 if(s.schwer142?.fuss)return s.schwer142.fuss.stand(x,y,z,r,h)
 const {grid}=geometry(s),f=floorAt(x,z,y,s)
 if(s.platten55)for(const b of s.platten55)if(!s.damage[b.damageId]?.level&&overlaps(b,x,y,z,r,h))return false
 if(s.schwer142)for(const b of s.schwer142.boxen)if(overlaps(b,x,y,z,r,h))return false
 if(s.stege53?.length)for(const a of s.stege53)if(a.bis>s.t)for(const b of a.teile){
  if(b.high>y+.36&&overlaps(b,x,y,z,r,h))return false
 }
 if(s.schaum142)for(const b of s.schaum142)if(overlaps(b,x,y,z,r,h))return false
 const deckung=s.schild138
 if(deckung&&y<deckung.y+1.32&&y+h>deckung.y){
  const dx=x-deckung.x,dz=z-deckung.z,c=Math.cos(deckung.yaw),sn=Math.sin(deckung.yaw)
  if(Math.abs(dx*c+dz*sn)<(deckung.breit142?1.06:.58)+r&&Math.abs(dx*sn-dz*c)<.045+r)return false
 }
 if(f<(s.hof?werkhof.tunnelboden:0)||f>y+.39)return false
 for(const base of grid.get(Math.floor(x/4)+Math.floor(z/4)*1048576)||empty){
  const b=obstacle(s,base)
  // Die Unterkante einer Decke sperrt den Kopf. Ein Podest auf
  // Schritthöhe darf die letzte Stufe im Radius des Fusses berühren.
  if(!b||b.floor&&(!(s.sw||s.hof)||b.low<=y+.23)||b.nurStrahl||b.high<=y+.23||b.low>=y+h)continue
  if(b.kind==='planke142'&&b.innen&&!b.innen.some(k=>overlaps(k,x,y,z,r,h)))continue
  if(x>b.left-r&&x<b.right+r&&z>b.back-r&&z<b.front+r&&
    (!b.strahl||b.test(x,y,z,r,h))&&(b.kind!=='roll'||(x-b.x)**2+(z-b.z)**2<(b.w/2+r)**2)&&!pass?.(b))return false
 }
 if(s.sw&&(s.sw.n===1||s.sw.n===2||s.sw.n===8||s.sw.n===13))for(const b of bewegteBauten(s))if(overlaps(b,x,y,z,r,h)&&!pass?.(b))return false
 if(s.sw)for(const b of fuhrparkSperre(s,false)){
  if(overlaps(b,x,y,z,r,h)&&(!b.test||b.test(x,y,z,r,h))&&!pass?.(b))return false
 }
 if(s.command&&overlaps(tacticSolid(s),x,y,z,r,h))return false
 if(s.hof?.fremd86?.some(b=>overlaps(b,x,y,z,r,h)))return false
 if(s.hof?.mobil84?.some(b=>overlaps(b,x,y,z,r,h)))return false
 if(s.hof?.last83&&overlaps(s.hof.last83,x,y,z,r,h))return false
 if(s.hof)return !s.hof.wagen.some(v=>v.hp>0&&v.box&&overlaps(v.box,x,y,z,r,h))
 if(s.op||s.schwer142||trainingsplatz(s))return true
 if(z>18&&z<23||z>48&&z<52){
  const boxes=machineBoxes(s)
  if(overlaps(z<24?boxes.roll:boxes.conveyor,x,y,z,r,h))return false
 }
 if(z>41){const b=truckBox(s);if(y<3&&x>b.left-r&&x<b.right+r&&z>b.back-r&&z<b.front+r)return false}
 return true
}
export function sicherung(s,x,y,z,r=.32){
 if(!s.sw)return false
 const teile=geometry(s).grid.get(Math.floor(x/4)+Math.floor(z/4)*1048576)||empty
 for(const base of teile){
  if(!base.sicherung||base.nurStrahl)continue
  const b=obstacle(s,base)
  if(overlaps(b,x,y,z,r,1.76)&&(!b.test||b.test(x,y,z,r,1.76)))return true
 }
 return false
}
export function move(s,p,dx,dz,r=.33,canFall=false){
 if(s.schwer142?.fuss)return s.schwer142.fuss.move(p,dx,dz,r,canFall)
 if(s.hof){const tempo=bodenTempo88(s.hof,p);dx*=tempo;dz*=tempo}
 const h=p.crouch?1.1:1.76
 // Auch ein langer Frame darf weder einen Holm noch die nächste Stufe
 // überspringen. Der normale Spieltakt benötigt nur einen Durchgang.
 const n=s.sw||s.hof?Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))/.16)):1
 dx/=n;dz/=n
 for(let j=0;j<n;j++)
 for(const a of ['x','z']){
  const x=a==='x'?p.x+dx:p.x,z=a==='z'?p.z+dz:p.z,y=floorAt(x,z,p.y,s)
  // Ein freier Sprung hat keine eigene Standfläche auf Möbeln oder Holmen.
  // In der Kampagne je Achse bis zum Landeboden prüfen. Auch beim
  // Absteigen von einer Ablage muss der ganze Körper am Ziel Platz haben.
  const fuss=canFall&&p===s.p&&s.sw?Math.min(y,p.y):p.y
  if(s.hof&&p===s.p){
   if(ausserhalbHof(x,z))continue
   // Wenn unter dem Spieler gebaut wird, muss er hinauslaufen können.
   if(s.hof.deckung83?.some(b=>overlaps(b,x,fuss,z,r,h)&&!overlaps(b,p.x,p.y,p.z,r,h)))continue
  }
  if(!stand(s,x,fuss,z,r,h+(p.y-fuss))||!canFall&&y<p.y-.59)continue
  if(p!==s.p&&s.sw?.seat==='tank'&&eigeneWanne(s,p,x,z,r))continue
  p.x=x;p.z=z
  if(!canFall||p.ground&&Math.abs(y-p.y)<.39)p.y=y
 }
}
// Intervall des Blickstrahls im Quader, auch für negative und achsenparallele Richtungen.
function slab(p,q,b,max){
 const a=(b.left-p.x)*q.x,c=(b.right-p.x)*q.x,d=(b.low-p.y)*q.y,e=(b.high-p.y)*q.y,f=(b.back-p.z)*q.z,g=(b.front-p.z)*q.z
 const lo=Math.max(0,Math.min(a,c),Math.min(d,e),Math.min(f,g))
 const hi=Math.min(Math.max(a,c),Math.max(d,e),Math.max(f,g))
 if(lo>=max||lo>hi)return max
 if(b.kind!=='roll')return lo
 // Nur der Zylinder hält einen Schuss auf. Seine Ecken bleiben frei.
 const dx=1/q.x,dz=1/q.z,x=p.x-b.x,z=p.z-b.z
 const A=dx*dx+dz*dz,B=x*dx+z*dz,C=x*x+z*z-b.w*b.w*.25
 if(A<1e-16)return C<=0?lo:max
 const disc=B*B-A*C
 if(disc<0)return max
 const h=Math.sqrt(disc),near=Math.max(lo,(-B-h)/A)
 return near<max&&near<=Math.min(hi,(-B+h)/A)+1e-8?near:max
}
const lamp={x:32.03,y:7.41,z:40}
export function yardLight(s){
 let x=19+Math.sin(.63*s.t)*4,z=51+Math.cos(.63*s.t)*9
 if(s.armory===5&&!s.legacyVan&&s.flags.call&&!s.practice){
  // Der Wachposten schwenkt zum rückwärts fahrenden Lieferwagen. Für das
  // Bild und die Wachen bleibt die echte Schnittprobe am Wagendach massgeblich.
  const t=s.t-s.vanAt,k=clamp((t-1.45)/1.2)*clamp((8.7-t)/1.1),u=k*k*(3-2*k)
  if(u){const car=truck(s);x+=(lamp.x+(car.x-lamp.x)*1.43-x)*u;z+=(lamp.z+(car.z-lamp.z)*1.43-z)*u}
 }
 const ray={x:1/(x-lamp.x),y:-1/lamp.y,z:1/(z-lamp.z)}
 return {x,z,blocked:s.crew?.blindUntil>s.t||slab(lamp,ray,truckBox(s),1)<1}
}
// Nur die beweglichen Hüllen müssen zu Beginn eines Geschossschritts
// zwischengespeichert werden. Raumgitter und feste Bauteile bleiben geteilt.
export function flightObstacles(s,state){
 const before=state.boxes??=new Map()
 before.clear()
 for(const b of geometry(s).movingParts){
  const q=obstacle(s,b)
  if(q)before.set(b,q)
 }
 if(!s.hof&&!s.schwer142&&!s.op&&!trainingsplatz(s)){state.truck=truckBox(s);state.machine=machineBoxes(s)}
 state.panel=s.command?tacticSolid(s):null
}
// Die beiden Flächen jeder Achse können sich unterschiedlich schnell
// bewegen, etwa bei einem einfahrenden Tor oder einer schwenkenden Last.
function movingSlab(p,v,old,b,span,max){
 let lo=0,hi=max
 for(const [axis,min,end] of planes){
  const a=v[axis]-(b[min]-old[min])/span,z=v[axis]-(b[end]-old[end])/span
  const from=old[min]-p[axis],to=old[end]-p[axis]
  if(a>0)lo=Math.max(lo,from/a)
  else if(a<0)hi=Math.min(hi,from/a)
  else if(from>0)return max
  if(z>0)hi=Math.min(hi,to/z)
  else if(z<0)lo=Math.max(lo,to/z)
  else if(to<0)return max
  if(lo>hi)return max
 }
 return lo
}
const planes=[['x','left','right'],['y','low','high'],['z','back','front']]
export function wall(s,p,v,range=80,previous,durchGlas=false,skipId=null,skipSupport=null,skipVehicle=null){
 // Bei einem offenen Kartennetz liefert die Welt dieselbe Entfernung für
 // Feuer, Körperkontakt und Deckung. Keine statischen Werkhofwände darüberlegen.
 if(s.huttwilTrace){
  const d=Math.min(range,s.huttwilTrace(p,v,range)),at=add(p,v,d)
  return {d,at,body:d<range?{mat:'stone',x:at.x,y:at.y,z:at.z,w:0,h:0,d:0}:null}
 }
 const {all,groups,shortRays,auswahl}=geometry(s)
 let limit=range,body=null
 const q={x:1/(v.x||1e-10),y:1/(v.y||1e-10),z:1/(v.z||1e-10)}
 function check(b,old){
  const d=old&&old!==b&&range>0?movingSlab(p,v,old,b,range,limit):slab(p,q,b,limit)
  if(d>=limit)return
  if(b.strahl){const t=b.strahl(p,v,limit);if(t<limit){body=b;limit=t}return}
  if(!b.innen){body=b;limit=d;return}
  for(const teil of b.innen){
   const t=slab(p,q,teil,limit)
   if(t<limit){body=teil;limit=t}
  }
 }
 if(s.platten55)for(const b of s.platten55)if(!s.damage[b.damageId]?.level&&!(durchGlas&&b.mat==='glass'))check(b)
 if(s.schwer142)for(const b of s.schwer142.boxen)if(!skipVehicle||skipVehicle!==b.fahrzeug)check(b)
 if(s.hof?.mobil84)for(const b of s.hof.mobil84)check(b)
 if(s.hof?.fremd86)for(const b of s.hof.fremd86)check(b)
 if(s.hof?.last83)check(s.hof.last83)
 if(s.hof?.blech83)for(const b of s.hof.blech83)check(b)
 if(s.hof?.deckung83)for(const b of s.hof.deckung83)check(b)
 if(s.schaum142)for(const b of s.schaum142)check(b)
 if(s.stege53?.length)for(const a of s.stege53)if(a.bis>s.t)for(const b of a.teile)check(b)
 // Derselbe gedrehte Schild blockiert Geschosse, Sicht und Laufwege.
 const deckung=s.schild138
 if(deckung){
  const dx=p.x-deckung.x,dz=p.z-deckung.z,c=Math.cos(deckung.yaw),sn=Math.sin(deckung.yaw)
  const a={x:dx*c+dz*sn,y:p.y-deckung.y,z:dx*sn-dz*c}
  const r={x:1/(v.x*c+v.z*sn||1e-10),y:q.y,z:1/(v.x*sn-v.z*c||1e-10)}
  const breite=deckung.breit142?1.06:.58
  const t=slab(a,r,{left:-breite,right:breite,low:0,high:1.32,back:-.045,front:.045},limit)
  const offen=deckung.glas142>=3&&Math.abs(a.x+t/r.x)<.395&&Math.abs(a.y+t/r.y-1.07)<.092
  if(t<limit&&!offen){
   limit=t
   body={...deckung,kind:'deckschirm',mat:'metal',dynamic:true,w:1.16,h:1.32,d:.09}
  }
 }
 const parts=range<=1.5?shortRays.get(Math.floor(p.x/4)+1048576*Math.floor(p.z/4))||empty:auswahl?auswahl(p,q,range):all
 for(const base of parts){
  if(base.nurKoerper||base.fenster||base.bauteile||durchGlas&&base.kind==='sglass'||skipId&&base.damageId===skipId||skipSupport&&base.damageId===skipSupport)continue
  const b=obstacle(s,base);if(b)check(b,previous?.boxes.get(base))
 }
 if(s.sw)for(const w of karte(s.op).wegdecken){
  // Schnitt mit der geneigten Bodenebene, anschliessend auf die tatsächliche
  // Breite und Länge der Fahrbahn bzw. Treppe begrenzen.
  const {a,dx,dz,sx,sz,dd}=w,x=p.x-a.x,z=p.z-a.z
  const dv=v.y-v.x*sx-v.z*sz
  if(Math.abs(dv)<1e-8)continue
  const t=(a.y-p.y+sx*x+sz*z)/dv
  if(t<.0001||t>=limit)continue
  const X=x+t*v.x,Z=z+t*v.z,u=X*dx+Z*dz
  if(u<0||u>dd||(X*dz-Z*dx)**2>dd*w.w*w.w/4)continue
  limit=t;body=w.belag
 }
 if(!s.hof&&!s.schwer142&&!s.op&&!trainingsplatz(s)){
  const boxes=machineBoxes(s),old=previous?.machine
  check(boxes.roll,old?.roll);check(boxes.conveyor,old?.conveyor);if(boxes.bundle)check(boxes.bundle,old?.bundle)
  if(skipVehicle!=='lieferwagen55')check(truckBox(s),previous?.truck)
 }
 if(s.sw&&(s.sw.n===1||s.sw.n===2||s.sw.n===8||s.sw.n===13))for(const b of bewegteBauten(s))check(b)
 if(s.sw)for(const b of fuhrparkSperre(s,false)){
  if(skipVehicle&&b.fahrzeug===skipVehicle)continue
  if(!b.strahl)check(b)
  else if(slab(p,q,b,limit)<limit){const d=b.strahl(p,v,limit);if(d>=0&&d<limit){body=b;limit=d}}
 }
 if(s.hof)for(const w of s.hof.wagen)if(w.hp>0&&w.box&&w.id!==skipVehicle&&slab(p,q,w.box,limit)<limit){
  const d=aufFahrzeug(w,p,v,limit)
  if(d>=0&&d<limit){body=w.box;limit=d}
 }
 if(s.command){const panel=tacticSolid(s);if(panel)check(panel,previous?.panel)}
 for(const group of groups){
  if(slab(p,q,group.bounds,limit)>=limit)continue
  for(const part of group.parts)check(part)
  if(!group.hand)continue
  // Den Strahl um die Treppenneigung scheren. So bleibt der schräge Handlauf dünn.
  const {axis,slope,intercept,bars}=group.hand
  const a={...p,y:p.y-slope*p[axis]-intercept},v2={...q,y:1/((v.y-slope*v[axis])||1e-10)}
  for(const bar of bars){
   const d=slab(a,v2,bar,limit)
   if(d<limit){limit=d;body={...bar,high:p.y+d*v.y+.04}}
  }
 }
 // Die Werkhof-Unterführung hat eigene Stufen, Boden und Decke.
 // In Huttwil prüft der Geländeadapter auch das Tal unter der Nullhöhe.
 if(!s.schwer142?.eigenerBoden&&v.y<0&&-p.y/v.y<limit&&!(s.hof&&(p.y<0||schachtOffen(p.x-p.y*v.x/v.y,p.z-p.y*v.z/v.y)))){
  limit=-p.y/v.y
  const material=s.op||s.hof?ground({x:p.x+v.x*limit,y:0,z:p.z+v.z*limit},s):p.z+v.z*limit>66?'wet':'concrete'
  // Die weiche Trefferfläche nutzt dieselbe Faserdekale wie die Papierrollen.
  body={mat:material==='filz'?'paper':material,floor:true}
 }
 if(body?.id==='Stegplatte')body={...body,floor:true}
 return {d:limit,body,at:add(p,v,limit)}
}
export function clear(s,a,b,tol=.03,durchGlas=false,skipVehicle=null){
 const d=len(a,b)
 if(d<tol||d<1e-9)return true
 if(s.huttwilSicht)return s.huttwilSicht(a,b,tol)
 const v={x:(b.x-a.x)/d,y:(b.y-a.y)/d,z:(b.z-a.z)/d}
 return !wall(s,a,v,d-tol,undefined,durchGlas,null,null,skipVehicle).body
}
export function smokeFree(s,a,b){
 // Dünner Stoff zählt nur für die Sichtprobe, nie für Schüsse oder Bewegung.
 const map=s.op&&(s.sw?karte(s.op):editions[s.op])
 const stoff=map?.sichtstoffBei?.(s)??map?.sichtstoff
 if(stoff?.length){
  const v={x:1/(b.x-a.x||1e-10),y:1/(b.y-a.y||1e-10),z:1/(b.z-a.z||1e-10)}
  for(const q of stoff)if(slab(a,v,box(q.x,q.y,q.z,q.w,q.h,q.d),1)<1)return false
 }
 for(const q of s.clouds){
  if(q.until<=s.t)continue
  if(q.rauch){
   // Bei einer Spielrauchladung zählt der Durchtritt durch die Wolke,
   // auch beim Schuss von einem höher gelegenen Laufsteg.
   const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z
   const m={x:q.x,y:q.y+.61,z:q.z}
   const u=clamp(((m.x-a.x)*dx+(m.y-a.y)*dy+(m.z-a.z)*dz)/(dx*dx+dy*dy+dz*dz||1))
   const punkt={x:a.x+u*dx,y:a.y+u*dy,z:a.z+u*dz}
   if(len(m,punkt)<2.8&&clear(s,q,punkt,.01))return false
   continue
  }
  const dx=b.x-a.x,dz=b.z-a.z,r=clamp(((q.x-a.x)*dx+(q.z-a.z)*dz)/(dx*dx+dz*dz||1))
  if(Math.hypot(a.x+r*dx-q.x,a.z+r*dz-q.z)<2.8&&Math.abs(q.y-a.y)<3)return false
 }
 return true
}
// Begrenzte A*-Suche. Die Höhe im Schlüssel trennt Werkboden und Laufstege.
export function path(s,from,to,budget=450,r=.32){
 // Die Nachbarn teilen sich viele Stand- und Zwischenpunkte. Nur innerhalb
 // dieser einen Suche bleiben Türen, Wagen und Lasten unverändert. Das
 // Halbmeter-Raster gilt für X/Z. Rampenhöhen werden nie gerundet.
 const boden=new Map(),gitter=new Map()
 function hoehe(x,z,y){
  if(!Number.isInteger(y))return floorAt(x,z,y,s)
  const k=s.sw||s.hof?2*x+z*65536+y*1073741824:2*x+z*1024+y*524288
  let h=boden.get(k)
  if(h===undefined){h=floorAt(x,z,y,s);boden.set(k,h)}
  return h
 }
 function frei(x,y,z){
  if(!Number.isInteger(y))return stand(s,x,y,z,r)
  const k=s.sw||s.hof?2*x+z*65536+y*1073741824:2*x+z*1024+y*524288
  let ja=gitter.get(k)
  if(ja===undefined){ja=stand(s,x,y,z,r);gitter.set(k,ja)}
  return ja
 }
 const start={x:Math.round(from.x),z:Math.round(from.z),y:from.y,g:0,cost:0},open=[start],seen=new Map()
 let best=start,bd=Infinity
 while(open.length&&budget-->0){
  let j=0
  for(let i=1;i<open.length;i++)if(open[i].cost<open[j].cost)j=i
  const p=open.splice(j,1)[0],d=dist(p,to)+Math.abs(p.y-to.y)*1.6
  if(d<bd){best=p;bd=d}
  if(d<.76)break
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
   const x=p.x+dx,z=p.z+dz,mx=p.x+dx*.5,mz=p.z+dz*.5,my=hoehe(mx,mz,s.sw?hoehe(p.x+.25*dx,p.z+.25*dz,p.y):p.y)
   const y=hoehe(x,z,s.sw?hoehe(p.x+.75*dx,p.z+.75*dz,my):my)
   const key=s.sw||s.hof?x+z*16384+Math.round(y)*268435456:x+z*128+Math.round(y)*32768,g=p.g+(dx*dz?1.415:1)
   if((seen.get(key)??Infinity)<=g||Math.abs(y-p.y)>.63||!frei(x,s.sw?y:my,z)||!frei(mx,s.sw?my:p.y,mz))continue
   if(dx*dz&&(!frei(x,p.y,p.z)||!frei(p.x,p.y,z)))continue
   seen.set(key,g)
   open.push({x,y,z,g,cost:g+1.1*(Math.hypot(x-to.x,z-to.z)+Math.abs(y-to.y)),prev:p})
  }
 }
 const route=[]
 while(best.prev){route.push({x:best.x,y:best.y,z:best.z});best=best.prev}
 return route.reverse()
}

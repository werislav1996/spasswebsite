// node tests/streuung.mjs [--tabelle]
// Bei jeder Ziehung bleiben Waffe, Abzug, Körper und Uhr identisch.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {GUNS,createWeapons,makeGun,weaponSpec,current,updateWeapons,ladezeit} from '../weapons.js'
import {schussbild,richtungen,naechste} from '../streuung.js'
import {schirmkreis,ebene,blattwechsel} from '../zielbild.js'
import {blickfeld} from '../blick.js'
import {vec} from '../space.js'

const ids=Object.keys(GUNS).filter(id=>!['dual','bar','flamer'].includes(id))
const tabelle=process.argv.includes('--tabelle')
function start(id){
 const w=createWeapons(),p={x:0,y:0,z:0,yaw:.71,pitch:.17,ground:true,speed:0}
 w.slots[0]=makeGun(id)
 return {t:3,p,w}
}
const n=12000,near=(a,b)=>assert(Math.abs(a-b)<1e-8,[a,b].join(' ≠ '))
const kamera=[[1920,1080,67,1],[390,844,88,3],[844,390,54,2]]
const ruhe=(s,h='R')=>schussbild(s,current(s.w),weaponSpec(s.w),h)
const cm=a=>Math.tan(a.kreis.radius)*1200
function serie(s,count,wait=0,hand='R'){
 const {w,t}=s
 w.pulses=Array.from({length:count},(_,i)=>({time:t-wait-(count-i-1)*weaponSpec(w).rate,hand}))
 w.last=w.pulses.at(-1)?.time??-5
}
let min=1,max=0,cases=0
function sample(id,setup=()=>{}){
 const s=start(id),g=current(s.w)
 setup(s,g)
 const snap=structuredClone(s),a=ruhe(s),d=vec(a.yaw,a.pitch)
 const spec=weaponSpec(s.w),pellets=spec.pellets
 const views=kamera.map(([w,h,b,dpr])=>{
  const fov=blickfeld(s.w,w/h,b),yaw=s.p.yaw-.095,pitch=s.p.pitch+.13
  const ell=schirmkreis(a,yaw,pitch,fov,h),phys=schirmkreis(a,yaw,pitch,fov,h*dpr)
  for(const k of ['x','y','A','B'])near(ell[k]*dpr,phys[k])
  const {x,y,A,B,winkel}=ell,c=Math.cos(winkel),r=Math.sin(winkel)
  const proj=ebene(yaw,pitch,h*.5/Math.tan(fov*Math.PI/360))
  return v=>{
   const p=proj(v),u=p.x-x,l=p.y-y
   return ((u*c+l*r)/A)**2+((l*c-u*r)/B)**2<=1
  }
 })
 let hits=0
 const dist=[]
 for(let seed=1;seed<=n;seed++){
  const v=richtungen({...a,seed,pellets})[seed%pellets]
  const cos=v.x*d.x+v.y*d.y+v.z*d.z
  const ok=cos>=Math.cos(a.kreis.radius)
  if(ok)hits++
  near(Math.hypot(v.x,v.y,v.z),1)
  for(const inEllipse of views)assert.equal(inEllipse(v),ok)
  dist.push(Math.sqrt(Math.max(0,1/(cos*cos)-1))*1200)
 }
 assert.deepEqual(s,snap)
 assert(hits/n>=.87&&hits/n<=.93,id+' '+hits/n)
 min=Math.min(min,hits/n);max=Math.max(max,hits/n);cases++
 return [cm(a),dist.sort((x,y)=>x-y)[n*.9],hits*100/n]
}
if(tabelle)console.log('| Modell | Alt R90 cm | Neu R90 cm | Gemessen cm | Innen % | Nach Folge cm | Ruhe ms | Anlegen ms | Laden taktisch / leer ms | Hub |\n|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|')
for(const id of ids){
 const [r,m,h]=sample(id),s=start(id),a=weaponSpec(s.w)
 // Referenz würfelte pro Achse (2*random-1)*spread. Referenz wie
 // neuer Stand aus der Hüfte auf waagrechter Blickachse bei 12 m.
 const alt=[]
 for(let seed=1;seed<=n;seed++){
  const d=richtungen({seed:Math.imul(seed,1664525)+1013904223,pellets:1,yaw:0,pitch:0,spread:a.spread})[0]
  alt.push(Math.hypot(d.x,d.y)*1200/-d.z)
 }
 alt.sort((x,y)=>x-y)
 serie(s,Math.min(5,a.cap))
 const nach=cm(ruhe(s))
 function laden(mag){
  const g={...current(s.w),mag,reserve:a.cap}
  if(g.id==='sechser')g.chambers=Array.from({length:6},(_,j)=>j<mag?'live':'spent')
  return Math.round(ladezeit(s.w,g)*1000)||'–'
 }
 let k=0
 while(!ruhe(s).ruhig&&k<600){k++;s.t=3+k/120}
 assert(k<600);near(cm(ruhe(s)),r)
 if(tabelle)console.log('| '+[a.name,['eagle','sechser','rotation','fern'].includes(id)?'–':alt[n*.9].toFixed(1),r.toFixed(1),m.toFixed(1),h.toFixed(2),nach.toFixed(1),Math.round(k*1000/120),Math.round(a.ads*1000),(a.cap===1?'–':laden(a.cap-1))+' / '+laden(0),a.kick].join(' | ')+' |')
}
for(const id of ['fern','mp5','mp','uzi','akm','sg550','eagle','m82','pump','double','rotation','rifle','lmg']){
 for(const config of [
  s=>s.p.speed=3.45,s=>s.p.crouch=true,s=>serie(s,1,.04),
  s=>serie(s,Math.min(8,current(s.w).mag)),s=>serie(s,1,4),
  s=>s.w.aim=1,s=>{s.w.brace=.99;s.w.aim=1}
 ])sample(id,config)
}
for(const [id,faktor] of Object.entries({pistol:1.5,mp5:1.65,uzi:1.8,eagle:1.9})){
 const s=start(id),g=current(s.w),a=cm(ruhe(s))
 const paar=(_,q)=>Object.assign(q,{akimbo:true,left:q.mag,leftLoaded:true})
 sample(id,paar);sample(id,(_,g)=>g.laser='on')
 paar(s,g);near(cm(ruhe(s)),a*faktor)
 serie(s,1,0,'L');assert(cm(ruhe(s,'L'))>cm(ruhe(s)))
 g.turn='L';g.leftFireAt=s.t+.12;assert.equal(naechste(s)[0].hand,'R')
 g.left=0;assert.deepEqual(naechste(s).map(q=>q.hand),['R'])
 g.support='vertical';near(cm(ruhe(s)),a*faktor)
}
{
 const s=start('mp5'),g=current(s.w)
 const regulär=cm(ruhe(s))
 g.magazine='long';near(cm(ruhe(s)),regulär)
 serie(s,7);const ohne=cm(ruhe(s))
 g.support='vertical';assert(cm(ruhe(s))<ohne)
 g.fireMode='burst';s.w.burst=2;g.fireAt=s.t+.056
 const a=naechste(s)[0]
 near(a.kreis.radius,schussbild(s,g,weaponSpec(s.w),'R',g.fireAt).kreis.radius)
 s.t=g.fireAt+.001
 let event
 updateWeapons(s,{},1/120,e=>{if(e.type==='shot')event=e})
 assert(event);near(a.kreis.radius,event.kreis.radius)
}
{
 const s=start('revolver');current(s.w).alt=true
 assert.equal(ruhe(s).kreis.radius,0)
 const a=start('m82');a.w.brace=1
 const g=current(a.w),vor=cm(ruhe(a));g.support='bipod'
 assert(cm(ruhe(a))<vor)
 a.p.motion={kind:'slide'};const weg=cm(ruhe(a));g.support='none';near(weg,cm(ruhe(a)))
}
{
 const s=newGame()
 Object.assign(s.p,{x:8.14,y:0,z:60,yaw:0,pitch:0,eye:1.65})
 Object.assign(current(s.w),{akimbo:true,turn:'L',left:12,leftLoaded:true})
 assert.deepEqual(naechste(s).map(a=>a.hand),['R'])
}
{
 const s=newGame(true),tick=i=>step(s,i,1/120)
 tick({guide:true});tick({pressed:true});assert.equal(s.papier.serie.length,1)
 tick({guide:true});assert.equal(s.papier.vorher.serie.length,1)
 const before=structuredClone(s.papier.vorher)
 for(let k=0;k<38;k++)tick({})
 tick({pressed:true});assert.deepEqual(s.papier.vorher,before)
 tick({guide:true});assert(!s.papier)
 const real=newGame(false,'tower');blattwechsel(real);assert(!real.papier)
}
if(!tabelle)console.log(cases+' Zustände × '+n+' Ziehungen · '+(min*100).toFixed(2)+' bis '+(max*100).toFixed(2)+' % · 3 Projektionen je Richtung')

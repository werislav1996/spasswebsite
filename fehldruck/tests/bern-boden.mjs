// Geometrie-, Bewegungs- und Leseproben mit gesetzten Startpunkten.
// Die Eingabestrecken vom Aareufer bis zum Bericht stehen in bern-runden.
import assert from 'node:assert/strict'
import {readdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {newGame,step} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {gang,weg} from '../swiss-wege.js'
import {stand,eyes,clear,dist,wall,vec} from '../space.js'
import {lesen} from '../swiss-lauf.js'
import {fahrtZiel} from '../swiss-fahrt.js'
import {schachtOffen} from '../swiss-fuhrpark.js'
const m=karte('swiss12'),N=m.nodes
const start=()=>{
 const s=newGame(false,m.id)
 s.difficulty='normal'
 for(const e of s.enemies)e.stun=100
 return s
}
const s=start(),da=(p,h)=>({...p,y:p.y+h})
assert.equal(m.name,'Eidgenosse')
assert.deepEqual(m.routes.lift.map(p=>[p.x,p.z,p.y]),[[-222,142,0],[-222,142,12]])
assert.deepEqual([N.Glasbrücke,N.Rang,N.Seitentreppe,N.Bühne,N.Bildtechnik].map(o=>o.y),[15,15,15,12,12])
assert.equal(m.guides[1].includes(N.Marktgasse),false)
assert.equal(m.decks.filter(([l,r,a,b,y])=>y===12&&l< -222&&r> -222&&a<142&&b>142).length,0)
for(const y of [0,12])for(const x of [-225,-219]){
 assert.equal(untergrund(m,x,142,y),y)
 assert.equal(untergrund(m,x,142,y+1.1),y)
 assert(stand(s,x,y,142,.33,2.12))
}
const tick=(s,i={})=>step(s,i,1/120)
function fahrt(){
 let q=start()
 Object.assign(q.p,{x:-224.52,y:0,z:142})
 for(const ziel of [12,0]){
  assert.equal(fahrtZiel(q,m)?.aktion,'ein')
  tick(q,{use:true})
  let quer=false,geladen=false
  for(let j=0;j<1300&&fahrtZiel(q,m)?.aktion!=='aus';j++){
   tick(q,{x:j<330?.7:-.7,z:.13})
   const v=q.sw.ride.flotte[0]
   if(Math.abs(v.innenX)>.28)quer=true
   if(!geladen&&v.y>4&&v.y<8){
    q=lesen(JSON.stringify(q));assert(q&&q.sw.seat==='lift')
    geladen=true
   }
  }
  assert(quer&&geladen)
  assert.equal(fahrtZiel(q,m).aktion,'aus')
  assert.equal(schachtOffen(q.sw.ride.flotte[0],12-ziel),0)
  tick(q,{use:true})
  for(let j=0;j<200&&q.sw.seat;j++)tick(q)
  assert(!q.sw.seat&&q.p.y===ziel&&stand(q,q.p.x,q.p.y,q.p.z))
 }
 Object.assign(q.p,{x:-219.4,y:12,z:142})
 const before=[q.p.x,q.p.y,q.p.z,q.sw.phase]
 assert.equal(fahrtZiel(q,m)?.aktion,'ruf')
 tick(q,{use:true})
 for(let j=0;j<990;j++)tick(q)
 assert.deepEqual([q.p.x,q.p.y,q.p.z,q.sw.phase],before)
 assert.equal(fahrtZiel(q,m)?.aktion,'ein')
}
fahrt()
for(const {name,e:{a,b}} of m.bernWege){
 for(const [von,bis] of [[a,b],[b,a]]){
  assert(gang(s,von,bis),name+' '+[von.x,von.z]+' → '+[bis.x,bis.z])
  for(let i=0;i<=30;i++){
   const u=i/30,y=von.y+(bis.y-von.y)*u
   const x=von.x+(bis.x-von.x)*u,z=von.z+(bis.z-von.z)*u
   assert(Math.abs(untergrund(m,x,z,y)-y)<.03,name+' Höhe '+[x,z,y])
   assert(stand(s,x,y,z,.33,2.12),name+' Kopffreiheit '+[x,z,y])
  }
 }
}
for(const [von,bis] of [['Ufertreppe','Hofeingang'],['Dachatelier','Bühne'],['Seitenausgang','Bildtechnik'],['Dachterrasse','Publikumsfoyer']])
 assert(weg(s,N[von],N[bis],true).length,von+' → '+bis)
const blick=s.enemies[13]
assert.equal(blick.sw.herkunft,'Dachatelier')
for(const h of [1.1,1.6])assert(clear(s,da(blick,h),da(N.Innenhof,1.6),.03,true),'Hofblick '+h)
assert(!clear(s,da(N.Rang,1.5),da(N.Rang,-1.5),.03,true))
for(const p of [N.Glasbrücke,N.Innenhof,N.Dachatelier])
 for(const q of [N.Glasbrücke,N.Innenhof,N.Dachatelier])if(p!==q){
  const sicht=clear(s,da(p,1.5),da(q,1.5),.01,true)
  assert.equal(sicht,clear(s,da(q,1.5),da(p,1.5),.01,true))
  console.log(p.name,q.name,sicht?'frei':'verdeckt')
 }
for(const x of [178,180.6]){
 const p={x,y:24,z:16}
 assert(dist(p,m.exit)>3.25&&stand(s,x,24,16))
 assert(clear(s,eyes(p),{x:199.25,y:24.52,z:29},.01,true))
}
for(let z=.6;z<27.8;z+=.2)assert(!stand(s,186.25,24,z,.32),'Dachkante '+z)
let raster=0,frei=0
for(const name of ['Aareufer','Lauben','Marktgasse','Innenhof','Bühne','Dachterrasse']){
 const {x,y,z,w,d}=N[name]
 for(let i=-w/2+.51;i<w/2;i++)for(let j=-d/2+.51;j<d/2;j++){
  raster++
  if(stand(s,x+i,y,z+j)){
   frei++
   assert.equal(untergrund(m,x+i,z+j,y),y)
  }
 }
}
console.log('Standraster',frei,'/',raster)
let landungen=0
// Anlauf diagonal, beim Aufsetzen längs der Kante, dann rückwärts.
// Für beide Blickrichtungen auch die dem Anstieg abgewandte Seite testen.
for(const [x,z,y,dx,dz] of [[-251,110,5.526,0,-1],[-90,-30.4,17.4,0,-1],[-31,-51,21,0,1],
 [35.875,11.375,13.5,0,1],[135.8,14,17.333,1,0],[167,59,16.8,0,-1]])
 for(const hz of [30,60,120])for(const dir of [-1,1])for(const side of [-1,1]){
  const q=start(),p=q.p,richtung=Math.atan2(dx*dir,-dz*dir)
  Object.assign(p,{x:x+dz*side*.8,z:z-dx*side*.8,y:untergrund(m,x,z,y),yaw:richtung})
  assert(stand(q,p.x,p.y,p.z,.32,2.12))
  for(let j=0;j<hz*2;j++){
   step(q,{jump:!j,x:side*.68,z:1},1/hz)
   if(!j)assert(!p.ground)
   if(j&&p.ground)break
  }
  assert(p.ground)
  for(const richtung of [1,-1]){
   const a={...p}
   for(let i=0;i<Math.ceil(hz*.18);i++)step(q,{z:richtung},1/hz)
   assert(dist(a,p)>.12,JSON.stringify({hz,dir,side,x,z,richtung,ort:[p.x,p.y,p.z],
    boden:untergrund(m,p.x,p.z,p.y),kontakt:wall(q,eyes(p),vec(p.yaw),1).body?.kind}))
  }
  landungen++
 }
console.log('Sprünge',landungen)
const referenz=process.argv.slice(2).find(a=>!a.startsWith('--'))
if(referenz)for(const file of readdirSync(referenz).filter(f=>f.endsWith('.json'))){
 const q=lesen(readFileSync(join(referenz,file),'utf8'))
 assert.equal(q?.op,m.id,file)
 assert(q.sw.seat||stand(q,q.p.x,q.p.y,q.p.z),file)
}
if(process.argv.includes('--schnitt')){
 const namen=['Matte','Hof','Laube','Drucksaal','Brücke','Foyer','Technik']
 const svg=['<svg xmlns="http://www.w3.org/2000/svg" width="1040" height="810" viewBox="0 0 1040 810">',
 '<rect width="1040" height="810" fill="#fcf8ee"/><g font-family="system-ui" fill="#183935"><text x="29" y="38" font-size="22" font-weight="700">Bern · Höhenschnitt der Laufwege</text>',
 '<text x="29" y="63" font-size="14">Entfernung ab dem jeweiligen Antritt in Metern · Höhe über der Aare · Lift 0–12 m senkrecht · Rang 15 m</text>']
 for(const [j,name] of namen.entries()){
  const gruppe=m.bernWege.filter(o=>o.name===name),y=145+j*101,basis=gruppe[0].e.a.y
  let u=0
  svg.push('<text x="29" y="'+(y-21)+'" font-size="16" font-weight="600">'+name+'</text>')
  for(const {e:{a,b},L} of gruppe){
   const X=169+u*10.65,Y=y-(a.y-basis)*4.8
   svg.push('<path d="M'+X+' '+Y+' l'+L*10.65+' '+(a.y-b.y)*4.8+'" stroke="'+(a.y===b.y?'#976039':'#226b64')+'" stroke-width="4"/>')
   if(b.y!==a.y||!u)svg.push('<text x="'+X+'" y="'+(Y-7)+'" font-size="12">'+a.y+'</text>')
   u+=L
  }
  const ende=gruppe.at(-1).e.b.y,X=169+10.65*u
  svg.push('<text x="'+(X+6)+'" y="'+(y-(ende-basis)*4.8+3)+'" font-size="12">'+ende+' m</text><path d="M169 '+(y+10)+'H'+X+'" stroke="#a6aaa0"/>')
  for(let i=0;i<=u;i+=10)svg.push('<text x="'+(165+i*10.65)+'" y="'+(y+24)+'" font-size="11">'+i+'</text>')
 }
 writeFileSync(new URL('../previews/bern-13/hoehenschnitt.svg',import.meta.url),svg.join('\n')+'</g></svg>\n')
}

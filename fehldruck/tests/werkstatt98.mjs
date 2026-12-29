import './swiss-three.mjs'
import {ids100} from '../werkstatt-100.js'
import {ids101} from '../werkstatt-101.js'
import {modelle} from '../werkstatt-suche.js'
import {config,groups,validConfig,waehleTeil} from '../ausruestung.js'
import {schiessstand} from '../progress.js'
import {current,zielSchritt} from '../weapons.js'
import assert from 'node:assert/strict'
import {getrennt} from './werkstatt-kontakt.mjs'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const rig=createArms({vorladen:false}),ray=new THREE.Raycaster(),V=THREE.Vector3
const renderer={domElement:{width:854,height:480},compile(){},clearDepth(){},render(){}}
const frei=(id,c,k)=>groups({id,...c}).find(q=>q.key===k)?.options.filter(o=>!o.disabled).map(o=>o.value)??[]
function set(id,c,k,...prefs){
 const options=frei(id,c,k)
 for(const val of prefs){
  if(!options.includes(val))continue
  const b=waehleTeil({id,...c},k,val)
  if(b[k]===val&&validConfig({id},null,b))return b
 }
 return c
}
function combo(id,key,mode){
 let c=waehleTeil({id,...config({id})},'gehaeuse',key)
 const liste=mode===0?{schaft:['none','stumpf'],barrel:['compact61','short','sdShort'],magazine:['twin','drum','long','clear'],muzzle:['suppressor','brake'],optic:['dot','reflex','panorama','holo'],support:['bipod','automatik','werfer','grip'],laser:['combo','on','light']}:{schaft:['fold','draht','telescopic','gabel'],geklappt:[true],barrel:['long','sleeve','sdLong'],magazine:['curve','stick','clear','long','drum'],muzzle:['linear','brake','suppressor'],optic:['holo','panorama','reflex','dot'],support:['werfer','flamme','automatik','bipod'],laser:['combo','on','light']}
 for(const [k,values] of Object.entries(liste))c=set(id,c,k,...values)
 for(const k of ['grip','vorderschaft','slide','detail','beschlag','zubehoer','extra']){
  const opt=frei(id,c,k).filter(x=>x!==c[k])
  c=set(id,c,k,...(mode===0?opt.reverse():opt))
 }
 return c
}

// Die 309 Reproduktionen aus dem Vergleich mit 9.7. Mehrere Gehäuse
// teilen sich eine Kombination aus Lauf und Modul.
const faelle=[
 ['aa12','long','combo','kittaktik langrahmen none'],
 ['aa12','short','combo','kittaktik'],
 ['akm','long','combo','kitmodern kittaktik langrahmen'],
 ['alpenblick','long','combo','frei112 klassik112 modern112 none'],
 ['alpenblick','short','combo','frei112 klassik112 modern112 none'],
 ['an94','standard','combo','bullpup frei29b kitmodern kittaktik kurzrahmen langrahmen modern29b none schiene85'],
 ['b93','long','combo','langrahmen none'],
 ['b93','short','combo','none'],
 ['benelli','long','combo','frei29c kittaktik langbuegel langrahmen none'],
 ['benelli','short','combo','frei29c kittaktik langbuegel langrahmen none'],
 ['bizon','long','combo','kitmodern kittaktik'],
 ['bow','standard','light','kitmodern kittaktik'],
 ['bren','standard','combo','kitmodern kittaktik'],
 ['c96','long','combo','karabinerrahmen langrahmen schulterbogen'],
 ['c96','standard','combo','karabinerrahmen langrahmen schulterbogen'],
 ['carbine','long','combo','frei29b spant'],
 ['chauchat','standard','combo','kitmodern kittaktik'],
 ['dp27','standard','combo','kitmodern kittaktik'],
 ['fal','short','combo','bullpup frei29b kitmodern kittaktik'],
 ['fal','sleeve','combo','bullpup frei29b kitmodern kittaktik'],
 ['famas','long','combo','bogen90 kitmodern kittaktik modern29b none'],
 ['fern','long','combo','kitmodern kittaktik'],
 ['fern','standard','combo','kitmodern kittaktik'],
 ['flare','standard','light','kitmodern kittaktik'],
 ['fmg9','sdShort','combo','frei29 kitmodern modern29'],
 ['fmg9','standard','combo','frei29 kitmodern modern29'],
 ['g11','standard','combo','kitmodern kittaktik'],
 ['g18','long','combo','karabiner'],
 ['g28','sleeve','combo','frei29b langrahmen none'],
 ['g3','sleeve','combo','kitmodern kittaktik langrahmen'],
 ['g3','standard','combo','kitmodern kittaktik langrahmen'],
 ['g36c','long','combo','kittaktik spant'],
 ['garand','long','combo','kitmodern kittaktik skelettbau'],
 ['garand','standard','combo','kitmodern kittaktik skelettbau'],
 ['gl','standard','combo','kitmodern kittaktik'],
 ['hs10','long','combo','kurzheck'],
 ['hs10','sdShort','combo','kurzheck'],
 ['intervention','long','combo','frei112 kitmodern kittaktik klassik112 leiter46 modern112 none'],
 ['intervention','short','combo','frei112 kitmodern kittaktik klassik112 leiter46 modern112 none'],
 ['javelin','standard','combo','fachwerk96 frei112 klassik112 modern112 none'],
 ['lever','long','combo','frei29b kitmodern kittaktik langrahmen sattelrahmen'],
 ['lewis','standard','combo','kitmodern kittaktik'],
 ['lmg','sleeve','combo','kittaktik laufbruecke'],
 ['luchs','short','combo','frei112 klassik112 modern112 none'],
 ['luchs','standard','combo','frei112 kitmodern kittaktik klassik112 modern112 none'],
 ['m14ebr','long','combo','frei29b kitmodern kittaktik langrahmen mulde none'],
 ['m1918','standard','combo','kitmodern kittaktik'],
 ['m1919','standard','combo','kittaktik'],
 ['m2','long','combo','frei112 klassik112 leicht96 modern112 none'],
 ['m2','standard','combo','frei112 klassik112 leicht96 modern112 none'],
 ['m82','sleeve','combo','kitmodern kittaktik'],
 ['m82','standard','combo','kitmodern kittaktik'],
 ['m95','standard','combo','kitmodern kittaktik'],
 ['mag58','short','combo','brueckenlauf frei29b kitmodern kittaktik kurzrahmen langrahmen modern29b none'],
 ['mag58','standard','combo','brueckenlauf frei29b kitmodern kittaktik kurzrahmen langrahmen modern29b none'],
 ['mg34','standard','combo','brueckenlauf frei32 kitmodern kittaktik kurzrahmen langrahmen none'],
 ['mg42','sleeve','combo','kittaktik'],
 ['mg42','standard','combo','kittaktik'],
 ['mp','long','combo','kitmodern kittaktik langrahmen modern29'],
 ['mp40','long','combo','bullpup kitmodern kittaktik'],
 ['mp40','short','combo','bullpup kitmodern kittaktik'],
 ['mp5','long','combo','kitmodern kittaktik modern29 none'],
 ['mp7','long','combo','frei29 kitmodern kittaktik modern29 none'],
 ['mp9','long','combo','kittaktik modern29'],
 ['p90','long','combo','keil90 kitmodern kittaktik'],
 ['pistol','long','combo','none'],
 ['pkm','sleeve','combo','kitmodern kittaktik'],
 ['pkm','standard','combo','kitmodern kittaktik'],
 ['rhino','standard','combo','kittaktik'],
 ['rifle','long','combo','kitmodern kittaktik'],
 ['rifle','sdShort','combo','kitmodern kittaktik'],
 ['rotation','long','combo','frei29c kittaktik none'],
 ['rpd','standard','combo','kittaktik'],
 ['scar','long','combo','frei29b kitmodern kittaktik langrahmen spant'],
 ['sg550','long','combo','frei29b kitmodern kittaktik langrahmen none spant'],
 ['sg550sn','long','combo','kitmodern kittaktik'],
 ['sg550sn','standard','combo','kitmodern kittaktik'],
 ['sg553','long','combo','bullpup frei29b kittaktik langrahmen none'],
 ['sg553','sdShort','combo','bullpup frei29b kittaktik langrahmen none'],
 ['six12','standard','combo','langrahmen none'],
 ['spas','long','combo','frei29c kitmodern kittaktik kurzrahmen lamellenkaefig langrahmen modern29c none'],
 ['stg44','short','combo','bullpup experimental modern'],
 ['stg44','standard','combo','bullpup experimental modern'],
 ['svd','long','combo','frei29b kitmodern kittaktik langrahmen skelettbau'],
 ['svd','short','combo','kittaktik langrahmen'],
 ['taser','standard','light','kitmodern kittaktik'],
 ['uzi','long','combo','frei29 kitmodern kittaktik none'],
 ['vector','long','combo','kitmodern kittaktik spant'],
 ['vz61','sdShort','combo','kittaktik'],
 ['vz61','standard','combo','kittaktik'],
 ['w1897','long','combo','frei29c kitmodern kittaktik kurzrahmen langrahmen modern29c none pumpsteg'],
 ['w1897','short','combo','frei29c kitmodern kittaktik kurzrahmen langrahmen modern29c none pumpsteg'],
 ['wa2000','sdLong','combo','kitmodern kittaktik'],
 ['wa2000','standard','combo','kitmodern kittaktik'],
]
const neu=process.argv.includes('--101')
const fehler=[],alle=process.argv.includes('--alles')||neu
const filter=process.argv.slice(2).filter(x=>!x.startsWith('--'))
if(neu&&!filter.length)filter.push(...new Set([...ids100,...ids101]))
let aufbauten=0,proben=0,achsen=0,erweitert=0
const raster=[]
for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++)if(i*i+j*j<=36)raster.push([i/6,j/6])
const p=new V(),weg=new V(0,0,-1)
function pruefen(id,c,extra=false){
 const name=[id,c.gehaeuse,c.barrel,c.laser,c.vorderschaft,c.muzzle,c.support].join('/')
 assert(validConfig({id},null,c),name)
 const s=schiessstand(id,{[id]:{config:c}}),g=current(s.w)
 assert.deepEqual(config(g),c,name)
 s.t=5
 zielSchritt(s,{aim:true},1)
 const [a]=rig.probe(renderer,s,{low:true})
 if(extra)erweitert++
 else aufbauten++
 const inseln=getrennt(a.body)
 if(inseln.length!==(['shield','tomahawk'].includes(id)?2:1))fehler.push([name,'Anschluss',inseln.map(x=>x.name)])
 if(!a.laser?.visible){assert(extra,name);return}
 const teile=[]
 function sammeln(o){
  if(!o.visible||o===a.laser)return
  if(o.geometry?.attributes.paint&&!o.material.defines?.INK)teile.push(o)
  for(const t of o.children)sammeln(t)
 }
 sammeln(a.body)
 for(const [q,d,r] of [[a.leuchte,21,12],[a.led,4,5]]){
  if(!q.visible)continue
  achsen++
  weg.set(0,0,-1).transformDirection(q.matrixWorld)
  for(const [x,y] of raster){
   ray.set(p.set(x*r,y*r,-d).applyMatrix4(q.matrixWorld),weg)
   proben++
   const hit=ray.intersectObjects(teile,false)[0]
   if(hit){fehler.push([name,q.name,hit.object.parent.name]);break}
  }
 }
}
for(const [id,barrel,laser,formen] of faelle){
 if(filter.length&&!filter.includes(id))continue
 for(const gehaeuse of formen.split(' ')){
  const b=set(id,config({id}),'gehaeuse',gehaeuse)
  const c=set(id,set(id,b,'barrel',barrel),'laser',laser)
  assert(c.gehaeuse===gehaeuse&&c.barrel===barrel&&c.laser===laser,id)
  pruefen(id,c)
 }
}
if(alle)for(const id of filter.length?filter:modelle){
 for(const h of frei(id,config({id}),'gehaeuse'))for(const modus of [0,1]){
  let c=combo(id,h,modus)
  if(neu){
   for(const k of ['barrel','schaft','magazine','vorderschaft']){
    const teile=frei(id,c,k).filter(v=>v.endsWith('101'))
    if(teile.length)c=set(id,c,k,modus?teile.at(-1):teile[0])
   }
   c=set(id,c,'geklappt',!!modus)
  }
  assert.equal(c.gehaeuse,h,id)
  pruefen(id,c,true)
 }
}
console.log({aufbauten,erweitert,achsen,proben,fehler:fehler.length})
assert.deepEqual(fehler.slice(0,24),[])
if(!filter.length)assert(aufbauten===309&&proben===113*achsen)

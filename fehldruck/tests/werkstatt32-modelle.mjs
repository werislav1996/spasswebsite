// Sichtbare, voneinander getrennte Baugruppen im fertigen Modell finden.
// Kein Zugriff auf Baupuffer, ausgeblendete Varianten oder die Tuschekante.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {alle112} from './arsenal112-liste.mjs'
import {config,groups,klappbar,validConfig,waehleTeil} from '../ausruestung.js'
globalThis.document={createElement:()=>({getContext:()=>({fillText(){},drawImage(){}})})}
const {benchModel}=await import('../arms.js')
const {Vector3,Box3}=THREE
const punkt=new Vector3()
const cache=new WeakMap()
function teilboxen(mesh){
 const g=mesh.geometry,{position,paint}=g.attributes
 const end=Math.min(g.index.count,g.drawRange.count)
 const alt=cache.get(g)
 if(alt?.end===end)return alt.boxen
 // Neue, fortlaufend indizierte Flächen beginnen hinter dem letzten
 // benutzten Index. Über die Fugen treffen sich die Teilboxen wieder.
 const boxen=[]
 let letztes=-1,b
 for(let i=0;i<end;i+=3){
  const x=g.index.getX(i),y=g.index.getX(i+1),z=g.index.getX(i+2)
  if(paint.array[4*x+3]>15)continue
  if(Math.min(x,y,z)>letztes){
   b=new Box3()
   boxen.push(b)
  }
  letztes=Math.max(letztes,x,y,z)
  b.expandByPoint(punkt.fromBufferAttribute(position,x))
  b.expandByPoint(punkt.fromBufferAttribute(position,y))
  b.expandByPoint(punkt.fromBufferAttribute(position,z))
 }
 cache.set(g,{end,boxen})
 return boxen
}
function getrennt(bild){
 const teile=[]
 bild.updateMatrixWorld(true)
 bild.traverseVisible(m=>{
  if(!m.isMesh||!m.geometry.attributes.paint||m.material.defines?.INK)return
  for(const lokal of teilboxen(m)){
   const b=lokal.clone().applyMatrix4(m.matrixWorld)
   b.expandByScalar(1)
   teile.push({b,name:m.parent.name})
  }
 })
 assert(teile.length>0)
 teile.sort((p,q)=>p.b.min.z-q.b.min.z)
 const gruppen=teile.map((_,i)=>i)
 function wurzel(i){
  while(gruppen[i]!==i)i=gruppen[i]=gruppen[gruppen[i]]
  return i
 }
 for(let i=0;i<teile.length;i++){
  const {b}=teile[i]
  for(let j=i+1;j<teile.length&&teile[j].b.min.z<=b.max.z;j++){
   if(b.intersectsBox(teile[j].b))gruppen[wurzel(j)]=wurzel(i)
  }
 }
 const inseln=new Map()
 for(const [i,{b,name}] of teile.entries()){
  const k=wurzel(i)
  if(!inseln.has(k))inseln.set(k,{box:new Box3(),name})
  inseln.get(k).box.union(b)
 }
 // Kleine Beschriftungen und Lackflächen sind keine tragenden Bauteile.
 return [...inseln.values()].filter(q=>{
  const v=q.box.getSize(punkt).addScalar(-2)
  return Math.max(v.x,v.y,v.z)>=18&&v.x*v.y*v.z>=530
 })
}
// Diese Teile zusätzlich in jedem dafür freigegebenen Gehäuse prüfen.
const zubehoer={
 revolver:[{schaft:'wood'}],aug:[{support:'fold',barrel:'short'}],
 k31:[{optic:'diopter'},{optic:'diopterGold'}],rocket:[{support:'vertical'}],
 sechser:[{optic:'ladder'}],harpoon:[{support:'reel'}],lmg:[{magazine:'long'}],
 sg553:[{optic:'reflex'}],benelli:[{optic:'dot'},{optic:'reflex'}],
 six12:[{extra:'clear'}]
}
const fehler=[]
let anzahl=0
for(const id of alle112){
 // Schild und Pistole sind absichtlich zwei frei bewegliche Modelle.
 if(id==='shield')continue
 const g={id},formen=groups(g).find(f=>f.key==='gehaeuse')?.options??[{value:'none'}]
 for(const {value} of formen){
  const basis=waehleTeil(g,'gehaeuse',value)??config(g)
  assert(validConfig(g,null,basis)&&basis.gehaeuse===value,id+' '+value)
  const faelle=[basis,...(zubehoer[id]??[]).map(teile=>({...basis,...teile}))]
  if(id==='scar'&&value==='kittaktik'){
   for(const {value:modell} of groups(g).find(f=>f.key==='schaft').options){
    for(const geklappt of klappbar(modell)?[false,true]:[false])
     faelle.push({...basis,detail:'plus',schaft:modell,geklappt})
   }
  }
  if(id==='double'||id==='lever')for(const schaft of ['none','light','stumpf'])faelle.push({...basis,extra:'holder',schaft})
  if(id==='quad')faelle.push({...basis,extra:'gauge',schaft:'pad'})
  if(id==='flamer')faelle.push({...basis,schaft:'factory'})
  if(id==='bow'||id==='harpoon')faelle.push({...basis,schaft:'none'})
  if(id==='spas'||id==='mp40'||id==='b93')faelle.push({...basis,schaft:id==='spas'?'fold':'wire',geklappt:true})
  if(id==='rivet'||id==='vector')faelle.push({...basis,barrel:'long'})
  if(id==='piat')faelle.push({...basis,barrel:'heavy'})
  if(id==='g36c')faelle.push({...basis,support:'werfer'})
  if(['p90','stg44','m82','akm'].includes(id))faelle.push({...basis,magazine:'clear'})
  if(['akm','mp5','aa12','vector'].includes(id))faelle.push({...basis,magazine:'drum'})
  if(id==='m82'||id==='svd'||id==='mg34')faelle.push({...basis,support:'bipod'})
  if(id==='rocket')faelle.push({...basis,optic:'ladder'})
  for(const c of faelle){
   if(!validConfig(g,null,c))continue
   const teile=getrennt(benchModel(id,{config:c}))
   if(teile.length!==1)fehler.push([id,value,c,...teile.map(q=>q.name)])
   anzahl++
  }
 }
}
console.log({anzahl,fehler:fehler.length})
assert(anzahl>=1100)
assert.deepEqual(fehler,[])

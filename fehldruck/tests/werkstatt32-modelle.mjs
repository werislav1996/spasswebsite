import {getrennt} from './werkstatt-kontakt.mjs'
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {alle112} from './arsenal112-liste.mjs'
import {config,groups,klappbar,validConfig,waehleTeil} from '../ausruestung.js'
globalThis.document={createElement:()=>({getContext:()=>({fillText(){},drawImage(){}})})}
const {benchModel}=await import('../arms.js')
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

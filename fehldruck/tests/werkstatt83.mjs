// Die fünf schneidenden Paare aus der Sichtprüfung, jeweils mit der
// kleinsten Ausstattung, die den Fehler auslöst. Auch Zwischenbilder prüfen.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {config,validConfig,waehleTeil} from '../ausruestung.js'
import {treffer,modelle} from '../werkstatt-suche.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {paarpruefung} from './werkstatt-paargeometrie.mjs'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {benchModel,createArms}=await import('../arms.js')
const rig=createArms({vorladen:false}),renderer={domElement:{},compile(){}}
const fehler=new Set(),test=paarpruefung(fehler)
const faelle=[
 ['p90',{muzzle:'suppressor',beschlag:'buegel'}],
 ['calico',{barrel:'long',muzzle:'suppressor',zubehoer:'buegel'}],
 ['double',{gehaeuse:'kitmodern',muzzle:'suppressor'}],
 ['double',{gehaeuse:'kittaktik',muzzle:'suppressor'}],
 ['hs10',{laser:'combo',zubehoer:'licht'}],
 ['axe',{zubehoer:'spin'}]
]
function paar(id,teile){
 const b={id,...config({id})}
 let c=waehleTeil(b,'akimbo',true)
 for(const [k,v] of Object.entries(teile))c=waehleTeil({id,...c},k,v)
 assert(c.akimbo&&validConfig(b,null,c),id)
 const g=current(schiessstand(id,{[id]:{config:c}}).w)
 for(const [k,v] of Object.entries(teile))assert.equal(g[k],v,id+' '+k)
 return [g,{config:c}]
}
// Vor dem ersten Ziehen ist die linke Trommel noch nicht initialisiert.
// Bei bereits geladenen Paaren darf die linke Anzeige kein Spiegelbild sein.
const [sw,profil]=paar('sw500',{gehaeuse:'frei29'})
const anzeigen=g=>benchModel('sw500',profil,false,false,g).children.map(o=>
 o.getObjectByName('Fünferanzeige').children.filter(p=>p.name.startsWith('Stift ')).map(p=>p.position.y))
const voll=[0,0,0,0,0],leer=[-5,-5,-5,-5,-5]
assert.equal(sw.leftChambers,undefined)
assert.deepEqual(anzeigen(sw),[voll,leer])
const halb={...sw,left:2,leftChambers:['empty','live','empty','spent','live']}
assert.deepEqual(anzeigen(halb),[voll,[-5,0,-5,-5,0]])
assert.deepEqual(anzeigen(sw),[voll,leer])
assert.equal(sw.leftChambers,undefined)
for(const [name,id] of [['Helle Schaftbacke','double'],['Arbeitslicht','nail'],
 ['Schultergurt','shield'],['Unterarmstütze','shield']])assert(treffer(name).includes(id),name)
assert.deepEqual(treffer('8.3').sort(),['axe','calico','double','hs10','nail','p90','shield','sw500'])
assert.deepEqual(treffer('8.7'),modelle)
let bilder=0
for(const [id,wahl] of faelle){
 const [g,p]=paar(id,wahl)
 for(const art of ['inspect','shot']){
  const film=vorfuehrung(g,p,art)
  for(let i=1;i<=100;i++){
   const s=film.zeige(film.dauer*i/100)
   for(const [width,height] of [[854,480],[360,740],[800,800]]){
    Object.assign(renderer.domElement,{width,height})
    const [r,l]=rig.probe(renderer,s,{low:true})
    assert(r.body.visible&&l.body.visible)
    test.inHand(r,l,[id,g.gehaeuse,art,i,width].join('/'))
    bilder++
   }
  }
 }
}
console.log({bilder,achsen:test.achsen,fehler:fehler.size})
assert.deepEqual([...fehler].slice(0,8),[])

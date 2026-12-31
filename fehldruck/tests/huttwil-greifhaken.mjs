// node fehldruck/tests/huttwil-greifhaken.mjs
import assert from 'node:assert/strict'
import {dachformen,dachnetz} from '../huttwil/dachnetz.js'
import {greifhaken,gaemse} from '../huttwil/greifhaken.js'
import {ground,places} from '../huttwil/ground.js'
import {innenboden,raumplaene} from '../huttwil/raumplan.js'
import {standorte} from '../huttwil/standorte.js'
import {model,guide,floor} from './swiss-walk.mjs'

assert.deepEqual(gaemse,{weite:44,tempo:15})
// Zwei Höhenlagen, davor und dahinter freier Boden. Das hohe Haus
// verdeckt das andere auch in der Lücke zwischen zwei Suchschritten.
{
 const form=dachformen(),height=()=>-6
 const buildings=[1,2,3].map(id=>({id,rings:[]}))
 const platte=(id,l,r,y)=>form.platte(id,[-5,y,l],[5,y,l],[5,y,r],[-5,y,r])
 platte(1,-14,-10,0)
 platte(2,-30,-29.97,8)
 platte(3,-41,-35,6)
 form.sperre(0,2,-12,.6,.8,.45)
 const m={dachformen:form,buildings,height,ground:ground(buildings,height)}
 const n=dachnetz(m),p={x:0,z:0,yaw:0,pitch:.42},g=greifhaken(m,p)
 assert(!n.sichtbar({x:0,y:4,z:-15},{x:0,y:6.035,z:-35}))
 assert(!n.sichtbar({x:0,y:1,z:-10},{x:0,y:1,z:-13}))
 assert(!n.stand(0,-12))
 assert.equal(g.ziel().ziel.id,1)
 assert.equal(g.ziel(),g.ziel())
 assert(g.feuern())
 assert(!g.feuern())
 g.schritt(.05)
 assert.equal(p.dachY,-6)
 assert(g.loesen())
 g.schritt(.05)
 assert(!g.fahrt&&p.dachY===undefined)
 assert(g.feuern())
 for(let i=0;i<50&&g.fahrt;i++)g.schritt(.08)
 assert.equal(p.dachY,0)
 assert.equal(m.ground.stand(p),0)
 g.gehen(p,0,-7)
 assert(p.z> -11.4)
 g.gehen(p,12,0)
 assert(p.x<=4.73&&p.x>4.5)
 assert(g.loesen())
 g.reset()
 assert(!g.fahrt&&p.dachY===undefined)
 for(const punkt of [{air:true},{unten:true},{ebene:0},{pitch:-1.45},{z:52}]){
   Object.assign(p,{air:false,unten:false,ebene:undefined,x:0,z:0,pitch:.42},punkt)
   assert(!g.feuern())
 }
}

const raeume=raumplaene(model.height)
floor.connect(innenboden(raeume))
const p={...places[0]},g=greifhaken(model,p),netz=dachnetz(model)
const start=o=>{g.reset();Object.assign(p,{ebene:undefined,...o})}
const kontrolle=(art)=>{
 const t=g.fahrt
 assert.ok(t,art)
 const {bahn,haken,ziel,reichweite}=t
 if(!t.ab){
   assert.ok(reichweite<=44,art)
   const a=bahn.bei(0)
   assert.ok(netz.sichtbar({...a,y:a.y+1.68},haken),art)
 }
 for(let m=.04;m<bahn.laenge;m+=.04){
   const {x,y,z}=bahn.bei(m)
   assert.ok(y+.01>=(netz.flaeche(x,z)?.y??model.height(x,z)),art+' Bahn')
 }
 // Auch bei niedriger Bildrate keinen Bodenkontakt zwischen zwei Dächern.
 for(let i=0;i<150&&g.fahrt;i++){
   const {x,z,dachY:y}=p
   g.schritt(.08)
   const schritt=Math.hypot(p.x-x,p.z-z,floor.stand(p)-y)
   assert.ok(schritt<=1.201,art+' Tempo '+schritt)
 }
 assert.ok(!g.fahrt,art+' Ende')
 assert.equal(p.x,ziel.x)
 assert.equal(p.z,ziel.z)
 if(t.ab){
   assert.equal(p.dachY,undefined)
   assert.ok(floor.frei(p.x,p.z))
 }else{
   assert.equal(p.dachY,netz.stand(p.x,p.z).y)
   assert.equal(g.dachId(),ziel.id)
 }
}

for(const r of raeume){
 start(r.sicht(...r.start))
 assert(!g.feuern(),r.name)
}
assert.equal(model.dachformen.platten.size,10)
assert(!netz.stand(-358.36,-236.42))
assert(!netz.stand(-360.94,-239.52))
start(places[0])
assert(g.feuern())
kontrolle('Bahnhof')
assert.equal(g.dachId(),191613311)
assert.ok(p.dachY>12)
const first={...p}
p.yaw=-2.4;p.pitch=-.125
assert(g.feuern())
kontrolle('Coop')
assert.equal(g.dachId(),191751391)
assert(g.loesen())
kontrolle('Strasse')
Object.assign(p,first)
assert(g.loesen())
kontrolle('Bahnhof abwärts')

let anzahl=0,fluege=0,weiter=0,abstieg=0,abbruch=0
const haeuser=new Set(),strassen=new Set()
for(const s of guide.list){
 for(const ort of standorte(model,guide,s)){
   anzahl++
   const name=s.name+' '+anzahl
   start({x:ort.x,z:ort.z,pitch:.29})
   // Pro Standort die längste gefundene Verbindung in 24 Richtungen.
   let ziel
   for(let i=0;i<24;i++){
     p.yaw=ort.yaw+i*Math.PI/12
     const t=g.ziel()
     if(t&&(!ziel||t.reichweite>ziel.d))ziel={yaw:p.yaw,d:t.reichweite}
   }
   if(!ziel)continue
   p.yaw=ziel.yaw
   const von={...p}
   assert(g.feuern())
   kontrolle(name)
   haeuser.add(g.dachId())
   strassen.add(s.name)
   fluege++
   const dach={...p},id=g.dachId()
   p.pitch=.055
   for(let i=0;i<24;i++){
     p.yaw=ziel.yaw+i*Math.PI/12
     const t=g.ziel()
     if(!t||t.ziel.id===id)continue
     assert(g.feuern())
     kontrolle(name+' weiter')
     weiter++
     break
   }
   Object.assign(p,dach)
   assert(g.loesen(),name+' abseilen')
   kontrolle(name+' abseilen')
   abstieg++
   start(von)
   assert(g.feuern())
   g.schritt(g.fahrt.dauer*.5)
   assert(g.loesen())
   for(let i=0;i<150&&g.fahrt;i++)g.schritt(.05)
   assert(!g.fahrt)
   assert.ok(p.dachY===undefined?floor.frei(p.x,p.z):netz.stand(p.x,p.z))
   abbruch++
 }
}
assert.equal(anzahl,450)
assert.ok(strassen.size>=85&&fluege>=375&&weiter>=350&&haeuser.size>=315)
console.log({anzahl,strassen:strassen.size,haeuser:haeuser.size,fluege,weiter,abstieg,abbruch})

// node fehldruck/tests/huttwil-bahn.mjs
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import './swiss-three.mjs'
import {druckbogen} from '../druckbogen.js'
import {loadBuildings} from '../huttwil/buildings.js'
import {ground} from '../huttwil/ground.js'
import {loadTerrain} from '../huttwil/terrain.js'
import {loadWays,sidewalks,drawWays} from '../huttwil/ways.js'
import {mittelperron} from '../huttwil/mittelperron.js'
import {perronweg} from '../huttwil/perronweg.js'
import {gleisplan,oberkante} from '../huttwil/gleisplan.js'
import {kontakt} from '../huttwil/nina.js'
import {bahnanlagen} from '../huttwil/bahnanlagen.js'

const before=globalThis.fetch
globalThis.fetch=async url=>new Response(await readFile(url))
const [ways,terrain,buildings]=await Promise.all([loadWays(),loadTerrain(),loadBuildings()])
globalThis.fetch=before
const paths=sidewalks(ways,terrain.height)
const floor=ground(buildings,paths.height,paths.passable)
const pen=new Proxy({measureText:t=>({width:t.length*24})},{get:(o,k)=>o[k]??(()=>pen)})
globalThis.document={createElement:()=>({getContext:()=>pen})}
globalThis.matchMedia=()=>({matches:false})
const root=new THREE.Group(),kit=druckbogen(root,()=>'')
const model={ways,root,kit,ground:floor,material:()=>new THREE.MeshBasicMaterial(),height:paths.height,buildings,THREE}
paths.draw(model)
perronweg(model)
mittelperron(model)
const plan=gleisplan(ways)
const bahn=bahnanlagen(model)
const {zuege,weichen}=bahn
kit.finish()
root.updateMatrixWorld(true)

// Die begehbare Fläche und die sichtbaren Profile verwenden verschiedene
// Höhen. Deshalb die fertigen Radsätze auf das tatsächliche Gleismesh stellen.
const spur=new THREE.Group()
const sichtbar=drawWays({...model,root:spur,height:paths.base})
const lot=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0),0,1)
function schiene(x,y,z){
  sichtbar(x,z)
  const gleise=[]
  spur.traverse(o=>{if(o.name.startsWith('Vermessung rail '))gleise.push(o)})
  lot.ray.origin.set(x,y+.5,z)
  const hit=lot.intersectObjects(gleise,false)[0]
  assert(hit,'Keine Schiene bei '+x+'/'+z)
  return hit.point.y
}
const quer=(g,x,z)=>{
  const a=g.bei(x)
  return (z-a.z)*a.dx
}
const nah=(a,b,e)=>Math.abs(a-b)<e

// Reale Instanzen einschliesslich der Verschiebung des ganzen Triebzugs.
function instanzen(gruppe){
  const teile=[],m=new THREE.Matrix4(),v=new THREE.Vector3()
  gruppe.traverse(o=>{
    if(!o.isInstancedMesh)return
    for(let i=0;i<o.count;i++){
      o.getMatrixAt(i,m)
      m.premultiply(o.matrixWorld)
      assert(m.elements.every(Number.isFinite))
      const {x,y,z}=new THREE.Vector3().setFromMatrixPosition(m)
      const {x:w,y:h,z:d}=new THREE.Vector3().setFromMatrixScale(m)
      assert(Math.min(w,h,d)>0)
      // Auch ein waagerecht montiertes Rad hätte denselben Durchmesser.
      // Deshalb die tiefste tatsächliche Ecke des Radreifens bestimmen.
      const punkte=o.geometry.attributes.position
      let unten=Infinity
      for(let j=0;j<punkte.count;j++){
        v.fromBufferAttribute(punkte,j).applyMatrix4(m)
        unten=Math.min(unten,v.y)
      }
      teile.push({x,y,z,w,h,d,unten,typ:o.geometry.type})
    }
  })
  return teile
}

assert.deepEqual(zuege.map(z=>z.n),[3,4])
let raeder=0,gestelle=0,versatz=0,spaltMin=Infinity,spaltMax=0
for(const [i,zug] of zuege.entries()){
  const {x,z,yaw,n,L,buegel}=zug
  const g=plan.gleise[i*2],c=Math.cos(yaw),s=Math.sin(yaw)
  const punkt=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
  const laengs=p=>(p.x-x)*c-(p.z-z)*s
  const seitlich=p=>(p.x-x)*s+(p.z-z)*c
  const gruppe=root.getObjectByName('NINA · '+zug.ziel)
  assert(gruppe)
  assert.equal(gruppe.children.filter(o=>o.name==='NINA · Führerstand').length,2)
  const teile=instanzen(gruppe)
  const kisten=teile.filter(o=>o.typ==='BoxGeometry')
  const zylinder=teile.filter(o=>o.typ==='CylinderGeometry')
  const laufraeder=zylinder.filter(o=>o.w>.68&&o.w<.81&&nah(o.h,.151,.002))
  const rahmen=kisten.filter(o=>nah(o.w,2.579,.01)&&nah(o.d,1.947,.01))
  assert.equal(rahmen.length,n+1)
  assert.equal(laufraeder.length,4*rahmen.length)
  assert.equal(laufraeder.length,zug.raeder.length)
  for(const r of laufraeder){
    const y=r.unten
    assert(nah(y,r.y-r.w/2,.001))
    assert(zug.raeder.some(([a,b,d])=>Math.hypot(r.x-a,y-b,r.z-d)<.001))
    assert(nah(schiene(r.x,y,r.z),y,.001),'Rad steht nicht auf der Schiene')
    const abstand=Math.abs(Math.abs(quer(g,r.x,r.z))-.755)
    assert(abstand<.01)
    versatz=Math.max(versatz,abstand)
  }
  for(const r of rahmen){
    const u=laengs(r),motor=Math.abs(u)>L-5
    for(const sign of [-1,1]){
      const mitte=u+sign*(motor?1.085:.962)
      const paar=laufraeder.filter(p=>nah(laengs(p),mitte,.001))
      assert.equal(paar.length,2)
      assert(nah(Math.abs(seitlich(paar[0])-seitlich(paar[1])),1.51,.001))
      assert(paar.every(p=>nah(p.w,motor?.78:.71,.001)))
    }
  }
  raeder+=laufraeder.length
  gestelle+=rahmen.length

  // Beide Schleifleisten mit ihrer Oberseite an der Fahrdrahthöhe.
  assert(nah(buegel[1],kontakt,.001)&&nah(kontakt-oberkante,5.64,.001))
  const leisten=kisten.filter(p=>p.y>kontakt-.07&&p.d>1.3)
  assert.equal(leisten.length,2)
  for(const p of leisten){
    assert(nah(p.y+p.h/2,kontakt,.001))
    assert(Math.abs(quer(g,p.x,p.z))<.01)
    assert(nah(Math.hypot(p.x-buegel[0],p.z-buegel[2]),.162,.004))
  }

  // Mittlere und seitliche Sperren durchgehend über die Zuglänge.
  // Auf der Perronseite bleibt der Streifen zur Sicherheitslinie offen.
  for(let u=-L+.1;u<L;u+=.32){
    for(const d of [-1.47,0,1.47])assert(floor.occupied(...punkt(u,d),.01))
    assert(floor.valid(...punkt(u,2.31)))
    const h=paths.height(...punkt(u,1.94))
    assert(nah(h-oberkante,.648,.003),'Lücke in der Perronkante bei '+punkt(u,1.94))
  }
  // Äusserste Trittleiste jeder Tür zur Kante der Vermessungsfläche.
  const tritte=kisten.filter(p=>seitlich(p)>1.54&&p.w>1.8&&p.h<.05)
  assert.equal(tritte.length,n)
  for(const p of tritte)for(const f of [-.5,0,.5]){
    const u=laengs(p)+f*p.w
    let l=1.45,r=2.12
    const belag=d=>ways.cover(...punkt(u,d))
    assert.equal(belag(l),'rail')
    assert.equal(belag(r),i?'platform':'paved')
    for(let j=0;j<11;j++){
      const m=(l+r)/2
      if(belag(m)==='rail')l=m
      else r=m
    }
    const abstand=r-seitlich(p)-p.d/2
    assert(abstand>.065&&abstand<.20)
    assert(nah(paths.height(...punkt(u,r+.02)),p.y,.005))
    spaltMin=Math.min(spaltMin,abstand)
    spaltMax=Math.max(spaltMax,abstand)
  }
}

// Nur geschlossene, tatsächlich gezeichnete Weichenkörper prüfen.
// Die Schienen stehen in der separaten Gruppe des Vermessungsmeshs.
const koerper=root.children.filter(o=>o.isInstancedMesh&&o.geometry.type==='BoxGeometry')
function aufbau({x,y,z},h,toleranz=.003){
  lot.ray.origin.set(x,y+.5,z)
  const hit=lot.intersectObjects(koerper,false)[0]
  assert(hit&&nah(hit.point.y,y+h,toleranz),'Bauteil bei '+x+'/'+z+' fehlt oder sitzt falsch')
}
assert.equal(weichen.length,10)
assert.equal(plan.weichen.length,weichen.length)
for(const [i,{zunge,herz,antrieb,radlenker,kamera}] of weichen.entries()){
  const w=plan.weichen[i]
  assert(nah(zunge.x,w.anfang,.001)&&nah(w.abstand(zunge.x)*w.seite,.077,.001))
  assert(Math.abs(quer(w.stamm,zunge.x,zunge.z))<.001)
  assert((herz.x-zunge.x)*w.dir>10&&nah(herz.x,w.kreuz,.18))
  assert.equal(radlenker.length,2)
  for(const [j,g] of [w.stamm,w.ast].entries()){
    const s=j?-w.seite:w.seite
    assert(nah(quer(g,herz.x,herz.z)*s,.755,.001))
    const x=zunge.x+w.dir*.68,a=g.bei(x),z=a.z+s*.755/a.dx
    aufbau({x,z,y:schiene(x,zunge.y,z)},.004,.03)
    const p=radlenker[j]
    aufbau(p,.008)
    assert(nah(quer(g,p.x,p.z)*s,-.635,.001)&&nah(p.x,herz.x,.001))
  }
  aufbau(herz,.007)
  aufbau(antrieb,.129)
  assert(nah(schiene(herz.x,herz.y,herz.z),herz.y,.03))
  assert.equal(ways.cover(antrieb.x,antrieb.z),'rail')
  assert(floor.occupied(antrieb.x,antrieb.z,.02))
  assert(nah(Math.abs(quer(w.stamm,antrieb.x,antrieb.z)),1.565,.01))
  assert(nah(antrieb.x,zunge.x,1)&&Math.abs(antrieb.y-zunge.y)<.13)
  assert(floor.valid(kamera.x,kamera.z))
}
const mm=x=>Math.round(x*1000)
console.log({raeder,gestelle,versatzMm:mm(versatz),spaltMm:[mm(spaltMin),mm(spaltMax)],weichen:weichen.length})

// Niemand steht im Lichtraum. Kontrolliert werden alle Nachbargleise,
// auch der von Norden einmündende Strang bei der östlichen Weiche.
const {felder,portale,signale,tore}=bahn
assert.equal(portale.length,9)
assert.equal(signale.filter(s=>s.klein).length,8)
assert.equal(signale.filter(s=>!s.klein).length,6)
for(const {x,z} of [...signale,...portale.flatMap(e=>e.pfosten)]){
  assert(floor.occupied(x,z,.01))
  for(const g of plan.achsen)if(g.bei(x))
    assert(Math.abs(quer(g,x,z))>1.96,'Gleisabstand bei '+x+'/'+z)
}
for(let j=0;j<3;j++){
  let ende=portale[0].draht[j]
  for(const f of felder.filter(s=>s.j===j)){
    assert(nah(ende.x,f.x,.001)&&nah(ende.z,f.z,.001))
    assert(nah(f.y,kontakt,.001)&&f.X>f.x&&f.X-f.x<6.01)
    ende={x:f.X,z:f.Z}
    const x=(f.X+f.x)/2,z=(f.Z+f.z)/2
    // Lot auf die Oberseite des gezeichneten, 22 mm starken Drahts.
    aufbau({x,y:f.y,z},.022)
  }
  assert(nah(ende.x,portale.at(-1).draht[j].x,.001))
}
for(const [i,{buegel:[x,y,z]}] of zuege.entries()){
  for(const d of [-.164,.16]){
    const t=x+d
    const f=felder.find(s=>s.j===i*2&&s.x<=t&&t<=s.X)
    assert(f&&nah(f.y,y,.001))
    const drahtZ=f.z+(f.Z-f.z)*(t-f.x)/(f.X-f.x)
    assert(Math.abs(drahtZ-z)<.21)
    aufbau({x:t,y,z:drahtZ},.022)
  }
}
assert.equal(tore.length,3)
for(const {x,z} of tore){
  assert(floor.occupied(x+.13,z,.02))
  for(const v of [-1.4,0,1.4])for(let t=.5;t<11;t+=.28)
    assert(floor.valid(x-t,z+v),'Versperrte Hallenzufahrt')
}
console.log('Fahrleitung',felder.length,'Abschnitte,',portale.length,'Portale,',signale.length,'Signale, drei freie Halleneinfahrten')

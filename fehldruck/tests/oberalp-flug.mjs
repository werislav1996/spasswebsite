// Ab der realen Einstiegstür mit laufender KI und 120 Hz. Der Canvas-Ersatz
// unter Node misst nur die Geometrie. Browseraufnahmen sind separat.
import assert from 'node:assert/strict'
globalThis.window=globalThis
globalThis.document={createElement:()=>({getContext:()=>new Proxy({measureText:()=>({width:100})},
 {get:(o,k)=>o[k]||(()=>{})})})}
await import('../../assets/cast/three.min.js')
const {newGame,step}=await import('../mission.js')
const {karte}=await import('../swiss-karte.js')
const {lesen}=await import('../swiss-lauf.js')
const {buildSwiss}=await import('../swiss-welt.js')
const {pressKit}=await import('../world-ink.js')
const {modell}=await import('../swiss-cockpit-modelle.js')
const {eigeneFahrt,achse,fahrzeugMasse}=await import('../swiss-fuhrpark.js')
const {fahrtBlick,fahrtZiel,pruefeFahrt}=await import('../swiss-fahrt.js')
const {heliAchse,kabinenpunkt,schwenk,suchkegel}=await import('../swiss-heligeschuetz.js')
const {angle,dist,face,wall,len,vec}=await import('../space.js')
const {bordEingabe}=await import('./swiss-fahrer.mjs')
const T=globalThis.THREE,V=T.Vector3,dt=1/120,r=x=>+x.toFixed(2)
const punkt=q=>new V(q.x,q.y,q.z)
const m=karte('swiss09')
assert.equal(m.name,'Weisser Tod')
assert.equal(m.n,9)
const welt=buildSwiss(new T.Group(),m,{},new T.PerspectiveCamera())
const szene=new T.Group(),k=pressKit(szene)
const modellHeli=modell(k,newGame(false,m.id).sw.ride.flotte.find(v=>v.id==='heli'),m)
k.finish()

// Räumliche Vorauswahl auf den fertigen Three-Geometrien. Bei Gelände,
// Felsmassiven und instanzierten Baukörpern schneidet der Strahl die
// tatsächlichen Dreiecke. Durchsichtige Materialien bleiben ausser Betracht.
function index(root){
 root.updateMatrixWorld(true)
 const raster=new Map(),groesse=42
 const zelle=n=>Math.floor(n/groesse)
 const key=(x,z)=>x*10000+z
 function eintragen(b){
  if(b.max.x<553)return
  for(let x=zelle(b.min.x);x<=zelle(b.max.x);x++)for(let z=zelle(b.min.z);z<=zelle(b.max.z);z++){
   const id=key(x,z)
   if(!raster.has(id))raster.set(id,[])
   raster.get(id).push(b)
  }
 }
 const material=new T.MeshBasicMaterial({side:T.DoubleSide})
 root.traverseVisible(o=>{
  if(!o.isMesh||o.material.transparent||o.frustumCulled===false)return
  const g=o.geometry,p=g.attributes.position
  if(o.isInstancedMesh){
   if(!g.boundingBox)g.computeBoundingBox()
   for(let i=0;i<o.count;i++){
    const matrix=new T.Matrix4()
    o.getMatrixAt(i,matrix);matrix.premultiply(o.matrixWorld)
    const b=g.boundingBox.clone().applyMatrix4(matrix)
    if(b.max.x<553)continue
    b.koerper=new T.Mesh(g,material)
    b.koerper.matrixWorld.copy(matrix)
    eintragen(b)
   }
  }else if(!g.index&&p){
   for(let i=0;i<p.count;i+=3){
    const tri=[0,1,2].map(j=>new V().fromBufferAttribute(p,i+j).applyMatrix4(o.matrixWorld))
    const b=new T.Box3().setFromPoints(tri)
    b.tri=tri;eintragen(b)
   }
  }
 })
 const strahl=new T.Raycaster(),treffer=new V(),result=[]
 let nr=0
 return function schnitt(von,bis){
  const ursprung=punkt(von),d=punkt(bis).sub(ursprung)
  const l=d.length()
  strahl.set(ursprung,d.normalize());strahl.far=l
  let nah=Infinity
  nr++
  for(let x=zelle(Math.min(von.x,bis.x));x<=zelle(Math.max(von.x,bis.x));x++)for(let z=zelle(Math.min(von.z,bis.z));z<=zelle(Math.max(von.z,bis.z));z++){
   for(const b of raster.get(key(x,z))||[]){
    if(b.nr===nr)continue
    b.nr=nr
    if(!strahl.ray.intersectsBox(b))continue
    if(b.tri){
     if(strahl.ray.intersectTriangle(...b.tri,false,treffer))nah=Math.min(nah,treffer.distanceTo(ursprung))
    }else{
     result.length=0;b.koerper.raycast(strahl,result)
     for(const h of result)nah=Math.min(nah,h.distance)
    }
   }
  }
  return nah<=l?nah:Infinity
 }
}
const schnitt=index(welt.root)
const {aare}=await import('../swiss-oberalp-flug.js')
let wasserproben=0
for(let i=1;i<aare.length;i++){
 const [x,z]=aare[i-1],[X,Z]=aare[i],l=Math.hypot(X-x,Z-z)
 for(let d=1;d<l;d+=2){
  const p={x:x+(X-x)*d/l,y:280,z:z+(Z-z)*d/l}
  if(Math.hypot(p.x-aare[4][0],p.z-aare[4][1])<5)continue // Brückendeck
  const h=p.y-schnitt(p,{...p,y:-1})
  assert(Math.abs(h+.059)<.01,'Aare verdeckt bei '+JSON.stringify([p,h]))
  wasserproben++
 }
}
console.log('Aare · durchgehende Wasserlinie',wasserproben,'Proben')
const kerne=m.solids.filter(q=>q.kind==='sflug')
assert.equal(kerne.length,4)
const testzustand=newGame(false,m.id)
for(const q of kerne){
 // An jeder Rippe beide Stirnflächen knapp unter dem Grat sowie die
 // Oberkante prüfen. Dieselben Proben treffen Bild und Schussgeometrie.
 for(const {left,right,back,front,high} of q.innen){
  const x=(left+right)/2,y=high-1,z=(back+front)/2
  for(const p of [{x,y,z:back-2},{x,y,z:front+2},{x,y:high+2,z}]){
   const ziel={x,y,z},v=punkt(ziel).sub(punkt(p)).normalize()
   const h=schnitt(p,ziel),physik=wall(testzustand,p,v,5)
   assert.equal(physik.body?.kind,'sflug')
   assert(Math.abs(h-2)<.01&&Math.abs(h-physik.d)<.01,'Sichtbare Felskante '+JSON.stringify([q.x,p,h,physik.d]))
  }
 }
}
const strecke=(v,b)=>{
 const a=heliAchse(v)
 const punkte=[['Sitz',b],['Mündung',a.start],['Rumpf',kabinenpunkt(v,0,.49,-3.08)]]
 for(const s of [-1,1])for(const z of [-2.19,2.34])punkte.push(['Kufe',kabinenpunkt(v,s*1.31,.054,z)])
 for(let i=0;i<16;i++){
  const w=v.lafette.haupt+i*Math.PI/8
  punkte.push(['Rotorkreis',kabinenpunkt(v,5.86*Math.sin(w),3.48,.08+5.86*Math.cos(w))])
 }
 for(let i=0;i<4;i++){
  const w=v.lafette.heck+i*Math.PI/2
  punkte.push(['Heck',kabinenpunkt(v,.241,3.144+.91*Math.cos(w),6.839+.91*Math.sin(w))])
 }
 return punkte
}
const strahl=new T.Raycaster()
function verdeckt(von,ziel){
 const d=punkt(ziel).sub(punkt(von))
 strahl.set(punkt(von),d.normalize());strahl.near=.01;strahl.far=8
 let trifft=false
 modellHeli.root.traverseVisible(o=>{
  if(trifft||!o.isMesh||o.material.transparent)return
  if(strahl.intersectObject(o,false).length)trifft=true
 })
 return trifft
}
function imBild(b,z){
 const d=punkt(z).sub(punkt(b)),rx=d.dot(punkt(vec(b.yaw+Math.PI/2))),ry=d.dot(punkt(vec(b.yaw,b.pitch+Math.PI/2)))
 const tief=d.dot(punkt(vec(b.yaw,b.pitch))),h=tief*Math.tan(b.fov*Math.PI/360)
 const c=Math.cos(b.roll),s=Math.sin(b.roll)
 return h>0&&Math.abs(rx*c+ry*s)<h*16/9&&Math.abs(ry*c-rx*s)<h
}
function hindernis(s,v,b,q){
 if(!q.hp||q.defekt||q.escaped)return 'aus'
 const z={x:q.x,y:q.y+(q.kind==='heli'?.85:.65),z:q.z}
 const yaw=face(b,z),pitch=Math.atan2(z.y-b.y,dist(b,z)),rel=angle(yaw-v.yaw-Math.PI/2)
 if(len(b,z)>282)return 'über 282 m'
 if(rel<schwenk[0]||rel>schwenk[1]||pitch<schwenk[2]||pitch>schwenk[3])return 'Anschlag'
 const kontakt=von=>wall(s,von,punkt(z).sub(punkt(von)).normalize(),len(von,z)+6).body
 const h=kontakt(b)
 if(h?.fahrzeug!==q.id)return h?.kind||'keine Trefferfläche'
 if(!imBild(b,z))return 'Bildausschnitt'
 if(verdeckt(b,z))return 'eigene Kabine'
 if(schnitt(b,z)<len(b,z)-.5)return 'Kulisse'
 const a=heliAchse(v)
 if(kontakt(a.start)?.fahrzeug!==q.id||wall(s,a.basis,a.richtung,len(a.basis,a.start)).body||
   schnitt(a.start,z)<len(a.start,z)-.5)return 'Mündung'
}
function melden(fenster,id,t){
 const sum=fenster[id]??=[],alt=sum.at(-1)
 if(!alt||t-alt[1]>.101)sum.push([t,t])
 else alt[1]=t
}
function laden(s){
 const raw=JSON.stringify(s),neu=lesen(raw)
 assert(neu,'Laden bei '+s.t)
 assert.deepEqual(neu.sw.ride,JSON.parse(raw).sw.ride)
 assert.deepEqual(neu.sw.konvoi,JSON.parse(raw).sw.konvoi)
 return neu
}
function start(alt){
 let s=newGame(false,m.id),v=s.sw.ride.flotte.find(v=>v.id==='heli')
 s.difficulty='normal'
 // Synthetische Variante des früheren Formats. Keine neue Flugauswahl.
 if(alt){delete v.tief;delete v.lafette}
 const p=achse(v,-fahrzeugMasse('heli').w/2-.94,.25)
 Object.assign(s.p,p,{yaw:face(p,v),pitch:-.154})
 assert.equal(fahrtZiel(s,m).aktion,'ein')
 s=laden(s)
 step(s,{use:true},dt)
 for(let j=0;j<210&&eigeneFahrt(s)?.state!=='fahrt';j++)step(s,{},dt)
 assert.equal(eigeneFahrt(s)?.state,'fahrt')
 return s
}


function flug(alt,alarm){
 let s=start(alt),v=eigeneFahrt(s),j=0,abstand=Infinity,proben=0,kontakt=0
 let kettendifferenz=0
 const fenster={},ursache={},min={},kennung=alt?'Altflug':alarm?'Suchflug':'Tiefflug'
 const anflug=m.routes.heli.at(-1)
 while(j<190*120&&s.mode==='play'&&v.state==='fahrt'){
  const t=j/120
  const ziele=alarm?['leitung','raupe2','raupe1','R3']:t<69?['leitung','R3','raupe1','raupe2']:
   t<96?['raupe2','raupe1','R3','leitung']:t<119?['raupe1','R3','raupe2','leitung']:['R3','raupe1','raupe2','leitung']
  const input=bordEingabe(s,m,{ziele})
  if(v.flugschutz?.flug.length)input.flare=true
  if(!alarm||t>=15){delete input.fire;delete input.aim}
  step(s,input,dt)
  j++
  if(j===4800){
   s=laden(s);v=eigeneFahrt(s)
   assert.equal(!!v.tief,!alt)
  }
  if(j%6&&v.state==='fahrt')continue
  assert(pruefeFahrt(s,m),'Flugzustand bei '+[t,s.mode,v.hp,JSON.stringify(v.flugschutz)])
  const b=fahrtBlick(s,m),q=s.sw.konvoi.filter(w=>w.id!=='swiss09/R1')
  const [raupe1,raupe2]=q.filter(w=>w.kind==='snow')
  abstand=Math.min(abstand,dist(raupe1,raupe2))
  if(!alarm){
   for(const [art,p] of strecke(v,b)){
    const hoehe=schnitt({...p,y:p.y+13},{...p,y:p.y-330})-13
    proben++
    if(v.meter>15&&dist(v,anflug)>18)min[art]=Math.min(min[art]??Infinity,hoehe)
    if(hoehe<-.085&&kontakt++<4)console.log('Kontakt',kennung,t,art,p,hoehe)
   }
   for(const w of [raupe1,raupe2])for(const seite of [-1,1]){
    const p=achse(w,1.32*seite,0)
    const differenz=schnitt({...p,y:p.y+1.9},{...p,y:p.y-2})-1.9
    if(Math.abs(differenz)>kettendifferenz){
     kettendifferenz=Math.abs(differenz)
     if(kettendifferenz>.21)console.log('Kettenauflage',t,w.id,p,differenz)
    }
   }
  }
  if(j%12||v.state!=='fahrt')continue
  modellHeli.update(v,s);modellHeli.root.updateMatrixWorld(true)
  for(const w of q){
   const id=w.id.split('/')[1],grund=hindernis(s,v,b,w)
   if(!grund)melden(fenster,id,j/120)
   else{
    const zaehler=ursache[id]??={}
    zaehler[grund]=(zaehler[grund]||0)+1
   }
   if(w.suchflug&&suchkegel(s,w))melden(fenster,'Suchkegel',j/120)
  }
 }
 const dauer=Object.fromEntries(Object.entries(fenster).map(([id,f])=>[id,r(f.reduce((n,[a,b])=>n+b-a+.1,0))]))
 console.log(kennung,JSON.stringify({sekunden:r(j*dt),meter:r(v.meter),abstand:r(abstand),kettendifferenz:r(kettendifferenz),proben,kontakt,
  min:Object.fromEntries(Object.entries(min).map(([k,n])=>[k,r(n)])),fenster,dauer,ursache}))
 assert.equal(v.state,'halt');assert.equal(fahrtZiel(s,m).aktion,'aus')
 assert(s.sw.passed.heli&&len(v,anflug)<.01)
 assert(kettendifferenz<.21,'Kettenauflage');assert.equal(kontakt,0)
 assert(abstand>7.1)
 if(!alt&&!alarm){
  assert((ursache.leitung.sflug||0)>=20)
  assert(fenster.leitung.length>1)
  for(const id of ['leitung','raupe1','raupe2','R3'])assert(dauer[id]>1,id)
 }
 if(alarm){
  assert(s.sw.konvoi.find(q=>q.id==='swiss09/R3').suchflug)
  assert(!s.sw.konvoi.find(q=>q.id==='swiss09/leitung').hp)
  assert(dauer.Suchkegel>1&&dauer.R3>1)
 }
 step(s,{use:true},dt)
 for(let k=0;k<200&&s.sw.seat;k++)step(s,{},dt)
 assert(!s.sw.seat)
}
flug(false,false)
flug(false,true)
flug(true,false)

import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import './swiss-three.mjs'
import {loadTerrain} from '../huttwil/terrain.js'
import {loadWays,sidewalks} from '../huttwil/ways.js'
import {ground} from '../huttwil/ground.js'
import {churchPoint,hotelPoint,hotelFloor,cornerPoint} from '../huttwil/sidewalks.js'
import {bridgeRails} from '../huttwil/crossings.js'
import {footrails} from '../huttwil/footbridges.js'
import {underpass,trackLevel} from '../huttwil/langenthal.js'
import {parkRails,stairPoint} from '../huttwil/oberdorfwege.js'
import {embedded} from '../huttwil/bahnuebergaenge.js'
import {roadMargins} from '../huttwil/residentialways.js'

const fetchBefore=globalThis.fetch
globalThis.fetch=async url=>new Response(await readFile(url))
const [{height},ways]=await Promise.all([loadTerrain(),loadWays()])
globalThis.fetch=fetchBefore
const walk=sidewalks(ways,height)
const lift=(x,z)=>walk.height(x,z)-walk.base(x,z)
const root=new THREE.Group()
const material=()=>new THREE.MeshBasicMaterial({side:THREE.DoubleSide})
const update=walk.draw({root,material,THREE})
const vertical=new THREE.Vector3(0,-1,0)
function check(x,z,tolerance=.025){
  const ray=new THREE.Raycaster(new THREE.Vector3(x,100,z),vertical)
  const hit=ray.intersectObjects(root.children,true)[0]
  assert(hit,'Fehlende Oberfläche bei '+x+'/'+z)
  assert(Math.abs(hit.point.y-walk.height(x,z))<tolerance,'Gehhöhe ungleich 3D-Fläche bei '+x+'/'+z)
  return hit.object.name
}

update(-345,-217)
assert.equal(lift(-350,-220),0)
assert(lift(-340,-213)>.09,'Erhöhtes Trottoir')
assert(lift(-351,-215)>.01&&lift(-351,-215)<.03,'Abgesenkter Fussgängerstreifen')
for(const [x,z] of [[-351,-215],[-340,-213],[-349.7,-226],[-359,-222.2]])check(x,z)
const floor=ground([],walk.height,walk.passable)
const person={x:-351,z:-214.5}
floor.walk(person,2,-12)
assert(Math.abs(person.z+226.5)<.001,'Querung am Bahnhof')

// Der Platz vor Bahnhofstrasse 42 schliesst ohne die frühere Rampe an.
assert(walk.base(-309,-224)<-.85)
for(let x=-317;x<-307;x+=.25){
 assert(Math.abs(walk.base(x,-224)-walk.base(x+.25,-224))<.05)
}
// Die blauen Parkplätze lagen vorher auf dem erhöhten Trottoir.
update(-198,-194)
for(const [x,z] of [[-198,-194],[-195,-193.3],[-192,-193]]){
 assert.equal(ways.cover(x,z),'parking')
 assert.equal(lift(x,z),0)
}
update(-130,-190)
// Vom Laden bis zum Trottoir an der Bahnhofstrasse muss derselbe Belag
// erhalten bleiben. Früher lag dort ein Grünstreifen vor der Auslage.
for(let z=-191;z<-186;z+=.4){
  assert(lift(-116,z)>.09)
  check(-116,z)
}

update(150,-170)
// Der Zugang in der Westfassade und die Vorstufe der Marktgasse sind
// waagrecht. Auf der Strasse davor soll es keine Geländesprünge geben.
for(const [x,z] of [[138,-169.9],[143,-168.4],[151,-165.6],[130.6,-166.5]]){
  assert.equal(walk.height(x,z),6.47)
  check(x,z)
}
let last=walk.height(133,-174.9)
for(let x=133;x<154;x+=.2){
  const z=-174.9+(x-133)*.366,y=walk.height(x,z)
  assert(Math.abs(y-last)<.04)
  assert(lift(x,z)>.08)
  last=y
  if(Math.abs(x-Math.round(x))<.00001)check(x,z)
}
const p={x:133.49-.9397*3.7+.342,z:-170.92-.342*3.7-.9397}
const target={x:p.x+.9397*3.2,z:p.z+.342*3.2}
floor.walk(p,.9397*3.2,.342*3.2)
assert(Math.hypot(p.x-target.x,p.z-target.z)<.01,'Aufgang zum Stadthaus')
assert.equal(walk.height(p.x,p.z),6.47)

// Die Hotelstufen dürfen das Quergefälle des Trottoirs nicht verziehen.
for(let i=0;i<22;i++){
 const y=walk.height(...hotelPoint(i,2.65))
 assert(Math.abs(y-walk.height(...hotelPoint(i,3.45)))<.065,'Quergefälle beim Hotel')
}
for(let j=0;j<5;j++){
 const [x,z]=hotelPoint(2.51,1.165+j*.29)
 assert(Math.abs(walk.height(x,z)-(hotelFloor-.158*j))<.002)
 check(x,z)
}
update(210,-158)
for(const [v,y] of [[1.5,7.419],[1.95,7.271],[2.25,7.124]]){
  const point=hotelPoint(27,v)
  assert.equal(walk.height(...point),y)
  check(...point)
}
for(const v of [1.9,2.23])check(133.49+.9397*30+.342*v,-170.92+.342*30-.9397*v)
for(let i=0;i<4;i++){
  const d=-1.595-.35*i
  for(const point of [cornerPoint(d,4),cornerPoint(4.52,d)]){
    assert(Math.abs(walk.height(...point)-(8.365-.153*(i+1)))<.002,'Ecktreppe Marktgasse 12')
    check(...point)
  }
}
for(const point of [cornerPoint(-.92,4),cornerPoint(4.52,-.91)]){
  assert.equal(walk.height(...point),8.365)
  check(...point)
}
for(const u of [1.25,26.42]){
  let y=walk.height(...churchPoint(u,-.17))
  for(let i=0;i<=8;i++){
    const [x,z]=churchPoint(u,(i+.5)*.345),h=walk.height(x,z)
    assert(h-y>.08&&h-y<.215,'Absatz am Kirchhof')
    check(x,z)
    y=h
  }
  assert.equal(y,8.84)
}
for(const group of root.children)for(const mesh of group.children)
  assert(mesh.geometry.attributes.position.array.every(Number.isFinite))

// Oberdorfstrasse, Hofmattstrasse und ihre Zufahrten. Die Gehprobe
// trifft auch zwischen zwei Rasterpunkten die Neigung der Absenkung.
update(195,-42)
// Von der Friedhofweg-Einfahrt Richtung Schule. Die höhere Hausparzelle
// schlug hier mit bis zu 47 cm Höhenunterschied quer zum Trottoir durch.
for(let i=1;i<23;i++){
  const x=236.96-17.41*i/24,z=-77.51+16.16*i/24
  const profile=t=>walk.base(x+.6803*t,z+.7329*t)
  assert(Math.abs(profile(1.42)-profile(0))<.055,'Quergefälle Oberdorfstrasse')
  if(i%6===0)check(x+.68,z+.733,.0001)
}
assert(lift(195,-42.7)<.025&&lift(195,-42.7)>.01)
assert(lift(196.68,15.27)>.08)
check(196.68,15.27,.0001)
update(52,-93)
assert.equal(ways.cover(52.08,-94.12),'yard')
assert(lift(51.84,-92.54)>.025&&lift(51.84,-92.54)<.045)
assert(lift(52.02,-93.75)>.01&&lift(52.02,-93.75)<.03)
for(const [x,z] of [[51.84,-92.54],[51.92,-93.06],[51.98,-93.45],[52.02,-93.75]])check(x,z,.0001)

// Bei diesen gemeinsamen Flächenkanten weicht der separate Linienexport
// um 1 cm ab. Der fehlende Randstein hinterliess früher lange Lücken.
for(const [x,z] of [[-261.66,-122.42],[-623.38,-94.52],[670.79,-134.52]]){
  update(x,z)
  assert.equal(ways.cover(x,z),'walk')
  assert.equal(check(x,z),'Trottoir walk lip')
}

// Auf den Brücken stimmen Fahrbahn und Gehweg mit dem Längsprofil der
// Oberflächenpunkte überein. Kein Sprung bis auf die Bachsohle.
for(const [x,z,dx,dz,y] of [
  [291.2,-201,.0642,-.9979,.74],[-36.5,-338.1,-.1956,.9807,-6.45],
  [-722.7,-505.2,.4234,-.9059,-18.56],[704.7,7.8,-.5092,.8607,7.36],
  [-1436.6,-1138.1,-.6411,-.7674,-38.40],[-1678.9,505.7,.52,.8541,2.01]
]){
  assert(Math.abs(walk.base(x,z)-y)<.05)
  const profile=t=>walk.base(x+dx*t,z+dz*t)
  for(let t=-10;t<10;t+=.25)assert(Math.abs(profile(t)-profile(t+.25))<.055)
}
update(-33,-338)
assert(lift(-33,-338)>.09)
check(-33,-338,.0001)
const kit={wire(...args){assert(args.slice(0,7).every(Number.isFinite))}}
bridgeRails({kit,ground:floor},walk.base)
assert(floor.occupied(288.1,-200)&&floor.occupied(294.9,-200))
const bridge={x:291.4,z:-207}
floor.walk(bridge,0,12)
assert(Math.abs(bridge.z+195)<.001,'Fahrbahn der Staldenbrücke frei')

// Neue Bachstege, Treppe mit abzweigender Rampe sowie der Abgang
// an der Schultheissenstrasse. Auch leicht neben der Mitte bleibt die
// Spielfigur zwischen den Handläufen und über dem Bachbett.
footrails({kit,ground:floor})
for(const [x,z,u,v,l,r] of [
  [142.315,-247.705,144.32,-251.14,-2,9],
  [411.17,-200.74,412.9,-205.04,-2,10],
  [-159.05,-358.38,-160.07,-368.965,-1,13],
  [-158.52,-365.21,-153.26,-371.56,-.58,10],
  [-209.485,-240.225,-204.245,-240.085,-1,6.5]
]){
  update(x,z)
  const len=Math.hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len
  const point=(t,d)=>[x+t*dx-d*dz,z+t*dz+d*dx]
  for(const d of [-.2,0,.2]){
    const [a,b]=point(l,d),[toX,toZ]=point(r,d),visitor={x:a,z:b}
    floor.walk(visitor,toX-a,toZ-b)
    assert(Math.hypot(visitor.x-toX,visitor.z-toZ)<.01,'Freier Weg am Geländer')
    for(let t=l;t<r;t+=.08)
      assert(Math.abs(walk.height(...point(t,d))-walk.height(...point(t+.08,d)))<.18,'Uferanschluss')
  }
  if(x< -200){
    for(let i=0;i<16;i++){
      const p=point(len*(i+.5)/16,0)
      assert.equal(check(...p),'Trottoir stone top')
      assert(Math.abs(walk.height(...p)-(.816-(i+.5)*2.386/16))<.001)
    }
  }else assert.equal(check(...point(len*.46,0)),'Trottoir deck top')
}

// An der Spitalstrasse, beim Dornackerweg und an den beiden Hangstrassen
// muss die abgesenkte Bordhöhe auch auf der sichtbaren Fläche stimmen.
for(const [x,z] of [
  [-32.55,-266.30],[-157.47,-278.96],[-294.08,-337.63],[320.97,-111.47],
  [545.97,-34.73],[215.15,71.68],[-7.56,-468.55],[-206.17,-469.54],
  [-126.36,34.44],[-125.51,29.50],[-238.46,-186.05],[-262.21,-119.57],
  [.44,-525.69],[-325.13,-583.30],[-351.29,-668.47],[-352.80,-689.84],
  [-674.34,-513.69],[-449.86,-264.75],[-961.81,-447.63],[-1008.9,184.94],
  [-1389.03,510.24],[708.38,-592.27],[827.49,-497.62],[996.42,-407.61]
]){
  update(x,z)
  assert(Math.abs(lift(x,z)-.014)<.001,'Anschluss an der Einmündung')
  check(x,z)
}

// Unter der Bahn bleiben die Platten begehbar. Auf den drei
// Querungen der Gleise liegen die Schienen im Belag.
const structures={kit:{...kit,box(...args){assert(args.slice(0,7).every(Number.isFinite))}},ground:floor}
underpass(structures)
parkRails(structures)
function traverse([x,z],[u,v],limit){
  const p={x,z}
  floor.walk(p,u-x,v-z)
  assert(Math.hypot(p.x-u,p.z-v)<.001,'Weg versperrt '+x+'/'+z)
  const n=Math.ceil(Math.hypot(u-x,v-z)/.11)
  let last=walk.height(x,z)
  for(let i=1;i<=n;i++){
    const y=walk.height(x+(u-x)*i/n,z+(v-z)*i/n)
    assert(Math.abs(y-last)<limit,'Höhenversatz '+x+'/'+z+' → '+u+'/'+v)
    last=y
  }
}
update(-818,-360)
const portal=(s,d)=>[-817.98+s*.89778+d*.44046,-360.13+s*.44046-d*.89778]
for(const w of [-.24,0,.24]){
  traverse(portal(-26,-1.4+w),portal(w,-1.4+w),.1)
  traverse(portal(w,-1.4+w),portal(w,12),.1)
}
for(const [s,d] of [[-19,-1.35],[-6,-1.4],[.1,2],[0,7.4]]){
  assert.equal(check(...portal(s,d)),'Trottoir concrete top')
}
const crossing=portal(0,2.07)
assert(trackLevel(walk.base,...crossing)-walk.height(...crossing)>3.45)
assert(floor.occupied(...portal(-13,-2.53)))
traverse(portal(-30,-4),portal(4,-4),.075)
for(const p of [[-456.6,-254.3],[-456.4,-256.7],[-456.7,-250.4],[-456,-261],
                [-484.5,-245.7],[735,-119.3]])assert.equal(embedded(...p),1)
for(const p of [[-465,-254.3],[-520,-260],[726,-117]])assert.equal(embedded(...p),0)

// Oberdorf. Weder der Rost an der Parkplatzeinfahrt noch die seitlichen
// Handläufe dürfen den Durchgang blockieren.
update(216,14)
for(let i=0;i<18;i++){
  const p=stairPoint((i+.5)*.297,0)
  assert.equal(check(...p),'Trottoir stone top')
  assert(Math.abs(walk.height(...p)-(15.765+.165*(i+1)))<.0001)
}
for(const w of [-.23,0,.23])traverse(stairPoint(-1.4,w),stairPoint(6.95,w),.17)
for(const x of [217.8,219,220,223])traverse([x,76],[x,64],.023)
assert.equal(check(220.97,71.47),'Trottoir Rinne drain')
traverse([-66.61,-532.54],[-65.41,-536.54],.105)
traverse([-63.5,-537.44],[-56.14,-546.55],.105)

// Niedrige Einfassungen an Gärten und flache Rinnen vor Hofeinfahrten.
const margins=roadMargins(ways)
assert.equal(new Set(margins.map(m=>m.name)).size,32)
let length=0,driveways=0,steep=0,shoulder=0
const samples=new Set()
for(const {x,z,u,v,drive,verge,name} of margins){
  const size=Math.hypot(u-x,v-z),dx=(u-x)/size,dz=(v-z)/size
  const profile=t=>walk.base((x+u)/2+t*dz,(z+v)/2-t*dx)
  if(Math.abs(profile(1.32)-profile(0))>.176)steep+=size
  length+=size
  if(verge){shoulder+=size;continue}
  if(drive)driveways+=size
  if(samples.has(name)||size<.66)continue
  const a=x+.22*dx+.15*dz,b=z+.22*dz-.15*dx
  if(ways.cover(a,b)!=='road')continue
  update(a,b)
  assert.equal(check(a,b),'Trottoir Rinne gutter')
  samples.add(name)
}
assert(length-shoulder>12500&&driveways>5500&&shoulder>5200)
assert.equal(samples.size,32)
assert(steep<50,'Quergefälle an Quartierstrassen')
update(-3150,-2350)
assert.equal(root.children.length,0,'Nicht mehr benötigte Trottoirgruppen entfernt')
console.log('Huttwil · Trottoirs, Absenkungen, Stadthaus-Stufen und Gehhöhen OK')

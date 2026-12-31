import {luzernBau,schienenLuecke} from '../huttwil/luzernbruecke.js'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import './swiss-three.mjs'
import {puPunkt} from '../huttwil/puost.js'
import {loadTerrain} from '../huttwil/terrain.js'
import {loadWays,sidewalks} from '../huttwil/ways.js'
import {stufen,absenkungen} from '../huttwil/ausfallstrassen.js'
import {bernStufen} from '../huttwil/bernstrasse.js'
import {luzernStufen} from '../huttwil/luzernstrasse.js'
import {luzernOstStufen} from '../huttwil/luzernost.js'
import {ground} from '../huttwil/ground.js'
import {churchPoint,hotelPoint,hotelFloor,cornerPoint} from '../huttwil/sidewalks.js'
import {ahornRails,atAhorn} from '../huttwil/ahorn.js'
import {bridgeRails} from '../huttwil/crossings.js'
import {holzplatz,atHolzplatz,durchlaesse,siloballen} from '../huttwil/waldwege.js'
import {lochwehr} from '../huttwil/lochwehr.js'
import {atWestbruecke,westRails} from '../huttwil/westbruecken.js'
import {atBaechPark,paintBaechPark} from '../huttwil/baechpark.js'
import {ostRails,atOststeg} from '../huttwil/oststeg.js'
import {footrails} from '../huttwil/footbridges.js'
import {underpass,trackLevel} from '../huttwil/langenthal.js'
import {parkRails,stairPoint} from '../huttwil/oberdorfwege.js'
import {embedded} from '../huttwil/bahnuebergaenge.js'
import {paintTrails} from '../huttwil/hangwege.js'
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

// Drei AV-Pfade schliessen direkt an eine Trottoirhinterkante an.
// Dieselbe Absenkung im gerenderten Profil und beim Gehen in beide Richtungen.
for(const [x,z,dx,dz] of [[77.868,-216.776,.536,-.844],[-1443.932,1355.897,1,-.25],[-1494.285,932.765,1,.021]]){
  update(x,z)
  assert.equal(ways.cover(x,z),'walk')
  assert.equal(ways.cover(x+.5*dx,z+.5*dz),'path')
  assert(lift(x,z)>.006&&lift(x,z)<.012,'Zu hohe Kante zum Fussweg bei '+x+' / '+z)
  check(x,z,.0001)
  const walker={x:x-.5*dx,z:z-.5*dz}
  for(const dir of [1,-1]){
    floor.walk(walker,dir*dx,dir*dz)
    assert(Math.hypot(walker.x-x-dir*.5*dx,walker.z-z-dir*.5*dz)<.001,'Anschluss an Fussweg')
  }
}
update(-345,-217)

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
// Ein- und Ausfahrt der Garage und der Centralgarage ohne hohe Bordkante.
for(const [x,z] of [[-142,-179],[-134,-179],[-448.27,-134.82],[-451.96,-131.44]]){
 update(x,z)
 assert.equal(ways.cover(x,z),'walk','Trottoirkante bei '+x+' / '+z)
 assert(lift(x,z)>.008&&lift(x,z)<.04,'Absenkung bei '+x+' / '+z)
 check(x,z)
}
// Vorplätze an den vier Ausfallstrassen. Den Belag auch an den
// Rändern prüfen, damit die Böschung keine halbe Trittstufe verschluckt.
{
 let slabs=0
 const pruefeStufe=(p,kind,level)=>{
   // Auch den Sechseck-Grundriss der Ladentreppe an der Nr. 13a
   // prüfen. Bei den konvexen Tritten liegt der Schwerpunkt im Inneren.
   let x=0,z=0
   for(let i=0;i<p.length;i+=2){x+=p[i]*2/p.length;z+=p[i+1]*2/p.length}
   update(x,z)
   assert.equal(check(x,z),'Trottoir stone top')
   for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)for(const a of [.12,.5,.88]){
     const u=x+.8*(p[i]+a*(p[j]-p[i])-x),v=z+.8*(p[i+1]+a*(p[j+1]-p[i+1])-z)
     assert(Math.abs(walk.height(u,v)-level(u,v))<.01,'Verdeckte Stufe bei '+u+' / '+v)
   }
   slabs++
 }
 for(const flight of [bernStufen,luzernStufen,luzernOstStufen])flight(pruefeStufe)
 assert.equal(slabs,74)
 slabs=0
 stufen(pruefeStufe)
 assert.equal(slabs,158)
 // Die Achsen liegen an der Asphaltkante. Das um 75 cm versetzte
 // Messlot muss auf der tatsächlich abgesenkten Gehwegseite landen.
 assert.equal(absenkungen.length,27)
 for(const [a,b,c,d] of absenkungen){
   const k=.75/Math.hypot(c-a,d-b)
   const punkt=[-1,1].map(i=>[(a+c)/2-i*k*(d-b),(b+d)/2+i*k*(c-a)])
     .find(([x,z])=>ways.cover(x,z)==='walk')
   assert(punkt,'Gehweg fehlt bei '+a+'/'+b)
   const [x,z]=punkt
   update(x,z)
   assert(lift(x,z)>.008&&lift(x,z)<.03,'Bordstein vor der Einfahrt '+a+'/'+b)
   check(x,z)
 }
 // An den vier Hanggaragentoren darf keine Böschung vor der Schwelle stehen.
 for(const [x,z,a,w,n] of [[905.98,-191.11,.21,4.013,1],[929.19,-194.74,.227,3.734,3]]){
   for(let i=0;i<n;i++){
     const u=(i+.5)*w
     const y=v=>walk.height(x+Math.cos(a)*u+Math.sin(a)*v,z-Math.sin(a)*u+Math.cos(a)*v)
     for(const v of [.21,.64,1.05])assert(Math.abs(y(v)-y(.05))<.17,'Vorplatz an der Luzernstrasse 57')
   }
 }
}
for(const [x,z] of [[-527.9,-113.14],[-508.25,-114.62],[-568.29,-107.22],[-1304.17,402.14],
 [-1328.21,437.87],[-1370.39,477.5],[-1400.29,505.74],[376.94,-129.22],[401.21,-145.06],
 [591.97,-134.4],[674.39,-142.65],[697.68,-138.7],[766.47,-151.28],[852.29,-167.32],
 [852.96,-175.94],[872.35,-179.57],[888.6,-182.52],[895.94,-184.01],[908.67,-186.37],
 [933.4,-191.06],[1032.91,-219.58],[1083.86,-241.28],[1097.05,-246.92],[1119.39,-256.44]]){
  update(x,z)
  assert.equal(ways.cover(x,z),'walk')
  assert(lift(x,z)>.008&&lift(x,z)<.03,'Trottoirabsenkung bei '+x+' / '+z)
  check(x,z)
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
  [889.3,254.6,.916,-.401,14.13],
  [291.2,-201,.0642,-.9979,.74],[-36.5,-338.1,-.1956,.9807,-6.45],
  [-722.7,-505.2,.4234,-.9059,-18.56],[704.7,7.8,-.5092,.8607,7.36],
  [-1436.6,-1138.1,-.6411,-.7674,-38.53],[-1678.9,505.7,.52,.8541,2.01]
]){
  const deck=atWestbruecke(x,z)?walk.height:walk.base
  assert(Math.abs(deck(x,z)-y)<.05)
  const profile=t=>deck(x+dx*t,z+dz*t)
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

// Der Boden der PU Ost bleibt unter dem Schotterbett. Die Messung
// prüft die echte Dreiecksfläche und den Höhenverlauf der drei Gleise.
update(-183,-250)
for(const d of [3.89,11.19,15.76]){
 let last
 for(let i=-80;i<=80;i++){
   const [x,z]=puPunkt(i/10,d),h=trackLevel(walk.base,x,z)
   assert(Math.abs(h+2.395)<.002)
   if(last!==undefined)assert(Math.abs(h-last)<.002)
   last=h
   if(Math.abs(i)<=19){
     assert(walk.height(x,z)<h-3.86)
     if(i%8===0)assert.equal(check(x,z),'Trottoir tunnel top')
   }
 }
}
for(const [end,d,n] of [[-2.24,20.76,30],[-3.29,7.67,34]]){
 const levels=new Set()
 for(let i=0;i<400;i++){
   const [x,z]=puPunkt(-14.24+(14.24+end)*(i+.5)/400,d)
   levels.add(walk.height(x,z).toFixed(3))
   if(i%33===5)assert.equal(check(x,z),'Trottoir betontritt top')
 }
 assert.equal(levels.size,n+1,'Stufen und Zwischenpodest')
}
for(const pos of [[19,20.16],[35.5,21.76],[13.9,24.22],[0,-6.47],[0,-14]]){
 const [x,z]=puPunkt(...pos)
 update(x,z)
 check(x,z)
}

// An der Spitalstrasse, beim Dornackerweg und an den beiden Hangstrassen
// muss die abgesenkte Bordhöhe auch auf der sichtbaren Fläche stimmen.
for(const [x,z] of [
  [-32.55,-266.30],[-157.47,-278.96],[-294.08,-337.63],[320.97,-111.47],
  [545.97,-34.73],[215.15,71.68],[-7.56,-468.55],[-206.17,-469.54],
  [-126.36,34.44],[-125.51,29.50],[-238.46,-186.05],[-262.21,-119.57],
  [.44,-525.69],[-325.13,-583.30],[-351.29,-668.47],[-352.80,-689.84],
  [-674.34,-513.69],[-449.86,-264.75],[-961.81,-447.63],[-1008.9,184.94],
  [-1389.03,510.24],[708.38,-592.27],[827.49,-497.62],[996.42,-407.61],
  [789.55,251.89],[961.56,-197.29],[971.17,-199.35],[1008.19,-408.08],
  [1041.57,-384.48],[1011.78,-405.48],[1046.27,-381.31],[1017.13,157.31],
  [801.86,-528.30],
  [1299.91,-449.63],[1319.23,-496.78],[1193.75,-556.49],[1146.14,-439.02],
  [-933.23,-411.15],[-727.04,-289.78],[-1117.96,-92.75],[-1004.03,-211.82],
  [-992.33,-215.51],[-866.52,-257.46],[-755.26,-276.66],[-1046.48,-15.63],
  [-1061.38,-19.32],[-1110.64,-90.43],[1145.12,-436.56],[1152.92,-304.94],
  [1101.58,-344.10],[1296.74,-442.13],[-853.73,-259.01],[-758.37,-276.09],
  [-1292.87,304.81],[-1309.84,266.71],[-1091.12,-42.45],
  [-1075.53,-23.08],[-1301.83,295.48],[-1004.02,170.08],
  [-1047.34,-1.05],[-1042.54,12.05],[-1047.88,25.58]
]){
  update(x,z)
  assert(Math.abs(lift(x,z)-.014)<.001,'Anschluss an der Einmündung')
  check(x,z)
}

// Unter der Bahn bleiben die Platten begehbar. Auf den drei
// Querungen der Gleise liegen die Schienen im Belag.
function solid(...args){
  assert(args.slice(0,7).every(Number.isFinite))
  assert(args.slice(3,6).every(d=>d>0),'Volumen ohne Dicke')
}
const structures={kit:{...kit,box:solid,cyl:solid,ell:solid},ground:floor}
underpass(structures)
parkRails(structures)
ahornRails(structures,walk.base)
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
// Zwischen der Brückenstrasse und dem Gewerbequartier liegt der
// Fussgängersteg deutlich über der eigentlichen Bahnebene.
ostRails(structures)
update(1189,-249)
{
  const p=(u,v)=>[1185.93+.289093*u-.957301*v,-258.95+.957301*u+.289093*v]
  for(const v of [-.8,0,.8]){
    traverse(p(-2,v),p(24.54,v),.062)
    traverse(p(24.54,v),p(-2,v),.062)
    for(const u of [1,6,10.8,15,20]){
      assert.equal(check(...p(u,v)),'Trottoir deck top')
      assert(atOststeg(...p(u,v)))
    }
  }
  assert(lift(...p(10.77,0))>6)
  for(const v of [-1.44,1.44])assert(floor.occupied(...p(10.77,v)))
  // Wartebereich, Bank und Einstieg am Busperron
  assert.equal(check(1174,-292.87),'Trottoir concrete top')
  assert(floor.occupied(1174,-293.78))
  assert(atOststeg(1174,-293.78))
  traverse([1174,-288],[1174,-293.09],.175)
}
// Die Luzernstrasse quert die Bahn schräg. Ein getrennter Steg
// verläuft neben der südlichen Brüstung.
{
 luzernBau({...structures,height:walk.height,kit:{...structures.kit,stamp:()=>[],poster(){}}})
 const p=(x,v)=>[x,-261.1+(x-1189.43)*7.61/51.43+v]
 for(const v of [-5.7,-3.7,-1.5,.43,.61,.78]){
   const a=p(1188.6,v),b=p(v>0?1241.6:1263,v)
   traverse(a,b,.087)
   traverse(b,a,.087)
   for(let x=1191;x<1240;x+=1.45)
     assert.equal(check(...p(x,v)),v>0?'Trottoir betonsteg top':'Trottoir asphalt top')
 }
 const [x,z,u,v]=schienenLuecke
 for(let i=0;i<=30;i++){
   const a=x+(u-x)*i/30,b=z+(v-z)*i/30
   assert(walk.height(a,b)-trackLevel(walk.base,a,b)>5.9,'Fahrbahn über dem Gleis')
 }
 for(const v of [-7.84,-.155,1.135])assert(floor.occupied(...p(1222,v)))
}
// Bäch und Huttwilwald liegen über der Bahn, die übrigen sechs
// Brücken über den Bächen. Die Fahrbahn
// folgt der Oberflächenmessung, das Gerinne bleibt unter dem Bauwerk.
westRails(structures)
for(const [x,z,u,v,l,r,half,level,gap,path] of [
  [-1348.69,174.71,-1341.68,193.22,-1.8,21.37,1.903,-3.20,5.5],
  [-1685.24,495.395,-1678.57,506.51,-8.75,15.82,2.237,2.15,5.5],
  [-1437.205,-1138.47,-1432.575,-1133.55,-2.4,13.44,2.019,-38.56,4],
  [-1236.275,-288.585,-1230.735,-283.81,-1.88,9.68,2.744,-26.98,2.5],
  [-1364.97,-733.655,-1359.545,-733.745,-2.41,7.48,2.211,-35.50,3,true],
  [-1581.53,-17.88,-1577.61,-18.245,-2.93,7.46,2.06,-19.65,1.8],
  [-1478.63,-99.375,-1477.045,-104.415,-1.76,7.03,1.697,-22.10,2.45],
  [-1695.58,104.92,-1691.745,105.505,-1.52,5.19,2.035,-18.89,.9,true]
]){
  const d=Math.hypot(u-x,v-z),dx=(u-x)/d,dz=(v-z)/d
  const p=(s,t)=>[x+dx*s-dz*t,z+dz*s+dx*t]
  const mid=p(d*.5,0)
  update(...mid)
  assert(atWestbruecke(...mid))
  assert(Math.abs(walk.height(...mid)-level)<.045)
  assert(lift(...mid)>gap,'Freiraum unter Brückendeck')
  assert.equal(check(...mid),path?'Trottoir forestpath top':'Trottoir asphalt top')
  for(const side of [-1,1])assert(floor.occupied(...p(d*.5,side*(half-.13))))
  for(const t of [-1.05,-.82,0,.82,1.05]){
    traverse(p(l-1,t),p(r+1,t),.045)
    traverse(p(r+1,t),p(l-1,t),.045)
  }
}
assert.equal(embedded(-1580.404,369.575),1)
assert.equal(embedded(-1584.53,374.05),0)
traverse([-1581.43,367.45],[-1579.34,371.78],.055)

// Die Rohrmündungen stehen an den Ufern, abseits der Fahrspur.
durchlaesse(structures,walk.base)
for(const [x,z] of [
  [1470.86,-1543.32],[1473.23,-1536.71],[1568.96,-1474.49],[1581.22,-1466.98],
  [1452.64,-1189.9],[1468.36,-1198.5],[1730.85,165.27],[1737.49,164.57]
])assert(floor.occupied(x,z))
traverse([1460.72,-1199.92],[1460.04,-1188.07],.095)
traverse([1466.95,-1539.10],[1475.87,-1539.48],.093)
traverse([1568.72,-1479.93],[1583.46,-1468.95],.125)
holzplatz(structures,walk.base)
assert(floor.occupied(1725,144.21)&&atHolzplatz(1725,144.21))
assert(!atHolzplatz(1725,152.76))
assert(floor.occupied(-1658,222.5)&&atHolzplatz(-1658,222.5))
assert(!atHolzplatz(-1652.5,222.5))
traverse([-1649.96,210.05],[-1651,217.84],.07)
traverse([-1651,217.84],[-1655.07,230.84],.07)
traverse([1712.01,142.72],[1723.66,152.14],.079)
traverse([1723.66,152.14],[1730.32,155.28],.079)
traverse([1730.32,155.28],[1768.4,154.81],.079)
siloballen(structures,walk.base)
assert(floor.occupied(1106.31,-1614.43))
assert(floor.occupied(1130.81,-1614.04))
assert.equal(ways.cover(1122,-1612),'yard')
traverse([1122,-1629.7],[1122,-1603.61],.074)

// Auf der Nord- und Südrampe des tiefer gelegenen Hofs bleibt ein
// stetiger Anstieg. Die Hauptstrasse dazwischen behält ihr Niveau.
traverse([-1061.66,-744],[-1053.44,-707],.055)
traverse([-1066.16,-723.14],[-1054.12,-707.34],.055)
assert(walk.height(-1057.43,-724)-walk.height(-1068.14,-724)>2.1)
// Die zwei Geländer der Brücke an der Rüttistaldenstrasse bleiben
// neben den Fahrspuren. Auch der Übergang auf beiden Seiten ist stetig.
const ruetti=(s,d)=>[889.3+.916*s+.401*d,254.6-.401*s+.916*d]
for(const d of [-1.8,0,1.8])traverse(ruetti(-8,d),ruetti(8,d),.048)
assert(floor.occupied(886.54,252.44)&&floor.occupied(891.99,256.96))

// Ahornweg. Von der Fahrbahn bis ins obere Podest sind beide Läufe
// mit Zwischenpodest auch neben der Mittelachse in beide Richtungen frei.
update(898,-518)
for(const [x,z,u,v,count] of [
  [869.267,-526.846,870.324,-533.592,25],[886.194,-522.760,887.354,-530.368,23],
  [897.277,-519.600,898.501,-527.438,23],[929.605,-514.625,930.851,-523.269,26],
  [862.815,-509.60,864.068,-518.30,28]
]){
  const length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length
  const p=(s,d)=>[x+s*dx-d*dz,z+s*dz+d*dx]
  for(const d of [-.12,0,.12]){
    const start=count===28?-.8:-2
    traverse(p(start,d),p(length+1.15,d),.18)
    traverse(p(length+1.15,d),p(start,d),.18)
  }
  let steps=0
  for(let s=0;s<length;s+=.06){
    assert(atAhorn(...p(s,0),.55))
    if(walk.height(...p(s,0))-walk.height(...p(s-.06,0))>.14){
      assert.equal(check(...p(s+.105,0),.0001),'Trottoir stone top')
      steps++
    }
  }
  assert.equal(steps,count)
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

// Keine Stufen vom Fahrbahnzentrum zur Vorderkante der Tiefgaragen
// oder durch die Ecke des Wendeplatzes.
for(const [x,z,dx,dz] of [
  [866.6,-525.8,.15,-.99],[965.9,-517.1,-.14,-.99],[994.5,-526,-.49,-.87],
  [1037.4,-559.2,-.64,-.77],[1053.6,-558.8,.62,.79]
]){
  assert(Math.abs(walk.base(x,z)-walk.base(x-dx*1.32,z-dz*1.32))<.09)
}

// Die Grasnarbe in Ettishäusern folgt den AV-Rändern, selbst in der
// nördlichen Kurve. Der anschliessende Waldweg bleibt schmal.
{
  let line,gravel,forest,grass
  const canvas={
    beginPath(){line=[]},moveTo(x,z){line.push([x,z])},lineTo(x,z){line.push([x,z])},
    stroke(){if(this.lineWidth>2.5)gravel=line;else if(this.lineWidth<.6)forest=line},
    fill(){grass=line}
  }
  paintTrails(canvas,600,-2200,640)
  assert(gravel.length>=48&&forest.length>=8&&grass.length===2*gravel.length)
  for(let i=0;i<gravel.length;i++){
    const [x,z]=gravel[i]
    assert.equal(ways.cover(x,z),'road','AV-Feldweg bei '+x+'/'+z)
    const [a,b]=grass[i],[u,v]=grass.at(-1-i)
    assert(Math.hypot(a-u,b-v)<1&&Math.hypot(a+u-2*x,b+v-2*z)<.001)
  }
  assert(grassWidth(6)>.45&&grassWidth(20)===0)
  function grassWidth(i){
    const [a,b]=grass[i],[u,v]=grass.at(-1-i)
    return Math.hypot(a-u,b-v)
  }
  for(const point of forest.slice(1,-1))assert.equal(ways.cover(...point),'path')
}

// Die schmalen Feld- und Waldwege bleiben im AV-Streifen. Höhen
// und Querprofil auch auf der Böschung zwischen den Verzweigungen.
{
  const lines=[]
  let line
  paintTrails({
    beginPath(){line=[]},moveTo(x,z){line.push([x,z])},lineTo(x,z){line.push([x,z])},
    fill(){},stroke(){if(this.lineWidth<.55)lines.push(line)}
  },1080,-1710,704)
  assert.equal(lines.length,6)
  let distance=0
  for(const line of lines)for(let j=1;j<line.length;j++){
    const [x,z]=line[j-1],[u,v]=line[j],length=Math.hypot(u-x,v-z)
    const dx=(u-x)/length,dz=(v-z)/length
    distance+=length
    traverse([x,z],[u,v],.068)
    for(let s=.6;s<length-.55;s+=.4){
      const a=x+dx*s,b=z+dz*s
      assert.equal(ways.cover(a,b),'path','Weierhaus bei '+a+'/'+b)
      const y=t=>walk.base(a+t*dz,b-t*dx)
      assert(Math.abs(y(.43)-y(-.43))<.22,'Pfad am Hang')
    }
  }
  assert(distance>1490)
}

// Die vier Verbindungen Richtung Widisberg, Fiechtenberg und Wald.
// Hier wird auch abseits der Hauptstrasse die ganze Linie begangen.
{
  const paths=[]
  let line
  const canvas={
    beginPath(){line=[]},moveTo(x,z){line.push([x,z])},lineTo(x,z){line.push([x,z])},
    fill(){},stroke(){if(this.lineWidth<.55)paths.push(line)}
  }
  for(const [x,z] of [[-1889,-760],[-1610,565],[-1810,159],[-2185,212]]){
    paintTrails(canvas,x,z,71)
  }
  assert.equal(paths.length,4)
  let distance=0
  for(const path of paths)for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i]
    distance+=Math.hypot(u-x,v-z)
    assert.equal(ways.cover((x+u)*.5,(z+v)*.5),'path')
    traverse([x,z],[u,v],.081)
  }
  assert(distance>1295)
  let grass
  paintTrails({...canvas,fill(){grass=line}},-1530,-830,44)
  assert(grass.length>40)
  for(let j=0;j<grass.length/2;j++){
    const [x,z]=grass[j],[u,v]=grass.at(-1-j)
    assert.equal(ways.cover((x+u)*.5,(z+v)*.5),'road')
  }
}

// Bäch. Die begrünten Stellplätze befinden sich beidseitig neben
// dem Strassenbelag. Der Unterbruch in der Wiese bleibt erhalten.
{
  let groups=0,angle,x,z
  paintBaechPark({
    save(){},restore(){},translate(a,b){x=a;z=b},rotate(r){angle=r},
    fillRect(u,t,w,h){
      if(w<3||h<3)return
      const a=x+(u+w/2)*Math.cos(angle)-(t+h/2)*Math.sin(angle)
      const b=z+(u+w/2)*Math.sin(angle)+(t+h/2)*Math.cos(angle)
      assert.notEqual(ways.cover(a,b),'road')
      assert(atBaechPark(a,b))
      groups++
    }
  },-1400,75,95)
  assert.equal(groups,5)
  assert(!atBaechPark(-1375.26,115.17))
}

// Die Schwelle am Lochmühleweg trennt Oberwasser und Kolk. Der
// stufenförmige Seitenkanal bleibt jenseits der Betonwand erhalten.
lochwehr(structures,walk.base)
{
  const p=(u,t)=>[-1284.86+.35136*u-.93624*t,-645.46+.93624*u+.35136*t]
  assert(walk.base(...p(23,2))-walk.base(...p(16,2))>2.5)
  assert(walk.base(...p(10,0))-walk.base(...p(10,3))>1.6)
  assert(floor.occupied(...p(10,-2)))
  assert(!walk.passable(...p(16,2)))
  assert(floor.valid(-1274.04,-632.44))
}

// Niedrige Einfassungen an Gärten und flache Rinnen vor Hofeinfahrten.
const margins=roadMargins(ways)
assert.equal(new Set(margins.map(m=>m.name)).size,80)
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
assert(length-shoulder>28600&&driveways>13200&&shoulder>29500)
assert.equal(samples.size,80)
assert(steep<50,'Quergefälle an Quartierstrassen')
update(-3150,-2350)
assert.equal(root.children.length,0,'Nicht mehr benötigte Trottoirgruppen entfernt')
console.log('Huttwil · Trottoirs, Absenkungen, Stadthaus-Stufen und Gehhöhen OK')

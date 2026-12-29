// 8.1 · Sicht- und Laufproben im unveränderten Werkhof, einschliesslich
// des Schutzes unter den Dachanschlüssen.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {werkhofStart} from '../werkhof.js'
import {werkhof,punkt,türbreite,hqHoehe} from '../werkhof-plan.js'
import {station} from '../werkhof-handel.js'
import {posten} from '../werkhof-schutz.js'
import {clear,move,stand,dist,wall} from '../space.js'
import {floorAt} from '../layout.js'

const s=werkhofStart(newGame(),31)
for(const [seite,p] of Object.entries(posten)){
 const tor=werkhof.hallentore.find(t=>t.x===p.x&&t.z===p.z)
 assert.equal(tor.w,türbreite[seite])
 assert.equal(p.b*2,tor.w)
 assert(tor.w>=(seite==='Nord'?5:4.2))
}
for(const [key,x] of [['pult',5.33],['schrank',-4.98]]){
 Object.assign(s.p,{x,y:hqHoehe,z:4,ground:true})
 assert.equal(station(s)?.key,key)
}
// Der Zehnmetergürtel ist auf Bodenhöhe frei, auch unter den Podesten
// und mit der breiteren Kollision des Korrektors.
let n=0
for(let x=-18;x<=18;x+=.25)for(let z=-9;z<=23;z+=.25){
 if(Math.abs(x)<8.75&&Math.abs(z-7)<6.75)continue
 assert.equal(floorAt(x,z,0,s),0)
 assert(stand(s,x,0,z,.46,2.14),JSON.stringify({x,z}))
 n++
}
// Alle Fenster am Boden lassen den Blick durch. Vor dem Bruch bleibt
// das Glas im Schussweg und die Betonbrüstung schützt in Bodennähe.
const glas=werkhof.solids.filter(b=>b.art==='glas')
assert.equal(glas.length,10)
for(const b of glas){
 const dx=b.w<b.d?Math.sign(b.x):0,dz=dx?0:Math.sign(b.z-7)
 const von={x:b.x-dx*.8,y:1.56,z:b.z-dz*.8}
 const bis={x:b.x+dx*10,y:1.56,z:b.z+dz*10}
 assert(clear(s,von,bis,.03,true),JSON.stringify(b))
 assert(!clear(s,von,bis))
 assert(!clear(s,{...von,y:.65},{...bis,y:.65},.03,true))
}
// Bei einer diagonalen Schussbahn nehmen die Pfosten den Treffer an.
// Die Eckscheiben dürfen sich im selben Punkt nicht überschneiden.
for(const x of [-1,1])for(const z of [-1,1]){
 const a={x:x*7,y:1.56,z:7+z*5},v={x:Math.SQRT1_2*x,y:0,z:Math.SQRT1_2*z}
 assert.equal(wall(s,a,v,4).body.art,'blende')
}
// Vom stehenden Anschlag aus muss die jeweilige Gasse über das
// Geländer sichtbar sein. Fünf Sichtproben auf laufende Bodenziele.
for(const [von,nach] of [
 [[-54,23,6.82],[-45,19,1.56]],[[17,-7,5.56],[5,-10,1.56]],[[-32,27,5.82],[-15,19,1.56]],
 [[0,2,5.82],[-4,-37,1.56]],[[0,12,5.82],[0,32,1.56]]
])assert(clear(s,punkt(von),punkt(nach)))
function strecke(punkte){
 for(const folge of [punkte,punkte.slice().reverse()]){
  const e=punkt(folge[0])
  for(const ziel of folge.slice(1).map(punkt)){
   const n=Math.ceil(dist(e,ziel)*10),dx=(ziel.x-e.x)/n,dz=(ziel.z-e.z)/n
   for(let j=0;j<n;j++)move(s,e,dx,dz,.46)
   assert(dist(e,ziel)<.01&&Math.abs(e.y-ziel.y)<.01,JSON.stringify({e,ziel}))
  }
 }
}
strecke([[-40,40],[-32,40],[-32,22]])
strecke([[-7,40],[-32,40],[-32,22]])
strecke([[6.7,-22],[6.7,2,4.26],[0,2,4.26],[0,12,4.26],[-6.5,12,4.26],[-6.5,35]])
strecke([[20.5,5],[20.5,-7,4],[17,-7,4]])
strecke([[-53,58],[-53,40,5.26],[-54,30,5.26],[-54,23,5.26]])
strecke([[-61,31,5.26],[-53,31,5.26],[-53,40,5.26],[-32,40,4.26],[-32,8,6.28]])
strecke([[-12.5,54],[-12.5,40,4.26],[-32,40,4.26],[-32,25,4.26]])
for(const [x,z] of [[-32,31],[-32,19],[-44,40],[6.7,-6],[-6.5,19],[-54,23]]){
 assert(stand(s,x,0,z,.46))
 assert(!clear(s,{x,y:15,z},{x,y:1.5,z}))
}
console.log('Werkhof 8.1 ·',n,'freie Bodenpunkte, zehn Sichtfenster, T-Verzweigung, Balkone und durchgehende Dachwege')

// Freie Bodenflächen in vier Zonen. Kein Wegnetz als Ersatz für die
// Körperprobe. Die drei Türen des Maschinenrings stehen für diesen
// statischen Schnitt offen. Die Bedienung wird im Durchlauf geprüft.
import assert from 'node:assert/strict'
import {karte,untergrund,abschnitt} from '../swiss-karte.js'
import {stand,move} from '../space.js'
import {newGame} from '../mission.js'

const s=newGame(false,'swiss08'),m=karte(s.op),N=m.nodes
assert.deepEqual([m.name,m.id,m.start.name,m.exit.name],['Réduit','swiss08','Fahrzeughalle','Bergportal'])
for(const q of m.doors)if(q.phase===4)s.sw.doors[q.id].open=1
const stege=m.ways.filter(e=>e.kind==='stairs'&&(e.a.code||e.b.code))
const schritt=Number(process.argv[2]??.2)
assert(schritt>=.05&&schritt<=.2)
const nah=(a,b)=>Math.abs(a-b)<1e-5
function pruefen(name,raeume){
 const grenze=(feld,breite)=>[
  Math.min(...raeume.map(r=>r[feld]-r[breite]/2)),
  Math.max(...raeume.map(r=>r[feld]+r[breite]/2))
 ]
 const [l,r]=grenze('x','w'),[o,u]=grenze('z','d')
 const nx=Math.ceil((r-l)/schritt),nz=Math.ceil((u-o)/schritt)
 const anzahl=nx*nz,hoehe=new Float64Array(anzahl).fill(NaN),besucht=new Uint8Array(anzahl)
 const x=i=>l+(i%nx+.5)*schritt,z=i=>o+(Math.floor(i/nx)+.5)*schritt
 const berichte=[]
 let flaeche=0,frei=0
 for(let i=0;i<anzahl;i++){
  const X=x(i),Z=z(i)
  const raum=raeume.find(q=>Math.abs(X-q.x)<=q.w/2+1e-8&&Math.abs(Z-q.z)<=q.d/2+1e-8)
  if(!raum)continue
  flaeche++
  let Y=raum.y
  // Beide Enden der Wartungsbrücke werden im Produktionsplan als
  // geneigte Wegplatten erzeugt. Ablagen sind keine Raumgrundfläche.
  if(raum.code)for(const e of stege){
   const t=abschnitt(e,X,Z),{a,b}=e
   const dx=X-a.x-(b.x-a.x)*t,dz=Z-a.z-(b.z-a.z)*t
   if(dx*dx+dz*dz<=(e.w/2)**2)Y=Math.max(Y,a.y+(b.y-a.y)*t)
  }
  const boden=untergrund(m,X,Z,Y)
  // Die Auflage der benachbarten Platte überlappt das Rampenende
  // um drei Zentimeter. Dort zählt die vom Spiel gewählte höhere Fläche.
  if(boden<Y-1e-5)throw Error(name+' Bodenlücke bei '+[X,Z,Y]+' gemessen '+boden)
  if(!stand(s,X,boden,Z,.32,1.76))continue
  hoehe[i]=boden
  frei++
 }
 function gehbar(a,b){
  const q={x:x(a),y:hoehe[a],z:z(a)}
  move(s,q,x(b)-q.x,z(b)-q.z,.32)
  return nah(q.x,x(b))&&nah(q.z,z(b))&&nah(q.y,hoehe[b])
 }
 for(let i=0;i<anzahl;i++){
  if(besucht[i]||Number.isNaN(hoehe[i]))continue
  const queue=[i]
  besucht[i]=1
  let xmin=x(i),xmax=x(i),zmin=z(i),zmax=z(i)
  for(let n=0;n<queue.length;n++){
   const a=queue[n]
   xmin=Math.min(xmin,x(a));xmax=Math.max(xmax,x(a))
   zmin=Math.min(zmin,z(a));zmax=Math.max(zmax,z(a))
   for(const b of [a-1,a+1,a-nx,a+nx]){
    if(b<0||b>=anzahl||besucht[b]||Number.isNaN(hoehe[b])||Math.abs(x(b)-x(a))>schritt+.001)continue
    if(!gehbar(a,b)||!gehbar(b,a))continue
    besucht[b]=1
    queue.push(b)
   }
  }
  berichte.push({felder:queue.length,grenzen:[xmin,xmax,zmin,zmax].map(v=>+v.toFixed(3))})
 }
 berichte.sort((a,b)=>b.felder-a.felder)
 assert(frei>0)
 assert.equal(berichte.reduce((n,b)=>n+b.felder,0),frei)
 console.log(name,JSON.stringify({schritt,flaeche,frei,verbunden:berichte[0].felder,inseln:berichte.slice(1)}))
 return berichte.length-1
}
let inseln=0
for(const u of [0,1]){
 s.sw.rollweg=u
 inseln+=pruefen('Fahrzeughalle R17 '+u,[N.Fahrzeughalle])
}
inseln+=pruefen('Kantine',[N.Kantine])
inseln+=pruefen('Maschinenbereich',m.rooms.filter(r=>r.code))
inseln+=pruefen('Portal',[N.Bergportal])
assert.equal(inseln,0,'Abgetrennte Standflächen, Grenzen in x und z siehe Rasterprotokoll')

// Lokale Bewegungsproben. Die vollständigen, ununterbrochenen Eingabeläufe
// bleiben getrennt in swiss-weg und den Thuner Abnahmefahrten.
import assert from 'node:assert/strict'
import {newGame,step,focus} from '../mission.js'
import {fahrtZiel} from '../swiss-fahrt.js'
import {achse} from '../swiss-fuhrpark.js'
import {karte,untergrund} from '../swiss-karte.js'
import {stand,move,dist,wall,vec,face} from '../space.js'

const m=karte('swiss11'),N=m.nodes,s=newGame(false,m.id)
// Eine fehlende Höhe würde auch die Wegkosten der Schichtplanung ungültig machen.
for(const q of m.points)assert([q.x,q.y,q.z].every(Number.isFinite),'Ungültiger Knoten '+q.name)
for(const links of m.links)for(const [,d] of links)assert(Number.isFinite(d)&&d>=0,'Wegkosten')
const ort=p=>[p.x,p.z,p.y].map(v=>+v.toFixed(3))
if(process.argv.includes('--bestand')){
 const loge=[]
 for(let x=-117;x<=-112;x+=.125){
  const z=60-(x+123)*.45
  if(!stand(s,x,0,z))loge.push([x,z])
 }
 console.log({geradeZurSpindreihe:loge,querung:[4.115,6].map(h=>untergrund(m,-43,24,h))})
 process.exit(0)
}
assert.equal(m.start.yaw,1.19)
assert.deepEqual(m.posts.filter(p=>p.phase===2).map(ort),[[27,44.1,6],[46.5,7,6],[68.1,36.6,6]])
for(const p of m.posts.filter(p=>p.phase===2))assert(stand(s,p.x,p.y,p.z),p.room)
for(const p of s.enemies.slice(0,12))assert(stand(s,p.x,p.y,p.z),p.posten)
for(const z of [8,14,20,24,27])for(const x of [-48,-43,-37,-24,-12,-2])
 assert.equal(untergrund(m,x,z,6),6,'Vorplatz '+x+'/'+z)
for(const z of [38,39,40,41,42])assert.equal(untergrund(m,-43,z,6),3)
assert.equal(untergrund(m,-43,24,4.12),-50,'Zweiter Boden unter der Spindreihe')
const wege=[
 'Uferweg|Kaieinfahrt|Kohlenkai|Uferseite|Kaitreppe|Seepodest|Werkstiege|Werkabsatz|Spindreihe|Eingang|Personaltor|Reifentreppe',
 'Uferweg|Velounterstand|Rampenfuss|Lieferzugang|Spindreihe|Kleiderausgabe|Umkleide'
]
function laufen(reihe){
 const p={...reihe[0],ground:true}
 let max=0
 for(const q of reihe.slice(1)){
  const n=Math.ceil(dist(p,q)/.049),dx=(q.x-p.x)/n,dz=(q.z-p.z)/n
  for(let i=0;i<n;i++){
   const y=p.y
   move(s,p,dx,dz,.32)
   max=Math.max(max,Math.abs(y-p.y))
   assert(Math.abs(y-p.y)<.025,'Absatz bei '+ort(p))
  }
  assert(dist(p,q)<.001&&Math.abs(p.y-q.y)<.001,'Anschluss '+ort(p)+' → '+ort(q))
  const y=p.y
  for(let i=0;i<12;i++)move(s,p,0,0,.32)
  assert.equal(p.y,y,'Höhe im Stand')
 }
 return +max.toFixed(4)
}
for(const kette of wege){
 const punkte=kette.split('|').map(id=>N[id])
 console.log(kette,'grösster Höhenwechsel über 4,9 cm hin/zurück',laufen(punkte),laufen(punkte.reverse()))
}
for(const r of m.ways.filter(w=>w.a.phase===1&&w.a.y!==w.b.y)){
 const {a,b}=r,dx=b.x-a.x,dz=b.z-a.z
 for(const j of [-1,1]){
  const v=j*(r.w/2-.58)/dist(a,b)
  const rand=[a,b].map(q=>({...q,x:q.x+v*dz,z:q.z-v*dx}))
  laufen(rand)
  laufen(rand.reverse())
 }
}
for(const [name,l,r,t,b,y] of [['Kai',-135,-33,52.5,64.5,0],['Vorplatz',-50,-1,-9,27,6],['Montage',18.5,56.5,33.5,48.5,6],['Bühne',57.5,75.5,33.5,44.5,6]]){
 let frei=0,belegt=0
 for(let x=l;x<=r;x+=.5)for(let z=t;z<=b;z+=.5){
  const h=untergrund(m,x,z,y)
  assert(h>=y&&h<=y+.2,'Bodenloch '+name+' '+x+'/'+z)
  if(stand(s,x,h,z))frei++
  else belegt++
 }
 console.log('Standraster 0,5 m',name,{frei,belegt})
}

// Der Startpunkt ist eine isolierte Prüfanordnung. Danach nur step-Eingaben.
function ecke(name,x,z,h,yaw,seite){
 const spiel=newGame(false,m.id),p=spiel.p
 const y=untergrund(m,x,z,h)
 Object.assign(p,{x,z,y,yaw,pitch:0})
 assert(stand(spiel,x,y,z),name+' Anlauf '+ort(p))
 const tick=i=>step(spiel,i,1/120)
 const eingabe={x:seite,z:1}
 tick({...eingabe,jump:true})
 assert(!p.ground,name+' Absprung')
 for(let n=0;n<145&&!p.ground;n++)tick({...eingabe})
 assert(p.ground&&stand(spiel,p.x,p.y,p.z,.32),name+' Landung '+ort(p))
 const landung={...p},quer=vec(yaw+seite*Math.PI/2)
 let kontakt=wall(spiel,{...p,y:p.y+.5},quer,.72).body
 // Bei einem offenen Holm kann der Strahl durch die Lücke fallen.
 // Dieselbe Standprobe wie beim nächsten Seitenschritt benennt die Hülle.
 if(!kontakt)stand(spiel,p.x+.08*quer.x,p.y,p.z+.08*quer.z,.32,1.76,b=>{
  kontakt=b
  return false
 })
 assert(kontakt,name+' ohne Kantenkontakt')
 const schritt=z=>{
  const start={...p}
  for(let i=0;i<12;i++)tick({z})
  assert(dist(start,p)>.22,name+' fest bei '+ort(p))
 }
 schritt(1)
 schritt(-1)
 console.log(JSON.stringify({name,start:ort({x,y,z}),eingabe,landung:ort(landung),
  kontakt:kontakt.id||kontakt.type||kontakt.kind||['Geländer',...ort(kontakt)],zurück:ort(p)}))
}
for(const [name,z,y] of [['Unterer Antritt',53.35,0],['Seepodest',43.35,3],['Werkstiege',39.35,3],['Werkabsatz',29.35,6]])
 for(const j of [-1,1])ecke(name,-43+j*1.76,z,y,0,j)
ecke('Logenecke',-45.7,-9.1,6,Math.PI/2,-1)
ecke('Spind',2.7,16.96,6,Math.PI/2,-1)
ecke('Werkzeugbank',12.35,39.55,6,Math.PI/2,1)
ecke('Prüfbühne',69,37.63,6,Math.PI/2,1)
ecke('Panzerseite',34.6,26.7,6,Math.PI/2,-1)

// Vom Bug, Heck und beiden Wannenseiten müssen Hinweis und Benutzen
// übereinstimmen. Vor dem ersten Fahrbefehl darf die Wanne nicht versetzen.
for(const [x,z] of [[2.7,0],[-2.7,0],[0,4.5],[0,-4.5]]){
 const g=newGame(false,m.id),v=g.sw.ride.flotte.find(q=>q.id==='tank')
 const vorher=ort(v),a=achse(v,x,z)
 Object.assign(g.p,a,{yaw:face(a,v)})
 assert(stand(g,g.p.x,g.p.y,g.p.z))
 step(g,{},1/120)
 assert(!g.sw.seat)
 assert.equal(focus(g)?.key,'fahrt')
 assert.equal(fahrtZiel(g,m)?.aktion,'ein')
 step(g,{use:true},1/120)
 assert.equal(g.sw.seat,'tank')
 for(let i=0;i<140;i++)step(g,{},1/120)
 assert.equal(v.state,'fahrt')
 assert.deepEqual(ort(v),vorher)
}
// Gezielte Nahprobe mit parallel am Personalgang geparkter Wanne.
for(const [x,art] of [[36.7,'sglass'],[34,'sdoor']]){
 const g=newGame(false,m.id),v=g.sw.ride.flotte.find(q=>q.id==='tank')
 Object.assign(v,{x,z:17.3})
 Object.assign(g.p,{x,y:6,z:14.25,yaw:Math.PI})
 assert(stand(g,x,6,14.25))
 assert.equal(wall(g,{x,y:7.5,z:14.25},vec(Math.PI),1.3).body?.kind,art)
 assert.equal(fahrtZiel(g,m),null,art)
 assert.notEqual(focus(g)?.key,'fahrt')
 step(g,{use:true},1/120)
 assert(!g.sw.seat)
}
console.log('Vier Einstiege mit Benutzen, zwei gesperrte Hinterseiten')

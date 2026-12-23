// Lokale Diagnose mit isolierten Ausgangspunkten. Die langen Kampagnenläufe
// bleiben in swiss-weg.mjs. Hier gehen wir über move(), step() und das echte
// Fussnetz auch die beiden Seiten, Nischen und Gegenrichtungen ab.
import assert from 'node:assert/strict'
import {karte,untergrund} from '../swiss-karte.js'
import {lauf,lesen} from '../swiss-lauf.js'
import {stand,move,face,dist,angle,eyes,clear} from '../space.js'
import {gang,weg} from '../swiss-wege.js'
import {fundorte,menge,erreichbar,entnehmen} from '../swiss-versorgung.js'
import {step} from '../mission.js'

const m=karte('swiss01'),N=m.nodes,station=N.Sanitätsraum
const punkt=(x,z,y=4)=>({x,y,z}),ort=p=>[p.x,p.y,p.z]
const figur=()=>{
 const s=lauf({}).start(1,false,'normal')
 s.sw.auftakt={tv:true,nei:true,ausgeruestet:true}
 return s
}
const s=figur(),r=.32
const bericht={pfosten:[],gaenge:0,aufnahmen:[],umzuege:[],rand:0,takte:[]}
const check=(s,p,h=1.76)=>assert(stand(s,p.x,p.y,p.z,r,h),'Stand '+ort(p))
function gehen(s,p,ziel){
 const d=dist(p,ziel),n=Math.ceil(d/.048),dx=(ziel.x-p.x)/n,dz=(ziel.z-p.z)/n
 check(s,p)
 for(let i=0;i<n;i++){
  move(s,p,dx,dz,r)
  check(s,p,p.crouch?1.1:1.76)
 }
 assert(dist(p,ziel)<1e-6,'Weg '+ort(p)+' → '+ort(ziel))
 bericht.gaenge++
}
function hinUndZurueck(a,b){
 for(const [von,nach] of [[a,b],[b,a]]){
  const pfad=weg(s,von,nach,true)
  assert(pfad.length>0&&dist(pfad.at(-1),nach)<.001,von.name+' → '+nach.name)
  const p=punkt(von.x,von.z)
  for(const q of pfad)gehen(s,p,q)
 }
}
const namen=m.points.filter(p=>p.name).map(p=>p.name)
assert.equal(new Set(namen).size,namen.length,'Eindeutige Haltepunkte auch auf der Hofroute')
assert.equal(N.Garderobe.phase,1)
assert.equal(N.Schichtgarderobe.phase,5)
for(const side of ['N','S'])assert.deepEqual(station.sides[side],[[182.95,185.05]])
for(const raum of [N.Behandlung,N.Schichtgarderobe,N.Verbrauchsmaterial,N.Schichtbüro]){
 for(const von of [N.Versand,N.Papierlager])hinUndZurueck(von,raum)
 assert(stand(s,raum.zugang.x,4,raum.zugang.z,.33,2.08))
}
for(const x of [183.24,184.76])gehen(s,punkt(x,214.62),punkt(x,229.36))
assert(clear(s,punkt(184,211.5,5.6),punkt(184,232.7,5.6)))
for(const z of [217,219,221.5]){
 assert(!clear(s,punkt(184,z,5.62),punkt(177.42,216.59,4.74),.01,true),'Schutz der Liege')
}
const von=punkt(184,225,5.6),bis=punkt(189,225,5.6)
assert(!clear(s,von,bis)&&clear(s,von,bis,.01,true),'Innenfenster')
assert(!stand(s,N.Schichtbüro.zugang.x,4,225,r,1.1))
for(const ducken of [false,true])for(const richtung of [-1,1]){
 const t=figur(),p=t.p,ziel=punkt(184,222+richtung*10.4)
 Object.assign(p,punkt(184,222-richtung*10.4),{yaw:richtung<0?0:Math.PI,pitch:0})
 let rennt=false
 for(let i=0;i<2200&&dist(p,ziel)>.09;i++){
  step(t,{x:0,z:1,dx:angle(face(p,ziel)-p.yaw),dy:-p.pitch,crouch:ducken&&i===0,sprint:!ducken},1/120,()=>{})
  rennt||=p.sprinting
  assert.equal(p.crouch,ducken)
 }
 assert(dist(p,ziel)<.09&&t.mode==='play')
 assert.equal(!!rennt,!ducken)
 bericht.takte.push({ducken,richtung,sekunden:+t.t.toFixed(3)})
}
for(const [typ,raum,x,z,y] of [['hp',N.Behandlung,176.325,220.4,5.05],['armor',N.Schichtgarderobe,176.51,224.7,4.565],
 ['ammo',N.Verbrauchsmaterial,191.24,222,4.862]])for(const start of [N.Versand,N.Papierlager]){
 const t=figur(),p=t.p
 const f=fundorte(t).find(f=>f.id==='swiss01/Sanitätsraum/'+typ)
 assert.equal(f.altId,'swiss01/Drucksaal/'+typ)
 assert(f.x===x&&f.z===z&&Math.abs(f.y-y)<1e-6)
 const platte=m.ablagen.find(a=>a.f.id===f.id).platte
 assert.equal(platte.y+platte.h/2,f.y)
 Object.assign(p,punkt(start.x,start.z),{armor:0,hp:44})
 assert(!erreichbar(t,f))
 const pfad=weg(t,start,raum,true)
 for(const q of pfad)gehen(t,p,q)
 const griff=punkt(f.x+1.21*Math.sin(f.winkel),f.z+1.21*Math.cos(f.winkel))
 gehen(t,p,punkt(raum.x,f.z))
 gehen(t,p,griff)
 p.yaw=face(p,f);p.pitch=Math.atan2(f.y+.106-eyes(p).y,dist(p,f))
 assert(erreichbar(t,f),f.id)
 const vorher=menge(t,f),zahl=entnehmen(t,f)
 assert(zahl>0&&menge(t,f)===vorher-zahl,f.id)
 const kopie=lesen(JSON.stringify(t))
 assert(kopie&&menge(kopie,f)===menge(t,f),f.id)
 bericht.aufnahmen.push([f.id,start.name,zahl])
}
const pfosten=m.solids.filter(b=>b.druckwerk==='Versandpfosten')
assert.equal(pfosten.length,8)
for(const b of pfosten){
 const boden=untergrund(m,b.x,b.z,4)
 assert.equal(b.low,boden)
 assert(b.right<=181.5||b.left>=186.5)
 bericht.pfosten.push([b.x,b.low-boden,b.w,b.high])
}
for(let x=181.85;x<186.17;x+=.08)for(const z of [187.5,188,188.5])check(s,punkt(x,z))
const abgetrennt=[[197.16,237.16],[203.84,237.16],[198.09,238.36]]
for(const [x,z] of abgetrennt){
 assert(untergrund(m,x,z,4)<0)
 assert(!stand(s,x,4,z,r))
}
// F029 mit echtem Radius an allen vier Seiten in Schritten von 4 cm.
const feld=m.trottoirs.find(f=>f.name==='Materialschleuse')
assert.equal(feld.z-feld.d/2,239.7)
assert.equal(feld.z+feld.d/2,253.5)
for(let i=0;i<=200;i++){
 const x=196.5+i*.04
 for(let j=0;j<=77;j++){
  const z=236.5+j*.04
  assert(!stand(s,x,4,z,r),[x,z])
  bericht.rand++
 }
 for(const z of [239.72,239.91,251.52,251.68])assert(!stand(s,x,4,z,r))
 if(x>196.91&&x<204.09)for(const z of [240.26,251.14,252.16,253.54])check(s,punkt(x,z))
}
// Die Bestandspalette an der Westlaibung reicht bis 20,5 cm an die
// Schwelle. Ihr Umriss begrenzt den freien Abschnitt bei z = 246,23.
const palette=m.props.find(p=>p.room==='Papierlager'&&p.type==='palette'&&p.x>194)
assert.equal(palette.back,246.23)
for(let i=0;i<=345;i++){
 const z=239.7+i*.04
 for(const [x,l,u] of [[196.5,242.2,248.2],[204.5,243,249]]){
  const belegt=x===196.5&&z>palette.back-r&&z<palette.front+r
  const pass=z>l+r&&z<u-r&&!belegt
  if(Math.min(Math.abs(z-l-r),Math.abs(z-u+r))>.001)
   assert.equal(stand(s,x,4,z,r),pass,'Rand '+x+'/'+z)
  bericht.rand++
 }
}
const W143=m.ways[143]
assert.equal(W143.a,N.Drucksaal);assert.equal(W143.b,N.Papierlager)
for(const [von,nach] of [[W143.a,W143.b],[W143.b,W143.a]]){
 assert(gang(s,von,nach))
 for(const crouch of [false,true])gehen(s,{...punkt(von.x,von.z),crouch},nach)
}
for(const [a,b] of [[N.Papierlager,N.Zeitungsverkauf],[N.Zeitungsverkauf,N.Abonnementsbüro],[N.Abonnementsbüro,N.Drucksaal]])hinUndZurueck(a,b)
for(const z of [278.42,279.58])gehen(s,punkt(194,z),punkt(206,z))
for(const [x,z] of [...abgetrennt,[182.25,217],[191.39,218],[179,229.5],[188.78,223.35],[196.31,166.1],[229.13,233.34],[204.8,275.6]]){
 const alt=figur()
 delete alt.sw.nachtplan
 Object.assign(alt.p,punkt(x,z))
 const neu=lesen(JSON.stringify(alt))
 assert(neu&&neu.sw.nachtplan===1)
 check(neu,neu.p)
 assert.deepEqual(neu.sw.vorrat,alt.sw.vorrat)
 assert.deepEqual(neu.sw.rows,alt.sw.rows)
 assert.deepEqual(neu.w.slots,alt.w.slots)
 assert.deepEqual(lesen(JSON.stringify(neu)).p,neu.p)
 bericht.umzuege.push([x,z,neu.p.x,neu.p.z])
}
console.log(JSON.stringify(bericht,null,2))

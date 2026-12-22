// Querschnitte am fertig gebauten Modell. Mit --spruenge ausserdem ein
// kompletter Lauf mit Richtungs- und Sprungbefehlen ab dem Unteren Portal.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {clear,dist,stand} from '../space.js'
import {laengs} from '../swiss-schoellenen-talbau.js'
import {pass} from '../swiss-schoellenen.js'
import {swissRoom,swissSound} from '../swiss-kulisse-ton.js'
import {spielen} from './swiss-weg.mjs'
const s=newGame(false,'swiss07'),m=karte(s.op),N=m.nodes
s.difficulty='normal'
assert.equal(m.time,'Tag II • 07.35 Uhr')
assert.equal(N.Treppenturm,N.Mittelpodest)
assert.equal(N['an der Werkbude vorbei'],N.Werkbude)
const spec=m.detail.find(q=>q.phase===3)
assert.equal(spec.doors,'ad de eh gh')
assert.equal(spec.open,'ab bc be cf ef hi fi')
for(const [codes,h] of [['a',27],['bdegh',28.45],['cfi',29.9]]){
 for(const c of codes){
  const r=N['3'+c]
  assert.equal(r.y,h)
  assert.equal(untergrund(m,r.x,r.z,r.y),h)
 }
}
for(const q of m.doors.filter(q=>q.phase===3)){
 // Durchgang mit voller Körperbreite, lediglich das im Stand geschlossene
 // Blatt selbst von dieser geometrischen Probe ausnehmen.
 const quer=q.w>q.d,h=q.y-q.h/2
 for(const u of [-.84,0,.84])for(let i=-6;i<=6;i++){
  const x=q.x+(quer?u:i/10),z=q.z+(quer?i/10:u)
  assert.equal(untergrund(m,x,z,h),h,q.from+' → '+q.to)
  assert(stand(s,x,h,z,.32,1.77,b=>b.door===q.id),q.name+' / '+[x,h,z])
 }
}
let quer=0
for(const e of m.ways){
 if(e.a.x>=30||e.kind==='indoor'&&!e.talpodest)continue
 const q=laengs(e),rand=q.w/2-.8
 for(const sgn of [-1,0,1])for(let i=1;i<100;i++){
  const [x,y,z]=q.punkt(sgn*rand,q.L*i/100)
  const f=untergrund(m,x,z,y)
  assert(Math.abs(f-y)<.236,e.a.name+' → '+e.b.name+' Höhe '+[x,f,z])
  assert(stand(s,x,f,z,.32,1.77,b=>b.door===e.b.door&&b.door!=null),e.a.name+' / '+e.b.name+' '+[x,f,z])
  quer++
 }
}
const auge={x:27.7,y:31.46,z:2.7}
assert(stand(s,auge.x,29.9,auge.z))
assert(clear(s,auge,{x:92,y:35,z:12.4}),'Blick auf das Gewölbe der alten Brücke')
assert(clear(s,auge,{x:(pass.x+pass.xx)/2,y:pass.y,z:(pass.z+pass.zz)/2}),'Blick auf die Höhenstrasse')
assert(!clear(s,auge,{x:31,y:29.1,z:2.7}),'Unterhalb des Fensters steht Mauerwerk')
assert(!clear(s,{x:27,y:31,z:4},{x:27,y:41,z:4}),'Keine Sicht durch die Turmdecke')
assert(!clear(s,{x:-156,y:10,z:67},{x:-156,y:23,z:67}),'Keine Sicht durch die Tunneldecke')
// Die akustischen Proben benutzen ein eigenes Ohr am berechneten Belag.
// Nur die Sollpegel des Raumkanals werden geprüft, ohne Audioausgabe.
const roh=laengs(m.ways.find(e=>e.kind==='tunnel'&&e.a===N.Stollen))
const vorplatz=laengs(m.ways.find(e=>e.kind==='walk'&&e.b===N.Uferpfad))
for(const [q,u,innen] of [[roh,roh.L-1,true],[roh,roh.L-.3,false],[vorplatz,2,false]]){
 const [x,y,z]=q.punkt(0,u),ohr={...s,p:{x,y:untergrund(m,x,z,y),z}}
 assert.equal(swissRoom(ohr)==='tube',innen)
 const wasser=[]
 swissSound(ohr,new Map(),()=>true,(key,ort,pegel)=>{
  if(key==='quayWater')wasser.push(pegel)
 },()=>{},true)
 assert.deepEqual(wasser,[innen?.024:.365])
}
console.log(quer+' Querproben, alle Turmhöhen und Türschwellen, Ostfenster, Decken und Pegel am Stollenaustritt geprüft.')

if(process.argv.includes('--spruenge')){
 const leitweg=m.guides[0].map(r=>r.name)
 leitweg.splice(leitweg.indexOf('Alte Strasse')+1,1,
  'Talfenster','Alte Strasse','Unterer Lauf','Fensternische','Unterer Lauf')
 const ziele=[
  [1.2,3.75,27,0],[4.1,3.75,27,-.6],[9.7,3.75,28.45,0],
  [20.5,3.6,29.9,.6],[14.5,9.1,28.45,-.55],[24,10.6,29.9,0]
 ]
 const protokoll=[]
 let aktiv=null
 const lauf=spielen(s,0,()=>{},{
  leitweg,
  zuFuss({p},i,t){
   const ziel=ziele[protokoll.length]
   if(!ziel)return
   const [x,z,y,seite]=ziel
   if(!aktiv&&p.ground&&Math.abs(p.y-y)<.03&&dist(p,{x,z})<.76&&!i.use){
    aktiv={x:p.x,y:p.y,z:p.z,ab:t,seite}
    i.jump=true
   }
   if(!aktiv)return
   if(aktiv.landung){
    i.x=seite?-Math.sign(seite):0
    i.z=seite?0:-1
   }else if(t-aktiv.ab<36){
    i.x=seite;i.z=1
   }
  },
  nachTakt({p},i,t){
   if(!aktiv)return
   if(!p.ground)aktiv.luft=true
   if(!aktiv.landung&&p.ground&&aktiv.luft){
    assert(p.y>=aktiv.y-.02&&p.y<=aktiv.y+.71,'Landung am falschen Geschoss')
    assert.equal(untergrund(m,p.x,p.z,p.y),p.y)
    aktiv.landung={x:p.x,y:p.y,z:p.z,t}
   }
   if(aktiv.landung&&t-aktiv.landung.t===10){
    assert(dist(aktiv.landung,p)>.03,'Bewegung nach der Landung')
    protokoll.push(aktiv);aktiv=null
   }
  }
 })
 console.log(JSON.stringify({spruenge:protokoll,lauf}))
 assert.equal(protokoll.length,ziele.length)
}

// Isolierte Schnitt- und Ereignisproben. Die vollständigen Eingabeläufe
// vom Parkdeck durch den ganzen Flughafen stehen in kloten-nachtschicht.mjs.
import assert from 'node:assert/strict'
import {fresh} from '../progress.js'
import {karte} from '../swiss-karte.js'
import {gang} from '../swiss-wege.js'
import {stand,face,clear,eyes,wall} from '../space.js'
import {erkenntKulisse,klotenBeleg,stellwand} from '../swiss-kloten-verladung.js'
import {step,focus} from '../mission.js'
import {etappe} from '../swiss-auftrag.js'
import {aufgabe} from '../swiss-einsatz.js'
import {lesen} from '../swiss-lauf.js'
import {bewegteBauten} from '../swiss-requisiten.js'

const m=karte('swiss02'),N=m.nodes,b=m.studiowand
const ort=(x,z,y=0)=>({x,y,z})
function probe(x,z,weg=false){
 const s=fresh(m.id)
 assert(stand(s,x,0,z),x+'/'+z)
 Object.assign(s.p,ort(x,z),{yaw:face({x,z},stellwand)+(weg?Math.PI:0),pitch:0})
 return s
}
const s=probe(225,107)
function beide(a,b){
 assert(gang(s,a,b)&&gang(s,b,a),[a.x,a.z,b.x,b.z].join(' / '))
}
for(const paar of ['Busausgang|Remisengang|Wartungstor|Hangarwerkstatt',
 'Werkzeugausgabe|Wartungsbucht|Prüfpassage|Prüfstand West',
 'Hof Werkdienst|Übergabe West|Kulissenrampe|Verladehof',
 'Frachtannahme|Frachtwaage|Frachthangar']){
 const p=paar.split('|').map(n=>N[n])
 for(let i=1;i<p.length;i++)beide(p[i-1],p[i])
}
for(const z of [180.1,184,188,192,195.05])beide(ort(135,z),ort(138,z))
for(const z of [122.7,125,127.3])beide(ort(272,z),ort(275,z))
for(const x of [139,144,149])beide(ort(x,194),ort(x,198))
assert(!gang(s,ort(149.6,191),ort(151.2,191)))
assert(m.solids.some(q=>q.id==='Scheibe Bucht'&&q.kind==='sglass'))
assert(clear(s,ort(286,136,1.64),ort(283.56,180.9,.4),.01,true))
assert.equal(m.solids.filter(q=>q.id==='Studiowand R17').length,1)
for(const q of [b,...m.solids.filter(o=>['Kulissenanhänger','Luftfrachtpalette','Schlepper Annahme','Pult Waage 03'].includes(o.id))]){
 assert(!stand(s,q.x,0,q.z),q.id)
}
// Der R17-Wagen verdeckt die Wand am alten Blickpunkt. Vier Meter
// weiter ist die Wand auch auf diesem Anmarsch vollständig zu sehen.
for(const [x,z] of [[173.9,239.2],[180.8,241.2],[216,232],[224,228],[224,232]]){
 const s=probe(x,z),a=eyes(s.p),d=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z)
 const v={x:(b.x-a.x)/d,y:(b.y-a.y)/d,z:(b.z-a.z)/d}
 const treffer=wall(s,a,v,d+.03,undefined,true).body
 if(x===224&&z===228){
  assert.equal(treffer?.kind,'r17')
  assert(!erkenntKulisse(s,m))
  continue
 }
 assert.equal(treffer?.id,b.id)
 assert(erkenntKulisse(s,m))
 s.p.pitch=1.27
 assert(!erkenntKulisse(s,m))
 const weg=probe(x,z,true)
 assert(!erkenntKulisse(weg,m))
}
for(const [x,z] of [[173,232],[172,236],[246,185],[166,237]]){
 const q=probe(x,z),log=[]
 for(let i=0;i<60;i++)klotenBeleg(q,m,e=>log.push(e))
 assert(q.sw.fracht&&!q.sw.evidence&&q.sw.abfahrt==null&&!log.length)
}
for(const [x,z,ziel] of [[225,107,'Frachtannahme'],[250,92,'Remisengang'],[249,63,'Serviceweg'],[140,115,'Vorfeldbogen'],[143,187.5,'Prüfpassage']]){
 const s=probe(x,z);etappe(s,m)
 assert.equal(aufgabe(s)[3],'swiss02/verladung',ziel)
 assert.deepEqual(aufgabe(s)[1],[stellwand.x,stellwand.y,stellwand.z])
}
// Frühestmögliches F am Ziel bei abgewandtem Blick. Auch nach erneutem
// Laden in beiden Hinweisfenstern zählen genau eine Meldung und eine Fahrt.
{
 let q=probe(206,257,true),ab,beleg,geladen=0
 const log=[]
 for(let i=0;i<900&&q.mode==='play';i++){
  if(!q.sw.evidence||!(q.sw.fluchtweg>=.15))assert.notEqual(focus(q)?.key,'sendung')
  step(q,{use:true},1/120,e=>{
   if(!e.kloten)return
   log.push(e.kloten)
   if(e.kloten==='kulisse'){
    beleg=q.t
    assert.match(e.text,/^Verladefunk/)
   }else ab=q.t
  })
  if(!geladen&&beleg||geladen===1&&ab){
   q=lesen(JSON.stringify(q))
   assert(q)
   geladen++
  }
 }
 assert.deepEqual(log,['kulisse','abfahrt'])
 assert.equal(geladen,2)
 assert(ab-beleg>=2.45&&q.t-ab>=1.61)
 assert(q.sw.connected&&q.sw.done&&q.mode==='report')
 assert(bewegteBauten(q).at(-1).z>274)
 console.log('Frühe Übernahme, Funk / Abfahrt / Abschluss',...[beleg,ab,q.t].map(t=>+t.toFixed(3)))
}
console.log('Beide Sichten, Sperrflächen, Wegweiser, Kollision und Rückwege geprüft')

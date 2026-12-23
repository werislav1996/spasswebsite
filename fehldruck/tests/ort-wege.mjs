// Die acht Prüfkandidaten von 7a29d0f über ihren Namen finden. Auch wenn
// die Fläche jetzt zum Platz gehört, muss die zugehörige Achse prüfbar sein.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {move,stand,wall} from '../space.js'
import {wegAchse} from '../swiss-roehren.js'

const start=id=>{
 const s=newGame(false,id)
 for(const d of s.sw.doors)d.open=d.ziel=1
 return {s,m:karte(id)}
}
const ort=(q,u,r=0)=>({x:q.a.x+u*q.x+r*q.z/q.L,y:q.a.y,z:q.a.z+u*q.z-r*q.x/q.L})
let spuren=0,seiten=0,felder=0
function gehen(s,q,r,von=.035,bis=.965){
 for(const [a,b] of [[von,bis],[bis,von]]){
  const p=ort(q,a,r),ziel=ort(q,b,r),n=Math.ceil(q.L*(bis-von)/.04)
  assert(stand(s,p.x,p.y,p.z,.32,1.76))
  for(let i=0;i<n;i++)move(s,p,q.x*(b-a)/n,q.z*(b-a)/n,.32)
  assert(Math.hypot(ziel.x-p.x,ziel.y-p.y,ziel.z-p.z)<.02,JSON.stringify([q.a.name,r,p,ziel]))
  spuren++
 }
}
for(const [id,von,nach,wand] of [
 ['swiss02','Schleusengang','Ankunftshalle','sglass'],
 ['swiss02','Werkzeuggang','Prüfstand West'],
 ['swiss02','Flügel','Vorfeldbogen'],
 ['swiss02','Kulisse','Verladehof'],
 ['swiss05','Flussufer','Mühlentor'],
 ['swiss08','Materialgang','Filterkammer','Tunnelwand'],
 ['swiss09','Skischuhweg','Skiverleih']
]){
 const {m,s}=start(id)
 const e=m.ways.find(e=>e.a===m.nodes[von]&&e.b===m.nodes[nach])
 const q=wegAchse(e),rand=q.w/2
 gehen(s,q,0)
 if(von==='Werkzeuggang'||wand)for(const j of [-1,1])gehen(s,q,j*q.w*.38)
 for(let i=1;i<=9;i++){
  const p=ort(q,i/10)
  if(wand)assert(wall(s,{...p,y:p.y+1.6},{x:0,y:1,z:0},4).body)
  for(const j of [-1,1]){
   const t=ort(q,i/10,j*(rand+1)),d={x:j*q.z/q.L,y:0,z:-j*q.x/q.L}
   if(wand){
    const b=wall(s,{...p,y:p.y+1.36},d,rand+1).body
    assert.equal(b?.id||b?.kind,wand)
   }else assert.equal(untergrund(m,t.x,t.z,t.y),p.y,von)
   const a={...p}
   for(let k=0;k<Math.ceil((rand+1)/.04);k++)move(s,a,d.x*.04,d.z*.04,.32)
   const weg=(a.x-p.x)*d.x+(a.z-p.z)*d.z
   assert(wand?weg<rand+.08:weg>rand+.5,von+' '+[i,j,weg])
   seiten++
  }
 }
}
const {m,s}=start('swiss07')
const zugang=m.ways.filter(e=>e.kind==='walk'&&m.doors[e.a.door]?.to==='Pförtnerhaus')
assert.equal(zugang.length,2)
for(const e of zugang){
 const q=wegAchse(e)
 assert(e.aufPlatte&&e.nurWeg)
 gehen(s,q,0,0,1)
 if(e.b===m.nodes.Wendeplatz){
  // Vom früheren Streifen bis ins Strassenbankett. Bei u=.2 fehlten
  // über einen halben Meter Boden, einschliesslich x=393.1, z=-116.7.
  assert.equal(untergrund(m,393.1,-116.7,65),65)
  for(let i=0;i<=200;i++)for(let j=-80;j<=34;j++){
   const p=ort(q,i/200,j*.05)
   assert.equal(untergrund(m,p.x,p.z,65),65,JSON.stringify(p))
   felder++
  }
 }
}
for(const [x,z,dx,dz] of [[363,-119,0,1],[380,-114,0,1],[395,-109,0,1],[410,-117,1,0]]){
 const p={x,y:65,z},d={x:dx,y:0,z:dz}
 const b=wall(s,{...p,y:65.5},d,4).body
 assert.match(b?.id,/^(Pförtner|Hof)brüstung$/)
 for(let j=0;j<100;j++)move(s,p,dx*.04,dz*.04,.32)
 assert.equal(untergrund(m,p.x,p.z,65),65)
 assert(Math.hypot(p.x-x,p.z-z)<3)
}
// Auf dem schrägen Austritt muss jeder Bodenpunkt die Phase an
// verlauf() liefern, auch wenn die Querverbindung zur Galerie näher ist.
for(const e of m.ways.filter(e=>e.austritt&&e.kind==='stairs')){
 const {a,b}=e.austritt
 for(let j=0;j<100;j++){
  const t=j/100,x=a.x+t*(b.x-a.x),z=a.z+t*(b.z-a.z),y=a.y+t*(b.y-a.y)
  assert.equal(untergrund(m,x,z,y,true)?.phase,5)
 }
}
const p={x:277,y:65,z:-132.66}
assert.equal(untergrund(m,p.x,p.z,p.y),65)
for(const j of [1,-1])for(let i=0;i<50;i++)move(s,p,j*.04,0,.325)
assert(Math.abs(p.x-277)<.01&&p.y===65)
console.log({spuren,seiten,felder})
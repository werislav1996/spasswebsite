// Ohne Browser. Optional --referenz <Pfad zum alten fehldruck> für echte
// Altsicherungen, zusätzlich --lauf für die Kontrollpunkte beider Originalwege.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {newGame} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {gang,weg,oeffnen,tueren} from '../swiss-wege.js'
import {stand,move,len,wall,clear,eyes} from '../space.js'
import {dachraum} from '../swiss-bau.js'
import {lesen} from '../swiss-lauf.js'
import {injure} from '../combat.js'

const s=newGame(false,'swiss01'),m=karte(s.op),N=m.nodes
s.difficulty='normal'
s.sw.auftakt={tv:true,nei:true,ausgeruestet:true}
const pos=({x,y,z})=>({x,y,z})
const punkt=(x,z,y=4)=>({x,y,z})
assert.equal(m.stegfelder,undefined)
assert(!m.ways.some(q=>q.kind==='bridge'))
for(const key of ['Pressesteg','Aufgang zur Redaktion','Redaktion','Disposition'])assert(!N[key])
assert.equal(m.ways.filter(q=>q.a.y!==q.b.y&&!q.zuerich).length,4)
assert.equal(N.Gemeinschaftshof.w,45)
assert.equal(N.Gemeinschaftshof.d,33)
assert.deepEqual([21,22,26,27].map(i=>s.enemies[i].sw.herkunft),['Lieferbucht','Lieferbucht','Hallentor','Versand'])
assert(dachraum(m,punkt(-21.164,60,0)))
assert(dachraum(m,punkt(26,167)))
assert(!dachraum(m,punkt(32,172)))
assert.equal(untergrund(m,55,226,10),-50,'alter Stegrand')
for(const w of m.ways.filter(q=>q.nurWeg)){
 assert(m.wegachsen(w.a.x,w.a.z).some(q=>q.w===w))
 assert(!m.boden(w.a.x,w.a.z).some(q=>q.w===w))
}
const tuer=N.Seiteneingang
assert(!stand(s,tuer.x,4,tuer.z))
assert(!clear(s,punkt(170.7,244,5.4),punkt(172.2,244,5.4)))
for(const d of m.doors)oeffnen(s,d.id)
tueren(s,1,()=>{})
assert(stand(s,tuer.x,4,tuer.z))
assert(!clear(s,eyes(N.Gewerbehof),eyes(tuer),.05,true),'Pfeiler vor der Personalpforte')
for(const i of [21,22,23,24,25,26,27]){
 const beobachter=eyes(s.enemies[i])
 assert(!['Ladenpassage','Seiteneingang'].every(k=>clear(s,beobachter,eyes(N[k]),.05,true)),
  'Doppelte Sicht auf beide Zugänge bei Posten '+i)
}
// Die Schranke ist nach 1,81 s aus dem Weg. Das Tram steht im Halt.
s.sw.rows[2].t=2;s.sw.tram=1
let schritte=0,strecken=0,meter=0,schwellen=0
for(const r of m.rooms.filter(r=>r.festeTore)){
 for(const [seite,felder] of Object.entries(r.sides))for(const [a,b] of felder){
  const quer='NS'.includes(seite),sign='NW'.includes(seite)?-1:1
  const kante=quer?r.z+sign*r.d/2:r.x+sign*r.w/2
  for(const v of [-.45,-.16,0,.16,.45]){
   const x=quer?(a+b)/2:kante+v,z=quer?kante+v:(a+b)/2,h=untergrund(m,x,z,r.y+.2)
   assert(Math.abs(h-r.y)<.2&&stand(s,x,h,z,.33,2.08),r.name+' '+seite+' '+v)
  }
  schwellen++
 }
}
function laufen(a,b){
 const d=len(a,b),n=Math.ceil(d/.075),p=pos(a)
 p.y=untergrund(m,p.x,p.z,p.y)
 for(let i=1;i<=n;i++){
  const zuletzt=p.y
  move(s,p,(b.x-a.x)/n,(b.z-a.z)/n)
  const h=untergrund(m,p.x,p.z,p.y)
  assert(Math.abs(h-zuletzt)<.235&&h===p.y&&stand(s,p.x,p.y,p.z,.33,1.8),[a.name,b.name,i,p.x,p.y,p.z].join(' '))
  schritte++
 }
 assert(Math.hypot(p.x-b.x,p.z-b.z)<.001&&Math.abs(p.y-b.y)<.23,
  'Abschnitt '+JSON.stringify([pos(a),pos(b),p]))
 meter+=d;strecken++
}
function beide(a,b){laufen(a,b);laufen(b,a)}
for(const w of m.ways){
 const {a,b}=w
 if(Math.min(a.phase,b.phase)<2||w.zuerich||a===N.Ladebüro||!m.links[a.i].some(([i])=>i===b.i))continue
 beide(a,b)
}
// Quer durch die Nutzflächen, abseits der Linien und diagonal durch Tore.
for(const [x,z,X,Z,y=4] of [
 [-26,66,-12,93,0],[-14,72,3,92,0],[-19,90,2,69,0],[-15,45,-1,38,0],
 [-1,41,16,37,0],[27,69,0,75,0],[-33,165,-22,184],[31,171,38,183],
 [90,152,103,139],[89,251,154,243],
 [133,240,161,251],[269,236,301,268],[184,203,184,239],
 [170.2,243.45,172.8,244.55],[244,255.4,247,256.2],[-34,126,-30,130,0],
 [243,245,248,251],[182.7,212.5,185.3,215.5]
])beide(punkt(x,z,y),punkt(X,Z,y))
// Zwei früher freie Diagonalen schneiden jetzt den Kastenwagen an Rampe A.
// Dieselben Endpunkte müssen auf beiden Seiten am Fahrzeug vorbei erreichbar
// bleiben. Zusätzlich die alte Gerade und ihre tatsächliche Deckung messen.
for(const spur of [
 [[42,250],[83,249.5],[102,244.5],[102,240],[116,240]],
 [[50,240],[54,238.7],[80,238.7],[116,251]]
]){
 const p=spur.map(a=>punkt(...a))
 assert(!gang(s,p[0],p.at(-1)))
 for(let i=1;i<p.length;i++)beide(p[i-1],p[i])
}
assert.equal(wall(s,punkt(46,245,5.65),{x:1,y:0,z:0},114).body?.id,'Rampe A')
for(const [a,b] of [['Gewerbehof','Papierlager'],['Versand','Sanitätsraum'],['Papierlager','Sanitätsraum'],
 ['Servicetür','Gemeinschaftshof'],['Marktgasse','Garagenrampe'],['Tramquerung','Lieferhof']]){
 for(const [p,q] of [[N[a],N[b]],[N[b],N[a]]]){
  const pfad=weg(s,p,q,true)
  assert(pfad.length&&len(pfad.at(-1),q)<.05,a+' / '+b)
  if(p===N.Gewerbehof)assert(pfad.some(v=>v.door===tuer.door))
 }
}
assert(!gang(s,punkt(168,241),punkt(174,241)),'geschlossene Lagerwand')
assert(!gang(s,punkt(-57,151,1),punkt(-49.2,151,1)),'Stützmauer')
assert(!gang(s,punkt(47,205),punkt(64,205)),'geschlossene Parzelle')
// Jeweils bis zur tatsächlichen Oberfläche messen. Der Rückstrahl beginnt
// vor der Dachkante. Fenster sind in dieser Sichtprobe durchsichtig.
function sicht(a,b,teil){
 const d=len(a,b),v={x:(b.x-a.x)/d,y:(b.y-a.y)/d,z:(b.z-a.z)/d}
 const hit=wall(s,a,v,d+.1,undefined,true)
 assert.equal(hit.body?.zuerich,teil,JSON.stringify([a,b]))
 assert(d-hit.d<.8)
 const r=hit.d-.07,z={x:a.x+r*v.x,y:a.y+r*v.y,z:a.z+r*v.z}
 assert(clear(s,z,a,.01,true))
}
// Die alte Blicklinie schneidet den rechten Pfosten des Hoffensters.
// Zehn Zentimeter daneben bleibt der bisherige Sichtweg bis zum Dach.
assert(!clear(s,punkt(19.86,19.56,11.65),punkt(20.35,21.35,10.66),.01,true))
sicht(punkt(19.76,19.56,11.65),punkt(23.82,34,3.65),'dach')
const tramAuge=punkt(18,154,untergrund(m,18,154,4)+1.65)
// Das obere Profil der Haltestelle liegt unmittelbar unter der Dachkante.
assert(!clear(s,tramAuge,punkt(20.5,166.95,7.22),.01,true))
sicht(tramAuge,punkt(20.5,167.67,7.22),'dach')
for(const t of [0,.5,1]){
 s.sw.tram=t
 for(const a of [punkt(32,172,5.65),punkt(26,168.8,5.76)])sicht(a,punkt(46,211,9),'stahl')
}
console.log({strecken,schritte,meter:Math.round(meter),schwellen,sichtpaare:8})

const quelle=process.argv.indexOf('--referenz')
let altspiel
if(quelle>=0){
 const src=datei=>pathToFileURL(resolve(process.argv[quelle+1],datei)).href
 const {newGame:alt}=await import(src('mission.js'))
 altspiel=()=>alt(false,'swiss01')
 const {karte:altkarte,untergrund:altgrund}=await import(src('swiss-karte.js'))
 const {stand:altstand}=await import(src('space.js'))
 const q=altspiel(),frueher=altkarte(q.op)
 q.difficulty='normal'
 let proben=0
 // Alle zwei Meter von der Innen- bis zur Aussenkante. Positionen in
 // alten Geländern oder Maschinen werden bereits im alten Spiel verworfen.
 for(const {a,b,w} of frueher.ways){
  if(a.z<=135||a.y===b.y&&a.y!==10&&a.name!=='Parkausgang')continue
  const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)
  for(let i=0;i<=d;i+=2)for(const seite of [-.96,-.84,0,.84,.96]){
   const v=seite*w/2,x=a.x+(dx*i+dz*v)/d,z=a.z+(dz*i-dx*v)/d
   const y=altgrund(frueher,x,z,a.y+(b.y-a.y)*i/d+.1)
   if(y<0||!altstand(q,x,y,z,.33))continue
   Object.assign(q.p,{x,y,z})
   q.stage=q.checkpoint=q.sw.phase=Math.min(5,b.phase)
   const neu=lesen(JSON.stringify(q))
   assert(neu&&stand(neu,neu.p.x,neu.p.y,neu.p.z,.33),[a.name,x,y,z])
   assert.equal(neu.stage,q.stage)
   proben++
  }
 }
 assert(proben>300)
 console.log('Begehbare alte Rampen- und Stegpositionen',proben)
 if(process.argv.includes('--lauf')){
  const {spielen}=await import(src('tests/swiss-weg.mjs'))
  for(const n of [0,1]){
   const q=altspiel(),gesichert=[]
   q.difficulty='normal'
   spielen(q,n,e=>{if(e.type==='swissSave'){pruefe(q);gesichert.push(q.stage)}})
   assert.deepEqual(gesichert,[2,3,4,5])
   console.log('Altroute',n,gesichert)
  }
 }
}else{
 // Kleine, selbständige Nachbildung der vier überführten Dienstverträge.
 altspiel=()=>{
  const q=newGame(false,'swiss01')
  delete q.sw.quartier;delete q.sw.auftakt;delete q.sw.auslagen;q.items={}
  for(const i of [21,22,26,27]){
   const e=q.enemies[i],red=i<23
   const p=red?punkt(i===21?119:103,i===21?249:255,10):punkt(i===26?57.8:53.3,i===26?226.7:224.1,10)
   Object.assign(e,p);e.home=pos(p)
   Object.assign(e.sw,{herkunft:red?'Redaktion':'Pressesteg',arbeit:red?'Seitenabzüge lesen':'Redaktion bewachen',
    blick:red?punkt(55,226,10):punkt(110,252,10),runde:i===27?punkt(110,252,10):null})
  }
  return q
 }
}
function pruefe(q){
 const a=lesen(JSON.stringify(q))
 assert(a,'Altstand '+JSON.stringify(pos(q.p)))
 assert.equal(a.sw.quartier,1)
 assert(a.sw.auftakt.ausgeruestet)
 assert.equal(a.stage,q.stage);assert.equal(a.checkpoint,q.checkpoint)
 assert.deepEqual(a.sw.rows,q.sw.rows)
 assert.deepEqual(a.w.slots,q.w.slots);assert.equal(a.w.grenades,q.w.grenades)
 assert.deepEqual(a.enemies.map(e=>[e.posten,e.hp,e.state]),q.enemies.map(e=>[e.posten,e.hp,e.state]))
 for(const p of [a.p,...a.enemies.filter(e=>e.hp&&!e.board&&!e.escaped)])assert(stand(a,p.x,p.y,p.z,.32),p.posten)
 const b=lesen(JSON.stringify(a))
 assert(b);assert.deepEqual(b.p,a.p);assert.deepEqual(b.enemies,a.enemies)
 return a
}
const q=altspiel()
q.difficulty='normal';q.w.grenades=1;q.w.slots[1].mag--
const start=pruefe(q)
assert.deepEqual(start.p,q.p)
const gefallen=structuredClone(q),wache=gefallen.enemies[21]
gefallen.t=8
injure(gefallen,wache,300,eyes(wache),'rifle',()=>{})
const nachher=pruefe(gefallen).enemies[21]
assert.deepEqual(nachher.drop.gun,wache.drop.gun)
assert(Math.abs(len(nachher.drop,nachher)-len(wache.drop,wache))<.001)
q.stage=q.checkpoint=q.sw.phase=5
for(const [x,z,y] of [[32,182,4],[43.5,204,7],[55,226,10],[82.5,239,10],[110,252,10],[110,273,10],
 [110,268,10],[148,247.89,7],[170.8,245.4,4.09],[-49.2,157,2],[-57,158.5,2]]){
 Object.assign(q.p,{x,y,z})
 const a=pruefe(q)
 assert(a.p.y<=4.12&&a.p.z>140)
 assert(weg(a,a.p,m.exit,true).length)
}
console.log('Start und elf alte Zwischenstände mit Wiederladen geprüft')

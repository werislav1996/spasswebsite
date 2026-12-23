// Alte Speicherdateien an den tatsächlich begehbaren Positionen erzeugen.
// Nur die Ausgangsposition der Fixture wird gesetzt. Kein Spieltest.
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {lesen} from '../swiss-lauf.js'
import {karte,untergrund} from '../swiss-karte.js'
import {stand} from '../space.js'
import {kennung} from '../swiss-reihenfolge.js'
const root=pathToFileURL(resolve(process.argv[2])+'/')
const alt=name=>import(new URL(name+'.js',root))
const {newGame,step}=await alt('mission'),{lesen:frueher}=await alt('swiss-lauf')
const {karte:plan,untergrund:grund}=await alt('swiss-karte'),{stand:frei}=await alt('space')
let proben=0,veraendert=0
const wege={
 2:['Personalkontrolle|Pausenraum Crew|Abflughalle','Personal-WC|Personalkontrolle'],
 3:['Ersatzteillager|Reifenmontage','Anlieferung|Tor'],4:['Badehaus|Liegewiese','Gartenhaus|Rosenbeet'],
 5:['Flussufer|Bäckergasse|Kornmarkt','Mehllager|Kopfsteinplatz'],6:['Flughalle|Flugstand|Startfeld'],
 8:['Materialgang|Kantine','Schichtausgabe|Materialgang','Schlaftrakt|Stationszimmer|Behandlung|Sanität'],
 9:['Hinterhof|Gasthaus|Talstation','Hinterhof|Skiverleih'],12:['Schaltraum|Seitenausgang']
}
for(const [n,gruppen] of Object.entries(wege)){
 const id=kennung(+n),m=karte(id),basis=plan(id),s=newGame(false,id)
 s.difficulty='normal'
 if(+n===3){
  const {steuern}=await import(new URL('tests/swiss-fahrer.mjs',root))
  steuern(s,basis,i=>step(s,i,1/120))
 }
 assert(!s.sw.seat)
 const vorher=veraendert,anz=proben
 for(const zug of gruppen){
  const p=zug.split('|').map(k=>basis.nodes[k])
  for(let i=1;i<p.length;i++){
   const e=basis.ways.find(e=>e.a.i===p[i-1].i&&e.b.i===p[i].i)
   const {a,b}=e||{a:p[i-1],b:p[i]}
   for(const u of [.15,.32,.5,.62,.85]){
    const x=a.x+(b.x-a.x)*u,z=a.z+(b.z-a.z)*u,y=grund(basis,x,z,a.y+(b.y-a.y)*u)
    if(y<0||!frei(s,x,y,z,.33,1.76))continue
    Object.assign(s.p,{x,y,z,ground:true})
    const roh=JSON.stringify(s)
    assert(frueher(roh),'Basis '+id+' '+zug)
    const q=lesen(roh),ort=[id,zug,x,y,z].join(' ')
    assert(q,ort)
    const r=q.p
    assert(stand(q,r.x,r.y,r.z,.33,1.76),ort)
    assert(Math.abs(untergrund(m,r.x,r.z,r.y)-r.y)<.19,ort)
    assert.equal(q.sw.phase,s.sw.phase);assert.equal(q.p.hp,s.p.hp)
    const weg=Math.hypot(r.x-x,r.y-y,r.z-z)
    if(weg>0){
     assert(!stand(q,x,y,z,.33,1.76)||Math.abs(untergrund(m,x,z,y)-y)>=.19,ort+' unnötig verschoben')
     veraendert++
    }
    const neu=lesen(JSON.stringify(q))
    assert.deepEqual([neu.p.x,neu.p.y,neu.p.z],[r.x,r.y,r.z])
    proben++
   }
  }
 }
 console.log(id,proben-anz,'Altstände',veraendert-vorher,'versetzt')
 assert(proben>anz)
}
console.log({proben,veraendert})
assert(veraendert>0)

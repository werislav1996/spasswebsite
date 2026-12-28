// Posten gegen die fertige, möblierte Karte prüfen, einschliesslich der
// ausgelagerten Arbeitsplätze. Kein vereinfachter Kollisionsersatz.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {stellen} from '../swiss-postenorte.js'
import {luftbesetzung} from '../swiss-dienstplan.js'
import {werkposten} from '../swiss-thun-dienst.js'
import {dienstPunkte,validSwissDienst} from '../swiss-dienst.js'
import {lesen} from '../swiss-lauf.js'
import {floorAt} from '../layout.js'
import {stand,len,eyes,dist,clear,face,angle} from '../space.js'
import {feldposten as posts,duty,rank} from '../dienst.js'
import {station,shelter,reserved} from '../dienst-wege.js'
import {ausblick} from '../swiss-deckung.js'
import {sitz,ausstieg} from '../swiss-fuhrpark.js'
import {abfahrt,konvoiSchritt} from '../swiss-konvoi.js'

const zahlen={},starts=new Set()
const auswahl=process.argv[2]?.split(',').map(Number)
let posten=0,insassen=0,reserven=0,runden=0,ecken=0,ausblicke=0
for(let n=1;n<=12;n++){
 if(auswahl&&!auswahl.includes(n))continue
 const s=newGame(false,'swiss'+String(n).padStart(2,'0')),m=karte(s.op)
 s.difficulty='normal'
 const frei=(q,r=.34)=>stand(s,q.x,q.y,q.z,r,1.76)&&Math.abs(floorAt(q.x,q.z,q.y,s)-q.y)<.3
 const alle=s.enemies,boden=alle.filter(e=>!e.board),reg=boden.filter(e=>!e.sw.reserve)
 const paare=new Set(reg.map(e=>e.sw.rolle)),fahr=alle.filter(e=>e.board&&!e.sw.reserve)
 const reserve=alle.filter(e=>e.sw.reserve),patrouillen=reg.filter(e=>e.sw.runde)
 posten+=reg.length;insassen+=fahr.length;reserven+=reserve.length;runden+=patrouillen.length
 starts.add(reg.slice(0,2).map(e=>e.sw.rolle).join('/'))
 assert(paare.size>=6&&patrouillen.length>=6&&new Set(alle.map(e=>e.posten)).size===alle.length)
 assert(validSwissDienst(s,m))
 const alt=lesen(JSON.stringify(s))
 assert(alt&&alt.enemies.every((e,i)=>e.sw.rolle===alle[i].sw.rolle&&e.posten===alle[i].posten))
 const neu=structuredClone(s);neu.enemies[0].sw.herkunft='falscher Ort'
 assert(!validSwissDienst(neu,m))
 let deckung=0,flanke=0,blick=0
 for(const e of alle){
  const k=e.posten,r=e.sw.rolle
  assert.equal(duty(e,s),posts[r],k)
  assert(e.sw.arbeit&&e.sw.herkunft&&e.sw.blick&&Number.isFinite(e.yaw),k)
  if(e.board){
   const v=s.sw.konvoi.find(v=>v.id===e.board)
   assert(v&&len(sitz(v,e.seat),e)<.005,k)
   continue
  }
  if(e.schlaf){
   assert(n===4&&m.props.some(b=>b.type==='bett'&&Math.abs(b.x-e.x)<.1&&Math.abs(b.back-e.z-.395)<.01&&frei(e)),k)
   continue
  }
  const feld=(s.sw.werk?werkposten:luftbesetzung(s.sw)).find(d=>d.arbeit===e.sw.arbeit&&d.stelle&&(d.ort===e.sw.herkunft||m.nodes[d.ort]?.name===e.sw.herkunft))
  assert((feld?len(feld.stelle,e)<.01:stellen[n][e.id])&&frei(e,.355),k+' · Stand')
  assert(!boden.some(o=>e!==o&&len(e,o)<1),k+' · Abstand')
  assert(!m.doors.some(q=>Math.abs(q.y-e.y)<2.35&&Math.abs(q.x-e.x)<q.w/2+.4&&Math.abs(q.z-e.z)<q.d/2+.4),k+' · Tür')
  if(e.sw.reserve)continue
  zahlen[r]=(zahlen[r]||0)+1
  assert(len(e,e.sw.blick)>.1&&Math.abs(angle(face(e,e.sw.blick)-e.yaw))<.001,k+' · Blick')
  if(e.kind==='shield')assert.deepEqual(e.shield,[1,1])
  if(e.sw.rang)assert(n===12&&rank(e,s)?.leader&&e.vest===46)
  for(const p of dienstPunkte(s,e))assert(frei(p),k+' · Dienstweg '+[p.x,p.y,p.z])
  const w=station(s,e)
  if(w){
   for(const p of [w.cover,w.entry,w.exit,w.back])assert(frei(p,.335),k+' · Ecke')
   flanke++
  }
  const threat=eyes(e.sw.blick),platz=shelter(s,e,threat,false)
  if(!platz)continue
  assert(frei(platz,.335)&&!reserved(s,e,platz)&&dist(e,platz)<5,k+' · Deckung')
  assert(!clear(s,threat,{...platz,y:platz.y+1.07}),k+' · Schutz')
  deckung++
  const q=ausblick(s,{...e,...platz,goal:e.sw.blick,cover:platz},reserved)
  if(q){
   assert(frei(q,.335)&&clear(s,eyes(q),threat)&&!reserved(s,e,q),k+' · Ausblick')
   blick++
  }
 }
 assert(flanke>0&&deckung>0,s.op+' · nutzbare Deckung')
 ecken+=flanke;ausblicke+=blick
 if(n===2){
  const werk=reg.filter(e=>e.sw.arbeit==='Werkzeug herausgeben')
  assert.equal(werk.length,2)
  for(const e of werk)assert(e.sw.herkunft==='Hangarwerkstatt'&&len(e,m.nodes.Hangarwerkstatt)<18)
  for(const seite of ['Nord','Süd']){
   const e=reg.find(q=>q.sw.herkunft==='Galerie '+seite)
   assert(e&&e.y>m.nodes.Abflughalle.y+2&&frei(e))
  }
 }
 if(n===6){
  // Die wirkliche Endausrichtung entscheidet, welcher Fuss auf den Poller
  // träfe. Den Wasserweg vollständig fahren und beide Schritte vermessen.
  const boot=s.sw.konvoi.find(v=>v.id==='swiss06/boot3'),leer=()=>{}
  abfahrt(s,boot,leer)
  for(let i=0;i<300*60&&boot.zustand!=='abgesetzt';i++){
   s.t+=1/60;konvoiSchritt(s,1/60,leer,leer,leer)
  }
  assert(boot.zustand==='abgesetzt'&&boot.strecke>1000&&boot.sitze.length===2)
  for(const [i,id] of boot.sitze.entries()){
   const p=ausstieg(boot,i),e=alle[id]
   assert(frei(p,.37)&&e.ausstieg>boot.stand&&!e.board&&len(p,e)<.01,e.posten+' · Bootsausstieg')
  }
 }
 if(n===3){
  const tor=reg.find(e=>e.sw.arbeit==='Werkhoftor sichern')
  assert(tor&&len(tor,m.nodes.Tor)<12&&len(tor,m.nodes.Ausfahrt)>800)
  assert.equal(new Set(alle.slice(7,13).map(e=>e.sw.herkunft)).size,5)
 }
 console.log(s.op,[reg.length,fahr.length,reserve.length,paare.size,patrouillen.length,flanke,deckung,blick].join(' / '))
}
if(!auswahl){
 assert.deepEqual([posten,insassen,reserven],[376,138,96])
 assert(runden>=130&&starts.size>=7&&ecken>130&&ausblicke>=20)
 assert.deepEqual(Object.keys(zahlen).sort(),Object.keys(posts).sort())
}else{
 assert(posten>0&&auswahl.every(n=>Number.isInteger(n)&&n>=1&&n<=12))
 if(auswahl.join(',')==='6,10')assert.deepEqual([posten,insassen,reserven],[32+41,34+60,16])
}
console.log('Alle Posten ·',posten,insassen,reserven,'Rundgänge',runden,'Eröffnungen',starts.size,'Ecken',ecken,'Ausblicke',ausblicke,zahlen)

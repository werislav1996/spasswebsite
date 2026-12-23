// Automatisierte Fahrten nur über step(). Die Speicherprofile existieren jeweils
// für einen Versuch im Arbeitsspeicher und haben keinen Zugriff auf Browserdaten.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {newGame,step} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {lauf} from '../swiss-lauf.js'
import {swissRoom,swissSound} from '../swiss-kulisse-ton.js'
import {fahrtZiel,pruefeFahrt} from '../swiss-fahrt.js'
import {angle,clamp,dist,face,len} from '../space.js'
import {steuern} from './swiss-fahrer.mjs'
import {spielen} from './swiss-weg.mjs'

const dt=1/120,rund=n=>+n.toFixed(2),ort=q=>[q.x,q.y,q.z].map(rund)
const karte3=karte('swiss03')
const schwarz=s=>s.sw.konvoi.find(v=>v.id==='swiss03/kolonne')
const fuss=modus=>karte3.guides[modus].slice(2).map(q=>q.name)
function start(stufe){
 const s=newGame(false,'swiss03')
 s.difficulty=stufe
 return s
}
function profil(){
 const db=new Map()
 const storage={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}
 return {sichern:s=>assert(lauf(storage).schreibe(s)),laden:()=>lauf(storage).weiter(),kampagne:lauf(storage)}
}
function bestand(s){
 const {sw}=s
 return {ort:ort(s.p),hp:s.p.hp,panzer:s.p.armor,phase:sw.phase,cp:s.checkpoint,
  sitz:sw.seat,fahrzeuge:sw.ride.flotte,wagen:sw.konvoi,
  personen:s.enemies.map(e=>[e.posten,e.hp,e.board,e.seat,e.ausstieg,e.escaped]),
  waffen:s.w.slots.map(w=>w&&[w.id,w.mag,w.reserve]),vorrat:sw.vorrat,tueren:sw.doors}
}
function pruefeStand(s,neu){
 assert(neu&&neu.mode==='play','Spielstand nicht lesbar bei '+ort(s.p))
 const daten=g=>JSON.parse(JSON.stringify(bestand(g)))
 assert.deepEqual(daten(neu),daten(s))
 assert(pruefeFahrt(neu,karte3))
 const ids=[...neu.sw.ride.flotte,...neu.sw.konvoi].map(v=>v.id)
 assert.equal(new Set(ids).size,ids.length)
}
function ziel(s){
 assert.equal(s.mode,'report')
 assert(s.sw.done&&s.sw.passed.car1&&s.sw.passed.car2&&!s.sw.seat)
 assert.deepEqual(s.sw.rows.map(r=>r.name),['Parkrampe','Tunnelportal','Rasthof','Servicehalle','Werkhof','Waldrand'])
 assert(s.sw.rows.every(r=>r.t>0&&r.from!==null&&r.end))
 assert(s.sw.ride.flotte.every(v=>v.state==='abgestellt'))
 const {kampagne,laden}=profil(),bericht=kampagne.ziel(s)
 assert.equal(kampagne.bericht(3).rows.length,6)
 for(const g of [kampagne.naechste(bericht),laden()]){
  assert.equal(g?.op,'swiss04')
  assert.equal(g.difficulty,s.difficulty)
  assert(len(g.p,karte(g.op).nodes.Waldtor)<.01)
 }
 console.log(JSON.stringify({stufe:s.difficulty,sekunden:rund(s.sw.active),hp:s.sw.ride.flotte.map(v=>rund(v.hp)),
  parkpositionen:s.sw.ride.flotte.map(ort),phasen:s.sw.rows.map(r=>rund(r.from)),ergebnis:'04 Waldtor'}))
}

// Alle regulären Speicherereignisse und je eine zusätzliche Momentaufnahme
// unmittelbar vor und nach dem Einsteigen im Werkhof. Für den Altvergleich
// kommen Fahrer, Spiel und Schreiber aus einem separaten Basisverzeichnis.
async function staende(basis){
 const modul=datei=>import(basis?pathToFileURL(resolve(basis,datei)):new URL('../'+datei,import.meta.url))
 const {newGame}=await modul('mission.js'),{spielen:aufnahme}=await modul('tests/swiss-weg.mjs')
 const {lauf:schreiber}=await modul('swiss-lauf.js')
 const s=newGame(false,'swiss03'),staende=new Map(),db=new Map()
 s.difficulty='normal'
 const l=schreiber({getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)})
 function sichern(key,g){
  assert(l.schreibe(g))
  staende.set(key,db.get('nassfutter.fehldruck.swissman.v1.aktuell'))
 }
 aufnahme(s,0,(e,g)=>{
  if(e.type==='swissSave')sichern(e.landung??e.einstieg??g.stage,g)
 },{
  zuFuss(g,i){if(i.use&&g.stage===5&&g.p.x>2995)sichern('vor',g)},
  vorTakt(g){
   if(g.sw.seat==='car2'&&g.sw.ride.flotte[1].speed>7&&!staende.has('nach'))sichern('nach',g)
  }
 })
 ziel(s)
 assert.deepEqual([...staende.keys()],[2,3,'car1',4,5,'vor',...basis?[]:['car2'],'nach'])
 for(const [key,raw] of staende){
  const alt=JSON.parse(raw),storage=profil()
  // Nur eingelesene Originaldaten verwenden. Die Prüfung vergleicht sämtliche
  // Wagen, Sitze, Türzustände, Magazine und Teilentnahmen mit dem Original.
  const neu=lauf({getItem:k=>k.endsWith('.aktuell')?raw:null}).weiter()
  if(basis){
   // Beim alten Netz sind die Kabinen- und Fahrspurkoordinaten verschieden.
   // Nach der einmaligen Migration muss der gesamte neue Stand stabil bleiben.
   assert(neu&&neu.sw.strasse===2)
   for(const wert of [g=>g.sw.ride.flotte.map(v=>[v.id,v.hp,v.km]),
    g=>g.sw.konvoi.map(w=>[w.id,w.hp,w.escaped,w.sitze,w.zustand]),
    ...['hp','panzer','phase','cp','sitz','personen','waffen','vorrat','tueren'].map(k=>g=>bestand(g)[k])
   ])assert.deepEqual(wert(neu),wert(alt))
  }else pruefeStand(alt,neu)
  storage.sichern(neu)
  const g=storage.laden()
  pruefeStand(neu,g)
  console.log(JSON.stringify({quelle:basis?'Referenz':'aktuell',punkt:key,ort:ort(g.p),sitz:g.sw.seat,
   schaden:rund(340-g.sw.ride.flotte[0].hp),entnahmen:Object.values(g.sw.vorrat.funde).reduce((a,b)=>a+b.genommen,0)}))
  if(key==='car1'){
   let feuer=0
   for(let t=0;t<120*60&&g.mode==='play';t++)step(g,{},dt,e=>{
    if(e.type==='hostile')feuer++
    assert.notEqual(e.type,'swissSave')
   })
   assert.equal(g.mode,'dead')
   assert(feuer>0)
   console.log('Tod nach',rund(g.t-alt.t),'s, gegnerisches Feuer',feuer)
   const erneut=storage.laden()
   pruefeStand(neu,erneut)
   spielen(erneut,0,()=>{},{leitweg:fuss(0)})
   ziel(erneut)
  }else{
   const x=g.p.x
   for(let j=0;j<60;j++)step(g,{z:g.sw.seat?1:.65},dt)
   assert(g.mode==='play'&&g.p.x>x,'Fortsetzung '+key)
   if(key==='nach'){
    steuern(g,karte3,i=>step(g,i,dt))
    spielen(g,0,()=>{},{leitweg:['Waldrand']})
    ziel(g)
   }
  }
 }
}

// Fahrersitz am Hang beziehungsweise vor der Kolonne verlassen. Die KI
// läuft während der Unterbrechung weiter. Das Auto bleibt an seinem Ort.
function zwischenhalt(s,warte){
 const v=s.sw.ride.flotte[0],km=v.km
 assert.equal(fahrtZiel(s,karte3)?.aktion,'aus')
 step(s,{use:true},dt)
 for(let j=0;j<240&&s.sw.seat;j++)step(s,{},dt)
 assert.equal(v.state,'abgestellt')
 for(let j=0;j<120*9&&warte();j++)step(s,{},dt)
 assert(!warte())
 assert.equal(fahrtZiel(s,karte3)?.aktion,'ein')
 step(s,{use:true},dt)
 for(let j=0;j<240&&v.state==='ein';j++)step(s,{},dt)
 assert(v.state==='fahrt'&&s.sw.seat===v.id&&km===v.km)
}
function sonderfahrt(langsam){
 const s=start(langsam?'easy':'normal'),v=s.sw.ride.flotte[0],q=schwarz(s)
 const option={ufer:langsam,obst:langsam,tempo:langsam?18:35}
 let halt,rueckweg=0,verloren=0
 steuern(s,karte3,i=>{
  if(!halt&&langsam&&dist(v,karte3.nodes.Rampenkrone)<14){
   for(let j=0;j<240&&v.speed>0;j++)step(s,{jump:true},dt)
   halt=ort(v)
   assert(v.y>1&&v.speed===0)
   const vor=v.x,bis=s.t+1.2
   zwischenhalt(s,()=>s.t<bis)
   for(let j=0;j<145;j++)step(s,{z:-.66},dt)
   for(let j=0;j<120&&v.speed<0;j++)step(s,{jump:true},dt)
   rueckweg=vor-v.x
   assert(rueckweg>2&&v.speed===0)
  }
  if(!langsam&&!halt&&v.antrieb.hall&&dist(v,karte3.nodes['Notnische West'])<18){
   // Seit dem Kurvenumbau ist die Sehne Portal–Röhre keine Fahrspur.
   // Mit aktueller Tangente auf der eigenen Fahrbahn zum Halt kommen.
   for(let j=0;j<360&&v.speed>0;j++)step(s,{jump:true},dt)
   halt=ort(v)
   assert(v.antrieb.hall&&v.speed===0)
   const bis=s.t+1.6
   zwischenhalt(s,()=>s.t<bis)
   option.tempo=29.4
  }
  if(q.strecke>0&&q.x>v.x&&dist(v,q)>414)verloren+=dt
  step(s,i,dt)
 },langsam,option)
 assert(halt)
 const vorne=q.strecke
 if(langsam)assert(verloren>10&&vorne>1000)
 else assert(vorne>0&&q.sitze.every(id=>s.enemies[id].board===q.id||s.enemies[id].ausstieg||!s.enemies[id].hp))
 const modus=+langsam
 spielen(s,modus,()=>{},{leitweg:fuss(modus),...option})
 assert.equal(schwarz(s),q)
 assert(q.strecke>=vorne)
 assert.equal(s.sw.konvoi.filter(w=>w.id===q.id).length,1)
 console.log(JSON.stringify({halt,rueckweg:rund(rueckweg),vorausAusserSichtweite:rund(verloren),
  kolonne:ort(q),strecke:rund(q.strecke),zustand:q.zustand,weiter:q.weiter}))
 ziel(s)
}

// Gleiche Eingaben wie swiss-panzer auto. Nach dem Übergang steht Martin
// bereits neben dem Fahrzeug, auch beim letzten Ausstieg ohne Speicherereignis.
function matrix(ufer,obst){
 const s=start('normal'),ausstieg={},klang=[],history=new Map()
 let sitz=s.sw.seat
 spielen(s,+ufer,()=>{},{ufer,obst,nachTakt(g){
  if(sitz&&!g.sw.seat)ausstieg[sitz]=ort(g.p)
  sitz=g.sw.seat
  const messort=(ufer?['Felssporn','Uferkurve','Haltebucht']:['Spurende','Notnische West','Seefenster'])[klang.length]
  const x=karte3.nodes[messort]?.x
  if(sitz!=='car1'||x==null||g.p.x<x)return
  // Nur Parameter abgreifen, kein AudioContext und keine Lautsprecherausgabe.
  const spur=new Map()
  swissSound(g,history,()=>{},()=>{},(key,pegel,pan,zeit,filter,rate,id)=>{
   assert(!spur.has(id),'Doppelte Tonspur '+id)
   spur.set(id,pegel)
  },false)
  const raum=swissRoom(g),hall=spur.get('fahrHall'),innen=messort==='Notnische West'
  assert.equal(raum,innen?'tube':'cabin')
  assert.equal(hall,innen?spur.get('fahrDiesel')*.46:0)
  if(innen)assert(hall>0)
  klang.push([x,raum,+hall.toFixed(4)])
 }})
 assert.equal(klang.length,3)
 assert.deepEqual(Object.keys(ausstieg),['car1','car2'])
 console.log(JSON.stringify({ufer,obst,ausstieg,klang}))
 ziel(s)
}

const [gruppe='alle',basis]=process.argv.slice(2)
assert(['alle','halt','langsam','stand','alt','schwer','ring','matrix'].includes(gruppe))
if(gruppe==='matrix')for(const ufer of [false,true])for(const obst of [false,true])matrix(ufer,obst)
if(gruppe==='alt')assert(basis,'Pfad zum unveränderten fehldruck-Verzeichnis fehlt')
if(gruppe==='alle'||gruppe==='halt')sonderfahrt(false)
if(gruppe==='alle'||gruppe==='langsam')sonderfahrt(true)
if(gruppe==='alle'||gruppe==='schwer'){
 const s=start('hard')
 spielen(s,1)
 ziel(s)
}
if(gruppe==='alle'||gruppe==='ring'){
 const s=start('normal'),wechsel=[]
 spielen(s,0,(e,g)=>{
  if(e.type==='swissSave'&&!e.landung&&!e.einstieg)wechsel.push([g.stage,...ort(g.p)])
 },{leitweg:['Parkrampe','Halten','Aussenring','Nordtor','Werkhof','Waldrand']})
 assert.deepEqual(wechsel.map(q=>q[0]),[2,3,4,5])
 assert(wechsel[2][1]>2800&&wechsel[2][3]<-60&&wechsel[3][1]>2990)
 console.log('Umfahrung',JSON.stringify(wechsel))
 ziel(s)
}
if(gruppe==='alle'||gruppe==='stand')await staende()
if(gruppe==='alt')await staende(basis)

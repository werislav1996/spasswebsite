// Teilproben verzweigen von wirklich erspielten Takten. Keine
// Positionszuweisung, kein Abschalten der KI, keine Missionsschalter.
import assert from 'node:assert/strict'
import {newGame,step,focus} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {lesen} from '../swiss-lauf.js'
import {fundorte,fundziel,erreichbar,menge} from '../swiss-versorgung.js'
import {face,angle,dist,stand,eyes,wall} from '../space.js'
import {spielen} from './swiss-weg.mjs'
import {greifbar,patronen} from '../beute.js'
import {swissRoom,swissSound} from '../swiss-kulisse-ton.js'
import {wetterlage} from '../swiss-wetter.js'
const m=karte('swiss03'),dt=1/120
const ort=p=>[p.x,p.y,p.z].map(a=>+a.toFixed(2))
function tick(s,i={}){
 step(s,i,dt)
 assert.equal(s.mode,'play','Spiel unterbrochen bei '+ort(s.p))
}
function lauf(s,...ziele){
 const p=s.p
 for(const [x,z,y=0] of ziele){
  const ziel={x,z}
  for(let i=0;dist(p,ziel)>.065;i++){
   assert(i<1800,'Weg blockiert '+ort(p)+' zum Ziel '+[x,y,z])
   tick(s,{z:1,dx:angle(face(p,ziel)-p.yaw),dy:-p.pitch})
  }
  assert(Math.abs(p.y-y)<.2,'Falsche Höhe bei '+ort(p))
 }
}
function sprung(s,dx,dz){
 const p=s.p,ansatz=ort(p)
 tick(s,{dx:angle(face(p,{x:p.x+dx,z:p.z+dz})-p.yaw),z:1,jump:true})
 assert(!p.ground||s.transit,'Kein Absprung '+ansatz)
 for(let i=0;i<210&&(!p.ground||s.transit);i++)tick(s,{z:i<26?1:0})
 assert(p.ground&&!s.transit,'Keine Landung '+ansatz+' → '+ort(p))
 const boden={...p}
 for(const [x,z] of [[0,-1],[0,1],[1,0],[-1,0]]){
  for(let i=0;i<27;i++)tick(s,{x,z})
  if(dist(boden,p)>.32)break
 }
 assert(dist(boden,p)>.32,'Fest nach Landung '+ansatz+' → '+ort(boden)+' → '+ort(p))
 console.log('Sprung',ansatz,'→',ort(boden),'→',ort(p))
}
function galerie(s){
 lauf(s,[2818,14],[2818,1.4],[2828,1.4,3.6],[2850,1.4,3.6],[2860,1.4])
 lauf(s,[2850,1.4,3.6],[2828,1.4,3.6],[2818,1.4])
 console.log('Beide Aufgänge',s.p.hp)
}

const g=newGame(false,'swiss03')
g.difficulty='normal'
const takte={}
spielen(g,0,()=>{},{nachTakt(s){
 if(!s.sw.seat&&s.sw.phase===3&&s.p.x>2729)takte.platz??=JSON.stringify(s)
 if(!s.sw.seat&&dist(s.p,m.nodes.Gastraum)<1)takte.gast??=JSON.stringify(s)
 if(!s.sw.seat&&dist(s.p,m.nodes.Waschplatz)<1)takte.wasser??=JSON.stringify(s)
 if(!s.sw.seat&&s.sw.phase===4&&s.p.x>2821)takte.halle??=JSON.stringify(s)
 if(!s.sw.seat&&s.sw.phase===5&&s.p.x>2990)takte.hof??=JSON.stringify(s)
 if(!takte.tausch&&!s.sw.seat&&s.sw.phase===3&&!s.pose&&!s.w.reload){
  const e=s.enemies.find(e=>e.drop&&['mp','pump','lever','carbine','compact'].includes(e.drop.gun.id)&&
   dist(s.p,e.drop)<1.48&&greifbar(s,e.drop))
  if(e){takte.tausch=JSON.stringify(s);takte.posten=e.id}
 }
}})
assert.equal(g.mode,'report')
function start(key='halle'){
 const s=lesen(takte[key])
 assert(s&&s.mode==='play'&&!s.sw.seat)
 return s
}

// Raumkanäle aus der gespielten Szene. Keine Messung am Lautsprecher.
for(const [key,raum] of [['gast','office'],['halle','rotary'],['wasser','street']]){
 const s=start(key),quellen=[]
 assert.equal(swissRoom(s),raum)
 swissSound(s,new Map(),()=>{},(name,p,pegel)=>quellen.push({name,p,pegel}),()=>{},false)
 const regen=quellen.filter(q=>q.name==='rain'),duese=quellen.filter(q=>q.name==='waterJet')
 assert.equal(regen.length,1)
 assert.equal(duese.length,1)
 // Der Regen wechselt während des Laufs. Innen dämpft ihn das Hallendach.
 const regenmenge=wetterlage(m.n,s.t).menge
 assert(regenmenge>0)
 assert.equal(regen[0].pegel,(key==='wasser'?1:.16)*regenmenge*.196)
 assert.equal(duese[0].pegel,key==='wasser'?.56:0)
 if(key==='wasser')assert.equal(duese[0].p,m.nodes.Waschplatz)
}

// Weder Deckenkante noch Treppenwangen sollen bis in die Durchgangshöhe ragen.
const oben=start()
for(let x=2827.48;x<=2850.53;x+=.25){
 const z=3.32
 assert.equal(untergrund(m,x,z,0),0)
 assert.equal(untergrund(m,x,z,3.6),3.6)
 assert(stand(oben,x,0,z,.32,2.12)&&stand(oben,x,3.6,z,.32,2.12))
 const decke=wall(oben,{x,y:1.6,z},{x:0,y:1,z:0},3)
 assert(decke.d>1.6&&decke.d<2.1,'Hallenhöhe bei '+x)
}
galerie(oben)
// Gerade und schräge Sprünge an Torzarge, Werkbank, Reifen, Treppe,
// Geländerende und Längsseite. Nach dem Überspringen kann der Weg
// zurück durch das Hindernis blockiert sein, also vier Richtungen prüfen.

for(const a of [0,.41]){
 {const s=start();lauf(s,[2818,15],[2816.51,13.25]);sprung(s,-1,a)}
 {const s=start();lauf(s,[2822,26.88],[2828.66,30.85]);sprung(s,a,1)}
 {const s=start();lauf(s,[2822,26.88],[2829.09,26.9],[2829.11,25.1]);sprung(s,a,-1)}
 {const s=start();lauf(s,[2818,14],[2818,1.4],[2823,1.4,1.8]);sprung(s,1,a)}
 {const s=start();lauf(s,[2818,14],[2818,1.4],[2828,1.4,3.6],[2828.04,3.38,3.6]);sprung(s,-1,a)}
 {const s=start();lauf(s,[2818,14],[2818,1.4],[2831,1.4,3.6],[2831,3.5,3.6]);sprung(s,a,1)}
}

function bestand(s){
 return {waffen:s.w.slots.map(g=>[g.id,g.mag,g.reserve]),funde:s.sw.vorrat.funde}
}
function laden(s){
 const neu=lesen(JSON.stringify(s))
 assert(neu)
 assert.deepEqual(bestand(neu),bestand(s))
 return neu
}
const s=start()
lauf(s,[2818,14],[2817.47,7.44])
const kiste=fundorte(s).find(f=>f.art==='gross')
assert.equal(kiste.raum,'Servicehalle')
const b=fundziel(kiste),p=s.p
assert(erreichbar(s,kiste))
tick(s,{dx:angle(face(p,b)-p.yaw),dy:Math.atan2(b.y-eyes(p).y,dist(p,b))-p.pitch})
assert.equal(focus(s).extra,kiste.id)
const vorher=menge(s,kiste)
tick(s,{use:true})
const rest=menge(s,kiste)
assert(rest>0&&rest<vorher)
const weiter=laden(s)
assert.equal(focus(weiter)?.extra,kiste.id)
tick(weiter,{use:true})
assert.equal(menge(weiter,kiste),rest)
assert.deepEqual(bestand(weiter),bestand(s))

const h=start('hof'),vorrat=fundorte(h).find(f=>f.raum==='Werkhof')
assert.equal(vorrat.art,'klein')
const mengeVor=menge(h,vorrat)
lauf(h,[2994.48,30],[2994.63,9.36])
assert(menge(h,vorrat)<mengeVor)
const geladen=laden(h)
for(let i=0;i<30;i++)tick(geladen,{autoAmmo:true})
assert.deepEqual(bestand(geladen),bestand(h))
console.log('Manuell entnommen',vorher-rest,'Rest',rest,'automatisch',mengeVor-menge(h,vorrat))

// Tatsächlich abgelegte Dienstwaffe tauschen. Inventar und Rest auf
// dem Boden müssen zusammen vor und nach beiden Griffen gleich bleiben.
const tausch=start('tausch'),id=takte.posten
const bilanz=q=>[...q.w.slots,q.enemies[id].drop.gun].map(g=>[g.id,patronen(g),g.herkunft]).sort()
const vorherWaffen=bilanz(tausch)
function wechseln(q){
 const d=q.enemies[id].drop,p=q.p,modell=d.gun.id
 tick(q,{dx:angle(face(p,d)-p.yaw),dy:Math.atan2(d.y-eyes(p).y,dist(p,d))-p.pitch,autoAmmo:false})
 for(let i=0;i<8&&focus(q)?.extra!==id;i++)tick(q,{cycleFocus:true,autoAmmo:false})
 assert.equal(focus(q)?.key,'loot')
 assert.equal(focus(q)?.extra,id)
 tick(q,{use:true,autoAmmo:false})
 assert(q.w.slots.some(g=>g.id===modell))
 assert(q.enemies[id].drop.exchanged)
 const neu=laden(q)
 assert.deepEqual(bilanz(neu),vorherWaffen)
 return neu
}
const getauscht=wechseln(tausch)
console.log('Dienstwaffe',id,getauscht.w.slots.map(g=>g.id))
wechseln(getauscht)

// Die Parkreihe und beide Höfe auch abseits der Guides queren.
const platz=start('platz')
lauf(platz,[2728.82,-2.12],[2726,-2.12],[2719.54,-3.1],[2719.54,3.34],[2725.1,3.34],[2728.86,5.31])
const hof=start('hof')
lauf(hof,[2995,33],[2986,27],[2997.5,19],[3008,19],[3008,7],[3003,3])
const wasser=start('wasser')
lauf(wasser,[2848,88],[2848,80],[2860,80],[2860,96],[2851,96],[2851,84])
console.log('Querwege Parkplatz, Werkhof und Waschplatz',...[platz,hof,wasser].map(s=>ort(s.p)))

// Über die drei früheren Lücken auf den Hof und wieder zurück.
for(const x of [2813,2880,2956])assert.equal(untergrund(m,x,55,0,'belag'),'wet')
const quer=[[2848,88],[2848,81],[2813,81],[2813,55],[2847,55],[2880,55],[2918,55],[2956,55],[2989,55]]
const wiese=start('wasser')
lauf(wiese,...quer,...quer.slice(0,-1).reverse())
assert(!stand(wiese,2956,0,9.5))
assert.equal(untergrund(m,2956,8,0),-50)

// Das Rost und seine beiden gelben Kanten liegen auf der Nebenroute.
const seite=newGame(false,'swiss03')
seite.difficulty='normal'
spielen(seite,1,()=>{},{ufer:true,obst:true,nachTakt(s){
 if(!s.sw.seat&&dist(s.p,m.nodes.Werkgrube)<1)takte.grube??=JSON.stringify(s)
}})
assert.equal(seite.mode,'report')
for(const j of [-1,1])for(const a of [0,.41]){
 const s=start('grube')
 lauf(s,[2787,87],[2787+j*2.81,87],[2787+j*2.81,82.46])
 sprung(s,-j,a)
}

// node tests/sonderblick.mjs
// Isolierte Proben für Zielerfassung und Wachdienst. Die Eingabefahrten
// in sondereinsaetze.mjs verwenden weiterhin die vollständige Besetzung.
import assert from 'node:assert/strict'
import {aimHit,order} from '../combat.js'
import {auftrag,postenDienst} from '../dienstplan.js'
import {editions} from '../extras.js'
import {newGame} from '../mission.js'
import {clear,dist,stand,wall} from '../space.js'

const oeffnungen={tower:24,depot:12,tunnel:8,vault:18}
const posten={tower:'Negativtisch',depot:'Rangierfunk',tunnel:'Rollbehälter',vault:'Kundensaal'}
function streife(id,verletzt){
 const s=newGame(false,id),e=s.enemies.find(q=>auftrag(s,q)[0]===posten[id])
 assert(e)
 const weg=auftrag(s,e)[4],dt=1/120
 if(verletzt)e.limpUntil=120
 let halt=0
 for(let i=0;i<120*120;i++){
  const alt={x:e.x,z:e.z},vor=e.halt||0
  s.t+=dt
  postenDienst(s,e,dt,()=>{},order)
  assert(dist(e,alt)<.012&&stand(s,e.x,e.y,e.z,.299),e.posten+' Bewegung bei '+[e.x,e.y,e.z])
  assert(!e.kehre,e.posten+' kehrt um bei '+[e.x,e.z,vor])
  if(vor!==e.halt&&e.halt!=null){
   if(!e.halt)assert.equal(halt,weg.length,e.posten)
   else assert.equal(e.halt,++halt,e.posten)
  }
  if(halt===weg.length&&e.halt===0&&dist(e,e.home)<.39)return s.t
 }
 assert.fail(e.posten+' bleibt stehen bei '+[e.x,e.y,e.z,halt])
}

function rahmen(id){
 const s=newGame(false,id),e=s.enemies.find(e=>e.kind==='guard')
 s.enemies=[e]
 let anzahl=0
 for(const b of editions[id].solids)if(b.kind==='bauSturz'){
  const y=b.y-b.h/2-2.43,quer=b.w>b.d
  // Der Sturz der Wertschleuse ruht auf beiden Panzerwangen. Die lichte
  // Weite ergibt sich aus dem Abstand ihrer Innenkanten.
  const wangen=editions[id].solids.filter(q=>q.kind==='panzerwange'&&Math.abs(q.x-b.x)<=b.w/2&&Math.abs(q.z-b.z)<=q.d/2+.001)
  const halb=wangen.length?Math.min(...wangen.map(q=>Math.abs(b.x-q.x)-q.w/2)):(quer?b.w:b.d)/2
  const ort=(abstand,seitlich)=>({x:b.x+(quer?seitlich:abstand),y,z:b.z+(quer?abstand:seitlich)})
  // Die linke Wange reicht weit in die Schleuse hinein. Erst hinter
  // ihrem Ende hat eine Person auch seitlich der Öffnung Platz.
  for(const seite of [-1,1])for(const versatz of [0,halb-.055,-halb+.055,halb+.055,-halb-.055]){
   const rand=wangen.filter(q=>(q.x-b.x)*versatz>0)
   const tiefe=Math.max(.59,...rand.map(q=>q.z+q.d/2-b.z+.42)),reichweite=.59+tiefe
   const von=ort(seite>0?-.59:tiefe,versatz),ziel=ort(seite>0?tiefe:-.59,versatz),frei=Math.abs(versatz)<halb
   const name=[id,b.titel,b.x,y,b.z,seite,versatz].join(' ')
   assert(stand(s,ziel.x,y,ziel.z,.3)&&stand(s,von.x,y,von.z,.33),name+' Standort')
   Object.assign(e,ziel)
   for(const hoehe of [1.13,1.65]){
    const a={...von,y:y+hoehe},z={...ziel,y:y+hoehe},v={x:quer?0:seite,y:0,z:quer?seite:0}
    const treffer=aimHit(s,a,v,reichweite)
    assert.equal(clear(s,a,z),frei,name+' Blick')
    assert.equal(wall(s,a,v,reichweite).body==null,frei,name+' Wand')
    assert.equal(treffer.victim===e,frei,name+' Person')
    if(!frei)assert(treffer.body&&treffer.d<(seite>0?.59:tiefe),name+' Deckung')
    anzahl++
   }
  }
 }
 assert.equal(anzahl,oeffnungen[id]*20,id+' Anzahl der Rahmenproben')
 return anzahl
}
// Der Lesesaal blickt offen in die Lobby. Über dem Sitzungssaal
// halten die Scheibe und ihre Stahlrippen Schüsse von beiden Seiten auf.
{
 const s=newGame(false,'tower')
 assert(stand(s,39.8,5,25))
 assert(clear(s,{x:39.8,y:6.65,z:25},{x:29,y:1,z:26}),'Blick vom Lesesaal zum Empfang')
 for(const [x,art] of [[27,'dachglas'],[29,'glasrippe']]){
  assert(stand(s,x,15,57))
  const oben={x,y:16.65,z:57},unten={x,y:10.95,z:53}
  for(const [a,b] of [[oben,unten],[unten,oben]]){
   const treffer=wall(s,a,{x:0,y:b.y-a.y,z:b.z-a.z},1)
   assert.equal(treffer.body?.kind,art)
  }
 }
}
for(const id of Object.keys(posten)){
 const gesund=streife(id,false),verletzt=streife(id,true)
 assert(verletzt>gesund)
 console.log(id,posten[id],gesund.toFixed(1),'s und verletzt',verletzt.toFixed(1),'s,',rahmen(id),'Sichtlinien')
}

// node tests/meggen-park.mjs [nur-geometrie]
// Die Querproben lesen den unveränderten Kollisionsindex. Der anschliessende
// Frühbesuch spielt ab Waldtor mit Eingaben aus swiss-weg bis zum Bericht.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {gang,weg} from '../swiss-wege.js'
import {clear,stand} from '../space.js'
import {spielen} from './swiss-weg.mjs'

const m=karte('swiss04'),N=m.nodes,s=newGame(false,m.id)
s.difficulty='normal'
const platz=(x,z,y)=>({x,y,z})
const flaechen=[
 [-60,-56,4],[-32,-44,4],[-32,-2,4],[-34,18,4],[-59,40,4],[-35,36,4],
 [35,-20,0],[57,-20,0],[38,6,0],[17,22,4],[5,21,4],[23,30,4],[14,34,4],
 [15,45,4],[12,66,0],[-19,69,0],[-3,60,0],[18,70,0],[28,68,0],
 [-23,14.5,0],[-17,14,0],[-13,7,0],[-15,4,4],[-12,19,4]
]
for(const [x,z,y] of flaechen){
 assert.equal(untergrund(m,x,z,y),y,'Boden '+[x,z,y])
 assert(stand(s,x,y,z),'Stand '+[x,z,y])
}
assert(!stand(s,-15,0,4),'Kein zweiter Laufboden in der Aufschüttung')
assert(!stand(s,13,4,30),'Das Becken ist kein Laufboden')
assert(!stand(s,36,0,-16.5),'Der alte Baum braucht einen Stamm')
const strecken=[]
function zwischen(p,q){
 const id=p.door??q.door
 for(const [a,b] of [[p,q],[q,p]]){
  assert(gang(s,a,b,id),'Versperrt '+JSON.stringify([a.name??a,b.name??b]))
  strecken.push([a,b])
 }
}
for(const e of m.ways.filter(e=>e.park))zwischen(e.a,e.b)
for(const [von,nach] of [['Pförtnerloge','Waschraum'],['Gästezimmer','Bibliothek'],['Bootshaus','Badesteg'],['Pergola','Gartenpforte']]){
 const route=weg(s,N[von],N[nach],true)
 assert(route.length,'Kein Weg ab '+von)
 let a=N[von]
 for(const b of route){zwischen(a,b);a=b}
}
// Quer zur Wegeachse, hinter den Stützen, beidseits des alten Baums,
// rund um das Wasser und auf beiden Seiten unter dem Garagensturz.
for(const [y,...ecken] of [
 [4,[-59,32.5],[-59,45.63],[-39,45.63],[-39,32.5],[-59,32.5]],
 [4,[-39,32.5],[-29,32.5],[-22,25],[-16,20]],
 [0,[33.5,-14],[33.5,-19.2],[38,-19.2],[38,-14],[33.5,-14]],
 [4,[4.5,16],[4.5,21.4],[22.8,21.4],[22.8,39],[4.5,39],[4.5,21.4]],
 [4,[28.5,26],[28.5,30],[22.8,30],[22.8,21.4]],
 [0,[-23,7],[-23,15],[-4,15],[-4,7],[-23,7]],
 [0,[-4,8.6],[.6,8.6]],[0,[-4,12.4],[.6,12.4]],
 [0,[-17,69],[15,69],[15,62],[10,62]],
 [0,[-11,77],[-11,95],[-14,95],[-14,77]]
]){
 for(let i=1;i<ecken.length;i++)zwischen(platz(...ecken[i-1],y),platz(...ecken[i],y))
}
const sichten=[
 [[21.1,61,1.63],[21.1,57,1.58],false], // Laden
 [[24.8,61.72,1.61],[24.8,57,1.5],true], // zweite Hälfte
 [[25.8,65.83,1.63],[25.8,75,.44],true], // Fenster zum Holzsteg
 [[14,16,5.64],[12,29,3.9],true], // Wintergarten zum Pool
 [[21.5,14,9.65],[19.15,58.96,2.43],true] // Balkon zur Bootshauslaterne
]
for(const [a,b,erwartet] of sichten){
 assert(stand(s,a[0],a[2]-1.61,a[1]),'Standpunkt '+a)
 assert.equal(clear(s,platz(...a),platz(...b),.04,true),erwartet,'Sichtlinie '+[a,b])
}
console.log(JSON.stringify({flaechen:flaechen.length,richtungen:strecken.length,sichten:sichten.length}))
if(!process.argv.includes('nur-geometrie')){
 let ersterSteg=false,gesichert=false
 const leitweg=['Waldtor','Rosengarten','Pergola','Gartenpforte','Poolrand','Seeweg','Badesteg',
  'Seeweg','Poolrand','Terrasse','Wohnzimmer','Haupttreppe','Galerie','Bibliothek','Dachflur',
  'Schnitt','Regie','Seitengang','Aussentreppe','Badesteg']
 const lauf=spielen(s,0,()=>{},{leitweg,nachTakt:()=>{
  if(!ersterSteg&&Math.hypot(s.p.x-N.Badesteg.x,s.p.z-N.Badesteg.z)<1.5){
   assert(!s.sw.evidence&&!s.sw.done&&s.mode==='play')
   ersterSteg=true
  }
  if(s.sw.evidence&&!gesichert){
   assert(ersterSteg&&Math.abs(s.p.y-12)<.3)
   gesichert=true
  }
 }})
 assert(ersterSteg&&gesichert&&s.sw.done)
 console.log(JSON.stringify({ersterSteg,gesichert,modus:s.mode,meter:lauf.meter,sekunden:lauf.sekunden,hp:lauf.hp,reserve:lauf.reserve}))
}

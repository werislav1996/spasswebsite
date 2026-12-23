// Durchläufe ab dem Kapitelstart mit echten Eingaben, unverändertem Dienst
// und den ursprünglichen Kontrollpunkten. Keine Kamera- oder Startversetzung.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {lesen} from '../swiss-lauf.js'
import {spielen} from './swiss-weg.mjs'
import {karte} from '../swiss-karte.js'
import {inDeckung} from '../swiss-fahrzeugrahmen.js'
import {stand} from '../space.js'
for(const id of process.argv.slice(2).length?process.argv.slice(2):['10a','10b','11a','11b','11c']){
 const op='swiss'+id.slice(0,2),m=karte(op),s=newGame(false,op),alt=id.endsWith('b')
 s.difficulty='normal'
 const pfad=m.guides[+alt].map(q=>q.name),speicher=[],seen=new Set()
 if(id==='10a')pfad.splice(1,0,'Wehrsteg')
 if(id==='10b')pfad.splice(pfad.indexOf('Nordhalle')+1,0,'Reprografie','Druckvorstufe','Hofgasse')
 if(id==='11c')pfad.splice(pfad.indexOf('Requisite')+1,1,'Malersaal','Fundus')
 const ergebnis=spielen(s,+alt,(e,g)=>{
  if(e.type==='swissSave'){assert(lesen(JSON.stringify(g)),'Laden '+g.sw.phase);speicher.push(g.sw.phase)}
 },{leitweg:pfad,waschplatz:id==='11c',nachTakt(g,i,j){
   if(j%90)return
   for(const v of g.sw.konvoi){
    if(!['tank','apc'].includes(v.kind)||v.escaped)continue
    seen.add(v.id+' '+v.zustand)
    for(const n of v.sitze)if(g.enemies[n].board&&!v.ausstieg)assert(inDeckung(g,g.enemies[n]))
   }
  },zwischenhalt({z}){
   if(!s.sw.seat&&z.y===s.p.y&&s.p.ground)assert(stand(s,s.p.x,s.p.y,s.p.z,.29,1.6),'Stand '+z.name)
  }})
 assert.equal(s.mode,'report')
 console.log(id,ergebnis.sekunden,'s',ergebnis.meter,'m',s.p.hp,'HP','Kontrollpunkte',speicher,'Fahrzeugzustände',seen.size)
}

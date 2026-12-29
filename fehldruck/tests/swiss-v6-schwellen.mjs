// Aufweitung für die Diagnose. Die Wandliste umfasst auch ungenutzte
// Ausschnitte, überlagerte Öffnungen und Durchlässe über Fahrspuren.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {newGame} from '../mission.js'
import {folge,kennung} from '../swiss-reihenfolge.js'
import {karte,untergrund} from '../swiss-karte.js'
import {stand,move} from '../space.js'
const vorfall=[]
for(const n of folge){
 const s=newGame(false,kennung(n)),m=karte(s.op)
 for(const d of s.sw.doors)d.ziel=d.open=1
 if(n===2){
  // Geöffnetes Lasttor nach der geskripteten Abfahrt des R17.
  const tor=m.solids.find(b=>b.id==='Rolltor R17')
  s.flags[tor.gate]=true
  ;(s.actionAt??={})[tor.gate]=s.t-5
 }
 if(n===13)Object.assign(s.sw.adlerauge.zug,{galerie:1,pforte:1,tor:1})
 for(const r of m.rooms)for(const [seite,felder] of Object.entries(r.sides||{})){
  const quer='NS'.includes(seite),richtung=quer?'z':'x',vorzeichen='NW'.includes(seite)?-1:1
  const wand=r[richtung]+vorzeichen*(quer?r.d:r.w)*.5
  const ort=(t,h)=>({x:quer?t:wand+h,y:r.y,z:quer?wand+h:t})
  const punkt=quer?r.x:r.z,d=(quer?r.w:r.d)*.5
  for(const [l,u] of felder){
   const von=Math.max(l,punkt-d),bis=Math.min(u,punkt+d)
   if(bis-von<.67)continue
   // Bei einer Empore liegt der innere Lauf im Zimmer. An der
   // Wand endet er bereits auf der Höhe des oberen Nachbarraums.
   const ende=m.ways.filter(w=>w.kind==='stairs'&&(w.a.i===r.i||w.b.i===r.i)).map(w=>w.a.i===r.i?w.b:w.a)
    .find(p=>Math.abs(p[richtung]-wand)<.01&&(quer?p.x:p.z)>=von&&(quer?p.x:p.z)<=bis)
   // An der Kulissentür in Bern liegt die Schwelle auf der Höhe
   // der Glasbrücke, drei Meter über dem Boden des Zielraums.
   const blatt=m.doors.find(p=>(p.from===r.name||p.to===r.name)&&Math.abs(p[richtung]-wand)<.01&&(quer?p.x:p.z)>=von&&(quer?p.x:p.z)<=bis)
   const q={n,raum:r.name,seite,von,bis,wand,y:blatt?blatt.y-blatt.h/2:ende?.y??r.y,frei:false}
   vorfall.push(q)
   const test=t=>{
    for(const k of [-1,1]){
     const p=ort(t,k*.47)
     p.y=q.y
     // Auf einer steilen Rampe zuerst vom Schwellenmittelpunkt an
     // den Anfang gehen. Ein Sprung direkt 47 cm bergauf ist zu gross.
     for(let j=0;j<=12;j++){
      const a=ort(t,k*.47*j/12)
      p.y=untergrund(m,a.x,a.z,p.y)
      if(p.y<0||!stand(s,a.x,p.y,a.z))return false
     }
     for(let i=0;i<24;i++)move(s,p,quer?0:-k*.94/24,quer?-k*.94/24:0)
     if(Math.abs(p[richtung]-wand+k*.47)>.01)return false
    }
    return true
   }
   const mitte=(von+bis)/2
   for(let ab=0;ab<(bis-von)/2-.32&&!q.frei;ab+=.16)for(const pos of [mitte+ab,mitte-ab])if(test(pos)){q.frei=true;q.pos=pos;break}
  }
 }
 const liste=vorfall.filter(q=>q.n===n),ohne=liste.filter(q=>!q.frei)
 console.log(n,liste.length,ohne.length,ohne.map(e=>e.raum+' '+e.seite).join(', '))
}
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(vorfall,null,1))
// Ausgeschnittene Fenster und Brüstungen werden beim Einbau geschlossen.
// Auch eine zerbrochene Scheibe darf hier keinen Ausstieg freigeben.
const keineTueren=[
 '1/Wohnzimmer/N','13/Pförtnerloge/N','13/Westfenster/N','13/Westfenster/W',
 '13/Kartenraum West/N','13/Leitstand/N','13/Gerätebucht Ost/N','13/Werkstattfenster/E',
 '13/Prüfgalerie/S',
 '9/Gasthaus/S','9/Bergstation/W','9/Bergstation/W','9/Bergstation/E',
 '12/Glasbrücke/N','12/Setzerei/S','12/Zeitungsbüro/S','12/Dachatelier/S','12/Dachatelier/S'
]
assert.deepEqual(vorfall.filter(q=>!q.frei).map(q=>[q.n,q.raum,q.seite].join('/')).sort(),keineTueren.sort())
// Das zusätzliche Probentor in Thun muss genau auf der Wegachse begehbar sein.
const tor=karte(kennung(11)).nodes.Probentor
assert(vorfall.some(q=>q.n===11&&q.raum==='Kulissenbau'&&q.seite==='W'&&
 q.wand===tor.x&&q.y===tor.y&&q.frei&&q.pos===tor.z),'Probentor · Durchgang in beide Richtungen')
// Pro Kapitel prüfen, damit sich ein fehlender und ein zusätzlicher nicht aufheben.
assert.deepEqual(folge.map(n=>vorfall.filter(q=>q.n===n).length),[74,62,39,107,52,43,42,77,78,56,38,43,63])
console.log(vorfall.length-keineTueren.length,'beidseitig begehbare Wandausschnitte,',keineTueren.length,'Fenster und Brüstungen.')

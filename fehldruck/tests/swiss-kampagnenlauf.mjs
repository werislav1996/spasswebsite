// Ohne Argumente 44 Wege und ein zusätzlicher Schutzflug auf je drei Stufen, sonst z.B.
// node tests/swiss-kampagnenlauf.mjs 3 7 hard
// Zürich Flughafen mit Querweg, alle Mittelland-Kombinationen, beide
// Brückenzufahrten und Ausgänge, Réduit mit/ohne Notstrom, Oberalp A–F
// zusätzlich zu den beiden Leitwegen und alle drei Werkstrecken.
// Nummern sind die stabilen Spielstand-IDs. Vollständige Eingabeläufe ab Kapitelstart.
import assert from 'node:assert/strict'
import {newGame,focus} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {folge,kennung,rangVon} from '../swiss-reihenfolge.js'
import {aufgabe} from '../swiss-auftrag.js'
import {lesen} from '../swiss-lauf.js'
import {spielen} from './swiss-weg.mjs'
import {passauftrag} from '../swiss-werktross.js'

const [kapitel,strecke,grad]=process.argv.slice(2)
const stufen=['easy','normal','hard']
if(grad)assert(stufen.includes(grad))
if(kapitel)assert(folge.includes(+kapitel))
for(const n of kapitel?[+kapitel]:folge){
 const wege=({2:3,3:8,7:4,8:4,9:8,10:3,11:3})[n]||2
 if(strecke)assert(Number.isInteger(+strecke)&&+strecke>=0&&+strecke<wege)
 for(let r=0;r<wege;r++)for(const stufe of grad?[grad]:stufen){
  if(strecke&&r!==+strecke)continue
  if(n===9&&r>=2){
   const {pruefeOberalp}=await import('./oberalp-wege.mjs')
   pruefeOberalp('ABCDEF'[r-2],stufe)
   continue
  }
  const s=newGame(false,kennung(n)),sw=s.sw,ziele=[],funk=[],wechsel=[]
  s.difficulty=stufe
  const modus=r%2,optionen=n===3?{ufer:!!modus,obst:!!(modus^(r>>1&1)),nebenweg:r>=4}:
   n===11?{waschplatz:r===2,gemischt:true}:{}
  const m=karte(s.op),N=m.nodes
  if(n===2&&r===2){
   const [oben,unten]=m.guides
   optionen.leitweg=[...oben.slice(0,oben.indexOf(N.Abgang)+1),...unten.slice(unten.indexOf(N.Zwischenlager))].map(q=>q.name)
  }
  if(n===7&&r>=2){
   const vor=m.guides[modus],nach=m.guides[1-modus]
   optionen.leitweg=[...vor.slice(0,vor.indexOf(N.Steinbrücke)),...nach.slice(nach.indexOf(N.Steinbrücke))].map(q=>q.name)
   if(!modus)optionen.leitweg.splice(-1,0,'Bauhütte','Wendeplatz','Pförtnerhaus','Wendeplatz')
  }
  if(n===8&&r>=2){
   if(r===2)sw.gerettet=8
   optionen.zwischenhalt=({z,tick})=>{
    if(z!==N.Kabelgang)return
    if(r===3){
     assert.equal(focus(s)?.key,'strom')
     tick({use:true})
    }
    assert.equal(sw.umleitung,true)
    pruefen(s)
   }
  }
  // Derselbe Anmarsch wie auf Weg 0. Erst die drei Angriffshelis und
  // beide Panzer ausschalten, dann den Rückzug des Geleits verhindern.
  if(n===10&&r===2)optionen.ziele=['begleitheli','transportheli','westheli','panzer1','panzer2','crew','escort','R3']
  let anzahl=0
  function pruefen(g){
   const kopie=lesen(JSON.stringify(g))
   assert(kopie,'Laden bei '+sw.phase+' / '+sw.active)
   assert.deepEqual(aufgabe(kopie),aufgabe(g))
   anzahl++
  }
  const daten=spielen(s,modus,(e,g)=>{
   if(e.type==='swissSave')pruefen(g)
   if(e.type==='hint'&&!e.text?.startsWith('Kontrollpunkt'))funk.push(e.text)
  },{...optionen,nachTakt(g,i,j){
   if(j%12)return
   const [text,ort,,id]=aufgabe(g)
   assert(!ort||ort.every(Number.isFinite),text)
   const jetzt=id.split('/').at(-1)
   if(ziele.at(-1)!==jetzt){
    ziele.push(jetzt)
    wechsel.push(+sw.active.toFixed(1))
   }
   if(n===9&&sw.seat==='heli'&&!sw.konvoi.find(v=>v.id==='swiss09/leitung').hp)
    assert(!['transport','talflug','grat','tal'].includes(jetzt))
   if(n===10&&sw.flugplatz.ergebnis!=='offen')assert.notEqual(jetzt,'trupp')
  }})
  assert(sw.done&&s.mode==='report')
  assert.equal(s.sw.vorrat.profil,stufe)
  if(n===8)assert.equal(!!sw.umleitung,r>=2)
  if(n===10&&r===2){
   assert.equal(sw.flugplatz.ergebnis,'sicher')
   assert.equal(sw.flugplatz.trupp.sicher.filter(Number.isFinite).length,3)
   assert(ziele.includes('aufstehen'))
  }
  assert(anzahl>0&&ziele.length>=2)
  const fahrzeuge=sw.konvoi.map(v=>[v.id.split('/')[1],v.zustand,Math.round(v.strecke),v.salven||0])
  console.log(JSON.stringify({n,rang:rangVon(n),r,stufe,anzahl,zeit:daten.sekunden,hp:s.p.hp,ziele,wechsel,funk,fahrzeuge,
   crew:sw.flugplatz?.ergebnis,pass:n===6?passauftrag(s).length:undefined}))
 }
}

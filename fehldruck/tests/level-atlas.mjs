// Aufruf aus fehldruck mit Pfad zum Referenz-Spiel und zur gewünschten HTML-Datei.
import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {folge,kennung} from '../swiss-reihenfolge.js'

const [basis,ziel]=process.argv.slice(2)
if(!basis||!ziel)throw Error('node tests/level-atlas.mjs <Referenzverzeichnis> <Atlas.html>')
const fenster={
 1:[['Wohnhof',-15,57,160],['Garage und Tram',-15,149,170],['Druckerei',228,266,200]],
 2:[['Personal',-148,-40,134],['Bänder',-43,-15,160],['Waage',236,166,110]],
 3:[['Vorfahrt',2735,4,114],['Reifen',2893,28,160],['Tor',2970,67,134]],
 4:[['Vorfahrt',-34,-21,85],['Badehaus',-10,57,102]],
 5:[['Kai und Gasse',-152,-79,178],['Mehllager',-40,-60,130]],
 6:[['Flugstand',-60,-20,156],['Slip',2166,352,375],['Unterführung',2882,52,185],['Werft',3013,55,167]],
 7:[['Bergung',-136,-80,105],['Kehre',155,61,157]],
 13:[['Lieferhof',-41,89,114],['Schleusen',-13,20,126],['Beobachtung',0,-1.4,160]],
 8:[['Kantine',-174,-96,125],['Station',-18,-49,89],['Abgang',38,6,69]],
 9:[['Dorf',-118,38,184],['Talstation',-55,13,92],['Bergrettung',435,-19,124],['Dach',555,-10,156]],
 10:[['Rollweg',-67,60,180],['Nordhalle',132,-22,115]],
 11:[['Messstrecke',266,101,366],['Ostring',451,-146,435],['Kulissen',1264,45,145]],
 12:[['Lauben',-175,111,215],['Seitensteg',36,9,74],['Ladehof',118,55,161]]
}
const punkt=p=>[p.x,p.z,p.y],kasten=p=>[...punkt(p),p.w,p.d,p.h]
async function stand(pfad){
 const {karte}=await import(pathToFileURL(resolve(pfad,'swiss-karte.js')))
 const {wegAchse}=await import(pathToFileURL(resolve(pfad,'swiss-roehren.js')))
 return folge.map(n=>{
  const m=karte(kennung(n)),wege=[],ebenen=new Set()
  for(const r of [...m.rooms,...m.podeste||[]])ebenen.add(r.y)
  for(const e of m.ways.flatMap(e=>e.austritt?[e,e.austritt]:[e])){
   const {a,b,w,kind}=e,q=wegAchse(e)
   const zone=m.boden((a.x+b.x)/2,(a.z+b.z)/2).some(f=>f.w===e)
   if(kind==='stairs'){ebenen.add(a.y);ebenen.add(b.y)}
   const bild=q&&!e.nurWeg&&!e.zuerich&&!['indoor','air','cable'].includes(kind)
   wege.push([punkt(a),punkt(b),w,kind,zone,bild&&[punkt(q.a),punkt(q.b)]])
  }
  const strassen=[...Object.values(m.routes),...Object.values(m.konvoi||{})].filter(v=>Array.isArray(v)&&v.length>1&&v.every(p=>Number.isFinite(p.x))).map(v=>v.map(punkt))
  return {n,name:m.name,ebenen:[...ebenen],fenster:fenster[n],start:punkt(m.start),ziel:punkt(m.exit),wege,
    strassen,raeume:m.rooms.map(q=>[...kasten(q),q.name,q.inside]),stand:[...m.rooms,...m.trottoirs||[],...m.podeste||[]].map(kasten),
    deck:m.decks.map(([l,r,t,b,y])=>[(l+r)/2,(b+t)/2,y,r-l,b-t]),
    bau:m.solids.filter(q=>q.w&&q.d&&q.h).map(q=>[...kasten(q),q.kind]),tueren:m.doors.map(kasten),
    grenzen:m.bounds,gelander:m.rails,treppen:m.ramps}
 })
}
const daten=JSON.stringify([await stand(basis),await stand('.')],(_,v)=>typeof v==='number'?Math.round(v*1000)/1000:v)
const text=readFileSync(new URL('./level-atlas.html',import.meta.url),'utf8')
writeFileSync(ziel,text.replace('/*DATEN*/null',()=>daten.replaceAll('<','\\u003c')))
console.log(ziel,daten.length)

// Freigabeprobe über step(), mit regulären Gegnern und Koffer. Die einzige
// Spielunterbrechung verwendet den Kontrollpunkt der laufenden Kampagne.
import assert from 'node:assert/strict'
import {spielen} from './swiss-weg.mjs'
import {lauf} from '../swiss-lauf.js'
import {karte} from '../swiss-karte.js'
import {aufgabe} from '../swiss-auftrag.js'
import {current} from '../weapons.js'
import {wall,eyes,ground,len} from '../space.js'

const db=new Map(),speicher=()=>lauf({getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)})
const spiel=speicher(),s=spiel.start(1,false,'normal'),m=karte(s.op),pause=Symbol('Papierlager')
const ziele=[],orte=[],koffer=[],schritte={},kontakte=[]
let schuss=false
function ereignis(e,q){
 if(e.auftakt&&e.type==='swissSave')koffer.push(e.auftakt)
 if(e.type==='sound'&&e.name==='step'&&e.detail?.own){
  const art=e.detail.surface
  assert.equal(ground(q.p,q),art)
  schritte[art]=(schritte[art]||0)+1
 }
 if(schuss&&e.type==='impact')kontakte.push(e)
}
function nachTakt(q){
 const [,ort,,id]=aufgabe(q)
 if(ziele.at(-1)?.id!==id){
  assert(!ziele.some(z=>z.id===id),id)
  ziele.push({id,ort})
 }else assert.deepEqual(ort,ziele.at(-1).ort)
}
const leitweg=('Diele|Stockflur|Treppe 3. OG|Hausflur 8|Hausflur 12|EG · Briefkästen|'+
 'Gemeinschaftshof|Tiefgarage|Garagenrampe|Tramhalt|Marktplatz|Tramquerung|Südtrottoir|'+
 'Hofdurchfahrt|Hallentor|Werkplatz|Instandhaltung|Warenprüfung|Gewerbehof|Anlieferung|Seiteneingang|Papierlager').split('|')
function zwischenhalt({z,lauf,tick,nach}){
 orte.push(z.name)
 if(z.name==='Hausflur 8'||z.name==='Hausflur 12')assert(Math.abs(s.p.y-z.y)<.1)
 if(z===m.nodes.Marktplatz){
  const b=m.props.find(q=>q.room==='Marktplatz'&&q.standart==='offen')
  const ziel={x:b.x,y:5.62,z:b.z}
  lauf({x:b.x-3.1,y:4,z:b.z},.14)
  const anfang=s.stats.shots
  for(let t=0;t<450;t++){
   const g=current(s.w)
   tick({...nach(ziel),reload:!g.mag&&!!g.reserve,aim:true})
   if(t>65&&!s.w.reload&&g.mag)break
  }
  const auge=eyes(s.p),d=len(auge,ziel),v={x:(ziel.x-auge.x)/d,y:(ziel.y-auge.y)/d,z:(ziel.z-auge.z)/d}
  const holz=wall(s,auge,v,14)
  assert.equal(holz.body?.kind,'standteil')
  assert(holz.at.x>b.x+4&&holz.at.x<b.x+6)
  schuss=true
  for(let i=0;i<120&&s.stats.shots===anfang;i++)tick({...nach(ziel),pressed:true,fire:true,aim:true})
  for(let i=0;i<18;i++)tick({...nach(ziel),aim:true})
  schuss=false
  assert.equal(s.stats.shots,anfang+1)
  assert(kontakte.some(e=>e.kind==='standteil'&&e.mat==='wood'&&e.pos.x>b.x+4&&e.pos.x<b.x+6),JSON.stringify(kontakte))
  assert(!kontakte.some(e=>Math.abs(e.pos.x-b.x)<.64&&Math.abs(e.pos.z-b.z)<1.27))
  console.log('Offener Stand',b.x,b.z,'→ Holz am nächsten Stand',kontakte.find(e=>e.kind==='standteil').pos)
 }
 if(z===m.nodes.Papierlager){
  assert(s.sw.doors[m.nodes.Seiteneingang.door].open>.9)
  assert(spiel.schreibe(s),spiel.hinweis())
  throw pause
 }
}
assert.throws(()=>spielen(s,0,ereignis,{leitweg,nachTakt,zwischenhalt}),e=>e===pause)
assert.deepEqual(koffer,['tv','nei','waffen'])
const q=speicher().weiter()
assert(q&&q!==s&&q.sw.auftakt.ausgeruestet)
assert.deepEqual(aufgabe(q),aufgabe(s))
assert.deepEqual(q.w.slots,s.w.slots)
assert(len(q.p,s.p)<.01)
const zurueck='Seiteneingang|Anlieferung|Gewerbehof|Warenprüfung|Instandhaltung|Werkplatz|Hallentor|Hofdurchfahrt|Südtrottoir|Tramquerung|Marktplatz|Arkaden|Ladenpassage|Versand|Rollenbahn|Drucksaal|Lieferhof'.split('|')
const bericht=spielen(q,0,ereignis,{leitweg:zurueck,nachTakt,zwischenhalt({z}){orte.push(z.name)}})
assert(q.sw.done&&q.sw.evidence&&q.mode==='report')
assert.deepEqual(ziele.map(z=>z.id.split('/')[1]),['intro','koffer','markt','r17','abzug'])
assert(Object.keys(schritte).length>=3)
console.log(orte.join(' → '))
console.log({ziele,schritte,sekunden:bericht.sekunden,meter:bericht.meter,hp:bericht.hp})

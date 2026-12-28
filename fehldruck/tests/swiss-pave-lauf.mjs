// node tests/swiss-pave-lauf.mjs <Zielordner> [normal1 normal2 normal3 ohne schnell schwach]
// Zusätzliche Fahrten mit "links mitte rechts" sowie "leicht schwer".
// Der erste gespeicherte Takt endet mit dem Einstieg. Das erste Element
// der Flugspur ist die unmittelbar folgende Eingabe. Die getrennte Bodenspur
// beginnt genau einen Takt nach dem Aufsetzen und reicht bis zum Bericht.
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {writeFileSync,mkdirSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {newGame} from '../mission.js'
import {spielen} from './swiss-weg.mjs'
import {lesen} from '../swiss-lauf.js'
import {pruefeFahrt} from '../swiss-fahrt.js'
import {validSwissDienst} from '../swiss-dienst.js'
import {karte} from '../swiss-karte.js'
import {fahrtBlick} from '../swiss-fahrt.js'
import {angle,clamp,dist,face} from '../space.js'
const root=process.argv[2],auswahl=process.argv.slice(3)
const varianten=['normal1','normal2','normal3','ohne','schnell','schwach']
const richtung={links:-1,mitte:0,rechts:1}
assert(root&&auswahl.every(id=>[...varianten,'leicht','schwer',...Object.keys(richtung)].includes(id)),'Zielordner und gültige Fahrernamen angeben')
mkdirSync(root,{recursive:true})
for(const modus of auswahl.length?auswahl:varianten){
 const s=newGame(false,'swiss06'),v=s.sw.ride.flotte.find(q=>q.id==='heli')
 const m=karte(s.op)
 s.difficulty=modus==='leicht'?'easy':modus==='schwer'?'hard':'normal'
 const quer=Object.hasOwn(richtung,modus),passiv=quer||modus==='ohne'||s.difficulty!=='normal'
 const boden=[],flug=[],schuesse={},ereignisse=[],wechsel=[],fehler=[],treffer=[],peilung={}
 const r=x=>+x.toFixed(3)
 const file=x=>join(root,'06-'+modus+x)
 const schreibe=(suffix,a)=>writeFileSync(file(suffix),suffix.endsWith('.gz')?gzipSync(JSON.stringify(a)):JSON.stringify(a))
 let anfang,ende,maximum=0,hp=v.hp,laenge=0
 const event=e=>{
  if(e.type==='shot'&&e.bord)schuesse[e.pave]=(schuesse[e.pave]||0)+1
  if(e.type==='paveton'||e.pave==='rakete'&&e.type==='shot')ereignisse.push([r(v.pave.zeit),e.aktion||'Rakete',e.seite,e.kammer,e.ziel])
  if(e.type==='hint'||e.type==='swissSave'||e.type==='sitzwechsel')ereignisse.push([r(v.pave.zeit),e.type,e.text||e.station])
  if(e.type==='sitzwechsel')wechsel.push([r(v.pave.zeit),e.station,r(v.hp)])
 }
 const untergrund=modus==='normal2'||modus==='schnell'||modus==='schwer'
 const info=spielen(s,untergrund?1:0,event,{pilot:passiv?'ohne':modus,abzug(s,w){peilung[w.id]=(peilung[w.id]||0)+1},
 vorTakt(s,i){
  if(v.flugschutz?.flug.length)i.flare=true
  if(!quer||v.pave.station!=='bug')return
  // Identische Messpunkte jeweils unmittelbar hinter dem Hallenrand.
  // Nur die seitliche Analogachse ändert sich zwischen den drei Flügen.
  const ziel=v.pave.zeit<126?{x:1070,y:1.6,z:222}:{x:2128,y:1.6,z:362},b=fahrtBlick(s,m)
  Object.assign(i,{x:v.pave.zeit>=84?richtung[modus]:0,aim:false,
   dx:clamp(angle(face(b,ziel)-s.p.yaw),-.021,.021),dy:clamp(Math.atan2(ziel.y-b.y,dist(b,ziel))-s.p.pitch,-.021,.021)})
 },
 nachTakt(s,i){
  if(anfang===undefined&&v.state==='fahrt'){
   anfang=s.sw.active;schreibe('-start.json',s)
   if(!lesen(JSON.stringify(s)))throw Error('Start nicht ladbar')
   return
  }
  if(anfang===undefined)return
  if(ende!==undefined){boden.push(i);return}
  flug.push(i)
  if(quer&&[94,157].includes(Math.round(v.pave.zeit*120)/120)){
   assert.equal(v.pave.quer,12*richtung[modus])
   ereignisse.push([r(v.pave.zeit),'Querflug',v.pave.quer,r(v.x),r(v.z)])
  }
  if(v.hp!==hp){treffer.push([r(v.pave.zeit),r(hp-v.hp),v.pave.station]);hp=v.hp}
  if(v.state==='halt')ende=s.sw.active
  if(flug.length%600===0||s.sw.ride.flug.length>maximum||ende){
   const raw=JSON.stringify(s)
   laenge=Math.max(laenge,raw.length)
   if(!lesen(raw)){
    if(!fehler.length)schreibe('-fehler.json',s)
    fehler.push([r(v.pave.zeit),pruefeFahrt(s,m),validSwissDienst(s,m)])
   }
  }
  maximum=Math.max(maximum,s.sw.ride.flug.length)
 }})
 const fahrzeuge=s.sw.konvoi.map(w=>[w.id,w.sitze,r(w.hp),w.zustand,w.escaped??false,r(w.strecke),w.salven||0,w.sitze.map(j=>s.enemies[j]?.ausstieg??null)])
 const out={id:s.op,modus,weg:untergrund?1:0,gesamt:info.sekunden,flug:r(ende-anfang),takte:flug.length,hulle:r(hp),schuesse,
  start:r(anfang),ende:s.mode,treffer,wechsel,peilung,maximum,laenge,fehler,fahrzeuge,ereignisse,
  magazin:{bereit:v.pave.raketen,reserve:v.pave.reserve,starts:v.pave.starts,nachschub:v.pave.nachschub}}
 schreibe('.json.gz',flug);schreibe('-boden.json.gz',boden);schreibe('-info.json',out)
 assert.equal(s.mode,'report')
 assert.equal(fehler.length,0,'Zwischenstand nicht ladbar')
 assert.equal(flug.length,252*120)
 assert.equal(v.pave.zeit,252)
 assert.equal(fahrzeuge.length,16)
 assert.deepEqual(fahrzeuge.slice(-2).map(a=>a[0]),['swiss06/boot6','swiss06/boot7'])
 assert.deepEqual(wechsel.filter(q=>q[1]).map(q=>q[1]),['vor','bug','zurueck','tuer'])
 if(passiv)assert.equal(v.pave.raketen[0]+v.pave.raketen[1],8)
 assert.equal(passiv,s.sw.ride.schuss===0)
 assert.equal(out.magazin.reserve+out.magazin.bereit.reduce((u,n)=>u+n)+(schuesse.rakete||0),32)
 if(modus.startsWith('normal')||modus==='schnell'){
  assert(schuesse.bugmg>0&&schuesse.rakete>0)
  assert.equal(out.magazin.starts.reduce((u,n)=>u+n),schuesse.rakete)
 }
 console.log(modus,info.sekunden,flug.length,r(hp),schuesse,s.mode,fehler.slice(0,2),treffer.filter(q=>['vor','zurueck'].includes(q[2])))
}

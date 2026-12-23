// Durchgehende Eingabeläufe auf Normal, auch vor und nach dem Sitz.
// Keine Positionskorrektur und kein Eingriff in Besatzung, Schaden oder Phase.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {lesen} from '../swiss-lauf.js'
import {uebergabe} from '../swiss-dienst.js'
import {eigeneFahrt} from '../swiss-fuhrpark.js'
import {sichtfenster} from './swiss-fahrer.mjs'
import {spielen} from './swiss-weg.mjs'
import {len} from '../space.js'

const r=x=>+x.toFixed(2),nummer=n=>'swiss'+String(n).padStart(2,'0')
function fahrt(n,name,ziele,weg=0,sonder={}){
 const s=newGame(false,nummer(n)),m=karte(s.op)
 s.difficulty='normal'
 const starts={},sicht={},richtung={},feuer={},endet={},figuren={},ladungen={}
 let parallel=0,spur=1e6
 let geladen=false,tx=0,rueckwaerts=0,fuss=0,min=1e6,halt=0
 const vorTakt=(s,i)=>{
  const v=eigeneFahrt(s),t=s.t
  if(v.state==='fahrt'){
   starts[v.id]??=t
   endet[v.id]=t
   if(v.speed<-.2)rueckwaerts+=1/120
   if(v.id==='car1'){
    const ein=s.sw.konvoi.find(w=>w.id.endsWith('/R1'))
    min=Math.min(min,len(ein,v))
    if(ein.bremslicht)halt+=1/120
    const gegner=s.sw.konvoi.find(w=>w.id.endsWith('/verfolger'))
    const d=len(gegner,v)
    if(d<9&&Math.abs(gegner.speed-v.speed)<4)parallel+=1/120
    spur=Math.min(spur,d)
   }
  }
  if(!geladen&&s.sw.ride.beschuss?.length){
   const raw=JSON.stringify(s),q=lesen(raw)
   assert(q,'Gegenfeuer nicht ladbar in '+s.op+' '+name+' bei '+t)
   assert.deepEqual(q.sw.ride.beschuss,s.sw.ride.beschuss)
   assert.deepEqual(q.sw.konvoi.map(w=>w.id),s.sw.konvoi.map(w=>w.id))
   const aktiv=q.sw.konvoi.find(w=>w.id===q.sw.ride.beschuss[0].id)
   aktiv.laden=q.t+60
   assert.equal(lesen(JSON.stringify(q)),null)
   const falsch=JSON.parse(raw)
   falsch.sw.ride.beschuss[0].dir.x+=4
   assert.equal(lesen(JSON.stringify(falsch)),null)
   geladen=true
  }
  if(v.state==='aus'&&!figuren[v.id]){
   figuren[v.id]=s.enemies.filter(e=>!e.board&&!e.escaped&&e.hp>0&&len(v,e)<85).map(e=>e.posten)
  }
  if(!['heli','tank','ac'].includes(v.kind)||v.state!=='fahrt')return
  if(i.fire)assert(ziele.length>0,'Keine passive Auslösung')
  if(tx++%12)return
  for(const w of s.sw.konvoi){
   const id=w.id.split('/')[1]
   if(w.zielt)richtung[id]=r((richtung[id]||0)+.1)
   if(!sichtfenster(s,m,w))continue
   const liste=sicht[id]??=[],zeit=r(t-starts[v.id])
   if(!liste.length||zeit-liste.at(-1)[1]>.16)liste.push([zeit,zeit])
   else liste.at(-1)[1]=zeit
  }
 }
 const lauf=spielen(s,weg,(e,g)=>{
  if(e.type==='shot'&&e.bord){
   const id=e.acWaffe||e.id
   ladungen[id]=(ladungen[id]||0)+1
  }
  if(e.type==='swissSave')assert(lesen(JSON.stringify(g)),'Checkpoint '+g.op)
  if(e.type==='shot'&&!e.bord&&!g.sw.seat&&Object.keys(figuren).length)fuss++
 },{ziele,vorTakt,...sonder,abzug(g,w){
  const id=w.id.split('/')[1]
  assert((ziele.includes(id)||ziele.includes('crew')&&['hofbus','ausladen'].includes(id))&&sichtfenster(g,m,w))
  feuer[id]=(feuer[id]||0)+1
 }})
 assert(s.sw.done&&s.mode==='report'&&!s.sw.seat)
 if(!ziele.length)assert.equal(s.sw.ride.schuss,0)
 else assert(s.sw.ride.schuss>0,'Kein erreichbares Ziel für '+name)
 const sitze=s.sw.ride.flotte.map(v=>[v.id,r(endet[v.id]-starts[v.id]),r(v.hp),r(v.km||v.meter)])
 const fzg={}
 for(const w of s.sw.konvoi){
  const treffer=s.sw.protokoll.filter(e=>e.id===w.id&&e.aktion.startsWith('Treffer')).length
  const ausstieg=w.sitze.map(k=>s.enemies[k]).filter(e=>e.ausstieg).map(e=>[e.posten,r(e.ausstieg)])
  fzg[w.id.split('/')[1]]={hp:r(w.hp),status:w.zustand,weg:r(w.strecke),salven:w.salven||0,treffer,ausstieg}
 }
 const info={n,name,ladungen,gesamt:lauf.sekunden,sitze,sicht,richtung,feuer,rueckwaerts:r(rueckwaerts),fuss,figuren,fzg}
 if(n===3)Object.assign(info,{abstand:r(min),begleitung:r(spur),parallel:r(parallel),bremslicht:r(halt)})
 if(n===10){info.geleit=uebergabe(s).map(q=>q.id);info.crew=s.sw.flugplatz.ergebnis}
 console.log(JSON.stringify(info))
 return info
}
const auswahl=process.argv.slice(2).map(Number)
for(const n of auswahl.length?auswahl:[3,6,9,10,11]){
 if(n===3){
  const folgen=fahrt(3,'Kolonne',[]),ufer=fahrt(3,'Umfahren',[],1)
  assert(folgen.fzg.R1.weg>75&&folgen.bremslicht>0&&folgen.abstand>3)
  assert(folgen.fzg.kolonne.weg>500&&ufer.abstand>folgen.abstand)
  assert(ufer.parallel>3&&ufer.begleitung<8)
 }
 if(n===6){
  const frei=fahrt(6,'Ohne Feuer',[]),abfang=fahrt(6,'MG',['boot1','boot2','boot3','R1'],1)
  const spaet=fahrt(6,'Nur Hafen',['boot3'],0,{granate:true})
  const umweg=fahrt(6,'Unterführung ohne Feuer',[],1)
  for(const lauf of [frei,abfang,spaet,umweg]){
   assert(Object.keys(lauf.fzg).length===14)
   assert(Math.abs(lauf.sitze[0][1]-252)<.02&&lauf.sitze[0][3]>4500)
  }
  for(const lauf of [frei,umweg])assert.deepEqual(lauf.fzg.boot3.ausstieg.map(a=>a[0]),['swiss06/C/9','swiss06/C/10'])
  assert(frei.fzg.boot3.ausstieg.length===2&&frei.fzg.boot3.weg>1000)
  assert(!abfang.fzg.boot3.hp&&!spaet.fzg.boot3.hp)
  assert(abfang.fzg.boot3.ausstieg.length===0&&spaet.fzg.boot3.ausstieg.length===0)
  assert(spaet.fzg.boot1.hp===frei.fzg.boot1.hp&&abfang.feuer.boot1)
  assert(abfang.sitze[0][2]>frei.sitze[0][2])
 }
 if(n===9){
  const frei=fahrt(9,'Ohne Feuer',[]),luft=fahrt(9,'Luft',['leitung','R3'])
  const boden=fahrt(9,'Piste',['raupe1','raupe2'])
  assert(frei.sicht.leitung.length>=2&&frei.fzg.leitung.hp&&frei.fzg.raupe1.hp)
  assert(!luft.fzg.leitung.hp&&luft.fzg.raupe1.hp)
  assert(!boden.fzg.raupe1.hp&&boden.fzg.leitung.hp&&boden.fzg.raupe1.weg<frei.fzg.raupe1.weg)
 }
 if(n===10){
  const frei=fahrt(10,'Ohne Feuer',[]),geleit=fahrt(10,'Geleit',['escort','R3'])
  const ausgang=fahrt(10,'Rückweg',['ausladen'])
  assert.equal(frei.geleit.length,2)
  assert.equal(geleit.geleit.length,0)
  assert.equal(ausgang.geleit.length,2)
  const deckung=fahrt(10,'Bodencrew',['crew','escort','R3'])
  assert.equal(deckung.crew,'sicher');assert.equal(deckung.geleit.length,0)
  assert(deckung.ladungen.schwer>0&&frei.crew!=='sicher')
 }
 if(n===11){
  const frei=fahrt(11,'Ohne Feuer',[]),schutz=fahrt(11,'Rückzug',['gegenpanzer'],0,{schutz:true})
  const aktiv=fahrt(11,'Beide Geschütze',['gegenpanzer','schuetze'],0,{gemischt:true}),ost=fahrt(11,'Ostring',[],1)
  const mg=fahrt(11,'Nur MG',['schuetze','gegenpanzer'],0,{mg:true})
  assert(aktiv.ladungen.rocket>0&&aktiv.ladungen.lmg>0)
  assert(mg.feuer.schuetze>5&&mg.fzg.schuetze.hp<frei.fzg.schuetze.hp)
  assert(schutz.rueckwaerts>1&&frei.fzg.gegenpanzer.salven>0&&aktiv.sitze[0][2]>frei.sitze[0][2])
  assert(ost.sitze[0][3]>frei.sitze[0][3]&&ost.fzg.gegenpanzer.salven<frei.fzg.gegenpanzer.salven)
 }
}

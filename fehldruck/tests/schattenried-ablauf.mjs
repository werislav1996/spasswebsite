// Sechs Normal-Läufe über Richtungs-, Blick-, Feuer- und Benutzen-Eingaben.
// Der Wegspieler wird am Sitz unterbrochen. Auch die Optik läuft in step mit KI.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {lauf} from '../swiss-lauf.js'
import {fahrtZiel,fahrtBlick} from '../swiss-fahrt.js'
import {eigeneFahrt} from '../swiss-fuhrpark.js'
import {bodencrew,flugauftrag,flugbericht,platzAbfahrt} from '../swiss-flugplatz.js'
import {angle,dist,face,len,stand} from '../space.js'
import {spielen} from './swiss-weg.mjs'
import {steuerung} from './swiss-orbit-lauf.mjs'
import {zeitleiste} from '../swiss-orbit.js'
import {fahrprobe} from './schattenried-kurven.mjs'

const m=karte('swiss10'),dt=1/120,r=x=>+x.toFixed(2)
assert.equal(m.name,'Schwarzer Himmel')
assert.equal(m.altorbit.length,25)
assert(len(m.altorbit[0],m.altorbit.at(-1))<1e-6)
assert.equal(m.routes.ac.length,47)
assert.equal(m.schutzkurs.length,45)
assert.deepEqual(m.schutzkurs.at(-1),{x:90,y:237,z:-149,phase:5})
const anfahrt={
 A:'Werkstiege|Podest West|Leiterhaus|Verbindung',
 B:'Rollweg|Südhof|Vorfeldtreppe|Hoftreppe',
 C:'Werkstiege|Podest West|Leiterhaus|Prüfplatz',
 D:'Werkstiege|Podest West|Leiterhaus|Prüfplatz',
 E:'Rollweg|Südhof|Vorfeldtreppe|Hoftreppe',
 F:'Rollweg|Südhof|Vorfeldtreppe|Nordhalle|Vorfeldtreppe|Hoftreppe|Verbindung'
}
const wagen=(s,id)=>s.sw.konvoi.find(v=>v.id==='swiss10/'+id)
function kontrollpunkt(profil,s){
 assert(profil.schreibe(s),profil.hinweis())
 const neu=profil.weiter()
 assert(neu)
 assert.deepEqual(neu.sw.flugplatz,s.sw.flugplatz)
 assert.deepEqual(neu.sw.konvoi,JSON.parse(JSON.stringify(s.sw.konvoi)))
 assert.deepEqual(neu.enemies.map(e=>[e.posten,e.board,e.seat,e.hp]),s.enemies.map(e=>[e.posten,e.board,e.seat,e.hp]))
 return neu
}
function laufprobe(name){
 const db=new Map(),storage={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}
 const profil=lauf(storage),funk=[],stop=Symbol()
 let s=newGame(false,m.id)
 s.difficulty='normal'
 assert.deepEqual(['A','B','C','D','E','F','R1','R2','R3'].map(id=>
  s.enemies.filter(e=>e.posten.startsWith('swiss10/'+id+'/')).length),[5,7,4,40,13,32,3,3,2])
 assert.equal(s.enemies.length,109)
 const plan=zeitleiste(s.sw.flugplatz),pilot=steuerung('schnell')
 assert.equal(plan.dauer,240)
 assert(s.sw.ride.flotte.find(v=>v.id==='ac').flugschutz)
 assert.deepEqual(['hofbus','escort','ausladen','R1','R2','R3'].map(k=>wagen(s,k).sitze),
  [[16,17],[22,23,24],[25,26,27],[32,33,34],[35,36,37],[38,39]])
 const zugang='ACE'.includes(name)?'Wehrsteg|Entwässerung|Rolltor West':'Zaunweg'
 const hin=('Waldrand|'+zugang+'|Westhangar|Werkbucht|'+anfahrt[name]+'|Fernstation').split('|')
 const abstieg=name==='C'?'Prüfplatz|Leiterhaus|Podest West|Werkstiege|Werkbucht|Rollweg|Südhof':'Hoftreppe'
 const buero='BF'.includes(name)?'Reprografie|Druckvorstufe|':''
 const heim=(abstieg+'|Vorfeldtreppe|Nordhalle|'+buero+'Hofgasse|Hallengasse|Fahrzeugausgang').split('|')
 let erste,ersteAktion,bedienung,nah=false,geladen=false,mitte=false
 function ereignis(e){
  if(e.type==='say'&&e.speaker==='Flugplatz')funk.push(e.key)
 }
 const zeit=()=>r(s.sw.active)
 function fuss(g,i){
  if(i.use||i.pressed||i.fire)ersteAktion??=zeit()
  if(i.use)erste??=zeit()
  if(g.sw.passed.ac){
   assert(!fahrtZiel(g,m))
   if(name==='C'&&!nah&&len(g.p,m.nodes.Werkbucht)<2){
    assert([0,1,2].every(j=>bodencrew(g.sw.flugplatz,j).x< -101))
    nah=true
   }
   return
  }
  assert.equal(g.sw.flugplatz.start,null)
  assert.equal(g.sw.flugplatz.sekunden,0)
  if(name==='F'&&len(g.p,m.nodes.Nordhalle)<2){assert(!g.sw.done);nah=true}
  if(i.use&&fahrtZiel(g,m)?.aktion==='ein'&&!fahrtZiel(g,m).bedroht)throw stop
 }
 try{
  spielen(s,0,ereignis,{leitweg:hin,zuFuss:fuss})
  assert.fail('Kein Einstieg '+name)
 }catch(e){if(e!==stop)throw e}
 assert.equal(s.sw.flugplatz.start,null)
 const einstieg={...s.p}
 bedienung=zeit()
 const tick=i=>step(s,i,dt,ereignis)
 tick({use:true})
 assert.equal(s.sw.seat,'ac')
 const probe=fahrprobe(m),optik=new Set(),waffen=new Set(),ausstieg=[]
 let sitz,wechsel=0,phase5,stau=0,abflug=false,halt=false
 for(let j=0;s.sw.seat;j++){
  assert(j<(plan.dauer+2)*120&&s.mode==='play',name+' Sitzwechsel '+s.mode)
  const v=eigeneFahrt(s),f=s.sw.flugplatz,t=f.sekunden
  if(v.state!=='fahrt'){tick({use:v.state==='halt'});continue}
  sitz??={...s.p}
  assert(len(s.p,sitz)<.001)
  if(s.sw.phase===5)phase5??=r(t)
  const ab=f.trupp.abfahrt
  if(ab===null)assert.equal(f.wagen.strecke,0)
  else assert(ab>=72&&ab<=110)
  for(const id of ['escort','R3']){
   const start=ab===null?plan[id]:ab+75+(id==='R3'?8:0)
   assert.equal(platzAbfahrt(s,wagen(s,id)),t>=start)
  }
  if(platzAbfahrt(s))abflug=true
  if(f.blockiert){
   assert(Math.abs(f.wagen.z-75)<.001&&f.wagen.speed===0&&f.wagen.bremslicht)
   halt=true
  }
  stau=Math.max(stau,f.stau)
  if('AB'.includes(name))probe.pruefe(s)
  for(let k=0;k<3;k++)if(f.fuss[k]>0){
   ausstieg[k]??=f.ausladen
   const q=bodencrew(f,k)
   assert(stand(s,q.x,q.y,q.z,.26,1.72,b=>b.fahrzeug===f.wagen.id),'Crew '+k+' in Hindernis')
  }
  if(name==='C'&&!mitte&&f.ausladen>2.3){
   assert(f.fuss[0]>0&&!f.fuss[1]&&!f.fuss[2])
   s=kontrollpunkt(profil,s);mitte=true
   continue
  }
  let i={}
  if(name==='A'||name==='C'&&t>=30){
   i=pilot(s,v,m)
   if(flugauftrag(s).fertig)i.use=true
  }
  if(name==='D'){
   if(t<42)assert.equal(fahrtZiel(s,m),null)
   else{assert.match(fahrtZiel(s,m).text,/Abbrechen.*Crew/);i.use=true}
  }
  if(name==='E'&&s.sw.ride.schuss===0){
   const b=fahrtBlick(s,m),w=f.wagen
   if(v.waffe!=='schwer')i.alt=true
   else if(wechsel++===0)i={dx:angle(face(b,w)-b.yaw),dy:Math.atan2(w.y+1.2-b.y,dist(b,w))-b.pitch}
   else i.pressed=true
  }
  if(name==='F'){
   optik.add(r(v.bildwinkel));waffen.add(v.waffe)
   if(t>2+wechsel&&wechsel<3){i.zoomCycle=true;i.alt=true;wechsel++}
  }
  if(name==='F'&&t>=plan.R3+1&&t<plan.R3+2){
   const ids=flugauftrag(s).marker.map(k=>k.id)
   for(const id of ['escort','R3'])assert(ids.includes(id))
  }
  i.flare=!!v.flugschutz.flug.length
  tick(i)
 }
 const rueckkehr=zeit()
 assert(len(einstieg,s.p)<.01&&s.sw.passed.ac)
 assert(!fahrtZiel(s,m))
 if(name==='F'){
  for(const a of [53,15,5])assert(optik.has(a))
  assert.deepEqual([...waffen],['minigun','spreng','schwer'])
  assert.equal(s.sw.ride.schuss,0)
  s=kontrollpunkt(profil,s);geladen=true
 }
 const vorher=s.sw.flugplatz
 assert.equal(vorher.ergebnis,({A:'sicher',B:'ausfall',C:'sicher',D:'abbruch',E:'ausfall',F:'ausfall'})[name])
 if('ABCF'.includes(name)){
  assert.equal(ausstieg.length,3)
  ausstieg.forEach((u,k)=>assert(Math.abs(u-1.61-.83*k)<.009))
  assert.equal(vorher.kurs,'AC'.includes(name)?'rollweg':'schutz')
 }
 if('BEF'.includes(name))assert.equal(vorher.ende,plan.dauer)
 if('AC'.includes(name))assert(vorher.trupp.sicher.every(t=>t!==null&&t<=vorher.ende))
 if('BF'.includes(name))assert.deepEqual(vorher.trupp.schaden,[100,100,100])
 if(name==='C')assert(mitte&&!halt&&vorher.funk.sicher<plan.dauer)
 if(name==='D')assert(vorher.abbruch>=42&&vorher.abbruch<42.02)
 if(name==='E')assert(!vorher.wagen.hp&&abflug)
 if(name==='B')assert(halt&&vorher.funk.umweg>=vorher.trupp.abfahrt+16)
 const abbruch=vorher.abbruch,ende=vorher.ende
 const ergebnis=spielen(s,0,ereignis,{leitweg:heim,zuFuss:fuss})
 assert(s.sw.done&&s.mode==='report')
 const f=s.sw.flugplatz
 assert.equal(f.abbruch,abbruch);assert.equal(f.ende,ende)
 assert.equal(new Set(funk).size,funk.length)
 assert.equal(funk.filter(k=>k==='platz_auftrag').length,1)
 if(name==='D'){
  assert.equal(funk.filter(k=>k==='platz_abbruch').length,1)
  for(const key of ['escort','R3'])assert(wagen(s,key).strecke>1)
 }
 if('CF'.includes(name))assert(nah)
 if(name==='F')assert(geladen)
 const carry=profil.ziel(s).carry,thun=lauf(storage).weiter()
 assert.equal(thun.op,'swiss11')
 assert.deepEqual(thun.sw.carry,carry)
 for(const auto of carry){
  const ziel=thun.sw.konvoi.filter(v=>v.id===auto.id)
  assert.equal(ziel.length,1)
  assert.deepEqual(ziel[0].sitze.map(j=>thun.enemies[j]).map(e=>[e.seat,e.posten,e.hp]),auto.sitze.map(e=>[e.sitz,e.person,e.hp]))
 }
 const geleit=carry.map(v=>v.id)
 if(name==='F')assert.deepEqual(geleit,['swiss10/escort','swiss10/R3'])
 if(name==='A')assert.deepEqual(geleit,[])
 assert.equal(stau,0)
 const warten=f.funk.sperre==null?0:(f.funk.umweg??f.funk.weiter)-f.funk.sperre
 console.log(JSON.stringify({name,ersteAktion,erste,bedienung,sitz:r(rueckkehr-bedienung),rueckweg:r(ergebnis.sekunden-rueckkehr),
  gesamt:ergebnis.sekunden,meter:ergebnis.meter,phase5,halt:r(warten),stau,ende:r(f.ende),kurs:f.kurs,ergebnis:f.ergebnis,
  ausstieg:ausstieg.map(r),geleit,bericht:flugbericht(s,geleit.length)}))
 if('AB'.includes(name)){
  // Die Fahrprobe setzt etwa alle 16 cm einen Punkt. Der letzte kurze
  // Rest bis zur Stopplinie muss keinen weiteren Messpunkt erzeugen.
  assert.equal(probe.spur[0].z,108)
  for(const [i,p] of probe.spur.entries()){
   assert.equal(p.x,-31)
   if(i)assert(p.z<probe.spur[i-1].z&&probe.spur[i-1].z-p.z<.2)
  }
  assert(Math.abs(probe.spur.at(-1).z-75)<.17)
  assert(Math.abs(vorher.wagen.z-75)<.001)
 }
 return probe
}
const auswahl=process.argv[2]||'ABCDEF',proben={}
for(const k of auswahl){assert(anfahrt[k]);proben[k]=laufprobe(k)}
if(process.argv.includes('--svg')){
 // Der Wagen hält an der Stopplinie. Ab hier unterscheiden sich die Fusswege.
 const {writeFileSync,mkdirSync}=await import('node:fs')
 const ziel=new URL('../previews/schattenried-11/',import.meta.url)
 mkdirSync(ziel,{recursive:true})
 const spuren=['A','B'].map((id,i)=>'<polyline fill="none" stroke="'+(i?'teal':'orange')+'" stroke-width="'+(i?.45:2.18)+'" points="'+
  proben[id].spur.map(p=>p.x+','+p.z).join(' ')+'"/>')
 writeFileSync(new URL('dienstwagen.svg',ziel),'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-40 70 18 46"><text x="-39" y="73" font-size="1.3">Dienstwagen A / B</text><path stroke="black" stroke-width=".2" d="M-35 75h8 M-35 108h8"/>'+spuren.join('')+'</svg>')
}

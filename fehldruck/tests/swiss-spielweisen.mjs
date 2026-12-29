// node tests/swiss-spielweisen.mjs 10 offensiv,leise,nebenweg
// Interne Missionsnummern, z.B. 13 für Adlerauge. Von newGame bis zum
// Bericht werden weder Positionen noch Spielzustände überschrieben.
// Offensiv bekämpft Ziele auf dem direkten Leitweg. Leise nutzt den
// zweiten Weg mit geduckter Annäherung und Dämpfer, wehrt sich aber bei
// Kontakt und absolviert auch die vorgeschriebenen Fahrzeugeinsätze.
// Nur die Villa setzt in diesem Modus einen unentdeckten Abschluss voraus.
import assert from 'node:assert/strict'
import {newGame,objective} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {kennung,folge,rangVon} from '../swiss-reihenfolge.js'
import {len} from '../space.js'
import {active} from '../combat.js'
import {unbewaffnet} from '../swiss-auftakt.js'
import {amPult} from '../swiss-adlerauge-drohnen.js'
import {current} from '../weapons.js'
import {radUmbau} from '../aktionen.js'
import {nebenpfad} from './swiss-nebenpfad.mjs'
import {spielen} from './swiss-weg.mjs'

const stile=['offensiv','leise','nebenweg']
const f=x=>x==null?null:+x.toFixed(2)
function pruefen(n,stil){
 const start=performance.now()
 const s=newGame(false,kennung(n)),m=karte(s.op),sw=s.sw,p=s.p
 s.difficulty='normal'
 const leise=stil==='leise',zweig=stil==='nebenweg'?nebenpfad(m):null
 const ort=zweig&&m.nodes[zweig.name]
 const wegpunkte=[],ziele=[],leiseTueren=new Set()
 let nah=Infinity,geduckt=0,zuFuss=0,t=sw.active,x=p.x,z=p.z
 let ersterSchuss=null,ersterAlarm=null,ersteEntdeckung=null,angriff=0,fahrzeit=0
 let schuesse=0,gedaempft=0,bord=0,anbauAb=0,pruefenAb=0
 let schleichgang=false,alarmBis=-1,phase=0,beginn=0
 // Im Viertelsekundentakt das sichtbare Ziel ablesen. Die Distanz
 // ist kein Erfolgsnachweis, z.B. muss eine Kamera nur das Motiv sehen.
 // Über den Abschluss entscheidet ausschliesslich der Einsatzbericht.
 function auftrag(){
  const [text,ort,,id]=objective(s)
  assert(id&&text&&(!ort||ort.every(Number.isFinite)),s.op+' Auftragsanzeige')
  if(ziele.at(-1)?.id!==id)ziele.push({id,text,ab:f(sw.active)})
  if(ort&&!sw.seat){
   const z=ziele.at(-1)
   z.fussabstand=f(Math.min(z.fussabstand??Infinity,Math.hypot(p.x-ort[0],p.z-ort[2])))
  }
 }
 auftrag()
 const optionen={
  leitweg:zweig?.leitweg,
  zwischenhalt({z}){
   wegpunkte.push(z.name)
   if(process.env.FORTSCHRITT)console.error(s.op,stil,z.name,f(sw.active),f(p.hp))
  },
  nachTakt(g,i,takt){
   if(takt%30===0&&g.mode==='play')auftrag()
   if(n===4)for(const d of m.doors)if(sw.doors[d.id].art==='leise')leiseTueren.add(d.id)
   const dt=sw.active-t
   if(sw.seat)fahrzeit+=dt
   else{
    const d=Math.hypot(p.x-x,p.z-z)
    zuFuss+=d
    if(p.crouch)geduckt+=d
    if(ort)nah=Math.min(nah,len(p,ort))
   }
   if(i.fire||i.pressed)angriff+=dt
   if(g.stats.shots>schuesse){
    ersterSchuss??=sw.active
    if(sw.seat)bord+=g.stats.shots-schuesse
    else if(current(s.w).silencer)gedaempft+=g.stats.shots-schuesse
    schuesse=g.stats.shots
   }
   if(g.stats.alarms)ersterAlarm??=sw.active
   if(g.stats.detections)ersteEntdeckung??=sw.active
   t=sw.active;x=p.x;z=p.z
  }
 }
 // Meggen hat einen durchgehend unentdeckten Leitweg. In den übrigen
 // Einsätzen schleicht die Figur auf dem zweiten Leitweg an, bis sie
 // Gegenwehr oder einen unmittelbar bevorstehenden Sichtkontakt bemerkt.
 if(leise&&n!==4){
  optionen.schleichen=()=>{
   if(phase!==sw.phase){phase=sw.phase;beginn=sw.active}
   if(sw.active>=pruefenAb){
    pruefenAb=sw.active+.1
    if(s.enemies.some(e=>!e.board&&!e.resigned&&active(s,e)&&
     len(p,e)<(e.state==='combat'?54:14)))alarmBis=sw.active+4
   }
   schleichgang=!unbewaffnet(s)&&sw.active>alarmBis&&sw.active-beginn<12&&!(n===13&&p.y>34)
   return schleichgang
  }
  optionen.zuFuss=(g,i)=>{
   if(unbewaffnet(g)||amPult(g))return
   if(p.crouch&&!schleichgang)i.crouch=true
   // Wie im Browser: Waffenwechsel per Taste, anschliessend der
   // Dämpferbefehl aus dem Aktionsrad mit den normalen Montagesperren.
   const w=g.w,waffe=current(w)
   if(schleichgang&&waffe.id==='mp5'&&!w.reload&&!w.outgoing&&w.slots[2]?.id==='sg550')i.slot=2
   if(waffe.id==='sg550'&&!waffe.silencer&&!w.install&&!i.fire&&g.t>=anbauAb){
    radUmbau(g,'silencer',()=>{})
    anbauAb=g.t+.5
   }
  }
 }
 let q
 try{q=spielen(s,leise?1:0,()=>{},optionen)}
 catch(e){
  console.error(JSON.stringify({id:s.op,stil,bericht:s.mode,sekunden:f(sw.active),hp:p.hp,
   letzterHalt:wegpunkte.at(-1),ziel:ziele.at(-1),alarm:s.stats.alarms,geduckteMeter:f(geduckt),gedaempft}))
  throw e
 }
 assert(s.mode==='report'&&sw.done,s.op+' kein Abschlussbericht')
 if(ort)assert(nah<.8,s.op+' Abzweig '+ort.name+' verfehlt: '+f(nah))
 return {id:s.op,rang:rangVon(n),stil,bericht:s.mode,stufe:s.difficulty,hz:120,
  sekunden:q.sekunden,meter:q.meter,hp:q.hp,schuesse:q.schuesse,abschuesse:q.abschuesse,alarm:q.alarm,
  entdeckungen:s.stats.detections??0,ersteEntdeckung:f(ersteEntdeckung),ersterAlarm:f(ersterAlarm),ersterSchuss:f(ersterSchuss),
  fussMeter:f(zuFuss),geduckteMeter:f(geduckt),gedaempft,bord,feuerSekunden:f(angriff),fahrSekunden:f(fahrzeit),
  nebenweg:ort?ort.name:null,abstand:ort?f(nah):null,wegpunkte,ziele,leiseTueren:leiseTueren.size,
  phasen:q.phasen,rechenzeit:f((performance.now()-start)/1000)}
}

for(const n of process.argv[2]?process.argv[2].split(',').map(Number):folge){
 assert(folge.includes(n),'Interne Missionsnummer 1–13')
 for(const stil of process.argv[3]?process.argv[3].split(','):stile){
  assert(stile.includes(stil),stil)
  console.log(JSON.stringify(pruefen(n,stil)))
 }
}

// Vollständige Eingabewege ohne Positionskorrekturen, einschliesslich der
// Steuerung von Fahrzeugen. Zielprotokoll beim ersten Bild jedes Wechsels.
import assert from 'node:assert/strict'
import {spielen} from './swiss-weg.mjs'
import {focus} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {fresh} from '../progress.js'
import {aufgabe} from '../swiss-auftrag.js'
import {flugauftrag} from '../swiss-flugplatz.js'
import {folge,kennung,rangVon} from '../swiss-reihenfolge.js'
import {lesen} from '../swiss-lauf.js'
import {writeFileSync} from 'node:fs'
import {flugwarnung} from '../swiss-flugabwehr.js'
let fehler=0
for(const n of process.argv[2]?.split(',').map(Number)??folge)for(const modus of process.argv[3]?.split(',').map(Number)??[0,1]){
 const s=fresh(kennung(n)),log=[],geladen=[],orte=new Map()
 const m=karte(s.op),fund=m.auslagen.find(f=>f.selten)
 const abzweig=[null,'Drucksaal','Abflughalle','Servicehalle','Garagenrampe','Alte Markthalle','Werkzeugraum','Mittelpodest','Druckschleuse','Bergstation','Verbindungsgang','Requisite','Passage','Werkzeugausgabe'][n]
 let letzter,entdeckt
 function zwischenhalt({z,N,gehe,lauf,tick,nach}){
  if(n===7&&[N.Gischt,N.Stollen].includes(z))assert.equal(aufgabe(s)[3],'swiss07/bruecke')
  if(modus!==4||entdeckt||z!==N[abzweig])return
  const start=s.t,ziel={...fund,y:fund.y+.106}
  gehe(N[fund.raum])
  const vor={x:fund.x+Math.sin(fund.winkel)*1.36,z:fund.z+Math.cos(fund.winkel)*1.36,y:fund.boden}
  lauf(vor,.1)
  for(let j=0;j<45;j++)tick({...nach(ziel),cycleFocus:j%8===7&&focus(s)?.key!==fund.id})
  assert.equal(focus(s)?.key,fund.id)
  const g=s.items[fund.id]
  tick({...nach(ziel),use:true})
  assert(s.w.slots.includes(g),'kein Tausch '+fund.id)
  entdeckt=[fund.raum,fund.waffe,+s.t.toFixed(2),+(s.t-start).toFixed(2),aufgabe(s)[3]]
  // Nach dem Vergleich die Dienstwaffe wieder einpacken.
  for(let j=0;j<180;j++)tick(nach(ziel))
  tick({...nach(ziel),use:true})
  assert.equal(s.items[fund.id],g,'Rücktausch '+fund.id)
  lauf(N[fund.raum],.25)
  gehe(z)
 }
 function messen(q,i){
  const [text,ziel,,id]=aufgabe(q)
  if(ziel)assert(ziel.every(Number.isFinite),id)
  const key=id.split('/')[1]
  // Das Ziel am Kabel kehrt nach einer Unterbrechung zur gleichen Sendung zurück.
  const fortsetzung=n===5&&(key==='kabel'&&q.sw.unterbruch||
   letzter==='swiss05/kabel'&&key==='signal-'+Math.floor(q.sw.signal*3))
  if(orte.has(id)&&id!==letzter&&!id.includes('/einstieg-')&&!fortsetzung)assert.fail('Rücksprung '+id)
  if(id!==letzter){
   log.push([id,+q.t.toFixed(2),ziel?.map(x=>+x.toFixed(2))]);letzter=id
  }
  const fahrzeug=n===9&&({transport:'leitung',talflug:'leitung',tal:'leitung',alarmstart:'R3',begleitung:'R3',
   raupe1:'raupe1',raupe2:'raupe2',piste:'piste'})[key]
  if(fahrzeug){
   const v=q.sw.konvoi.find(v=>v.id===q.op+'/'+fahrzeug)
   assert(v?.hp>0&&!v.defekt)
   assert.deepEqual(ziel,[v.x,v.y+(v.kind==='heli'?2:1.6),v.z])
  }else if(n===10&&['trupp','geleit','abwehr'].includes(key)){
   const f=flugauftrag(q)
   assert.equal(f.abschnitt||'trupp',key)
   assert.deepEqual(ziel,[f.ziel.x,f.ziel.y,f.ziel.z])
  }else if(!id.includes('/einstieg-')){
   if(orte.has(id))assert.deepEqual(ziel,orte.get(id),text)
   orte.set(id,ziel)
  }
  if(q.sw.seat){
   const w=flugwarnung(q)
   if(w?.anflug&&w.bereit)i.flare=true
  }
 }
 try{
  const d=spielen(s,modus,(e,q)=>{
   if(e.type!=='swissSave')return
   const r=lesen(JSON.stringify(q))
   if(!r&&process.argv[4])writeFileSync(process.argv[4]+'/'+q.op+'-'+modus+'-kp.json',JSON.stringify(q))
   assert(r,'Kontrollpunkt '+q.stage+' bei '+q.t)
   assert.deepEqual(aufgabe(r),aufgabe(q))
   geladen.push(q.stage)
  },{zuFuss:messen,vorTakt:messen,zwischenhalt})
  assert.equal(s.mode,'report')
  if(modus===4)assert(entdeckt,'Spind nicht besucht')
  assert(log.length>1)
  console.log(JSON.stringify({rang:rangVon(n),modus,log,geladen,entdeckt,sekunden:d.sekunden,meter:d.meter,hp:d.hp}))
 }catch(e){console.log(JSON.stringify({fehler:e.stack,rang:rangVon(n),modus,log,geladen,hp:s.p.hp,zeit:s.t}));fehler++}
}
process.exitCode=fehler?1:0

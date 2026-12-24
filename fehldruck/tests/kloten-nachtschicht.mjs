// Vollständige Wege ab Parkdeck und Wiederholung derselben Eingaben ab
// drei Kontrollpunkten. Weder Figur noch Wachen werden hier versetzt.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {lauf,lesen} from '../swiss-lauf.js'
import {karte} from '../swiss-karte.js'
import {angle,face,dist,eyes,clear} from '../space.js'
import {step,focus} from '../mission.js'
import {bewegteBauten} from '../swiss-requisiten.js'
import {rolltor} from '../swiss-kloten-vorfeld.js'
import {gateLift} from '../layout.js'
import {stellwand,erkenntKulisse,verladeHinweis,klotenBlick} from '../swiss-kloten-verladung.js'
import {projektion} from '../blick.js'
import {zielId} from '../eingabeart.js'
import {swissRoom} from '../swiss-kulisse-ton.js'
import {aufgabe} from '../swiss-einsatz.js'
import {spielen} from './swiss-weg.mjs'

const m=karte('swiss02'),N=m.nodes,dt=1/120
const normal=m.guides[0].map(q=>q.name),west=m.guides[1].map(q=>q.name)
const viaBus=(...via)=>[...normal.slice(0,normal.indexOf('Vorfeld')+1),'Busausgang',...via,'Hangarwerkstatt',...normal.slice(normal.indexOf('Frachthangar'))]
const bucht=[...west.slice(0,west.indexOf('Werkzeuggang')),'Wartungsbucht','Prüfpassage',...west.slice(west.indexOf('Prüfstand West'))]
const varianten={
 waage:normal,
 bus:viaBus('Remisengang','Wartungstor'),
 fahrer:viaBus('Remisengang','Wartungstor'),
 west,
 alt:viaBus('Busspur','Serviceweg'),
 sprint:bucht,
 ausfall:[...normal.slice(0,-3),'Seitentor',...normal.slice(-4)],
 umkehr:[...normal.slice(0,-1),'Kulisse','Verladehof','Fahrzeughalle'],
 funk:west,
 ohneSchuss:bucht
}
const f=x=>+x.toFixed(2)
function kampagne(){
 const werte=new Map([['nassfutter.fehldruck.swissman.v1.kapitel','2']])
 return lauf({getItem:k=>werte.get(k),setItem:(k,v)=>werte.set(k,v)})
}
function erneut(stand,eingaben){
 const q=lesen(stand.daten)
 assert(q)
 const log=[]
 for(let i=stand.i;i<eingaben.length;i++){
  step(q,{...eingaben[i]},dt,e=>{if(e.kloten)log.push(e.kloten)})
 }
 assert.deepEqual(log,['kulisse','abfahrt'].slice(stand.bisher))
 assert(q.sw.evidence&&q.sw.fluchtweg>=.15&&q.sw.connected&&q.sw.done)
 assert.equal(q.mode,'report')
}
// In der Bewegung über die frühere Lücke zwischen Angebot und Abschluss.
// Jeder Versuch beginnt an derselben tatsächlich erreichten Stelle.
// Die letzte Teilstrecke wird mit einem analogen Schritt ausgesteuert.
function ersterGriff(s){
 for(const radius of [3.61,3.59,3.30,3.24]){
  const q=structuredClone(s),p=q.p,ort=N.Fahrzeughalle
  for(let i=0;dist(p,ort)>radius+.0001&&i<50;i++){
   const z=Math.min(1,(dist(p,ort)-radius)/(3.45*dt))
   step(q,{z,dx:angle(face(p,ort)-p.yaw),dy:-p.pitch},dt)
  }
  assert(Math.abs(dist(p,ort)-radius)<.001)
  const ziel=focus(q),angebot=ziel?.key==='sendung'
  assert.equal(angebot,radius<=3.25)
  for(const touch of [false,true]){
   const probe=structuredClone(q)
   const touchZiel=touch&&ziel?zielId(probe,focus(probe)):undefined
   step(probe,{use:true,touchZiel},dt)
   assert.equal(probe.sw.connected,angebot)
   assert.equal(probe.sw.done,angebot)
   assert.equal(probe.mode,angebot?'report':'play')
  }
 }
}
// Die Wand kommt nur im vorletzten Physiktakt ins Bild. Beim Zeichnen
// blickt Martin bereits weg. Erst die Rückkehr darf die Meldung auslösen.
function schwenk(q,i){
 const log=[],emit=e=>{if(e.kloten)log.push(e.kloten)}
 klotenBlick(q,projektion,16/9,67,false)
 step(q,i,dt,emit)
 assert(erkenntKulisse(q,m)&&!q.sw.evidence)
 klotenBlick(q,projektion,16/9,67,true)
 step(q,{dx:Math.PI},dt,emit)
 assert(!erkenntKulisse(q,m)&&!q.sw.evidence)
 step(q,{dx:-Math.PI},dt,emit)
 assert(q.sw.evidence&&!q.sw.verladefunk)
 assert.deepEqual(log,['kulisse'])
}
function pruefe(name){
 const leitweg=varianten[name],spiel=kampagne(),s=spiel.start(2,false,'normal')
 const eingaben=[],staende=[],ablauf=[],orte=[],gesehen=new Set()
 const punkte=leitweg.slice(leitweg.indexOf('Standplatz')).map(k=>N[k])
 if(leitweg.includes('Hangarwerkstatt')){
  // Erste freie Sicht auf die Rollplatte und anschliessend die Schwelle
  // von Tor 01 sind im Bauplan reale Öffnungen an den beiden Hallen.
  punkte.push({name:'Südtor Werkstatt',x:286,z:139.5},{name:'Tor 01',x:286,z:174})
 }
 assert.equal(swissRoom(s),'stairs')
 const bus=s.sw.konvoi.find(q=>q.kind==='bus'),fahrer=s.enemies[bus.sitze[0]]
 let schuesseAufFahrer=0,notbremsung=false,vorBlick,geschwenkt=false
 const zug=s.sw.konvoi.find(q=>q.kind==='tractor')
 let schuesseAufZug=0,griffGeprüft=false,westkante=false
 let ton,griff=0,hoechster=0,unterwegs=false,vorbei=false,erster,ab,hinweis,anfang
 const stand=q=>staende.push({i:eingaben.length,bisher:ablauf.length,daten:JSON.stringify(q)})
 const daten=spielen(s,leitweg===bucht?2:0,e=>{
  if(e.kloten){
   ablauf.push(e.kloten)
   if(e.kloten==='kulisse'){
    assert.equal(s.sw.abfahrt,undefined)
    hinweis=e.text
    if(['waage','alt','west'].includes(name)){
     assert.equal(s.sw.verladefunk,false)
     assert.match(hinweis,/^Die Kulisse aus der Sendung.*Produktionsleiter/)
    }
    assert.equal(verladeHinweis(lesen(JSON.stringify(s))),hinweis)
    ton=e.text.startsWith('Verladefunk')?'radio':'camera'
    assert.equal(erkenntKulisse(s,m),ton==='camera')
    erster=s.t
   }else{
    ab=s.t
    assert(ab-erster>=2.45)
    assert(clear(s,eyes(s.p),{x:206,y:1.57,z:260.18},.2,true))
    assert.equal(s.sw.fluchtweg,0)
   }
  }else if(ton){
   assert.equal(e.type,'sound')
   assert.equal(e.name,ton)
   ton=null
  }
 },{
  leitweg,
  zuFuss(q,i,t){
   const {p,sw}=q
   if(name==='ohneSchuss'){
    // Den Angriffsvorschlag des Testspielers verwerfen. Ab dem offenen
    // Standplatz den gedeckten Zugang im Sprint mit Sprüngen erreichen.
    if(p.ground&&p.x>100&&t%55===0)i.jump=true
    if(i.fire)Object.assign(i,{dx:angle(i.dx+Math.atan2(i.x,i.z)),dy:-p.pitch,
     x:0,z:Math.hypot(i.x,i.z),fire:false,pressed:false,aim:false,sprint:true})
   }
   if(name==='ausfall'&&zug.hp>0&&p.x>293&&dist(p,zug)<33){
    // Am Seitentor den Schlepper mit der Dienstwaffe treffen. Der normale
    // Projektilpfad entscheidet über Fahrzeugschaden und Notausstieg.
    const ziel=face(p,zug),delta=p.yaw+(i.dx||0)+Math.atan2(i.x||0,i.z||0)-ziel
    const r=Math.hypot(i.x||0,i.z||0)
    Object.assign(i,{dx:angle(ziel-p.yaw),dy:Math.atan2(zug.y+1.18-eyes(p).y,dist(p,zug))-p.pitch,
     x:r*Math.sin(delta),z:r*Math.cos(delta),fire:true,pressed:schuesseAufZug++%10===0,aim:true,sprint:false})
   }
   if(name==='fahrer'&&fahrer.hp>0&&fahrer.board&&p.x>207&&dist(p,bus)<48&&schuesseAufFahrer<490){
    const a=eyes(p),b=eyes(fahrer),yaw=face(p,b)
    const delta=p.yaw+(i.dx||0)+Math.atan2(i.x||0,i.z||0)-yaw,r=Math.hypot(i.x||0,i.z||0)
    Object.assign(i,{dx:angle(yaw-p.yaw),dy:Math.atan2(b.y-a.y,dist(p,b))-p.pitch,
     x:r*Math.sin(delta),z:r*Math.cos(delta),fire:true,aim:true,pressed:schuesseAufFahrer++%7===0,sprint:false})
    if(s.w.slots[s.w.slot]?.mag<1&&!s.w.reload)i.reload=true
   }
   if(name==='funk'&&p.z>222&&p.x>153&&!sw.evidence){
    // Weitergehen, den Blick bewusst von der Studiowand abwenden.
    const r=Math.hypot(i.x||0,i.z||0)
    const blick=face(p,stellwand)+Math.PI
    const delta=p.yaw+(i.dx||0)+Math.atan2(i.x||0,i.z||0)-blick
    Object.assign(i,{dx:angle(blick-p.yaw),dy:-p.pitch,x:r*Math.sin(delta),z:r*Math.cos(delta),fire:false,pressed:false})
   }
   if(name==='west'&&!sw.evidence&&p.x>171.8&&p.x<172.3&&p.z>238&&p.z<239)vorBlick=[structuredClone(q),{...i}]
   if(staende.length)eingaben.push({...i})
   if(i.use&&focus(q)?.key==='sendung'){
    assert(sw.evidence&&sw.fluchtweg>=.15&&q.t-ab>=1.61)
    griff++
   }
  },
  nachTakt(q,i,t){
   const {p,sw}=q
   if(fahrer.hp<=0&&fahrer.board&&bus.hp>0&&bus.speed>0)notbremsung=true
   if(!staende.length&&dist(p,stellwand)<43&&!sw.evidence)stand(q)
   if(name==='west'&&p.x>170.7&&p.x<171.1&&p.z>238&&p.z<239){
    assert(!sw.evidence&&!erkenntKulisse(q,m),'Nur die weisse Marke liegt frei')
    westkante=true
   }
   if(!griffGeprüft&&sw.fluchtweg>=.15&&dist(p,N.Fahrzeughalle)<3.85&&['waage','alt','west'].includes(name)){
    ersterGriff(q)
    griffGeprüft=true
   }
   if(staende.length===1&&sw.evidence){
    stand(q)
    if(name==='west'){schwenk(...vorBlick);geschwenkt=true}
   }
   if(staende.length===2&&sw.fluchtweg>.02){
    assert(gateLift(q,rolltor)>0&&gateLift(q,rolltor)<1)
    stand(q)
   }
   if(sw.fluchtweg>.01&&sw.fluchtweg<.09&&bewegteBauten(q).at(-1).z>262.9)unterwegs=true
   if(sw.fluchtweg>.12&&gateLift(q,rolltor)>.99)vorbei=true
   if(t%6!==0)return
   for(const ziel of punkte){
    const ort=ziel.name
    // Das Wrack steht selbst am Zielpunkt. Die Schwelle des Hangars
    // liegt 6,5 m vor dem Zentrum des Seitentors.
    const radius=ort==='Seitentor'?6.5:N[ort] ? .72 : 2.7
    if(orte.at(-1)?.[0]===ort||dist(ziel,p)>radius)continue
    gesehen.add(ort)
    if(anfang!=null)hoechster=Math.max(hoechster,sw.meters-anfang)
    anfang=sw.meters
    orte.push([ort,f(anfang),f(sw.active),aufgabe(q)[2]])
   }
  }
 })
 assert.deepEqual(ablauf,['kulisse','abfahrt'])
 assert.equal(griff,1)
 if(['waage','alt','west'].includes(name))assert(griffGeprüft)
 if(name==='west')assert(westkante&&geschwenkt)
 if(name==='waage')assert(s.sw.protokoll.some(r=>r.id==='swiss02/E/31'&&r.aktion==='Übergabe · swiss02/E/30'))
 if(name==='fahrer'){
  const log=s.sw.protokoll.filter(q=>q.id===bus.id)
  assert(notbremsung&&fahrer.hp<=0&&!bus.defekt&&bus.speed===0)
  assert.equal(log.filter(q=>q.aktion==='Nothalt').length,1)
  assert.equal(log.filter(q=>q.aktion==='Zu Fuss').length,bus.sitze.length-1)
 }
 assert.equal(s.sw.rows[4].name,'Verladung')
 assert(!ton&&unterwegs&&vorbei&&s.sw.connected&&s.sw.done)
 assert.equal(s.mode,'report')
 assert.equal(staende.length,3)
 if(name==='funk')assert.match(hinweis,/^Verladefunk/)
 for(const ort of leitweg.slice(leitweg.indexOf('Standplatz'),-1))assert(gesehen.has(ort),'Übergang fehlt '+ort)
 if(name==='umkehr')assert(daten.meter>990)
 if(name==='ohneSchuss')assert(!s.stats.shots&&!s.stats.kills)
 if(name==='ausfall')assert(schuesseAufZug&&zug.defekt&&zug.hp===0,'Schlepper fuhr weiter')
 for(const q of staende)erneut(q,eingaben)
 assert.equal(spiel.naechste(spiel.ziel(s)).op,'swiss03')
 const strecke=(a,b)=>f(orte.find(r=>r[0]===b)[1]-orte.find(r=>r[0]===a)[1])
 const umweg=gesehen.has('Busausgang')?strecke('Busausgang','Hangarwerkstatt'):null
 if(name==='bus')assert(umweg<80)
 if(name==='alt')assert(umweg>115)
 const {meter,sekunden,alarm}=daten
 return {name,meter,sekunden,alarm,hinweis,kulisse:f(erster),abfahrt:f(ab),uebernahme:f(s.t),
  ...(name==='ohneSchuss'?{schuesse:s.stats.shots,abschuesse:s.stats.kills,hp:daten.hp}:{}),
  hinweise:ablauf,griffe:griff,geladeneStaende:staende.length,schlepperAusgefallen:!!zug.defekt,
  busBisWerkstatt:umweg,laengsterAbschnittAbStandplatz:f(hoechster),orte}
}
const arg=process.argv.slice(2),log=arg.includes('--protokoll'),auswahl=arg.filter(a=>a!=='--protokoll')
const ergebnisse=[]
for(const n of auswahl.length?auswahl:Object.keys(varianten)){
 const q=pruefe(n)
 ergebnisse.push(q)
 console.log(JSON.stringify(q))
}
if(log){
 const ordner=new URL('../previews/nachtschicht/',import.meta.url)
 mkdirSync(ordner,{recursive:true})
 writeFileSync(new URL('kloten-wege.json',ordner),
  JSON.stringify({taktHz:120,stufe:'normal',spalten:['Ort','Meter','Sekunden','Ziel der Wegführung'],ergebnisse},null,2)+'\n')
}

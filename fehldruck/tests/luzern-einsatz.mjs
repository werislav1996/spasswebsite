// Eingaben von der Landung bis zur regulären Freischaltung im eigenen RAM-Speicher.
// --export ORDNER schreibt echte Zwischenstände für den Eingabe- und Versionsvergleich.
// --alt ORDNER prüft die dort vor dem Umbau aufgezeichneten sieben Stände.
import assert from 'node:assert/strict'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {newGame,focus,step} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {lauf,lesen} from '../swiss-lauf.js'
import {len,eyes,clear,stand,face,angle,dist} from '../space.js'
import {handgriff,aufgabe} from '../swiss-einsatz.js'
import {gefahr,stoert} from '../swiss-sender.js'
import {buchse} from '../swiss-abschleppdienst.js'
import {vorOrt} from '../swiss-fahrzeugrahmen.js'
import {spielen} from './swiss-weg.mjs'
import {current} from '../weapons.js'
import {swissRoom,swissSound} from '../swiss-kulisse-ton.js'

const pfad=arg=>process.argv.includes(arg)?process.argv[process.argv.indexOf(arg)+1]:null
const alt=pfad('--alt'),ausgabe=pfad('--export')
const m=karte('swiss05'),N=m.nodes,kabel=N.Bildwagen,dt=1/120
const wagen=(s,id)=>s.sw.konvoi.find(v=>v.id==='swiss05/'+id)
const start=()=>{const s=newGame(false,m.id);s.difficulty='normal';return s}
const kurz=t=>+t.toFixed(3)
const daten=new Map(),storage={getItem:k=>daten.get(k),setItem:(k,v)=>daten.set(k,v)}
const kampagne=lauf(storage),staende=new Map()
if(ausgabe)mkdirSync(ausgabe,{recursive:true})

function pruefe(raw,tag){
 const alt=JSON.parse(raw),neu=lesen(raw)
 assert(neu,'Nicht lesbar · '+tag)
 assert.equal(neu.op,m.id)
 assert.equal(neu.sw.phase,alt.sw.phase)
 assert.equal(neu.sw.connected,alt.sw.connected)
 assert.equal(neu.sw.signal,alt.sw.signal)
 assert.deepEqual(neu.sw.konvoi,alt.sw.konvoi)
 assert.equal(neu.sw.konvoi.filter(v=>v.id==='swiss05/bildwagen').length,1)
 assert.deepEqual(neu.sw.vorrat,alt.sw.vorrat)
 assert.equal(neu.enemies.length,alt.enemies.length)
 assert(stand(neu,neu.p.x,neu.p.y,neu.p.z,.308,neu.p.crouch?1.1:1.74),'Standplatz · '+tag)
 return neu
}
function speichern(s,tag){
 if(staende.has(tag))return
 assert(kampagne.schreibe(s),kampagne.hinweis())
 const raw=JSON.stringify(s)
 staende.set(tag,raw)
 const geladen=pruefe(raw,tag)
 assert.deepEqual(lauf(storage).weiter().sw.vorrat,geladen.sw.vorrat)
 if(ausgabe)writeFileSync(join(ausgabe,tag+'.json'),raw)
}
function altpruefung(){
 const fehler=[]
 for(const tag of ['cp2','cp3','cp4','cp5','vor','waehrend','nach']){
  try{
   const s=pruefe(readFileSync(join(alt,tag+'.json'),'utf8'),tag)
   const vorher=s.sw.signal
   step(s,{},dt)
   assert(s.sw.signal>=vorher&&!s.sw.done)
   console.log('Altstand',tag,'Phase',s.stage,'Fortschritt',kurz(vorher))
  }catch(e){fehler.push([tag,e.message])}
 }
 assert.deepEqual(fehler,[])
}
if(alt)altpruefung()
if(process.argv.includes('--nur-alt'))process.exit(0)

const s=start(),halt=Symbol('Zwischenziel')
function bis(s,modus,leitweg,da){
 try{
  spielen(s,modus,e=>{
   if(e.type==='swissSave')speichern(s,'cp'+s.checkpoint)
  },{leitweg,zuFuss(q,i){if(da(q,i))throw halt}})
  assert.fail('Zwischenziel verfehlt')
 }catch(e){if(e!==halt)throw e}
}
assert.deepEqual([1,2,3,4,5,6].map(g=>s.enemies.filter(e=>e.group===g).length),[4,6,6,5,4,5])
assert.deepEqual(s.sw.reserve.map(q=>q.ort),['Busrondell','Materialraum','Abschlepphof'])
assert.equal(N.Ufertreppe,N.Anleger)
assert.equal(N['Ufertreppe Brücke'].code,'c')
bis(s,0,undefined,(q,i)=>i.use&&focus(q)?.key==='sendung')
assert.deepEqual([...staende.keys()],['cp2','cp3','cp4'])
speichern(s,'vor')
const von=tag=>lesen(staende.get(tag))
assert.equal(focus(s).text,'Kamera anschliessen')
assert(len(s.p,kabel)<3.6)
assert(clear(s,eyes(s.p),{...kabel,y:kabel.y+1.15},.35))
// Nur lesende Abfragen um die Buchse. In diesen Proben wird kein Takt simuliert.
let frei=0,verdeckt=0
for(let r=.125;r<4.4;r+=.25)for(let i=0;i<64;i++){
 const a=i*Math.PI/32,p={...s.p,x:kabel.x+r*Math.sin(a),z:kabel.z+r*Math.cos(a)}
 if(!stand(s,p.x,p.y,p.z,.33))continue
 const sieht=clear(s,eyes(p),{...kabel,y:kabel.y+1.15},.35)
 if(r<3.6)sieht?frei++:verdeckt++
 assert.equal(handgriff({...s,p})?.key==='sendung',r<3.6&&sieht)
}
assert(frei>0)
console.log('Anschluss · Standproben im Radius', {frei,verdeckt})

// Die freie Bucht hat keine Wand innerhalb der Greifdistanz. Dieselbe
// Kontaktabfrage deshalb zusätzlich an der Blechwand des Aggregats im
// Seehangar ausführen. Der Posten kommt auf seiner regulären Runde vorbei.
const seite=von('cp2'),punkt={x:175.52,y:4,z:109}
const posten=seite.enemies.find(e=>e.sw.herkunft==='Seehangar')
assert(stand(seite,punkt.x,punkt.y,punkt.z,.31))
let trennung=false
for(let n=0;n<120*30&&seite.mode==='play';n++){
 step(seite,{},dt)
 if(len(posten,punkt)>=1.24||!stoert(seite,posten))continue
 if(clear(seite,{...posten,y:posten.y+1.13},{...punkt,y:punkt.y+.76},.01))continue
 assert(!stoert(seite,punkt))
 console.log('Getrennte Seiten am Aggregat',posten.posten,kurz(len(posten,punkt)),'m')
 trennung=true
 break
}
assert(trennung)

// Kontrollprobe der reinen Interaktionsabfrage, ohne Spieltakt. Auf dem
// freien Platz existiert keine Wand in Reichweite. Nur für diese Abfrage
// dient die echte Blechwand am Aggregat als Trennung zweier Standpunkte.
{
 const getrennt=von('vor')
 const original=N.Bildwagen
 try{
  N.Bildwagen=punkt
  for(const [x,z,sicht] of [[172.95,109,false],[175.52,111.57,true]]){
   const p={...getrennt.p,x,y:4,z}
   assert(stand(getrennt,x,4,z,.33))
   assert(Math.abs(len(p,punkt)-2.57)<.001)
   assert.equal(clear(getrennt,eyes(p),{...punkt,y:5.15},.35),sicht)
   assert.equal(handgriff({...getrennt,p})?.key==='sendung',sicht)
  }
 }finally{N.Bildwagen=original}
 console.log('Handgriff · gleicher Abstand mit und ohne Blechwand')
}

// Der Testspieler verlässt das Kabel Richtung Zoll. Dadurch kann die Besatzung
// es erreichen, ohne dass künstlich Personen platziert oder betäubt werden.
const hint=[],beginn=s.t
function ereignis(e){
 if(e.type==='swissSave')speichern(s,'cp'+s.checkpoint)
 if(e.type==='hint')hint.push(e.text)
}
step(s,{use:true},dt,ereignis)
assert(s.sw.connected&&s.sw.signal>0&&s.sw.signal<1)
let kontakt,weiter,ende,vorher=s.sw.signal,blockiert=0,letzteZeit=s.t
const zoll=['Kehrplatz','Zollhalle','Perrondach','Promenade','Hangarrampe','Seehangar']
spielen(s,0,ereignis,{
 leitweg:['Kehrplatz','Zollhalle','Perrondach','Zollhalle','Kehrplatz','Bildwagen','Brückenkopf','Bildwagen',...zoll],
 nachTakt(q){
  const sw=q.sw,kabel=buchse(sw,N.Bildwagen)
  assert(sw.signal>=vorher)
  if(sw.bergung?.offen){
   assert.equal(sw.signal,kontakt.signal)
   assert(!sw.unterbruch)
   if(sw.bergung.u>.1)speichern(q,'winde')
  }else if(sw.unterbruch){
   assert.equal(sw.signal,vorher)
   assert(stoert(q,kabel))
   const e=q.enemies.find(e=>e.amKabel)
   assert(e&&!e.board&&Math.hypot(kabel.x-e.x,kabel.z-e.z)<1.24&&Math.abs(kabel.y-e.y)<.38)
   assert(clear(q,{...e,y:e.y+1.13},{...kabel,y:kabel.y+.76},.01))
   assert(aufgabe(q)[4].includes('Kontakt am Sender'))
   kontakt??={posten:e.posten,t:kurz(q.t-beginn),signal:sw.signal}
   blockiert++
   speichern(q,'kontakt')
  }else if(sw.signal<1){
   assert(Math.abs(sw.signal-vorher-(q.t-letzteZeit)/65)<1e-9)
   if(sw.signal>.03)speichern(q,'waehrend')
   if(kontakt)weiter??=kurz(q.t-beginn)
  }else if(!ende){
   ende=kurz(q.t-beginn)
   if(kontakt)weiter??=ende
   assert(!gefahr(q,kabel)&&ende<65+(weiter-kontakt.t),'Gesicherter Bereich beendet die Übertragung früh')
   assert(aufgabe(q)[0].includes('Seehangar'))
   speichern(q,'nach')
  }
  vorher=sw.signal;letzteZeit=q.t
 }
})
assert(kontakt&&weiter>kontakt.t&&blockiert>1&&ende>=weiter)
assert.equal(hint.filter(t=>t.includes('Bildleitung steht')).length,1)
assert.equal(hint.filter(t=>t.includes('Zum Seehangar')).length,1)
assert(s.sw.rows.every(q=>q.from!==null)&&s.sw.done&&s.mode==='report')
if(s.sw.bergung){
 assert(s.sw.protokoll.some(q=>q.aktion==='Bildwagen angekuppelt'))
 assert(s.sw.protokoll.some(q=>q.aktion==='Winde gestoppt'))
 assert(!s.sw.bergung.offen&&hint.some(t=>t.includes('wiederhergestellt')))
}else assert(s.sw.protokoll.some(q=>q.aktion==='Fortsetzung'))
console.log('Sendung', {kontakt,blockiert,weiter,ende})
// Auf dem schnellen Weg kommt kein Funkspruch aus A oder B durch.
// Beim zweiten Anlauf erst nach dem Funkspruch der Bootswache schiessen.
assert(!s.sw.funk.A&&!s.sw.funk.B)
assert.equal(wagen(s,'R1').zustand,'bereit')
const alarm=start()
bis(alarm,0,undefined,(q,i)=>{
 if(!q.sw.funk.A)i.fire=i.pressed=false
 return wagen(q,'R1').zustand==='abgesetzt'
})
assert.equal(alarm.sw.reserve[0].quelle,alarm.sw.funk.A.quelle)
for(const [spiel,id,route] of [[alarm,'R1',['Busrondell','Haltekante']],[s,'R3',['Abschlepphof','Torbogen','Rangierfeld','Brückenkopf']]]){
 const v=wagen(spiel,id),log=spiel.sw.protokoll.filter(q=>q.id===v.id)
 assert.equal(v.fahrt,v.kurs.length)
 assert.equal(v.door,1)
 assert.equal(v.zustand,'abgesetzt')
 assert.equal(len(v,N[route.at(-1)]),0)
 assert.equal(v.kurs.length,route.length-1)
 assert(v.kurs.every((p,j)=>len(p,N[route[j+1]])<.01))
 assert.equal(len(v.ursprung,N[route[0]]),0)
 assert(!log.some(q=>q.aktion==='Nothalt'||q.aktion==='Fahrweg besetzt'))
 assert.deepEqual(log.filter(q=>q.aktion==='Zu Fuss').map(q=>q.figur),v.sitze)
 console.log(id,route.at(-1),kurz(v.stand-v.start),'s bis Halt,',v.sitze.length,'Ausstiege')
}
const ziel=kampagne.ziel(s)
assert.equal(ziel.n,5)
assert.equal(kampagne.naechste(ziel).op,'swiss06')
assert.equal(lauf(storage).weiter().op,'swiss06')
assert.equal(kampagne.bericht(5).rows.length,6)

// Der Spielstand bei echtem Kabelkontakt bleibt beim Laden blockiert.
// Ohne Gegenwehr stirbt Martin. Der Kontrollpunkt kommt aus dem Spielereignis.
const kontaktstand=von('kontakt')
assert(kontaktstand.sw.unterbruch)
step(kontaktstand,{},dt)
assert.equal(kontaktstand.sw.signal,kontakt.signal)
const verloren=von('cp5')
for(let j=0;j<120*60&&verloren.mode==='play';j++)step(verloren,{},dt)
assert.equal(verloren.mode,'dead')
assert(!lesen(JSON.stringify(verloren)))
const wieder=von('cp5')
assert.equal(wieder.mode,'play')
assert(wieder.sw.connected&&!wieder.sw.done)
assert.deepEqual(wieder.sw.vorrat,JSON.parse(staende.get('cp5')).sw.vorrat)
step(wieder,{},dt,e=>assert(!e.text?.includes('Bildleitung steht')))
assert(wieder.sw.signal>von('cp5').sw.signal)

// Erneut ab dem erreichbaren Anschluss. Den Abschleppdienst tatsächlich
// blockieren und bei geöffneter Tür aus der Fahrgasse zurückgehen.
const sperre=von('vor')
step(sperre,{use:true},dt)
bis(sperre,2,['Brückenkopf','Rangierfeld'],q=>len(q.p,N.Rangierfeld)<.46)
const tow=wagen(sperre,'R3')
for(let n=0;n<120*12&&tow.door<1&&sperre.mode==='play';n++)step(sperre,{},dt)
assert.equal(tow.door,1)
assert(tow.fahrt<tow.kurs.length&&sperre.sw.protokoll.some(q=>q.id===tow.id&&q.aktion==='Nothalt'))
bis(sperre,0,['Brückenkopf','Bildwagen','Kehrplatz'],q=>len(q.p,N.Kehrplatz)<.5)
assert.equal(sperre.mode,'play')
console.log('Blockierte Zufahrt · Nothalt',kurz(tow.x),kurz(tow.z),tow.zustand,'Rückweg frei')

// Sonderfall der gemeinsamen Senderlogik. Die Karosserie kann ausfallen,
// die Buchse bleibt benutzbar. R3 steht vor der Bestellung noch im Depot.
const sicher=von('vor')
function fahrzeugAnhalten(v){
 const p=sicher.p
 for(let j=0;j<540&&v.hp>0&&sicher.mode==='play';j++){
  const g=current(sicher.w)
  step(sicher,{dx:angle(face(p,v)-p.yaw),dy:Math.atan2(v.y+1.09-eyes(p).y,dist(v,p))-p.pitch,
   aim:true,fire:g.mag>0,pressed:j%10===0,reload:!g.mag&&g.reserve>0,slot:g.mag+g.reserve?undefined:0},dt)
 }
 assert.equal(v.hp,0,v.id)
}
fahrzeugAnhalten(wagen(sicher,'bildwagen'))
bis(sicher,0,['Brückenkopf','Rangierfeld','Torbogen','Abschlepphof'],q=>dist(q.p,N.Abschlepphof)<11)
const r3=wagen(sicher,'R3')
assert(!vorOrt(r3))
const hp=r3.hp
for(let i=0;i<15;i++)step(sicher,{fire:true,pressed:i===0},dt)
assert.equal(r3.hp,hp)
bis(sicher,0,['Torbogen','Rangierfeld','Brückenkopf','Bildwagen'],(q,i)=>i.use&&focus(q)?.key==='sendung')
assert(!sicher.sw.connected&&!gefahr(sicher,kabel))
step(sicher,{use:true},dt)
assert(sicher.sw.connected&&!sicher.sw.unterbruch)
assert(sicher.sw.signal>0)
assert.equal(wagen(sicher,'bildwagen').hp,0)
console.log('Buchse trotz Wrack aktiv, Abschleppdienst vor dem Einsatz geschützt')

// Der Hangar bleibt vor dem Anschluss in Phase 4, auch mitten im Zielradius.
const frueh=von('vor')
let besucht=false
bis(frueh,0,[...zoll,...zoll.slice(0,-1).reverse(),'Bildwagen'],q=>{
 if(len(q.p,m.exit)<3.2){
  assert.equal(q.stage,4)
  assert(!q.sw.done&&!q.sw.connected&&q.sw.signal===0)
  besucht=true
 }
 return besucht&&focus(q)?.key==='sendung'
})
step(frueh,{use:true},dt)
assert(frueh.sw.connected)
console.log('Frühbesuch, Rückweg, Anschluss, Tod, Fortsetzung und regulärer Übergang zu 06 geprüft.')

// Lokale Klangproben auf einer frischen Karte. Nur die tatsächlich aktiven
// Quellen protokollieren, ohne WebAudio oder hörbare Wiedergabe.
{
 const frisch=start()
 for(const [name,key] of [['Bootssteg'],['Anleger','drip'],['Bäckergasse','roller'],['Kornmarkt'],
  ['Kapellknick'],['Gewölbe'],['Alte Markthalle','roller'],['Kühlraum','vaultVent'],
  ['Bildwagen','vaultVent'],['Schiffskai','shipHorn'],['Wehrblick','waterJet']]){
  const {x,y,z}=name==='Wehrblick'?{x:47,y:4,z:-2}:N[name]
  const q={...frisch,p:{...frisch.p,x,y,z}},laut=[]
  swissSound(q,new Map(),klang=>laut.push(klang),(klang,ort,pegel)=>{
   if(ort&&pegel)laut.push(klang)
  },()=>{},true)
  if(key)assert(laut.includes(key),name)
  if(name==='Bootssteg')assert(!laut.includes('waterJet'))
  if(name==='Gewölbe')assert.equal(swissRoom(q),'tube')
  if(name==='Kapellknick')assert.equal(swissRoom(q),'dock')
 }
 console.log('Örtliche Klangquellen und Raumklang geprüft')
}

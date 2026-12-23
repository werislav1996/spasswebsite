// Vollständige Eingabeläufe mit bekannter Route ab Waldtor und normaler KI.
// node fehldruck/tests/swiss-meggen-lauf.mjs [L1,L2,...,L6,S,L2P,L2V] [Ausgabeordner]
// Optional entstehen ausserhalb des Projekts pro Lauf die Eingaben, Posen,
// Wachwechsel und regulär erreichten Spielstände. Keine Browserdaten nötig.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {spielen} from './swiss-weg.mjs'
import {newGame} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {aufgabe} from '../swiss-einsatz.js'
import {lauf as kampagne,lesen} from '../swiss-lauf.js'
import {dist,len,face,vec,angle,add,eyes,wall} from '../space.js'

const m=karte('swiss04'),N=m.nodes
const [haupt,leise]=m.guides.map(r=>r.map(p=>p.name))
const bis=name=>leise.slice(0,leise.indexOf(name)+1)
const haus=['Galerie','Haupttreppe 3','Wohnzimmer','Terrasse','Poolrand','Seeweg','Badesteg']
const wege={
 L1:haupt,L2:leise,
 L3:['Waldtor','Rosengarten','Pergola','Gartenpforte','Poolrand','Terrasse','Wohnzimmer','Entrée',
  'Haupttreppe 3','Galerie','Dachaufgang','Dachflur','Regie','Dachflur','Dachstiege','Küchenstiege',
  'Wohnküche','Wintergarten','Terrasse','Poolrand','Badehaus','Liegewiese','Badesteg'],
 L4:['Waldtor','Aufnahmeraum','Badesteg'],
 L5:['Waldtor','Rosengarten','Gartenpforte','Badehaus','Liegewiese','Badesteg','Bootsanleger','Bootshaus',
  'Seeweg','Poolrand','Terrasse','Wohnzimmer','Galerie','Dachflur','Schnitt','Seitengang','Aussentreppe','Seeweg','Badesteg'],
 L6:[...bis('Dachflur'),'Aufnahmeraum','Dachflur',...haus],
 S:[...bis('Wintergarten'),'Esszimmer','Wohnküche','Dachflur','Aufnahmeraum','Seitengang','Badesteg'],
 L2P:leise,L2V:leise
}
const ziel={L1:'Aufnahmeraum',L2:'Schnitt',L3:'Regie',L4:'Aufnahmeraum',L5:'Schnitt',L6:'Aufnahmeraum',S:'Aufnahmeraum',L2P:'Schnitt',L2V:'Schnitt'}
const r=x=>+x.toFixed(4)
const xyz=p=>[p.x,p.y,p.z].map(r)
const blick=s=>({aktiv:r(s.sw.active),welt:r(s.t),ort:xyz(s.p),auge:xyz(eyes(s.p)),yaw:r(s.p.yaw),pitch:r(s.p.pitch)})
const bestand=s=>s.enemies.map(e=>[e.id,e.posten,e.hp,e.resigned,e.schlaf,e.disarmed,e.drop])
const start=newGame(false,m.id)
const sturm=m.doors.filter(q=>q.storm)
assert.deepEqual(sturm.map(q=>q.from),['Esszimmer','Dachflur'])
assert.equal(start.enemies.length,22)
assert.deepEqual(start.sw.reserve.map(g=>[g.ort,g.ids]),[['Pförtnerloge',[17]],['Gästezimmer',[18,19]],['Bootshaus',[20,21]]])

function pruefen(id,ordner){
 const leitweg=wege[id]
 assert(leitweg,'Unbekannter Prüflauf '+id)
 const s=newGame(false,m.id),{sw,p}=s
 s.difficulty='normal'
 assert.deepEqual(s.enemies,start.enemies)
 assert.equal(sw.evidence,false)
 const db=new Map(),speicher={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)},spiel=kampagne(speicher)
 const hinweise=[],türen=[],bremsen=[],kontrollen=[],halte=[],figuren=[],ereignisse=[],spur=[]
 const blatt=sw.doors.map(d=>({...d}))
 let pause=0,gedrosselt=0
 let anschleichen=id==='S'||id==='L6',früh,umkehr,sichtung,alarm,eingabe,aufnahme,ton=0,vorher
 const log=(name,obj)=>{if(ordner)writeFileSync(join(ordner,id+'-'+name+'.json'),JSON.stringify(obj))}
 function vergleichen(q){
  assert(q,'Unlesbarer Spielstand bei '+sw.active)
  assert.deepEqual(q.sw.doors,sw.doors)
  assert.deepEqual(q.sw.reserve,sw.reserve)
  assert.deepEqual(bestand(q),bestand(s))
  assert.equal(q.sw.evidence,sw.evidence)
  assert.equal(q.sw.belegort,sw.belegort)
  assert.deepEqual(q.sw.vorrat,JSON.parse(JSON.stringify(sw.vorrat)))
 }
 function speichern(art){
  if(art==='Kontrollpunkt'){
   assert(spiel.schreibe(s),spiel.hinweis())
   vergleichen(spiel.weiter())
   vergleichen(kampagne(speicher).weiter())
   log('KP'+s.checkpoint,s)
  }else vergleichen(lesen(JSON.stringify(s)))
  kontrollen.push({art,...blick(s),phase:sw.phase,beleg:sw.evidence,alarm:s.stats.alarms,verbraucht:sturm.map(q=>sw.doors[q.id].used)})
 }
 function meldung(e){
  if(e.type==='swissSave')speichern('Kontrollpunkt')
  if(e.type==='hint')hinweise.push({...blick(s),text:e.text,motiv:e.motiv})
  if(e.type==='sound'&&e.name==='camera')ton++
 }
 function zwischenhalt({lauf,tick,z}){
  halte.push({name:z.name,...blick(s)})
  if(id==='L6'&&z.name==='Dachflur'||id==='S'&&z.name==='Esszimmer')anschleichen=false
  if(id==='L2P'&&z.name==='Kräuterbank')for(let i=0;i<360;i++){tick({});pause++}
  if(id!=='L5')return
  if(z.name==='Badesteg'&&!sw.evidence){
   früh={...blick(s),aufgabe:aufgabe(s)}
   assert(!sw.done&&sw.phase<6&&len(p,m.exit)<.5)
  }
  if(z.name==='Seeweg'&&sw.evidence){
   // Erster Anlauf bis knapp vor den 3,25-m-Auslöser, dann ganz zurück.
   lauf(add(z,vec(face(z,N.Badesteg)),dist(z,N.Badesteg)-4.6))
   umkehr={...blick(s),abstand:r(len(p,m.exit))}
   assert(!sw.done&&umkehr.abstand>3.25&&umkehr.abstand<5.1)
   lauf(z)
  }
 }
 function zuFuss(s,i){
  if(id==='L2V'&&i.z){i.z*=.95;gedrosselt++}
  if((id==='L6'||id==='S')&&!anschleichen){
   if(p.crouch)i.crouch=true
   // Beim ersten Sichtkontakt im Dachgeschoss erst nach der Entdeckung feuern.
   if(id==='L6'&&!s.stats.detections){i.fire=false;i.pressed=false}
   if(i.use&&sturm.some(q=>Math.abs(p.y+q.h/2-q.y)<.3&&dist(p,q)<2))i.sprint=true
  }
  if(id==='L3'&&!sw.evidence&&p.y===12&&p.x<13.9&&p.z<5&&!i.use){
   // Die Regie ist von der Tür aus südlich. Seitwärts gehen und dabei
   // am Schnittmonitor vorbeischauen. Die Missionsprüfung bleibt aktiv.
   const d=angle(p.yaw+(i.dx||0)-Math.PI),v=Math.hypot(i.x||0,i.z||0)
   Object.assign(i,{dx:angle(Math.PI-p.yaw),dy:-p.pitch,x:v*Math.sin(d),z:v*Math.cos(d),fire:false,pressed:false})
  }
  if(ordner)eingabe={...i}
  if(!sw.evidence&&p.y>11&&p.x>5&&p.z>0)vorher=aufgabe(s)
 }
 function nachTakt(s,i,t){
  if(!sichtung&&s.stats.detections)sichtung=blick(s)
  if(!alarm&&s.stats.alarms){alarm=blick(s);speichern('Einzelprobe Alarm')}
  if(sw.evidence&&!aufnahme){
   const motiv=hinweise.find(h=>h.motiv)?.motiv
   assert(motiv&&motiv.raum===sw.belegort)
   const film=m.motive.find(q=>q.raum===motiv.raum&&q.typ===motiv.typ&&len(q,motiv)<.001)
   assert(film,'Kein Motiv an dieser Stelle')
   const a=eyes(p),ziel=film.traeger,d=len(a,motiv)
   const richtung={x:(motiv.x-a.x)/d,y:(motiv.y-a.y)/d,z:(motiv.z-a.z)/d}
   const hit=wall(s,a,richtung,d,undefined,true).body
   assert(!hit||len(hit,ziel)<.001,'Aufnahme verdeckt')
   assert((a.x-motiv.x)*film.nx+(a.z-motiv.z)*film.nz>0,'Rückseite')
   const dx=angle(face(a,motiv)-p.yaw),dy=Math.atan2(motiv.y-a.y,dist(a,motiv))-p.pitch
   assert((dx/.49)**2+(dy/.39)**2<=1,'Motiv ausserhalb des Kamerablicks')
   aufnahme={...blick(s),raum:sw.belegort,motiv,dx:r(dx),dy:r(dy),sicht:hit?'Träger':'frei',vorher,nachher:aufgabe(s)}
   speichern('Einzelprobe Aufnahme')
  }
  if(sw.breach===1.5){
   const q=sturm.find(q=>dist(p,q)<2&&Math.abs(p.y+q.h/2-q.y)<.4)
   assert(q&&sw.doors[q.id].used&&sw.doors[q.id].art==='sturm')
   const a=q.w>q.d?'z':'x'
   assert((p[a]-q[a])*(N[q.from][a]-q[a])>0,'Falsche Eintrittsseite')
   bremsen.push({t,id:q.id,...blick(s),energie:s.energy})
   speichern('Einzelprobe Sturm')
  }
  const b=bremsen.at(-1)
  if(b&&!b.ende){
   const d=sw.doors[b.id]
   if(!b.spalt&&d.open>.1)b.spalt=blick(s)
   if(!b.offen&&d.open===1)b.offen=blick(s)
   if(t-b.t===180){
    b.ende=blick(s)
    b.weltschritte=Math.round((s.t-b.welt)*120)
    assert(b.spalt&&b.offen&&sw.breach<1e-7)
    assert.equal(b.weltschritte,63)
    assert.equal(s.energy,b.energie)
   }
  }
  if(!ordner)return
  const änderung=[]
  for(const [j,d] of sw.doors.entries()){
   const alt=blatt[j]
   if(d.open===alt.open&&d.ziel===alt.ziel&&d.used===alt.used&&d.art===alt.art)continue
   änderung.push([j,r(d.open),d.ziel,d.used,d.art])
   Object.assign(alt,d)
  }
  if(änderung.length)türen.push([t,änderung])
  if(t===1||t%30===0)figuren.push([t,s.enemies.map(e=>[e.id,...xyz(e),r(e.yaw),e.state,e.hp,e.schlaf,e.wecken,e.resigned,e.befehl,e.angekommen])])
  if(sw.protokoll.length&&sw.protokoll.at(-1)!==ereignisse.at(-1)){
   const j=sw.protokoll.lastIndexOf(ereignisse.at(-1))
   ereignisse.push(...sw.protokoll.slice(j+1))
  }
  spur.push([t,r(sw.active),r(s.t),...xyz(p),r(p.yaw),r(p.pitch),p.crouch,sw.phase,sw.evidence,s.stats.alarms,s.stats.detections||0,r(p.hp),eingabe])
 }
 const modus=id.startsWith('L2')?1:id==='L4'?2:0
 const daten=spielen(s,modus,meldung,{leitweg,schleichen:()=>anschleichen,zuFuss,nachTakt,zwischenhalt})
 const ergebnis={id,leitweg,meter:daten.meter,sekunden:daten.sekunden,hp:daten.hp,schuesse:daten.schuesse,
  pause:pause/120,gedrosselt,sichtungen:s.stats.detections||0,alarme:daten.alarm,toetungen:daten.abschuesse,beleg:aufnahme,ton,
  sichtung,alarm,früh,umkehr,bremsen,reserve:daten.reserve,ende:sw.done&&s.mode==='report',ziel:blick(s)}
 log('Bericht',{...ergebnis,halte,hinweise,kontrollen})
 log('Spur',{spalten:'Takt Aktiv Welt x y z Yaw Pitch Ducken Phase Beleg Alarme Sichtungen HP Eingabe',spur,türen})
 log('Wachdienst',{start:start.enemies.map(e=>[e.id,e.posten,e.sw.herkunft,e.sw.arbeit,...xyz(e),e.yaw]),figuren,ereignisse,
  meldungen:sw.meldungen,reserve:sw.reserve,personen:s.enemies.filter(e=>e.sw.reserve).map(e=>({
   id:e.id,meldung:e.meldung,aufbruch:e.aufbruch,angekommen:e.angekommen,ort:xyz(e),hp:e.hp}))})
 console.log(JSON.stringify(ergebnis))
 assert(ergebnis.ende&&len(p,m.exit)<=3.25)
 assert.equal(aufnahme.raum,ziel[id])
 assert.equal(ton,1)
 assert.equal(hinweise.filter(h=>h.text==='Original gesichert · zum Badesteg').length,1)
 assert.match(aufnahme.nachher[0],/Badesteg/)
 assert.equal(s.enemies.length,start.enemies.length)
 assert.deepEqual(s.enemies.map(e=>e.posten),start.enemies.map(e=>e.posten))
 assert(spiel.ziel(s)&&spiel.bericht(4)&&spiel.frei()===5)
 assert.equal(kampagne(speicher).weiter().op,'swiss05')
 if(id==='L1')assert(sichtung&&alarm&&sw.reserve[0].ruf&&sw.reserve[1].ruf)
 if(id.startsWith('L2')){
  assert(!s.stats.shots&&!s.stats.kills&&!s.stats.detections&&!s.stats.alarms&&p.hp===100)
  assert(s.enemies.every(e=>!e.spotted&&!e.resigned))
  assert(sw.reserve.every(r=>r.status==='bereit'))
 }
 if(id==='L2P')assert.equal(pause,360)
 if(id==='L2V')assert(gedrosselt>120*240)
 if(id==='L5')assert(früh&&umkehr&&früh.aktiv<aufnahme.aktiv&&aufnahme.aktiv<umkehr.aktiv)
 if(id==='L6')assert(sichtung?.ort[1]===12&&alarm&&bremsen.some(b=>b.id===sturm[1].id))
 if(id==='S')assert.deepEqual(bremsen.map(b=>b.id),sturm.map(q=>q.id))
}
const [, ,wahl,ordner]=process.argv
if(ordner)mkdirSync(ordner,{recursive:true})
for(const id of wahl?wahl.split(','):Object.keys(wege))pruefen(id,ordner)

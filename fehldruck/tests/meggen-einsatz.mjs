// Zwei vollständige Läufe, dann alternative Eingaben ab den dabei tatsächlich
// erreichten Positionen. Auch bei den Negativproben bleibt der Dienst aktiv.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {newGame,step,focus} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {lesen,lauf} from '../swiss-lauf.js'
import {aufgabe} from '../swiss-einsatz.js'
import {swissSound} from '../swiss-kulisse-ton.js'
import {eyes,angle,dist,face,len,wall,clear} from '../space.js'
import {focusLeft} from '../fokus.js'
import {spielen} from './swiss-weg.mjs'
import {koerper} from '../impact-pose.js'

const m=karte('swiss04'),dt=1/120,staende=new Map()
const verzeichnis=process.env.MEGGEN_STAND
function merke(name,s){
 if(staende.has(name))return
 const raw=JSON.stringify(s)
 assert(lesen(raw),'Ungültiger Zwischenstand '+name)
 staende.set(name,raw)
 if(verzeichnis)writeFileSync(join(verzeichnis,'meg-'+name+'.json'),raw)
}
function ab(name){
 const raw=staende.get(name)??readFileSync(join(verzeichnis,'meg-'+name+'.json'),'utf8')
 const s=lesen(raw)
 assert.equal(s?.op,m.id,name)
 return s
}
const neu=()=>Object.assign(newGame(false,m.id),{difficulty:'normal'})
function speicher(){
 const db=new Map()
 return {getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)}
}
function durchgang(modus,leitweg){
 const s=neu(),musik=[],geschichte=new Map(),quellen=new Map(),reservisten=new Set()
 const db=speicher(),kampagne=lauf(db),phasen=new Set(),belege=new Set()
 function pruefeStand(){
  assert(kampagne.schreibe(s))
  const geladen=lauf(db).weiter()
  assert(geladen)
  for(const q of ['vorrat','doors','evidence','reserve'])assert.deepEqual(geladen.sw[q],JSON.parse(JSON.stringify(s.sw[q])),q)
  assert.deepEqual(geladen.w.slots.map(g=>g&&[g.id,g.mag,g.reserve]),s.w.slots.map(g=>g&&[g.id,g.mag,g.reserve]))
  belege.add(geladen.sw.evidence)
 }
 const schritte=spielen(s,modus,()=>{},{leitweg,zuFuss(s,i,t){
  const sw=s.sw,p=s.p
  if(!phasen.has(sw.phase)||!belege.has(sw.evidence)){
   if(t>1)pruefeStand()
   phasen.add(sw.phase)
  }
  if(t%6===0){
   swissSound(s,geschichte,(key,...args)=>{musik.push([key,args.at(-1)]);return true},
    (key,q,v)=>{if(v>0){if(!quellen.has(key))quellen.set(key,new Set());quellen.get(key).add(v)}},()=>{},true)
   for(const q of sw.reserve)if(q.ankunft!=null)reservisten.add(q.id)
   if(sw.evidence)assert.match(aufgabe(s)[0],/^Badesteg/)
  }
  if(leitweg)return
  const mark=q=>merke(modus+'-'+q,s)
  if(i.use){
   const f=focus(s)
   if(f?.key==='tuer')mark('d'+f.extra)
  }
  if(!modus&&p.y===4&&p.x>15&&p.x<16.6&&Math.abs(p.z-8.5)<.53)mark('d13')
  if(Math.abs(p.y-12)<.02&&!sw.evidence&&dist(p,m.nodes.Dachflur)<1.96)mark('ortDachflur')
  if(sw.evidence)mark('beleg')
  if(Math.abs(p.y-8)<.02&&p.x>2.42&&p.x<7.5&&p.z>5.3&&p.z<8.6)mark('glas')
  if(p.y===4&&dist(p,m.nodes.Wintergarten)<2)mark('garten')
  if(p.y===4&&dist(p,m.nodes.Terrasse)<2)mark('terrasse')
 }})
 assert.equal(s.mode,'report')
 assert.deepEqual([...phasen],[1,2,3,4,5,6])
 assert.equal(belege.size,2)
 assert(s.sw.evidence&&s.sw.done)
 assert(kampagne.ziel(s))
 assert.equal(lauf(db).weiter()?.op,'swiss05')
 assert.equal(lauf(db).weiter()?.sw.evidence,false)
 const statistik=[s.p.hp,s.stats.shots,s.stats.kills,s.stats.detections??0,s.stats.alarms]
 if(modus===1)assert.deepEqual(statistik,[100,0,0,0,0])
 const dialog=musik.filter(([k])=>k.startsWith('swiss'))
 console.log(modus,schritte.meter,schritte.sekunden,statistik,dialog,[...reservisten])
 for(const id of ['rain','quayWater'])assert(quellen.get(id).size>=2,id)
 for(const id of ['swissNachricht','swissFehler','swissRegie'])assert(dialog.filter(([k])=>k===id).length<=1,id)
 assert(!musik.some(([k])=>/nei/i.test(k)))
 assert(!s.sw.auftakt)
 if(modus===0&&!leitweg){
  assert(musik.some(([k])=>k==='tick'))
  assert(quellen.has('belt'))
  assert(s.sw.nachtspur.regie&&s.sw.nachtspur.gestoppt)
  assert(!dialog.some(([k])=>k==='swissRegie'||k==='swissFehler'))
 }
 if(modus===1&&!leitweg){
  assert(!s.sw.nachtspur.gestoppt)
  assert(dialog.some(([k,v])=>k==='swissRegie'&&v===3.69))
 }
}

function takt(s,i={}){
 step(s,i,dt)
 assert.equal(s.mode,'play')
}
function blick(s,ziel){
 const a=eyes(s.p)
 return {dx:angle(face(a,ziel)-s.p.yaw),dy:Math.atan2(ziel.y-a.y,dist(a,ziel))-s.p.pitch}
}
function gehen(s,x,z,richtung=0){
 const p=s.p,ziel={x,z}
 for(let i=0;dist(p,ziel)>.069;i++){
  assert(i<800,'Hindernis '+[p.x,p.y,p.z]+' → '+[x,z])
  const a=angle(face(p,ziel)-richtung)
  takt(s,{dx:angle(richtung-p.yaw),dy:-p.pitch,x:Math.sin(a),z:Math.cos(a)})
 }
}
function taste(s,n,art){
 const d=m.doors[n]
 takt(s,blick(s,d))
 assert.equal(focus(s)?.extra,n)
 for(let i=0;i<(art==='leise'?40:1);i++)
  takt(s,{use:i===0,hold:art==='leise',sprint:art==='sturm'})
}
function warten(s,t){for(let i=0;i<t;i++)takt(s)}
function stilleTuer(n){
 const s=ab(n===29?'1-ortDachflur':'1-garten')
 if(n===29)gehen(s,16.5,3.55)
 else{
  // Vom Wintergarten direkt ins Esszimmer, ohne vorher die Küche zu betreten.
  gehen(s,12,14)
  gehen(s,12,8.5)
  gehen(s,13.6,8.5)
  assert(s.p.x<m.doors[n].x)
 }
 assert(!s.sw.doors[n].ziel&&!s.sw.doors[n].used)
 return s
}
function tueren(){
 assert.deepEqual(m.doors.filter(d=>d.storm).map(d=>d.id),[13,29])
 // Der frühere Küchenversuch stand auf derselben Seite wie die Gesprächsgruppe.
 const retour=ab('1-d12')
 gehen(retour,21.72,9.89)
 // Um das freie Ende der Kräuterbank herum, dann erst zur Türklinke.
 gehen(retour,18.93,9.98)
 gehen(retour,18.93,8.47)
 gehen(retour,16.51,8.7)
 assert(retour.p.x>m.doors[13].x&&!retour.sw.doors[13].used)
 const k=m.nodes.Wohnküche
 assert(retour.enemies.some(e=>e.hp>0&&!e.resigned&&e.y===k.y&&Math.abs(e.x-k.x)<k.w/2&&Math.abs(e.z-k.z)<k.d/2))
 taste(retour,13,'sturm')
 assert(retour.sw.doors[13].used&&retour.sw.doors[13].ziel)
 assert.equal(retour.sw.breach,0,'Wohnküche → Esszimmer ohne Türzeitlupe')
 for(const n of [13,29]){
  const vor=stilleTuer(n)
  takt(vor,blick(vor,m.doors[n]))
  merke('sturm'+n,vor)
  for(const art of ['normal','leise','sturm','fokus']){
   const s=ab('sturm'+n),d=s.sw.doors[n]
   if(art==='fokus')takt(s,{slowPress:true})
   taste(s,n,art==='fokus'?'sturm':art)
   console.log('Tür',n,art,d.art,s.sw.breach,s.p.hp)
   assert(d.used&&d.ziel)
   assert.equal(d.art,art==='fokus'?'sturm':art)
   assert.equal(s.sw.breach,art==='sturm'?1.5:0)
   if(art==='fokus')assert(focusLeft(s)>0)
   if(art==='sturm'){
    const t=s.t
    warten(s,180)
    assert(Math.abs(s.t-t-.525)<1e-7)
    assert(s.sw.breach<1e-7)
   }
   const q=lesen(JSON.stringify(s))
   assert(q.sw.doors[n].used&&!q.sw.breach)
  }
 }
}
function beweise(){
 const motive={Schnitt:'fern',Regie:'mischpult',Aufnahmeraum:'buehne'}
 const ziel=(name,i=0)=>{
  const b=m.props.filter(b=>b.room===name&&b.type===motive[name])[i]
  return {x:b.x,y:b.y+b.h*(name==='Aufnahmeraum'?.08:.31),z:b.z}
 }
 for(const name of Object.keys(motive)){
  const s=ab(name==='Aufnahmeraum'?'0-ortDachflur':'1-d25')
  const k=name==='Aufnahmeraum'?29:25
  if(k===25){taste(s,25,'leise');warten(s,100);gehen(s,11.05,2.52,Math.PI/2)}
  else{
   gehen(s,16.5,3.65)
   if(!s.sw.doors[29].ziel){taste(s,29,'normal');warten(s,46)}
   gehen(s,16.5,5.73)
  }
  if(name==='Regie'){
   gehen(s,9.27,3.63,Math.PI)
   taste(s,28,'leise');warten(s,100)
   gehen(s,9.25,6.64,Math.PI)
   gehen(s,10.35,8.14,Math.PI)
  }
  const q=ziel(name)
  console.log(name,s.sw.evidence,s.p.x,s.p.z)
  assert(!s.sw.evidence,'Unbeabsichtigtes Motiv '+name)
  takt(s,{dx:angle(face(s.p,q)+Math.PI-s.p.yaw),dy:-s.p.pitch})
  assert(!s.sw.evidence,'Abgewandt '+name)
  merke('kamera-'+name,s)
  takt(s,blick(s,q))
  assert(s.sw.evidence,name)
  assert.match(aufgabe(s)[0],/^Badesteg/)
 }
}
function negativ(){
 // Hinter dem seitlichen Rand des Schnittpults stehend fällt der Blick
 // auf die Rückseite. Blickziel und Abstand allein dürften hier ausreichen.
 const s=ab('kamera-Schnitt'),b=m.props.find(b=>b.room==='Schnitt'&&b.type==='fern')
 gehen(s,10.83,.491,Math.PI/2)
 const z={x:b.x,y:b.y+.31*b.h,z:b.z}
 assert(s.p.z<b.z&&dist(s.p,m.nodes.Schnitt)<3.52)
 const a0=eyes(s.p),d0=len(a0,z)
 const ruecken=wall(s,a0,{x:(z.x-a0.x)/d0,y:(z.y-a0.y)/d0,z:(z.z-a0.z)/d0},d0,undefined,true).body
 assert(!ruecken||ruecken.x===b.x&&ruecken.z===b.z)
 takt(s,blick(s,z))
 assert(!s.sw.evidence,'Rückseite')
 // Aus dem Seitengang der Regie wird ausschliesslich das Pult hinter
 // dem geschlossenen Paravent anvisiert. Die anderen Pulte liegen ausserhalb.
 const r=ab('kamera-Regie')
 gehen(r,10.27,10.58,Math.PI)
 const p=m.props.filter(q=>q.room==='Regie'&&q.type==='mischpult')
 const o=p.map(q=>({x:q.x,y:q.y+q.h*.31,z:q.z}))
 const a=eyes(r.p),q=o[1],d=len(a,q)
 const blicke=o.map(v=>[angle(face(a,v)-face(a,q)),clear(r,a,v,.15,true)])
 const treffer=wall(r,a,{x:(q.x-a.x)/d,y:(q.y-a.y)/d,z:(q.z-a.z)/d},d,undefined,true).body
 console.log('Paravent',treffer?.kind,treffer?.x,blicke)
 assert(blicke.every(([winkel,frei])=>Math.abs(winkel)>.77||!frei))
 assert.equal(treffer?.kind,'swall')
 assert.equal(treffer?.mat,'wood')
 assert(dist(r.p,m.nodes.Regie)<3.74)
 takt(r,blick(r,q))
 assert(!r.sw.evidence)
}
function glas(){
 const s=ab('0-glas')
 for(const x of [3.2,4.83,6.87,3.36]){
  gehen(s,x,7.04)
  assert.equal(s.p.y,8)
  const a=eyes(s.p),kontakt=wall(s,a,{x:0,y:-1,z:0},6)
  assert.equal(kontakt.body?.id,'Galerieboden')
  assert(Math.abs(a.y-kontakt.d-8)<.001)
 }
 const alt=s.stats.shots
 takt(s,{dy:-1.44-s.p.pitch})
 for(let j=0;j<14;j++)takt(s,{pressed:j===0,fire:j===0})
 assert(s.stats.shots>alt)
 console.log('Galerie',s.p.y,s.stats.shots-alt)
}
function rueckkehr(){
 for(const [n,fall] of [[13,'leer'],[29,'leer'],[29,'aufgegeben']]){
  const s=ab(n===13?'0-d13':'sturm29'),q=m.doors[n]
  // Beide Varianten ab demselben Dachflur. Der Verlauf des lauten
  // Hauptwegs hängt jetzt auch von der Reaktion der Tonregie ab.
  if(n===29){
   taste(s,n,'sturm')
   warten(s,105)
   for(const id of fall==='leer'?[13,14]:[14]){
    const e=s.enemies.find(e=>e.id===id)
    if(id===14)gehen(s,16.5,6.5)
    for(let j=0;j<180&&e.hp>0&&!e.resigned;j++){
     takt(s,{...blick(s,koerper(e,s.t).head),fire:true,pressed:j%10===0})
    }
    assert.equal(e.hp,0)
   }
   if(fall==='aufgegeben'){
    const e=s.enemies[13]
    for(let j=0;j<208&&!e.resigned;j++){
     const fire=j===36
     takt(s,{...blick(s,koerper(e,s.t).handR),aim:true,fire,pressed:fire})
    }
    assert(e.resigned&&e.hp>0)
   }
  }
  if(n===29)gehen(s,16.5,3.87,Math.PI)
  if(s.sw.doors[n].ziel){taste(s,n,'normal');warten(s,50)}
  assert.equal(s.sw.doors[n].open,0)
  const raum=m.nodes[q.to]
  const imRaum=s.enemies.filter(e=>e.hp>0&&Math.abs(e.y-raum.y)<.9&&Math.abs(e.x-raum.x)<raum.w/2&&Math.abs(e.z-raum.z)<raum.d/2)
  if(fall==='aufgegeben'){
   assert.deepEqual(imRaum.map(e=>e.id),[13])
   assert(imRaum[0].resigned&&imRaum[0].disarmed&&!imRaum[0].rearm)
  }else assert.equal(imRaum.length,0,q.to+' vollständig leer')
  taste(s,n,'sturm')
  assert.equal(s.sw.breach,0)
  warten(s,55)
  for(const richtung of [1,-1]){
   if(n===13)gehen(s,q.x-richtung*1.32,q.z,Math.PI/2)
   else gehen(s,q.x,q.z+richtung*1.29,0)
   taste(s,n,'normal')
   warten(s,50)
   assert.equal(s.sw.doors[n].open,0)
   const neu=lesen(JSON.stringify(s))
   assert(neu)
   taste(neu,n,'sturm')
   assert.equal(neu.sw.breach,0)
   taste(s,n,'sturm')
   assert.equal(s.sw.breach,0)
   warten(s,24)
  }
  console.log('Rückweg',n,fall,s.sw.doors[n].used)
 }
}
function tod(){
 const db=speicher(),k=lauf(db)
 const s=ab('sturm29')
 assert(k.schreibe(s))
 taste(s,29,'sturm')
 for(let i=0;i<5400&&s.mode==='play';i++)
  step(s,i<130?{z:1}:{},dt)
 assert.equal(s.mode,'dead')
 const neu=lauf(db).weiter()
 assert.equal(neu.mode,'play')
 assert.equal(neu.sw.phase,5)
 assert(!neu.sw.evidence)
 assert.equal(neu.p.hp,100)
 assert.deepEqual(neu.sw.doors[29],ab('sturm29').sw.doors[29])
 console.log('Tod und Fortsetzen',neu.sw.phase,neu.p.hp)
}
function raender(){
 const balkon=ab('0-d23'),terrasse=ab('0-terrasse'),stege=ab('1-d36')
 function sprung(s,richtung,hoehe){
  if(s.p.crouch)takt(s,{crouch:true})
  let flog=false
  for(let j=0;j<110;j++){
   takt(s,{jump:j===0,dx:angle(richtung-s.p.yaw),z:1})
   if(!s.p.ground)flog=true
   else if(flog)break
  }
  assert(flog&&s.p.ground&&Math.abs(s.p.y-hoehe)<.015,'Sprung '+JSON.stringify([s.p.x,s.p.y,s.p.z]))
  const vor={...s.p}
  for(let j=0;j<39;j++)takt(s,{z:-1})
  assert(dist(vor,s.p)>.55)
 }
 gehen(balkon,21.96,13.72)
 sprung(balkon,Math.PI-.23,8)
 // Am Tisch seitlich abgleiten und anschliessend rückwärts auf die Terrasse.
 gehen(terrasse,3.13,13.22)
 for(let j=0;j<79;j++)takt(terrasse,{dx:angle(-Math.PI/2-terrasse.p.yaw),x:-.75,z:1})
 assert(terrasse.p.z>14.17&&terrasse.p.x>2.28)
 gehen(terrasse,4.49,14.17)
 sprung(terrasse,Math.PI+.16,4)
 gehen(terrasse,4.39,12.4)
 gehen(terrasse,4.39,10.76,Math.PI)
 assert(terrasse.p.z<11)
 const pfad=['Aussentreppe','Dachausgang','Aussenpodest','Seeabsatz','Seeweg','Badesteg']
 spielen(stege,1,()=>{},{leitweg:pfad,zuFuss(s){
  if(s.p.x>24.22&&s.p.y===12)merke('dachkante',s)
  if(s.p.z>79&&s.p.y===0)merke('landesteg',s)
 }})
 sprung(ab('dachkante'),Math.PI/2+.09,12)
 sprung(ab('landesteg'),Math.PI+.26,0)
 console.log('Balkon, Terrasse, Dachausgang und Steg mit Rückweg, Tischkante und Schiebeschwelle')
}
function quer(){
 const [a,b]=m.guides.map(list=>list.map(q=>q.name))
 const bis=(l,k)=>l.slice(0,l.indexOf(k)+1)
 durchgang(0,[...bis(a,'Wohnküche'),'Anrichte',...b.slice(b.indexOf('Diensttreppe 3'))])
 durchgang(0,[...bis(b,'Spülplatz'),'Wohnküche',...a.slice(a.indexOf('Esszimmer'))])
}
if(verzeichnis)mkdirSync(verzeichnis,{recursive:true})
for(const auftrag of process.argv.slice(2).length?process.argv.slice(2):['wege','tueren','film','negativ','glas','rueckkehr','tod','raender','quer']){
 switch(auftrag){
 case 'wege':durchgang(0);durchgang(1);break
 case 'tueren':tueren();break
 case 'film':beweise();break
 case 'quer':quer();break
 case 'raender':raender();break
 case 'negativ':negativ();break
 case 'glas':glas();break
 case 'rueckkehr':rueckkehr();break
 case 'tod':tod();break
 default:throw Error(auftrag)
 }
}

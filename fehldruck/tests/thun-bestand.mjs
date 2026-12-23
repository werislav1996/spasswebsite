// Vollständige Eingabefahrten auf der Basis. Spielstände bleiben im eigenen Prüfverzeichnis.
import assert from 'node:assert/strict'
import {writeFileSync,readFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {spielen} from './swiss-weg.mjs'
import {newGame,step,focus} from '../mission.js'
import {aufgabe} from '../swiss-einsatz.js'
import {hurt} from '../combat.js'
import {lauf,lesen} from '../swiss-lauf.js'
import {uebergabe,validGeleit} from '../swiss-dienst.js'
import {fundorte,menge} from '../swiss-versorgung.js'
import {karte,untergrund} from '../swiss-karte.js'
import {stand} from '../space.js'
import {achse,fahrzeugMasse} from '../swiss-fuhrpark.js'
const [art,dir]=process.argv.slice(2)
assert(dir&&['vorher','nachher'].includes(art))
mkdirSync(dir,{recursive:true})
const file=k=>join(dir,k+'.json')
const lesenAlt=k=>JSON.parse(readFileSync(file(k),'utf8'))
const save=(k,data)=>writeFileSync(file(k),JSON.stringify(data))
const bestand={}
for(const difficulty of ['easy','normal','hard']){
 const s=newGame(false,'swiss11')
 s.difficulty=difficulty
 bestand[difficulty]=fundorte(s).map(f=>[f.id,f.art,f.rang,menge(s,f)])
 console.log(difficulty,s.w.slots.map(g=>g?.id),bestand[difficulty].length)
}
if(art==='vorher'){
 assert.deepEqual(newGame(false,'swiss11').items,{},'Vorher ausschliesslich auf PR #23 ausführen')
 save('bestand',bestand)
 const geleit={}
 for(const [name,ziele] of Object.entries({beide:[],R3:['escort'],escort:['R3'],keine:['escort','R3']})){
  const s=newGame(false,'swiss10')
  s.difficulty='normal'
  spielen(s,0,()=>{},{ziele})
  assert.equal(s.mode,'report')
  geleit[name]=uebergabe(s)
  assert(validGeleit(geleit[name]))
  console.log(name,geleit[name].map(v=>v.id))
  save('geleit',geleit)
 }
 const gueltig=[]
 for(const [modus,waschplatz] of [[0,false],[1,false],[0,true]]){
  const s=newGame(false,'swiss11',2,structuredClone(waschplatz?geleit.escort:geleit.beide))
  s.difficulty='normal'
  const sichern=(k,g)=>{
   if(gueltig.includes(k))return
   const q=lesen(JSON.stringify(g))
   if(q){save(k,g);gueltig.push(k)}
  }
  sichern('ufer',s)
  const lauf=spielen(s,modus,()=>{},{waschplatz,nachTakt(g,i,t){
   if(t%12)return
   const p=g.p,v=g.sw.ride.flotte[0]
   if(!g.sw.seat&&p.x>26&&p.x<36)sichern('einstieg',g)
   if(g.sw.seat&&v.state==='fahrt'){
    if(v.x>50&&v.x<65)sichern('tor',g)
    if(v.x>102&&v.x<117)sichern('fahrt',g)
    if(v.x>298&&v.x<315&&v.z<0)sichern('abzweig',g)
    if(v.x>671&&v.x<679&&Math.abs(v.z)<40)sichern('knick',g)
    if(v.x>854&&v.x<865&&v.z<-200)sichern('kurve',g)
    if(v.x>1154&&v.x<1172)sichern(modus?'ost':'allee',g)
    if(v.x>1182)sichern('ankunft',g)
   }
   if(g.sw.passed.tank&&!g.sw.seat&&p.x<1215)sichern('ausstieg',g)
   if(g.sw.evidence)sichern(modus?'kulissenbau':'requisite',g)
  }})
  assert.equal(s.mode,'report')
  console.log('Basis',modus,waschplatz,lauf.sekunden,lauf.sicht,s.sw.evidence,gueltig)
  save('liste',gueltig)
 }
}else{
 assert.deepEqual(bestand,lesenAlt('bestand'))
 for(const k of lesenAlt('liste')){
  const alt=lesenAlt(k),s=lesen(JSON.stringify(alt))
  assert(s,'Lesen '+k)
  // Beim ersten Laden legt pruefeVorrat den noch unbenutzten Bestand an.
  if(!alt.sw.vorrat){
   assert.equal(k,'ufer')
   fundorte(alt)
  }
  for(const name of ['passed','evidence','ride','reserve','konvoi','vorrat'])assert.deepEqual(s.sw[name],alt.sw[name],k+' '+name)
  assert.equal(s.p.hp,alt.p.hp)
  // Der Lader beendet gehaltene Eingaben und Feuerstösse. Verglichen
  // werden die gespeicherten Waffen, die Auswahl und der Nachladezustand.
  for(const name of ['slots','slot','reload','underStock','grenades'])
   assert.deepEqual(s.w[name],alt.w[name],k+' '+name)
  assert.deepEqual(Object.keys(s.items),['swiss11/Werkzeug/waffe','swiss11/Fundus/waffe',...karte(s.op).auslagen.map(f=>f.id)])
  const v=s.sw.ride.flotte[0],{w,d,h}=fahrzeugMasse(v.kind)
  for(const x of [-1,1])for(const z of [-1,1]){
   const e=achse(v,x*(w/2-.21),z*(d/2-.26))
   assert.equal(untergrund(karte(s.op),e.x,e.z,v.y),v.y,k+' Kette')
   assert(stand(s,e.x,v.y,e.z,.195,h-.18,b=>b.fahrzeug===v.id),k+' Kettenende')
  }
  const r=w*.49
  for(const z of [r-d/2,0,d/2-r]){
   const e=achse(v,0,z)
   assert(stand(s,e.x,v.y,e.z,r,h-.12,b=>b.fahrzeug===v.id),k+' Wanne')
  }
  if(!s.sw.seat)assert(stand(s,s.p.x,s.p.y,s.p.z,.32),k)
  console.log('geladen',k,s.sw.seat,s.sw.phase)
 }
 assert.equal(karte('swiss11').n,11)
 // Ein laufender Thuner Einsatz aus der Kampagne vor Adlerauge bleibt
 // beim ersten und beim zweiten Öffnen auf derselben Fahrt.
 const prefix='nassfutter.fehldruck.swissman.v1.',raw=readFileSync(file('tor'),'utf8')
 const profil=new Map([[prefix+'kapitel','11'],[prefix+'aktuell',raw]])
 for(let i=0;i<2;i++){
  const vor=lauf({getItem:k=>profil.get(k)??null,setItem:(k,x)=>profil.set(k,x)})
  assert.equal(vor.frei(),12)
  const aktiv=vor.weiter()
  assert.equal(aktiv.op,'swiss11')
  assert.deepEqual(aktiv.sw.ride,JSON.parse(raw).sw.ride)
  assert.deepEqual(aktiv.sw.carry,JSON.parse(raw).sw.carry)
  assert.deepEqual(JSON.parse(profil.get(prefix+'freigabe.v2')),{version:2,rang:12,ende:false})
  assert.equal(profil.get(prefix+'kapitel'),'11')
  assert.equal(profil.get(prefix+'aktuell'),raw)
 }
 console.log('Altes Thuner Profil zweimal auf Rang 12 fortgesetzt')
 // Kontrollpunkt während des Nachladens und nach einem Waffenwechsel.
 const db=new Map(),speicher={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)}
 const alt=k=>lesen(readFileSync(file(k),'utf8')),s=alt('fahrt'),v=s.sw.ride.flotte[0]
 const tick=(q,i)=>step(q,i,1/120)
 if(v.secondary)tick(s,{alt:true})
 tick(s,{pressed:true,fire:true})
 assert(v.reload>0&&v.speed>0)
 for(const wechsel of [false,true]){
  if(wechsel)tick(s,{alt:true})
  assert.equal(v.secondary,wechsel)
  const folge=lauf(speicher)
  assert(folge.schreibe(s))
  const q=folge.weiter()
  assert(q&&q.sw.seat==='tank')
  for(const k of ['ride','konvoi','carry','passed','vorrat','reserve'])assert.deepEqual(q.sw[k],s.sw[k],k)
  assert.equal(q.p.yaw,s.p.yaw)
  assert.equal(q.p.pitch,s.p.pitch)
 }
 const wieder=lauf(speicher),vorTod=structuredClone(s.sw)
 hurt(s,99999,{x:s.p.x+1,z:s.p.z},()=>{})
 assert.equal(s.mode,'dead')
 wieder.schreibe(s)
 const neu=lauf(speicher).weiter()
 assert(neu&&neu.sw.seat==='tank')
 assert.deepEqual(neu.sw.ride,vorTod.ride)
 assert.deepEqual(neu.sw.konvoi,vorTod.konvoi)
 assert.equal(neu.sw.carry.length,2)
 console.log('Kontrollpunkt in Fahrt, Nachladen, MG, Tod und Fortsetzen',v.x,v.z,v.reload)
 // Lokale Reproduktion der verbleibenden Zielanzeige am Glasdach.
 const q=alt('ankunft')
 for(let j=0;q.sw.ride.flotte[0].speed&&j<300;j++)tick(q,{jump:true})
 const auftrag=aufgabe(q)[0],aktion=focus(q)
 assert.equal(aktion?.aktion,'aus')
 console.log('Beim Anhalten am Glasdach',auftrag,aktion.text)
 if(process.argv.includes('--auftrag'))assert.notEqual(auftrag,'Unterführung oder Ostring')
}
// Vollständige Missionen mit echter Eingabe und derselben 120-Hz-Welt wie
// im Browser. Nur die Negativproben ändern isolierte Kopien eines Spielstands.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {newGame,step} from '../mission.js'
import {injure} from '../combat.js'
import {einschlagWagen} from '../swiss-konvoi.js'
import {karte,untergrund} from '../swiss-karte.js'
import {lauf,lesen} from '../swiss-lauf.js'
import {uebergabe,validGeleit} from '../swiss-dienst.js'
import {eigeneFahrt,achse,fahrzeugMasse} from '../swiss-fuhrpark.js'
import {fahrtBlick,fahrtZiel} from '../swiss-fahrt.js'
import {bodencrew,flugauftrag,flugbericht,sperrposten} from '../swiss-flugplatz.js'
import {steuerung} from './swiss-orbit-lauf.mjs'
import {zeitleiste} from '../swiss-orbit.js'
import {platzfunk} from '../audio/platzfunk.js'
import {aufnahme} from '../audio/swiss-aufnahme.js'
import {atlas} from '../swiss-atlas.js'
import {dist,len,vec,stand} from '../space.js'
import {spielen} from './swiss-weg.mjs'
import {sichtfenster} from './swiss-fahrer.mjs'
import {vorEinstieg} from './swiss-fernstation.mjs'

const dt=1/120,kurz=x=>Math.round(x*100)/100
const liste={},ergebnisse={}
const fall=process.argv.includes('--fall')&&process.argv[process.argv.indexOf('--fall')+1]
const ordner=process.argv.includes('--belege')&&process.argv[process.argv.indexOf('--belege')+1]
const wagen=(s,id)=>s.sw.konvoi.find(w=>w.id==='swiss10/'+id)
const standort=({x,y,z})=>({x,y,z})
function laden(s){
 const q=lesen(JSON.stringify(s))
 assert(q,'Speicherprüfung bei '+s.t)
 assert.deepEqual(q.sw.flugplatz,s.sw.flugplatz)
 assert.deepEqual(q.sw.konvoi,JSON.parse(JSON.stringify(s.sw.konvoi)))
 return q
}
function negativ(s,manipulation){
 const q=structuredClone(s)
 manipulation(q.sw.flugplatz,q.sw)
 assert.equal(lesen(JSON.stringify(q)),null,String(manipulation))
}
// Projektion aller acht Karosserieecken ohne HUD. Der Sichttest auf die
// wirkliche Hülle berücksichtigt auch die beiden Dächer und die Tunnel.
function bild(b,w,seiten=1366/768){
 const m=fahrzeugMasse(w.kind),vor=vec(b.yaw,b.pitch),rechts=vec(b.yaw+Math.PI/2),oben=vec(b.yaw,b.pitch+Math.PI/2)
 const horizontal=[],vertikal=[]
 for(const x of [-1,1])for(const z of [-1,1])for(const y of [0,1]){
  const q=achse(w,x*m.w/2,z*m.d/2,y*m.h)
  const an=v=>(q.x-b.x)*v.x+(q.y-b.y)*v.y+(q.z-b.z)*v.z
  const halbe=an(vor)*Math.tan(b.fov*Math.PI/360)
  if(halbe<=0)return 0
  horizontal.push(an(rechts)/(seiten*halbe));vertikal.push(an(oben)/halbe)
 }
 if([...horizontal,...vertikal].some(n=>Math.abs(n)>1))return 0
 return kurz((Math.max(...horizontal)-Math.min(...horizontal))*50)
}
function uebernehmen(s,name,erwartet){
 const db=new Map(),storage={getItem:key=>db.get(key),setItem:(key,v)=>db.set(key,v)}
 const l=lauf(storage),q=l.ziel(s),g=uebergabe(s)
 if(ordner){
  writeFileSync(ordner+'/'+name+'-bericht.json',JSON.stringify(s))
  writeFileSync(ordner+'/'+name+'-sicherung.json',JSON.stringify(Object.fromEntries(db)))
 }
 assert(validGeleit(g))
 assert.deepEqual(q.carry,g)
 assert.deepEqual(g.map(w=>w.id.slice(8)),erwartet)
 const neu=lauf(storage).weiter()
 assert.equal(neu.op,'swiss11')
 assert.equal(neu.mode,'play')
 if(ordner)writeFileSync(ordner+'/'+name+'-thun.json',JSON.stringify(neu))
 assert.deepEqual(neu.sw.carry,g)
 for(const w of g){
  const start=s.sw.konvoi.find(v=>v.id===w.id),ende=neu.sw.konvoi.find(v=>v.id===w.id)
  assert.equal(start.hp,start.maxHP);assert(start.escaped)
  assert(start.strecke>450&&start.fahrt===start.kurs.length&&dist(start,start.kurs.at(-1))<.01)
  assert.equal(w.sitze[0].sitz,0)
  assert.equal(w.sitze.length,w.id.endsWith('R3')?2:3)
  for(const [i,platz] of w.sitze.entries()){
   const a=s.enemies[start.sitze[platz.sitz]],b=neu.enemies[ende.sitze[i]]
   assert(a.hp>0&&a.escaped&&a.board===w.id)
   assert.deepEqual([b.posten,b.sw.rolle,b.hp,b.board,b.seat,!!b.helmetOff,!!b.disarmed],
    [a.posten,a.sw.rolle,a.hp,w.id,a.seat,!!a.helmetOff,!!a.disarmed])
  }
 }
 assert.equal(neu.enemies.filter(e=>e.sw.übernahme).length,g.flatMap(w=>w.sitze).length)
 const vor=neu.t
 step(neu,{z:1},dt,()=>{})
 assert.equal(neu.mode,'play')
 assert(neu.t>vor)
 liste[name]=g
}
function durchlauf(name,ziele,erwartet,verlassen=false){
 const s=newGame(false,'swiss10'),m=karte(s.op),f=s.sw.flugplatz
 s.difficulty='normal'
 const pilot=steuerung('schnell')
 const funk=[],breite={},sicht={}
 let start,platz,anzahl=0,hof=0,rueckweg=0,zuFuss=0,aus=0,stichprobe=0
 const messung=spielen(s,0,(event,g)=>{
  if(event.type==='swissSave')laden(g)
  if(event.type==='say'&&event.speaker==='Flugplatz'){
   assert(aufnahme['Flugplatz/'+event.text])
   funk.push(event.text)
  }
  if(event.type==='shot'&&!event.bord&&aus)zuFuss++
 },{ziele,vorTakt(g,i){
  const v=eigeneFahrt(g)
  if(v.state==='ein'){start??={...v.einstieg};return}
  if(v.state==='aus'&&!aus){
   aus=f.sekunden
   rueckweg=g.enemies.filter(e=>e.hp>0&&!e.board&&!e.escaped&&len(e,g.p)<85).length
   assert(g.sw.passed.ac);laden(g)
  }
  if(v.state!=='fahrt')return
  i.flare=!!v.flugschutz.flug.length
  if(verlassen)Object.assign(i,pilot(g,v,m))
  // Erst auf der Talstrasse eingreifen, damit R3 die Kreuzung passieren kann.
  if(name==='R3'&&wagen(g,'escort').x<355)i.fire=false
  platz??=standort(g.p)
  assert(len(g.p,platz)<.001)
  assert.equal(g.sw.passed.ac,undefined)
  if(verlassen&&flugauftrag(g).fertig){
   assert.equal(fahrtZiel(g,m)?.text,'Fernstation verlassen')
   i.use=true
  }
  if(stichprobe++%12)return
  const b=fahrtBlick(g,m)
  function messen(w){
   const fenster=sichtfenster(g,m,w)
   if(!fenster)return false
   const {yaw,pitch}=fenster
   breite[w.id]??=[53,15,5].map(fov=>bild({...b,yaw,pitch,fov},w))
   return true
  }
  if(!anzahl++){
   assert(messen(f.wagen)&&bild(b,f.wagen)>0&&bild(b,f.wagen,844/390)>0,'Dienstwagen im Eröffnungsbild')
   assert(!messen(wagen(g,'ausladen')),'Der Transporter wartet noch auf den Einsatz')
  }
  for(const id of ['ausladen','hofbus','escort','R3']){
   if(!messen(wagen(g,id)))continue
   const a=sicht[id]??=[],t=kurz(f.sekunden)
   if(!a.length||t-a.at(-1)[1]>.16)a.push([t,t])
   else a.at(-1)[1]=t
  }
  if(f.blockiert)assert(f.wagen.speed===0&&Math.abs(f.wagen.z-75)<.01)
  if(f.ausladen>0)for(const n of [0,1,2]){
   const p=bodencrew(f,n)
   assert(Math.abs(untergrund(m,p.x,p.z,p.y)-p.y)<.75)
   assert(stand(g,p.x,p.y,p.z,.26,1.72,b=>b.fahrzeug===f.wagen.id),'Crew im Hindernis '+n)
  }
  if(wagen(g,'hofbus').door===1)hof++
 },zuFuss(g){
  if(!aus||start===null)return
  assert(len(g.p,start)<.001,'Martin am falschen Ende der Fernverbindung')
  assert(!fahrtZiel(g,m));start=null
 }})
 assert(s.sw.done&&s.mode==='report'&&start===null)
 for(const id of ['dienst','ausladen','hofbus','escort','R3']){
  const [weit,mittel,nah]=breite['swiss10/'+id]
  assert(weit>0&&mittel>weit&&nah>mittel,'Zoom '+id)
 }
 assert.equal(new Set(funk).size,funk.length)
 assert(funk.includes(platzfunk.auftrag)&&funk.includes(platzfunk.geleit))
 assert(f.ende!==null&&f.abbruch===null)
 for(const n of [0,1,2]){
  if(f.trupp.sicher[n]==null){
   assert.equal(f.trupp.schaden[n],100)
   continue
  }
  const p=bodencrew(f,n),h=m.nodes.Westhangar
  assert(Math.abs(p.x-h.x)<h.w/2&&Math.abs(p.z-h.z)<h.d/2)
 }
 if(!ziele.length){
  assert.equal(s.sw.ride.schuss,0)
  assert(funk.includes(platzfunk.sperre)&&funk.includes(platzfunk.umweg)&&f.ergebnis==='ausfall')
  assert(f.kurs==='schutz'&&hof>0&&f.ende===zeitleiste(f).dauer)
  for(const id of ['hofbus','ausladen'])for(const i of wagen(s,id).sitze)assert(s.enemies[i].ausstieg)
  assert(sicht.ausladen.length&&sicht.hofbus.length)
 }
 if(verlassen)assert(funk.includes(platzfunk.sicher)&&f.ende>=f.abmarsch+8&&f.ergebnis==='sicher')
 const bericht=flugbericht(s,erwartet.length)
 uebernehmen(s,name,erwartet)
 const daten={name,gesamt:messung.sekunden,aus:kurz(aus),schuesse:s.sw.ride.schuss,rueckweg,zuFuss,
  bericht,ergebnis:f.ergebnis,zeiten:Object.fromEntries(Object.entries(f.funk).map(([key,t])=>[key,kurz(t)]))}
 Object.assign(daten,{breite,sicht})
 ergebnisse[name]=daten;console.log(JSON.stringify(daten))
 if(ordner)writeFileSync(ordner+'/'+name+'-daten.json',JSON.stringify(daten))
}
// Ergänzende Schadensprobe am realen Fahrzeug vor der Ausfahrt. Sie bleibt
// getrennt von den vier mit Spielereingaben gefahrenen Übergaben.
function teilbesatzung(s){
 const v=wagen(s,'escort'),[fahrer,beifahrer,hinten]=v.sitze.map(i=>s.enemies[i])
 assert(!v.escaped&&v.strecke>0)
 const schaden=(e,n)=>injure(s,e,n,{x:e.x,y:e.y+.78,z:e.z},'mp5',()=>{})
 const hp=hinten.hp
 schaden(beifahrer,250);schaden(hinten,21)
 assert.equal(beifahrer.hp,0);assert(hinten.hp>0&&hinten.hp<hp)
 for(let j=0;!v.escaped&&j<55*120;j++)step(s,{},dt,()=>{})
 assert(v.escaped);assert.equal(v.hp,v.maxHP)
 const g=uebergabe(laden(s)),w=g.find(a=>a.id===v.id)
 assert.deepEqual(w.sitze.map(e=>[e.sitz,e.person,e.hp]),[[0,fahrer.posten,fahrer.hp],[2,hinten.posten,hinten.hp]])
 const thun=newGame(false,'swiss11',2,g)
 thun.difficulty=s.difficulty
 const neu=lesen(JSON.stringify(thun))
 assert(neu)
 const besatzung=wagen(neu,'escort').sitze.map(i=>neu.enemies[i])
 assert.deepEqual(besatzung.map(e=>[e.seat,e.posten,e.hp]),w.sitze.map(e=>[e.sitz,e.person,e.hp]))
 assert(!neu.enemies.some(e=>e.posten===beifahrer.posten))
 for(const edit of [e=>e.sitz=1,e=>e.person=beifahrer.posten,e=>e.hp=0]){
  const falsch=structuredClone(w)
  edit(falsch.sitze[1]);assert(!validGeleit([falsch]))
 }
 console.log('Geleit mit freiem Sitz 1 und verletztem Insassen auf Sitz 2',hinten.hp,'von',hp)
}
function dienstwagen(s){
 const f=s.sw.flugplatz,vor=f.fuss[0],meldungen=[]
 assert(vor>0&&f.fuss[1]===0)
 const event=e=>{if(e.type==='hint')meldungen.push(e.text)}
 einschlagWagen(s,f.wagen.id,200,event)
 for(let i=0;i<120;i++)step(s,{},dt,event)
 assert.equal(f.wagen.hp,0)
 assert.equal(f.ergebnis,'offen')
 assert.equal(meldungen.filter(t=>t.includes('Trupp wechselt zu Fuss')).length,1)
 assert(f.fuss[0]>vor+2.4&&f.fuss[1]>0&&f.fuss[2]===0)
 assert.deepEqual(laden(s).sw.flugplatz.fuss,f.fuss)
}
function fortsetzung(){
 let s=vorEinstieg(),m=karte(s.op)
 let ticks=0
 const funk=[],tick=(i={})=>{
  assert(++ticks<600*120&&['play','paused'].includes(s.mode),'Stillstand '+s.mode)
  if(eigeneFahrt(s)?.flugschutz?.flug.length)i.flare=true
  step(s,i,dt,e=>{if(e.speaker==='Flugplatz')funk.push(e.text)})
 }
 tick({use:true})
 while(s.sw.flugplatz.sekunden<30)tick()
 const f=s.sw.flugplatz
 assert.equal(f.trupp.abfahrt,null)
 assert(!f.blockiert&&sperrposten(s).length>0&&!fahrtZiel(s,m))
 assert.equal(f.wagen.strecke,0)
 assert.equal(s.sw.konvoi.length,22)
 assert.equal(new Set(s.sw.konvoi.map(w=>w.id)).size,22)
 assert(!s.sw.konvoi.includes(f.wagen)&&f.wagen.id==='swiss10/dienst')
 for(const edit of [p=>p.version=2,p=>p.abmarsch=1,p=>p.ansage=true,p=>p.funk.sicher=p.sekunden+1,
  (_,sw)=>sw.konvoi.push({...sw.konvoi[0],id:'swiss10/falsch'}),
  (_,sw)=>sw.konvoi.at(-1).id=sw.konvoi[1].id])negativ(s,edit)
 for(const edit of [p=>p.kurs='himmel',p=>p.wagen.x++,p=>p.wagen.speed=7,p=>p.wagen.strecke+=4,
  p=>p.sekunden+=5,p=>p.abbruch=21,p=>p.ende=22,p=>p.trupp.sicher[0]=20,p=>p.fuss[1]=20,
  p=>p.blockiert=true,p=>p.funk=1,p=>p.alt=true,(_,sw)=>sw.passed.ac=true,(_,sw)=>delete sw.flugplatz,
  (_,sw)=>{delete sw.flugplatz;delete sw.ride.flotte[0].platzVersion}])negativ(s,edit)
 s.mode='paused'
 const vorher=JSON.stringify(f)
 for(let i=0;i<100;i++)tick({fire:true,use:true})
 assert.equal(JSON.stringify(f),vorher);s.mode='play'
 const sicherung=laden(s)
 s=structuredClone(sicherung)
 while(s.sw.flugplatz.sekunden<42.2)tick()
 assert.match(fahrtZiel(s,m).text,/Abbrechen.*Crew/)
 tick({use:true})
 const entscheidung=s.sw.flugplatz.abbruch
 assert.equal(s.sw.flugplatz.ergebnis,'abbruch')
 s=laden(s)
 while(s.sw.seat)tick({use:true})
 assert.equal(s.sw.flugplatz.abbruch,entscheidung);assert(!fahrtZiel(s,m));assert(s.sw.passed.ac)
 assert.equal(funk.filter(t=>t===platzfunk.abbruch).length,1)
 assert.match(flugbericht(s,0),/vorzeitig beendet/)
 assert.doesNotMatch(flugbericht(s,0),/Westhangar über den Rollweg erreicht/)
 // Auch ohne Bediener fahren beide Eskorteure los. Vor der Ausfahrt
 // ist weder eine Übergabe noch ein erneuter Einstieg möglich.
 assert.deepEqual(uebergabe(s),[])
 while(s.sw.flugplatz.sekunden<59&&s.mode==='play')tick()
 assert(wagen(s,'escort').strecke>1&&wagen(s,'R3').strecke>1)
 assert(lesen(JSON.stringify(s)))
 console.log('Abbruch',kurz(entscheidung),'s · weiterlaufende Abfahrt und einmalige Meldung')
 s=laden(sicherung)
 while(s.sw.flugplatz.sekunden<120)tick()
 assert(s.sw.flugplatz.blockiert&&sperrposten(s).length>0)
 assert.equal(s.sw.flugplatz.wagen.speed,0)
 assert(Math.abs(s.sw.flugplatz.wagen.z-75)<.001)
 while(s.sw.flugplatz.sekunden<s.sw.flugplatz.abmarsch+5)tick()
 teilbesatzung(s)
 s=laden(sicherung)
 let gewechselt=false
 const pilot=steuerung('schnell')
 while(!flugauftrag(s).fertig&&s.sw.flugplatz.sekunden<zeitleiste(s.sw.flugplatz).dauer&&s.mode==='play'){
  tick(pilot(s,eigeneFahrt(s),m))
  if(!gewechselt&&s.sw.flugplatz.ausladen>2.2){
   s=laden(s);dienstwagen(structuredClone(s));gewechselt=true
  }
 }
 const nach=s.sw.flugplatz
 assert(gewechselt&&nach.ergebnis==='sicher'&&nach.funk.sicher>nach.trupp.abstieg&&nach.trupp.sicher.every(t=>t!=null))
 if(nach.ende==null){
  assert.equal(fahrtZiel(s,m)?.text,'Fernstation verlassen')
  tick({use:true})
 }
 s=laden(s)
 assert.equal(s.sw.flugplatz.abbruch,null)
 console.log('Freigekämpft nach',kurz(nach.trupp.abfahrt),'s · Laden im Ausstieg und gerettet nach',kurz(nach.funk.sicher),'s')
}
assert(!/fiktiv|fiktional|frei erfunden|freie interpretation/i.test(JSON.stringify([atlas,platzfunk])))
assert.equal(atlas[1].zone,'Kloten · Terminal Nord')
assert.match(atlas[6].result,/Tor von Sonnrain.*Werksbahn/)
assert.equal(atlas[12].id,'swiss13')
assert.equal(atlas[12].zone,'Gotthard · Festung Sonnrain, Werksbahn')
assert.equal(atlas[8].zone,'Oberalp und Haslital · Passroute');assert.match(atlas[9].intro,/Bodencrew/)
assert.match(atlas[9].result,/über die Talstrasse/);assert.match(atlas[10].intro,/am Rand des Montagewerks/i)
assert.equal(atlas[11].zone,'Bern · Medienquartier')
function altflug(pfad){
 let s=lesen(readFileSync(pfad,'utf8'))
 assert(s&&s.sw.seat==='ac'&&s.sw.konvoi.length===6)
 assert.equal(zeitleiste(s.sw.flugplatz).dauer,112)
 let ticks=0
 while(s.sw.seat){
  assert(++ticks<120*115)
  step(s,{use:eigeneFahrt(s).state==='halt'},dt,()=>{})
  if(ticks===1200)s=laden(s)
 }
 assert.equal(s.sw.flugplatz.ende,112)
 assert.equal(s.sw.flugplatz.abbruch,null)
 assert.equal(laden(s).sw.konvoi.length,6)
 console.log('Geladener Altstand bis Ausstieg',pfad,kurz(s.sw.flugplatz.ende),'s')
}
const alt=process.argv.indexOf('--alt')
if(alt>0)altflug(process.argv[alt+1])
if(!fall)fortsetzung()
if(!process.argv.includes('--kurz')){
 if(fall)assert(['keine','escort','R3','beide'].includes(fall))
 if(!fall||fall==='keine')durchlauf('keine',['crew','escort','R3'],[],true)
 if(!fall||fall==='escort')durchlauf('escort',['R3'],['escort'])
 if(!fall||fall==='R3')durchlauf('R3',['escort'],['R3'])
 if(!fall||fall==='beide')durchlauf('beide',[],['escort','R3'])
 if(!fall)assert(ergebnisse.beide.rueckweg>ergebnisse.keine.rueckweg&&ergebnisse.beide.bericht!==ergebnisse.keine.bericht)
 const datei=process.argv.indexOf('--geleit')
 if(datei>0){
  writeFileSync(process.argv[datei+1],JSON.stringify(liste,null,2)+'\n')
  writeFileSync(process.argv[datei+1]+'.fahrten.json',JSON.stringify(ergebnisse,null,2)+'\n')
 }
}

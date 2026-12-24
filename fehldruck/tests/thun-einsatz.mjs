// Testspieler A–F. Alle Wege ab Uferweg, einschliesslich Rangiermanöver,
// werden ausschliesslich mit Eingaben an die normale Simulation zurückgelegt.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {spielen} from './swiss-weg.mjs'
import {steuern,sichtfenster} from './swiss-fahrer.mjs'
import {newGame,step,focus} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {lauf,lesen} from '../swiss-lauf.js'
import {validGeleit} from '../swiss-dienst.js'
import {fahrtZiel,fahrtBlick} from '../swiss-fahrt.js'
import {achse,fahrzeugMasse} from '../swiss-fuhrpark.js'
import {angle,face,dist,eyes,stand,clear} from '../space.js'
const [dir,wahl='ABCDEF']=process.argv.slice(2)
const geleit=JSON.parse(readFileSync(join(dir,'geleit.json'),'utf8'))
const m=karte('swiss11'),N=m.nodes,dt=1/120
const wege={
 A:['keine','Uferseite Eingang Reifentreppe Personalgang','Requisite Kulissenbau'],
 B:['R3','Spindreihe Umkleide Werkzeug Montage','Pausenraum Kulissenbau'],
 C:['escort','Uferseite Eingang Portierloge Eingang Reifentreppe Personalgang','Requisite Malersaal Fundus'],
 D:['beide','Spindreihe Umkleide Werkzeug Montage','Requisite Kulissenbau'],
 E:['beide','Uferseite Eingang Reifentreppe Umkleide Werkzeug Montage','Requisite Malersaal Fundus'],
 F:['keine','Spindreihe Umkleide Reifentreppe Personalgang','Requisite Kulissenbau']
}
const rund=x=>+x.toFixed(2),ort=p=>[p.x,p.y,p.z].map(rund)
for(const name of wahl){
 const [gruppe,anfang,ende]=wege[name],ost='BE'.includes(name)
 const carry=structuredClone(geleit[gruppe])
 assert(validGeleit(carry))
 const s=newGame(false,m.id,2,carry),p=s.p,v=s.sw.ride.flotte[0]
 s.difficulty='normal'
 const total=s.enemies.length,wechsel=[],passagen=[],aufnahmen=new Set()
 let sicht,beleg=0,kamera=0,wieder=false,start,halt,rueck=0
 assert.equal(s.enemies.filter(e=>!e.sw.reserve&&!e.sw.übernahme).length,34)
 assert.equal(total,42+carry.reduce((a,b)=>a+b.sitze.length,0))
 const laden=()=>{
  const q=lesen(JSON.stringify(s))
  assert(q,'Stand '+name+' '+ort(p))
  for(const k of ['ride','passed','evidence','vorrat','konvoi','reserve'])assert.deepEqual(q.sw[k],s.sw[k],k)
  assert.deepEqual(q.items,s.items)
  return q
 }
 function ereignis(e){
  if(e.type==='hint'&&e.text==='Bern · Vorlage und Nachbau gesichert'){
   assert(['Atelier','Montage'].includes(s.sw.vergleich)&&!s.sw.seat)
   beleg++
  }
  if(e.type==='sound'&&e.name==='camera')kamera++
  if(e.type==='sitzwechsel')wechsel.push([rund(s.t),s.sw.seat,ort(p)])
 }
 // Sichtprobe bei 16:9 im tatsächlichen Turmblick, einschliesslich Zoom.
 // Entscheidung meint hier Wegweiser, Abzweig, Einfahrt oder Ausstieg.
 const punkte=[
  ...[[138,24],[320,-36],[973,119]].flatMap(([x,z])=>[-1,1].map(j=>({x,z:z+5.45*j,y:13.18,name:'Schild '+x}))),
  ...['Messstrecke','Werkring','Bahnquerung','Waschplatz','Unterführung','Innenhof','Ostring','Brückenkurve','Werkallee','Liefergasse','Glasdach']
   .map(name=>({...N[name],y:N[name].y+1.45,name}))
 ]
 let seit=0,luecke=0,takte=0
 const schilder={},phasen=[]
 function tick(i){
  step(s,i,dt,ereignis)
  if(v.state!=='fahrt')return
  if(v.speed<-.2)rueck+=dt
  if(phasen.at(-1)!==s.sw.phase)phasen.push(s.sw.phase)
  if(takte++%12)return
  const b=fahrtBlick(s,m),h=b.fov*Math.PI/360,w=Math.atan(Math.tan(h)*16/9)
  let entscheidung=false
  for(const q of punkte){
   const d=dist(b,q)
   if(d>90||Math.abs(angle(face(b,q)-b.yaw))>w||Math.abs(Math.atan2(q.y-b.y,d)-b.pitch)>h||!clear(s,b,q))continue
   entscheidung=true
   if(q.name.startsWith('Schild '))schilder[q.name]??=rund(s.sw.active-start)
  }
  if(entscheidung)seit=0
  else{seit+=.1;luecke=Math.max(luecke,seit)}
 }
 const bis=(fertig,eingabe=()=>({}),max=720)=>{
  for(let n=0;!fertig();n++){
   assert(n<max&&s.mode==='play',name+' '+ort(p)+' '+s.mode+' '+v.state+' '+focus(s)?.text)
   tick(eingabe(n))
  }
 }
 // An markierten Stellen übernimmt der lokale Testspieler die Steuerung.
 // Es wird weder ein Wegpunkt noch ein Missionsflag geschrieben.
 const haltzeichen=Symbol()
 function zuFuss(leitweg,fertig){
  try{
   spielen(s,0,ereignis,{leitweg,nachTakt(){if(fertig?.())throw haltzeichen}})
   assert(!fertig)
  }catch(e){if(e!==haltzeichen)throw e}
 }
 function koffer(raum,weg){
  const key=m.id+'/'+raum+'/waffe',f=m.waffenorte[key],g=s.items[key]
  const ziel=(x,z)=>({x,z})
  for(const [x,z] of weg){
   const q=ziel(x,z)
   bis(()=>dist(p,q)<.14,()=>({dx:angle(face(p,q)-p.yaw),dy:-p.pitch,z:1}),420)
  }
  const b={...f,y:f.y+.106}
  tick({dx:angle(face(p,b)-p.yaw),dy:Math.atan2(b.y-eyes(p).y,dist(p,b))-p.pitch})
  for(let j=0;j<8&&focus(s)?.key!==key;j++)tick({cycleFocus:true})
  assert.equal(focus(s)?.key,key,'Koffer '+raum+' '+ort(p)+' '+focus(s)?.text)
  tick({use:true})
  assert(s.w.slots.includes(g));assert(s.items[key]!==g)
  console.log('Koffer',raum,g.id,ort(p),s.items[key]?.id)
  aufnahmen.add(g.id)
  laden()
 }
 const einstieg=anfang.split(' ')
 if(name==='E'){
  zuFuss(einstieg,()=>dist(p,N.Werkzeug)<.46)
  koffer('Werkzeug',[[16.75,39.2],[16.72,43.9]])
  einstieg.splice(0,einstieg.indexOf('Werkzeug'))
 }
 zuFuss([...einstieg,'Vorführpanzer'],()=>s.sw.seat==='tank')
 start=s.sw.active
 bis(()=>v.state==='fahrt')
 if(name==='F'){
  for(let j=0;j<238;j++)tick({z:.69,dx:.003})
  bis(()=>!v.speed,()=>({jump:true}))
  assert(!s.sw.passed.tank&&fahrtZiel(s,m)?.aktion==='aus')
  tick({use:true});bis(()=>!s.sw.seat)
  const park=ort(v)
  assert.equal(fahrtZiel(s,m)?.aktion,'ein')
  tick({use:true});bis(()=>v.state==='fahrt')
  assert.deepEqual(ort(v),park)
  wieder=true
 }
 const stehen=Symbol()
 function fahren(route,stop=false){
  // Ausschliesslich das Navigationsziel des Testfahrers variiert.
  const plan=route?{...m,routes:{...m.routes,tank:route}}:m
  try{
   steuern(s,plan,i=>{
    if(!sicht&&s.sw.konvoi.some(w=>sichtfenster(s,m,w)))sicht=rund(s.sw.active-start)
    for(const zone of ['Messstrecke','Werkring','Waschplatz','Bahnquerung','Unterführung','Innenhof','Ostring','Brückenkurve','Liefergasse','Werkallee','Glasdach']){
     if(dist(v,N[zone])<20&&passagen.at(-1)?.[0]!==zone)passagen.push([zone,rund(s.sw.active-start)])
    }
    if(stop&&i.use)throw stehen
    tick(i)
   },ost&&!route,{schutz:name==='D',waschplatz:name==='C',gemischt:true})
  }catch(e){if(e!==stehen)throw e}
  if(stop)bis(()=>!v.speed,()=>({jump:true}))
 }
 if(name==='F'){
  const pruefung=m.werkspuren[1]
  fahren([...m.routes.tank.slice(0,3),...pruefung],true)
  const ziel=face(v,pruefung.at(-2))
  bis(()=>Math.abs(angle(ziel-v.yaw))<.06,()=>({x:Math.sign(angle(ziel-v.yaw))}))
  fahren(pruefung.toReversed(),true)
  const ring=face(v,N.Werkring)
  bis(()=>Math.abs(angle(ring-v.yaw))<.06,()=>({x:Math.sign(angle(ring-v.yaw))}))
  fahren(m.routes.tank.slice(3))
  assert.equal(passagen.filter(([n])=>n==='Messstrecke').length,2)
 }else if(name==='E'){
  // Am Rand der Ladeinsel anhalten, die linke Tür prüfen, dann
  // zurücksetzen und das Fahrzeug vor der Insel abstellen.
  fahren(null,true)
  const drehen=yaw=>{
   bis(()=>Math.abs(angle(yaw-v.yaw))<.015&&Math.abs(v.steer)<.04,()=>({x:Math.max(-1,Math.min(1,angle(yaw-v.yaw)*2))}),900)
  }
  const rollen=(achse,wert)=>{
   bis(()=>v[achse]+v.speed**2/17.6>=wert,()=>({z:.24}),860)
   bis(()=>!v.speed,()=>({jump:true}))
  }
  console.log('Parklage',ort(v),s.sw.konvoi.slice(-2).map(q=>[q.id,ort(q)]))
  drehen(Math.PI)
  rollen('z',6.25)
  drehen(Math.PI/2)
  rollen('x',1202.97)
  drehen(0)
  bis(()=>v.z-v.speed**2/17.6<=1.42,()=>({z:.2}))
  bis(()=>!v.speed,()=>({jump:true}))
  const links=achse(v,-fahrzeugMasse('tank').w/2-.64,.24)
  console.log('Ladeinsel',ort(v),ort(links),v.yaw)
  assert(!stand(s,links.x,6,links.z,.345,1.78,b=>b.fahrzeug===v.id),'Seite frei')
  bis(()=>v.speed<-3,()=>({z:-.65}))
  // Die ganze Wanne samt Bug aus dem Fussweg nehmen, nicht nur die Tür.
  bis(()=>v.z>=11.5,()=>({z:-.54}))

  bis(()=>!v.speed,()=>({jump:true}))
  tick({use:true});bis(()=>!s.sw.seat)
 }else fahren()
 halt=s.sw.active
 assert(s.sw.passed.tank&&!s.sw.seat)
 assert.equal(!!passagen.find(q=>q[0]==='Ostring'),ost)
 assert.equal(!!passagen.find(q=>q[0]==='Waschplatz'),'CF'.includes(name))
 assert([3,4,5].every(q=>phasen.includes(q)),phasen.join('/'))
 if(ost){
  const gegen=s.sw.konvoi.find(q=>q.id==='swiss11/gegenpanzer')
  assert.equal(gegen.strecke,0);assert.equal(gegen.zustand,'bereit')
 }
 if(name==='C')assert(!passagen.some(q=>q[0]==='Werkring'))
 if(name==='D'||name==='E'){assert(rueck>1);laden()}
 if(name==='E'){
  // Nach dem Umparken die linke Kette entlang bis vor den Bug gehen.
  const {w,d}=fahrzeugMasse('tank'),bug=achse(v,-w/2-.78,-d/2-1.6)
  assert(stand(s,bug.x,6,bug.z,.345))
  bis(()=>dist(p,bug)<.15,()=>({dx:angle(face(p,bug)-p.yaw),dy:-p.pitch,z:1}),420)
  assert(dist(p,v)>d/2+.4)
  console.log('Um die Wanne',ort(p))
 }
 const schluss=ende.split(' ')
 if(name==='E'){
  zuFuss(schluss,()=>dist(p,N.Fundus)<.44)
  koffer('Fundus',[[1293.7,42.94]])
  assert.deepEqual([...aufnahmen],['double','uzi'])
  schluss.splice(0,2)
 }
 if(!schluss.includes('Kulissenbau'))schluss.push('Laderampe','Kulissenbau')
 zuFuss([...schluss,'Laderampe','Ausfalltor'])
 assert(s.mode==='report'&&s.sw.done&&s.sw.evidence&&beleg===1&&kamera===1)
 assert.equal(new Set(s.sw.konvoi.map(q=>q.id)).size,s.sw.konvoi.length)
 for(const w of carry)assert(s.sw.konvoi.find(q=>q.id===w.id).strecke>5)
 assert.equal(new Set(s.enemies.map(e=>e.posten)).size,s.enemies.length)
 const speicher=new Map(),folge=lauf({getItem:k=>speicher.get(k)??null,setItem:(k,x)=>speicher.set(k,x)})
 const bericht=folge.ziel(s)
 assert.equal(folge.frei(),13)
 assert.equal(folge.naechste(bericht).op,'swiss12')
 assert.equal(folge.weiter().op,'swiss12');assert(!folge.fertig())
 const result={name,gruppe,gesamt:rund(s.sw.active),fahrt:rund(halt-start),sicht,schilder,luecke:rund(luecke),phasen,passagen,rueck:rund(rueck),wieder,wechsel,beleg,kamera,
  personen:s.enemies.length,reserve:s.sw.reserve.map(q=>[q.id,q.status]),hp:p.hp,bericht:s.mode}
 console.log(JSON.stringify(result))
 writeFileSync(join(dir,'lauf-'+name+'.json'),JSON.stringify(result))
}

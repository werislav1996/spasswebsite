// W2/3/6/8/9. Die Kadenzprüfung nutzt dieselbe 120-Hz-Simulation und
// gruppiert allein die Präsentation. Die darunter liegende Fahrt und die
// separate Filmspur gehen mit echter KI durch mission.step.
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {step} from '../mission.js'
import {lesen} from '../swiss-lauf.js'
import {bugFeuer,paveUhren,paveAbbruch} from '../swiss-pave-waffen.js'
const dt=1/120,ordner=process.argv[2],pfad=name=>join(ordner,name)
const roh=name=>readFileSync(pfad(name+'.json'),'utf8')
const aus=(name,q)=>writeFileSync(pfad(name+'.json'),JSON.stringify(q))
const heli=s=>s.sw.ride.flotte[0],bug=s=>heli(s).pave
function geladen(raw){
 const s=lesen(raw);assert(s,'Laden bei '+JSON.parse(raw).sw.ride.flotte[0].pave.zeit)
 return s
}
const neu=()=>geladen(roh('v3-bug'))
const ergebnis={}
function schussprobe(name,anzahl,befehl,erwartet){
 const s=neu(),a=bug(s),starts=[],töne=[]
 for(let j=0;j<anzahl;j++){
  step(s,befehl(j),dt,e=>{
   if(e.type==='shot'&&e.pave==='rakete')starts.push([j,e.seite,e.kammer])
   if(e.type==='paveton')töne.push([j,e.aktion])
  })
 }
 assert.deepEqual(starts.map(q=>q[0]),erwartet,name)
 assert.equal(a.raketen[0]+a.raketen[1]+a.reserve,32-starts.length)
 const q=geladen(JSON.stringify(s))
 assert.deepEqual(bug(q),a)
 ergebnis[name]={starts,töne,bereit:a.raketen,reserve:a.reserve,laden:a.laden}
 return s
}
const halten=j=>({alt:j===0,altHeld:true})
schussprobe('einzeln',120,j=>({alt:j===0}),[0])
schussprobe('doppelt',120,j=>({alt:[0,5,18].includes(j)}),[0,18])
schussprobe('abbruch',122,j=>({alt:j===0||j===60,altHeld:j<32||j>=60}),[0,24,60,84,102,120])
schussprobe('sperre',140,j=>({...halten(j),inputLocked:j===31}),[0,24])
schussprobe('modus',140,j=>({...halten(j),paveModus:j===31||j===80}),[0,24])
const erste=schussprobe('halten',180,halten,[0,24,42,60])
assert.deepEqual(bug(erste).raketen,[2,2])
assert.deepEqual(ergebnis.halten.starts.map(q=>q[1]),[-1,1,-1,1])
const leer=j=>({alt:j===0||j===120,altHeld:j<85||j>=120,paveLaden:j>180&&j%40===0})
const zweite=schussprobe('automatisch',660,leer,[0,24,42,60,120,144,162,180])
assert.deepEqual(bug(zweite).raketen,[4,4]);assert.equal(bug(zweite).reserve,16)
const vorzeitig=schussprobe('teil',550,j=>({alt:j===0||j===160,altHeld:j<45||j>=160,paveLaden:j===64||j===80}),[0,24,42])
assert.equal(bug(vorzeitig).reserve,21);assert.deepEqual(bug(vorzeitig).raketen,[4,4])
for(const [name,frame] of [['zweiterStart',25],['laden',563]]){
 const s=neu()
 for(let j=0;j<frame;j++)step(s,leer(j),dt)
 const raw=JSON.stringify(s),q=geladen(raw),nr=q.sw.ride.schuss
 for(let j=0;j<165;j++)step(q,{altHeld:true,alt:j===0},dt)
 assert.equal(q.sw.ride.schuss,nr)
 if(name==='laden'){assert.equal(bug(q).reserve,16);assert.deepEqual(bug(q).raketen,[4,4])}
 aus('w8-'+name,s)
}
{
 const s=neu()
 for(let j=0;j<26;j++)step(s,halten(j),dt)
 paveAbbruch(heli(s))
 const nr=s.sw.ride.schuss
 for(let j=0;j<85;j++)step(s,{altHeld:true,alt:j===0},dt)
 assert.equal(s.sw.ride.schuss,nr)
}
{
 // Verbrauch bis genau drei Reserveschüsse. Gegen Ende noch einmal
 // vorzeitig mit nur einem Restgeschoss im Behälter nachladen.
 const s=neu(),v=heli(s),a=v.pave
 let starts=0
 function tick(i,n=1){
  for(let j=0;j<n;j++){
   paveUhren(v,dt)
   bugFeuer(s,v,i,()=>{starts++})
  }
 }
 const verbrauchen=n=>{for(let j=0;j<n;j++){tick({alt:true});tick({},18)}}
 verbrauchen(8);tick({},384);verbrauchen(8);tick({},384)
 verbrauchen(5);tick({paveLaden:true});tick({},384)
 assert.equal(a.reserve,3)
 verbrauchen(7);assert.equal(a.raketen[0]+a.raketen[1],1)
 tick({paveLaden:true});assert.equal(a.laden.menge,3);tick({},384)
 assert.deepEqual(a.raketen,[2,2]);assert.equal(a.reserve,0)
 verbrauchen(3);assert.equal(a.raketen[0]+a.raketen[1],1)
 verbrauchen(3);tick({paveLaden:true},480)
 assert.equal(starts,32);assert.deepEqual(a.raketen,[0,0]);assert(!a.laden)
 ergebnis.rest={starts,bereit:a.raketen,reserve:a.reserve}
}
const luft=JSON.parse(gunzipSync(readFileSync(pfad('luft.json.gz'))))
function kadenz(hz){
 const s=geladen(luft[108]),v=heli(s),a=v.pave,zeiten=[[],[]],hitze=[0,0]
 assert(a.miniguns.every(m=>!m.spin&&!m.heat))
 for(let frame=0;frame<6*hz;frame++)for(let k=0;k<120/hz;k++){
  const j=frame*120/hz+k
  paveUhren(v,dt)
  bugFeuer(s,v,{fire:true},(name,n,achse)=>{
   assert.equal(name,'bugmg')
   assert(!achse.block.body)
   zeiten[n<0?0:1].push(j+1)
  })
  for(let i=0;i<2;i++)if(a.miniguns[i].hot&&!hitze[i])hitze[i]=j+1
 }
 assert.deepEqual(zeiten.map(q=>q[0]),[21,24])
 for(const folge of zeiten)assert(folge.slice(1).every((n,j)=>n-folge[j]===6))
 assert(hitze.every(j=>j>=600&&j<=720))
 return {erste:zeiten.map(q=>q[0]),drei:zeiten.map(q=>q.filter(k=>k<=360).length),sechs:zeiten.map(q=>q.length),hitze}
}
{
 // Exakte Anlaufsequenz des Kameratests. Der rechte Motor erreicht nach
 // dem Abkühlen erst drei Takte später die volle Drehzahl. Dieser bereits
 // verstrichene Versatz darf nicht ein zweites Mal aufgeschlagen werden.
 const s=geladen(luft[108]),v=heli(s),a=v.pave,starts=[]
 let heiss=false,erneut=false
 for(let j=0;j<1200;j++){
  paveUhren(v,dt)
  const fire=j<90||j>=120&&j<1150
  bugFeuer(s,v,{fire,alt:j===87||j===224,altHeld:j>=87&&j<172||j>=224&&j<309},(name,n)=>{
   if(name==='bugmg'){
    if(heiss)erneut=true
    starts.push([j,n])
   }
  })
  if(a.bug.hot)heiss=true
 }
 const nachher=starts.filter(([j])=>j>=900)
 assert(erneut&&nachher.length>35)
 for(let j=1;j<nachher.length;j++){
  assert.equal(nachher[j][0]-nachher[j-1][0],3)
  assert.equal(nachher[j][1],-nachher[j-1][1])
 }
 ergebnis.wiederanlauf={erste:nachher.slice(0,6),letzte:nachher.slice(-4),zahl:nachher.length}
}
ergebnis.kadenz=[30,60,120].map(kadenz)
assert.deepEqual(ergebnis.kadenz[0],ergebnis.kadenz[1]);assert.deepEqual(ergebnis.kadenz[0],ergebnis.kadenz[2])
{
 const s=geladen(luft[108]),v=heli(s),a=v.pave,spur=[],starts=[],heiss=[],einschlag=[]
 aus('w9-start',s)
 let maximum=0,gipfel,wohnen,erneut=0
 for(let j=0;j<1160;j++){
  const i={dx:Math.max(-.035,Math.min(.035,-a.bug.yaw)),dy:Math.max(-.018,Math.min(.018,.09-a.bug.pitch)),
   fire:j<120||j>=130,alt:[100,220,800].includes(j),altHeld:j>=100&&j<190||j>=220&&j<340||j>=800&&j<875}
  spur.push(i)
  step(s,i,dt,e=>{
   if(e.type==='shot'&&e.pave)starts.push([j,e.seite,e.pave,e.schuss])
   if(e.type==='impact'&&e.version===4)einschlag.push([j,e.schuss,e.mat])
  })
  if(j===129){assert(a.miniguns.every(m=>m.spin>0&&m.spin<1));assert(starts.every(k=>k[0]<120||k[2]==='rakete'))}
  if(a.bug.hot&&!heiss.length){heiss.push(j);aus('w8-heiss',s);geladen(JSON.stringify(s))}
  if(heiss.length&&!a.bug.hot&&a.miniguns.some(m=>m.blitz)&&!erneut)erneut=j
  if(j===672){wohnen=s.sw.ride.flug.filter(q=>q.pave==='rakete').length;assert.equal(a.reserve,16);geladen(JSON.stringify(s));aus('w8-nachschub',s)}
  if(s.sw.ride.flug.length>maximum){maximum=s.sw.ride.flug.length;gipfel=JSON.stringify(s)}
 }
 assert(heiss.length&&erneut);assert(wohnen>0)
 assert(maximum>60)
 const q=geladen(gipfel)
 assert.deepEqual(q.sw.ride.flug,JSON.parse(gipfel).sw.ride.flug)
 aus('w8-maximum',q)
 writeFileSync(pfad('w9.json.gz'),gzipSync(JSON.stringify(spur)))
 ergebnis.spitze={maximum,bytes:gipfel.length,wohnen,heiss,erneut,anzahl:starts.length,einschlaege:einschlag.length}
 for(const f of [
  (a,r)=>a.reserve=-1,(a,r)=>a.raketen[0]=5,(a,r)=>a.starts[0]++,(a,r)=>a.miniguns[0].heat=1.1,
  (a,r)=>r.flug[0].quelle.x+=3,(a,r)=>r.flug[1].nr=r.flug[0].nr,
  (a,r)=>r.flug.find(q=>q.pave==='rakete').kammer=4,(a,r)=>r.flug.find(q=>q.pave==='rakete').alter+=.5,
  (a,r)=>delete a.waffenVersion,(a,r)=>a.waffenVersion=5]){
  const s=JSON.parse(gipfel)
  f(bug(s),s.sw.ride)
  assert.equal(lesen(JSON.stringify(s)),null,String(f))
 }
}
{
 // Gerichteter zweiter Lauf zum Nachweis beider Mündungen und ihrer
 // getrennten Kontakte. Die Reichweitenprobe zuvor zielt über den See.
 const s=geladen(luft[108]),a=bug(s),spur=[],schuss=new Map(),treffer=new Set(),seiten=[0,0]
 aus('w6-wasser-start',s)
 for(let j=0;j<360;j++){
  const i={dx:Math.max(-.035,Math.min(.035,-.31-a.bug.yaw)),dy:Math.max(-.022,Math.min(.022,-.55-a.bug.pitch)),fire:j>=40&&j<245}
  spur.push(i)
  step(s,i,dt,e=>{
   if(e.type==='shot'&&e.pave==='bugmg'){
    assert(j>=40&&j<245)
    const q=s.sw.ride.flug.find(q=>q.nr===e.schuss)
    assert(q&&q.seite===e.seite&&q.richtung.y<-.4)
    schuss.set(q.nr,{seite:q.seite,bei:j,richtung:q.richtung,ursprung:q.quelle})
   }
   if(e.type==='impact'&&e.pave==='bugmg'){
    const q=schuss.get(e.schuss)
    assert(q&&q.seite===e.seite&&!treffer.has(e.schuss))
    treffer.add(e.schuss)
    Object.assign(q,{treffer:j,pos:e.pos,wasser:e.wasser})
    if(e.wasser)seiten[q.seite<0?0:1]++
   }
  })
 }
 assert(seiten.every(n=>n>20));assert.equal(schuss.size,treffer.size)
 ergebnis.wasser={seiten,schuesse:schuss.size,treffer:treffer.size}
 aus('w6-wasser-marken',Object.fromEntries(schuss))
 writeFileSync(pfad('w6-wasser.json.gz'),gzipSync(JSON.stringify(spur)))
}
aus('w23689',ergebnis)
console.log(JSON.stringify(ergebnis))

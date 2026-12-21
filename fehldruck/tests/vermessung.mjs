// Eine Karte: node tests/vermessung.mjs nachher port
// Referenz: node tests/vermessung.mjs vorher port --root C:\Pfad\zum\Referenzbaum
// Die Spielmodule und Testfahrer bleiben auf beiden Seiten unverändert.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {resolve,join} from 'node:path'
const basis=fileURLToPath(new URL('../',import.meta.url)),out=join(basis,'previews','grundrisse')
const args=process.argv.slice(2),rootIndex=args.indexOf('--root')
const root=rootIndex<0?basis:resolve(args.splice(rootIndex,2)[1],'fehldruck')
const seite=args.shift(),orte=['port','hotel','tower','druck','depot','tunnel','vault','bahnhof','server','zug','sturm','villa']
assert(['vorher','nachher'].includes(seite)&&args.every(id=>orte.includes(id)))
assert(!['STUFE','UNGENAU','POSTENPROBE','SCHWELLEN','SICHT'].some(k=>process.env[k]),'Ohne Modifikatoren ausführen')
const src=name=>pathToFileURL(join(root,name)).href
const {newGame}=await import(src('mission.js'))
const {stand,move}=await import(src('space.js'))
const layout=await import(src('layout.js'))
const {floorAt}=layout,{allEditions}=await import(src('extras.js'))
const {auftrag}=await import(src('dienstplan.js'))
const masche=.25,r=.33,h=1.76,round=v=>+v.toFixed(3)
mkdirSync(out,{recursive:true})
// Kein Rechteckzählen. Jede Fläche wächst ausschliesslich von einem in der
// Fahrt erreichten Spielerstandort, über die begehbaren Nachbarzellen.
// Die Steigung gehört zum unteren Treppenabsatz, jedes Stück zählt einmal.
function ausbreiten(s,plan,schichten){
 const {width,depth}=plan,breite=Math.ceil(width/masche),tiefe=Math.ceil(depth/masche)
 const flaeche=breite*tiefe
 const hoehen=[...new Set([0,...plan.decks.map(d=>d[4]),...plan.ramps.flatMap(d=>d.slice(5,7))])].sort((a,b)=>a-b)
 function geschoss(n,y){
  if(hoehen.includes(y))return y
  const x=ort(n%breite),z=ort(Math.floor(n/breite))
  for(const [a,b,c,d,achse,tief,hoch] of plan.ramps){
   if(x<a||x>b||z<c||z>d)continue
   const f=tief+(hoch-tief)*(achse==='x'?(x-a)/(b-a):(z-c)/(d-c))
   if(Math.abs(y-f)<.0001)return Math.min(tief,hoch)
  }
  return hoehen.findLast(f=>f<=y+.00001)
 }
 const schicht=y=>schichten[y]??=new Uint8Array(flaeche)
 const ort=n=>(n+.5)*masche
 // Ein Knoten pro (x,z,begehbarer Ebene). Eine Rampe kann zugleich über
 // einem anderen Gang liegen. Ein gemeinsames 2D-Raster würde ihn verlieren.
 const max=hoehen.at(-1)+2
 const gesehen=new Uint8Array(flaeche*max)
 const punkte=new Uint32Array(flaeche*hoehen.length),ys=new Float32Array(punkte.length)
 let count=0,num=0
 function einfuegen(n,y){
  const index=n+flaeche*Math.round(y)
  if(gesehen[index])return
  gesehen[index]=1
  assert(count<punkte.length)
  punkte[count]=n;ys[count]=y;count++
  schicht(geschoss(n,y))[n]=1
 }
 const p=s.p,ix=Math.floor(p.x/masche),iz=Math.floor(p.z/masche)
 // Vom echten Standort bis zum ersten Rastermittelpunkt, auch wenn der
 // Spieler an eine Türlaibung gelehnt steht.
 for(const radius of [1,7]){
  if(count)break
  for(let a=-radius;a<=radius;a++)for(let b=-radius;b<=radius;b++){
  const i=ix+a,j=iz+b,x=ort(i),z=ort(j)
  if(i<0||j<0||i>=breite||j>=tiefe)continue
  const q={x:p.x,y:p.y,z:p.z,ground:true}
  const n=radius===1?5:25
  for(let k=n;k>0;k--)move(s,q,Math.max(-.088,Math.min(.088,(x-q.x)/k)),Math.max(-.088,Math.min(.088,(z-q.z)/k)))
  if(Math.hypot(q.x-x,q.z-z)<.00001&&stand(s,x,q.y,z,r,h))einfuegen(i+j*breite,q.y)
  }
 }
 if(!count)return 0
 const d=[-1,1,-breite,breite]
 while(num<count){
  const n=punkte[num],a=n%breite,b=(n-a)/breite,y=ys[num++]
  for(let j=0;j<4;j++){
   const m=n+d[j]
   if(m<0||m>=flaeche||j===0&&a===0||j===1&&a===breite-1)continue
   const x=ort(a+(j===0?-1:j===1?1:0)),z=ort(b+(j===2?-1:j===3?1:0))
   const f=floorAt(x,z,y,s)
   if(f<0||f<y-.59||f>y+.39||gesehen[m+flaeche*Math.round(f)])continue
   // Dieselben Höhen- und Schultergrenzen wie move. Bei 25 cm Abstand
   // überlappen sich die 66 cm breiten Körperprüfungen durchgehend.
   if(!stand(s,x,y,z,r,h)||Math.abs(y-f)>.0001&&!stand(s,x,f,z,r,h))continue
   einfuegen(m,f)
  }
 }
 return count
}
function zeilen(feld,breite){
 const segmente=[]
 for(let i=0;i<feld.length;i++){
  if(!feld[i])continue
  const anfang=i
  while((i+1)%breite&&feld[i+1])i++
  segmente.push(anfang%breite,Math.floor(anfang/breite),1+i-anfang)
 }
 return segmente
}
async function vermessen(id){
 const spiel=newGame(false,id==='druck'?null:id)
 const plan=id==='druck'?{...layout,width:Math.max(115,...layout.solids.map(q=>q.x+q.w/2)),depth:Math.max(84,...layout.solids.map(q=>q.z+q.d/2))}:allEditions[id]
 const {width,depth}=plan,breite=Math.ceil(width/masche)
 const figuren=spiel.enemies.map(e=>{
  const [,x,z,,weg]=auftrag(spiel,e)
  return [e.posten.split('/').at(-1),e.home.x,e.home.y,e.home.z,x,z,weg?.map(([u,v])=>[u,v])||[]]
 })
 const pfade=[[],[]],staende=new Map(),anfang=[spiel.p.x,spiel.p.y,spiel.p.z]
 // Die zwei Testfahrten erzeugen echte Zustände einschliesslich der Fahrt
 // im Lift, geöffneter Türen, fahrender Fahrzeuge und des Plattenabwurfs.
 let letzteFahrt,letzteLage,seit=0
 function protokoll(s,alternative){
  const {p,t,flags}=s
  const n=+alternative
  if(s.op!==spiel.op||s.mode!=='play'||s.transit||p.motion||!p.ground)return
  const f=floorAt(p.x,p.z,p.y,s)
  if(Math.abs(f-p.y)>.035||!stand(s,p.x,p.y,p.z,r,h))return
  const liste=pfade[n],vor=liste.at(-1)
  if(!vor||Math.hypot(p.x-vor[0],p.y-vor[1],p.z-vor[2])>.75)liste.push([round(p.x),round(p.y),round(p.z)])
  const lage=[s.stage,!!flags.lift,!!flags.crane,!!flags.buchwand,!!flags.hotelLift,!!flags.wagenAb,!!flags.started,!!flags.service,!!flags.ted,!!flags.bankrot,!!flags.druckLaeuft].join('/')
  if(letzteFahrt!==n||letzteLage!==lage){letzteFahrt=n;letzteLage=lage;seit=t}
  const k=n+'-'+lage
  // Pro Abschnitt einen Stand nach dem Öffnen. Beim Verlassen eines
  // kürzeren Abschnitts bleibt dessen letzte mögliche Messung erhalten.
  if(!staende.has(k)||staende.get(k).t-seit<1.3&&t-staende.get(k).t>.36)staende.set(k,structuredClone(s))
 }
 const datei=id==='druck'?'route':plan.chronik?'zweite-schicht':'sondereinsaetze'
 const platz=src('tests/'+datei+'.mjs')
 let code=readFileSync(new URL(platz),'utf8')
 const marke=/function advance\((?:i|input)=\{\}\)\{/
 assert(marke.test(code))
 code=code.replace(marke,match=>match+'globalThis.messung(s,'+(id==='druck'?'quiet':'reverse')+');')
 code=code.replace(/(from\s*|import\()'(\.\.?\/[^']+)'/g,(_,prefix,datei)=>prefix+"'"+new URL(datei,platz).href+"'")
 const argv=process.argv,log=console.log
 try{
  globalThis.messung=protokoll
  process.argv=['node',fileURLToPath(platz),...(id==='druck'?[]:[id]),...(seite==='nachher'&&['depot','tower','vault','tunnel'].includes(id)?['--fluegel']:[])]
  console.log=()=>{}
  await import('data:text/javascript;base64,'+Buffer.from(code+'\n// '+id+'\n//# sourceURL='+platz).toString('base64'))
 }finally{process.argv=argv;console.log=log;delete globalThis.messung}
 assert(pfade.every(p=>p.length>3),'Zwei Spielwege erforderlich '+id)
 const schichten={},proben=[]
 for(const [name,s] of [['0-start',spiel],...staende]){
  const flaeche=ausbreiten(s,plan,schichten)
  assert(flaeche>0,'Kein Zugang '+id+' '+name+' '+[s.t,s.p.x,s.p.y,s.p.z,s.p.ground])
  proben.push([+name[0],s.stage,round(s.t),round(s.p.x),round(s.p.y),round(s.p.z),round(flaeche*masche**2)])
 }
 const ebenen=Object.entries(schichten).map(([h,f])=>({y:+h,quadratmeter:f.reduce((n,t)=>n+t,0)*masche**2,zeilen:zeilen(f,breite)}))
 const glas=plan.solids.filter(q=>q.mat==='glass'&&q.h>1).map(q=>[q.x,q.y,q.z,q.w,q.h,q.d])
 const punkt=Object.entries(plan.spots||{}).filter(([k,v])=>Array.isArray(v)&&v.length>=3&&typeof v[0]==='number'&&!/^(ammo|med)/.test(k))
 const daten={id,seite,masche,width,depth,anfang,proben,ebenen,pfade,figuren,glas,punkt,rampen:plan.ramps}
 writeFileSync(join(out,id+'-'+seite+'.json'),JSON.stringify(daten)+'\n')
 console.log(id,seite,'Stände',proben.length,'Wege',pfade.map(p=>p.length),'m² nach Etage',ebenen.map(e=>[e.y,e.quadratmeter]))
}
for(const id of args.length?args:orte)await vermessen(id)

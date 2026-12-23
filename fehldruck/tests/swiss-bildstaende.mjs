// Zustände sind flüchtige Prüfaufnahmen. Es wird kein Speicherplatz belegt.
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {resolve,join} from 'node:path'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {setTimeout} from 'node:timers/promises'
import assert from 'node:assert/strict'
const ziel=process.argv[2],arg=process.argv.slice(3)
assert(ziel,'Zielordner fehlt')
const pfad=arg.find(k=>k.startsWith('--basis='))?.slice(8)||fileURLToPath(new URL('..',import.meta.url))
const quelle=k=>import(pathToFileURL(resolve(pfad,k)))
const {newGame,step}=await quelle('mission.js'),{folge,kennung}=await quelle('swiss-reihenfolge.js')
const {karte}=await quelle('swiss-karte.js'),{fahrtBlick}=await quelle('swiss-fahrt.js')
const {drohnenBlick}=await quelle('swiss-adlerauge-drohnen.js')
const {eyes}=await quelle('space.js')
const nums=arg.filter(x=>/^\d+$/.test(x)).map(Number)
const wartezeit=Number(arg.find(k=>k.startsWith('--wartezeit='))?.slice(12)||0)
for(const n of nums.length?nums:folge){
 const id=kennung(n),name=join(ziel,id),datei=name+'-eingaben.json.gz'
 for(let i=0;!existsSync(datei)&&i<wartezeit;i++)await setTimeout(1000)
 if(!existsSync(datei))throw Error(datei)
 const {wahl,abschnitt}=JSON.parse(readFileSync(name+'.json')),inputs=JSON.parse(gunzipSync(readFileSync(datei)))
 const s=newGame(false,id),m=karte(id),reihe=[]
 for(const [i,a] of abschnitt.entries()){
  const b=abschnitt[i-1]
  if(i&&a.typ!==b.typ)wahl.push({...a,idx:a.idx-52,titel:b.typ+' → '+a.typ,wechsel:true})
 }
 if(n===10){
  const a=abschnitt.find(q=>q.typ==='ac-fahrt'&&q.flug>45)||abschnitt.find(q=>q.typ==='ac-fahrt'&&q.zeit>120)
  for(const f of [5,15,53])if(a&&!wahl.find(x=>x.titel==='Optik-'+f))wahl.push({...a,titel:'Optik-'+f,vergleich:f})
 }
 if(n===1||n===2)for(const a of abschnitt.filter(a=>a.ort.toLowerCase().includes('lift')).slice(-1))wahl.push({...a,titel:'Lift'})
 if(!wahl.find(a=>a.titel==='Anfang')){
  const a=abschnitt.find(q=>q.idx<inputs.length*.26&&q.weg>2)
  if(a)wahl.push({...a,titel:'Anfang'})
 }
 if(!wahl.find(a=>a.titel==='Ende')){
  const a=abschnitt.findLast(q=>q.idx<inputs.length-121&&q.weg>.25)
  if(a)wahl.push({...a,titel:'Ende'})
 }
 const merken=new Map()
 for(const a of wahl)if(a.idx>0&&a.idx+117<inputs.length)merken.set(a.idx,[...merken.get(a.idx)||[],a])
 for(let i=0;i<=Math.max(...merken.keys());i++){
  if(merken.has(i))for(const a of merken.get(i)){
   const b=drohnenBlick(s)||fahrtBlick(s,m)||{...eyes(s.p),yaw:s.p.yaw,pitch:s.p.pitch}
   const dist=Math.hypot(a.pos[0]-b.x,a.pos[1]-b.y,a.pos[2]-b.z)
   if(!a.wechsel)assert(dist<.05,id+' '+i+' Ortsabweichung '+dist.toFixed(2)+' m bei '+a.titel)
   reihe.push({info:a,stand:JSON.stringify(s),aktionen:inputs.slice(i,i+120)})
  }
  step(s,inputs[i],1/120,()=>{})
 }
 for(const titel of ['Anfang','Mitte','Ende'])assert(reihe.some(t=>t.info.titel===titel),id+' '+titel+' fehlt')
 const daten=gzipSync(JSON.stringify(reihe))
 writeFileSync(name+'-staende.json.gz',daten)
 console.log(id,reihe.length,daten.length,reihe.map(a=>a.info.titel).join(' · '))
}
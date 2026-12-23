// Echte Eingaben aus den Testfahrern. Eine Spur beginnt nach einem
// Simulationsschritt, ihre erste Aktion gilt im jeweils nächsten Schritt.
// Die Auswahl greift weder in die KI noch in den Kamerakurs ein.
import {mkdirSync,writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {resolve,join} from 'node:path'
import {pathToFileURL,fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const ziel=process.argv[2],arg=process.argv.slice(3)
assert(ziel,'Zielordner fehlt')
const pfad=arg.find(k=>k.startsWith('--basis='))?.slice(8)||fileURLToPath(new URL('..',import.meta.url))
const quelle=k=>import(pathToFileURL(resolve(pfad,k)))
const {newGame}=await quelle('mission.js'),{spielen}=await quelle('tests/swiss-weg.mjs')
const {folge,kennung,rangVon}=await quelle('swiss-reihenfolge.js')
const {karte}=await quelle('swiss-karte.js'),{fahrtBlick}=await quelle('swiss-fahrt.js')
const {drohnenBlick}=await quelle('swiss-adlerauge-drohnen.js')
const {eigeneFahrt}=await quelle('swiss-fuhrpark.js')
const {eyes,angle}=await quelle('space.js')
const r=q=>Number(q.toFixed(4)),nums=arg.filter(x=>/^\d+$/.test(x)).map(Number)
mkdirSync(ziel,{recursive:true})
for(const n of nums.length?nums:folge){
 const id=kennung(n),m=karte(id),s=newGame(false,id),t0=Date.now()
 const abschnitt=[],aufzeichnung=[]
 let alt=''
 function punkt(){
  const v=eigeneFahrt(s),p=s.p,d=drohnenBlick(s),q=d||fahrtBlick(s,m)||{...eyes(p),yaw:p.yaw,pitch:p.pitch}
  const ort=Object.values(m.nodes).reduce((a,b)=>Math.hypot(p.x-b.x,p.z-b.z,p.y-b.y)<Math.hypot(p.x-a.x,p.z-a.z,p.y-a.y)?b:a)
  const typ=d?'Drohne':v?v.id+'-'+(v.pave?.station||v.state):s.sw.lift?.fahrt?'Lift':'Fuss'
  return {typ,zeit:r(s.sw.active),flug:r(v?.pave?.zeit||s.sw.flugplatz?.sekunden||v?.zeit||0),ort:ort.name,phase:s.stage,
   pos:[q.x,q.y,q.z,q.yaw,q.pitch].map(r),fov:q.fov||null}
 }
 function nachTakt(a,i,j){
  const v=eigeneFahrt(a),d=a.sw.adlerauge?.drohnen?.aktiv,gruppe=(d?'Drohne':(v?.id||'Fuss'))+'-'+(v?.pave?.station||v?.state||'')
  assert.equal(j,aufzeichnung.length+1,'Die Spur darf keine Spieltakte überspringen')
  aufzeichnung.push({...i})
  if(j%120===0||alt!==gruppe||j===1){
   let p=punkt()
   if(s.mode==='play')abschnitt.push({...p,idx:aufzeichnung.length,j})
   alt=gruppe
  }
 }
 const info=spielen(s,0,()=>{},{nachTakt,...(n===6?{pilot:'normal1'}:{})})
 const ende=abschnitt.at(-1)?.zeit
 assert(ende>1,id)
 for(let i=0;i<abschnitt.length;i++){
  const a=abschnitt[i],b=abschnitt.slice(i+1).find(q=>q.idx-a.idx>=108)||a
  a.weg=r(Math.hypot(...a.pos.slice(0,3).map((x,k)=>x-b.pos[k])))
  a.winkel=r(Math.abs(angle(a.pos[3]-b.pos[3])))
  a.hub=r(Math.abs(a.pos[1]-b.pos[1]))
 }
 const wahl=[]
 function nehmen(titel,filter,note){
  const v=abschnitt.filter(q=>q.idx+120<aufzeichnung.length&&filter(q))
  if(v.length)wahl.push({...v.sort((a,b)=>note(b)-note(a))[0],titel})
 }
 const aktiv=a=>a.weg>.25||a.winkel>.023
 nehmen('Anfang',a=>a.zeit<ende*.29&&aktiv(a)&&a.typ==='Fuss',a=>a.weg-4*Math.abs(a.pos[4]+.09)-a.winkel-.01*a.zeit)
 if(!wahl.length)nehmen('Anfang',a=>a.zeit<ende*.26&&a.weg>2,a=>-Math.abs(a.zeit-1))
 nehmen('Mitte',a=>a.zeit>ende*.28&&a.zeit<ende*.71&&aktiv(a),a=>Math.min(1,a.winkel)*4-2*Math.max(0,a.winkel-1.5)-Math.abs(a.zeit/ende-.5))
 nehmen('Ende',a=>a.zeit>ende*.72&&aktiv(a)&&a.typ==='Fuss',a=>a.weg-Math.abs(a.winkel)-.02*(ende-a.zeit))
 for(const t of new Set(abschnitt.map(a=>a.typ))){
  if(t==='Fuss')continue
  const kurve=t.endsWith('fahrt')||t==='Drohne'||t==='heli-bug'
  nehmen(t,a=>a.typ===t&&(!kurve||aktiv(a)),a=>a.weg+.5*a.hub-2*a.winkel)
 }
 if([1,4,7,8,12,13].includes(n))nehmen('Höhenwechsel',a=>a.typ==='Fuss',a=>a.hub*10+a.weg-a.winkel)
 if(n===10)for(const f of [5,15,53])nehmen('Optik-'+f,a=>a.typ==='ac-fahrt'&&Math.abs(a.fov-f)<.1,a=>a.weg-a.winkel)
 if(n===6)for(const t of [79,95,166,178,182,251])nehmen('See-'+t,a=>a.typ.startsWith('heli-'),a=>-Math.abs(a.flug-t))
 const ausstieg=abschnitt.filter((a,i)=>a.typ==='Fuss'&&i&&abschnitt[i-1].typ!=='Fuss')
 if(ausstieg.length)wahl.push({...ausstieg.at(-1),titel:'Zurück-zu-Fuss'})
 const meta={id,name:m.name,n,rang:rangVon(n),info,ende,wahl,abschnitt}
 writeFileSync(join(ziel,id+'.json'),JSON.stringify(meta))
 writeFileSync(join(ziel,id+'-eingaben.json.gz'),gzipSync(JSON.stringify(aufzeichnung)))
 console.log(id,'Weg',ende,info?.sekunden,wahl.map(q=>q.titel).join('/'),Math.round((Date.now()-t0)/1000),'s')
}
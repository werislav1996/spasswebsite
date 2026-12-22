// Vergleicht den Beschleunigungsindex gegen dieselbe Szenerie ohne Vorauswahl.
// Die zweite Version bleibt im Speicher, es wird keine Spieldatei überschrieben.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {newGame} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {wall,vec,flightObstacles} from '../space.js'
const url=new URL('../space.js',import.meta.url)
const src=readFileSync(url,'utf8').replace(/from '([.][^']+)'/g,(_,path)=>"from '"+new URL(path,url).href+"'")
const ohneIndex=src.replace('kampagne?strahlindex(all,movingParts):null','null')
assert.notEqual(src,ohneIndex)
const komplett=await import('data:text/javascript;base64,'+Buffer.from(ohneIndex).toString('base64'))
let zahl=0,schnell=0,linear=0
for(let n=1;n<=12;n++){
 const s=newGame(false,'swiss'+String(n).padStart(2,'0')),m=karte(s.op)
 for(const f of [0,.53,1]){
  const vorher={}
  flightObstacles(s,vorher)
  for(const d of s.sw.doors)d.open=f
  const faelle=[]
  for(const [j,r] of m.rooms.entries())for(let i=0;i<34;i++){
   const p={x:r.x+Math.sin(i*3+j)*r.w*.45,y:r.y+.18+(i%4)*.46,z:r.z+Math.cos(i*2+j)*r.d*.45}
   faelle.push([s,p,vec(2.39996*i+.47*j,Math.sin(i*9)*.31),[.99,1.51,5,24,80,260][i%6],i%3?undefined:vorher,i%2===1])
  }
  const t=performance.now(),a=faelle.map(args=>wall(...args)),u=performance.now()
  const b=faelle.map(args=>komplett.wall(...args))
  schnell+=u-t;linear+=performance.now()-u
  for(let i=0;i<b.length;i++){
   const id=q=>[q.d,q.body?.kind,q.body?.mat,q.body?.id,q.body?.x,q.body?.z]
   assert.deepEqual(id(a[i]),id(b[i]),m.id+' #'+i)
   zahl++
  }
 }
}
console.log('Identische Kontakte',zahl,'Index',Math.round(schnell),'ms · Vollsuche',Math.round(linear),'ms')

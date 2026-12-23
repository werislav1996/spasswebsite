// Spielstände aus V3 mit ihren Folgeeingaben. In V4 ausschliesslich
// über den öffentlichen Leser fortsetzen. Kein Versetzen von Figuren.
import assert from 'node:assert/strict'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {gzipSync,gunzipSync} from 'node:zlib'
const [v3,prefix,ordner,art]=process.argv.slice(2)
const lade=name=>import(pathToFileURL(resolve(v3,name+'.js')))
const {lesen}=await lade('swiss-lauf'),{step}=await lade('mission')
const s=lesen(readFileSync(prefix+'-start.json','utf8'))
assert(!s.sw.ride.flotte.find(v=>v.pave).pave.waffenVersion)
const folge=['','-boden'].flatMap(k=>JSON.parse(gunzipSync(readFileSync(prefix+k+'.json.gz'))))
const spuren=art==='flug'?{101:'kai',135:'see',157:'kurs',166:'drehung',173:'anflug',178:'werft',198:'tuer',257:'steg',301:'gang',342:'hof'}:
 {264:'blick',282:'unten'}
const ort=[]
mkdirSync(ordner,{recursive:true})
for(let j=0;j<=Math.max(...Object.keys(spuren).map(Number))*120;j++){
 if(j%120===0&&spuren[j/120]){
  const datei=join(ordner,spuren[j/120]),raw=JSON.stringify(s)
  assert(lesen(raw),datei)
  writeFileSync(datei+'-start.json',raw)
  const weiter=folge.slice(j,j+(art==='flug'?8:39)*120)
  writeFileSync(datei+'.json.gz',gzipSync(JSON.stringify(weiter)))
  console.log(datei,j/120,weiter.length,s.p.x.toFixed(1),s.p.y.toFixed(1),s.p.z.toFixed(1))
 }
 assert.equal(s.mode,'play')
 step(s,folge[j],1/120)
}

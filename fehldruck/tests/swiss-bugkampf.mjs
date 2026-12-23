// Lokaler Spielvergleich mit identischem unverändertem V3-Stand und
// identischer Eingabefolge in beiden Versionen. Hintergrund-KI bleibt aktiv.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {gzipSync} from 'node:zlib'
import {step} from '../mission.js'
import {lesen} from '../swiss-lauf.js'
import {clamp,dist,angle,face} from '../space.js'
import {fahrtBlick} from '../swiss-fahrt.js'
import {karte} from '../swiss-karte.js'
const [datei,v3,ziel]=process.argv.slice(2)
mkdirSync(ziel,{recursive:true})
const alt=name=>import(pathToFileURL(resolve(v3,name+'.js')))
const {step:frueher}=await alt('mission'),{lesen:altLaden}=await alt('swiss-lauf')
const dt=1/120
const a=altLaden(readFileSync(datei,'utf8'))
const heli=s=>s.sw.ride.flotte.find(w=>w.pave)
assert(!heli(a).pave.waffenVersion)
for(let j=Math.round(heli(a).pave.zeit*120);j<105*120;j++)frueher(a,{},dt)
const raw=JSON.stringify(a),s=lesen(raw),m=karte(s.op),folge=[],jetzt=[],vorher=[]
writeFileSync(join(ziel,'kampf-start.json'),raw)
const events=(s,liste,k)=>e=>{
 const p=heli(s).pave
 if(e.type==='shot'&&e.bord||e.type==='boom'||e.type==='paveton')
  liste.push({k,art:e.aktion||e.type,waffe:e.pave,nr:e.schuss,seite:e.seite,id:e.ziel||e.fahrzeug,
   mg:p.miniguns?.map(o=>o.spin),bereit:p.raketen.slice(),reserve:p.reserve})
}
for(let k=0;k<120*10;k++){
 const b=fahrtBlick(s,m),boot=s.sw.konvoi.find(w=>w.id==='swiss06/boot4')
 const vor=k<335,danach=k>659
 const h=vor?heli(s).yaw-.21+k*.00053:danach?heli(s).yaw+.12:face(b,boot)+.045
 const p=vor?-.26:danach?-.29:Math.atan2(boot.y+1-b.y,dist(b,boot))
 const i={dx:clamp(angle(h-s.p.yaw),-.023,.023),dy:clamp(p-s.p.pitch,-.021,.021),
  fire:k>=30&&k<300||k>=445&&k<1020,aim:k>=317&&k<689,
  alt:[92,206,505].includes(k),altHeld:k>=92&&k<98||k>=206&&k<289||k>=505&&k<566,
  paveModus:k===350,paveLaden:k===572}
 folge.push(i)
 step(s,{...i},dt,events(s,jetzt,k));frueher(a,{...i},dt,events(a,vorher,k))
}
writeFileSync(join(ziel,'kampf.json.gz'),gzipSync(JSON.stringify(folge)))
writeFileSync(join(ziel,'vergleich.json'),JSON.stringify({vorher,jetzt}))
for(const l of [vorher,jetzt])console.log(l.filter(q=>q.waffe!=='bugmg').map(q=>[q.k,q.art,q.id||q.waffe,q.bereit.join('/'),q.reserve]))
const starts=jetzt.filter(q=>q.art==='shot'&&q.waffe==='rakete')
assert.deepEqual(starts.filter(q=>!q.id).map(q=>q.k),[92,206,230,248,266])
assert(starts.some(q=>q.id==='swiss06/boot4'))
assert(jetzt.some(q=>q.art==='bereit'&&q.mg.every(x=>x>.9)))
assert(vorher.filter(q=>q.waffe==='rakete'&&q.art==='shot').length===3)

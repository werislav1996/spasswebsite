// W4, W5 und gekrümmte Flugstände für W8. Alle Spuren steuern das
// normale Visier per Mausdelta. Weder Träger noch Gegner werden versetzt.
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {step} from '../mission.js'
import {lesen} from '../swiss-lauf.js'
import {angle,face,dist,clamp,len} from '../space.js'
import {fahrtBlick} from '../swiss-fahrt.js'
import {karte} from '../swiss-karte.js'
const dt=1/120,ordner=process.argv[2],pfad=name=>join(ordner,name),m=karte('swiss06')
const luft=JSON.parse(gunzipSync(readFileSync(pfad('luft.json.gz'))))
const rp=(name,x)=>writeFileSync(pfad(name+'.json'),JSON.stringify(x))
const r=n=>+n.toFixed(4),belege={}
const hel=s=>s.sw.ride.flotte[0]
function aufnehmen(name,t,dauer,folge){
 const s=lesen(luft[t]),v=hel(s),a=v.pave,spur=[],starts=[],treffer=[],ereignisse=[]
 let lockHalb=false,kurve=false,doppelt=false,abweichung=0
 rp(name+'-start',s)
 for(let j=0;j<dauer*120;j++){
  const {ziel,versatz=0,...i}=folge(j,a)
  if(ziel){
   const b=fahrtBlick(s,m),z=typeof ziel==='string'?s.sw.konvoi.find(w=>w.id==='swiss06/'+ziel):ziel
   const h=face(b,z),p=Math.atan2(z.y+(z.id?1:0)-b.y,dist(b,z))
   i.dx=clamp(angle(h+versatz-s.p.yaw),-.026,.026);i.dy=clamp(p-s.p.pitch,-.022,.022)
  }
  spur.push(i)
  step(s,i,dt,e=>{
   if(e.type==='shot'&&e.pave==='rakete')starts.push([j,e.schuss,e.seite,e.ziel])
   if(e.type==='boom'&&e.pave==='rakete')treffer.push([j,e.schuss,e.fahrzeug||e.teil||e.mat,e.wasser,...['x','y','z'].map(k=>r(e.pos[k]))])
   if(e.type==='paveton')ereignisse.push([j,e.aktion,a.lock?.id])
  })
  const rak=s.sw.ride.flug.filter(q=>q.pave==='rakete')
  if(a.lock&&!lockHalb&&a.lock.fortschritt>.47&&a.lock.fortschritt<.53){
   const raw=JSON.stringify(s),q=lesen(raw)
   assert(q,'halbe Erfassung '+name)
   assert.equal(hel(q).pave.lock?.id,a.lock.id)
   lockHalb=true;rp(name+'-halb',s)
  }
  if(new Set(rak.map(q=>q.ziel)).size>1&&!doppelt){
   doppelt=true;assert(lesen(JSON.stringify(s)));rp(name+'-doppelt',s)
  }
  for(const q of rak){
   abweichung=Math.max(abweichung,len(q.richtung,q.ursprung))
   if(!q.ziel)assert.deepEqual(q.richtung,q.ursprung)
   if(q.bahn.length>5&&!kurve){
    const neu=lesen(JSON.stringify(s))
    assert(neu,'Kurve '+name+' '+j)
    assert.deepEqual(neu.sw.ride.flug,s.sw.ride.flug)
    kurve=true;rp(name+'-kurve',s)
   }
  }
  if(name==='w5-wechsel'&&j===164){assert(lesen(JSON.stringify(s)));rp('w8-wechsel',s)}
 }
 writeFileSync(pfad(name+'.json.gz'),gzipSync(JSON.stringify(spur)))
 const q={t,dauer,starts,treffer,ereignisse,lockHalb,kurve,doppelt,abweichung:r(abweichung)}
 belege[name]=q;console.log(name,JSON.stringify(q));rp(name+'-marken',q)
 return q
}
const probe=(name,...args)=>!process.argv[3]||name.includes(process.argv[3])?aufnehmen(name,...args):null
for(const lock of [false,true])probe(lock?'w4-lock':'w4-frei',108,3,j=>({
 ziel:'boot4',versatz:.045,paveModus:lock&&j===0,alt:j===130
}))
for(const [ziel,t] of [['boot4',108],['transportheli',157]])probe('w4-abbruch-'+ziel,t,3,j=>({
 ziel,versatz:j>158?.39:0,paveModus:j===0,alt:j===22,altHeld:j>=22
}))
probe('w5-zwei',156,6,j=>({ziel:j<150?'transportheli':'radpanzer',paveModus:j===0,alt:j===125||j===276}))
probe('w5-fels',108,4,j=>({ziel:{x:1367,y:15,z:107},alt:j===130}))
probe('w5-dach',164,4.5,j=>({ziel:{x:2174,y:15.25,z:379},alt:j===145}))
probe('w5-wasser',109,3,j=>({ziel:{x:1325,y:0,z:-24},alt:j===132}))
probe('w5-wechsel',182,4.5,j=>({ziel:{x:2318,y:0,z:248},alt:j===165}))
if(!process.argv[3])rp('w45',belege)

if(!process.argv[3]){
 const frei=belege['w4-frei'],lock=belege['w4-lock'],zwei=belege['w5-zwei']
 assert.equal(frei.abweichung,0);assert(frei.treffer[0][3])
 assert(lock.abweichung>.05&&lock.kurve&&lock.lockHalb)
 assert.equal(lock.treffer[0][2],'swiss06/boot4')
 for(const id of ['boot4','transportheli']){
  const q=belege['w4-abbruch-'+id]
  assert.equal(q.starts.length,0)
  assert(q.ereignisse.some(e=>e[1]==='erfasst'&&e[2]==='swiss06/'+id))
  assert(q.ereignisse.some(e=>e[1]==='verlust'&&e[2]==='swiss06/'+id))
 }
 assert(zwei.doppelt&&zwei.kurve&&zwei.treffer.length===2)
 assert.deepEqual(zwei.starts.map(e=>[e[1],e[3]]),zwei.treffer.map(e=>[e[1],e[2]]))
 assert(zwei.starts[1][0]<zwei.treffer[0][0])
 const fels=belege['w5-fels'].treffer[0],dach=belege['w5-dach'].treffer[0]
 assert(fels[2]==='sflug'&&fels[4]>1352&&fels[4]<1353&&fels[5]>10)
 assert(dach[2]==='sflug'&&Math.abs(dach[5]-15.275)<1e-4)
 assert(belege['w5-wasser'].treffer[0][3])
 const w=belege['w5-wechsel']
 assert(w.t+(w.starts[0][0]+1)/120<183.4&&w.t+(w.treffer[0][0]+1)/120>183.4)
 for(const q of Object.values(belege))assert.deepEqual(q.starts.map(e=>e[1]),q.treffer.map(e=>e[1]))
}

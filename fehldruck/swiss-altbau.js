// Die Umstellung betrifft ausschliesslich die geparste Kopie einer Sicherung
// vor Bauversion 2. Laufende Partien und der Karten-Cache bleiben unberührt.
import {startDienst,nachruesten} from './swiss-dienst.js'
import {stand,len} from './space.js'
import {sitz} from './swiss-fuhrpark.js'
import {untergrund} from './swiss-karte.js'

const ort=({x,y,z})=>({x,y,z})
const punkt=(p,m)=>p&&['x','y','z'].every((k,i)=>Number.isFinite(p[k])&&p[k]>=m.bounds[i][0]-4&&p[k]<=m.bounds[i][1]+4)
const tempo={'swiss10/hofbus':8,'swiss06/boot2':10,'swiss06/boot3':14,'swiss09/leitung':31,'swiss09/raupe1':12,'swiss09/R3':31}
const absatz=[
 ['Treppenkopf',-5,12,10.56],['Absatz 2',-5,8,24],['Treppenfenster',-12,8,24],
 ['Absatz 1',-12,4,10],['Treppenauge',-20,4,10],['Haustür',-20,0,24],
 ['EG · Briefkästen',-20,0,36],['Hofabsatz',18.63,6,33],['Wäschesteg',26,6,33],['Spielhof',26,0,56]
]
function sichern(s,m,p,spieler=false){
 const frei=q=>Math.abs(untergrund(m,q.x,q.z,q.y)-q.y)<.23&&stand(s,q.x,q.y,q.z,.34)
 if(frei(p))return true
 // Nur innerhalb desselben Höhenbands und der unmittelbaren Umgebung.
 for(let j=1;j<=8;j++)for(let i=0;i<16;i++){
  const a=i*Math.PI/8,x=p.x+.33*j*Math.sin(a),z=p.z+.33*j*Math.cos(a)
  const y=untergrund(m,x,z,p.y),q={x,y,z}
  if(Math.abs(y-p.y)<.24&&frei(q)&&!s.enemies.some(e=>e!==p&&e.hp&&!e.board&&len(e,q)<.74)&&
     (spieler||len(s.p,q)>.78)){Object.assign(p,q);return true}
 }
 if(spieler&&m.n===8&&p.y===10&&p.x>=-194&&p.x<=-165&&p.z>=-134&&p.z<=-112){
  const tresen=m.nodes.Schichtausgabe
  if(frei(tresen)&&!s.enemies.some(e=>e.hp&&len(e,tresen)<.77)){Object.assign(p,ort(tresen));return true}
 }
 if(spieler&&m.n===1){
  const ziel=absatz.map(([k,x,y,z])=>[k,len(p,{x,y,z})]).sort((a,b)=>a[1]-b[1])[0]
  const a=m.nodes[ziel[0]]
  if(ziel[1]<12&&a&&frei(a)){Object.assign(p,ort(a));return true}
 }
 return false
}
const tuer=()=>({open:0,ziel:0,used:false,art:'normal'})
export function vorUmbau(s,m){
 const q=s.sw
 if('bau' in q||'rollweg' in q||'freigabe' in q||!Array.isArray(q.doors)||!Array.isArray(s.enemies)||
    q.doors.length!==m.doors.length-(m.n===8?1:0)||!Array.isArray(q.konvoi)||!Array.isArray(q.ride?.flotte))return false
 if(m.n===8){
  // Neu ist nur der seitliche Zugang Fahrdienst. Schichtzimmer und
  // Unterkunft rücken gemeinsam auf, auch in gespeicherten Türwegen.
  q.doors.splice(4,0,tuer())
  for(const e of s.enemies)for(const p of e.route)if(p.door>=4)p.door++
 }
 for(const e of s.enemies)if(!e.sw||'dienst' in e.sw||!punkt(e,m)||!punkt(e.home,m)||!punkt(e.sw.blick,m)||
    e.sw.runde&&!punkt(e.sw.runde,m))return false
 q.bau=2;q.rollweg=0
 if(q.signal===1)q.sendestart=s.t
 const plan={...s,sw:{n:m.n,doors:m.doors.map(tuer)}}
 startDienst(plan,m,q.carry)
 if(s.enemies.length!==plan.enemies.length||q.konvoi.length!==plan.sw.konvoi.length)return false
 for(const [i,v] of q.konvoi.entries()){
  const neu=plan.sw.konvoi[i]
  if(v.id!==neu.id||v.tempo!==(tempo[v.id]??neu.tempo)||v.bleiben!==(['swiss03/kolonne','swiss06/boot3'].includes(v.id)||neu.bleiben||!!v.ausgewichen))return false
  v.tempo=neu.tempo;v.bleiben=neu.bleiben||!!v.ausgewichen
  // Ausgerückte Fahrzeuge behalten ihre tatsächliche Fahrt. Nur noch
  // wartende Besatzungen erhalten den neuen Anfahrtsweg vor der Abfahrt.
  if(v.zustand!=='bereit')continue
  if(!punkt(v,m)||!punkt(v.ursprung,m)||len(v,v.ursprung)>.01||!Array.isArray(v.kurs)||v.kurs.length>256||v.kurs.some(p=>!punkt(p,m)))return false
  for(const id of v.sitze){
   const e=s.enemies[id]
   if(!e||e.board!==v.id||len(e,sitz(v,e.seat))>.09)return false
  }
  Object.assign(v,ort(neu),{ursprung:neu.ursprung,kurs:neu.kurs,yaw:neu.yaw,turret:neu.turret})
  for(const id of v.sitze){const e=s.enemies[id];Object.assign(e,ort(sitz(v,e.seat)))}
 }
 if(m.n===10){
  const v=q.ride.flotte[0],alt={x:0,y:8,z:-3},neu=m.nodes.Fernstation
  if(v?.id!=='ac'||len(v,alt)>.01)return false
  for(const p of [v,v.sessel,v.einstieg,v.ausgang,q.seat==='ac'&&s.p])if(p){
   p.x+=neu.x-alt.x;p.z+=neu.z-alt.z
  }
 }
 for(const [i,e] of s.enemies.entries()){
  const post=plan.enemies[i]
  if(!e.board&&!e.angekommen&&!e.einsatz){
   if(m.n===1&&e.hp&&e.state==='patrol'&&['EG · Briefkästen','Waschküche'].includes(e.sw.herkunft)&&
      len(e,e.home)<3&&post.sw.herkunft===e.sw.herkunft)Object.assign(e,ort(post.home))
   e.home=ort(post.home);e.sw.blick=ort(post.sw.blick)
   e.sw.runde=post.sw.runde&&ort(post.sw.runde)
  }
 }
 if(!nachruesten(s,m))return false
 if(!q.seat&&!s.transit&&!s.p.motion&&!sichern(s,m,s.p,true))return false
 for(const e of s.enemies)if(e.hp&&!e.board&&!e.escaped&&!sichern(s,m,e)){
  // Noch am Dienstort und abseits des Spielers. Keine Rückversetzung
  // laufender Verfolger an ihren Ausgangspunkt.
  if(e.state!=='patrol'||len(e,e.home)>15||len(s.p,e.home)<2||!stand(s,e.home.x,e.home.y,e.home.z))return false
  Object.assign(e,ort(e.home))
 }
 return true
}

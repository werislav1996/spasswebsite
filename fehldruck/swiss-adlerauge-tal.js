// Alle Talpersonen sind reguläre Dienstposten. Die neue Zustandsmaschine
// bewegt dieselben Personen auf ihren Werkswegen, auch bei abgewandter Kamera.
import {einsatzbereit} from './impact-pose.js'
import {len,face,clear,angle,clamp,eyes} from './space.js'
import {sitz} from './swiss-fuhrpark.js'
import {fahrzeuge,meldung} from './swiss-adlerauge-fahrzeuge.js'
import {antritt,ort,kurse} from './swiss-adlerauge-talplan.js'
import {ersteBahn,bahnSchritt,signale,uhr,ende,portal,alleAnBord,reisephase} from './swiss-adlerauge-zug.js'
export {talKoerper,talAbfangen,talGefahr} from './swiss-adlerauge-fahrzeuge.js'
const posten=new Map([[10,0],[11,0],[15,1],[16,1],[32,2],[33,2]])
const west=[[-68,-96,16],[-68,-80],[-68,-74],[-66,-71.2]]
const steg=[[-12,-91,10],[-12,-80,4.8],[-12,-70,4.8],[-5,-70],[-5,-71.25]]
const pforte=[[65,-67.9],[63,-67.9],[60,-69.4]]
const ost=[[51,-110,10],[50,-101,10],[60,-101,15],[61,-98,15]]
const wege={
 10:[...west,[-39,-70.8],[-35.62,-70.32]],
 11:[...west,[-38.4,-72.1],[-34.38,-71.68]],
 12:[...west.slice(0,2),[-70,-77.2],[-70,-71]],
 13:[...west.slice(0,2),[-65,-79.7],[-59,-79.7]],
 14:[[-60,-100,16]],15:[...steg,[-16.4,-71.3]],16:[...steg,[-15.1,-72.68],[-17.6,-72.68]],
 17:[[-9,-113,21],[-6,-113,21],[3,-110,21]],
 25:[[-72,-82],[-71,-76],[-69,-73],[-62,-70.6]],
 26:[[-73,-83],[-71,-79],[-70,-73],[-65,-72]],
 27:[[-78,-82],[-76,-80]],
 29:[...ost.slice(0,1),[45,-102,10],[38,-95,10]],
 30:[...ost.slice(0,1),[55,-108,10],[58,-104,10]],
 31:ost,
 32:[...pforte,[52,-70],[48.62,-70.32]],33:[...pforte,[56,-71.7],[47.38,-71.68]],
 34:[...pforte,[58,-70]],35:[...pforte.slice(0,2),[61,-66.7]],
 dach:[[3,-113,21],[13,-113,21],[13,-107,21],[16,-107,21]]
}
for(const k of Object.keys(wege))wege[k]=wege[k].map(ort)
const pos=({x,y,z})=>({x,y,z})
function fahrt(s,e,q){
 if(e.id===14)return q.gesichert
 if(e.id===17)return q.x>=-39
 if(e.id>=32)return q.pforte>=1&&q.x>=4+(e.id-32)*.98
 if(e.id>=24)return e.ausstieg!=null
 if(e.id>=15)return q.x>=-37+(e.id-15)*1.12
 return q.galerie>=1&&q.zeit>1.22+(e.id-10)*1.12
}
function auftrag(s,e,q,dt,quellen,perron){
 const id=e.id
 e.schaltet=false
 if(!e.hp||e.escaped||e.board||e.ko||e.resigned||e.stun>s.t||e.burn||e.impact?.posture&&e.impact.posture!=='stand'||!einsatzbereit(e)){
  e.walk=0;return
 }
 if(!fahrt(s,e,q))return
 if(id===17&&e.wechsel&&!e.umgesetzt){
  e.umgesetzt=true;e.stellung=false;e.talweg=0
 }
 const weg=wege[e.umgesetzt?'dach':id]
 if(!weg)return
 const ortsnummer=posten.get(id)
 const zurueck=(q.gesichert||ortsnummer!=null&&q.phase>ortsnummer)&&id!==14
 const ziel=zurueck?(e.talweg>0?weg[e.talweg-1]:e.home):weg[e.talweg]
 if(ziel){
  const d=len(e,ziel),tempo=2.36+id%3*.12,schritt=Math.min(d,tempo*dt)
  if(d>.001){
   e.yaw+=clamp(angle(face(e,ziel)-e.yaw),-dt*5.8,dt*5.8)
   for(const k of ['x','y','z'])e[k]+=(ziel[k]-e[k])*schritt/d
   e.walk=tempo;e.phase+=3.76*schritt;e.stellung=false
  }else e.walk=0
  if(d<=schritt+.0001)e.talweg=zurueck?Math.max(0,e.talweg-1):e.talweg+1
  return
 }
 e.walk=0
 if(id===17||id===31){
  if(!e.stellung)e.yaw=face(e,{x:id===31?14:0,z:0})
  e.stellung=true
 }
 if(e.disarmed||e.reload>s.t||e.wind||e.vy)return
 if(!q.phase&&[12,13,25,26].includes(id))perron.push(id)
 if(ortsnummer!==q.phase)return
 const p=signale[ortsnummer],zielpunkt={...p,y:p.y+1.32,z:p.z+(e.z<p.z?-.28:.28)}
 if(len(e,p)>1.03||!clear(s,eyes(e),zielpunkt))return
 const delta=angle(face(e,p)-e.yaw)
 e.yaw+=clamp(delta,-dt*4.2,dt*4.2)
 if(Math.abs(delta)>.13)return
 e.schaltet=true;quellen.push(id)
}
export function talStart(s){
 const {sw}=s
 sw.adlerauge.zug=ersteBahn()
 for(const v of sw.konvoi){v.treffer=0;v.angriff=false;v.abbruch=false}
 for(const e of s.enemies.slice(10)){
  e.talweg=0;e.stellung=e.id===14;e.schaltet=false
  if(!antritt[e.id])continue
  Object.assign(e,ort(antritt[e.id]))
  const ziel=e.id===14?{x:-48,y:8,z:-75}:wege[e.id][0]
  e.home=pos(e);e.sw.blick=pos(ziel);e.yaw=face(e,ziel);e.walk=0
 }
}
export function talSchritt(s,dt,emit=()=>{}){
 const q=s.sw.adlerauge.zug
 if(s.mode!=='play'||s.sw.phase<3||q.verloren)return
 fahrzeuge(s,dt,emit)
 if(q.x>4)meldung(s,3,emit,'Pförtnerraum · Angriff auf den Torantrieb')
 const r=s.sw.reserve[2]
 if(r?.status==='bestellt'&&q.pforte===1){r.status='vor Ort';r.ankunft=s.t}
 const quellen=s.sw.konvoi.filter(v=>v.angriff).map(v=>v.id)
 const perron=[]
 for(let i=10;i<s.enemies.length;i++)auftrag(s,s.enemies[i],q,dt,quellen,perron)
 bahnSchritt(s,dt,quellen,emit,perron)
}
const bereich=(x,l,r)=>Number.isFinite(x)&&x>=l&&x<=r
export function pruefeTal(s){
 const q=s.sw?.adlerauge?.zug
 if(!q||!bereich(q.x,-42,ende)||!bereich(q.v,0,1.85)||!bereich(q.zeit,0,1e8)||
  !bereich(q.fahrt,0,ende+42)||Math.abs(q.fahrt-42-q.x)>.0001||
  ![q.tuer,q.tor,q.galerie,q.pforte].every(x=>bereich(x,0,1))||
  !Array.isArray(q.passagiere)||q.passagiere.length!==8||q.passagiere.some(u=>!bereich(u,0,1))||
  !Array.isArray(q.personen)||q.personen.length!==8||q.personen.some((p,i)=>!p||p.id!==i||p.wagen!==i%2||
   p.status!==reisephase(q,i)&&(p.status!=='tot'||!q.zeit||!q.passagiere[i])||
   !bereich(p.deckung,0,1.85)||p.deckung>0&&(q.angriff?.art!=='perron'||q.angriff.ziel!==i))||
  !q.personen.some(p=>p.status!=='tot')||!Array.isArray(q.schutz)||q.schutz.length!==2||
  !q.schutz.every(w=>Number.isInteger(w)&&bereich(w,0,2))||!bereich(q.nachladen,0,q.zeit+1.96)||
  q.tuer<1&&!alleAnBord(q)||q.tuer>0&&q.x>-42||
  q.phase!==(q.x>=portal?3:q.x>=-17?2:q.x>=-35?1:0)||
  q.x>=portal&&q.x<ende&&q.tor!==1||q.gesichert!==(q.x===ende&&q.tor===0)||
  q.verloren!==false||q.pfiff!==(q.gesichert?2:q.zeit?1:0)||
  s.sw.phase<3&&q.zeit||q.gesichert!==(s.sw.phase===6)||s.sw.phase===3&&q.phase>0||
  s.sw.phase>=4&&!q.phase||s.sw.phase===5&&q.x<4)return false
 if(q.angriff!==null){
  const a=q.angriff
  if(!a||q.gesichert||!bereich(a.ab,9,q.zeit)||!bereich(a.bis,q.zeit,a.ab+11.01)||
   (a.art==='perron'?(![12,13,25,26].includes(a.quelle)||q.personen[a.ziel]?.status!=='unterwegs'):
    ![0,1].includes(a.ziel)||!q.alarm?.quellen.includes(a.quelle)||
    a.art!==(typeof a.quelle==='string'?'geschuetz':'ladung')))return false
 }
 const ids=new Set()
 if(!Array.isArray(s.sw.konvoi)||s.sw.konvoi.length!==5||s.enemies?.length!==36)return false
 for(const v of s.sw.konvoi){
  if(!v||!Object.hasOwn(kurse,v.id?.slice(8))||ids.has(v.id)||!Number.isInteger(v.treffer)||
    !bereich(v.treffer,0,v.kind==='apc'?3:2)||typeof v.abbruch!=='boolean'||typeof v.angriff!=='boolean'||
    v.defekt&&(!v.abbruch||v.hp!==0)||v.abbruch&&v.angriff||v.angriff&&v.zustand!=='Posten'||
    v.ausstieg&&(!v.sitze.includes(v.ausstieg.figur)||v.ausstieg.figur===v.sitze[0])||
    v.salvo!=null&&!bereich(v.salvo,0,s.t+1.71))return false
  ids.add(v.id)
  for(const [j,id] of v.sitze.entries()){
   const e=s.enemies[id]
   if(!e||e.board&&(e.board!==v.id||e.seat!==j||e.ausstieg!=null||
     v.ausstieg?.figur!==id&&len(e,sitz(v,j))>.09)||
     !e.board&&(j===0||v.bleiben||e.seat!=null||e.hp>0&&!bereich(e.ausstieg,0,s.t+.01)))return false
  }
 }
 for(const e of s.enemies.slice(10)){
  if(!Number.isInteger(e.talweg)||!bereich(e.talweg,0,wege[e.umgesetzt?'dach':e.id]?.length??0)||
    e.umgesetzt!=null&&(e.umgesetzt!==true||e.id!==17)||typeof e.stellung!=='boolean'||typeof e.schaltet!=='boolean'||
    e.board&&(e.stellung||e.talweg||e.schaltet)||e.schaltet&&posten.get(e.id)!==q.phase)return false
 }
 if(q.alarm!==null){
  const a=q.alarm
  if(!a||a.ort!==signale[q.phase]?.ort||!bereich(a.rest,0,uhr(s))||
    !Array.isArray(a.quellen)||!a.quellen.length||new Set(a.quellen).size!==a.quellen.length||
    a.quellen.some(id=>typeof id==='string'?!s.sw.konvoi.some(v=>v.id===id&&v.angriff&&v.hp>0):
     posten.get(id)!==q.phase||!s.enemies[id]?.schaltet||s.enemies[id].hp<=0))return false
 }
 return true
}

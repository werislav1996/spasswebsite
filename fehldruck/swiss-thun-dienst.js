// Zusätzliche Posten erst nach den alten Dienst- und Reserveplätzen einreihen.
// Die Fahrzeuge rollen aus den Seitenbuchten, die Fahrspur bleibt auch
// bei einem Totalschaden passierbar.
import {add,clear,dist,face,len,sound,smokeFree,vec,wall} from './space.js'
import {aufFahrzeug,eigeneFahrt,panzerTreffer} from './swiss-fuhrpark.js'

const punkt=(x,z)=>({x,y:6,z})
const wagen=(id,kind,phase,ort,blick,x,z,X,Z)=>({
 ort,blick,phase,arbeit:'Gegenstoss · '+ort,rollen:['watch','heavy'],
 fahrzeug:{kind,id,anlass:'werk',über:[],bleiben:true,passkurs:[punkt(x,z),punkt(X,Z)]}
})
const rohr=(phase,ort,blick,x,z)=>({
 ort,blick,phase,arbeit:'Panzerabwehr · '+ort,rollen:['heavy'],gerät:'werfer',
 stelle:punkt(x,z),deckung:punkt(x,z),los:0
})
export const werkposten=[
 wagen('querstand','apc',3,'Bahnquerung','Werkring',531,-24,510,-28),
 wagen('waschhof','tank',4,'Waschplatz','Messstrecke',389,210,364,207),
 wagen('container','apc',4,'Ostring','Werkring',600,-270,570,-266),
 wagen('bruecke','tank',4,'Brückenkurve','Ostring',902,-213,873,-216),
 wagen('lieferung','apc',5,'Liefergasse','Brückenkurve',1103,-139,1080,-140),
 wagen('hofreserve','apc',4,'Innenhof','Westtor',860,89,828,93),
 wagen('allee','tank',5,'Werkallee','Innenhof',1032,134,1000,134),
 wagen('glaswache','apc',5,'Glasdach','Werkallee',1212,14,1195,14),
 rohr(3,'Messstrecke','Hallentor',190,36),
 rohr(3,'Bahnquerung','Werkring',532,-60),
 rohr(4,'Waschplatz','Messstrecke',390,171),
 rohr(4,'Ostring','Werkring',590,-232),
 rohr(4,'Brückenkurve','Ostring',889,-250),
 rohr(4,'Innenhof','Westtor',846,135),
 rohr(5,'Liefergasse','Brückenkurve',1102,-116),
 rohr(5,'Werkallee','Innenhof',1016,107),
 rohr(5,'Glasdach','Werkallee',1181,16)
]
export function einruecken(s,w){
 if(s.sw.belegt!=='tank'||s.sw.seat!=='tank')return false
 const p=s.p
 if(w.id==='swiss11/querstand'&&(p.x<390||p.z< -72||p.z>15)||w.id==='swiss11/lieferung'&&p.z> -70)return false
 if(w.id==='swiss11/waschhof'&&p.z<75)return false
 if(w.id==='swiss11/allee'&&p.z<55)return false
 if(w.id==='swiss11/hofreserve')return dist(p,w)<118&&p.z>45
 if(w.id==='swiss11/glaswache')return dist(p,w)<154
 return dist(p,w)<218
}
const reichweite=125,tempo=77
export const rohrposten=s=>s.enemies.filter(e=>e?.sw?.gerät==='werfer')
export function werkGueltig(s){
 const a=s.sw.werk,t=s.t
 if(!a||a.version!==1||s.sw.n!==11||!Array.isArray(s.enemies)||!Number.isInteger(a.funk)||a.funk<0||a.funk>255)return false
 const leute=rohrposten(s),ids=new Set(leute.map(e=>e.id))
 if(leute.length!==werkposten.filter(q=>q.gerät==='werfer').length)return false
 for(const e of leute)if(e.sw.rohrLeer!==undefined&&e.sw.rohrLeer!==true)return false
 if(!Array.isArray(a.ziel)||!Array.isArray(a.flug)||a.ziel.length+a.flug.length>ids.size)return false
 for(const q of a.ziel)if(!ids.delete(q?.id)||s.enemies[q.id].sw.rohrLeer||!Number.isFinite(q.bis)||q.bis<t-.03||q.bis>t+2.1)return false
 for(const q of a.flug){
  if(!ids.delete(q?.id)||!s.enemies[q.id].sw.rohrLeer||!q.dir||![q.x,q.y,q.z,q.dir.x,q.dir.y,q.dir.z,q.weg].every(Number.isFinite)||
   Math.abs(Math.hypot(q.dir.x,q.dir.y,q.dir.z)-1)>1e-6||q.weg<0||q.weg>reichweite+35||
   !s.enemies[q.id]?.home||len(q,s.enemies[q.id].home)>q.weg+5)return false
 }
 return true
}
function anflug(s,a,v,dt,emit){
 for(let j=a.flug.length-1;j>=0;j--){
  const q=a.flug[j],d=tempo*dt,h=wall(s,q,q.dir,d)
  const treffer=v?.hp?aufFahrzeug(v,q,q.dir,h.d):Infinity
  if(treffer<h.d||h.body){
   const pos=treffer<h.d?add(q,q.dir,treffer):h.at
   if(treffer<h.d)panzerTreffer(s,v,s.difficulty==='hard'?54:s.difficulty==='easy'?30:42,q.dir,emit)
   emit({type:'boom',pos,klasse:2,ball:1.5,mat:h.body?.mat||'metal'})
   sound(emit,'explode',pos,{klasse:2,ball:1.5})
  }else if(q.weg+d<=reichweite+35){
   Object.assign(q,add(q,q.dir,d));q.weg+=d
   continue
  }
  a.flug.splice(j,1)
 }
}
function werkfunk(s,v,emit){
 const a=s.sw.werk,{x,z}=v
 function ruf(bit,text){
  if(a.funk&bit)return
  a.funk|=bit
  sound(emit,'radio')
  emit({type:'hint',text:'Funk · '+text,duration:3.25})
 }
 if(s.sw.passed.tank)ruf(128,'Glasdach erreicht. Bremsen und aussteigen.')
 else if(x>1040)ruf(64,'Verstärkung am Glasdach. Danach zu Fuss weiter.')
 else if(z< -72){
  if(x>638)ruf(32,'Kampfpanzer an der Brückenkurve.')
  else ruf(16,'Ostring. Achtung, Werfer am Containerweg!')
 }else if(x>653)ruf(8,'Gegenangriff im Innenhof. Beide Flanken prüfen!')
 else if(z>70)ruf(4,'Panzer am Waschplatz. Die Zufahrt ist gedeckt.')
 else if(x>381)ruf(2,'Hinterhalt an der Bahnquerung. Deckung an der Röhre.')
 else if(x>107)ruf(1,'Rote Doppelwinkel markieren Raketenwerfer.')
}
// Fester Vorhalt ab Abschuss. Ein Lenkeinschlag oder eine Vollbremsung
// kann der Rakete ausweichen. Deckung unterbricht schon die Zielaufnahme.
export function werkSchritt(s,dt,emit){
 const a=s.sw.werk,v=eigeneFahrt(s)
 anflug(s,a,v,dt,emit)
 if(!v||v.state!=='fahrt'||!v.hp){a.ziel.length=0;return}
 werkfunk(s,v,emit)
 for(const e of s.enemies){
  if(e.sw.gerät!=='werfer'||e.sw.rohrLeer)continue
  const j=a.ziel.findIndex(q=>q.id===e.id),d=dist(e,v)
  const bereit=e.hp&&!e.ko&&!e.disarmed&&!e.resigned&&!e.burn&&!(e.stun>s.t)&&d>19&&d<reichweite
  const start={x:e.x,y:e.y+1.36-(e.duck||0),z:e.z}
  const ziel={x:v.x,y:v.y+1.29,z:v.z}
  if(!bereit||!clear(s,start,ziel)||!smokeFree(s,start,ziel)){
   if(j>=0)a.ziel.splice(j,1)
   continue
  }
  e.yaw=face(e,v)
  if(j<0){
   a.ziel.push({id:e.id,bis:s.t+(s.difficulty==='hard'?1.18:s.difficulty==='easy'?1.94:1.54)})
   sound(emit,'heavyWarn',start,'rocket')
  }else if(s.t>=a.ziel[j].bis){
   const p=add(ziel,vec(v.yaw),v.speed*d/tempo)
   const dir=vec(face(start,p),Math.atan2(p.y-start.y,dist(start,p)))
   a.ziel.splice(j,1)
   a.flug.push({...start,id:e.id,dir,weg:0})
   e.sw.rohrLeer=true
   sound(emit,'raketenstart',start)
  }
 }
}

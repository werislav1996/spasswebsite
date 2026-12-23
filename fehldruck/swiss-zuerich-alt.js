import {karte,untergrund} from './swiss-karte.js'
import {startDienst} from './swiss-dienst.js'
import {len,stand} from './space.js'

const ort=({x,y,z})=>({x,y,z})
// Alte Endpunkte einschliesslich der an den Fassaden beschnittenen Rampe.
// Der Anteil des Weges bleibt innerhalb desselben Abschnitts erhalten.
const altwege=[
 [32,182,4,55,226,10,2,'Südtrottoir','Hofdurchfahrt','Hallentor','Werkplatz'],
 [55,226,10,110,252,10,3,'Werkplatz','Gewerbehof'],
 [124.5,250.432432,10,171.5,245.351351,4,3,'Gewerbehof','Anlieferung','Torstütze'],
 [-49.2,146,0,-49.2,168,4,1.25,'Garagentreppe','Treppenaustritt'],
 [-49.2,168,4,-57,172,4,1.45,'Parkausgang','Garagenrampe'],
 [-57,145,0,-57,172,4,5.5,'Tiefgarage','Rampenkopf']
]
function anschluss(m,p){
 const N=m.nodes
 if(p.y>=9.75&&p.y<=12.5&&(
  p.x>=95.5&&p.x<=124.5&&p.z>=244&&p.z<=260||
  p.x>=106&&p.x<=114&&p.z>=259.9&&p.z<=276.5))return N.Gewerbehof
 for(const [x,z,y,X,Z,Y,r,...namen] of altwege){
  const dx=X-x,dz=Z-z,u=Math.min(1,Math.max(0,((p.x-x)*dx+(p.z-z)*dz)/(dx*dx+dz*dz)))
  if(Math.hypot(p.x-x-u*dx,p.z-z-u*dz)>r+.04||Math.abs(p.y-y-u*(Y-y))>.26+(p.ground===false?2:0))continue
  // Die Fahrspur wurde um die Länge des oberen Austritts gekürzt.
  if(namen[0]==='Tiefgarage')return {x:p.x,y:4*u,z:145+26.4*u}
  const v=u*(namen.length-1),i=Math.min(namen.length-2,Math.floor(v)),a=N[namen[i]],b=N[namen[i+1]]
  return {x:a.x+(b.x-a.x)*(v-i),y:a.y+(b.y-a.y)*(v-i),z:a.z+(b.z-a.z)*(v-i)}
 }
}
function sichern(s,m,p,ziel){
 const frei=(x,z)=>{
  const y=untergrund(m,x,z,ziel.y+.12)
  if(Math.abs(y-ziel.y)>.36||!stand(s,x,y,z,.34,1.77))return false
  const q={x,y,z}
  if(p!==s.p&&len(q,s.p)<.78||s.enemies.some(e=>e!==p&&e.hp&&!e.board&&!e.escaped&&len(e,q)<.78))return false
  Object.assign(p,q)
  if(p===s.p){p.vy=0;p.ground=true}
  return true
 }
 if(frei(ziel.x,ziel.z))return true
 for(let j=1;j<=22;j++)for(let k=0;k<16;k++){
  const a=k*Math.PI/8
  if(frei(ziel.x+j*.27*Math.cos(a),ziel.z+j*.27*Math.sin(a)))return true
 }
 return false
}

// Auf der bisherigen Fahrgasse darf ein alter Spielstand nicht zwischen
// Hinterachse und Verladerampe starten. Laufzettel ändern sich einmalig,
// der Dienst kehrt aus einem laufenden Gefecht selbständig zur Arbeit zurück.
function nachtschicht(s,m,plan){
 const q=s.sw
 if(q.nachtwerk!==undefined)return q.nachtwerk===1
 if(!Array.isArray(s.enemies)||!s.p)return false
 if(!plan){
  plan={...s,sw:{n:1,bau:2,doors:q.doors}}
  startDienst(plan,m,[])
 }
 for(const id of [23,24,25,26,27,28,29,30,31]){
  const e=s.enemies[id],neu=plan.enemies[id]
  if(!e?.sw||!e.sw.dienst||!e.home)return false
  if(id===25&&q.besetzung===2&&e.sw.herkunft==='Drucksaal'){
   if(e.sw.arbeit!=='Papierrollen prüfen')return false
   e.sw.herkunft=neu.sw.herkunft;e.sw.arbeit=neu.sw.arbeit
  }
  e.home=ort(neu.home)
  e.sw.blick=ort(neu.sw.blick)
  if(![24,25,26,30].includes(id))continue
  if(q.besetzung===2||[25,26].includes(id))e.sw.runde=neu.sw.runde
  e.sw.gerät=neu.sw.gerät
  Object.assign(e.sw.dienst,{pose:neu.sw.dienst.pose,index:0,richtung:1,halt:0})
  if(e.state==='patrol'&&!e.einsatz){e.route=[];e.think=0}
 }
 for(const p of [s.p,...s.enemies]){
  if(p.board||p.escaped||!p.hp||p.motion||p.ground===false)continue
  if(!m.solids.some(b=>(b.nacht||b.zuerich==='glas')&&p.x>b.left-.34&&p.x<b.right+.34&&
     p.z>b.back-.34&&p.z<b.front+.34&&p.y<b.high&&p.y+1.77>b.low))continue
  if(!stand(s,p.x,p.y,p.z,.34)&&!sichern(s,m,p,ort(p)))return false
 }
 q.nachtwerk=1
 return true
}
// Bereits eingerichtete Nachtstände behalten sämtliche Indizes. Prüfen
// nur an statischen Einbauten, damit eine zufällig vorbeifahrende Tram
// oder ein gerade schliessender Türflügel keinen alten Stand verschiebt.
export function nachtplan(s,m){
 const q=s.sw
 if(q.n!==1)return q.nachtplan===undefined
 if(q.nachtplan!==undefined)return q.nachtplan===1
 const fest=b=>b.druckwerk||b.nacht||b.wohnbau||b.marktbau
 for(const p of [s.p,...s.enemies]){
  if(p.board||p.escaped||!p.hp||p.motion||p.ground===false)continue
  if(stand(s,p.x,p.y,p.z,p===s.p?.33:.32,1.77,b=>!fest(b)))continue
  const treppe=m.nodes.Garagentreppe
  const aufLauf=Math.abs(p.x-treppe.x)<=1.29&&p.z>=treppe.z&&p.z<=m.nodes.Treppenaustritt.z
  const ziel=aufLauf?{x:treppe.x,y:p.y,z:p.z}:ort(p)
  if(!sichern(s,m,p,ziel))return false
  if(p!==s.p){p.route=[];p.think=0}
 }
 q.nachtplan=1
 return true
}
// Nur die geparste Altkopie verändern. Messreihen, HP, Kennungen, laufende
// Gefechte, Reserven und verbrauchte Munition gehören weiterhin zum Spielstand.
export function zuerichAlt(s){
 if(s.op!=='swiss01')return true
 if(s.sw.quartier!==undefined)return s.sw.quartier===1&&nachtschicht(s,karte(s.op))
 const m=karte(s.op),q=s.sw
 if(q.auftakt!==undefined||!Array.isArray(s.enemies)||!Array.isArray(q.doors)||q.doors.length!==m.doors.length)return false
 // Das alte Dispositionsblatt ist ausgebaut. Die gleich nummerierte
 // Personalpforte ist anfangs zu und übernimmt keinen fremden Türgriff.
 const tuer=m.nodes.Seiteneingang.door
 if(!q.doors[tuer]||![0,1].includes(q.doors[tuer].ziel)||!Number.isFinite(q.doors[tuer].open)||
    q.doors[tuer].open<0||q.doors[tuer].open>1)return false
 q.doors[tuer].open=q.doors[tuer].ziel=0
 const plan={...s,sw:{n:1,bau:2,doors:q.doors}}
 startDienst(plan,m,[])
 const ziel=anschluss(m,s.p)
 if(ziel&&!sichern(s,m,s.p,ziel))return false
 for(const e of s.enemies){
  const alt=anschluss(m,e),vorher=ort(e)
  const wechsel=[21,22,26,27].includes(e.id)
  if(wechsel){
   const posten=plan.enemies[e.id],bucht=e.id<23
   if(e.sw.herkunft!==(bucht?'Redaktion':'Pressesteg')||e.sw.arbeit!==(bucht?'Seitenabzüge lesen':'Redaktion bewachen'))return false
   e.home=ort(posten.home)
   Object.assign(e.sw,{herkunft:posten.sw.herkunft,blick:posten.sw.blick,runde:posten.sw.runde,
    arbeit:e.id===26&&q.besetzung!==2?'Versand sichern':posten.sw.arbeit})
   if(alt&&e.state==='patrol'&&!e.einsatz){
    Object.assign(e,{yaw:posten.yaw})
    if(!sichern(s,m,e,e.home))return false
   }else if(alt&&!sichern(s,m,e,alt))return false
  }else if(alt&&!e.board&&!sichern(s,m,e,alt))return false
  if(wechsel||alt||e.route.some(p=>p.door===tuer||anschluss(m,p))){e.route=[];e.think=0}
  // Auch eine bereits fallengelassene Waffe gehört zum alten Ort. Rest,
  // Herkunft und Tauschzustand bleiben am selben Waffenobjekt erhalten.
  for(const p of [e.drop,e.sideDrop]){
   if(!p)continue
   if(alt&&len(vorher,p)<2.5){
    for(const k of ['x','y','z'])p[k]+=e[k]-vorher[k]
   }else{
    const anschlussort=anschluss(m,p)
    if(anschlussort)Object.assign(p,ort(anschlussort),{y:anschlussort.y+(p.gun.id==='lmg'?.082:.061)})
   }
  }
  for(const k of ['klinke','durchlass'])if(e[k]?.id===tuer)delete e[k]
  if(e.spur?.durchgang?.id===tuer)delete e.spur.durchgang
  for(const p of [e.goal,e.zugang,e.spur?.hinweis,e.spur?.meldung,e.spur?.sicht,e.spur?.geraeusch,e.spur?.suche?.ziel]){
   const neu=p&&anschluss(m,p)
   if(neu)Object.assign(p,ort(neu))
  }
 }
 // Ein zugestellter alter Stand direkt neben einem neuen Möbel oder einer
 // Zarge bleibt auf seiner Etage und in der unmittelbaren Umgebung.
 if(q.bau===2)for(const p of [s.p,...s.enemies]){
  if(p.board||p.escaped||!p.hp||p.motion||p.ground===false)continue
  if(stand(s,p.x,p.y,p.z,p===s.p?.33:.32))continue
  if(!sichern(s,m,p,ort(p)))return false
 }
 s.sw.quartier=1
 return nachtschicht(s,m,plan)
}

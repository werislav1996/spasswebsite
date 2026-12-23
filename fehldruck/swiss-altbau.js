// Die Umstellung betrifft ausschliesslich die geparste Kopie einer Sicherung
// vor Bauversion 2. Laufende Partien und der Karten-Cache bleiben unberührt.
import {startDienst,nachruesten} from './swiss-dienst.js'
import {stand,len,dist} from './space.js'
import {sitz,achse,ausstieg} from './swiss-fuhrpark.js'
import {untergrund} from './swiss-karte.js'

const ort=({x,y,z})=>({x,y,z})
const punkt=(p,m)=>p&&['x','y','z'].every((k,i)=>Number.isFinite(p[k])&&p[k]>=m.bounds[i][0]-4&&p[k]<=m.bounds[i][1]+4)
const tempo={
 'swiss03/verfolger':21,'swiss03/kolonne':22,'swiss03/vorhut':16,'swiss03/R1':23,
 'swiss10/hofbus':8,'swiss06/boot2':10,'swiss06/boot3':14,'swiss09/leitung':31,'swiss09/raupe1':12,'swiss09/R3':31
}
const absatz=[
 ['Treppenkopf',-5,12,10.56],['Absatz 2',-5,8,24],['Treppenfenster',-12,8,24],
 ['Absatz 1',-12,4,10],['Treppenauge',-20,4,10],['Haustür',-20,0,24],
 ['EG · Briefkästen',-20,0,36],['Hofabsatz',18.63,6,33],['Wäschesteg',26,6,33],['Spielhof',26,0,56]
]
function sichern(s,m,p,spieler=false,ausbau=false){
 const frei=q=>Math.abs(untergrund(m,q.x,q.z,q.y)-q.y)<.23&&stand(s,q.x,q.y,q.z,.34)
 if(frei(p))return true
 // Nur innerhalb desselben Höhenbands und der unmittelbaren Umgebung.
 for(let j=1;j<=(ausbau?16:8);j++)for(let i=0;i<16;i++){
  const a=i*Math.PI/8,x=p.x+.33*j*Math.sin(a),z=p.z+.33*j*Math.cos(a)
  const y=untergrund(m,x,z,p.y),q={x,y,z}
  if(Math.abs(y-p.y)<.24&&frei(q)&&!s.enemies.some(e=>e!==p&&e.hp&&!e.board&&len(e,q)<.74)&&
     (spieler||len(s.p,q)>.78)){Object.assign(p,q);return true}
 }
 if(ausbau)return false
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
// Vor Bauversion 2 lagen vier Durchgänge des Rasthofs noch neben der
// heutigen Türmitte. Nur den nachweislich alten Wegpunkt derselben Tür
// übernehmen. Sonstige Koordinaten prüft weiterhin validSwissDienst.
const alteTueren={0:[2743.5,0],4:[2746.5,12.75],6:[2734.5,16.5],7:[2743.5,16.5]}
function mittelland(e,m){
 for(const p of e.route){
  if(!Number.isInteger(p.door)||!Object.hasOwn(alteTueren,p.door))continue
  const [x,z]=alteTueren[p.door],d=m.doors[p.door]
  if(p.x===x&&p.z===z&&p.y===0)Object.assign(p,{x:d.x,y:d.y-d.h/2,z:d.z})
 }
 // Die Strasse liegt am Portal zwei Meter und an der Ausfahrt einen
 // Meter höher. Auch alarmierte Posten behalten ihren Standort in X/Z.
 const k=e.sw.herkunft
 if(e.hp&&!e.board&&(k==='Tunnelportal'||k==='Ausfahrt')&&dist(e,m.nodes[k])<18){
  const y=untergrund(m,e.x,e.z,e.y+2.1)
  if(y>e.y&&y-e.y<2.4)e.y=y
 }
}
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
  if(m.n===3)mittelland(e,m)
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

// Beim Anlegen des dritten Kutters wurde der vordere Ausstieg versetzt.
// Nur die frühere Bahn des Bootsführers umrechnen. Sitz, Schiff und
// restlicher Konvoi durchlaufen danach die normale Dienstprüfung.
export function vorKai(s){
 if(s.sw.ausbau!==undefined||s.op!=='swiss06')return true
 const v=s.sw.konvoi.find(q=>q.id==='swiss06/boot3'),a=v?.ausstieg
 if(!a||a.figur!==v.sitze[0])return true
 const e=s.enemies[a.figur],alt=achse(v,-2.17,-1.54),neu=ausstieg(v,0)
 const dauer=()=>Math.max(.68,len(a.von,a.nach)/1.69)
 const punkt=k=>a.von[k]*(1-a.u)+a.nach[k]*a.u
 if(e.seat!==0||!Number.isFinite(a.dauer)||!Number.isFinite(a.u)||a.u<0||a.u>1||
    ['x','z'].some(k=>!Number.isFinite(a.nach[k])||!Number.isFinite(e[k])||Math.abs(punkt(k)-e[k])>.01)||
    dist(a.nach,alt)>.01||Math.abs(dauer()-a.dauer)>.01)return false
 for(const k of ['x','z']){a.nach[k]=neu[k];e[k]=punkt(k)}
 a.dauer=dauer()
 return true
}

// Die alte Lage des Steigs verband drei schräge Abschnitte. Beim Laden
// bleibt der zurückgelegte Anteil erhalten, auch mitten auf der Treppe.
function bergweg(m,p){
 if(m.n!==7)return
 if(Math.abs(p.y-59)<.23&&Math.hypot(p.x-277,p.z+75)<5){
  p.x-=24;p.z-=33
  return
 }
 if(Math.abs(p.y-12)<.23&&Math.abs(p.x+120)<10&&Math.abs(p.z+69)<5.6){
  p.x-=15;p.z+=4
  return
 }
 const wege=[
  ['Obere Galerie','Steig',230.25,-32.5,277,-75,3.6],
  ['Messkanzel','Steig',227.5,-93.9,277,-75,1.8],
  ['Steig','Grat',277,-75,277,-135,1.8],
  ['Streckenposten','Bergungsbucht',-175,-69,-120,-69,1.8],
  ['Bergungsbucht','Bergungssteg',-118-1/6,-74.5,-111,-96,1.6]
 ]
 for(const [von,nach,x,z,X,Z,r] of wege){
  const dx=X-x,dz=Z-z,u=Math.max(0,Math.min(1,((p.x-x)*dx+(p.z-z)*dz)/(dx*dx+dz*dz)))
  if(Math.hypot(p.x-x-u*dx,p.z-z-u*dz)>r)continue
  const {a,b}=m.ways.find(w=>w.a.name===von&&w.b.name===nach)
  if(Math.abs(p.y-a.y-(b.y-a.y)*u)>.32)continue
  for(const k of ['x','y','z'])p[k]=a[k]+(b[k]-a[k])*u
  return
 }
}
// Ältere Fusswachen liefen mit Radius 30 cm bis an die Kante. Nur wenn
// genau die zwei zusätzlichen Zentimeter der Standprobe fehlen, auf
// derselben Bodenfläche den nächstgelegenen freien Punkt suchen. Jeder
// Strahl endet an der ersten Sperre. Kein Umsetzen auf eine andere Seite.
export function alterFussradius(s,m){
 for(const e of s.enemies){
  if(!e.hp||e.board||e.escaped||e.ko||e.impact||stand(s,e.x,e.y,e.z,.32)||!stand(s,e.x,e.y,e.z,.30))continue
  const {x,y,z}=e,raum=untergrund(m,x,z,y,true)
  if(!raum||Math.abs(untergrund(m,x,z,y)-y)>.001)continue
  const gesperrt=new Set()
  suche:for(let mm=2;mm<=30;mm+=2)for(let j=0;j<8;j++){
   if(gesperrt.has(j))continue
   const a=j*Math.PI/4,q={x:x+Math.cos(a)*mm/1000,y,z:z+Math.sin(a)*mm/1000}
   if(untergrund(m,q.x,q.z,y,true)!==raum||Math.abs(untergrund(m,q.x,q.z,y)-y)>.001||
      !stand(s,q.x,y,q.z,.30)||len(s.p,q)<.64||
      s.enemies.some(k=>k!==e&&k.hp&&!k.board&&!k.escaped&&len(k,q)<.64)){
    gesperrt.add(j)
    continue
   }
   if(!stand(s,q.x,y,q.z,.32))continue
   e.x=q.x;e.z=q.z
   break suche
  }
 }
}

export function vorEinrichtung(s,m){
 const q=s.sw
 if(q.ausbau===1)return true
 if(q.ausbau!==undefined)return false
 if(!q.seat&&!s.transit&&!s.p.motion){
  bergweg(m,s.p)
  if(!sichern(s,m,s.p,true,true))return false
 }
 for(const e of s.enemies){
  if(!e.hp||e.board||e.escaped)continue
  // Die laufende Tätigkeit, Truppzuordnung, Verletzung und der Alarm
  // bleiben erhalten. Nur die Wegpunkte stammen aus einem anderen Plan.
  bergweg(m,e);bergweg(m,e.home)
  if(!sichern(s,m,e,false,true))return false
  if(!stand(s,e.home.x,e.home.y,e.home.z,.33))sichern(s,m,e.home,false,true)
  e.route=[];e.think=0
 }
 q.ausbau=1
 return true
}

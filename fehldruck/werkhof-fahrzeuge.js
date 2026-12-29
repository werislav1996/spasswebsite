import {deckungTon85} from './werkhof-posten85.js'
import {deckungNeu} from './werkhof-basis82.js'
import {glasbruch} from './swiss-glas.js'
import {dist,len,face,angle,clamp,eyes,clear,wall,sound} from './space.js'
import {fahrzeugMasse} from './swiss-fuhrpark.js'
import {gepanzert,panzerwirkung} from './swiss-panzerwirkung.js'
import {dachrouten,kanalZ,ausserhalbHof,randX,ladehalt} from './werkhof-plan.js'
import {verzeichnis} from './werkhof-wellen.js'
import {hofSicht} from './werkhof-sicht.js'
import {freieSchussbahn} from './dienst-sicht.js'

// Nord- und Südkolonnen schwenken hinter einer Blende ein.
// Boote bleiben im Industriekanal hinter dem Waschplatz.
// Die Absetzpunkte liegen am Ende der geraden Zufahrten. Zusätzliche
// Wegpunkte in den Kurven verändern den Zeitpunkt des Funkspruchs nicht.
const spur=[[20,-140],[3,-140],[0,-139],[-2.5,-137],[-4,-133],[-4,-22],ladehalt.Nord,[-8,-16],[-12,-13],[-14,-9],[-14,12.5]]
const sued=[[-66,140],[-54,140],[-50,139],[-47,136],[-45,131],[-45,27],ladehalt.Süd,[-39,20],[-21,20]]
const wasser=[[183,kanalZ],[63,kanalZ],[-29,kanalZ],[98,kanalZ]]
const flug=[[-184,-25,23],[-32,-22,18],[22,-22,16],[31,20,19],[72,-53,23],[83,57,19],[-26,22,16],[-94,32,22]]
// Für den Absetzflug nur einmal zum Schwebepunkt vor der Halle hinunter.
// Die Kufen bleiben über Kopfhöhe. Auch am Boden kann niemand eingeklemmt werden.
const landung=[...flug.slice(0,2),[-27,-16,10],[-27,-16,2.8],[-27,-16,10],...flug.slice(2)]
// Zwei getrennte Luftkorridore. Die Oststaffel bleibt oberhalb der
// Platzrunde und kommt nur über ihrer eigenen Landezone herunter.
const ostflug=[[184,25,34],[35,25,32],[13,-23,32],[-79,-31,34],[-51,47,32],[53,47,34]]
const ostseil=[...ostflug.slice(0,2),[15,21,29],[15,21,9.6],[15,21,29],...ostflug.slice(2)]
const westseil=[...landung.slice(0,3),[-27,-16,9.6],...landung.slice(4)]
// Landungen auf dem Nachbardach. Vor Abstieg und Start zuerst
// senkrecht über die eigene Landestelle gehen, nie durch die Fassade.
const westDach=[...flug.slice(0,2),[-31,-2.3,18],[-31,-2.3,dachrouten.West[5][2]+.08],[-31,-2.3,18],...flug.slice(2)]
const ostDach=[...ostflug.slice(0,2),[31,-1.3,32],[31,-1.3,dachrouten.Ost[5][2]+.08],[31,-1.3,32],...ostflug.slice(2)]
const ps={tank:480,apc:340,heli:210,transportheli:180,car:130,bus:225,boat:140,ferry:220,van:155,snow:195,tow:200,tractor:130,truck:195}
function kurs(v){
 if(v.front==='Luft'){
  if(v.typ!=='transportheli')return v.ostflug?ostflug:flug
  if(v.dach84)return v.ostflug?ostDach:westDach
  return v.ostflug?ostseil:v.seil83?westseil:landung
 }
 return v.front==='Kanal'?wasser:v.front==='Süd'?sued:spur
}
// Auch im Moment des Eindrehens und an überlappenden Flugbahnen
// entscheidet der vollständige nächste Fahrzeugkasten über die Freigabe.
export function kreuzung(a,b,puffer=.55){
 return a.low<b.high+puffer&&a.high>b.low-puffer&&a.left<b.right+puffer&&a.right>b.left-puffer&&
  a.back<b.front+puffer&&a.front>b.back-puffer
}
export const wagenLimit=n=>n<11?1:n<20?2:4
// Je Einfahrt nur ein Verkehrsstrom in der engen, verdeckten Kurve.
// Sonst kann eine Wache direkt vor den ausschwenkenden Panzer laufen,
// dessen Kasten dann genau ihre eigene erste Wegmarke belegt.
export function kurveBelegt(h,front){
 return h.wagen.some(v=>v.hp>0&&v.front===front&&
  (front==='Nord'?v.box.back< -127:front==='Süd'&&v.box.front>127))
}
export function spuren(h,a,aktiv){
 if(h.wagen.length>=wagenLimit(h.welle))return []
 const typ=verzeichnis[a.id][6]
 const tore=typ==='Nord'?(a.front==='Süd'||a.front!=='Nord'&&a.weg%2?['Süd','Nord']:['Nord','Süd']):
  typ==='Luft'&&h.welle>=20?['Luft','Ostflug']:[typ]
 return tore.filter(t=>!h.wagen.some(v=>(v.ostflug?'Ostflug':v.front)===t)&&
  !aktiv.some(e=>e.front===t&&(t==='Nord'?e.z< -127:t==='Süd'&&e.z>127)))
}
function kontur(v){
 const {w,d,h}=fahrzeugMasse(v.kind),a=Math.abs(Math.cos(v.yaw)),b=Math.abs(Math.sin(v.yaw))
 const r=(a*w+b*d)/2,t=(b*w+a*d)/2
 const q=v.box??={mat:'metal',fahrzeug:v.id}
 Object.assign(q,{x:v.x,y:v.y+h/2,z:v.z,w:2*r,h,d:2*t,left:v.x-r,right:v.x+r,back:v.z-t,front:v.z+t,low:v.y,high:v.y+h})
}
export function fahrzeug(id,n,tor='Nord',seil83=false,dach84=false){
 const zugang=verzeichnis[id][6],front=zugang==='Nord'?tor:zugang,v={id:'hof/'+n+'/'+id,typ:id,kind:id==='transportheli'?'heli':id,
  front,seil83:seil83&&!dach84,dach84,ostflug:front==='Luft'&&tor==='Ostflug',sitze:[],hp:ps[id],maxHP:ps[id],index:1,yaw:front==='Luft'&&tor!=='Ostflug'||front==='Süd'?Math.PI/2:-Math.PI/2,speed:0,hit:-5,shot:0}
 const [x,z,y=0]=kurs(v)[0];Object.assign(v,{x,y,z});kontur(v)
 return v
}
export function wagenTreffer(s,id,schaden,waffe,at,emit,load,bord=false,quelle=waffe){
 const v=s.hof.wagen.find(q=>q.id===id&&q.hp>0)
 if(!v||!(schaden>0))return
 const turm=at.y>v.y+1.92
 if(gepanzert(v)){
  const q=panzerwirkung(v,schaden,waffe,turm,{at,load,bord})
  if(q.antrieb&&!v.antriebsausfall){v.antriebsausfall=true;v.motorAus85=s.t}
  if(turm&&(v.trefferTurm=(v.trefferTurm||0)+q.turm)>=104)v.waffenausfall=true
  schaden=q.wert
 }
 v.hp=Math.max(0,v.hp-schaden);v.hit=s.hit=s.t
 if(!v.hp){
  v.hofWaffe=quelle;v.speed=0;v.zielt=false;s.stats.kills++
  sound(emit,'explode',at);emit({type:'boom',pos:at,klasse:3,id:'wrack',ball:3})
 }
}
// Beim Halt zuerst hinter dem Wagen absetzen. An der abgewinkelten
// Haltebucht bildet der Kollisionsrahmen den Abstand zur Karosserie ab.
export function ausstiege(v){
 const q=v.box,z=v.front==='Nord'?q.back-.7:q.front+.7
 return [{x:v.x,y:0,z},{x:q.left-.7,y:0,z:v.z},{x:q.right+.7,y:0,z:v.z}]
}
// Eine Barrikade bremst die Kolonne, ohne eine beliebig lange Sperre
// zu ermöglichen. Der grösste Schwenkradius zählt auch in der Kurve.
function räumen(h,v,kasten,dt,emit){
 const wand=h.deckung83?.find(q=>kreuzung(q,kasten,.04))
 if(!wand)return false
 const b=wand.b,alt=b.rest
 b.rest=Math.max(0,alt-dt*(gepanzert(v)?72:40))
 if(Math.ceil(alt/24)!==Math.ceil(b.rest/24)){
  sound(emit,deckungTon85(b.art),b)
  emit({type:'impact',pos:{x:b.x,y:b.y+.54,z:b.z},mat:wand.mat,force:7})
 }
 if(!b.rest)deckungNeu(h)
 return true
}
export function fahrdienst(s,v,dt,emit,hurt,nachruf){
 const weg=kurs(v),[x,z,y=0]=weg[v.index],ziel={x,y,z},d=len(v,ziel),luft=v.front==='Luft'
 const land=v.front==='Nord'||v.front==='Süd'
 const fern=land&&Math.abs(v.z)>46&&dist(v,s.p)>35
 const transport=v.typ==='transportheli'
 const tempo=luft?(transport&&[3,4].includes(v.index)?4.5:15):v.front==='Kanal'?(Math.abs(v.x)>45?12:7):(v.kind==='tank'?4.5:6)*(fern?1.55:1)
 // Wer über den Dachsteg läuft, blockiert die Fahrbahn darunter nicht.
 // In der Torkurve liegen die Wegmarken teils näher als eine halbe
 // Fahrzeuglänge. Auch wer die nächste Marke schon passiert hat, kann
 // noch direkt vor der Front stehen und braucht Platz zum Vorrücken.
 const halten=(e,abstand)=>e.y<v.box.high&&dist(v,e)<abstand&&
  (land?(e.x-v.x)*(x-v.x)+(e.z-v.z)*(z-v.z)>0:dist(ziel,e)<dist(ziel,v))
 // Bleibt das Deck besetzt, geht der Anflug in die Platzrunde über.
 // Die Besatzung bleibt im Helikopter, kein unsichtbares Bodenteam.
 if(v.dach84&&v.index===3&&(
    [s.p,...s.enemies].some(e=>e.hp>0&&e.y>4&&dist(v,e)<4.6)||
    s.hof.versorgung?.bauten?.some(b=>b.rest&&b.y>4&&dist(v,b)<4.6))){
  v.index=4;v.gelandet=true
  return
 }
 if(v.haltezeit>0)v.haltezeit-=dt
 v.speed=v.antriebsausfall||v.halt||v.haltezeit>0||(!luft&&s.enemies.some(e=>e.hp>0&&!e.escaped&&!e.resigned&&halten(e,5.65)))?0:tempo
 if(!luft&&halten(s.p,5.9))v.speed=0
 if(v.speed&&d>.05){
  const k=Math.min(1,v.speed*dt/d)
  const yaw=dist(v,ziel)>.05?v.yaw+clamp(angle(face(v,ziel)-v.yaw),-dt*2,dt*2):v.yaw
  const neu={kind:v.kind,id:v.id,yaw,x:v.x+(x-v.x)*k,y:v.y+(y-v.y)*k,z:v.z+(z-v.z)*k}
  kontur(neu)
  // Die ausschwenkende hintere Ecke kann auch Personen neben dem
  // Zielpunkt einklemmen. Vor der Kurve die nächste Hülle prüfen.
  const q=neu.box
  const kreuzt=e=>e.y<q.high&&e.x>q.left-.47&&e.x<q.right+.47&&e.z>q.back-.47&&e.z<q.front+.47
  if(s.hof.wagen.some(b=>b!==v&&b.hp>0&&kreuzung(q,b.box))||
    land&&(kreuzt(s.p)||s.enemies.some(e=>e.hp>0&&!e.escaped&&!e.resigned&&kreuzt(e))||
     räumen(s.hof,v,q,dt,emit)))v.speed=0
  else{
   v.x=neu.x;v.y=neu.y;v.z=neu.z;v.yaw=yaw
   Object.assign(v.box,q)
  }
 }else if(d<=.05){
  if(v.index<weg.length-1){
   v.index++
   if(v.dach84&&v.index===3){
    s.hof.meldung='Landeanflug · '+(v.ostflug?'Lager':'Fahrzeughalle')
    s.hof.warnBis=s.hof.zeit+2.7
    sound(emit,'hofVormarsch',v)
   }
  }
  else if(land)v.halt=true
  else v.index=transport?5:1
 }
 if(transport&&v.index===4&&!v.gelandet){
  v.gelandet=true
  if(v.dach84)v.haltezeit=1.35
  nachruf(s,v.ostflug?'Ost':'West',emit,v)
 }
 if(!v.gelandet&&['van','bus','ferry','tow','truck'].includes(v.typ)&&
    (land?weg[v.index-1]===ladehalt[v.front]:v.index>=2)){
  v.gelandet=true;nachruf(s,land?v.front:'Süd',emit,land?v:null)
 }
 if(v.waffenausfall||Math.abs(v.x)>randX||land&&ausserhalbHof(v.x,v.z)||s.t<v.shot)return
 const a={x:v.x,y:v.box.high-.28,z:v.z},b=eyes(s.p)
 if(!hofSicht(s,v,a,b,Infinity)){v.zielt=false;return}
 v.turret=face(a,b);v.pitch=Math.atan2(b.y-a.y,dist(a,b))
 if(!v.zielt){
  if(!freieSchussbahn(s,v,a,b))return
  v.zielt=true;v.aim=b;v.bis=s.t+(v.kind==='tank'?1.75:1)
  sound(emit,'heavyWarn',a,'lmg');return
 }
 if(s.t<v.bis)return
 // Der Wagen feuert auf den angekündigten Punkt, auch nach einem Ausweichschritt.
 if(!freieSchussbahn(s,v,a,v.aim)){v.zielt=false;return}
 const schwer=v.kind==='tank'
 v.zielt=false;v.ausgeloest=s.t;v.shot=s.t+(schwer?3.4:v.kind==='apc'?1.05:1.8)
 emit({type:'hostile',id:schwer?'rocket':gepanzert(v)?'lmg':'carbine',pos:a,end:v.aim,time:s.t})
 // Die Warnung sieht durch Glas. Erst das Geschoss bricht das Feld am
 // ursprünglichen Zielpunkt, auch wenn der Spieler schon ausgewichen ist.
 const treffpunkt=v.aim,weite=len(a,treffpunkt)
 let faktor=1
 if(weite>.03){
  const dir={x:(treffpunkt.x-a.x)/weite,y:(treffpunkt.y-a.y)/weite,z:(treffpunkt.z-a.z)/weite}
  let hit=wall(s,a,dir,weite,undefined,false,null,null,v.id)
  while(glasbruch(s,hit,emit)){
   faktor*=.88
   hit=wall(s,a,dir,weite,undefined,false,null,null,v.id)
  }
  if(hit.body)return
 }
 if(len(b,treffpunkt)<(schwer?1.75:.68)&&clear(s,a,b,.03,false,v.id))
  hurt(s,Math.round(faktor*(schwer?32:gepanzert(v)?11:7)),a,emit)
}

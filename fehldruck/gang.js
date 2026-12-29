// Das Skelett folgt dem Kollisionskörper einmal pro Welttakt. Nur hier
// wechseln die Stützpunkte, auch wenn kein Bild gezeichnet wird.
import {clamp,angle,dist,ground,sound,clear,eyes} from './space.js'
import {trittMerken} from './swiss-villa-wache.js'
import {tritt,versatz} from './gang-boden.js'
import {gelenk,tragend} from './gang-gelenke.js'
import {karte} from './swiss-karte.js'
import {nachlauf} from './dienst-haltung.js'
import {deployed} from './dienst.js'

const weich=x=>(x=clamp(x),x*x*(3-2*x))
const folge=(a,b,dt,tau)=>b+(a-b)*Math.exp(-dt/tau)
const rest=new WeakMap(),ruhend=new WeakMap()
export function haltepunkt(s,e,ziel){
 // An der Klinke gilt der Griffabstand. An frei passierbaren Zwischenpunkten
 // läuft die Streife ohne künstlichen Bremsschritt durch.
 const naechster=e.route?.[0],tuer=s.sw?.doors[naechster?.door]
 const tor=tuer&&!tuer.ziel&&tuer.open<.9?naechster:null
 rest.set(e,Math.max(0,dist(e,tor||ziel)-(tor?1.12:e.state==='patrol'?.46:.32)))
}
function grund(e,g,f,weg,quer=0,vor=0){
 const a=g.becken+vor,c=Math.cos(a),d=Math.sin(a)
 const x=f.side*(.153+.034*Math.abs(quer)),z=.054+f.side*.039
 return {x:e.x-c*x+d*z+weg.x,z:e.z-d*x-c*z+weg.z}
}
const nullweg={x:0,z:0}
function beginn(s,e,imSitz=false){
 const g={x:e.x,y:e.y,z:e.z,blick:e.yaw,becken:e.yaw,schulter:0,dreh:0,t:s.t,
  generation:e.generation||0,auflage:versatz(s,e),h:.79-(imSitz?0:Math.min(.4,e.duck||0)),seit:0,vor:0,landung:0,
  tempo:0,vorwaerts:0,seite:0,antritt:0,lauf:0,bremsen:0,warten:0,phase:0,
  naechster:(e.id*7+(e.group||0))%2,rhythmus:Math.sin(2.39996323*(e.id+1)),fuesse:[]}
 for(const side of [-1,1]){
  const a=grund(e,g,{side},nullweg),p=imSitz?{...a,y:e.y,stufe:false}:tritt(s,e,a.x,a.z)
  g.fuesse.push({side,x:p.x,y:p.y,z:p.z,yaw:e.yaw-side*.085,roll:0,flach:true,boden:true,nummer:0,
   stand:1,sohle:p.y,stufe:p.stufe,schwung:null})
 }
 return g
}
// Für den Übergang aus Sitz und Bett gilt die lokale Sitzebene.
export function aufrichten(s,e){
 return beginn(s,e,true)
}
function aktiv(s,e){
 return e.kind!=='boss'&&tragend(e)&&deployed(s,e)
}
export function ruhestand(s,e){
 return !e.gang&&!e.walk&&aktiv(s,e)?beginn(s,e):null
}
export function gangStart(s,zeit=s.t){
 for(const e of s.enemies){
  if(!aktiv(s,e))continue
  const g=e.gang
  if(!g||Math.abs(zeit-g.t)>.00001||g.generation!==(e.generation||0)||
     Math.abs(g.x-e.x)+Math.abs(g.z-e.z)+Math.abs(g.y-e.y)>.002)e.gang=beginn(s,e)
 }
}
function weitertragen(g,dz){
 for(const f of g.fuesse){
  f.z+=dz
  const q=f.schwung
  if(q){q.vonZ+=dz;q.z+=dz}
 }
}
// Schrittzeit, Schwunganteil und Hub ändern sich kontinuierlich mit dem
// vorzeichenbehafteten Weg. Die schwere Seite trägt bei Hinken länger.
export function schrittMass(e,g,v,x,z,berg){
 const lauf=weich((v-1.68)/1.64),seite=Math.abs(x),zurueck=Math.max(0,-z)
 const geduckt=clamp((e.duck||0)/.24)
 const vorsicht=e.state==='search'||e.state==='suspect'
 const schwer=e.shield?1:e.sw?.rolle==='heavy'||e.kind==='heavy'||e.sw?.dienst?.pose==='tragen'?.65:0
 const kurz=1-.16*schwer-.12*geduckt-.08*+vorsicht-.09*zurueck
 const strecke=(.472+.144*lauf)*kurz*(1+.052*g.rhythmus)
 const lang=Math.min(.465,strecke/Math.max(v,.4))
 const quer=Math.min(lang,(.31+.093*lauf)/Math.max(v,.4))
 // Diagonal darf der Stützfuss beim Beschleunigen nicht zunächst
 // den vollen Vorwärtstakt abwarten. Schrittweite an die tatsächliche
 // Verschiebung quer zum Becken und die Rückwärtslast anpassen.
 const diagonal=Math.min(1,seite*(seite+.38*Math.abs(z)))
 const takt=Math.max(.115,Math.min(berg?.47/v:1,lang+(quer-lang)*diagonal))
 const anteil=.76+.319*lauf-.06*schwer-.08*geduckt-.04*+vorsicht+.065*seite
 const hub=(.073+.082*lauf-.017*schwer-.022*geduckt-.014*+vorsicht)*(1-.17*seite)
 return {takt,anteil:berg?Math.min(.91,anteil):anteil,hub:berg?.104:hub,lauf,schwer,geduckt,berg}
}
function aufsetzen(s,e,g,f,q,emit){
 f.boden=true;f.flach=false;f.stand=0;f.sohle=q.y;f.stufe=q.stufe;f.nummer++
 f.schwung=null
 const weg=Math.hypot(f.x-q.vonX,f.z-q.vonZ)
 g.landung=Math.max(g.landung,q.lauf)
 // Schritte sind wie bisher Wiedergabe für den Spieler. Die Alarm- und
 // Wahrnehmungsregeln erhalten kein zusätzliches Geräuschereignis.
 if(weg<.089||!q.eigen||dist(e,s.p)>=17)return
 schrittTon(s,e,{x:f.x,y:f.sohle,z:f.z},emit)
}
function schrittTon(s,e,punkt,emit){
 if(s.sw?.n===4&&dist(e,s.p)<10&&Math.abs(s.p.y-e.y)<2.2)trittMerken(s,punkt)
 sound(emit,'step',punkt,ground(punkt,s))
 if(dist(e,s.p)<9&&!clear(s,eyes(s.p),eyes(e)))emit({type:'word',pos:eyes(e),word:'TAPP'})
}
// Der grössere Vorarbeiter behält seine eigene Schild- und Angriffsanimation.
export function chefSchritt(s,e,delta,emit){
 e.phase+=delta*4.5;e.step+=delta
 if(e.step>1.38){
  e.step=0
  if(dist(e,s.p)<17)schrittTon(s,e,e,emit)
 }
}
function abheben(f,dauer,hub,lauf,eigen){
 f.flach=f.boden=false
 f.schwung={vonX:f.x,vonY:f.y,vonZ:f.z,vonWinkel:f.yaw,vonRoll:f.roll,
  x:f.x,y:f.y,z:f.z,yaw:f.yaw,hub,lauf,dauer,zeit:0,stufe:false,probe:0,eigen}
}
function plan(s,e,g,f,q,v,x,z,art){
 const bewegung=v>.055
 const remain=q.dauer-q.zeit
 const anker=bewegung?Math.min(.282,(2-art.anteil)*art.takt*v*.51):0
 const d=bewegung?Math.min(v*remain+anker,art.berg?(g.steigt?.45:.325):.94,(rest.get(e)??3)+.09):0
 // Unmittelbar vor dem Auftritt bleibt das Ziel fest. Bei einer Kehrtwende
 // darf der freie Fuss bis dahin seine Landestelle neu wählen.
 const c=Math.cos(g.becken),sn=Math.sin(g.becken)
 const spielraum=art.berg?(g.steigt?.41:.34):.205
 const seit=clamp(d*x,-spielraum,spielraum),vor=d*z
 const dreh=clamp(g.dreh*(remain+.042),-.63,.63)
 const ziel=grund(e,g,f,{x:vor*sn-seit*c,z:-vor*c-seit*sn},x,dreh)
 // Der folgende Schuh schliesst zur Standseite auf. Die beiden Sohlen
 // müssen auch beim diagonalen Wechsel Platz nebeneinander behalten.
 const partner=g.fuesse[f.side<0?1:0]
 const fuss=partner.schwung||partner
 const achse=g.becken+dreh,cx=Math.cos(achse),cz=Math.sin(achse)
 const breite=-f.side*((ziel.x-fuss.x)*cx+(ziel.z-fuss.z)*cz)
 const korrektur=f.side*clamp((art.berg&&g.steigt?.168:.238)-breite,0,.21)
 ziel.x-=korrektur*cx;ziel.z-=korrektur*cz
 let p=tritt(s,e,ziel.x,ziel.z,e.y)
 // Auf schmalen Treppen kann die Rundung auf die Stufenmitte einen
 // Seitwärtsschritt um einen ganzen Tritt verlängern. Die Stützsohle
 // bleibt fest. Nur das noch unbelastete Bein darf näher landen.
 if(p.stufe&&partner.boden&&partner.sohle-p.y>.37){
  const kurz=tritt(s,e,(p.x+partner.x)*.5,(p.z+partner.z)*.5,e.y)
  if(kurz.stufe&&Math.abs(kurz.y-partner.sohle)<Math.abs(p.y-partner.sohle))p=kurz
 }
 q.x=p.x;q.y=p.y;q.z=p.z;q.stufe=p.stufe
 q.yaw=g.becken+dreh-.085*f.side-.21*x
}
// Beim Sprint ist die Schwungzeit länger als ein einzelner Schritt.
// Der belastete Fuss bleibt in Weltkoordinaten. Der freie Schuh folgt
// dem Becken, damit der Läufer seine Landepunkte nicht überholt.
function sprint(s,e,g,dt,v,x,z,emit){
 const takt=clamp(.222-.012*(v-4.5)+g.rhythmus*.007,.172,.224)
 const [a,b]=g.fuesse
 for(const f of [g.fuesse[g.naechster],g.fuesse[1-g.naechster]]){
  const partner=f===a?b:a
  const hinten=(e.x-f.x)*g.dx+(e.z-f.z)*g.dz
  if(f.boden&&hinten<.26&&dist(f,e)<.42&&(!partner.boden||f!==g.fuesse[g.naechster])){
   abrollen(f,dt,hinten>.055,z)
   continue
  }
  if(!f.schwung?.sprint){
   const q=partner.schwung
   const rest=q?Math.max(0,q.dauer-q.zeit):0
   const dauer=q?rest+takt:.62*takt
   abheben(f,Math.min(dauer,2.55/v),.166,1,true)
   f.schwung.sprint={x:f.x-e.x+v*dt*g.dx,z:f.z-e.z+v*dt*g.dz}
   g.naechster=partner===a?0:1
  }
  const q=f.schwung
  q.zeit=Math.min(q.zeit+dt,q.dauer)
  const u=q.zeit/q.dauer,k=weich(u),bogen=16*u*u*(1-u)*(1-u)
  const vor=.251-.038*f.side*z
  const p=grund(e,g,f,{x:g.dx*vor,z:g.dz*vor},x)
  const schwung=-.096*Math.sin(2*Math.PI*u)
  f.x=e.x+(1-k)*q.sprint.x+k*(p.x-e.x)+g.dx*schwung
  f.z=e.z+(1-k)*q.sprint.z+k*(p.z-e.z)+g.dz*schwung
  f.yaw+=clamp(angle(g.becken-.085*f.side-f.yaw),-dt*12,dt*12)
  f.roll=q.vonRoll*(1-k)+z*(.91-.65*u)*bogen
  f.y=e.y+(q.vonY-e.y)*(1-k)+q.hub*bogen+.1575*Math.abs(Math.sin(f.roll))
  if(u===1){
   const ziel=tritt(s,e,p.x,p.z,e.y)
   Object.assign(f,ziel);Object.assign(q,ziel)
   aufsetzen(s,e,g,f,q,emit)
  }
 }
}
function flug(s,e,g,f,dt,v,x,z,art,emit){
 const q=f.schwung
 const vorher=q.zeit/q.dauer
 q.zeit=Math.min(q.dauer,q.zeit+dt)
 const u=q.zeit/q.dauer
 if(q.probe===0||q.probe===1&&u>=.44||q.probe===2&&u>=.76&&!art.berg){
  plan(s,e,g,f,q,v,x,z,art)
  q.probe++
 }
 const anstrengung=weich(u),alt=weich(vorher)
 const anteil=u>=1?1:(anstrengung-alt)/Math.max(.0000001,1-alt)
 const dx=q.x-f.x,dz=q.z-f.z
 const laenge=Math.sqrt(dx*dx+dz*dz),weg=(6.2+3.85*q.lauf)
 // Rechtzeitig Tempo aufbauen, damit der Schuh beim Aufsetzen ausläuft.
 const restzeit=q.dauer-q.zeit
 const noetig=Math.max(0,laenge-weg*restzeit*.89)
 const schub=Math.min(1,weg*dt/Math.max(.00001,laenge),Math.max(anteil,noetig/Math.max(.00001,laenge)))
 f.x+=dx*schub;f.z+=dz*schub
 f.yaw+=clamp(angle(q.yaw-f.yaw)*anteil,-dt*12,dt*12)
 const stufe=q.y-q.vonY
 // Beim Anstieg vor der Kante heben und beim Abstieg länger oben bleiben.
 const restweg=Math.hypot(q.x-f.x,q.z-f.z)
 const senken=Math.min(weich((u-.16)/.84),Math.max(0,1-restweg/Math.max(.02,Math.hypot(q.x-q.vonX,q.z-q.vonZ)))**2.3)
 const heben=stufe>.047?weich(u/.64):stufe<-.047?senken:anstrengung
 const bogen=16*u*u*(1-u)*(1-u)
 const landewinkel=q.eigen?(z<-.2?.086:-.12)*(1-.65*Math.abs(x)):0
 f.roll=q.vonRoll*(1-anstrengung)+landewinkel*anstrengung+(art.berg&&g.steigt?.136:art.berg?.17:.28+.38*q.lauf)*bogen*z
 const y=q.vonY+heben*stufe+q.hub*bogen+Math.min(restweg*.39,.039)*weich((u-.85)/.14)+.1575*(Math.abs(Math.sin(f.roll))-Math.abs(Math.sin(q.vonRoll))*(1-heben))
 f.y+=clamp(y-f.y,-dt*8.5,dt*8.5)
 if(u>=1&&Math.abs(f.x-q.x)+Math.abs(f.z-q.z)<.002&&Math.abs(f.y-y)<.004){
  f.x=q.x;f.z=q.z;f.y=y
  aufsetzen(s,e,g,f,q,emit)
 }
}
function abrollen(f,dt,naechster,vorwaerts){
 f.stand+=dt
 const ziel=naechster?vorwaerts*.265:0
 const alt=f.roll
 f.roll+=clamp(ziel-alt,-dt*5.8,dt*5.8)
 // Drehpunkt an der belasteten Kante der Sohle statt im Schienbein.
 const abstand=a=>Math.sign(a)*.1575*(1-Math.cos(a))
 const weg=abstand(f.roll)-abstand(alt)
 f.x+=Math.sin(f.yaw)*weg;f.z-=Math.cos(f.yaw)*weg
 f.y=f.sohle+.1575*Math.abs(Math.sin(f.roll))
 f.flach=f.roll===0
}
function umsetzen(e,g){
 let nr=-1,grenze=1
 for(let j=0;j<2;j++){
  const f=g.fuesse[j]
  if(!f.boden)return -1
  const p=grund(e,g,f,nullweg)
  const last=Math.max(dist(f,p)/(f.stufe?.18:.133),Math.abs(angle(f.yaw-g.becken+f.side*.085))/.52)
  if(last>grenze){nr=j;grenze=last}
 }
 return nr
}
const tmp={}
function becken(e,g,dt,art,v,limp){
 const [r,l]=g.fuesse
 const last=r.boden===l.boden?0:r.boden?-1:1
 const a=Math.sin(g.becken),b=Math.cos(g.becken)
 const breite=(l.x-r.x)*a-(l.z-r.z)*b
 const gegen=clamp(breite*1.68,-1,1)
 const lastwechsel=last*(.034-.016*art.lauf)+limp*.029
 g.seit=folge(g.seit,lastwechsel,dt,.076)
 g.vor=folge(g.vor,-.034*g.vorwaerts-.061*art.geduckt+.015*g.bremsen,dt,.069)
 g.phase=folge(g.phase,gegen,dt,.036)
 const rechts=gelenk(e,g,r,tmp),minR=tmp.ay+.203
 const links=gelenk(e,g,l,tmp),minL=tmp.ay+.203
 // Endet ein langer Steigschritt in einem kurzen Doppelkontakt,
 // wechselt die Last am ersten tragfähigen Tritt. Sonst streckt die
 // IK das alte Bein über seine Länge und verschiebt die sichtbare Sohle.
 for(let i=0;i<2;i++){
  const f=i?l:r,anderer=i?r:l,reichweite=i?links:rechts,minimal=i?minR:minL
  if(!f.boden||!f.stufe&&!anderer.stufe||reichweite>=Math.max(.375,anderer.boden?minimal:0))continue
  // Am oberen Absatz trägt noch der Schuh auf dem ebenen Podest.
  // Den tieferen, gerade gesetzten Schuh erst wieder lösen, wenn
  // der hintere nachgezogen hat. Sonst hüpft nur das untere Bein.
  if(anderer.boden&&dist(e,anderer)>Math.max(.46,dist(e,f)))continue
  const frei=anderer.schwung
  if(!anderer.boden&&(!frei||frei.dauer-frei.zeit>.034||Math.abs(frei.y-anderer.y)>.11))continue
  abheben(f,.118,.092,art.lauf,true)
  g.naechster=f.side<0?1:0
  g.warten=.105
 }
 const abstand=Math.min(rechts,links)
 const duck=Math.min(.49,(e.duck||0)+(e.resigned?.154*weich((g.t-e.resignedAt)/.46):0))
 const boden=(r.boden?r.sohle:l.boden?l.sohle:e.y)-e.y
 const hoehe=.787-duck-.022*g.tempo-.026*Math.abs(gegen)-.031*g.landung+
    .07*art.lauf*+(!r.boden&&!l.boden)-.036*Math.abs(limp)+clamp(boden,-.17,.15)
 const neu=folge(g.h,hoehe,dt,.057)
 g.h=Math.max(r.boden?minR:0,l.boden?minL:0,.375,Math.min(neu,abstand))
 // Eng gefaltete Schwungbeine dürfen nicht über die Hüfte kippen.
 for(const f of g.fuesse)if(!f.boden){
  gelenk(e,g,f,tmp)
  const radius=Math.sqrt(Math.max(0,.206**2-(tmp.ax-tmp.hx)**2-(tmp.az-tmp.hz)**2))
  if(tmp.ay>g.h-radius)f.y-=tmp.ay-g.h+radius
 }
 g.landung=folge(g.landung,0,dt,.074)
}
function takt(s,e,g,dt,emit){
 const auflage=versatz(s,e)
 const boden=auflage!=null&&g.auflage!=null?auflage-g.auflage:0
 if(boden)weitertragen(g,boden)
 const dx=e.x-g.x,dz=e.z-g.z-boden,dy=e.y-g.y
 const weg=Math.sqrt(dx*dx+dz*dz),v=weg/dt
 if(v>9.5||Math.abs(dy)>.58){e.gang=beginn(s,e);return}
 const winkel=angle(e.yaw-g.blick)
 const tuer=e.klinke&&s.sw&&karte(s.op).doors[e.klinke.id]
 const greift=tuer?Math.sin(Math.PI*clamp((s.t-e.klinke.beginn)/.46)):0
 g.griff=greift?greift*clamp((dist(e,tuer)-.61)*2):0
 // Auch entfernte Posten behalten dieselben Gelenke. Ein ausbalancierter
 // Stand braucht bis zum nächsten Impuls weder IK noch Bodenabfragen.
 if(!weg&&!dy&&!winkel&&!boden&&!e.resigned&&ruhend.has(g)&&ruhend.get(g)===(e.duck||0)&&!(e.limpUntil>s.t)){
  g.t=s.t
  return
 }
 ruhend.delete(g)
 g.x=e.x;g.y=e.y;g.z=e.z;g.auflage=auflage;g.t=s.t;g.blick=e.yaw
 // Der bestehende Schulterverzug wird im Welttakt fortgeschrieben. Die
 // Hüfte folgt derselben Drehung, der Blick bleibt in Zielrichtung.
 g.schulter=nachlauf(g.schulter+winkel,dt)
 // Ein Seitenschritt öffnet das Becken zur Laufrichtung. Beim
 // Rückwärtsgehen folgt die rückwärtige Hüfte zuerst. Das Visier
 // folgt unverändert dem Blick und bleibt vom Fusstritt unabhängig.
 const seitweg=-(dx*Math.cos(e.yaw)+dz*Math.sin(e.yaw))
 const vorweg=dx*Math.sin(e.yaw)-dz*Math.cos(e.yaw)
 const quer=weg>0&&v>.055?seitweg/weg:0
 const oeffnen=-quer*(.136+.086*weich((v-1.4)/2))*clamp(1+vorweg/(weg||1),-.5,1)
 const dreh=clamp(angle(e.yaw-g.schulter*1.26+oeffnen-g.becken),-dt*6.6,dt*6.6)
 g.becken=angle(g.becken+dreh)
 g.dreh=folge(g.dreh,dreh/dt,dt,.064)
 const geht=v>.055
 const c=Math.cos(g.becken),sn=Math.sin(g.becken)
 const x=geht?-(dx*c+dz*sn)/weg:0,z=geht?(dx*sn-dz*c)/weg:0
 if(Math.abs(dy)>.0002)g.steigt=dy>0
 g.stiege=Math.abs(dy)>.0002?.19:Math.max(0,(g.stiege||0)-dt)
 const art=schrittMass(e,g,v,x,z,g.stiege>0)
 const angeschlagen=(e.impact?.damage?.legL||0)-(e.impact?.damage?.legR||0)
 const limp=e.limpUntil>s.t?-(e.limpSide||1):clamp(angeschlagen/60,-1,1)
 const start=geht&&!g.geht,halt=!geht&&g.geht
 const richtung=geht&&g.geht?(g.dx*dx+g.dz*dz)/weg:1
 const wende=richtung<-.38
 // Bei einer scharfen Kurve die freie Seite auch zwischen den
 // regulären Bodenproben neu planen. Der Standfuss bleibt unverändert.
 if(!wende&&richtung<.58)for(const f of g.fuesse){
  if(f.schwung&&f.schwung.zeit<.72*f.schwung.dauer)f.schwung.probe=0
 }
 g.dx=geht?dx/weg:0;g.dz=geht?dz/weg:0
 if(geht)e.travelYaw=Math.atan2(dx,-dz)
 if(wende){
  // Die KI darf augenblicklich umkehren. Das entlastete Bein bremst
  // seine alte Bahn ab und fängt den Körper in der neuen Richtung auf.
  for(let j=0;j<2;j++){
   const f=g.fuesse[j]
   if(!f.boden&&g.fuesse[1-j].boden){
    abheben(f,.139,.076,art.lauf,true)
    g.naechster=1-j;g.warten=.14
   }
  }
 }
 g.geht=geht
 g.tempo=folge(g.tempo,clamp(v/1.56),dt,geht?.066:.108)
 g.vorwaerts=folge(g.vorwaerts,z,dt,.065)
 g.seite=folge(g.seite,x,dt,.065)
 g.lauf=folge(g.lauf,art.lauf,dt,.097)
 g.antritt=folge(start?1:g.antritt,0,dt,.142)
 g.bremsen=folge(halt?g.tempo:g.bremsen,0,dt,.118)
 g.warten=Math.max(0,g.warten-dt)
 if(start)for(const f of g.fuesse){
  const q=f.schwung
  if(q&&!q.eigen){
   abheben(f,.098,.063,art.lauf,true)
   g.warten=.086
  }
 }
 if(start&&g.fuesse.every(f=>f.boden)){
  g.warten=0
  if(Math.abs(x)>.29)g.naechster=x>0?1:0
  else if(Math.abs(g.phase)>.08)g.naechster=g.phase*z>0?0:1
 }
 if(halt){
  g.warten=.043
  for(const f of g.fuesse)if(f.schwung&&f.schwung.zeit<.84*f.schwung.dauer){
   f.schwung.probe=0
  }
 }
 // Beim seitlichen Ausweichen pendelt das Tempo kurz um die
 // Sprintgrenze. Während des vollen Laufs den Schwung zu Ende
 // führen, bevor ein Schuh zu lange am alten Bodenpunkt bleibt.
 const weiterlaufen=s.hof&&art.lauf===1&&g.fuesse.some(f=>f.schwung?.sprint||f.boden&&dist(f,e)>.5)
 if((v>4.45||weiterlaufen)&&!art.berg){
  sprint(s,e,g,dt,v,x,z,emit)
  becken(e,g,dt,art,v,limp)
  return
 }
 for(const f of g.fuesse)if(f.schwung?.sprint){
  const zeit=clamp(f.schwung.dauer-f.schwung.zeit,.055,.133)
  abheben(f,zeit,.046,art.lauf,geht)
  g.warten=0
 }
 let nr=geht?g.naechster:umsetzen(e,g)
 if(nr>=0){
  const f=g.fuesse[nr],gegen=g.fuesse[1-nr]
  const abstand=dist(e,f)
  const breit=geht?Math.abs(x):0
  const auf=art.berg&&g.steigt
  const druck=abstand>.381-.032*breit||Math.abs(e.y-f.y)>(auf?.085:art.berg?.143:.221)
  const fliegen=geht&&art.lauf>.55&&gegen.schwung&&
   gegen.schwung.dauer-gegen.schwung.zeit<(auf?.05:art.berg?.041:.036)&&
   Math.abs(gegen.y-gegen.schwung.y)<(auf?.225:art.berg?.17:.096)&&dist(gegen,gegen.schwung)<.15
  // Im Sprint drückt der Ballen bereits vor dem nächsten Fersenkontakt ab.
  const absprung=fliegen&&!art.berg?.023*weich((v-3.3)/.65):0
  if(f.boden&&(g.warten<=absprung+.000001||druck)&&(gegen.boden||fliegen)){
   const schonen=clamp(limp*f.side,-1,1)
   const erst=start||gegen.stand>.62
   const zeit=geht?art.takt:clamp(.16+abstand*.19,.165,.255)
   // Das nächste Abheben hängt auch von der verbleibenden Reichweite
   // des Standbeins ab, gerade beim Nachziehen quer zur Laufrichtung.
   const hinten=geht?((e.x-gegen.x)*dx+(e.z-gegen.z)*dz)/weg:0
   const grenze=(.344+.14*breit+v*.036-hinten)/v
   const normal=zeit*art.anteil*(erst?.68:1)*(1+.075*schonen)
   const steigen=auf&&geht
   const dauer=geht?Math.min(normal,Math.max(.104,grenze),steigen?Math.max(.086,(.35-hinten)/v):Infinity):zeit
   abheben(f,dauer,(geht?art.hub:.062)*(1-.17*Math.max(0,schonen)),art.lauf,geht)
   g.warten=Math.min(geht?Math.max(.11,grenze):zeit,zeit*(erst&&geht?.63:1)*(1+.13*schonen)*(1-.055*breit))
   g.naechster=1-nr
  }
 }
 for(let j=0;j<2;j++){
  const f=g.fuesse[j]
  if(f.boden)abrollen(f,dt,geht&&j===g.naechster&&g.warten<.051,z)
  else flug(s,e,g,f,dt,v,x,z,art,emit)
 }
 const alt=g.h
 becken(e,g,dt,art,v,limp)
 if(!geht&&!winkel&&!dy&&!boden&&!limp&&nr<0&&g.tempo<1e-6&&Math.abs(g.dreh)<1e-6&&
    Math.abs(g.schulter)<1e-6&&Math.abs(g.h-alt)<1e-8&&g.fuesse.every(f=>f.flach&&f.stand>.7))
  ruhend.set(g,e.duck||0)
}
export function gangSchritt(s,dt,emit,gruppe=s.enemies){
 if(!(dt>0))return
 for(const e of gruppe){
  const g=e.gang
  if(!aktiv(s,e)){
   if(g)delete e.gang
  }else if(!g||g.generation!==(e.generation||0)||dt>.12)e.gang=beginn(s,e)
  else takt(s,e,g,dt,emit)
  rest.delete(e)
 }
}

// Freie Probe im vorhandenen Übungshof. Geschosse, Schaden, Dienst und
// Körper laufen ab Kontakt über die gleichen Funktionen wie im Einsatz.
import {nachlauf56,hilfemarke56} from './labor-spur56.js'
import {aufbau55,plaetze55} from './labor-aufbau55.js'
import {makeGun,MODULE} from './weapons.js'
import {initialAmmo,loadTypes} from './munition.js'
import {config,setConfig,targetSlot} from './ausruestung.js'
import {neuesModul} from './unterlauf.js'
import {injure} from './combat.js'
import {koerper} from './impact-pose.js'
import {stand53,laden53} from './spritzer-bestand53.js'
import {eyes,face} from './space.js'
import {duty} from './dienst.js'

export function ausgabe53(w,id,ladung){
 const modul=Object.hasOwn(MODULE,id),basis=modul?'sg550':id
 if(!loadTypes(id).includes(ladung))throw new RangeError('Unpassende Ladung')
 const g=makeGun(basis)
 // Hier erhält jedes Exemplar bewusst seine Serienkonfiguration.
 delete w.variant
 if(modul){
  setConfig(g,{...config(g),support:id})
  g.under={...neuesModul(),selected:ladung,active:true,rounds:Array(MODULE[id].cap).fill(ladung)}
 }else initialAmmo(g,ladung)
 w.slot=targetSlot(w,basis)
 w.slots[w.slot]=g
 w.optic=g.zoom
 return g
}
export function aufstellung53(s,plan){
 s.probe53={...plan}
 s.trainingDamage=false
 const {id,ladung,anzahl,haltung,schutz,distanz}=plan
 ausgabe53(s.w,id,ladung)
 // Jede Aufstellung hält auch die äusseren Laufbahnen frei von den
 // Kisten und der festen Scheibe bei 15,65 / 64.
 // Vor der Deckungsreihe darf auch der Rand einer Schiessscheibe
 // keine der drei Platten teilweise verdecken.
 const reihe=haltung==='deckung'&&anzahl>1
 const [mitte,start]=reihe?(anzahl>9?
  {3:[21.6,72.6],6:[21.8,75.6],12:[8.8,60.6],20:[28.2,64.2]}:
  {3:[18,69],6:[18.8,70],12:[27.6,62.8],20:[28.2,64.2]})[distanz]:anzahl>9?({3:[18.8,72.6],6:[18,74.2],12:[9.6,60.6],20:[27.6,64.2]})[distanz]:({3:[18,69.1],6:[17.2,68.6],12:[18,65.5],20:[18,67.5]})[distanz]
 // In Deckung zielt «Mitte» unter die Kante. Der Laser braucht oberhalb
 // seiner Markierung freien Himmel. Die Mindestentfernung gilt weiterhin.
 const hoehe=haltung==='knie'?.946:haltung==='deckung'?(id==='alpenblick'?1.17:1.02):1.28
 Object.assign(s.p,{x:mitte,z:start,yaw:0,pitch:Math.atan2(hoehe-s.p.eye,distanz)})
 const posten=s.enemies
 s.enemies=plaetze55(s,mitte,start-distanz).map(([x,z],i)=>{
  const e=structuredClone(posten[i%3])
  Object.assign(e,{x,z,id:i,home:{x,y:0,z},yaw:face({x,z},s.p),duck:haltung==='knie'?.335:0,
   visor:(plan.visier??schutz)?2:0,vest:(plan.weste??schutz)?46:0,helmetOff:!(plan.helm??schutz),raise:.25})
  const job=duty(e,s)
  if(job){e.ammo=job.ammo;e.reserve=job.reserve}
  if(haltung==='laden')e.reload=s.t+job.reload
  if(haltung==='deckung'){e.cover={x,y:0,z};e.duck=.21;e.lean=.15}
  if(haltung==='sprint')e.walk=4.7
  return e
 })
 aufbau55(s)
 if(haltung==='verletzt'){
  for(const e of s.enemies){
   const p=koerper(e,s.t)
   injure(s,e,16,p.armL,'pistol',()=>{},{direct:true,owner:'player',velocity:{x:0,y:0,z:-1},contact:{zone:'armL',grade:.86}})
   e.probeVorher53=e.hit
  }
  s.stats.hits=0;s.hit=-10
 }
 for(const e of s.enemies)e.startLp54=e.hp
 // Die Ausgangsrichtung wird einmal gesetzt. Danach gibt es keine Zielhilfe.
 if(plan.ziel){
  const p=koerper(s.enemies[0],s.t),q=p[plan.ziel]
  if(q){
   const a=eyes(s.p)
   s.p.pitch=Math.atan2(q.y-a.y,Math.hypot(q.x-a.x,q.z-a.z))
   s.p.yaw=face(a,q)
  }
 }
 return s
}
export function ziel53(s,e){
 if(e.burn||e.hit>(e.probeVorher53??-1)||e.impact?.posture&&e.impact.posture!=='stand')return false
 if(e.stun>s.t||e.schreckBis>s.t||e.assisting!=null||e.hilftBrand!=null||e.hazardGoal){
  e.walk=0
  return false
 }
 const {haltung}=s.probe53
 if(haltung==='laden'&&e.reload<=s.t)e.reload=s.t+duty(e,s).reload
 if(haltung==='lauf'||haltung==='sprint'){
  // Der Mittelgang lässt im Pulk weniger Platz für den Querweg.
  const r=s.enemies.length===1?1.72:.59
  const tempo=haltung==='sprint'?4.95/r:2.15
  const x=e.home.x+r*Math.sin(s.t*tempo)
  e.x+=Math.min(.05,Math.max(-.05,x-e.x))
  e.yaw=Math.cos(s.t*tempo)>0?Math.PI/2:-Math.PI/2
  e.walk=Math.abs(r*tempo*Math.cos(s.t*tempo))
 }else e.walk=0
 e.aim=null;e.wind=0;e.burstLeft=0
 return true
}

// Die Auswertung verwendet den tatsächlichen LP-Stand vor einem K.o.
const restLp=e=>e.vorKo55??e.hp
const namen={stirn:'Stirn',head:'Kopf',chest:'Brust',vest:'Weste',back:'Rücken',abdomen:'Bauch',face:'Gesicht',helmet:'Helm',
 shoulder:'Schulter',upperarm:'Oberarm',forearm:'Unterarm',hand:'Hand',thigh:'Oberschenkel',knee:'Knie',
 shin:'Schienbein',foot:'Fuss',schlaefe:'Schläfe',wange:'Wange',hinten:'Hinterkopf',kinn:'Kinn',scheitel:'Scheitel',visier:'Visier'}
export function treffertext53(s,a){
 const e=s.enemies[a.target],zone=a.bodyZone||'',h=e?.impact?.last
 const teil=namen[a.kopf52]||namen[a.detail]||namen[zone]||'Körper'
 const seite=zone.endsWith('L')?' links':zone.endsWith('R')?' rechts':''
 const aktion=a.ko?'Betäubt':a.visorBroken?'Visier gebrochen':a.abgefangen?'Abgefangen':
  a.headBreak?'Kopfbruch':a.segment52||a.sever?'Abgetrennt':a.type==='nachstoss'?'Nachtreffer':
  a.lethal?'Gefallen':a.thermal||a.brand?'Brand':a.explosive?'Druckwelle':h?.aktion==='reload'?'Beim Nachladen':
  e?.impact?.posture==='fall'?'Sturz':e?.disarmed?'Entwaffnet':
  h?.aktion==='run'&&zone.startsWith('leg')?'Stolpern':h?.aktion==='kneel'?'Im Knien':
  h?.aktion==='cover'?'In Deckung':a.detail==='abdomen'?'Zusammenkrümmen':a.detail==='hand'?'Griffreaktion':
  zone==='chest'?'Zurückweichen':zone.startsWith('arm')?'Arm zurückziehen':'Treffer'
 return teil+seite+' · '+aktion+(e?' · '+Math.max(0,Math.ceil(restLp(e)))+' LP':'')
}

const filmEreignisse=new Set(['blood','nachstoss','kill','shot','sound','mechanic','impact','boom','kopf',
 'flameContact','brandfront','hostile','say','gas','flash','embers','trace','ladung','damage','contacts','raupenschuss'])
// Maximal fünfzehn Sekunden gepufferte Zustände plus die letzte Trefferserie.
// Beim Abspielen werden keine Eingaben, KI- oder Schadensschritte wiederholt.
export function aufnahme53(){
 let lauf=[],serie=[],bis=-1,ereignisse=[],text='',fokus=0,letzter=-1,lp=-1
 let marken=[],ziele=[],summe=0,blut=0
 const nachlauf=nachlauf56(),zuendungen=new Map()
 function marke(m,ziel=null){
  marken.push(ziel==null?m:'Ziel '+(ziel+1)+' · '+m)
  ziele.push(ziel)
 }
 const salven=new WeakMap()
 function bild(s){
  if(!s.probe53||s.mode!=='play')return
  const e=s.enemies[fokus]
  const schaden=schaden54(s)
  // Der Fokus steuert nur die Kamera. Nachbrand oder Blutverlust einer
  // anderen Wache verlängern den Film ebenfalls.
  if(schaden!==summe){
   bis=s.t+3
   summe=schaden
  }
  if(text&&e&&lp!==restLp(e)){
   lp=restLp(e)
   text=text.replace(/[0-9]+ LP$/,Math.ceil(lp)+' LP')
   bis=s.t+3
  }
  if(s.t-letzter<1/30-1e-6)return
  letzter=s.t
  // Ausrüstung, Pose und Treffer an der Figur gehören zum Bild. Die
  // gespeicherte Werkstatt aller anderen Modelle gehört nicht dazu.
  if(nachlauf(s,marke)&&bis>=0)bis=Math.max(bis,s.t+.35)
  const daten=stand53({...s,w:{...s.w,mods:{},rack:{}},items:{}})
  const verlust=Math.round(s.enemies.reduce((n,q)=>n+(q.blutLp55||0),0)*10)/10
  if(verlust>blut)marke('Blutverlust · '+verlust+' LP gesamt')
  blut=verlust
  const ko=s.enemies.filter(q=>q.ko).length
  const punkt={t:s.t,daten,text,fokus,ereignisse,lp:restLp(e),schaden,blut,ko,marken,ziele,treffer:s.stats.hits}
  ereignisse=[];marken=[];ziele=[];zuendungen.clear()
  // Den Ring erst beim Übergang in die Ruhephase trennen. Nach dem
  // letzten Effekt bleibt die Serie erhalten, auch wenn man lange wartet.
  if(s.t>bis&&serie===lauf)lauf=lauf.slice()
  lauf.push(punkt)
  while(lauf.length>450||lauf[0].t<s.t-15)lauf.shift()
  if(s.t<=bis)serie=lauf
 }
 function event(s,a){
  if(!s.probe53)return
  if(a.type==='shot'){
   marke('Schuss');bis=s.t+3;letzter=-1
  }
  if(a.type==='contacts'&&!a.blocked)marke('Taser · Kontakt')
  if(a.type==='damage'&&a.kind==='pane')marke('Glasbruch')
  const hilfe=hilfemarke56(a)
  if(hilfe&&s.enemies[hilfe.ziel])marke(hilfe.text,hilfe.ziel)
  if(filmEreignisse.has(a.type)&&ereignisse.length<128){
   const kopie=structuredClone(a),key=a.detail?.token
   if(key&&typeof key==='object'){
    if(!salven.has(key))salven.set(key,{})
    kopie.detail.token=salven.get(key)
   }
   ereignisse.push(kopie)
  }
  const zuendung=a.type==='sound'&&a.name==='igniteBody'&&s.enemies[a.detail?.target]?.burn
  if(zuendung){
   const e=s.enemies[a.detail.target]
   a={type:'blood',target:e.id,thermal:true,bodyZone:e.burn.anchor}
  }
  if(a.type==='blood'||a.type==='nachstoss'){
   if(!s.enemies[a.target])return
   // Die Zündung hat ein eigenes Geräusch, aber nur bei indirektem
   // Feuer eine eigene Marke. Echte Schüsse (auch Akimbo) nie zusammenlegen.
   const alt=zuendungen.get(a.target)
   if(zuendung&&alt)return
   text=treffertext53(s,a);fokus=a.target;lp=restLp(s.enemies[fokus])
   if(alt?.ersatz)marken[alt.index]='Ziel '+(fokus+1)+' · '+text
   else marke(text,fokus)
   zuendungen.set(fokus,{ersatz:!!zuendung,index:marken.length-1})
   bis=s.t+3
   // Immer die neue Serie sichern, selbst bei sofortiger Pause.
   serie=lauf
   letzter=-1
  }
 }
 return {bild,event,get text(){return text},get serie(){return serie.length?serie:lauf}}
}
export function schaden54(s){
 return Math.round(s.enemies.reduce((n,e)=>n+Math.max(0,(e.startLp54??85)-restLp(e)),0)*10)/10
}
// Der erste sichtbare Schuss ist in beiden Filmen der Nullpunkt.
// Ein Ausschnitt ohne Schuss bleibt ab dem ersten gespeicherten Bild abspielbar.
export function zeitachse55(reihen){
 const start=reihe=>reihe.find(q=>q.ereignisse.some(e=>e.type==='shot'))?.t??reihe[0].t
 const nullpunkt=reihen.map(r=>r?.length?start(r):0)
 let anfang=0,ende=0,maximum=1
 reihen.forEach((r,j)=>{
  if(!r?.length)return
  anfang=Math.min(anfang,r[0].t-nullpunkt[j])
  ende=Math.max(ende,r.at(-1).t-nullpunkt[j])
  for(const f of r)maximum=Math.max(maximum,f.schaden)
 })
 const dauer=Math.max(.001,ende-anfang)
 return {nullpunkt,maximum,anteil:(j,t)=>(t-nullpunkt[j]-anfang)/dauer,
  zeit:(j,x)=>nullpunkt[j]+anfang+x*dauer,
  wechseln:(i,j,t)=>t-nullpunkt[i]+nullpunkt[j]}
}
export function standbild53(frame){
 const s=JSON.parse(frame.daten)
 laden53(s)
 return s
}

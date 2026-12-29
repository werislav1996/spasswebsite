// Freie Probe im vorhandenen Übungshof. Geschosse, Schaden, Dienst und
// Körper laufen ab Kontakt über die gleichen Funktionen wie im Einsatz.
import {makeGun,MODULE} from './weapons.js'
import {initialAmmo,loadTypes} from './munition.js'
import {config,setConfig,targetSlot} from './ausruestung.js'
import {neuesModul} from './unterlauf.js'
import {injure} from './combat.js'
import {koerper} from './impact-pose.js'
import {stand53,laden53} from './spritzer-bestand53.js'
import {face} from './space.js'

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
 const [mitte,start]=({3:[18,69.1],6:[17.2,68.6],12:[18,65.5],20:[18,67.5]})[distanz]
 Object.assign(s.p,{x:mitte,z:start,yaw:0,pitch:Math.atan2((haltung==='knie'?.946:1.28)-s.p.eye,distanz)})
 const posten=s.enemies
 s.enemies=Array.from({length:anzahl},(_,i)=>{
  const reihe=Math.floor(i/3),x=mitte+[0,-1.42,1.42][i%3]+(reihe%2?.59:0),z=start-distanz-reihe*1.4
  const e=structuredClone(posten[i%3])
  Object.assign(e,{x,z,id:i,home:{x,y:0,z},yaw:face({x,z},s.p),duck:haltung==='knie'?.335:0,
   visor:schutz?2:0,vest:schutz?46:0,helmetOff:!schutz,raise:.25})
  return e
 })
 if(haltung==='verletzt'){
  for(const e of s.enemies){
   const p=koerper(e,s.t)
   injure(s,e,16,p.armL,'pistol',()=>{},{direct:true,owner:'player',velocity:{x:0,y:0,z:-1},contact:{zone:'armL',grade:.86}})
   e.probeVorher53=e.hit
  }
  s.stats.hits=0;s.hit=-10
 }
 return s
}
export function ziel53(s,e){
 if(e.burn||e.hit>(e.probeVorher53??-1)||e.impact?.posture&&e.impact.posture!=='stand')return false
 const lauf=s.probe53.haltung==='lauf'
 if(lauf){
  // Der Mittelgang lässt im Pulk weniger Platz für den Querweg.
  const r=s.enemies.length===1?1.72:.59
  e.x=e.home.x+r*Math.sin(s.t*2.15)
  e.yaw=Math.cos(s.t*2.15)>0?Math.PI/2:-Math.PI/2
  e.walk=Math.abs(r*2.15*Math.cos(s.t*2.15))
 }else e.walk=0
 e.aim=null;e.wind=0;e.burstLeft=0
 return true
}

const namen={head:'Kopf',chest:'Brust',vest:'Weste',back:'Rücken',abdomen:'Bauch',face:'Gesicht',helmet:'Helm',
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
 return teil+seite+' · '+aktion+(e?' · '+Math.max(0,Math.ceil(e.hp))+' LP':'')
}

const filmEreignisse=new Set(['blood','nachstoss','kill','shot','sound','mechanic','impact','boom','kopf',
 'flameContact','brandfront','hostile','say','gas','flash','embers','trace','ladung','damage','contacts','raupenschuss'])
// Maximal fünf Sekunden gepufferte Zustände plus die letzte Trefferserie.
// Beim Abspielen werden keine Eingaben, KI- oder Schadensschritte wiederholt.
export function aufnahme53(){
 let lauf=[],serie=[],bis=-1,ereignisse=[],text='',fokus=0,letzter=-1
 function bild(s){
  if(!s.probe53||s.mode!=='play'||s.t-letzter<1/30-1e-6)return
  letzter=s.t
  // Ausrüstung, Pose und Treffer an der Figur gehören zum Bild. Die
  // gespeicherte Werkstatt aller anderen Modelle gehört nicht dazu.
  const daten=stand53({...s,w:{...s.w,mods:{},rack:{}},items:{}})
  const punkt={t:s.t,daten,text,fokus,ereignisse}
  ereignisse=[]
  lauf.push(punkt)
  while(lauf.length>150)lauf.shift()
  if(s.t<=bis)serie=lauf.slice()
 }
 function event(s,a){
  if(!s.probe53)return
  if(filmEreignisse.has(a.type)&&ereignisse.length<128)
   ereignisse.push(structuredClone(a))
  if(a.type==='sound'&&a.name==='igniteBody'&&s.enemies[a.detail?.target]?.burn){
   const e=s.enemies[a.detail.target]
   a={type:'blood',target:e.id,thermal:true,bodyZone:e.burn.anchor}
  }
  if(a.type==='blood'||a.type==='nachstoss'){
   text=treffertext53(s,a);fokus=a.target
   bis=s.t+3
   // Immer die neue Serie sichern, selbst bei sofortiger Pause.
   serie=lauf.slice()
   letzter=-1
  }
 }
 return {bild,event,get text(){return text},get serie(){return serie.length?serie:lauf}}
}
export function standbild53(frame){
 const s=JSON.parse(frame.daten)
 laden53(s)
 return s
}

// Eingabe-Integration ohne Browser und ohne Hardware. Nur die Umgebung von
// Canvas, Pointer-Lock, Tasten, Touchknöpfen und navigator ist synthetisch.
// Sämtliche Spielbefehle kommen erneut aus input.sample und leitstand.merge.
import assert from 'node:assert/strict'
import {input} from '../controls.js'
import {leitstand} from '../leitstand.js'
import {eingabeart} from '../eingabeart.js'
import {slotNumber} from '../ausruestung.js'
import {zoom} from '../weapons.js'
import {karte} from '../swiss-karte.js'
import {aufgabe} from '../swiss-einsatz.js'
import {newGame} from '../mission.js'
import {angle,dist,eyes,face,len} from '../space.js'
import {spielen} from './swiss-weg.mjs'

const art=process.argv[2]||'tastatur'
assert(['tastatur','touch','pad'].includes(art),'Gerät als Argument: tastatur, touch oder pad')
const m=karte('swiss08'),s=newGame(false,m.id)
assert.equal(m.name,'Réduit')
s.difficulty='normal'
const noop=()=>{},symbol=new Map(),listeners=new Map()
let now=0,auswahl
function knopf(id){
 if(!symbol.has(id))symbol.set(id,{
  dataset:{key:id},offsetWidth:150,hidden:id==='weaponWheel',children:[],
  setPointerCapture:noop,removeAttribute:noop,firstElementChild:{style:{},removeAttribute:noop},
  style:{setProperty:noop},classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},
  addEventListener:noop,setAttribute:noop,getAttribute:()=>null,append:noop,
  closest(key){return key==='[data-key]'&&id!=='view'?this:null},
  requestPointerLock(){document.pointerLockElement=this;sende('pointerlockchange')}
 })
 return symbol.get(id)
}
const horche=(name,fn)=>{
 if(!listeners.has(name))listeners.set(name,[])
 listeners.get(name).push(fn)
}
function sende(type,daten={}){
 for(const fn of listeners.get(type)||[])fn({type,timeStamp:now,target:knopf('view'),preventDefault:noop,...daten})
}
const geraet={connected:true,index:0,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false}))}
Object.assign(globalThis,{window:globalThis,innerWidth:844,innerHeight:390,location:{search:''},
 document:{addEventListener:horche,getElementById:knopf,querySelector:knopf,
  createElement:()=>knopf('Eintrag'),createTextNode:String},
 addEventListener:horche,matchMedia:()=>({matches:art==='touch'})})
Object.defineProperty(globalThis,'navigator',{value:{getGamepads:()=>art==='pad'?[geraet]:[]},configurable:true})
Object.defineProperty(performance,'now',{value:()=>now,configurable:true})
const opt={sensitivity:1,aimSensitivity:1,assist:0,autoAmmo:true,autoCare:true,dive:'sprint',impulse:.5}
const controls=input(()=>s,()=>opt,noop),pad=leitstand(()=>s,noop,noop,noop,noop,opt)
const aktiv=new Set(),stat={schritte:0,blick:0,nutzung:0,feuer:0,lift:0,film:0}
if(art==='tastatur')controls.lock()
pad.poll(now)
function halte(name,zustand,fn){
 if(!!zustand===aktiv.has(name))return
 if(zustand)aktiv.add(name);else aktiv.delete(name)
 fn(!!zustand)
}
function taste(code,zustand){
 halte(code,zustand,an=>sende(an?'keydown':'keyup',{code}))
}
function finger(typ,pointerId,key='view',clientX=600,clientY=195){
 sende('pointer'+typ,{pointerType:'touch',pointerId,target:knopf(key),clientX,clientY})
}
function tippe(key){
 finger('down',3,key)
 finger('up',3,key)
}
const achse=n=>n?Math.sign(n)*(.17+.83*Math.pow(Math.min(1,Math.abs(n)),1/1.45)):0
const begrenze=(x,n)=>Math.min(n,Math.max(-n,x))
function eingabe(q,i){
 now+=1000/120
 // Der Automat dreht sich bei endlichem Stellweg so lange zum freiliegenden
 // Monitor, bis die Produktionsregel ihn erkannt hat.
 if(!q.sw.evidence&&len(q.p,m.nodes.Regie)<6.9&&!i.fire){
  const [text,ziel]=aufgabe(q)
  if(text==='Aufnahme ansehen · Regie'){
   const [x,y,z]=ziel,p=eyes(q.p)
   Object.assign(i,{dx:angle(face(p,{x,y,z})-p.yaw),dy:Math.atan2(y-p.y,dist(p,{x,y,z}))-p.pitch,x:0,z:0})
  }
 }
 const dx=i.dx||0,dy=i.dy||0,f=Math.sqrt(zoom(q.w))
 const schritt=(art==='pad'?3.34/120:art==='touch'?.32:.21)/f
 const wendet=Math.abs(dx)>schritt+.00001||Math.abs(dy)>schritt*.76+.00001
 const x=wendet?0:i.x||0,z=wendet?0:i.z||0,feuer=i.fire&&!wendet
 if(i.slot!=null)auswahl=i.slot
 if(auswahl===q.w.slot)auswahl=undefined
 const wechsel=auswahl!=null
 if(process.env.REDUIT_TRACE&&stat.schritte%1200===0)
  console.log('Zeit',Math.round(now/1000),'Waffe',q.w.slot,q.w.slots.map(g=>[g.id,g.mag,g.reserve]),'HP',q.p.hp,'Schüsse',q.stats.shots)
 if(art==='tastatur'){
  taste('KeyW',z>.38);taste('KeyS',z<-.38)
  taste('KeyA',x<-.38);taste('KeyD',x>.38)
  taste('KeyF',i.use);taste('KeyR',i.reload)
  for(let j=0;j<3;j++)taste('Digit'+slotNumber(j),wechsel&&j===auswahl)
  if(i.pressed)halte('feuer',false,()=>sende('mouseup',{button:0}))
  halte('feuer',feuer,an=>sende(an?'mousedown':'mouseup',{button:0}))
  halte('ziel',i.aim,an=>sende(an?'mousedown':'mouseup',{button:2}))
  sende('pointermove',{pointerType:'mouse',movementX:begrenze(dx*f/.0021,100),movementY:begrenze(-dy*f/.0021,100)})
 }else if(art==='touch'){
  halte('gehen',x||z,an=>finger(an?'down':'up',1,'view',130,210))
  if(x||z)finger('move',1,'view',130+51*x,210-51*z)
  if(dx||dy){
   finger('down',2)
   finger('move',2,'view',600+begrenze(dx*f/.0046,75),195-begrenze(dy*f/.0046,75))
   finger('up',2)
  }
  if(i.pressed)halte('feuer',false,()=>finger('up',4,'fire'))
  halte('feuer',feuer,an=>finger(an?'down':'up',4,'fire'))
  halte('ziel',i.aim,()=>tippe('aim'))
  if(i.reload)tippe('reload')
  if(wechsel)tippe('swap')
  if(i.use)tippe('use')
 }else{
  geraet.axes=[x,-z,dx/schritt,-dy/(.76*schritt)].map(achse)
  const t=geraet.buttons
  t[0].pressed=!!i.use&&!t[0].pressed
  t[2].pressed=!!i.reload&&!t[2].pressed
  t[3].pressed=wechsel&&!t[3].pressed
  t[6].pressed=!!i.aim;t[7].pressed=!!feuer
 }
 pad.poll(now)
 const bef=pad.merge(controls.sample(now),q,1/120)
 stat.schritte++
 if(bef.dx||bef.dy)stat.blick++
 if(bef.use)stat.nutzung++
 if(bef.fire)stat.feuer++
 if(q.sw.seat==='lift')stat.lift++
 for(const k of Object.keys(i))delete i[k]
 Object.assign(i,bef)
}
const daten=spielen(s,0,e=>{
 if(e.type==='hint'&&e.text==='Machtübergabe in Bern · Kopie gesichert')stat.film++
},{zuFuss:eingabe,vorTakt:eingabe,nachTakt:(q,i)=>controls.applied(q,i)})
assert.equal(s.mode,'report')
assert.equal(eingabeart,art)
assert.equal(stat.film,1)
assert(stat.lift&&stat.nutzung>=2&&stat.feuer&&stat.blick)
console.log(JSON.stringify({art,simulation:'Node',id:m.id,...stat,sekunden:daten.sekunden,hp:daten.hp}))

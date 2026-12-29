// Dieselbe Spieluhr steuert Schallquellen, Schrittweite des Gehörs und Anzeige.
// Weder die Audiohardware noch die Lautstärke des Spielers bestimmen die KI.
import {teppich} from './schicht-ausbau.js'
import {fracht} from './kran.js'
import {tramPose} from './extras.js'

const cut=n=>Math.max(0,Math.min(1,n))
const falloff=(p,x,y,z,r)=>cut((1-Math.hypot(p.x-x,(p.y-y)*1.5,p.z-z)/r)*1.42)
const windowAt=(age,length,rise=.14,fall=.35)=>cut(age/rise)*cut((length-age)/fall)
export const cycles={
 gust:[10.9,2.25,3.18],wire:[13.6,5.15,2.42],horn:[31.5,5.38,1.46],
 chain:[8.2,2.8,1.72],pressure:[7.25,1.85,1.64],sorting:[9.7,4.55,1.31],
 count:[8.84,3.84,1.24]
}
export function pulse(s,key){
 const [every,start,duration]=cycles[key],age=(s.t-start)%every
 const amount=s.t>=start?windowAt(age,duration,key==='gust'?.66:.11,key==='gust'?.91:.31):0
 return {age,amount,index:Math.floor((s.t-start)/every)}
}
export function liftLevel(s){
 const after=s.flags?.lift&&Number.isFinite(s.openAt)?.84*windowAt(s.t-s.openAt,1.29):0
 const counter=!s.flags?.riding?pulse(s,'wire').amount*.84:0
 return Math.max(liftSpeed(s),after,counter)
}
export function liftSpeed(s){
 const lift=s.transit?.kind==='lift'?s.transit:null
 if(!lift)return 0
 const phase=cut(((s.t-lift.start)/lift.duration-.1)/.81)
 return 4*phase*(1-phase)
}
export function railSpeed(s){
 if(s.shuntHeld)return 0
 // Die Pendelzüge haben dasselbe Geschwindigkeitsprofil, um 8 s versetzt.
 const a=cut((((s.shuntTime??s.t)%8)-2.2)/3)
 return 4*a*(1-a)
}
// Die Schallposition sitzt am nächsten Wagen. Das Tunnelband umfasst zehn
// Joche von 8,71 m und wiederholt sich nach jeweils 180 m freier Strecke und Tunnel.
// Der Ostflügel reicht bis x=68. Zug und Schall bleiben jenseits des Perrons.
export const nebengleis=side=>side>0?74:-4
export function bahnfahrt(t,side,p){
 const phase=(t+(side>0?11:0))%24,inbound=cut(phase/8),out=cut((phase-17)/7)
 const smooth=v=>v*v*(3-2*v)
 const head=-77+141*smooth(inbound)+117*smooth(out)
 const speed=4*(inbound*(1-inbound)+out*(1-out))
 return {x:nebengleis(side),z:Math.max(head-58,Math.min(head+8,p.z)),head,speed}
}
export const tunnelBand=(t,n)=>(t*19+180*n+136)%540-180
const tunnelOrt=(t,z)=>((z-tunnelBand(t,0)+4.355)%180+180)%180
export const imTunnel=(s,p=s.p)=>windowAt(tunnelOrt(s.t,p.z),87.1,3.6,3.6)
export const tunnelVorlauf=(t,z)=>Math.max(0,(tunnelOrt(t,z)-87.1)/19)
export function floorGain(s,p=s.p){
 if(teppich(s,p))return .64
 return s.op==='vault'&&p.y<.4&&(p.z>60||p.x>51&&p.z>24)?1.48:1
}
const quiet={amount:0,label:''}
// Die Wolke bleibt sechs Sekunden sichtbar, der Druck fällt früher ab.
export const steamAge=(s,q)=>s.t-q.until+6
function mask(s,p){
 if(!s.op||s.mode==='finale'||!p)return quiet
 let amount=0,label=''
 function take(level,text){
  if(level>amount){amount=level;label=text}
 }
 if(s.sw?.ride)for(const v of s.sw.ride.flotte){
  if(v.state!=='fahrt'||!v.speed)continue
  const motor=Math.min(1,Math.abs(v.speed)/9)
  take(.48*motor*falloff(p,v.x,v.y+1,v.z,v.kind==='tank'?25:18),'Motorengeräusch')
 }
 for(const q of s.clouds||[])if(q.steam)
  take(windowAt(steamAge(s,q),2.49,.065,.36)*falloff(p,q.x,q.y,q.z,15),'Dampfstoss')
 switch(s.op){
 case 'bahnhof':{
  for(const side of [-1,1]){
   const q=bahnfahrt(s.t,side,p)
   take(q.speed*falloff(p,q.x,1.1,q.z,23),'Zugeinfahrt')
  }
  break
 }
 case 'hotel':take(liftSpeed(s)*falloff(p,24,p.y,25.6,16),'Glaslift');break
 case 'server':
  if(s.flags.kaltA)take(.53*falloff(p,31,1.2,10,18),'Kühlkreis A')
  if(s.flags.kaltB)take(.53*falloff(p,31,1.2,55,18),'Kühlkreis B')
  break
 case 'zug':take(.72*imTunnel(s,p),'Tunnelfahrt');break
 case 'sturm':
  take(windowAt(s.t%13-3.24,2.18,.055,.86)*falloff(p,16,6,14,115),'Donner')
  break
 case 'villa':
  if(s.flags.satz)take(.7*falloff(p,47,1.3,35,22),'Privatdruck')
  break
 case 'tower':{
  const roof=cut((p.y-12.2)/2.7)
  take(.92*roof*pulse(s,'gust').amount,'Windböe')
  take(liftLevel(s)*falloff(p,29,Math.min(10,Math.max(5,p.y)),3.41,17),'Liftmotor')
  break
 }
 case 'depot':{
  const speed=railSpeed(s)
  if(speed)for(const x of [10,84]){
   const {z}=tramPose(s,x),dz=p.z-z
   take(speed*falloff(p,x,.6,z+Math.max(-8,Math.min(8,dz)),21),'Rangierfahrt')
  }
  break
 }
 case 'port':{
  take(pulse(s,'horn').amount*falloff(p,88,6,32,68),'Schiffshorn')
  const chain=pulse(s,'chain')
  if(!s.flags?.crane&&s.mode!=='crane')take(chain.amount*.86*falloff(p,fracht(s,0).x,12,73.7,32),'Krankette')
  break
 }
 case 'tunnel':{
  const h=pulse(s,'pressure'),x=h.index%2?94:63
  take(h.amount*falloff(p,x,2.1,15,33),'Druckablass')
  take(.81*pulse(s,'sorting').amount*falloff(p,p.x<47?18:81,1.7,p.x<47?52:57,26),'Sortieranlage')
  break
 }
 case 'vault':{
  const [x,y,z]=counterPosition(p)
  take(.83*pulse(s,'count').amount*falloff(p,x,y,z,22),'Zählwerk')
  break
 }
 }
 return {amount,label}
}
export function counterPosition(p){
 return p.z<24?[78,1.3,20]:p.x>51?[77,1.3,67]:p.z>60?[23,1.3,72]:[25,1.3,36]
}
export const noiseAt=(s,p=s.p)=>mask(s,p).amount
export function noiseCue(s,p=s.p){
 const {amount,label}=mask(s,p)
 return amount>=.34?label:''
}

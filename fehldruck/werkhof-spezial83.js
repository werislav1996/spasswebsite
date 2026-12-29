import {versatz86} from './werkhof-vorstoss86.js'
// Rollen teilen die bestehenden Dienstprofile, Deckungs- und Trefferroutinen.
// Spezialaktionen können durch Betäubung, Deckung oder den Verlust des
// Bedieners ausfallen. Zeitangaben sind Simulationssekunden.
import {klettern84,elektronik84 as elektronik} from './werkhof-vorstoss84.js'
import {rolle85,schwimmen85} from './werkhof-verbaende85.js'
import {aktiv85} from './werkhof-posten85.js'
import {eyes,dist,len,angle,clamp,face,clear,stand,sound} from './space.js'
import {hofSicht} from './werkhof-sicht.js'
import {freieSchussbahn,freieSicht} from './dienst-sicht.js'
export {sichtweite83} from './werkhof-sicht.js'
import {ausserhalbHof} from './werkhof-plan.js'

const melden=(h,t,m)=>{h.meldung=m;h.warnBis=h.zeit+t}
const rollen={
 pionier:'Pionier',sanitaeter:'Sanitäter',nachtsicht:'Nachtwache mit Restlichtverstärker',
 stoersender:'Störsender',drohne:'Drohnenoperator',sturmtrupp:'Sturmtrupp',mgtrupp:'MG-Trupp',
 flammen:'Flammentrupp',techniker:'Techniker',fallschirm:'Fallschirmjäger',abseiler:'Seilkommando'
}
export function rolle83(h,e){
 if(rollen[e.typ])e.rang={name:rollen[e.typ]}
 if(e.typ==='sturmtrupp'){
  e.vest=58;e.visor=2;e.hp=128
 }
 if(e.typ==='boss'){
  const chef=h.plan.boss||'Korrektor'
  e.boss83=chef
  e.hp+=Math.min(200,h.welle*5)
  if(chef==='Bastionschef'){e.hp+=160;e.visor=2}
  if(chef==='Panzerwart'){e.vest=90;e.visor=2}
  h.boss={name:'Boss · '+chef,hp:e.hp,max:e.hp,verstärkt:false}
 }
 rolle85(e)
 e.max83=e.hp
}

// Freie, auch von oben geprüfte Landeplätze. Jeder führt zur nächsten
// Wegmarke auf der entsprechenden Anmarschspur. Sind alle besetzt,
// wird der Jäger am verdeckten Einstieg seiner angekündigten Front abgesetzt.
const absprung={
 Nord:[[-12,-19,0,4],[-11,-25,2,5]],West:[[-24,-16,0,5],[-35,-16,0,4]],
 Süd:[[-17,18,0,5],[-25,18,0,5]],Ost:[[27,18,1,5],[35,18,1,4]]
}
export function abwurf83(s,a,aktiv){
 for(const [x,z,weg,etappe] of absprung[a.front]){
  const q={x,y:0,z}
  if(dist(s.p,q)<10||aktiv.some(e=>dist(e,q)<5)||!stand(s,x,0,z,.5,2.15)||
      !clear(s,{x,y:.05,z},{x,y:34,z}))continue
  return {q,weg,etappe}
 }
}
export function leine83(s,e,v,emit){
 const seil=!!v
 const oben=seil?v.y:30
 e.y=oben-(seil?2:0)
 e.hang83={start:s.t,oben,x:e.x,z:e.z,seil,heli:v?.id,dauer:seil?2.15:e.typ==='luftjaeger'?3.9:5.3}
 e.probe=s.t+e.hang83.dauer+3
 sound(emit,e.typ==='luftjaeger'?'hofLandung85':'hofSeil',e)
 melden(s.hof,2,seil?'Abseilen · '+e.front:'Fallschirm · '+e.front)
}
export function sinken83(s,e,dt){
 const a=e.hang83
 if(!a)return
 if(a.ortsfest86)return versatz86(s,e,dt)
 if(a.schwimmen85)return schwimmen85(s,e)
 if(a.einstieg84)return klettern84(s,e,dt)
 const u=clamp((s.t-a.start)/a.dauer)
 if(e.hp&&a.seil&&!s.hof.wagen.some(v=>v.id===a.heli&&v.hp)){
  delete e.hang83;delete e.gang
  e.vy=0;e.probe=s.t+3
  return
 }
 if(!e.hp)a.fall=true
 if(a.fall){
  a.tempo=(a.tempo||3.5)+9.81*dt
  e.y=Math.max(0,e.y-a.tempo*dt)
 }else{
  // Am Seil erst beschleunigen und über dem Boden abfangen. Die Kappe
  // pendelt leicht, die Füsse setzen genau am freigeprüften Punkt auf.
  e.y=a.seil?(a.oben-2)*(1-u*u*(3-2*u)):a.oben*(1-u)*(1-u*.24)
  e.x=a.x+(a.seil?.06:.44)*Math.sin(u*3*Math.PI)*Math.sin(u*Math.PI)
 }
 e.walk=e.wind=0
 if(e.y<=.001){
  e.y=0;e.x=a.x;e.z=a.z;e.probe=s.t+3;e.stun=Math.max(e.stun,s.t+.18)
  delete e.hang83;delete e.gang
 }
}

function fokus(e,ziel,dt){
 const d=angle(face(e,ziel)-e.yaw)
 e.yaw+=clamp(d,-dt*4,dt*4)
 e.wind=e.walk=e.sabotage=0
 e.visible=false
 return Math.abs(d)<.21
}
function helfer(s,e,dt,emit){
 const technik=e.typ==='techniker'
 const anlage=technik?s.hof.versorgung.bauten:s.enemies
 const gültig=b=>{
  if(technik)return elektronik.has(b.art)&&aktiv85(s.hof,b)&&b.rest&&!(b.ausBis83>s.hof.zeit)&&Math.abs(b.y-e.y)<1.3&&dist(e,b)<4.5&&
   freieSicht(s,eyes(e),{x:b.x,y:b.y+.86,z:b.z},false,null,.42)
  return b!==e&&b.hp>0&&b.hp<b.max83&&!b.escaped&&!b.resigned&&!b.burn&&!b.ko&&
   len(e,b)<4.5&&freieSicht(s,eyes(e),eyes(b))
 }
 if(!e.hilfe83&&s.t>=(e.suche83||0)){
  e.suche83=s.t+.3
  const ziel=anlage?.find(gültig)
  if(ziel){
   e.hilfe83={ziel,bis:s.t+1.1}
   sound(emit,technik?'hofHacker':'latch',e)
   if(technik)melden(s.hof,1.15,'Techniker · Eingriff am Posten')
  }
 }
 const q=e.hilfe83
 if(!q)return false
 if(!anlage.includes(q.ziel)||!gültig(q.ziel)){delete e.hilfe83;return false}
 fokus(e,q.ziel,dt)
 if(s.t>=q.bis){
  if(technik){
   q.ziel.ausBis83=s.hof.zeit+8
   melden(s.hof,2,'Posten gestört · 8 s')
  }else q.ziel.hp=Math.min(q.ziel.max83,q.ziel.hp+32)
  e.suche83=s.t+6;delete e.hilfe83
 }
 return true
}

function stoeren(s,e,emit){
 const h=s.hof,a=h.luft
 if(!a||s.t<(e.impuls83||0)||ausserhalbHof(e.x,e.z)||dist(s.p,e)>48)return
 e.impuls83=s.t+8
 a.stoerung=h.stoerung=Math.max(a.stoerung||0,h.zeit+2.4)
 melden(h,2.4,'Datenlink gestört')
 sound(emit,'hofHacker',e)
}
function feuer(s,e,dt,emit,hurt){
 const typ=e.typ,mg=typ==='mgtrupp',drohne=typ==='drohne'
 const reichweite=mg?36:drohne?32:10
 const t=s.t,b=eyes(s.p)
 if(!e.salven83){
  if(t<(e.pause83||0)||e.reload>t||e.wind||len(e,s.p)>reichweite||ausserhalbHof(e.x,e.z))return false
  e.pause83=t+.17
  const a=eyes(e)
  if(drohne){
   const hoch={...a,y:e.y+3.45}
   if(!clear(s,a,hoch,.02))return false
   a.y=hoch.y
  }
  // Diese Salven lösen direkten Schaden aus. Eine intakte Scheibe
  // zwischen Quelle und Ziel bleibt deshalb auf der ganzen Strecke dicht.
  if(!hofSicht(s,e,a,b,reichweite,false)||!freieSchussbahn(s,e,a,b))return false
  delete e.geraeusch
  const ab=t+(mg?1.3:drohne?1.65:.86)
  e.salven83={von:t,ab,schuss:ab,rest:mg?9:drohne?2:5,pos:a}
  sound(emit,drohne?'hofDrohne':mg?'heavyWarn':'scopeWarn',a,mg?'lmg':'rifle')
  melden(s.hof,1,drohne?'Drohnenanflug':mg?'MG in Stellung':'Flammenwerfer')
 }
 const q=e.salven83,a=q.pos
 if(len(e,s.p)>reichweite+1||!hofSicht(s,e,a,b,reichweite+1,false)||
    t>=q.schuss&&!freieSchussbahn(s,e,a,b)){
  delete e.salven83;e.pause83=t+1.1;return false
 }
 e.raise=t
 if(!fokus(e,b,dt)||t<q.schuss)return true
 q.schuss=t+(mg?.11:drohne?.32:.15)
 const id=mg?'lmg':drohne?'mp':'flamer'
 if(!drohne)e.shotAt=t
 emit({type:'hostile',id,pos:a,end:b,time:t})
 if(!mg&&!drohne){
  e.flamm83={ab:t,bis:t+.19,pos:a,ziel:b}
  s.hof.gluht83={pos:a,ab:t+.55,bis:t+1.5}
 }
 hurt(s,mg?2:drohne?5:3,{...a,kind:mg||drohne?'round':'flame'},emit)
 if(!--q.rest){
  delete e.salven83;e.pause83=t+(drohne?10:5);e.shot=t+1.7
 }
 return true
}
export function spezial83(s,e,dt,emit,hurt){
 if(e.typ==='stoersender'||e.boss83==='Funkmeister'||e.boss83==='Bastionschef')stoeren(s,e,emit)
 if(e.typ==='sanitaeter'||e.typ==='techniker')return helfer(s,e,dt,emit)
 if(['drohne','flammen','mgtrupp'].includes(e.typ)&&!e.disarmed&&!e.auftrag)return feuer(s,e,dt,emit,hurt)
 return false
}
export function unterbrechen83(e){
 delete e.salven83;delete e.hilfe83;delete e.flamm83;delete e.aktion85
}
export function nachglut83(s,hurt,emit){
 const q=s.hof.gluht83
 if(!q)return
 if(s.hof.phase!=='welle'||s.t>q.bis){delete s.hof.gluht83;return}
 if(s.t>=q.ab){
  q.ab=s.t+.55
  hurt(s,2,q.pos,emit)
 }
}

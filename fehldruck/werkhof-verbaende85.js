// Sondermanöver ersetzen den normalen Dienst nur während ihrer Ansage.
// Nach Abbruch bleibt die bisherige Wegmarke gültig. Pro Gegner höchstens
// eine Aktion und drei Drohnen, auch bei endlosen Wellen.
import {angle,clamp,dist,eyes,face,len,clear,sound,stand} from './space.js'
import {freieSchussbahn,freieSicht} from './dienst-sicht.js'
import {hofSicht} from './werkhof-sicht.js'
import {ausserhalbHof} from './werkhof-plan.js'
import {bezirke84,imBesitz} from './werkhof-felder85.js'
import {aktiv85} from './werkhof-posten85.js'
import {deckungNeu} from './werkhof-basis82.js'
import {elektronik84} from './werkhof-vorstoss84.js'

// Dienstgrad, Trefferpunkte, Schutzweste, Visier, Warnsignal.
const rollen={
 operator:['Schwarmoperator',94,20,0,'hofOperator85'],
 bastionsschild:['Schwerer Schildträger',155,71,2,'hofBollwerk85'],
 sprenger:['Sprengstoffspezialist',114,33,1,'hofLadung85'],
 luftjaeger:['Schwerer Fallschirmjäger',133,65,2,'hofLandung85'],
 schwimmer:['Kampfschwimmer',100,24,1,'hofTaucher85'],
 elektroniker:['Elektronischer Störtrupp',104,29,0,'hofStoerung85'],
 kommandeur:['Gepanzerter Elitekommandeur',196,88,2,'hofBefehl85'],
 mechaniker:['Fahrzeugmechaniker',104,36,0,'hofMechaniker85'],
 beobachter:['Scharfschützenbeobachter',97,23,0,'hofPeilung85'],
 rueckeroberer:['Rückeroberungstrupp',123,42,1,'hofRueckeroberung85']
}
export function rolle85(e){
 const r=rollen[e.typ]
 if(!r)return
 e.rang={name:r[0]};e.hp=r[1];e.vest=r[2];e.visor=r[3]
 e.suche85=0
}
// Die Taucher beginnen unter der Wasseroberfläche, westlich der Fährspur.
// Am Kai erst hochziehen, dann über die 1,35 m hohe Kante schwingen.
export function tauchplatz85(s,aktiv){
 for(const x of [-38,-35,-32]){
  const q={x,y:0,z:93.7}
  if(dist(s.p,q)>=10&&!aktiv.some(e=>Math.abs(e.x-x)<2&&e.z>91)&&stand(s,x,0,q.z,.5,2.15))return q
 }
}
export function tauchen85(s,e,emit){
 e.hang83={schwimmen85:true,start:s.t,dauer:5.4,x:e.x,z:e.z}
 e.y=-2.2;e.z=106;e.yaw=0
 e.probe=s.t+8.4
 sound(emit,rollen.schwimmer[4],e)
}
export function schwimmen85(s,e){
 const a=e.hang83,u=clamp((s.t-a.start)/a.dauer)
 e.walk=e.wind=0
 if(!e.hp){delete e.hang83;return}
 if(u<.65){
  e.z=106-9.6*u/.65
  e.y=-2.2+.92*clamp(u/.15)+.055*Math.sin(u*30)
 }else{
  const f=(u-.65)/.35
  e.z=96.4+(a.z-96.4)*clamp((f-.38)/.44)
  e.y=f<.46?-1.28+2.78*f/.46:1.5*(1-clamp((f-.76)/.24))
 }
 if(u>=1){
  e.z=a.z;e.y=0;e.probe=s.t+3;e.stun=Math.max(e.stun,s.t+.16)
  delete e.hang83;delete e.gang
 }
}

const lebend=q=>q.hp>0&&!q.escaped&&!q.resigned&&!q.ko&&!q.abgerechnet
const schütze=q=>q.typ==='sniper'||q.typ==='fernwache'
const team=(s,e,q)=>e!==q&&lebend(q)&&!q.hang83&&len(e,q)<14&&freieSicht(s,eyes(e),eyes(q))
const werkstatt=(s,e,v)=>v.hp>0&&v.hp<v.maxHP&&!v.repariert85&&v.y===0&&
 len(e,v)<7&&freieSicht(s,eyes(e),{x:v.x,y:1,z:v.z},false,v.id)
const einbau=(s,e,b,r)=>b.rest>0&&aktiv85(s.hof,b)&&Math.abs(e.y-b.y)<.5&&dist(e,b)<r&&
 freieSicht(s,eyes(e),{x:b.x,y:b.y+.9,z:b.z},false,null,.45)
const zielkontakt=(s,e,weite)=>hofSicht(s,e,eyes(e),eyes(s.p),weite,false)
const drohnensicht=(s,e,pos,b)=>pos.hp>0&&hofSicht(s,e,pos,b,36,false)
// Zum nächsten Punkt der Deckung prüfen, damit auch die Schmalseite
// erreichbar ist und benachbarte Wände den Zugriff sperren.
function deckung(s,e,q){
 if(!q?.b.rest||Math.abs(q.low-e.y)>.5||dist(q.b,e)>3.25)return false
 return clear(s,eyes(e),{x:clamp(e.x,q.left,q.right),y:q.low+.8,z:clamp(e.z,q.back,q.front)})
}
const elektronik=(s,e,b)=>elektronik84.has(b.art)&&!(b.ausBis83>s.hof.zeit)&&einbau(s,e,b,10)
function beginnen(s,e,emit,ziel,dauer,hinweis){
 const q=e.aktion85={ziel,von:s.t,bis:s.t+dauer}
 sound(emit,rollen[e.typ][4],e)
 if(hinweis){s.hof.meldung=hinweis;s.hof.warnBis=s.hof.zeit+Math.min(2,dauer+.5)}
 return q
}
function suchen(s,e,emit){
 const h=s.hof,p=s.p
 e.suche85=s.t+.32
 switch(e.typ){
  case 'rueckeroberer':{
   const r=bezirke84.find(r=>r.k===e.front[0])
   if(r&&imBesitz(h,r)&&dist(e,r)<9.7&&Math.abs(e.y)<.4&&clear(s,eyes(e),r,.2)){
    beginnen(s,e,emit,r,45,'Rückeroberung · '+r.name)
   }
   break
  }
  case 'sprenger':{
   const b=h.deckung83?.find(q=>deckung(s,e,q))?.b
   if(b)beginnen(s,e,emit,b,1.45,'Sprengladung an der Deckung')
   break
  }
  case 'mechaniker':{
   const v=h.wagen.find(v=>werkstatt(s,e,v))
   if(v)beginnen(s,e,emit,v,2,'Fahrzeug wird repariert')
   break
  }
  case 'elektroniker':{
   const b=h.versorgung.bauten.find(b=>elektronik(s,e,b))
   if(b)beginnen(s,e,emit,b,1.6,'Störimpuls · Posten bedroht')
   break
  }
  case 'kommandeur':{
   const q=s.enemies.find(q=>team(s,e,q))
   if(q)beginnen(s,e,emit,{x:q.x,y:q.y,z:q.z},.92,'Elitekommando · Sturmangriff')
   break
  }
  case 'bastionsschild':
   if(e.shield&&len(e,p)<2.45&&zielkontakt(s,e,2.45))beginnen(s,e,emit,p,.73,'Schildschlag')
   break
  case 'beobachter':
   if(len(e,p)<60&&s.enemies.some(q=>lebend(q)&&schütze(q))&&zielkontakt(s,e,60)){
    beginnen(s,e,emit,p,1.35,'Beobachter · Sichtlinie brechen')
   }
   break
  case 'operator':{
   if(len(e,p)>35)break
   const a=eyes(e),b=eyes(p),drohnen=[]
   for(const d of [-1,0,1]){
    const q={x:e.x+d*1.6,y:e.y+(d?3.25:4.2),z:e.z,hp:1}
    if(clear(s,a,q)&&drohnensicht(s,e,q,b)&&freieSchussbahn(s,e,q,b))drohnen.push(q)
   }
   if(drohnen.length){
    const a=beginnen(s,e,emit,p,1.75,'Drohnenschwarm · Deckung suchen')
    a.drohnen=drohnen;a.index=0
   }
   break
  }
 }
}
function ausführen(s,e,q,emit,hurt){
 const h=s.hof,z=q.ziel
 switch(e.typ){
  case 'sprenger':
   if(deckung(s,e,h.deckung83.find(b=>b.b===z))){
    const pos={x:z.x,y:z.y+.85,z:z.z}
    z.rest=Math.max(0,z.rest-275);deckungNeu(h)
    sound(emit,'explode',pos,{klasse:1})
    emit({type:'boom',pos,klasse:1,id:'grenade',ball:1.65,mat:'metal'})
    if(len(pos,eyes(s.p))<3.5&&clear(s,pos,eyes(s.p)))hurt(s,20,pos,emit)
   }
   break
  case 'mechaniker':
   if(h.wagen.includes(z)&&werkstatt(s,e,z)){
    z.hp=Math.min(z.maxHP,z.hp+Math.round(z.maxHP*.35))
    z.waffenausfall=z.antriebsausfall=false;delete z.motorAus85;z.trefferTurm=0;z.repariert85=true
    sound(emit,'latch',z)
   }
   break
  case 'elektroniker':{
   let n=0
   for(const b of h.versorgung.bauten)if(elektronik(s,e,b)){
    b.ausBis83=h.zeit+6
    if(++n===3)break
   }
   if(n){h.meldung=n+' Posten gestört · 6 s';h.warnBis=h.zeit+2}
   break
  }
  case 'kommandeur':
   for(const a of s.enemies)if(team(s,e,a))a.befehl85=s.t+5
   break
  case 'bastionsschild':
   if(e.shield&&len(e,z)<2.6&&zielkontakt(s,e,2.6)){
    hurt(s,16,e,emit);sound(emit,'punch',e)
   }
   break
  case 'beobachter':
   if(zielkontakt(s,e,60))for(const a of s.enemies)if(lebend(a)&&schütze(a)){
    a.marke85=s.t+5;a.shot=Math.min(a.shot,s.t+.6)
   }
   break
  case 'operator':{
   const b=eyes(z),pos=q.drohnen[q.index++]
   if(drohnensicht(s,e,pos,b)&&freieSchussbahn(s,e,pos,b)){
    emit({type:'hostile',id:'mp',pos,end:b,time:s.t})
    hurt(s,4,{...pos,kind:'round'},emit)
   }
   if(q.index<q.drohnen.length){q.bis=s.t+.23;return}
   break
  }
 }
 e.shot=Math.max(e.shot,s.t+.6)
 e.suche85=s.t+(e.typ==='bastionsschild'?3:9)
 delete e.aktion85
}
export function taktik85(s,e,dt,emit,hurt){
 if(!e.aktion85){
  if(e.suche85>s.t||e.wind||e.reload>s.t||e.disarmed||ausserhalbHof(e.x,e.z))return false
  suchen(s,e,emit)
 }
 const q=e.aktion85
 if(!q)return false
 const z=q.ziel
 if(e.typ==='rueckeroberer'&&(!imBesitz(s.hof,z)||dist(e,z)>=10||dist(s.p,z)<=12&&Math.abs(s.p.y)<2&&clear(s,eyes(s.p),z,.2))||
    e.typ==='operator'&&!q.drohnen.some((a,i)=>i>=q.index&&drohnensicht(s,e,a,eyes(z)))||
    e.typ==='beobachter'&&!zielkontakt(s,e,60)||
    e.typ==='bastionsschild'&&(!e.shield||!zielkontakt(s,e,2.6))||
    e.typ==='mechaniker'&&!z.hp||e.typ==='sprenger'&&!z.rest){
  delete e.aktion85;e.suche85=s.t+3;return false
 }
 e.probe=s.t+3;e.walk=e.wind=e.sabotage=0;e.visible=false;e.raise=s.t
 e.yaw+=clamp(angle(face(e,z)-e.yaw),-dt*4,dt*4)
 if(s.t>=q.bis)ausführen(s,e,q,emit,hurt)
 return true
}

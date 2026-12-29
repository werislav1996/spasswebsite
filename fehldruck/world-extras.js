import {schaltkasten} from './world-nachtleitung.js'
import {arbeitsinsel,dachspur,saalschwellen} from './world-einsatzorte.js'
import {waermeVisier} from './swiss-waerme.js'
import {sonderbauteil,sonderfluegel} from './world-sonderbau.js'
import {einbau,auslage,betrieb} from './world-betrieb.js'
import {regalBild} from './world-damage.js'
import {schirm,tisch} from './world-arbeitsplatz.js'
import {wegtafel,warten,magazin,turmRundgang} from './world-verlag.js'
import {einrichtungBild} from './world-einrichtung.js'
import {industry,weather} from './world-revier.js'
import {shiftSet,shiftPiece} from './welt-schicht.js'
import {special,bank,post} from './world-below.js'
import {damagePiece,lighting,secretRoom,printLight,progress,rooftop} from './world-night.js'
import {kranPult} from './world-kran.js'
import {tramway,harbour} from './world-transport.js'
import {editions,extraPose} from './extras.js'
import {deliveryPose} from './world-maps.js'
import {pending} from './assignments.js'
import {stairwork} from './world.js'
import {waffenlicht,pressKit,black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
const T=globalThis.THREE,P=Math.PI,R=P/2,gold=0xf2ad43,blue=0x23577b,sea=0x25464e

export function buildEdition(scene,id,images){
 const root=new T.Group(),m=editions[id],k=pressKit(root),moving=[]
 const {box,sign,wire,cyl,flat,ell,halo,shade,quad,begin,end}=k
 const tower=id==='tower',port=id==='port',depot=id==='depot'
 const tunnel=id==='tunnel',vault=id==='vault'
 const accent=tower?red:port||tunnel?gold:vault?0xc6994c:blue
 const {width:w,depth:d}=m
 scene.add(root);root.name='edition-'+id
 function city(){
  // Die Stadt reicht unter die Sky-Lobby. Die Fassaden liegen ausserhalb der Spielfläche.
  const base=tower?-64:-2
  box(w/2,base-.36,d/2,240,.5,238,port?sea:slate,4)
  for(const side of [-1,1])for(let i=-2;i<10;i++){
   const x=i*13-12,z=side<0?-18: d+18
   for(const along of [true,false]){
    const cx=along?x:(side<0?-26:w+26),cz=along?z:x
    const h=(tower?34:5)+k.random()*(tower?58:29)
    box(cx,base+h/2,cz,11,h,11,charcoal,17)
    box(cx,base+h,cz,11.55,.45,11.55,black)
    box(cx,base+h+1,cz,4,2,4,slate,6)
    if(i%3===0)wire(cx,base+h+1,cz,cx,base+h+7,cz,.14,black)
    for(let j=2;j<h&&j<38;j+=3.8)for(const u of [-3,0,3]){
     const lit=k.random()>.71
     box(cx+(along?u:-side*5.54),base+h-j,cz+(along?-side*5.54:u),along?2:.1,1.5,along?.1:2,lit?0xe4b678:black,12)
    }
   }
  }
 }
 function panel(b,y,h,c,mode=0,delta=.04){
  const {x,z,w,d}=b
  box(x,y,z,w+(w<d?delta:0),h,d+(w>=d?delta:0),c,mode)
 }
 function structure(b){
  const {x,y,z,w,h,d,kind,key}=b,lo=y-h/2,hi=y+h/2,wide=w>d,L=Math.max(w,d)
  if(kind==='ortsdetail')return arbeitsinsel(k,b,m,moving)
  if(kind==='courier'||b.nurKoerper)return
  if(b.track||key==='tram'||kind==='freight'||kind==='gantry')return
  if(m.chronik&&shiftPiece(k,b,moving,m))return
  if(!m.chronik&&sonderbauteil(k,b,id))return
  if(einrichtungBild(k,b,moving))return
  if(damagePiece(k,b,moving)||special(k,b,moving,id))return
  const edge=(at,height,span,depth,c,offset=0,mode=0)=>box(x+(wide?0:offset),at,z+(wide?offset:0),wide?span:depth,height,wide?depth:span,c,mode)
  if(!['water','roof','glass','shutter','cabin'].includes(kind))shade(x,lo,z,w+1,d+1)
  if(einbau(k,b,moving))return
  switch(kind){
  case 'glass':
   box(x,y,z,w,h,d,0x7db1bb,8)
   for(let u=-L/2;u<=L/2;u+=3)box(x+(wide?u:0),y,z+(wide?0:u),.36,h,.36,black)
   for(let j=lo;j<hi-.1;j+=5)for(const n of [.18,1.12,4.59])edge(j+n,n===1.12?.085:.38,L,.39,slate)
   break
  case 'hideWall':case 'rim':case 'wall':case 'pier':case 'emblem':
   box(x,y,z,w,h,d,kind==='emblem'?charcoal:kind==='pier'?slate:kind==='rim'?steel:depot?0x947771:tunnel?0x83574a:vault?0x466253:light,depot||tunnel?2:vault?3:17)
   panel(b,lo+.18,.36,charcoal)
   panel(b,hi-.1,.2,black)
   if(h>2)panel(b,lo+1.13,.18,accent)
   if(tunnel&&h>5){panel(b,lo+.69,1.31,0x395355,3,.08);panel(b,lo+1.37,.123,gold,0,.094);panel(b,6.12,.33,charcoal)}
   if(vault&&h>5){
    panel(b,lo+.62,1.14,0x172f2a,17,.088)
    for(const Y of [1.28,1.46,h-.94,h-.64])panel(b,lo+Y,.094,accent,0,.11)
    for(let i=3;i<L-1;i+=6)box(wide?x+i-L/2:x,y,wide?z:z+i-L/2,wide?.081:w+.13,.98*h,wide?d+.13:.081,accent)
   }
   if(kind==='pier')panel(b,lo+1.62,.48,white,11)
   if(depot&&kind==='wall'&&h>8){
    edge(7,3,L,.49,0xb8d2da,12)
    for(let u=-L/2;u<L/2;u+=2)box(x+(wide?u:0),7,z+(wide?0:u),.54,3,.54,black)
   }
   break
  case 'screen':case 'duct':{
   const duct=kind==='duct'
   box(x,y,z,w,h,d,duct?slate:charcoal,6)
   for(const a of [-1,1])edge(y+a*(h*.5-.067),.11,L,.05,steel,(wide?d:w)*.5+.019)
   for(let n=.37;n<L;n+=1.35){
    const X=wide?x+n-L/2:x,Z=wide?z:z+n-L/2
    box(X,y,Z,wide?.071:w+.05,h+.01,wide?d+.05:.071,steel)
    if(duct)for(let v=0;v<5;v++)box(X+(wide?.29:0),lo+.27+v*.12,Z+(wide?0:.29),wide?.47:w+.014,.052,wide?d+.014:.47,black)
   }
   if(!duct)edge(hi-.25,.085,L,(wide?d:w)+.04,red)
   break
  }
  case 'copier':{
   box(x,y,z,w-.1,h-.11,d-.08,light,3)
   box(x,hi-.26,z,w,.31,d,charcoal,6)
   box(x,hi-.09,z,w-.2,.18,d-.15,paper)
   box(x+.28,hi-.21,z-.99,1.04,.18,.14,black)
   box(x+.32,hi-.21,z-1.07,.47,.1,.04,petrol,12)
   for(const a of [-1,1]){
    for(let i=0;i<3;i++){
     const y=lo+.28+i*.35
     box(x,y,z+.967*a,1.7,.306,.054,steel)
     box(x,y+.08,z+1.003*a,.41,.065,.03,black)
    }
    sign('KOPIE   /   20',x,hi-.47,z+.982*a,1.42,.2,a===1?0:P,black,paper)
   }
   break
  }
  case 'postfach':{
   box(x,y,z,w,h,d,sea,6)
   for(let j=0;j<5;j++)for(let i=0;i<4;i++){
    const X=x+(i-1.5)*.4,Y=lo+.154+j*.263
    box(X,Y,z+.249,.363,.225,.016,black)
    if((i*3+j)%5<3)box(X,Y-.037,z+.279,.319,.106,.136,paper,14)
    box(X,Y-.097,z+.267,.162,.026,.026,gold)
   }
   sign('HAUSPOST',x,hi-.13,z+.254,1.435,.218,0,white,ox)
   break
  }
  case 'schirm':schirm(k,b,moving);break
  case 'desk':tisch(k,b);auslage(k,b);break
  case 'verzeichnis':wegtafel(k,b);break
  case 'wartebank':warten(k,b);break
  case 'planter':
   box(x,lo+.37,z,w,.74,d,light,3)
   box(x,lo+.75,z,w+.12,.16,d+.12,black)
   for(let i=0;i<17;i++)ell(x+(i/17-.47)*w,lo+1.03,z+.31*Math.sin(i*9),.55,.5+.52*k.random(),.6,i%2?sea:0x537561)
   break
  case 'shelf':regalBild(k,b,moving,()=>magazin(k,b,id));break
  case 'crate':case 'container':case 'supply':
   box(x,y,z,w,h,d,kind==='container'?[ox,sea,blue,0xbf763b,slate][Math.round(x+z)%5]:0x926f52,kind==='container'?6:14)
   for(const j of [-1,1]){
    box(x,y+j*(h*.5-.075),z,w+.06,.14,d+.06,charcoal)
    box(x+j*w*.33,y,z,.12,h,d+.04,steel)
    box(x,y,z+j*d*.34,w+.04,h,.12,steel)
   }
   if(kind==='container'){
    for(let a=.2;a<L;a+=.62)box(x+(wide?a-L/2:0),y,z+(wide?0:a-L/2),wide?.07:w+.07,h-.3,wide?d+.07:.07,black)
    for(const side of [-1,1])sign('ZH  •  '+Math.round(100+x*7+z),x+(wide?0:side*(w/2+.06)),hi-.8,z+(wide?side*(d/2+.06):0),3.8,.73,wide?side<0?P:0:R*side,black,paper)
   }
   if(kind==='supply'){
    const med=key.startsWith('med'),g=begin(x,hi,z)
    box(x,hi+.21,z,1,.42,.6,med?paper:sea)
    for(const j of [-1,1])sign(med?'+':'MUN',x,hi+.22,z+j*.31,med?.37:.84,.36,j<0?P:0,med?red:white,med?paper:sea)
    end();moving.push(s=>g.visible=!s.flags[key])
   }
   break
  case 'console':{
   if(key==='crane'){kranPult(k,b,moving);break}
   const {tag,angle}=m.tasks[key]
   box(x,y,z,w,h,d,charcoal,6);box(x,hi-.07,z,w+.08,.14,d+.08,steel)
   for(const j of [-1,1]){
    const a=angle+(j<0?P:0)
    sign(tag,x+Math.sin(a)*.6,y+.23,z+Math.cos(a)*.49,1.1,.31,a,black,paper)
   }
   const g=begin(x,hi,z)
   box(x,hi+.07,z,.95,.1,.72,petrol,12)
   if(key==='air'||key==='publish'){
    // Masthebel und Dokumentenkamera sind fest montiert.
    for(const j of [-1,1])box(x+j*.39,hi+.13,z,.035,.02,.53,gold,12)
   }else if(['ausweis','dienstplan','zollschein','laufzettel','eingang','konto','schliessfach','buch','fracht','brief','ausgabe','satz','post','billet'].includes(key)){
    for(let i=0;i<4;i++)box(x,hi+.15+.034*i,z,.52,.033,.38,paper,0,0,i*.095)
    box(x,hi+.289,z,.42,.02,.07,red)
   }else if(['negativ','bankrot','linse','original','reel'].includes(key)){
    box(x,hi+.2,z,.86,.14,.56,black)
    for(const j of [-1,1]){
     cyl(x+j*.205,hi+.28,z,.36,.05,.36,light)
     cyl(x+j*.205,hi+.32,z,.1,.06,.1,ox)
    }
   }else if(['speisung','kranCode','weichenplan','verdichter','freigabe','stromkai','ketteA','ketteB','weiche','bremse','kaltA','kaltB','signal'].includes(key)){
    wire(x,hi+.08,z,x+.26,hi+.58,z,.07,black);cyl(x+.26,hi+.58,z,.12,.36,.12,red,0,R)
   }else if(['regie','seefunk','antenne','loge','radio','studio'].includes(key)){
    cyl(x,hi+.36,z,.05,.54,.05,slate)
    ell(x,hi+.68,z,.26,.35,.26,black)
    box(x,hi+.47,z,.39,.17,.38,red)
   }else{
    cyl(x,hi+.19,z,.19,.16,.19,black);cyl(x,hi+.3,z,.22,.1,.22,red,12)
   }
   halo(x,hi+1.18,z,.55,.55,.55,petrol,12)
   end();moving.push((s,active)=>{g.visible=active.includes(key);g.rotation.y=angle||0;g.position.y=hi+.033*Math.sin(s.t*3.9)})
   break
  }
  case 'wreck':
   for(let i=0;i<4;i++)box(x,lo+.21+i*.29,z-1.5+i*.57,w-.12,.31,.6,slate,7,0,0,i*.065)
   for(const j of [-1,1]){
    wire(x-1.8,lo+.5,z+j*1.53,x+1.8,lo+2.94,z+j*1.53,.21,red,'beam',11)
    wire(x+1.8,lo+.5,z+j*1.53,x-1.8,lo+2.94,z+j*1.53,.21,red,'beam',11)
    box(x,y,z+j*1.38,w,h,.1,black,10)
   }
   break
  case 'shutter':{
   const g=begin(x,lo,z)
   box(x,y,z,w,h,d,steel,6);panel(b,y,.32,red,11);panel(b,lo+.089,.17,black)
   if(b.dynamic==='diensttor')for(const a of [-1,1]){
    const u=x+(tunnel?a*(w/2+.08):0),v=z+(vault?a*(d/2+.08):0)
    const winkel=tunnel?a*R:a===1?0:P
    sign('NOTÖFFNUNG   /   07',u,1.79,v,1.35,.22,winkel,black,gold)
    sign(tunnel?'Sicherung im Pumpenraum':'Sicherung im Personalgang',u,1.58,v,1.35,.2,winkel,paper,black)
   }
   end()
   moving.push(s=>{
    const {dy,gone}=extraPose(s,b)
    g.visible=!gone;g.position.y=lo+dy
   })
   break
  }
  case 'fan':
   box(x,y,z,w,h,d,slate,6)
   for(const j of [-1,1]){
    box(x,hi,z+j*d*.5,w,.19,.12,steel)
    cyl(x+j*w*.23,hi,z,d*.68,.26,d*.68,black)
    halo(x+j*w*.23,hi+.17,z,d*.66,d*.66,d*.66,steel,0,R)
   }
   break
  case 'mast':
   for(const j of [-1,1])for(const l of [-1,1])wire(x+j*1.46,lo,z+l*1.46,x,hi,z,.24,red)
   for(let n=0;n<12;n++)box(x,lo+n,z,3-n*.22,.13,3-n*.22,white)
   cyl(x,hi+.1,z,.4,.4,.4,red,12)
   break
  case 'roof':box(x,y,z,w,h,d,slate,7);break
  case 'water':
   for(const j of [-1,1]){
    box(x+j*2.97,lo+.78,z,.14,1.56,d,slate,10)
    for(const h of [.12,1.51])box(x+j*2.97,h,z,.17,.1,d,gold,11)
    for(let n=0;n<d;n+=3)box(x+j*2.97,.78,z-d/2+n,.13,1.56,.13,black)
   }
   break
  }
 }
 if(tower||port)city()
 sonderfluegel(k,id)
 if(depot){
  // Unter dem tragfähigen Gitter bleibt der Wartungsschacht sichtbar.
  for(const [x,z,width,depth] of [[24,44,48,88],[72.75,44,42.5,88],[49.75,29.5,3.5,59],[49.75,82,3.5,12]]){
   box(x,-.18,z,width,.36,depth,steel,5)
  }
  box(49.75,-1.72,67.5,3.5,.26,17,black)
  for(const x of [48,51.5]){
   box(x,-.84,67.5,.16,1.68,17,charcoal)
   box(x,-.36,67.5,.22,.14,17,gold,12)
   flat(x,.017,67.5,.25,17,gold,11)
  }
  for(let z=59;z<=76;z+=.21)box(49.75,-.055,z,3.5,.12,.105,slate,7)
  for(const x of [48.86,49.75,50.64])box(x,-.09,67.5,.12,.17,17,black)
 }
 if(!depot&&!port&&!m.chronik)box(w/2,-.18,d/2,w,.36,d,tower?light:vault?0xc9bda3:tunnel?0x716f67:steel,tower||vault?3:5)
 for(const [a,b,c,d,y] of m.decks)if(!(id==='hotel'&&a===21&&c===23))box((a+b)/2,y-.12,(c+d)/2,b-a,.24,d-c,tower?y===15?slate:light:steel,tower?3:7)
 for(const b of m.solids)if(b.kind!=='steamPipe'&&b!==m.cart&&b.dynamic!=='frachter')structure(b)
 industry(k,id,m,moving,structure)
 schaltkasten(k,id,moving)
 lighting(k,id,m,moving);if(m.secret)secretRoom(k,id,m)
 for(const a of m.signs)sign(...a)
 stairwork(k,id==='bahnhof'?[]:m.ramps,m.rails)
 betrieb(k,id,moving)
 if(tower){
  turmRundgang(k,moving)
  flat(29,.019,36.4,6.51,23,ox,17)
  for(const x of [25.9,32.1])flat(x,.025,36.4,.1,23,gold)
  for(const y of [4.65,9.65,14.65])for(let x=9;x<55;x+=8)for(let z=7;z<46;z+=9){
   if(m.lamps.some(l=>Math.abs(l.y-y)<1&&Math.hypot(l.x-x,l.z-z)<4.9))continue
   if(y<5&&x>19&&x<39&&z>15&&z<33)continue
   box(x,y,z,4,.16,.43,black)
   const west=y>14&&x<25&&z<26
   const lit=west?begin(x,y,z):null
   box(x,y-.09,z,3.77,.08,.34,white,12)
   flat(x,y-4.61,z,7,5,paper,13)
   if(west){end();moving.push(s=>lit.visible=s.notlichtAt==null)}
  }
  for(const x of [24.22,33.78])wire(x,7.23,15.06,x,9.81,15.06,.08,black)
  box(29,8.11,15,10.3,2.56,.19,black)
  for(const y of [4.85,9.8])for(const z of [14.94,33.07])box(29,y,z,20,.25,.1,red)
  for(const x of [19,39])box(x,4.85,24,.14,.26,18,red)
  for(const x of [4,54]){
   sign('19 ↑',x,4.28,18.9,3,.8,0,black,gold)
   sign('21 ↑',x,14.28,27.1,3,.8,P,black,gold)
  }
  for(const j of [-1,1]){
   const x=j<0?6:52
   cyl(x,16.5,5,.23,3,.23,steel)
   const dish=begin(x,18,5)
   ell(x,18,5,3.6,3.6,.58,light,3,-.52)
   wire(x,18,5,x,18.77,6.3,.12,red)
   end();moving.push(s=>dish.rotation.y=j*1.2*(1-progress(s,'air',1.25)))
  }
  // Der linke Rahmentreffer trennt die Zuleitung zum Westbüro.
  wire(27.17,12.53,5.19,27.17,14.61,5.19,.061,charcoal)
  wire(27.17,14.61,5.19,12,14.61,5.19,.061,charcoal)
  box(27.17,12.53,5.203,.26,.34,.09,charcoal)
  sign('⚡',27.17,12.53,5.261,.194,.221,0,black,gold)
  const jalousie=begin(23.6,11.52,5.9)
  for(const i of [-1,1]){
   for(const y of [10.94,11.81])box(23.6+i*.034,y,5.915,.009,.031,3.42,white)
   sign('20   /   WEST',23.6+i*.039,11.46,5.915,1.65,.29,i*R,black,paper)
  }
  end();moving.push(s=>jalousie.visible=!s.damage['sprung-20']?.level)
  const notlicht=begin(14,12,12)
  for(const [x,z] of [[11,8.72],[20.88,20.68],[3.81,26.61]]){
   box(x,13.15,z,1.16,.17,.19,red,12)
   flat(x,10.038,z-1,4.67,3.24,red,13)
  }
  for(const z of [4,8,12,16,20,24])flat(2,10.053,z,.16,1.18,petrol,12)
  end();moving.push(s=>notlicht.visible=s.notlichtAt!=null)
  // Offene Glasrückwand mit Aussicht, gerahmte Kabine und mitfahrende Bedieneinheit.
  const car=begin(29,5,2.5)
  box(29,4.9,2.5,6,.2,5,slate,7);box(29,8.24,2.5,6,.22,5,black)
  for(const x of [26.3,31.7]){
   box(x,6.54,2.5,.12,3.17,4.95,0x739eaa,8)
   box(x,8.07,2.5,.47,.08,3.67,white,12)
   box(x,6.07,2.5,.25,.1,4.72,gold)
  }
  box(29,6.54,.31,5.4,3.17,.086,0x739eaa,8)
  for(const a of [-1,1])box(29+a*2.46,6.54,.32,.081,3.17,.163,black)
  box(29,6.08,.4,5.39,.092,.104,gold)
  box(29,6.36,.42,.72,1.21,.15,black)
  sign('20 ↑',29,6.62,.51,.68,.41,0,petrol,black)
  cyl(29,6.18,.52,.21,.08,.21,red,12,R)
  sign('20   /   WACHPOSTEN INFORMIERT',29,7.74,4.76,4.58,.46,P,black,gold)
  sign('ZIELMELDUNG AN WERKSCHUTZ',29,7.45,.51,3.92,.32,0,black,gold)
  end()
  moving.push(s=>car.position.y=s.flags.lift?10:s.transit?.kind==='lift'?s.p.y:5)
 }
 if(depot){
  // Linienplan in der Dienstnische. Beide Wege führen ans mittlere Gleis.
  box(7,1.81,82.13,3.51,1.37,.07,charcoal,6)
  box(7,1.81,82.17,3.34,.42,.007,paper)
  wire(5.74,1.82,82.182,8.26,1.82,82.182,.048,blue,'beam')
  for(let j=-3;j<=3;j++){
   const x=7+j*.42
   cyl(x,1.82,82.187,j?.094:.22,.021,j?.094:.22,j?blue:red,0,R)
   cyl(x,1.82,82.202,j?.046:.103,.017,j?.046:.103,paper,0,R)
  }
  for(const x of [5.31,8.69])box(x,1.81,82.172,.047,1.31,.016,gold)
  box(7,2.58,82.22,2.03,.11,.21,black)
  box(7,2.52,82.22,1.94,.029,.19,white,12)
  box(47,11.18,44,94,.36,88,slate,6)
  for(let z=6;z<88;z+=11){
   box(47,9.6,z,94,.44,.31,charcoal)
   for(let x=7;x<92;x+=12){
    box(x,9.25,z,5.6,.27,.7,black)
    box(x,9.1,z,5.25,.09,.58,white,12)
    wire(x-6,9.65,z,x,10.97,z,.18,steel,'beam')
    wire(x,10.97,z,x+6,9.65,z,.18,steel,'beam')
   }
  }
  for(const x of [10,25,40,54,69,84]){
   for(const j of [-1,1]){
    flat(x+j*.82,.022,44,.14,88,black);flat(x+j*2.29,.027,44,.14,88,gold,11)
   }
  }
  for(const x of [20,74])for(const z of [37,43])sign('↑ STELLWERK',x,7.54,z,4.1,.77,z===37?P:0,black,gold)
 }
 if(port){
  for(const z of [17,41,72])for(const x of [59,65])flat(x,.032,z,.38,5.95,gold,11)
  flat(80,.013,88.8,30,2.4,0x7d6652,14)
  for(const z of [36,46]){
   box(64,14,z,42,1.27,1.45,gold,6);box(64,13.35,z,42,.21,1.62,black)
   wire(51,14,z,61,19,z,.32,gold,'beam');wire(61,19,z,82,14,z,.32,gold,'beam')
  }
  const schiff=begin()
  schiff.name='MS Morgenrot · Containerdeck'
  for(const b of m.solids)if(b.dynamic==='frachter')structure(b)
  sign('NORDSTEG  →',69,2.67,6.948,3.35,.53,P,paper,0x14534e)
  box(80.5,-1.21,45,31,2.42,90,slate,6)
  flat(80,.013,45,30,90,0x7d6652,14)
  for(let z=4;z<89;z+=7.7){
   cyl(95.5,.288,z,.36,.57,.36,black)
   cyl(95.5,.57,z,.59,.094,.59,steel)
   halo(96.17,-.135,z,1.2,1.2,1.2,black,0,0,R)
  }
  for(const z of [6,22,38,54,70,89.8]){
   cyl(95,3.4,z,.18,6.8,.18,black)
   cyl(95,6.92,z,.65,.3,.65,gold,12)
  }
  for(const x of [75,87])box(x,1.94,89.1,.14,3.88,.14,black)
  sign('MS  MORGENROT',81,3.3,89,12,1.16,P,black,gold)
  for(let i=0;i<10;i++)flat(65.28,.04,5+i*8.9,.36,3.5,gold,11)
  end()
  moving.push(s=>schiff.position.z=-(s.frachter??0))
 }
 if(m.delivery){
  const {key,route}=m.delivery
  for(const {x,z,X,Z} of route){
   const length=Math.hypot(X-x,Z-z)
   for(const d of [-.46,.46]){
    const dx=z===Z?0:d,dz=z===Z?d:0
    wire(x+dx,.054,z+dz,X+dx,.054,Z+dz,.054,black,'beam')
   }
   for(let q=0;q<length-1;q+=3.54)flat(x+(X-x)*(q+.48)/length,.056,z+(Z-z)*(q+.48)/length,
    z===Z?.95:.13,z===Z?.13:.95,tunnel?red:gold)
  }
  const car=begin()
  box(0,.45,0,1.27,.41,1.27,tunnel?ox:charcoal,6)
  box(0,.86,0,1.17,.43,1.17,tunnel?gold:sea,11)
  for(const a of [-1,1]){
   for(const b of [-1,1])cyl(a*.49,.22,b*.48,.38,.17,.38,black,0,0,0,R)
   sign(m.tasks[key].tag,0,.82,a*.601,1.12,.33,a>0?0:P,paper,black)
   sign(m.tasks[key].tag,a*.601,.82,0,1.12,.33,a*R,paper,black)
  }
  end()
  const proof=begin()
  if(tunnel){
   cyl(0,1.31,0,.44,1.03,.44,red,0,0,0,R)
   cyl(0,1.31,0,.46,.57,.46,paper,0,0,0,R)
   for(const a of [-1,1])cyl(a*.48,1.31,0,.51,.07,.51,black,0,0,0,R)
  }else{
   box(0,1.18,0,.86,.22,.99,ox)
   box(.02,1.19,0,.829,.147,.96,paper)
   box(0,1.319,0,.86,.043,.99,ox)
   sign('R 17',0,1.35,0,.62,.43,0,gold,ox,0,-R)
  }
  halo(0,1.77,0,.53,.53,.53,petrol,12)
  end()
  moving.push(s=>{
   const {x,z}=deliveryPose(m,s)
   car.position.set(x,0,z);proof.position.copy(car.position)
   proof.visible=!s.flags[key]
  })
 }
 if(tower)dachspur(k,moving)
 if(vault)saalschwellen(k)
 const dock=port?harbour(root,k,m,moving,images):null
 const cameraWork=m.chronik?shiftSet(k,m,moving):tower?rooftop(k,moving):port?dock.finale:depot?tramway(k,m,moving):tunnel?post(k,moving):bank(k,moving)
 k.finish()
 printLight(root,k,id)
 weather(root,k,id,moving)
 function animate(s,u=0,options={}){
  k.uniforms.lampe.value=waffenlicht(s);k.uniforms.infrarot.value=+waermeVisier(s);k.uniforms.tick.value=s.t+u*6
  k.uniforms.details.value=options.low||options.mobile?.32:1
  const active=s.stage>=1&&s.stage<=4?pending(s):[]
  for(const fn of moving)fn(s,active,u,options)
 }
 return {id,
  update(s,dt,options){animate(s,0,options)},
  crane(camera,s,options){dock?.crane(camera,s,options)},
  finale(camera,s,u,options){animate(s,u,options);cameraWork(camera,s,u,options)},
  dispose(){
  root.removeFromParent()
  const materials=new Set()
  root.traverse(o=>{if(o.isMesh||o.isLineSegments){o.geometry.dispose();o.dispose?.();materials.add(o.material)}})
  materials.forEach(mat=>{mat.uniforms?.photo?.value?.dispose();mat.dispose()});k.uniforms.sheet.value.dispose()
 }}
}

import {wechselMarken} from './arms-zeit.js'
const ramp=(x,a,b)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u)}
const hub=(x,a,b,c,d)=>ramp(x,a,b)*(1-ramp(x,c,d))

// Der hintere Gurtabschnitt bleibt am Kasten, während die Hand die
// ersten Glieder über den Deckelrand legt. Von der vierten Rolle aus
// jedes Glied auf einem Kreisbogen von einer Teilung abtragen.
function steinwaechter(a,g,v){
 const {neu:f,body}=a,{waffe:w,t,rp:p,test,age,view}=v
 const r=w.aufbau142
 const zeit=r?ramp(t-r.start,0,.75):1
 const auf=view.ablage||view.menu||view.install?0:r?r.weg?1-zeit:zeit:+!!g.stand142
 for(const {q,fuss,s} of f.stuetzen){
  const winkel=Math.max(ramp(auf,.06+.053*s,.59+.056*s),(.37-.04*s)*test)
  q.rotation.set((-1.45+.29*Math.abs(s))*winkel,s*.71*winkel,0)
  fuss.scale.z=1+3*ramp(auf,.23+.047*s,.71+.055*s)
 }
 const runter=ramp(auf,.16,.81)
 const funk=ramp(auf,.64,1)
 // Der Sender erscheint erst beim Übergang in die Fernbedienung.
 // Auch ein weites Hochformat darf danach kein Rohr mehr zeigen.
 if(f.handwaffe142)f.handwaffe142.visible=funk===0
 f.funk.visible=funk>0
 f.funk.position.set(0,766*funk,0)
 body.position.y-=766*runter
 body.position.z-=179*hub(auf,0,.55,.78,1)
 v.umstieg142=funk
 v.klappen142=hub(auf,.013,.144,.53,.682)
 const m=wechselMarken(a.id)
 const deckel=Math.max(hub(p,.066,m.lid,m.belt+.022,m.lock),test*.73)
 const rast=hub(p,m.lock-.022,m.lock,m.lock+.009,m.lock+.049)
 f.deckel.rotation.x=-1.31*deckel+.029*rast
 const ausheben=hub(p,m.lid,.304,m.insert,m.belt)
 const anheben=ausheben+.31*test
 gurtzug142(f,a.slide,age,anheben,test,v.leer)
 v.glied=f.glieder[2].visible?f.glieder[2]:f.glieder[0].visible?f.glieder[0]:null
 body.rotation.x-=.071*deckel*view.amount
 body.rotation.z+=.069*anheben*view.amount
}

// Auf dem Stativ und in der Hand gelten dieselben Zeitmarken.
export function gurtzug142(f,slide,age,anheben=0,test=0,leer=false){
 const zug=hub(age,0,.027,.044,.101)
 f.gurt.position.x=9*zug-12*anheben
 f.gurt.position.y=28+13*anheben
 let x=-72,y=0
 for(let i=3;i>=0;i--){
  const neigung=anheben*(.62+.21*(3-i))-.1*zug
  x+=15*Math.cos(neigung);y+=15*Math.sin(neigung)
  const glied=f.glieder[i]
  glied.position.set(x,y,0)
  glied.rotation.z=neigung
 }
 if(!leer)slide.position.z=66*hub(age,0,.019,.027,.079)+19*test
}

// Der Tank sitzt bis nach dem Entriegeln bündig. Erst dann kommt er
// aus der Aufnahme. Der Ersatzbehälter dreht erst im letzten Hub zu.
function gletscher(a,g,v){
 const {neu:f,body}=a,{test,rp:p,age,view}=v
 const {out,insert,lock}=wechselMarken(a.id)
 const strahl=1-ramp(age,.018,.15)
 const offen=hub(p,.09,.19,.73,.84)
 const drehung=hub(p,.164,out-.063,insert-.013,lock)
 f.hebel.rotation.x=-1.17*offen-.23*test
 f.kupplung.rotation.y=.81*drehung+.16*test
 if(v.reload&&!v.reload.fromCase){
  // Gleicher Übergabepunkt wie in wechsel100, damit Tank und Hand
  // an der Abwurfmarke nicht seitlich springen.
  if(p<out)a.mag.position.fromArray(a.magHome).y-=117*ramp(p,out-.065,out)
  if(p<lock)a.mag.rotation.y+=.81*drehung
  // Beim Abwurf greift die Hand bereits in der Tasche nach dem
  // Ersatztank. Sein Anschluss muss schon vor dem Einblenden mitdrehen.
  if(f.holen||a.spare.visible)a.spare.rotation.y+=.81*drehung
 }
 const stoss=hub(p,.79,.88,.894,.97)
 const druck=(1-hub(p,.069,.185,.767,.884))*(1+.05*stoss)
 f.zeiger.rotation.z=1.96-3.92*g.mag/v.cap*druck+.21*strahl-.16*test
 f.duese.rotation.z=1.21*test+strahl*.37
 f.duese.position.z=-459+8*strahl
 body.rotation.z-=(.25*test+.12*drehung)*view.amount
 body.rotation.y+=.07*drehung*view.amount
}

// Bei schnellen Salven kann sich das nächste Rohr schon bewegen,
// während der Vorgänger noch zurückläuft. Jeweils den letzten Impuls
// dieses Rohres abtasten, auch nach Sprüngen auf der Zeitachse.
function metalstorm(a,g,v){
 const {neu:f,body}=a,{waffe:w,t,rp:p,test,view}=v
 // In der Umbauvorschau kann der alte Bestand noch über der neuen
 // Kapazität liegen. Der Rohrindex bleibt auch dann auf dem Viererkreis.
 const aktiv=(v.mostRecent?.lauf??((g.bau53?.rohre?g.count:v.cap-g.mag)+3))&3
 let seitlich=0,hoch=0,schub=0
 for(let j=0;j<f.lauefe.length;j++){
  const {p:rohr,licht}=f.lauefe[j]
  let alter=Infinity
  for(let i=w.pulses.length-1;i>=0;i--){
   const e=w.pulses[i]
   if(t-e.time>.162)break
   if((e.lauf??((aktiv+1-w.pulses.length+i)&3))===j){alter=t-e.time;break}
  }
  const druck=hub(alter,0,.012,.028,.092)
  const ruecklauf=druck-.26*hub(alter,.056,.096,.103,.162)
  rohr.position.z=-598+15*druck
  licht.visible=j===aktiv&&alter<.082
  seitlich+=(j%2?1:-1)*ruecklauf
  hoch+=(j<2?1:-1)*ruecklauf
  schub+=ruecklauf
 }
 // Alle Effekte sitzen an derselben Spitze, einschliesslich Kurzlauf.
 a.lauf.updateMatrix()
 const blitz=a.flash.position.copy(f.lauefe[aktiv].p.position).applyMatrix4(a.lauf.matrix)
 blitz.z-=4
 if(a.hot.visible)a.hot.position.set(blitz.x,blitz.y,blitz.z+23)
 if(a.plume.visible)a.plume.position.set(blitz.x,blitz.y+83+38*a.plume.material.uniforms.phase.value,blitz.z)
 const last=view.amount*(1-v.aim*.76)
 body.rotation.z-=.016*seitlich*last
 body.rotation.y+=.008*seitlich*last
 body.rotation.x+=.011*hoch*last
 body.position.z+=6*schub*last
 const {unlatch,lock}=wechselMarken(a.id)
 const offen=hub(p,.097,unlatch,lock-.041,lock)
 f.riegel.rotation.z=-1.27*offen-.57*test
 a.slide.position.z=39*Math.max(offen,test*.49)
 for(let j=0;j<f.salve.length;j++)f.salve[j].visible=j<(g.salven142||3)
 if(v.reload&&!v.reload.fromCase){
  const bogen=hub(p,.437,.501,.529,.612)
  if(a.spare.visible){
   a.spare.position.x-=37*bogen
   a.spare.rotation.z+=.34*bogen
   a.spare.rotation.y-=.26*bogen
  }
  body.rotation.y-=.14*offen*last
 }
}

function alpenblick(a,g,v){
 const {neu:f,body}=a,{waffe:w,t,rp:p,test,view}=v
 const {out,insert,lock}=wechselMarken(a.id)
 const offen=hub(p,.106,.2,lock+.02,.828)
 f.kartenklappe.rotation.x=-1.49*offen
 const vis=w.laser142==null?0:ramp(t-w.laser142,0,g.zubehoer==='ziel'?.65:1)
 const halten=w.laser142==null?1-ramp(v.age,0,.2):ramp(t-w.laser142,0,.13)
 const fokus=w.laser142==null?halten:vis
 const ziel=v.reload&&p<lock?p<out?v.reload.initial:0:g.mag
 for(let i=0;i<f.ziele.length;i++)f.ziele[i].visible=i<ziel
 for(let i=0;i<f.ringe.length;i++){
  const griff=ramp(test,.12*i,1)
  f.ringe[i].rotation.z=1.27*griff+1.4*fokus+.47*v.aim+(g.zoom||0)*.35
 }
 f.pegel.visible=vis>0
 f.pegel.scale.x=Math.max(.001,vis)
 f.wippe.rotation.x=-.27*Math.max(halten,test)
 v.fokus142=Math.max(v.fassen,halten)
 if(v.reload&&!v.reload.fromCase){
  // Die flache Karte bleibt im Pinzettengriff. Die Kontakte zeigen
  // erst beim Ansetzen wieder genau auf die Buchse.
  const bogen=hub(p,out+.109,.48,.522,insert)
  if(a.spare.visible){
   a.spare.position.x-=42*bogen
   a.spare.position.z+=39*bogen
   a.spare.rotation.x-=.48*bogen
   a.spare.rotation.z+=.38*bogen
  }
  body.rotation.z-=.13*offen*view.amount
 }
}
const posen={steinwaechter,gletscher,metalstorm,alpenblick}
export function pose142(a,g,v){
 if(a.neu.raste)a.neu.raste.rotation.x=.41*hub(v.rp,.081,.184,.617,.689)
 posen[a.id](a,g,v)
}

// Erst das bewegte Teil stellen, dann Handballen und Finger daran führen.
// Die Buchung der Magazine bleibt beim gemeinsamen Ladeplan.
export function hand142(a,g,v,folgen,main,off,track){
 const {id,neu:f}=a,{reload:r,rp:p,view,test,u,fassen}=v
 if(view.install||view.menu||view.strike||r?.fromCase)return
 if(id==='alpenblick')track(off.g,a.body,-115,-57,-57,-.14,.15,.13)
 if(r){
  const winkel=id==='alpenblick'?.13:id==='gletscher'?.94:.63
  const greifen=f.greifen
  folgen(f.ziel,...a.magHold,greifen,winkel)
  if(f.holen)folgen(a.spare,...a.magHold,f.holen,winkel)
  v.halt142=greifen
 }
 switch(id){
 case 'steinwaechter':{
  const kopf=v.klappen142
  if(kopf){
   folgen(f.teller,-41,-27,0,kopf,.86)
   v.halt142=kopf
  }
  const deckel=Math.max(fassen,hub(p,.009,.062,.178,.254),hub(p,.618,.674,.765,.816))
  const gurt=f.gurt.visible&&v.glied?Math.max(fassen*hub(u,.343,.414,.49,.541),
   hub(p,.166,.212,.272,.309),hub(p,wechselMarken(id).insert,.563,.627,.69)):0
  if(deckel)folgen(f.deckel,-31,14,216,deckel,.91)
  if(gurt)folgen(v.glied,-12,7,0,gurt,.21)
  const ziehen=v.leer?hub(p,.798,.86,.937,.994):0
  if(ziehen)folgen(f.zug,-9,0,0,ziehen,.19)
  v.pinzette142=gurt
  v.druck142=Math.max(ziehen,deckel*(1-gurt),v.umstieg142)
  break
 }
 case 'gletscher':{
  const hebel=Math.max(hub(p,.019,.083,.148,.222),hub(p,.705,.759,.854,.948))
  const drehen=Math.max(hub(p,.13,.19,.231,.279),hub(p,.579,.636,.684,.753),test*(1-ramp(u,.303,.41)))
  if(hebel)folgen(f.hebel,-18,-17,-15,hebel,.38)
  if(drehen)folgen(f.kupplung,-49,-4,12,drehen,.92)
  const duese=fassen*ramp(u,.311,.427)
  if(duese)folgen(f.duese,-31,-15,0,duese,.79)
  v.pinzette142=hebel
  v.druck142=Math.max(drehen,duese)
  break
 }
 case 'metalstorm':{
  const riegel=Math.max(hub(p,.046,.124,.206,.278),hub(p,.681,.733,.794,.891),fassen)
  if(riegel)folgen(f.riegel,-17,-17,0,riegel,.14)
  v.pinzette142=riegel
  v.druck142=Math.max(test,hub(v.age,0,.012,.038,.117))
  break
 }
 case 'alpenblick':{
  const deckel=Math.max(hub(p,.024,.098,.197,.257),hub(p,.698,.742,.824,.915))
  if(deckel)folgen(f.kartenklappe,-26,-22,7,deckel,.19)
  if(v.fokus142){
   // Die Handballen bleiben auf beiden Griffschalen, die Kuppen
   // streichen auf den geriffelten Rändern der Okulare entlang.
   const d=f.ringe[0].rotation.z
   track(main.g,a.body,25,-23,9,-.16,.21,-.23-.14*d,v.fokus142)
   track(off.g,a.body,-124,-23,9,-.16,-.21,.23+.14*d,v.fokus142)
  }
  v.pinzette142=Math.max(deckel,v.halt142||0)
  break
 }
 }
}

export function finger142(a,v,main,off){
 const halten=v.halt142||0,pinzette=v.pinzette142||0,druck=v.druck142||0
 if(halten||pinzette||druck){
  const umgreifen=halten*(1-pinzette)
  off.daumen.rotation.x-=.43*pinzette+.22*druck
  off.druck.rotation.y+=.37*pinzette
  off.glieder[1].mitte.rotation.y-=.26*pinzette
  off.glieder[2].ende.rotation.y-=.45*pinzette
  const weit=umgreifen*(a.id==='gletscher'?.32:a.id==='steinwaechter'?.29:.19)
  off.glieder[0].mitte.rotation.z-=weit
  off.glieder[2].mitte.rotation.z+=weit
  off.glieder[0].ende.rotation.y+=.13*umgreifen
  main.glieder[2].ende.rotation.y+=.115*druck
  main.daumen.rotation.x-=.14*druck
 }
 if(v.fokus142){
  for(let j=0;j<2;j++){
   const h=j?main:off,griff=v.fokus142
   const d=a.neu.ringe[j].rotation.z
   h.druck.rotation.y+=griff*(.19+.18*Math.sin(d*2))
   h.daumen.rotation.x-=griff*(.25+.17*Math.cos(d*2))
   h.glieder[0].mitte.rotation.y+=.19*griff
   h.glieder[2].ende.rotation.y-=.13*griff
  }
 }
}

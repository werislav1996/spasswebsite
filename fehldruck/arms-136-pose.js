import {hoehenwinkel,startzeitFPV} from './bewegung44.js'
// Die Animationen lesen nur die Spieluhr und die gebuchten Bewegungen.
// Auch beim Spulen in der Werkstatt bleibt jede Pose reproduzierbar.
const ramp=(t,a,b)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
const hub=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d))
export function stativ136(w,t){
 const ab=w.m2Abbau136
 return w.m2Stand136?ramp(t-w.m2Stand136.start,0,.37):ab?ramp(ab.anteil-(t-ab.start)/.37,0,1):0
}
function pistole(a,g,v){
 const {neu:f,id}=a,{waffe:w,age,rp:p,t,test,u,weight}=v
 const frei=v.leer?1-ramp(p,.821,.87):!g.mag?ramp(age,.003,.024):0
 a.slide.position.z=(id==='chronos'?33:39)*Math.max(hub(age,0,.016,.029,.107),frei,test*.43)
 if(f.energie){
  // Der Daumen rastet den Ring zweimal weiter und dann zurück.
  const n=w.marken136?.length||0
  const rast=n&&!w.folge136&&w.markeAb136!=null?1-ramp(t-w.markeAb136,-.036,0):0
  const drehen=(g.akimbo?test:weight)*(hub(u,.523,.569,.71,.79)+hub(u,.599,.65,.685,.75))
  f.energie.rotation.z=(n-rast)*.46+.62*hub(age,0,.025,.048,.199)+.7854*drehen
  for(let i=0;i<f.marken.length;i++)f.marken[i].visible=n?i<n:i<g.mag*5/v.cap
  // Die Hand darf erst zum Ring, wenn das Magazin wieder sitzt.
  if(!g.akimbo)v.test*=1-ramp(u,.382,.445)
  v.ringgriff=g.akimbo?0:weight*hub(u,.447,.535,.78,.88)
  a.body.rotation.y-=.38*v.ringgriff*v.view.amount
  a.body.rotation.z-=.23*drehen*v.view.amount
  a.body.position.y+=17*v.ringgriff*v.view.amount
  return
 }
 const b=f.beil
 if(v.view.ablage){
  b.position.set(-32,-30,-57)
  b.rotation.set(-1.37,0,0)
  b.visible=g.beil136!==false
  return
 }
 const parade=w.parade136==null?0:ramp(t-w.parade136,0,.18)
 const wurf=w.wurf136==null?0:hub(t-w.wurf136,0,.053,.086,.29)
 const schlag=w.hieb136==null?0:hub(t-w.hieb136,0,.14,.19,.419)
 const weg=Math.max(hub(p,.01,.13,.84,1),v.view.install?1:0)
 const bergen=w.ziehen138==null?0:hub(t-w.ziehen138,0,.08,.144,.42)
 const fast=wurf+schlag
 const fit=v.view.fit||1
 // Erst den Stiel unten fassen, dann zur Schulter hochziehen. Ein neuer
 // Schlag oder Wurf bekommt sofort Vorrang vor dem visuellen Nachlauf.
 const ab=w.bergen136==null||w.hieb136!=null||w.parade136!=null||!g.beil136?1:t-w.bergen136
 const tief=1-ramp(ab,.13,.424),heben=hub(ab,.15,.34,.37,.48)
 const klinge=g.beil136?weight*hub(u,.425,.59,.72,.887):0
 const ziel=-244*fit-38*v.aim+100*parade+115*fast
 b.position.set(ziel+53*tief-27*klinge,-83-84*v.aim-480*weg+35*parade+51*fast+55*test-374*tief+36*heben,
  -85-151*fast-52*parade-121*tief-65*klinge)
 b.rotation.set(-.48-.27*parade-1.17*fast-.54*tief+.21*heben,.31-.57*test+1.75*klinge,
  -.29-1.11*parade-.54*schlag+.73*tief-.28*klinge)
 if(bergen&&ab>.49){
  b.position.y-=143*bergen
  b.position.z-=302*bergen
  b.rotation.x-=.82*bergen
  b.rotation.z+=.42*bergen
 }
 const werfen=w.wurf136==null?1:t-w.wurf136
 b.visible=g.beil136!==false?ab>=.09:werfen>=0&&werfen<.06
 v.beilGriff=(g.beil136!==false?ramp(ab,0,.092):1-ramp(werfen,.085,.29))*(1-weg)
 v.beilLos=Math.max(hub(ab,0,.06,.11,.2),hub(werfen,.045,.082,.185,.31))
 a.body.rotation.y-=.49*klinge*v.view.amount
 a.body.position.z-=91*klinge
}
function seil(a,g,v){
 const {neu:f}=a,{waffe:w,t,rp:p,u,weight}=v
 const r=w.seil136,d=r?Math.max(0,t-r.start):v.age
 const heben=v.reload?1-ramp(p,.31,.73):0
 // Beim Fehlschuss kehrt das Weltmodell direkt auf die Mündungsachse
 // zurück. Nach einer echten Zugphase übernimmt es zunächst die Leine.
 const ende=r?.art==='leer'?d-.39:w.einholen136?t-w.einholen136.start-.14:1
 const rest=r?.art==='leer'?1-ramp(ende,0,.03):1-ramp(ende,0,.06)
 const abflug=!g.mag&&!v.reload&&d<.02
 const kontrolle=weight*hub(u,.427,.565,.679,.816)
 // Bis zur nächsten vollen Umdrehung nachlaufen, ohne beim Übergang
 // zwischen Weltmodell und Handkamera die Spule zurückzuschnappen.
 const kreis=2*Math.PI
 const winkel=r?r.art==='leer'?kreis*d/.42:(r.art==='gegner'?r.laufzeit||0:d)*r.tempo:
  w.einholen136?((w.einholen136.phase||0)-kreis)*(1-ramp(t-w.einholen136.start,0,.2)):0
 f.spule.rotation.x=winkel+p*kreis+2.4*v.test-.68*kontrolle
 f.haken.visible=!!v.reload||abflug||ende>=0&&(!!g.mag||r?.art==='leer')
 const aus=abflug?500*ramp(d,0,.02):490*rest
 f.haken.position.set(-142*heben,25+61*heben,-348-aus-90*heben-35*kontrolle)
 for(const [i,h] of f.krallen.entries())h.rotation.y=(i?1:-1)*(.51*heben+.78*kontrolle-.42*(aus/500))
 a.body.rotation.z-=.47*kontrolle*v.view.amount
 a.body.position.x+=39*kontrolle*v.view.amount
 v.hakengriff=kontrolle
}
function rakete(a,g,v){
 const {neu:f}=a,{rp:p,waffe:w,u,weight}=v
 // Abgeschossene Röhre seitlich abziehen. Das neue Rohr wird parallel
 // zur Schulter eingeführt und erst nach dem Einrasten abgesenkt.
 const aus=ramp(p,.08,.38),ein=1-ramp(p,.42,.865),weg=p<.4?aus:ein
 const frei=p<.4?ramp(p,.21,.39):1-ramp(p,.42,.68)
 const rasten=hub(p,.014,.079,.865,.93)
 if(g.gehaeuse==='fachwerk96'){
  // Das Rohr erst über die beiden Objektive heben und seitlich ganz
  // freiziehen. Die Stützhand folgt demselben Rohrschlitten.
  const hoch=ramp(weg,0,.44),quer=ramp(weg,.26,.76),ab=ramp(weg,.69,1)
  f.traeger.position.set(-285*quer,132*hoch-403*ab,66*ab)
  f.traeger.rotation.set(.32*ab,.26*ab,.11*quer)
 }else{
  f.traeger.position.set(-270*weg,86*weg-357*frei,66*frei)
  f.traeger.rotation.set(.32*frei,.26*frei,.11*weg)
 }
 f.traeger.visible=p<.385||p>=.416
 const offen=p>=.4?0:!g.mag?ramp(v.age,0,.086):.83*v.test
 f.kappe.rotation.y=-2.14*offen
 f.riegel.rotation.x=1.16*rasten+.44*weight*hub(u,.514,.61,.703,.814)
 f.schalter.rotation.x=(w.flach136?1.12:.14)+(w.flach136?-.48:.48)*v.test
 a.body.rotation.z+=(.27*v.loading-.55*v.test)*v.view.amount
 a.body.position.z-=115*v.loading
 a.body.rotation.y-=.31*v.test*v.view.amount
}
function granate(a,g,v){
 const {neu:f}=a,{waffe:w,reload:r,elapsed:t,weight,u}=v
 const fertig=r?.marks?.find(m=>m[1]==='shell')?.[0]??1.46
 const schliessen=r?.marks?.find(m=>m[1]==='latch')?.[0]??1.65
 // Erst auf den beiden Führungen unter dem Visiersockel freiziehen,
 // dann aufkippen. Beim Schliessen zuerst absenken und zuletzt verriegeln.
 const offen=r?hub(t,.071,.24,fertig+.02,schliessen-.047):.84*ramp(v.test,.28,1)
 f.fuehrung.position.z=-39*(r?hub(t,0,.071,schliessen-.047,schliessen):ramp(v.test,0,.28))
 f.scharnier.rotation.x=-.77*offen
 // Die leere Hülse im Auszieher bleibt bis zur Auswurfmarke sichtbar.
 // Ab dann zeichnet das Spiel die ausgeworfene Hülse genau einmal.
 const deckel=f.kammern[0]
 deckel.visible=!!(g.mag||g.spent)
 deckel.position.z=-86+(r&&g.spent?54*ramp(t,.174,.31):25*v.test)
 const el=f.einlage,holen=ramp(t,.33,fertig),weg=1-ramp(holen,.42,1),seitlich=1-ramp(holen,.22,.68)
 el.visible=!!r&&t<fertig&&holen>.092
 el.position.set(-162*seitlich,16+91*seitlich,-126+132*weg)
 el.rotation.set(.36*seitlich,-.61*seitlich,.47*weg)
 v.legen=r?hub(t,.32,.545,fertig,fertig+.16):0
 v.schliessen=r?hub(t,fertig,fertig+.087,schliessen,schliessen+.127):0
 v.richtgriff=weight*hub(u,.53,.632,.745,.86)
 f.wahl.rotation.x=(w.direkt136?1.05:-.12)+(w.direkt136?-.87:.87)*v.richtgriff
 a.body.position.z-=95*offen
 a.body.rotation.x+=.18*offen*v.view.amount
 a.body.rotation.z-=.48*v.richtgriff*v.view.amount
}
function hornisse(a,g,v){
 const f=a.neu,{age,t,rp:p,drohne136:d,u,weight}=v
 const laden=!!v.reload,abflug=age<startzeitFPV&&!laden,weg=laden?1-ramp(p,.34,.82):0
 const aus=abflug?ramp(age,.04,startzeitFPV):0
 const pruefen=weight*hub(u,.448,.539,.627,.756)
 const loesen=laden?1-ramp(p,.82,.905):g.mag?weight*hub(u,.396,.457,.725,.784):ramp(age,0,.044)
 for(const [i,q] of f.klammern.entries())q.rotation.z=(i?-1:1)*1.12*loesen
 f.drohne.visible=!!g.mag||abflug||laden&&p>.19
 f.drohne.position.set(-164*weg,60+117*weg+163*aus+48*pruefen,-189-134*weg-530*aus)
 f.drohne.rotation.set(-.34*aus,.6*weg,.35*weg+.18*pruefen)
 f.monitor.rotation.x=.17+.55*v.test-.24*v.aim
 f.zeiger.rotation.z=(d?-d.zeit:t*.53)
 for(const [j,knopf] of f.sticks.entries()){
  knopf.rotation.x=d?Math.max(-.5,Math.min(.5,d.pitch||0)):.41*aus+(j?1:-1)*.36*v.test
  knopf.rotation.y=d?.36*Math.sin(d.yaw+j):.31*pruefen
 }
 const falten=laden?1-ramp(p,.47,.74):.71*pruefen
 for(const {arm,fluegel,s,t:richtung} of f.rotoren){
  arm.rotation.y=s*richtung*1.16*falten
  fluegel.rotation.y=s*richtung*(.41+(abflug?age*119:falten*1.13))
 }
 a.body.position.z-=98*v.loading
 a.body.rotation.x-=.24*pruefen*v.view.amount
 v.drohnenGriff=Math.max(hub(p,.11,.27,.805,.955),g.mag?weight*hub(u,.363,.447,.738,.861):0)
}
function intervention(a,g,v){
 const {neu:f}=a,{age,test,rp:p,waffe:w}=v
 const u=age/(v.mostRecent?.rate||v.rate)
 const leer=v.leer?hub(p,.753,.821,.846,.916):0
 const entriegeln=Math.max(hub(u,.088,.18,.71,.9),v.leer?hub(p,.703,.751,.92,.96):0,test)
 const zug=Math.max(hub(u,.18,.39,.47,.68),leer,test*.59)
 f.zug.rotation.z=1.04*entriegeln
 a.slide.position.z=134*zug
 const turm=v.weight*hub(v.u,.486,.592,.72,.861)
 f.rad.rotation.x=hoehenwinkel(w.null136)+turm*.92
 // Beim Vorlauf hebt der Zubringer die oberste Patrone ins Fenster.
 // Kein zweites Geschoss und kein Buchungsvorgang bei der Sichtprobe.
 const schieben=v.leer?ramp(p,.846,.916):ramp(u,.47,.68)
 const heben=v.leer?ramp(p,.793,.842):ramp(u,.403,.47)
 f.zufuhr.visible=!!g.mag&&heben>0&&schieben<1
 f.zufuhr.position.set(0,7+17*heben,-69-103*schieben)
 f.zufuhr.rotation.x=.105*(1-schieben)
 v.kammergriff=Math.max(hub(u,0,.093,.9,.994),v.leer?hub(p,.68,.742,.932,.99):0,v.fassen)
 v.turmgriff=turm
 a.body.rotation.z+=.134*entriegeln*v.view.amount*(1-.59*v.aim)
 a.body.rotation.x-=.09*entriegeln*v.view.amount
 a.body.rotation.y-=.38*turm*v.view.amount
}
function browning(a,g,v){
 const {neu:f}=a,{age,test,waffe:w}=v
 const stand=stativ136(w,v.t),drehen=4*stand*(1-stand)
 for(const [i,q] of f.beine.entries()){
  // Nach hinten falten, bevor die beiden seitlichen Beine zusammenlaufen.
  q.parent.rotation.y=(i===2?-1:i)*2*Math.PI/3*ramp(stand,0,.79)
  q.position.x=(i-1)*32*(1-stand)
  q.rotation.x=-.041-.87*ramp(stand,.13,1)-.24*test
 }
 const stoss=hub(age,0,.024,.032,.089)
 a.slide.position.z=73*stoss
 a.body.position.y-=(64*stand+17*drehen)*v.free
 a.body.position.z-=84*stand
 a.body.rotation.x+=(.09*drehen-.137*test)*v.view.amount
 v.stativgriff=drehen
}
// Der Gurt läuft über eine Kante. Im Schuss rückt der waagerechte Teil
// zur Kammer und der hängende Teil folgt am Kasten nach oben.
export function gurt136(f,v,weg){
 const schub=hub(v.age,.014,.044,.053,.086),heben=weg+.24*v.test
 f.gurt.position.x=-51*weg
 for(let i=0;i<f.glieder.length;i++){
  const q=f.glieder[i],abstand=i-.69*schub
  const zug=Math.max(0,i-4)
  q.position.x=-19-22*Math.min(abstand,4)+zug*6*heben
  q.position.y=-22*Math.max(0,abstand-4)-zug*5*heben
  q.rotation.z=.057*zug*heben
 }
}
export function pose136(a,g,v){
 switch(a.id){
 case 'chronos':case 'tomahawk':pistole(a,g,v);break
 case 'gaemse':seil(a,g,v);break
 case 'javelin':rakete(a,g,v);break
 case 'billard':granate(a,g,v);break
 case 'hornisse':hornisse(a,g,v);break
 case 'intervention':intervention(a,g,v);break
 case 'm2':browning(a,g,v);break
 }
}
// Beide Handballen bewegen sich ein kleines Stück mit dem Knüppel.
// Den übrigen Weg legen Daumenwurzel und Endglied zurück.
function steuergriff(h,a,q,track){
 const x=q.rotation.x,y=q.rotation.y*h.side
 track(h.g,a.body,q.position.x+h.side*(1+6*y),-58-18*x,21+7*x+7*y-14*x*x-11*y*y,-.13)
}
export function hand136(a,g,v,folgen,main,off,track){
 const {id,neu:f}=a,{rp:p}=v
 switch(id){
 case 'chronos':
  if(v.ringgriff){
   folgen(a.mag,...a.magHold,v.fassen)
   folgen(a.body,-21,4,-165,v.ringgriff,.55+.27*f.energie.rotation.z)
   return true
  }
  break
 case 'tomahawk':
  if(v.beilGriff)track(off.g,f.beil,-3,-34,0,-.13,.16,-.19,v.beilGriff)
  if(!v.reload)return true
  break
 case 'intervention':
  if(v.kammergriff)track(main.g,f.knauf,8,-10,0,.35,.32,-.6,v.kammergriff)
  if(v.turmgriff)folgen(f.rad,-20,-15,0,v.turmgriff,.58+.26*v.turmgriff)
  if(!v.reload)return true
  break
 case 'gaemse':
  if(v.reload)folgen(f.haken,-32,-25,18,hub(p,.14,.33,.71,.91))
  else{
   if(v.fassen)folgen(f.spule,-49,0,10,v.fassen,.4)
   if(v.hakengriff)folgen(f.haken,-23,-21,14,v.hakengriff,1.1)
  }
  break
 case 'javelin':
  if(v.reload)folgen(f.traeger,-61,3,-296,hub(p,.014,.12,.85,.979),1.1)
  else if(v.fassen)folgen(f.schalter,-5,-16,14,v.fassen)
  break
 case 'billard':
  if(v.legen)folgen(f.einlage,-22,-21,19,v.legen,.53)
  else if(v.fassen)folgen(f.kippblock,-33,-9,-144,v.fassen,.3)
  else if(v.reload)folgen(f.kippblock,-27,-28,-202,hub(v.elapsed,0,.05,.19,.32),.96)
  if(v.schliessen)folgen(f.kippblock,-27,-28,-202,v.schliessen,.96)
  if(v.richtgriff)folgen(f.wahl,-6,-22,12,v.richtgriff)
  break
 case 'hornisse':
  if(!v.view.ablage&&!v.view.install){
   steuergriff(off,a,f.sticks[0],track)
   steuergriff(main,a,f.sticks[1],track)
  }
  if(v.fassen)folgen(f.monitor,-62,32,2,v.fassen)
  if(v.drohnenGriff)folgen(f.drohne,-31,-7,2,v.drohnenGriff,.92)
  break
 case 'm2':
  // Auch die erste und letzte Pose der Gurtanimation gehen vom
  // Spatengriff aus. Deckel, Gurt und Spannhebel überblenden ihn.
  if(g.support==='none')track(off.g,a.body,-102,-53,24,-.12,.07,.14)
  if(v.stativgriff)folgen(f.drehlager,-54,-21,-22,v.stativgriff,1.28)
  break
 }
 return false
}

// Nach dem gemeinsamen Faustgriff nur die beteiligten Gelenke korrigieren.
// Alle Werte werden im gleichen Bild neu gesetzt, auch beim Rückwärtsspulen.
export function finger136(a,v,main,off){
 if(v.view.install||v.view.strike)return
 const {rp:p}=v
 let druck=0,los=0
 switch(a.id){
 case 'chronos':
  druck=v.ringgriff
  off.thumb.rotation.z-=.41*druck
  break
 case 'tomahawk':
  los=v.beilLos
  druck=v.beilGriff*(1-los)
  break
 case 'gaemse':
  druck=Math.max(v.hakengriff,hub(p,.28,.37,.69,.794))
  los=hub(p,.13,.21,.235,.32)
  break
 case 'javelin':
  druck=Math.max(v.test,hub(p,.74,.817,.854,.923))
  off.glieder[2].ende.rotation.y-=.33*v.loading
  off.glieder[1].mitte.rotation.y-=.21*v.loading
  break
 case 'intervention':{
  const griff=v.kammergriff
  main.finger.rotation.y-=.63*griff
  main.thumb.rotation.x+=.39*griff
  main.daumen.rotation.y-=.44*griff
  main.glieder[0].ende.rotation.y+=.31*griff
  druck=v.turmgriff
  break
 }
 case 'billard':
  druck=Math.max(v.richtgriff,v.legen*(1-v.schliessen))
  los=Math.max(hub(p,.14,.21,.238,.32),v.schliessen*.44)
  off.glieder[2].ende.rotation.y-=.49*v.legen
  break
 case 'hornisse':
  for(let j=0;j<2;j++){
   const h=j?main:off,w=j?1:1-Math.max(v.drohnenGriff,v.fassen)
   const q=a.neu.sticks[j],x=q.rotation.x,y=q.rotation.y*h.side
   h.thumb.rotation.x+=(.8-.12*x-h.thumb.rotation.x)*w
   h.thumb.rotation.y+=(.4-.12*y-h.thumb.rotation.y)*w
   h.thumb.rotation.z+=(-.95-.29*y-h.thumb.rotation.z)*w
   h.daumen.rotation.x+=(.33-.23*x-h.daumen.rotation.x)*w
   h.daumen.rotation.y+=(-.23-.2*y-h.daumen.rotation.y)*w
  }
  druck=v.drohnenGriff
  break
 case 'm2':
  druck=Math.max(v.stativgriff,hub(p,.536,.579,.623,.683),v.test)
  main.thumb.rotation.z-=.47*hub(v.age,0,.014,.041,.09)
  break
 }
 off.druck.rotation.y+=.27*druck-.72*los
 off.daumen.rotation.x-=.35*druck
 off.daumen.rotation.y+=.41*los-.24*druck
 for(let j=0;j<3;j++){
  const {mitte,ende}=off.glieder[j]
  mitte.rotation.y+=.08*druck-(.58+.07*j)*los
  ende.rotation.y+=(.18-.063*j)*druck-.81*los
 }
}

// Die Animationen lesen nur die Spieluhr und die gebuchten Bewegungen.
// Auch beim Spulen in der Werkstatt bleibt jede Pose reproduzierbar.
const ramp=(t,a,b)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
const hub=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d))
function pistole(a,g,v){
 const {neu:f,id}=a,{waffe:w,age,rp:p,t,test}=v
 const frei=v.leer?1-ramp(p,.821,.87):!g.mag?ramp(age,.003,.024):0
 a.slide.position.z=(id==='chronos'?33:39)*Math.max(hub(age,0,.016,.029,.107),frei,test*.43)
 if(f.energie){
  const n=w.marken136?.length||0
  f.energie.rotation.z=n*.46+.62*hub(age,0,.025,.048,.199)+.57*test
  for(let i=0;i<f.marken.length;i++)f.marken[i].visible=n?i<n:i<g.mag*5/v.cap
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
 const fast=wurf+schlag
 const fit=v.view.fit||1
 const ziel=-244*fit-38*v.aim+100*parade+115*fast
 b.position.set(ziel,-83-84*v.aim-480*weg+35*parade+51*fast+55*test,-85-151*fast-52*parade)
 b.rotation.set(-.48-.27*parade-1.17*fast,.31-.57*test,-.29-1.11*parade-.54*schlag)
 b.visible=(g.beil136!==false||wurf>0&&t-w.wurf136<.06)
 v.beilGriff=(g.beil136!==false?1:wurf)*(1-weg)
}
function seil(a,g,v){
 const {neu:f}=a,{waffe:w,t,rp:p}=v
 const r=w.seil136,d=r?Math.max(0,t-r.start):0
 const heben=v.reload?1-ramp(p,.31,.73):0
 f.spule.rotation.x=d*(r?.tempo||16)+p*2*Math.PI+2*v.test
 f.haken.visible=!!g.mag||!!v.reload||!!r&&d<.066
 f.haken.position.set(-142*heben,25+61*heben,-348-(r?308*ramp(d,0,.075):0)-90*heben)
 for(const [i,h] of f.krallen.entries())h.rotation.y=(i?1:-1)*(.51*heben+.25*v.test)
}
function rakete(a,g,v){
 const {neu:f}=a,{rp:p,waffe:w}=v
 // Abgeschossene Röhre seitlich abziehen. Das neue Rohr wird parallel
 // zur Schulter eingeführt und erst nach dem Einrasten abgesenkt.
 const aus=ramp(p,.08,.38),ein=1-ramp(p,.42,.865),weg=p<.4?aus:ein
 const frei=p<.4?ramp(p,.21,.39):1-ramp(p,.42,.68)
 f.traeger.position.set(-270*weg,86*weg-357*frei,66*frei)
 f.traeger.rotation.set(.32*frei,.26*frei,.11*weg)
 f.traeger.visible=p<.385||p>=.416
 f.kappe.visible=!!g.mag||p>=.4
 f.schalter.rotation.x=w.flach136?1.12:.14
 a.body.rotation.z+=.27*v.loading*v.view.amount
 a.body.position.z-=115*v.loading
}
function granate(a,g,v){
 const {neu:f}=a,{waffe:w,reload:r,elapsed:t}=v
 const fertig=r?.marks?.find(m=>m[1]==='shell')?.[0]??1.46
 const schliessen=r?.marks?.find(m=>m[1]==='latch')?.[0]??1.65
 const offen=r?hub(t,0,.24,fertig+.02,schliessen):.84*v.test
 f.scharnier.rotation.x=-.77*offen
 const deckel=f.kammern[0]
 deckel.visible=!!(g.mag||g.spent)
 deckel.position.z=-86+(r&&g.spent?15*ramp(t,.24,.31):0)
 const el=f.einlage,u=ramp(t,.33,fertig),weg=1-ramp(u,.31,1),seitlich=1-ramp(u,.33,.74)
 el.visible=!!r&&t<fertig&&u>.17
 el.position.set(-114*seitlich,16+79*seitlich,-126+136*weg)
 el.rotation.y=-.44*seitlich
 v.legen=r?hub(t,.32,.62,fertig,fertig+.23):0
 f.wahl.rotation.x=w.direkt136?1.05:-.12
 a.body.position.z-=95*offen
 a.body.rotation.x+=.18*offen*v.view.amount
}
function hornisse(a,g,v){
 const f=a.neu,{age,t,rp:p,drohne136:d}=v
 const laden=!!v.reload,abflug=age<.25&&!laden,weg=laden?1-ramp(p,.34,.82):0
 const aus=abflug?ramp(age,0,.251):0
 f.drohne.visible=!!g.mag||abflug||laden&&p>.19
 f.drohne.position.set(-164*weg,60+117*weg+163*aus,-189-134*weg-530*aus)
 f.drohne.rotation.set(-.34*aus,.6*weg,.35*weg)
 f.monitor.rotation.x=.17+.55*v.test-.24*v.aim
 f.zeiger.rotation.z=(d?-d.zeit:t*.53)
 for(const [j,knopf] of f.sticks.entries()){
  knopf.rotation.x=d?Math.max(-.5,Math.min(.5,d.pitch||0)):.41*aus
  knopf.rotation.y=d?.36*Math.sin(d.yaw+j):0
 }
 const falten=laden?1-ramp(p,.47,.74):.41*v.test
 for(const {arm,fluegel,s,t:richtung} of f.rotoren){
  arm.rotation.y=s*richtung*1.16*falten
  fluegel.rotation.y=s*richtung*(.41+(abflug?age*119:falten*1.13))
 }
 a.body.position.z-=98*v.loading
}
export function pose136(a,g,v){
 const {id,neu:f}=a,{age,test,rp:p,waffe:w}=v
 switch(id){
 case 'chronos':case 'tomahawk':pistole(a,g,v);break
 case 'gaemse':seil(a,g,v);break
 case 'javelin':rakete(a,g,v);break
 case 'billard':granate(a,g,v);break
 case 'hornisse':hornisse(a,g,v);break
 case 'intervention':{
  const u=age/(v.mostRecent?.rate||v.rate)
  const leer=v.leer?hub(p,.709,.79,.83,.93):0
  const entriegeln=Math.max(hub(u,.088,.18,.71,.9),leer,test)
  const zug=Math.max(hub(u,.18,.39,.47,.68),leer,test*.51)
  f.zug.rotation.z=1.04*entriegeln
  a.slide.position.z=134*zug
  f.rad.rotation.x=(w.null136||0)*.023+test*.44
  v.kammergriff=Math.max(hub(u,0,.093,.9,.994),v.leer?hub(p,.68,.742,.91,.99):0,v.fassen)
  a.body.rotation.z+=.134*entriegeln*v.view.amount*(1-.59*v.aim)
  a.body.rotation.x-=.09*entriegeln*v.view.amount
  break
 }
 case 'm2':{
  const stand=w.m2Stand136? ramp(v.t-w.m2Stand136.start,0,.37):0
  for(const [i,q] of f.beine.entries()){
   q.parent.rotation.y=2*Math.PI*i/3*stand
   q.position.x=(i-1)*32*(1-stand)
   q.rotation.x=-.041-.87*stand-.24*test
  }
  const stoss=hub(age,0,.024,.032,.089)
  a.slide.position.z=73*stoss
  a.body.position.y-=64*stand*v.free
  a.body.position.z-=84*stand
  break
 }
 }
}
export function hand136(a,g,v,folgen,main,off,track){
 const {id,neu:f}=a,{rp:p}=v
 switch(id){
 case 'tomahawk':
  if(v.beilGriff)track(off.g,f.beil,-3,-34,0,-.13,.16,-.19,v.beilGriff)
  if(!v.reload)return true
  break
 case 'intervention':
  if(v.kammergriff)track(main.g,f.knauf,8,-10,0,.35,.32,-.6,v.kammergriff)
  break
 case 'gaemse':
  if(v.reload)folgen(f.haken,-32,-25,18,hub(p,.14,.33,.71,.91))
  else if(v.fassen)folgen(f.spule,-49,0,10,v.fassen,.4)
  break
 case 'javelin':
  if(v.reload)folgen(f.traeger,-61,3,-296,hub(p,.014,.12,.85,.979),1.1)
  else if(v.fassen)folgen(f.schalter,-5,-16,14,v.fassen)
  break
 case 'billard':
  if(v.legen)folgen(f.einlage,-22,-21,19,v.legen,.53)
  else if(v.fassen)folgen(f.kippblock,-33,-9,-144,v.fassen,.3)
  break
 case 'hornisse':{
  const nehmen=hub(p,.11,.27,.78,.955)
  track(off.g,a.body,-103,-45,-17,-.13,.19,.18)
  if(nehmen)folgen(f.drohne,-31,-7,2,nehmen,.92)
  if(v.fassen)folgen(f.monitor,-62,32,2,v.fassen)
  break
 }
 case 'm2':
  if(!v.reload&&!v.fassen&&g.support==='none')track(off.g,a.body,-102,-53,24,-.12,.07,.14)
  break
 }
 return false
}

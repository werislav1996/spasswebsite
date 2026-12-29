import {kammern128,seiten128} from './mechanik128.js'
import {capacity} from './ausruestung.js'
const ramp=(t,a,b)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
const pulse=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d))
const namen=['Zuführung links','Zuführung rechts']
const magazin=(a,g,i,neu=false)=>(neu?a.spareFeeder:a.feeder)[g.magazine||'standard'].mag.getObjectByName(namen[i])
const farben={dragon:0xf96a2b,fire:0xff6521,buck:0xd83433,slug:0x65aed2,explosive:0xe69a29,match:0x74c6e4,marker:0x47ffbf}
// Werkstatt und abgelegte Exemplare teilen die Geometrie. Jede Farbe
// bekommt deshalb einmalig einen eigenen, danach unveränderten Puffer.
const markenCache=new WeakMap()
function marke(k,load){
 if(!load||k.userData.ladung===load)return
 const farbe=farben[load]||0xcecec4
 if(!markenCache.has(k))markenCache.set(k,new Map())
 const muster=markenCache.get(k)
 if(!muster.has(farbe)){
  const geo=k.children.find(c=>c.isMesh)?.geometry.clone()
  if(!geo)return
  const a=geo.attributes.paint.array
  for(let i=0;i<a.length;i+=4){
   // Die äussere Messingfassung bleibt erhalten.
   if(a[i]===0xe1&&a[i+1]===0xaf&&a[i+2]===0x5c)continue
   a[i]=farbe>>16;a[i+1]=farbe>>8&255;a[i+2]=farbe&255
  }
  muster.set(farbe,geo)
 }
 for(const mesh of k.children)if(mesh.isMesh)mesh.geometry=muster.get(farbe)
 k.userData.ladung=load
}

// Das Fenster liegt unter dem Verschluss. Bei offener Kammer steigt die
// nächste Patrone an und wird im Vorlauf vom Verschluss mitgenommen.
function fenster(q,z,offen,voll){
 q.visible=!!voll&&offen>.15
 q.position.z=z-20*(1-offen)
 q.position.y=13-8*(1-ramp(offen,.16,.84))
 q.rotation.x=-.25*(1-offen)
}

// Jedes Magazin hat seinen eigenen Weg und seine eigene Verriegelung.
// Das andere bleibt auch während des Wechsels sichtbar im Schacht.
export function wechselSnake(a,g,r,p,zeigen){
 const seiten=r.seiten128,u=p*seiten.length,j=Math.min(seiten.length-1,Math.floor(u)),t=u-j
 const i=seiten[j],f=a.neu,s=i?1:-1
 a.mag.visible=true;a.spare.visible=t>=.39&&t<.69
 for(const q of [a.mag,a.spare]){q.position.set(...a.magHome);q.rotation.set(0,0,0)}
 zeigen(a.feeder,g.mag,g)
 zeigen(a.spareFeeder,capacity(g),g)
 const alt=magazin(a,g,i),neu=magazin(a,g,i,true)
 magazin(a,g,1-i,true).visible=false
 const breit=g.magazine==='drum'||g.magazine==='compactDrum',hinten=a.magHome[2]>80
 // Erst gerade aus dem Schacht, anschliessend seitlich um die
 // Nachbartrommel herum. Die Hand wechselt am tiefsten Punkt.
 function weg(q,aus,tasche){
  const bogen=ramp(aus,.18,.79)*(1-tasche)
  const hub=breit?171:117
  q.position.set(s*(24+(breit?32:12)*bogen)-133*tasche,-hub*aus-184*tasche,(hinten?-72:35)*tasche)
  q.rotation.set((hinten?-.24:.14)*tasche,.13*tasche,s*(.24*tasche+.08*bogen))
 }
 weg(alt,t<.69?ramp(t,.216,.32):0,t<.69?ramp(t,.32,.39):0)
 weg(neu,1-ramp(t,.59,.69),1-ramp(t,.39,.59))
 alt.visible=!a.spare.visible&&(t<.32||t>=.69||!r.fast&&seiten128(g)[i].n>0)
 neu.visible=true
 f.ziel=a.spare.visible?neu:alt
 f.greifen=pulse(t,.028,.18,.695,.807)
 f.holen=0
 f.aktiv=i
}
function snake(a,g,v){
 const fuellung=seiten128(g),f=a.neu,wechsel=v.reload?.seiten128
 const teil=v.rp*(wechsel?.length||1),t=teil-Math.min((wechsel?.length||1)-1,Math.floor(teil))
 for(let i=0;i<2;i++){
  const q=magazin(a,g,i),k=q.getObjectByName('Vorrat'),n=fuellung[i].n
  const aktiv=wechsel&&i===f.aktiv
  if(!aktiv){
   q.position.set(i?24:-24,0,0);q.rotation.set(0,0,0);q.visible=true
  }
  if(!wechsel)magazin(a,g,i,true).visible=true
  k.visible=n>0;k.scale.y=Math.max(.001,n*2/v.cap)
  q.getObjectByName('Zubringer').visible=n>0
  const schuss=v.waffe.pulses.findLast(e=>e.lauf===i||e.lauf===2)
  const stoss=schuss?pulse(v.t-schuss.time,0,.015,.026,.085):0
  const laden=v.leer&&aktiv?pulse(t,.74,.846,.87,.96):0
  const offen=Math.max(stoss,laden,v.test*(i?.66:.91))
  f.verschluesse[i].position.z=38*offen
  fenster(f.fenster[i],a.magHome[2],offen,n)
 }
 if(wechsel){
  v.ladegriff39={
   los:Math.max(pulse(t,0,.071,.089,.18),pulse(t,.31,.381,.403,.49),pulse(t,.706,.764,.799,.962)),
   druck:Math.max(.6*pulse(t,.114,.194,.267,.335),pulse(t,.58,.673,.706,.784)),
   weit:(v.trommel?.84:.38)*f.greifen
  }
 }
}
function bogen(a,g,v,u){
 const f=a.neu,index=g.barrel==='short'?0:g.barrel==='heavy'?2:1
 const nachladen=v.leer?pulse(v.rp,.73,.816,.831,.937):0
 const hebel=Math.max(nachladen,pulse(u,.17,.44,.51,.79))
 const zug=1-pulse(u,0,.061,.25,.79)
 const x=[189,233,262][index]
 const pump=g.fireMode==='pump'
 f.spanner.rotation.x=(pump?.96:.37)*hebel+(pump?.59:.28)*v.test
 f.schlitten.position.z=-503+385*zug
 // Der Heber liefert den Bolzen erst, wenn die Sehne an der Nocke
 // vorbeigezogen ist. Beim leeren Wechsel wartet er auf die Rastmarke.
 const lift=v.leer?ramp(v.rp,.758,.91):ramp(u,.66,.8)
 f.pfeil.visible=g.mag>0&&lift>0
 f.pfeil.position.set(0,-17+46*lift,-195+4*lift-f.schlitten.position.z)
 const halten=v.leer?1-ramp(v.rp,.91,.98):1-ramp(u,.8,.92)
 f.heber.position.y=-23+(g.mag?46*lift*halten:0)
 if(pump)v.hebelgriff=v.reload?v.leer?pulse(v.rp,.703,.79,.914,.992):0:pulse(u,.083,.17,.79,.93)
 if(v.reload&&!v.reload.fromCase){
  const p=v.rp
  v.ladegriff39={
   los:Math.max(pulse(p,.037,.086,.109,.189),pulse(p,.32,.389,.41,.49),pulse(p,.698,.733,.749,.811)),
   druck:Math.max(pulse(p,.569,.662,.689,.74),nachladen),
   weit:(g.magazine==='long'?.66:.44)*f.greifen
  }
 }
 for(const [j,teil] of f.arme.entries())teil.visible=j===index
 for(const [j,q] of f.sehnen.entries()){
  const s=j?1:-1,dreh=-s*.12*(1-zug)
  f.arme[index].seiten[j].rotation.y=dreh
  // Nocke und Lauf liegen 6 mm höher als die Rollenmitten.
  const dx=s*34+Math.cos(dreh)*s*(x-34)+92*Math.sin(dreh)
  const dz=-540+92*Math.cos(dreh)-Math.sin(dreh)*s*(x-34)-f.schlitten.position.z
  q.position.set(0,29,f.schlitten.position.z)
  q.rotation.set(Math.atan2(-6,Math.hypot(dx,dz)),Math.atan2(-dx,-dz),0,'YXZ')
  q.scale.setScalar(g.zubehoer==='sehne'?1.75:1)
  q.scale.z=Math.hypot(dx,dz,6)
 }
}

// Zeit in der aktuellen Handspur. Der Schnelllader bleibt während
// sämtlicher Buchungsmarken im Sitz und löst sich erst hinter der letzten.
function ladung(a,g,v){
 const {id,side,neu:f}=a,{reload:r,elapsed:t}=v
 const q=f.einlage,schnell=g.zubehoer==='speedloader'
 const hand=side<0?'L':'R',dauer=(r?.duration||0)/(r?.hands?.length||1)
 const start=r?.hands?.indexOf(hand)>0?dauer:0
 const marken=r?.marks?.filter(m=>m[1]==='shell'&&(m[2]||'R')===hand)
 q.visible=false
 if(!marken?.length)return {dauer,weg:0,tasche:0}
 const j=marken.findIndex(m=>m[0]>t+start+1e-7)
 const ende=marken.at(-1)[0]-start
 const anfang=id==='nitro'?.25*dauer:id==='axe'?.12:.31
 const vor=j>0&&!schnell?marken[j-1][0]-start:anfang
 const bis=marken[schnell?0:j<0?marken.length-1:j][0]-start
 const u=Math.min(1,Math.max(0,(t-vor)/(bis-vor)))
 const nach=t-ende
 // Beim Einzelgriff geht die Hand nach dem Einrasten mit leeren
 // Fingern zurück. Erst unten wechselt sie zur nächsten Patrone.
 const zurueck=!schnell&&j>0&&u<.23
 const index=zurueck?j-1:j<0?marken.length-1:j
 const kammer=marken[index][3]??((side<0?r.initialLeft:r.initial)+index)%v.cap
 const ab=ramp(nach,.018,schnell?.257:.147)
 const hub=zurueck?ramp(u,0,.23):1-ramp(u,schnell||!j?.12:.23,1)
 const weg=Math.max(hub,ab)
 const tasche=ramp(weg,.39,.99)
 q.visible=t>=anfang+.133&&(schnell?nach<.21:j>=0&&!zurueck)
 v.zugriff=pulse(t,anfang,anfang+.133,ende+(schnell?.21:.027),ende+(schnell?.336:.191))
 const druck=schnell?pulse(t,bis-.132,bis,ende+.046,ende+.148):
  zurueck?1-ramp(u,0,.19):ramp(u,.69,.984)*(1-ramp(nach,.018,.098))
 const los=(schnell?.29:.64)*tasche
 v.ladegriff39={los:los*v.zugriff,druck,weit:(schnell?.78:id==='nitro'?.29:.1)*v.zugriff,pinzette:!schnell}
 return {dauer,kammer,weg,tasche,marken}
}
function einzeln(a,g,v){
 const {neu:f,id,side}=a,{reload:r,rp:p,elapsed:t}=v
 const links=side<0,schnell=g.zubehoer==='speedloader'
 const {dauer,kammer,weg,tasche,marken}=ladung(a,g,v)
 const q=f.einlage
 if(id==='axe'){
  f.rohrPlus.visible=g.magazine==='long'
  q.position.set(-side*92*tasche,-14-24*weg-111*tasche,-127+146*weg)
  q.rotation.x=.55*tasche
  f.klappe39.rotation.x=-.5*(v.zugriff?1-ramp(weg,.32,.77):.67*v.test)
  a.body.rotation.z+=side*.88*v.loading*v.view.amount
  return
 }
 const rest=links?g.left:g.mag,leer=(links?g.leftSpent:g.spent)||0
 if(id==='nitro'){
  const offen=r?pulse(p,.064,.18,.79,.903):.79*v.test
  f.gelenk.rotation.x=-.69*offen
  f.schieber.rotation.y=-.84*Math.max(offen,pulse(p,.02,.08,.9,.98))
  a.body.rotation.x+=.36*offen*v.view.amount
  a.body.position.z-=94*offen
  const ladung=seiten128(g)
  for(const [i,k] of f.kammern.entries()){
   const huelse=i<(r?.initialSpent??leer)
   k.visible=ladung[i].n>0||i<leer
   const hub=huelse?16*pulse(p,.195,.25,.259,.336):0
   f.auszieher[i].position.z=-10+hub
   k.position.z=-10+(i<leer?hub:0)
   marke(k,ladung[i].load)
  }
  q.position.set((kammer?17:-17)*(1-tasche)-101*tasche,13+39*tasche,-53+122*weg)
  q.rotation.x=-.54*tasche
  return
 }
 const offen=r&&!r.fromCase?pulse(t,0,.25,dauer-.23,dauer-.04):v.test
 f.ausschwenken.rotation.z=side*1.41*offen
 f.ausschwenken.position.x=-side*27*offen
 const judge=id==='judge',achse=links?'chamberLeft128':'chamber128'
 const index=judge?g[achse]||0:(rest+4)%5
 const vorher=judge?v.mostRecent?.kammer128??index:(index+1)%5
 const anlauf=v.mostRecent&&!r?(1-ramp(v.age,.016,.156)):0
 const schritt=judge?(index-vorher+5)%5:-1
 // Die Buchung jeder Patrone ändert die nächste Schussposition. Den
 // Zylinder erst beim Schliessen auf diese neue Position weiterdrehen.
 const start=judge?r?.ammo?.[achse]??index:(((links?r?.initialLeft:r?.initial)??rest)+4)%5
 const rast=((start-index+7)%5-2)*(1-ramp(t,dauer-.253,dauer-.04))
 const winkel=(index-schritt*anlauf+(r?rast:0))*Math.PI*.4+(judge?1.26:.93)*v.test
 f.zylinder.rotation.z=winkel-f.ausschwenken.rotation.z
 f.hammer.rotation.x=-(g.alt?.86:0)-.66*pulse(v.age,.009,.042,.068,.14)-.37*offen
 const belegung=judge?kammern128(g,links):null
 const patronen=links?g.leftRounds:g.rounds
 let huelsen=leer
 const hub=(links?r?.initialLeftSpent:r?.initialSpent)?12*pulse(t,.19,.31,.323,.413):0
 f.stern.position.z=f.tiefe+2+hub
 for(const [i,k] of f.kammern.entries()){
  const voll=judge?!!belegung[i]:i<rest
  const leerrohr=!voll&&huelsen>0
  if(leerrohr)huelsen--
  k.visible=voll||leerrohr
  k.position.z=f.tiefe+1+(leerrohr?hub:0)
  // Bei der RSh-12 steht die nächste Patrone in der letzten vollen
  // Kammer. Nach einem abgebrochenen Sortenwechsel bleiben alte zurück.
  const sorte=judge?belegung[i]:patronen?.[rest-1-i]??'normal'
  marke(k,voll?sorte:g.selected)
 }
 // Die Patrone richtet sich an der Kammer aus, das Handgelenk bleibt
 // waagrecht. Auch die linke Hand greift von aussen an die Trommel.
 const c=Math.cos(winkel),s=Math.sin(winkel),x=-side*79*tasche,y=-95*tasche
 q.position.set(c*x+s*y,c*y-s*x,f.tiefe-24+109*weg)
 q.rotation.set(.38*tasche,0,-winkel,'ZXY')
 f.speed.visible=schnell
 for(const [i,m] of f.patronen.entries()){
  const ziel=f.kammern[i],{x,y}=ziel.position
  const platz=links?r?.initialLeft:r?.initial
  m.visible=schnell?!!marken?.some((e,j)=>i===(e[3]??(platz+j)%v.cap)&&e[0]>v.t-r.start+1e-7):i===kammer
  const abstand=schnell?1:1-tasche
  m.position.set((c*x-s*y)*abstand,(c*y+s*x)*abstand,0)
 }
 v.patronengriff=schnell?q:f.patronen[kammer]
 a.body.rotation.z+=side*.21*v.loading*v.view.amount
}

// Zusatzbewegung am Handgelenk neben dem gemeinsamen Schulterimpuls.
// Spitze, Abklingzeit, Hub, Kippen und Rollwinkel sind waffenspezifisch.
const impulse={
 alien:[.015,.086,3,.006,.01],af2011:[.031,.221,9,.026,.037],
 judge:[.041,.274,7,.033,.051],rsh12:[.032,.35,15,.021,.061],
 axe:[.052,.3,11,.042,.036],nitro:[.045,.39,19,.059,.021],
 snake:[.024,.155,6,.015,.017],luchs:[.031,.19,-4,-.006,.007]
}
function anschlag(a,g,v){
 const {mostRecent:e,age,view}=v
 if(view.reduced||!e||age<0||age>.4)return
 const {id,body,side}=a,[gipfel,ende,weg,hub,rolle]=impulse[id]
 const paar=g.akimbo&&v.waffe.pulses.some(q=>q.hand!==e.hand&&q.time===e.time)
 const kraft=(e.lauf===2?1.29:1)*(paar?1.14:1)*(g.barrel==='heavy'?.83:1)
 const stoss=pulse(age,0,gipfel,1.32*gipfel,ende)-.21*pulse(age,ende*.46,ende*.76,ende*.78,ende)
 const druck=kraft*stoss*view.amount*(1-v.aim*.83)*(1-v.loading)*(1-v.weight)
 const aussen=e.lauf===0?-1:e.lauf===1?1:0
 body.position.z+=weg*druck
 body.rotation.x+=hub*druck
 body.rotation.z+=(side*rolle+aussen*.032)*druck
 body.rotation.y+=(aussen*.021-(paar?side*.018:0))*druck
}
export function pose128(a,g,v,wirbel){
 const {id,neu:f}=a,u=v.age/(v.mostRecent?.rate||v.rate)
 anschlag(a,g,v)
 if(f.einlage)einzeln(a,g,v)
 const blick=v.test*v.view.amount
 switch(id){
 case 'luchs':
  bogen(a,g,v,u)
  a.body.rotation.y-=blick*(g.zubehoer==='sehne'?.19:.078)
  break
 case 'snake':
  snake(a,g,v)
  a.body.rotation.z+=blick*(g.zubehoer==='fenster'?.21:v.trommel?-.16:.073)
  break
 case 'axe':{
  const cycle=pulse(u,.28,.48,.55,.8)
  f.unterhebel.rotation.x=.94*Math.max(cycle,.46*v.loading,.65*v.test)
  a.slide.position.z=54*cycle
  if(g.zubehoer==='spin'&&!v.view.reduced&&v.view.amount>.5){
   const schuss=ramp(u,.19,.85),inspektion=ramp(v.u,a.side<0?.42:.11,a.side<0?.76:.45)
   const dreh=v.weight===1?inspektion:schuss
   if(dreh>0&&dreh<1)wirbel(a,v,2*Math.PI*dreh)
  }else a.body.rotation.x-=.16*cycle*v.view.amount
  break
 }
 case 'nitro':
  a.body.rotation.y+=blick*(g.zubehoer==='halter'?.16:-.09)
  break
 case 'judge':
 case 'rsh12':
  a.body.rotation.y+=a.side*blick*(g.zubehoer==='speedloader'?.15:-.077)
  break
 case 'af2011':
 case 'alien':{
  const kurz=id==='alien',rest=a.side<0?g.left:g.mag
  const bewegen=pulse(v.age,0,.013,.024,kurz?.067:.116)
  const offen=v.leer?1-ramp(v.rp,.8,.885):!rest?ramp(v.age,0,.016):0
  if(v.reload&&!v.reload.fromCase){
   const p=v.rp,weit=v.trommel?.95:kurz?.13:.41
   v.ladegriff39={
    los:Math.max(pulse(p,.013,.079,.094,.17),pulse(p,.293,.363,.391,.505),pulse(p,.71,.763,.809,.957)),
    druck:Math.max(pulse(p,.15,.203,.228,.319)*.46,pulse(p,kurz?.568:.501,.684,.711,.79)),
    weit:weit*f.greifen
   }
  }
  const hub=Math.max(bewegen,offen,v.test*(kurz?.77:.64))
  a.slide.position.z=(kurz?22:42)*hub
  for(const [i,q] of f.fenster.entries())fenster(q,-61,hub,kurz||i?rest:rest>1)
  a.body.rotation.z+=a.side*blick*(v.trommel?-.15:g.magazine==='clear'?.21:.053)
  break
 }
 }
}
export function hand128(a,g,v,folgen,main){
 const {neu:f,id}=a
 if(id==='nitro')folgen(f.rohre,-20,-31,-288,1,.92)
 if(f.einlage&&v.zugriff){
  const schnell=g.zubehoer==='speedloader'
  folgen(v.patronengriff||f.einlage,-17*a.side,-21,schnell?49:23,v.zugriff,schnell?.24:-.19)
 }
 if(id==='luchs'&&(!v.reload||v.hebelgriff)){
  if(v.reload)folgen(f.ziel,...a.magHold,f.greifen,.69)
  if(v.fassen&&g.magazine==='clear')folgen(a.mag,...a.magHold,v.fassen)
  else folgen(f.spanner,-19,-19,135,Math.max(v.hebelgriff||0,v.fassen))
  return true
 }
 if(f.zylinder&&v.fassen&&!g.akimbo)folgen(f.zylinder,-23,-19,37,v.fassen)
 if((id==='alien'||id==='af2011')&&v.reload&&!v.reload.fromCase){
  // An der linken Pistole setzt die rechte Hand aussen am rechten
  // Magazinboden an. Das gilt auch für die beiden breiten Trommeln.
  const [x,y,z]=a.magHold,roll=a.side*(v.trommel?.92:id==='alien'?.51:.67)
  folgen(f.ziel,x*a.side,y,z,f.greifen,roll)
  if(f.holen)folgen(a.spare,x*a.side,y,z,f.holen,roll)
  if(v.leer)main.thumb.rotation.z-=.71*pulse(v.rp,.74,.802,.847,.921)
  return true
 }
 if(id==='snake'&&v.reload?.seiten128){
  folgen(f.ziel,...a.magHold,f.greifen,a.magHome[2]>80?.21:v.trommel?.88:.61)
  return true
 }
 return false
}

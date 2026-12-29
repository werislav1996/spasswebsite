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
 const aus=t<.69?ramp(t,.216,.32):0,weg=t<.69?ramp(t,.32,.411):0
 const ein=1-ramp(t,.39,.69),holen=1-ramp(t,.39,.62)
 alt.position.set(s*24-133*weg,-117*aus-209*weg,35*weg)
 alt.rotation.set(.14*weg,.13*weg,.24*weg)
 alt.visible=t<.411||t>=.69
 neu.position.set(s*24-133*holen,-117*ein-209*holen,35*holen)
 neu.rotation.set(.14*holen,.13*holen,.24*holen)
 neu.visible=true
 f.ziel=a.spare.visible?neu:alt
 f.greifen=pulse(t,.028,.18,.695,.807)
 f.holen=0
 f.aktiv=i
}
function snake(a,g,v){
 const fuellung=seiten128(g)
 for(let i=0;i<2;i++){
  const q=magazin(a,g,i),k=q.getObjectByName('Vorrat'),n=fuellung[i].n
  if(!v.reload?.seiten128||i!==a.neu.aktiv){
   q.position.set(i?24:-24,0,0);q.rotation.set(0,0,0);q.visible=true
  }
  if(!v.reload?.seiten128)magazin(a,g,i,true).visible=true
  k.visible=n>0;k.scale.y=Math.max(.001,n*2/v.cap)
  q.getObjectByName('Zubringer').visible=n>0
  const schuss=v.waffe.pulses.findLast(e=>e.lauf===i||e.lauf===2)
  const stoss=schuss?pulse(v.t-schuss.time,0,.015,.026,.085):0
  const t=v.rp*(v.reload?.seiten128?.length||1)
  const laden=v.leer&&i===a.neu.aktiv?pulse(t%1,.74,.846,.87,.96):0
  a.neu.verschluesse[i].position.z=38*Math.max(stoss,laden,v.test*.46)
 }
}
function bogen(a,g,v,u){
 const f=a.neu,index=g.barrel==='short'?0:g.barrel==='heavy'?2:1
 const hebel=pulse(u,.17,.44,.51,.79)
 const zug=1-pulse(u,0,.061,.25,.79)
 const x=[189,233,262][index]
 f.spanner.rotation.x=(g.fireMode==='pump'?.96:.37)*hebel+.35*v.test
 f.schlitten.position.z=-503+385*zug
 f.pfeil.visible=g.mag>0&&u>.765
 for(const [j,teil] of f.arme.entries())teil.visible=j===index
 for(const [j,q] of f.sehnen.entries()){
  const s=j?1:-1,dreh=-s*.12*(1-zug)
  f.arme[index].seiten[j].rotation.y=dreh
  // Die Sehne verläuft exakt zwischen Schlitten und beiden Rollen.
  const dx=s*34+Math.cos(dreh)*s*(x-34)+92*Math.sin(dreh)
  const dz=-540+92*Math.cos(dreh)-Math.sin(dreh)*s*(x-34)-f.schlitten.position.z
  q.position.copy(f.schlitten.position)
  q.rotation.y=Math.atan2(-dx,-dz)
  q.scale.setScalar(g.zubehoer==='sehne'?1.75:1)
  q.scale.z=Math.hypot(dx,dz)
 }
}
function einzeln(a,g,v){
 const {neu:f,id,side}=a,{reload:r,rp:p,elapsed:t}=v
 const links=side<0,hand=links?'L':'R',dauer=(r?.duration||0)/(r?.hands?.length||1)
 const start=r?.hands?.indexOf(hand)>0?dauer:0
 const schnell=g.zubehoer==='speedloader'
 const marken=r?.marks?.filter(m=>m[1]==='shell'&&(m[2]||'R')===hand)||[]
 const art=marken.find(m=>m[0]>t+start+1e-6)
 const letzte=marken.indexOf(art)-1
 const vor=letzte>=0?marken[letzte][0]-start:id==='nitro'?.25*dauer:id==='axe'?.12:.31
 const u=art?ramp(t,vor,art[0]-start):0
 const weg=art?1-ramp(u,.28,1):0
 const tasche=art?1-ramp(u,.28,.69):0
 const q=f.einlage
 q.visible=!!art&&u>.15
 v.zugriff=art?pulse(u,.01,.26,.97,1.08):0
 if(id==='axe'){
  f.rohrPlus.visible=g.magazine==='long'
  q.position.set(-side*92*tasche,-27-124*tasche,-96+113*weg)
  q.rotation.x=.55*tasche
  a.body.rotation.z+=side*.88*v.loading*v.view.amount
  return
 }
 const rest=links?g.left:g.mag,leer=(links?g.leftSpent:g.spent)||0
 if(id==='nitro'){
  const offen=r?pulse(p,.064,.18,.79,.903):.68*v.test
  f.gelenk.rotation.x=-.69*offen
  f.schieber.rotation.y=-.84*Math.max(offen,pulse(p,.02,.08,.9,.98))
  a.body.rotation.x+=.36*offen*v.view.amount
  a.body.position.z-=94*offen
  const ladung=seiten128(g)
  for(const [i,k] of f.kammern.entries()){
   k.visible=ladung[i].n>0||i<leer
   k.position.z=-10+(i<leer?16*ramp(p,.195,.25):0)
   marke(k,ladung[i].load)
  }
  q.position.set((art?.[3]?17:-17)-101*tasche,13+39*tasche,-53+122*weg)
  q.rotation.x=-.54*tasche
  return
 }
 const offen=r?pulse(t,0,.25,dauer-.23,dauer-.04):v.test
 f.ausschwenken.rotation.z=side*1.41*offen
 // Die Trommel bleibt parallel zur Waffe, der Kran schwenkt seitlich.
 f.ausschwenken.position.x=-side*27*offen
 const judge=id==='judge',index=judge?(links?g.chamberLeft128:g.chamber128)||0:(rest+4)%5
 const vorher=judge?v.mostRecent?.kammer128??index:(index+1)%5
 const anlauf=v.mostRecent&&!r?(1-ramp(v.age,.016,.156)):0
 const schritt=judge?(index-vorher+5)%5:-1
 f.zylinder.rotation.z=(index-schritt*anlauf)*Math.PI*.4-f.ausschwenken.rotation.z+.93*v.test
 f.hammer.rotation.x=-(g.alt?.86:0)-.66*pulse(v.age,.009,.042,.068,.14)-.37*offen
 const belegung=judge?kammern128(g,links):null
 const patronen=links?g.leftRounds:g.rounds
 let huelsen=leer
 for(const [i,k] of f.kammern.entries()){
  const voll=judge?!!belegung[i]:i<rest
  const leerrohr=!voll&&huelsen>0
  if(leerrohr)huelsen--
  k.visible=voll||leerrohr
  k.position.z=f.tiefe+1+(leerrohr?12*ramp(t,.2,.31):0)
  // Bei der RSh-12 steht die nächste Patrone in der letzten vollen
  // Kammer. Nach einem abgebrochenen Sortenwechsel bleiben alte zurück.
  const sorte=judge?belegung[i]:patronen?.[rest-1-i]??'normal'
  marke(k,voll?sorte:g.selected)
 }
 q.position.set(-side*79*tasche,-95*tasche,f.tiefe-24+109*weg)
 q.rotation.x=.38*tasche
 f.speed.visible=schnell
 for(const [i,m] of f.patronen.entries()){
  const ziel=f.kammern[i]
  m.visible=!ziel.visible&&(schnell||i===(art?.[3]??rest))
  m.position.set(ziel.position.x,ziel.position.y,0)
 }
 a.body.rotation.z+=side*.21*v.loading*v.view.amount
}
export function pose128(a,g,v,wirbel){
 const {id,neu:f}=a,u=v.age/(v.mostRecent?.rate||v.rate)
 if(f.einlage)einzeln(a,g,v)
 switch(id){
 case 'luchs':bogen(a,g,v,u);break
 case 'snake':snake(a,g,v);break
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
 case 'nitro':{
  const wucht=v.mostRecent?.lauf===2?1.3:1
  const stoss=pulse(v.age,0,.045,.065,.39)*v.view.amount*wucht
  a.body.rotation.x+=.062*stoss
  a.body.position.z+=21*stoss
  break
 }
 case 'af2011':
 case 'alien':{
  const kurz=id==='alien',leer=!(a.side<0?g.left:g.mag)
  const bewegen=pulse(v.age,0,.013,.024,kurz?.067:.116)
  const offen=v.leer?1-ramp(v.rp,.8,.885):leer?ramp(v.age,0,.016):0
  a.slide.position.z=(kurz?22:42)*Math.max(bewegen,offen,v.test*.35)
  break
 }
 }
}
export function hand128(a,g,v,folgen,main,track){
 const {neu:f,id}=a
 if(f.einlage&&v.zugriff)folgen(f.einlage,-17*a.side,-21,23,v.zugriff,-.19)
 if(id==='luchs'&&!v.reload){
  const u=v.age/(v.mostRecent?.rate||v.rate)
  if(g.fireMode==='pump')folgen(f.spanner,-19,-19,135,pulse(u,.083,.17,.79,.93))
  if(v.fassen)folgen(f.spanner,-19,-19,135,v.fassen)
  return true
 }
 if(id==='axe'&&!v.wirbel&&!g.akimbo)track(main.g,f.unterhebel,3,-43,67,-.13,0,0)
 if(id==='nitro'&&!v.zugriff)folgen(f.rohre,-20,-31,-288,1,.92)
 if(f.zylinder&&v.fassen&&!g.akimbo)folgen(f.zylinder,-23,-19,37,v.fassen)
 return false
}

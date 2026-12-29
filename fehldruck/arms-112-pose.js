// Alle Posen hängen an der Spieluhr. Auch wenn bei einem langen Bild
// mehrere Marken fallen, liegt die Ladung im richtigen Rohr.
import {modell100} from './arms-100-daten.js'
const PI=Math.PI
const ramp=(x,a,b)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u)}
const hub=(x,a,b,c,d)=>ramp(x,a,b)*(1-ramp(x,c,d))

function einzeln(a,g,v){
 const {id,neu:f,body:b,slide}=a,{elapsed:t,reload:r,age,test,loading}=v
 const dauer=r?.duration||0
 const offen=r?hub(t,0,.26,dauer-.30,dauer-.032):test
 const zentral=r?.kind==='zentral'
 let von=id==='cop357'||id==='lemat'?.41:.28,bis=null,eingelegt=0
 if(r)for(const [zeit,aktion] of r.marks){
  if(aktion!=='shell')continue
  if(zeit>t+1e-7){bis=zeit;break}
  von=zeit;eingelegt++
 }
 const u=bis==null?0:ramp(t,von,bis)
 // Am Buchungszeitpunkt steht die leere Hand noch am eben gefüllten
 // Lauf. Erst auf dem Rückweg zum Vorrat wechselt sie die Kammer.
 const rueckweg=eingelegt?1-ramp(u,0,.24):0
 const weg=hub(u,0,.24,.31,1),heben=ramp(weg,.48,1)
 const teil=zentral?f.zentral:f.patrone
 if(f.zentral)f.zentral.visible=false
 f.patrone.visible=false
 teil.visible=bis!=null&&u>=.24
 teil.rotation.set(0,0,0)
 v.einsatz=r?hub(t,.04,.36,dauer-.24,dauer):0
 v.druck=hub(u,.68,.9,.94,1)
 if(f.kammern)for(const [j,k] of f.kammern.entries()){
  k.visible=j<g.mag+g.spent
  k.position.z=(id==='cop357'?-42:id==='martini'?-101:33)+(j<g.mag||zentral?0:14*hub(t,.189,.31,.31,.43))
 }
 if(id==='cop357'){
  f.scharnier.rotation.x=-.94*offen
  f.riegel.position.z=-23+11*offen
  // Die Ladung ist im Raum der kippenden Läufe ausgerichtet.
  const j=g.mag,vorher=Math.max(0,j-1)
  const x=(j%2?10:-10)*(1-2*rueckweg)
  const y=j<2?4:vorher<2?24-20*rueckweg:24
  teil.position.set(x-a.side*109*heben,y,-61+108*weg)
  teil.position.sub(f.scharnier.position).applyQuaternion(f.scharnier.quaternion).add(f.scharnier.position)
  teil.rotation.x=f.scharnier.rotation.x
  b.rotation.z-=a.side*.48*loading
 }else if(id==='lemat'){
  const schuss=v.mostRecent&&!v.mostRecent.alt?1-ramp(age,.03,.21):0
  const rast=r&&!zentral&&von>.41?1-ramp(t-von,0,.12):0
  const s=2*PI/9
  f.walze.rotation.z=s*(g.mag-1+schuss-rast)+(zentral?0:PI/2+s)*offen
  f.klappe.rotation.y=-1.54*offen
  f.hahn.rotation.x=-.68*hub(age,.004,.041,.083,.23)-.41*offen
  const wechsel=v.umschalten??1
  f.umsteller.rotation.x=-.79*(g.alt?wechsel:1-wechsel)
  f.schrot.visible=!!g.schrot
  teil.position.set((zentral?0:-32)-a.side*117*heben,-3-91*heben,(zentral?-57:-64)+124*weg)
  teil.rotation.x=.34*heben
 }else if(id==='martini'){
  f.hebel.rotation.x=.75*offen
  slide.position.y=-38*offen
  teil.position.set(-77*heben,14+117*weg,-132+74*weg)
  teil.rotation.x=-.43*weg
  b.rotation.z-=.44*loading
 }else if(id==='piat'){
  f.einbein.visible=g.support!=='bipod'
  f.schulterpolster.visible=g.schaft!=='pad'&&g.schaft!=='heavy'
  const spannen=hub(v.rp,.028,.261,.319,.427)
  const druck=hub(age,0,.043,.28,.89)
  f.feder.scale.z=1+.33*druck-.55*spannen+.1*test
  slide.position.z=204*(1-f.feder.scale.z)
  const z=g.barrel==='short'?-526:-560
  f.geschoss.position.z=z
  f.geschoss.visible=!!g.mag
  teil.position.set(-146*heben,12+165*weg,z+91*heben)
  teil.rotation.x=-.34*weg
  v.spannen=hub(v.rp,.01,.12,.35,.49)
  b.position.z+=121*loading
  b.rotation.y+=.26*loading
  b.rotation.z-=.32*loading
 }else{
  const neo=id==='neostead',schuss=age/(v.mostRecent?.rate||v.rate)
  const pumpen=Math.max(hub(schuss,.28,.49,.51,.78),v.leer?hub(v.rp,.71,.81,.84,.92):0,.32*test)
  // Beide Griffe laufen beim Öffnen nach vorn, die Neostead kippt
  // zusätzlich ihr ganzes Röhrenpaar um das vordere Lager.
  const distanz=68*pumpen
  f.pumpe.position.z=-modell100[id].hand-distanz
  f.verlaengert.visible=g.magazine==='long'
  f.mantel33.visible=g.magazine!=='clear'
  f.fenster33.visible=!f.mantel33.visible
  if(f.fenster33.visible)for(const [i,patrone] of f.fuellung.entries())patrone.visible=i<g.mag
  slide.position.z=distanz
  b.rotation.x+=.09*pumpen*v.view.amount
  b.rotation.z-=.21*loading
  if(neo){
   // Röhrenpaar seitlich vor den Körper schwenken, damit die freie Hand
   // hinter den geöffneten Rohren vorbeifasst.
   b.rotation.y+=.45*loading
   b.rotation.z+=.94*loading
   b.position.z-=156*loading
   b.position.x-=124*loading
   b.position.y-=53*loading
   f.scharnier.rotation.x=-.247*offen
   f.wahl.position.x=g.alt?0:g.mag%2?18:-18
   teil.position.set((g.mag%2?18:-18)*(1-2*rueckweg)-138*heben,39+69*heben,86+118*weg)
   teil.position.sub(f.scharnier.position).applyQuaternion(f.scharnier.quaternion).add(f.scharnier.position)
   teil.rotation.x=f.scharnier.rotation.x-.27*heben
  }else{
   f.klappe.rotation.x=-1.28*offen
   teil.position.set(-143*heben,51+127*weg,-91+17*weg)
   teil.rotation.x=-.32*weg
  }
 }
}
export function pose112(a,g,v){
 const {body:b,slide,id,neu:f}=a,{age,rp:p,test}=v
 if(f.patrone)einzeln(a,g,v)
 else if(id==='gyrojet'){
  // Das Gehäuse bleibt beim Abfeuern starr.
  slide.position.z=0
  f.hahn.rotation.x=.86*hub(age,.01,.062,.106,.213)+.47*test
 }else{
  const spannen=v.leer?hub(p,.711,.812,.841,.92):0
  slide.position.z=Math.max(slide.position.z,65*spannen)
  if(id==='fg42'){
   const auto=g.fireMode==='auto'
   f.wahl.rotation.x=auto?.83:0
   if(auto)slide.position.z=56*(1-hub(age,0,.014,.022,.059))
   b.rotation.y-=.25*test*v.view.amount
  }else if(id==='f2000'){
   f.klappe.rotation.z=1.24*Math.max(test,hub(v.kanalAlter,.011,.032,.091,.146))
  }else if(id==='calico'){
   b.rotation.x-=.11*test
  }else if(id==='tkb059'){
   slide.position.z=Math.max(slide.position.z,69*hub(age,0,.019,.048,.099))
  }
 }
}

export function hand112(a,g,v,folgen,main){
 const {neu:f,id}=a
 if(f.pumpe&&g.support==='none'&&!v.view.install)folgen(f.pumpe,-23,-24,0,1,1.21)
 if(v.reload){
  const p=v.reload.kind==='zentral'?f.zentral:f.patrone
  const gross=id==='piat'||id==='gm94'
  folgen(p,a.side*(gross?-28:-16),gross?-21:-18,13,v.einsatz,gross?.28:-.24)
  if(v.spannen)folgen(a.slide,-34,-11,-326,v.spannen,.75)
 }else if(v.fassen){
  if(id==='cop357')folgen(f.block,-23,9,-92,v.fassen)
  if(id==='lemat')folgen(f.klappe,3,11,0,v.fassen)
  if(id==='gm94')folgen(f.klappe,-21,4,79,v.fassen,.26)
  if(id==='neostead')folgen(f.wahl,-16,1,7,v.fassen,.26)
  if(id==='piat')folgen(a.slide,-38,-11,-340,v.fassen,.78)
 }
 if(id==='martini'){
  const zug=Math.max(v.fassen,hub(v.rp,.02,.15,.74,.94))
  folgen(f.hebel,1,-42,75,zug,.05,main)
 }
}

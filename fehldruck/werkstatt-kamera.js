import {kamerafahrt91} from './werkstatt-fahrt91.js'
import {handansicht76} from './werkstatt-76.js'
import {werkstattFlug} from './werkstatt-flug136.js'
import {ladeindex,ladephase,wechselzeit} from './arms-zeit.js'
import {feldbild55} from './werkstatt-feld55.js'
import {rundumwinkel} from './werkstatt-winkel.js'
import {gyroWeg} from './arsenal112-mechanik.js'
import {auswurfpose,fenster,huelsenbild,werkzeug,stiftbild} from './auswurf.js'
import {magazinpose,magazinbild} from './magazin-abwurf.js'
import {laufspitze} from './muendungsbild.js'
import {flightProfiles,bolzenTempo} from './flugbahn.js'

// Die Draufsicht folgt einer Baugruppe, die Rundumansicht behält den
// Blickwinkel der Ruhepose bei. Die Handkamera bleibt unabhängig davon.
// Weg des Luchs-Spannschlittens in Metern. Die Flugzeit zum Ende der
// Schiene richtet sich nach Wurfarmen, Sehne und der geladenen Sorte.
export const bolzenzeit=g=>.385/bolzenTempo(g,g.rounds?.[0]??g.selected)
const T=globalThis.THREE
const V=()=>new T.Vector3()
function zwischen(x,a,b){
 const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
 return t*t*(3-2*t)
}
function rahmen(a){
 const b=new T.Box3(),local=a.body.matrixWorld.clone().invert()
 const teil=new T.Box3(),matrix=new T.Matrix4()
 a.body.traverseVisible(k=>{
  if(!k.isMesh||k===a.plume||k===a.hot)return
  if(!k.geometry.boundingBox)k.geometry.computeBoundingBox()
  matrix.multiplyMatrices(local,k.matrixWorld)
  b.union(teil.copy(k.geometry.boundingBox).applyMatrix4(matrix))
 })
 return {mitte:b.getCenter(V()),mass:b.getSize(V()),basis:a.body.getWorldQuaternion(new T.Quaternion()),
  grenzen:b,ruhe:a.body.matrixWorld.clone()}
}
function nahpunkt(a,art,p){
 const id=a.id
 if(art==='install'&&a.rahmenAktiv?.kitRiegel)return a.rahmenAktiv.kitRiegel.getWorldPosition(p)
 if(art==='under'){
  const modul=Object.keys(a.module??{}).find(k=>a.supports[k]?.visible)
  if(modul)return a.supports[modul].getWorldPosition(p)
 }
 if(id==='luchs'&&art==='shot')return a.body.localToWorld(p.set(0,3,-586))
 if(art==='reload'){
  if(id==='nitro')return a.body.localToWorld(p.set(-22,15,-15))
  if(a.neu?.zylinder)return a.neu.zylinder.localToWorld(p.set(0,0,a.neu.tiefe))
 }
 if(werkzeug(id)&&art==='shot'){
  p.copy(laufspitze(a));p.z-=63
  return a.body.localToWorld(p)
 }
 if(art==='reload'){
  if(id==='taser')return a.body.localToWorld(p.set(0,0,-150))
  if(id==='rocket')return a.body.localToWorld(p.set(0,110,196))
  if(a.magHome)return a.body.localToWorld(p.fromArray(a.magHome))
 }
 if(a.rotor||a.trommel||a.neu?.trommel){
  const z=id==='sechser'?118:id==='sw500'?45:61
  return (a.rotor||a.trommel||a.neu.trommel).localToWorld(p.set(0,0,z))
 }
 if(id==='double')return a.break.localToWorld(p.set(0,31,119))
 if(id==='flare')return a.hinge.localToWorld(p.set(-52,24,126))
 if(id==='gl')return a.hinge.localToWorld(p.set(0,35,88))
 if(a.fenster)return a.fenster.getWorldPosition(p)
 const punkt={
  nail:[0,4,-311],rivet:[0,13,-357],g11:[-38,0,92],bar:[0,-59,-466],
  quad:[0,74,-451],rocket:[0,36,-364],flamer:[0,13,-520],harpoon:[0,25,-236],
  bow:[0,22,-439],taser:[0,6,-125]
 }
 return a.body.localToWorld(p.fromArray(punkt[id]||[0,0,-100]))
}
export function startwinkel(id,detail,art){
 if(!detail){
  const rundum=rundumwinkel(id)
  if(rundum)return rundum
 }
 if(detail&&art==='reload'){
  if(id==='s18')return {yaw:-1.06,pitch:.66}
  if(id==='g11')return {yaw:-1.25,pitch:.72}
  if(id==='p90')return {yaw:-1.24,pitch:.48}
 }
 const unten=id==='ksg'||id==='p90'
 const x=fenster[id]?.[0]
 const links=x<0||['nitro','judge','rsh12','sw500','revolver','sechser','double','g11','gl','flare'].includes(id)
 return {yaw:(links?-1:1)*(detail?1.03:1.32),pitch:detail?(unten?-.92:id==='c96'?.89:.32):.18}
}

// Ein Geschoss für den Vorführraum. Wie im Spiel wächst seine
// Geschwindigkeit mit dem Flugweg. Der Strahl bleibt hinter der Spitze.
function rakete(){
 const q=new T.Group()
 function kegel(z,r1,r2,l,c){
  const m=new T.Mesh(new T.CylinderGeometry(r1,r2,l,12),new T.MeshBasicMaterial({color:c}))
  m.rotation.x=-Math.PI/2
  m.position.z=z
  q.add(m)
  return m
 }
 kegel(-33,2,7,16,0xffd891)
 kegel(-13,7,7,26,0xb47239)
 kegel(-3,8,8,4,0x463a33)
 const schweif=kegel(0,7,0,1,0xff8037)
 schweif.material.transparent=true
 schweif.material.opacity=.55
 schweif.material.depthWrite=false
 const kern=kegel(0,5,0,1,0xfff4bc)
 const gluehen=kegel(0,11,0,1,0xff8e34)
 gluehen.material.transparent=true
 gluehen.material.opacity=.21
 gluehen.material.depthWrite=false
 return {q,flug(a,t){
  const d=gyroWeg(t)*1000,p=laufspitze(a)
  p.z-=d
  q.position.copy(a.body.localToWorld(p))
  a.body.getWorldQuaternion(q.quaternion)
  schweif.scale.y=Math.min(d,83+12*Math.sin(810*t))
  kern.scale.y=schweif.scale.y*.52
  gluehen.scale.y=schweif.scale.y*.76
  gluehen.position.z=gluehen.scale.y/2
  schweif.position.z=schweif.scale.y/2
  kern.position.z=kern.scale.y/2
 }}
}
export function werkstattkamera(arms,options){
 const kamera=new T.OrthographicCamera(-1,1,1,-1,.1,9000)
 const szene=new T.Scene(),huelsen=huelsenbild(szene,34),ziel=V(),punkt=V(),sitz91=V()
 const ladehand=arms.scene.getObjectByName('Hand-L')
 const bolzen=stiftbild(szene,1)
 const drehung=new T.Quaternion(),winkel=new T.Euler()
 const wurf=werkstattFlug(szene),feld=feldbild55(szene)
 const faelle=[]
 let pfeil,granate
 const start=V(),tempo=V()
 // Den Bildausschnitt in Kamerakoordinaten aus beiden Ruheposen bilden.
 // Beim Wegstecken der zweiten Waffe bleibt der Bezugspunkt bestehen.
 // Die zwei lokalen Hüllen werden nur beim Filmstart neu vermessen.
 const paarfeld=new T.Box3(),teilfeld=new T.Box3(),ruhefeld=new T.Box3()
 const richtung=new T.Matrix4(),lage=new T.Matrix4()
 const fokus95=V(),wechsel95=V()
 function paarbild(teile,blick,art,t,s,hand){
  let nah=0,zug=0,aktiv=hand,wechsel=0
  const p=blick.probe
  let yaw=blick.yaw,pitch=blick.pitch
  if(p?.teil95&&!options?.motion){
   // Beide Hände haben eine eigene Ladestrecke. Der Übergang läuft
   // durch die gemeinsame Ruheansicht, auch bei ungleicher Dauer.
   const r=s.w.reload,pruefung=s.w.inspect
   if(r&&art==='reload'){
    const i=ladeindex(r,s.t),erste=wechselzeit(r)
    const dauer=r.dauern?.[i]??erste
    const u=(s.t-r.start-i*erste)/dauer
    if(teile[hand].spare?.visible){
     // Beim Abwurf und beim Umschalten der beiden Magazinmodelle
     // ist der Schacht wieder der ruhende Bezugspunkt.
     const rp=ladephase(r,teile[hand].id,s.t-r.start,hand?'L':'R',i*erste,dauer)
     wechsel=zwischen(rp,.38,.49)*(1-zwischen(rp,.55,.68))
    }
    const hub=zwischen(u,.06,.32)*(1-zwischen(u,.67,.94))
    // Im Holster hat die Gegenseite Platz gemacht. Seitlich auf die
    // aktive Aufnahme blicken, auch wenn die Waffe eingedreht wird.
    // Der eingestellte manuelle Drehwinkel bleibt als Versatz erhalten.
    const achse=teile[hand].body.matrixWorld.elements
    const flanke=Math.atan2(achse[8],achse[10])+Math.sign(p.yaw)*1.68
    yaw+=.8*hub*(flanke-p.yaw)
    zug=(hand?1:-1)*.38*hub
    nah=hub*(p.naehe??.33)
    pitch+=hub*(p.pitch>.5?.14:-.055)
   }else if(pruefung&&art==='inspect'){
    const u=(s.t-pruefung.start)/pruefung.duration
    const rechts=zwischen(u,.08,.24)*(1-zwischen(u,.35,.49))
    const links=zwischen(u,.39,.55)*(1-zwischen(u,.71,.84))
    zug=links-rechts
    aktiv=zug>0?1:0
    nah=.13*Math.abs(zug)
    pitch+=.13*(rechts+links)
   }else if(art==='shot'){
    const u=t/(blick.dauer||1.5)
    zug=zwischen(u,.07,.33)-2*zwischen(u,.33,.72)+zwischen(u,.76,1)
    pitch+=.09*zug
   }
   yaw+=p.bogen*zug
  }else if(p?.teil92&&!options?.motion){
   const u=Math.min(1,t/(blick.dauer||1.5))
   // Bei der Ablösung die beiden Griffe in einem Zug umfahren.
   // Vor dem ersten Abzug und beim Verriegeln steht die Kamera still.
   const zug=art==='shot'?zwischen(u,.11,.71):zwischen(u,.21,.78)
   yaw+=p.bogen*(2*zug-1)
   pitch+=(art==='reload'?-.18:.13)*Math.sin(Math.PI*zug)
  }
  kamera.quaternion.setFromEuler(winkel.set(-pitch,yaw,0,'YXZ'))
  richtung.makeRotationFromQuaternion(kamera.quaternion).transpose()
  paarfeld.makeEmpty()
  for(let i=0;i<2;i++){
   const {grenzen,ruhe}=raum[i]
   lage.multiplyMatrices(richtung,ruhe)
   paarfeld.union(teilfeld.copy(grenzen).applyMatrix4(lage))
   // Die Absenkung zur Hüfte läuft aus dem Bild. Die Kamera folgt nur
   // dem Handgriff am Schacht und bleibt beim Handwechsel ruhig.
   const a=teile[i]
   if(!a.body.visible)continue
   lage.multiplyMatrices(richtung,a.body.matrixWorld)
   teilfeld.copy(grenzen).applyMatrix4(lage)
   const hub=Math.max(0,ruhe.elements[13]-a.body.matrixWorld.elements[13])
   if(hub>95){
    const faktor=zwischen(hub,95,360)
    lage.multiplyMatrices(richtung,ruhe)
    const fest=ruhefeld.copy(grenzen).applyMatrix4(lage)
    teilfeld.min.lerp(fest.min,faktor)
    teilfeld.max.lerp(fest.max,faktor)
   }
   paarfeld.union(teilfeld)
  }
  paarfeld.min.y-=art==='reload'?127:43
  paarfeld.getCenter(ziel).applyQuaternion(kamera.quaternion)
  paarfeld.getSize(punkt)
  const hoehe=.56*Math.max(punkt.x/stand,punkt.y,315)
  if(nah){
   const a=teile[aktiv]
   // Schacht des montierten Rahmens statt des Serienmagazins. Den
   // Ausschnitt beim Wechsel nur einen Teil des Wegs mitführen, damit
   // ein abgeworfener Kasten die Kamera nicht zum Boden zieht.
   const anker=art==='inspect'?a.body:a.points.magazine??a.body
   fokus95.setFromMatrixPosition(anker.matrixWorld)
   if(wechsel){
    wechsel95.setFromMatrixPosition(a.spare.matrixWorld).sub(fokus95).clampLength(0,160)
    fokus95.addScaledVector(wechsel95,.39*wechsel)
   }
   ziel.lerp(fokus95,nah)
  }
  return hoehe*(1-.43*nah)
 }
 function leeren(){
  wurf.leeren()
  feld.leeren()
  for(const f of faelle)f.teil.freigeben()
  if(pfeil){pfeil.removeFromParent();pfeil=null}
  if(granate){granate.removeFromParent();granate=null}
  faelle.length=0
  folge=raum=fluege=null
 }
 let stand,folge,raum,fluege,schuss,geschoss
 function vorbereiten(renderer,ablauf){
  const {width,height}=renderer.domElement
  if(folge===ablauf&&stand===width/height)return
  leeren()
  folge=ablauf;stand=width/height
  const teile=arms.probe(renderer,ablauf.anfang,options)
  raum=teile.map(a=>a.body.visible?rahmen(a):null)
  wurf.vorbereiten(teile[0],ablauf.marken)
  fluege=[]
  schuss=ablauf.marken.find(m=>m.art==='shot')
  const g=ablauf.anfang.w.slots[0]
  if(schuss&&g.id==='mortar'){
   // Dieselbe Patrone wie beim Laden. Ihre Spitze liegt beim Schuss
   // schon am Rohrende. Der Flug bleibt danach unabhängig vom Rücklauf.
   const a=teile[0]
   granate=a.neu.ladung.clone()
   granate.name='Mörsergranate im Flug'
   a.body.getWorldQuaternion(granate.quaternion)
   a.body.localToWorld(start.copy(laufspitze(a)))
   tempo.set(0,0,-1).applyQuaternion(granate.quaternion)
   szene.add(granate)
  }
  if(schuss&&g.id==='luchs'&&teile[0].neu?.pfeil){
   const quelle=teile[0].neu.pfeil
   pfeil=quelle.clone()
   quelle.getWorldPosition(start)
   quelle.getWorldQuaternion(pfeil.quaternion)
   tempo.set(0,0,-385/bolzenzeit(g)).applyQuaternion(pfeil.quaternion)
   szene.add(pfeil)
  }
  // Ein einmal abgelöstes Teil folgt nicht der nächsten Handbewegung.
  // Aus dem Takt des Auswurfs lesen, auch bei einem Sprung ans Clipende.
  for(const {zeit,pose,e} of ablauf.magazine){
   const hand=e.hand==='L'?1:0
   const teil=magazinpose(arms.probe(renderer,pose,options)[hand],e)
   if(!teil)continue
   szene.add(teil.modell)
   // Referenzboden 1,55 m unter der Handkamera. Der Klang folgt dem
   // ersten Kontakt und wird beim Spulen nie nachgeholt.
   const y=teil.v.y,h=Math.max(0,1.55+teil.p.y*.001)
   const fallzeit=(y+Math.sqrt(y*y+29*h))/14.5
   faelle.push({zeit,hand,teil,fallzeit,e})
  }
  for(const gruppe of ablauf.auswurf){
   const posen=arms.probe(renderer,gruppe.pose,options)
   for(const e of gruppe.huelsen){
    const hand=e.hand==='L'?1:0
    const ort=auswurfpose(posen[hand],e)
    if(ort)fluege.push({...ort,e,hand,zeit:gruppe.zeit})
   }
  }
 }
 function fallen(t,dt,ton){
  for(const {zeit,teil,fallzeit,e} of faelle){
   const u=t-zeit
   teil.modell.visible=u>=0&&u<fallzeit
   if(teil.modell.visible){
    punkt.copy(teil.p).addScaledVector(teil.v,1000*u)
    punkt.y-=7250*u*u
    magazinbild(teil,punkt,u)
   }
   if(ton&&u>=fallzeit&&u-dt<fallzeit)ton(e)
  }
 }
 function ausgabe(t,hand,a){
  if(granate){
   const u=t-schuss.zeit,{speed,gravity}=flightProfiles.mortar
   granate.visible=u>=0&&u<.052
   granate.position.copy(start).addScaledVector(tempo,speed*1000*u-82)
   granate.position.y-=500*gravity*u*u
  }
  if(pfeil){
   const u=t-schuss.zeit
   pfeil.visible=u>=0&&u<.055
   pfeil.position.copy(start).addScaledVector(tempo,u)
  }
  if(geschoss)geschoss.q.visible=false
  if(a?.id==='gyrojet'&&schuss&&t>=schuss.zeit&&t<schuss.zeit+.06){
   if(!geschoss){geschoss=rakete();szene.add(geschoss.q)}
   geschoss.q.visible=true
   geschoss.flug(a,t-schuss.zeit)
  }
  bolzen.start()
  if(a&&schuss&&werkzeug(a.id)){
   // Eine Millisekunde ist kürzer als der Waffentakt. Das Geschoss
   // bewegt sich zwischen zwei identischen Posen mit seinem Spieltempo.
   const u=t-schuss.zeit
   if(u>0&&u<.045){
    const spitze=laufspitze(a),ende=spitze.clone()
    const d=u*1000*flightProfiles[a.id].speed
    spitze.z-=d;ende.z-=Math.max(0,d-(a.id==='nail'?84:121))
    bolzen.zeige(a.id,a.body.localToWorld(ende),a.body.localToWorld(spitze),a.id==='nail'?17:27)
   }
  }
  bolzen.ende()
  huelsen.start()
  for(const {p,v,lage,drall,e,zeit,hand:i} of fluege){
   const u=t-zeit
   if(u<0||u>.64||hand!=null&&i!==hand)continue
   punkt.copy(p).addScaledVector(v,1000*u)
   punkt.y-=7250*u*u
   huelsen.zeige(e.id,punkt,lage,drall,u,1,null,e.load)
  }
  huelsen.ende()
 }
 function bild(renderer,s,dt,ablauf,t,art,ansicht,blick,ton){
  vorbereiten(renderer,ablauf)
  fallen(t,dt,ton)
  const auto=renderer.autoClear
  try{
   renderer.autoClear=false
   if(ansicht==='hand'){
    const id=s.w.slots[0].id
    const a=(werkzeug(id)||id==='gletscher'||id==='alpenblick')&&schuss?arms.probe(renderer,s,options)[0]:null
    arms.render(renderer,s,dt,options)
    ausgabe(t,null,a)
    const effekt=feld.bild(s,a,true)
    if(wurf.bild(t)||effekt||fluege.length||faelle.length||a||pfeil?.visible||granate?.visible)renderer.render(szene,arms.camera)
    return
   }
   const teile=arms.probe(renderer,s,options)
   const r=s.w.reload
   const links=r?.hands?.[ladeindex(r,s.t)]==='L'
   const hand=(links||!teile[0].body.visible)&&teile[1]?.body.visible?1:0
   const a=teile[hand],b=raum[hand]||raum[0],detail=ansicht==='detail'
   const paar=ansicht==='paar'&&raum[1]&&s.w.slots[0].akimbo
   const {mass,mitte,basis}=b
   const breit=Math.max(mass.x,mass.z)
   const probe=detail&&blick.probe
   // Dieselbe Fahrt beim Spulen, in Zeitlupe und nach einem Wechsel
   // der Kameraseite. Zeiten stammen aus der laufenden Prüfung.
   const nah=probe?.fahrt76,hub=probe?.fahrt81,spur=probe?.fahrt86,weg91=probe?.fahrt91
   const pruefung=(probe?.fahrt60||nah||spur||weg91)&&s.w.inspect
   const u=pruefung?(s.t-pruefung.start)/pruefung.duration:0
   const fahrt=zwischen(u,.16,.56)*(1-zwischen(u,.71,.98))
   // Für die Magazinfilme den echten Ladehub bzw. den Abstand zwischen
   // den drei Schüssen nutzen. Beim Spulen bleibt der Schwenk phasentreu.
   let folgen=0
   if(nah){
    if(art==='reload'&&r){
     const p=(s.t-r.start)/r.duration
     folgen=zwischen(p,.04,.24)*(1-zwischen(p,.57,.81))
    }else if(art==='shot')folgen=zwischen(t,.18,.95)
    else folgen=zwischen(u,.145,.467)*(1-zwischen(u,.69,.955))
   }
   // Den Start in Nahaufnahme zeigen, dann die beschleunigende
   // Rakete bis zum Rand des Bildes begleiten. Auch beim Spulen absolut.
   const flug=probe?.muendung&&schuss?Math.max(0,t-schuss.zeit):0
   const rueckweg=Math.min(1,Math.max(0,(flug-.06)/.17))
   const weg=Math.min(450,gyroWeg(flug)*500)*(1-rueckweg*rueckweg*(3-2*rueckweg))
   if(weg91){
    folgen=kamerafahrt91(a,probe,r,s.t,u,t-(schuss?.zeit??0),options?.motion,ziel,punkt,sitz91)
   }else if(spur){
    // Ein Vorgriff vor der Zeitmarke und ein ruhiger Auslauf danach.
    // Die Kamera lässt die Waffe beim Abwurf nicht aus dem Bild gleiten.
    const p=r?(s.t-r.start)/r.duration:0
    const stoss=t-(schuss?.zeit??0)
    const laden=art==='reload',schiessen=art==='shot'
    const schacht=spur.anker==='schacht',streifen=spur.anker==='streifen'
    const seite=probe.teil86==='kittaktik'&&!laden&&!schiessen
    const ausholen=zwischen(p,.045,.36)*(1-zwischen(p,.64,.955))
    const einsetzen=zwischen(p,.34,.59)*(1-zwischen(p,.72,.94))
    folgen=options?.motion?.55:laden?ausholen:schiessen?
     zwischen(stoss,-.144,.22)*(1-zwischen(stoss,.52,1.06)):
     zwischen(u,.11,.47)*(1-zwischen(u,.71,.99))
    if(art==='aim'&&probe.key112&&!options?.motion){
     folgen=s.w.aim
     if(probe.wechsel==='bogen111'){
      const hub=zwischen(s.t-(s.w.bogenAb111??0),0,.18)
      folgen=s.w.hoch120?hub:1-hub
     }
    }
    ziel.fromArray(probe.ort).lerp(punkt.fromArray(spur.ziel),folgen)
    if(schacht&&a.magHome)ziel.add(punkt.fromArray(a.magHome))
    const teil=probe.teil110??probe.teil106??probe.teil101,key=probe.key110??probe.key106??probe.key101
    const traeger=key==='barrel'?a.laeufe?.[teil]:key==='schaft'?a.schulter?.[teil]:key==='vorderschaft'?a.vorn:null
    const montage=probe.key112&&a.points[probe.key112]
    if(montage)montage.localToWorld(ziel)
    else if(traeger?.visible){
     const lager=key==='schaft'?traeger.getObjectByName('Scharnier'):null
     const anker=lager??traeger
     anker.localToWorld(ziel)
    }
    else a.body.localToWorld(ziel)
    if(!options?.motion){
     if(schacht&&r){
      // Zuerst den alten Kasten, dann das Ersatzmagazin begleiten.
      // Beide bewegen sich auch im hinteren Schacht am realen Magazin.
      const k=p<.42?a.mag:a.spare?.visible?a.spare:a.mag
      if(k?.visible){
       k.getWorldPosition(punkt).sub(ziel).clampLength(0,199)
       ziel.addScaledVector(punkt,.37*zwischen(p,.08,.29)*(1-zwischen(p,.36,.42))+.54*einsetzen)
      }
     }else if(streifen&&r){
      // Nach dem ersten Füllen noch einmal zur oberen Ladehilfe.
      const nachfassen=zwischen(p,.36,.55)*(1-zwischen(p,.57,.72))
      ziel.lerp(a.body.localToWorld(punkt.fromArray(probe.ort)),nachfassen*.81)
     }else if(spur.anker==='knick'&&r){
      const gelenk=a.break??a.hinge
      if(gelenk)ziel.lerp(gelenk.localToWorld(punkt.set(0,20,42)),.44*folgen)
     }else if(spur.anker==='griff'&&a.rahmenAktiv?.griff80){
      const achse=a.rahmenAktiv.griff80
      ziel.lerp(achse.localToWorld(punkt.set(0,-25,0)),folgen*(schiessen?.31:.65))
     }else if(seite&&a.rahmenAktiv?.kitRiegel){
      const zeigen=zwischen(u,.54,.71)*(1-zwischen(u,.75,.93))
      ziel.lerp(a.rahmenAktiv.kitRiegel.getWorldPosition(punkt),.66*zeigen)
     }
    }
   }else if(hub){
    const m=s.w.install
    // Die Kamera folgt dem tatsächlichen Montagepunkt. Auch nach dem
    // Zurückspulen ergibt sich die Position direkt aus dem aktuellen Hub.
    if(probe.montage81){
     const k=probe.montage81
     const phase=m?(s.t-m.start)/m.duration:0
     folgen=zwischen(phase,.04,.45)*(1-zwischen(phase,.68,.98))
     a.points[k].getWorldPosition(ziel)
     if(k==='schaft'){
      const schulter=a.schulter[s.w.slots[0].schaft]
      ziel.lerp(schulter.getWorldPosition(punkt),.43)
     }else if(k==='barrel'){
      // Die Hülse kann vorne weit herausgleiten. Einen Teil des
      // Kamerabilds für den festen Laufanschluss reservieren.
      ziel.lerp(a.body.localToWorld(punkt.set(0,a.height,-a.front+39)),.42)
     }
    }else{
     const ab=t-(schuss?.zeit??0)
     if(art==='reload'&&r){
      const p=(s.t-r.start)/r.duration
      folgen=zwischen(p,.08,.39)*(1-zwischen(p,.64,.92))
     }else if(probe.wechsel==='austritt81')folgen=zwischen(ab,-.13,.095)*(1-zwischen(ab,.21,.6))
     else if(probe.wechsel==='hieb81')folgen=zwischen(ab,-.144,.021)*(1-zwischen(ab,.085,.46))
     else if(art==='shot')folgen=zwischen(t,.09,.89)
     if(options?.motion)folgen=.5
     ziel.fromArray(probe.ort).lerp(punkt.fromArray(hub.ziel),folgen)
     if(probe.wechsel==='austritt81')ziel.add(laufspitze(a))
     // Beim Bullpup wandern Schacht und Auswurf mit dem Magazin.
     if(a.magVorn&&a.magHome===a.magHinten)ziel.z+=a.magHome[2]-a.magVorn[2]
     a.body.localToWorld(ziel)
     if(probe.wechsel==='pfeil81'&&a.neu.ladung.visible&&!options?.motion){
      // Zwischen Hand und Nocke bleiben beide Kontakte im Ausschnitt.
      a.neu.ladung.localToWorld(punkt.set(0,0,175))
      ziel.lerp(punkt,.62*folgen)
     }
    }
   }else if(probe?.muendung){
    ziel.copy(laufspitze(a))
    ziel.z-=Math.max(78,weg)
    a.body.localToWorld(ziel)
   }else if(probe?.wechsel==='auflage58'){
    // Auch beim eingeklappten FAMAS-Zweibein liegt das Scharnier
    // oben am Gehäuse. Die Füße benötigen Platz unter dem Lager.
    const lager=a.satz53?.stativ?.visible?a.satz53.stativ:a.bipod[0]
    ziel.copy(lager.position)
    ziel.x=0
    ziel.y-=a.id==='famas'?105:77
    a.body.localToWorld(ziel)
   }else if(detail&&art==='schaft'){
    // Das Gelenk bleibt auch beim Schwenken im Bild. Auf der Längsachse
    // nur einen Teil des Weges mitfahren, damit die Kappe sichtbar bleibt.
    const stueck=a.schulter[s.w.slots[0].schaft]
    ziel.copy(a.points.schaft.position).lerp(stueck.position,.65)
    a.body.localToWorld(ziel)
   }else if(probe?.wechsel==='schaum142'){
    // Die Düse liegt je nach Lauf und Sprühkopf weiter vorn. Ventil
    // und Austritt gemeinsam rahmen, auch bei einem kurzen Lauf.
    a.neu.duese.getWorldPosition(ziel)
    ziel.lerp(a.neu.mund142.getWorldPosition(punkt),.72)
   }else if(probe?.anker&&a.points?.[probe.anker]){
    a.points[probe.anker].getWorldPosition(ziel)
   }else if(nah){
    const teil=nah.anker==='mag'?a.mag:nah.anker==='slide'?a.slide:a.neu?.[nah.anker]??a.body
    a.body.localToWorld(ziel.fromArray(probe.ort))
    teil.localToWorld(punkt.fromArray(nah.ziel))
    ziel.lerp(punkt,options?.motion ? .62 : folgen)
    if(r&&a.mag&&!options?.motion){
     // Die Kamera bleibt an der Aufnahme, wenn das Altmagazin die
     // Szene verlässt. Beim Einfädeln folgt sie dem neuen nur ein Stück.
     const p=(s.t-r.start)/r.duration
     if(a.spare?.visible){
      a.spare.getWorldPosition(punkt).sub(ziel).clampLength(0,146)
      ziel.addScaledVector(punkt,.36*zwischen(p,.43,.54)*(1-zwischen(p,.62,.73)))
     }
    }
   }else if(probe?.ort){
    ziel.fromArray(probe.ort)
    if(probe.fahrt60)ziel.lerp(punkt.fromArray(probe.fahrt60),fahrt)
    if(probe.austritt)ziel.add(laufspitze(a))
    if(probe.schacht&&a.magHome)ziel.add(punkt.fromArray(a.magHome))
    a.body.localToWorld(ziel)
    if(probe.knick60){
     // Beim Abkippen bleibt die Achse sichtbar. Mit den geöffneten
     // Läufen nur einen Teil der Strecke mitfahren.
     ziel.lerp(a.break.localToWorld(punkt.set(0,25,82)),.46)
    }
    if(probe.schacht60&&r&&a.mag){
     // Die Hand übergibt den alten Kasten an den Rand des Bildes.
     // Beim Zuführen den neuen Kasten bis zum Anschlag begleiten.
     const teil=a.mag.visible?a.mag:a.spare
     if(teil?.visible){
      teil.getWorldPosition(punkt).sub(ziel).clampLength(0,177)
      const t=(s.t-r.start)/r.duration
      ziel.addScaledVector(punkt,.48*zwischen(t,.12,.3)*(1-zwischen(t,.58,.78)))
     }
    }
   }
   else if(probe&&a.points?.detail)a.points.detail.getWorldPosition(ziel)
   else if(detail)nahpunkt(a,art,ziel)
   else a.body.localToWorld(ziel.copy(mitte))
   const gross=['sechser','flare','gl'].includes(a.id)
   const hoehe=detail?Math.max(gross?143:105,(gross?210:164)/stand):.57*Math.max(breit/stand,mass.y,breit*.42)
   // Der Ausschnitt reicht vom Magazinschacht bis zur freien Bodenplatte.
   // Auch bei einem direkten Sprung dieselbe Kamerafahrt rekonstruieren.
   let rahmenhoehe=probe?.hoehe?Math.max(probe.hoehe,probe.hoehe*1.45/stand):hoehe
   if(weg91&&weg91.anker==='fenster90')rahmenhoehe*=1+.05*folgen
   if(weg>78)rahmenhoehe=Math.max(rahmenhoehe,(weg+67)/stand)
   if(detail&&(!probe||probe.schacht&&probe.wechsel==='schnell'))for(const f of faelle){
    if(f.hand!==hand)continue
    const u=t-f.zeit
    const k=Math.max(0,Math.min(1,(u+.15)/.15,(.265-u)/.15))
    if(!k)continue
    const weg=Math.max(0,Math.min(u,.105)),weich=k*k*(3-2*k)
    punkt.copy(f.teil.p).addScaledVector(f.teil.v,weg*1000)
    punkt.y-=7250*weg*weg
    ziel.lerp(punkt,.73*weich)
    rahmenhoehe+=Math.max(0,Math.max(167,f.teil.breite*.68)-rahmenhoehe)*weich
   }
   // Die erste Ansicht zeigt die seitliche Montage. Beim tatsächlichen
   // Anlegen entlang der Visierlinie fahren, unabhängig vom Abspieltempo.
   const anschlag=probe?.wechsel==='zielbild'?s.w.aim:0
   const mitHand=detail&&handansicht76(art,s.w.slots[0].akimbo)
   const laden=mitHand&&art==='reload'
   if(paar)rahmenhoehe=paarbild(teile,blick,art,t,s,hand)
   // Beide Kameras blicken entlang ihrer lokalen negativen Z-Achse.
   if(!paar){
    const profil=weg91||spur||nah||hub
    const schwenk=profil?(options?.motion?0:folgen*profil.schwenk):-.27*fahrt
    const neigung=profil?(options?.motion?0:folgen*(weg91?.neigung??(spur&&art==='reload'?-.13:.07))):.13*fahrt
    drehung.setFromEuler(winkel.set(-blick.pitch+.31*anschlag+neigung,blick.yaw+1.1*anschlag+schwenk,0,'YXZ'))
    if(detail){
     a.body.getWorldQuaternion(kamera.quaternion)
     // Beim Hieb eine ruhige Referenz im Raum lassen. Sonst wirkt
     // die Brechstange am Höhepunkt der Bewegung unbeweglich.
     if(probe?.wechsel==='hieb81'&&!options?.motion)kamera.quaternion.slerp(basis,.52)
     if(probe?.wechsel==='bogen111')kamera.quaternion.copy(basis)
    }
    else kamera.quaternion.copy(basis)
    kamera.quaternion.multiply(drehung)
   }
   // Bei einer engen Nahaufnahme etwas Platz für den greifenden Ballen
   // lassen. Schacht und Hand bleiben beim Umschalten deckungsgleich.
   // Die Führung zum Gürtel und der Abwurf behalten ihre eigene Fahrt.
   if(laden&&probe&&r&&weg91?.anker!=='fenster90'&&!probe.schacht60&&!r.fast&&!options?.motion){
    const u=(s.t-r.start)/r.duration
    const hub=zwischen(u,.085,.23)*(1-zwischen(u,.74,.93))
    ladehand.getWorldPosition(punkt).sub(ziel).applyQuaternion(drehung.copy(kamera.quaternion).invert())
    const rand=Math.max(Math.abs(punkt.y),Math.abs(punkt.x)/stand)
    const anteil=hub*zwischen(rand,rahmenhoehe*.47,rahmenhoehe*1.04)
    punkt.z=0
    // Bei einer Fahrt am bewegten Magazin folgt der Zielpunkt schon
    // dessen Hub. Etwas weiter öffnen, ohne den Schacht oben abzuschneiden.
    const mitMagazin=weg91?.anker==='schacht'
    ziel.addScaledVector(punkt.clampLength(0,rahmenhoehe*1.4).applyQuaternion(kamera.quaternion),(mitMagazin?.17:.31)*anteil)
    rahmenhoehe*=1+(mitMagazin?.49:.34)*anteil
   }
   const top=rahmenhoehe*(1-.42*anschlag)*100/blick.zoom
   Object.assign(kamera,{left:-top*stand,right:top*stand,top,bottom:-top})
   kamera.updateProjectionMatrix()
   kamera.position.set(0,0,3700).applyQuaternion(kamera.quaternion).add(ziel)
   const griff=mitHand&&blick.haende!==false
   if(paar||griff)arms.werkstattaermel(kamera,ziel)
   renderer.render(paar||griff?a.body.parent:a.body,kamera)
   ausgabe(t,paar?null:hand,a)
   const effekt=feld.bild(s,a,false)
   if(wurf.bild(t)||effekt||fluege.length||faelle.length||werkzeug(a.id)||pfeil?.visible||granate?.visible||geschoss?.q.visible)renderer.render(szene,kamera)
  }finally{renderer.autoClear=auto}
 }
 return {bild,leeren}
}

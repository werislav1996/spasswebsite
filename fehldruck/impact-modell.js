// Die Simulation besitzt die Gelenke. Hier werden nur vorhandene Knochen,
// Stoff und Ausrüstung auf deren Weltpositionen ausgerichtet.
import {clamp,dist} from './space.js'
import {reflex53} from './reaktion53.js'
import {koerper,hatReserve,abfangen,entlasten52} from './impact-pose.js'
import {endstueck52,stuecke53} from './impact-zonen.js'
import {brandPanik} from './brand.js'
import {stoffFrei,trefferStoff,grundstoff} from './impact-stoff.js'
import {ruhePose} from './impact-gelenke.js'
import {ladeteil} from './dienst-ladebild.js'
import {hardware} from './dienst-modelle.js'

const T=globalThis.THREE
const x=new T.Vector3(),y=new T.Vector3(),z=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3()
const world=new T.Quaternion(),base=new T.Quaternion(),swing=new T.Quaternion(),axis=new T.Vector3(0,-1,0)
const frame=new T.Matrix4(),templates=new Map()
const ink=0x1a1b1c,stitch=0xb4a88d,cloth=0x484b41,dark=0x30332d,carmine=0x922d2c

// Im Modell zeigt +Z nach vorn. Links und rechts gehören dem Träger.
const key=part=>part.side<0?'R':'L'
function local(o,p){
 o.parent.worldToLocal(o.position.copy(p))
}
function rotate(o,q){
 o.parent.getWorldQuaternion(o.quaternion).invert().multiply(q)
}
function axes(out){
 z.crossVectors(x,y).normalize()
 x.crossVectors(y,z).normalize()
 return out.setFromRotationMatrix(frame.makeBasis(x,y,z))
}
function segment(o,from,to,ref){
 local(o,from)
 a.subVectors(to,from).applyQuaternion(swing.copy(ref).invert())
 const length=Math.max(.001,a.length())
 world.setFromUnitVectors(axis,a.divideScalar(length)).premultiply(ref)
 rotate(o,world)
 // Nur den Stoff skalieren. Ein gekippter Unterarm darf nicht durch
 // die Längenskalierung des Oberarms verzerrt werden.
 const mesh=o.children.find(c=>c.isMesh)
 if(mesh)mesh.scale.y=clamp(length/o.userData.length,.61,1.33)
}
function clothModel(name,shape,bake){
 if(!templates.has(name)){
  const g=new T.Group()
  g.name=name
  if(name==='Holster'){
   shape(g,ink,0,-.042,0,.122,.213,.163,5)
   shape(g,dark,0,-.042,.004,.127,.144,.17,5)
   shape(g,cloth,0,-.082,.002,.133,.041,.173,5)
   shape(g,stitch,-.062,.011,.044,.014,.018,.018,2,0,0,Math.PI/2)
  }else if(name==='Reservepistole'){
   const m=new T.Group()
   g.add(m);m.position.set(0,-.132,-.038)
   hardware(shape,g,m,'pistol')
  }else if(ladeteil(name,g,shape)){
   // Bereits auf dem Gelenk aufgebaut.
  }else if(name.startsWith('Kopfbruch')){
   // Eigene Silhouetten für Garbe, Druck und einzelne Geschosse.
   // Trockene Varianten verwenden dieselben geschlossenen Geometrien.
   const schraeg=name.includes('seitlich'),russ=name.includes('versengt')
   const farbe=russ?0x332926:name.endsWith('trocken')?cloth:carmine
   const druck=name.includes('druck'),garbe=name.includes('garbe'),gross=name.includes('gross')
   const zahl=druck?12:garbe?10:gross?6:8
   shape(g,ink,0,.026,0,.239,.08,.204,5)
   shape(g,farbe,0,.068,0,.195,.029,.173,5)
   for(let i=0;i<zahl;i++){
    const a=i*Math.PI*2/zahl,k=.032+.026*(i%3)
    const radius=druck?.108:garbe?.093+.011*(i%2):.093
    const hoehe=(garbe?k*(.94+.42*Math.cos(a)):gross?k*.7:k)*(schraeg?1+.61*Math.sin(a):1)
    shape(g,i===2||i===5?stitch:dark,radius*Math.sin(a),.069,.88*radius*Math.cos(a),
     druck?.028:.04,hoehe,.029,druck?4:0,druck?.81:.19,a,.13)
   }
   if(garbe)for(let i=-1;i<=1;i++)shape(g,ink,i*.043,.081,.027*Math.abs(i),.026,.014,.022,5)
   if(gross)shape(g,ink,0,.081,0,.13,.01,.076,5,0,-.59)
   if(name.includes('Flanke')||name.includes('Nacken')){
    const hinten=name.includes('Nacken')
    const tiefe=hinten?.074:.088
    for(let i=-2;i<=2;i++){
     const h=(druck?.087:garbe?.131:gross?.113:.152)*(1-.105*i*i)
     shape(g,i%2?farbe:ink,hinten?i*.041:tiefe,h*.5+.061,hinten?.084:i*.036,
      .039,h,.041,i%2?4:5,hinten?.26:-.16,i*.24,hinten?i*.073:-.39)
    }
    shape(g,russ?ink:stitch,hinten?.025:.069,.097,hinten?.078:.006,.035,.113,.027,4,.32,.14,.42)
   }
   if(name.includes('Stirn')){
    // Stirn von vorne: ein hoher, nach hinten aufgefächerter Rand.
    for(let i=-2;i<=2;i++){
     const h=.138-.016*i*i
     shape(g,i%2?farbe:dark,.04*i,.061+h*.5,-.073,.044,h,.052,4,-.39,.19*i,-.08*i)
    }
   }else if(name.includes('Kinn')){
    for(const s of [-1,1]){
     shape(g,farbe,s*.069,.104,.021,.052,.111,.071,4,-.29,-.23*s,s*.51)
     shape(g,ink,s*.084,.129,-.018,.039,.062,.068,5,-.41,-.25*s,.27*s)
    }
   }else if(name.includes('Scheitel')){
    for(let i=0;i<7;i++){
     const u=i*.8976
     shape(g,i%2?dark:farbe,.071*Math.sin(u),.087,.064*Math.cos(u),.056,.071,.044,4,.87,u,.1)
    }
   }
   if(schraeg)shape(g,dark,.075,.097,0,.054,.091,.113,4,-.22,.11,-.49)
   if(russ)for(let j=0;j<5;j++){
    const a=1.257*j
    shape(g,j%2?0x59514a:ink,.07*Math.cos(a),.081,.065*Math.sin(a),.041,.023,.035,4,.35,a,.12)
   }
  }else if(name==='Helmbruch'){
   // Hochstehende Kanten am Ausbruch. Die Öffnung selbst sitzt
   // im Shader der ursprünglichen Schale, auch nach dem Abwurf.
   for(let i=0;i<6;i++){
    const u=i*1.0472
    shape(g,i%2?0x878575:dark,.04*Math.sin(u),.04*Math.cos(u),.004,.027,.017,.017,4,.36,.37,-u)
   }
   shape(g,cloth,-.031,-.023,.013,.018,.051,.021,4,.53,-.34,.41)
  }else if(name==='Glasstern'){
   for(let i=0;i<7;i++){
    const u=i*.8976,d=.018+(i%3)*.004
    shape(g,0xc2ddda,d*Math.sin(u),d*Math.cos(u),.001,.004,.037,.004,0,0,0,-u)
    if(i%2)shape(g,0x617574,1.48*d*Math.sin(u),1.48*d*Math.cos(u),.005,.013,.021,.006,4,.47,.51,-u)
   }
  }else if(name==='Maskenrand'){
   shape(g,ink,0,0,0,.074,.047,.013,5)
   shape(g,0x3a464d,-.031,-.028,.012,.039,.066,.017,4,.54,-.23,-.35)
   for(let i=0;i<4;i++)shape(g,stitch,.014+i*.006,-.011-i*.004,.018,.004,.027+i*.005,.004,0,.09,.17,-.62)
  }else if(name==='Splitterfächer'||name==='Garbensaum'){
   const splitter=name==='Splitterfächer'
   for(let i=0;i<7;i++){
    const u=i*.8976,d=.047+(i%3)*.017
    const x=d*Math.sin(u),y=d*Math.cos(u)
    shape(g,ink,x,y,.003,splitter?.017:.025,splitter?.083:.025,.014,splitter?4:5,.38,.19,-u)
    shape(g,i%2?cloth:stitch,x+.008,y,.014,.009,splitter?.046:.019,.01,4,.72,.31,-u)
   }
  }else if(name==='Austrittsfalte'||name==='Eintrittskragen'){
   // Am Eintritt nach innen gezogene Fasern, auf der Gegenseite
   // aufgefaltete, unterschiedlich lange dreieckige Stoffbahnen.
   const aus=name==='Austrittsfalte'
   for(let i=0;i<8;i++){
    const u=i*Math.PI/4,x=Math.sin(u),y=Math.cos(u),d=aus?.068:.047
    shape(g,i%2?cloth:dark,d*x,d*y,aus?.034:.009,.036,aus?.093:.046,.019,4,aus?.81:-.53,.12,-u)
    shape(g,stitch,d*1.22*x,d*1.22*y,aus?.052:.016,.005,.017+.009*(i%3),.005,0,aus?.95:-.51,.2,-u)
   }
  }else if(name==='Risssaum'){
   for(let i=-2;i<=2;i++){
    const x=.023*i
    for(const s of [-1,1]){
     const y=s*(.029-.003*i*i)
     shape(g,i%2?cloth:dark,x,y,.012,.026,.049,.018,4,.64*s,.23*i,.17*i)
     shape(g,stitch,x,y*.79,.026,.004,.023+.008*(i%2),.004,0,.81*s,.2,.19*i)
    }
   }
  }else if(name==='Gehörschutz'){
   shape(g,ink,0,.014,0,.043,.148,.093,5)
   shape(g,0x69736f,0,-.045,.017,.052,.063,.102,5,0,.23)
   shape(g,stitch,0,-.079,.044,.013,.109,.012,0,.37)
  }else if(name==='Glasrand'){
   shape(g,ink,0,.008,0,.132,.013,.014,0,0,0,.17)
   for(let i=0;i<3;i++)shape(g,0x919c9b,(i-1)*.033,-.016,.005,.019,.039+i*.007,.009,4,.04,.2,.2-i*.47)
  }else if(name==='Naht'){
   shape(g,ink,0,0,0,.087,.073,.014,5)
   for(let j=0;j<5;j++){
    const a=j*1.257
    shape(g,j%2?cloth:dark,.047*Math.sin(a),.041*Math.cos(a),.018,.036,.065,.014,4,.68,.31,-a)
    shape(g,stitch,.062*Math.sin(a),.055*Math.cos(a),.027,.005,.031,.005,0,.16,.32,-a)
   }
  }else if(name==='Visierrest'){
   // Der linke Bügel und einige matte Splitter bleiben am Scharnier.
   shape(g,ink,0,0,0,.369,.016,.018,0,-.18)
   for(const seite of [-1,1]){
    shape(g,0x4a4c41,.181*seite,-.013,-.105,.022,.03,.218,0,-.236)
    shape(g,0x717773,.181*seite,-.036,-.199,.062,.033,.062,2,0,0,Math.PI/2)
   }
   for(let i=0;i<5;i++){
    const x=i*.075-.15,h=[.039,.019,.024,.052,.071][i]
    shape(g,0x4c615e,x,h*.5,.004,.066,h,.015,4,-.25,0,.41*Math.sin(i*9))
    shape(g,0xa9b8a9,x-.014,h*.46,.012,.005,h*.83,.004,0,-.25,0,-.45)
   }
  }else if(name==='Riss'){
   // Helle Fäden an einer dunklen, ausgefransten Naht. In allen
   // Darstellungsstufen lesbar, auch an einer leeren Uniformhülse.
   for(const [u,v,angle] of [[-.029,.009,-.72],[.012,.003,.43],[.033,-.022,-.32]]){
    shape(g,ink,u,v,0,.061,.037,.017,0,0,0,angle)
    shape(g,stitch,u,v+.013,.008,.047,.006,.008,0,0,0,angle)
   }
   shape(g,cloth,.018,-.031,.014,.047,.048,.012,0,-.48,0,.48)
  }else{
   // Geschlossene, übereinanderliegende Stoffränder und flacher
   // Druckfarbenspiegel, sowohl am Körper als auch am gelösten Ende.
   shape(g,dark,0,0,0,.221,.087,.249,5)
   shape(g,ink,0,.032,0,.218,.058,.247,5)
   shape(g,name==='Trocken'?ink:carmine,0,.059,0,.174,.024,.201,5)
   for(let i=0;i<7;i++){
    const u=i*.8976
    shape(g,i%3?cloth:stitch,Math.sin(u)*.099,.043,Math.cos(u)*.11,
      .036,.031+.027*(i%3),.022,0,.39,u,.19*(i%3-1))
   }
  }
  bake(g);templates.set(name,g)
 }
 return templates.get(name).clone()
}

// Die kleinen Zusatzmodelle werden über die gesamte Nutzungsdauer des
// Slots geteilt. Die losen Stücke kopieren nur ihre Uniformgeometrie.
export function montiere(r,shape,bake){
 r.extras=new Map()
 r.extra=(name,parent,type)=>{
  if(type==='Saum'&&r.trocken)type='Trocken'
  let g=r.extras.get(name)
  if(g&&g.userData.vorlage!==type){
   g.parent?.remove(g)
   g=null
  }
  if(!g){
   g=clothModel(type,shape,bake)
   parent.add(g);g.name=name;g.userData.vorlage=type;r.extras.set(name,g)
  }
  g.visible=true
  return g
 }
 for(const j of r.limbs){
  j.arm.userData.length=.322;j.elbow.userData.length=.315
  j.leg.userData.length=.39;j.knee.userData.length=.37
 }
}
export function grundpose(r,wechsel=false){
 if(!r.extras)return
 if(wechsel)stoffFrei(r)
 r.head.visible=true
 r.mimic.neck.quaternion.identity();r.mimic.neck.scale.y=1
 for(const g of r.extras.values())g.visible=false
 for(const j of r.limbs)j.leg.visible=j.arm.visible=true
 if(!r.verbogen)return
 r.verbogen=false
 for(const {side,arm,leg,knee,elbow,wrist} of r.limbs){
  arm.position.set(side*.323*(r.kind==='shield'?1.21:1),.535,0)
  knee.position.set(0,-.39,0);elbow.position.set(0,-.322,0);wrist.position.set(0,-.315,0)
  leg.quaternion.identity();knee.quaternion.identity()
  for(const node of [arm,leg,knee,elbow]){
   const mesh=node.children.find(c=>c.isMesh)
   if(mesh)mesh.scale.y=1
  }
 }
 if(r.weapon.parent!==r.limbs[0].elbow)r.limbs[0].elbow.add(r.weapon)
 r.weapon.position.set(0,-.315,0)
}

// Die am Arm hängenden Waffen und Arbeitsgeräte gehören nie zum Ärmel.
function kopie52(source,parent){
 const bone=new T.Group()
 parent.add(bone)
 for(const mesh of source.children)if(mesh.isMesh){
  const shell=mesh.clone()
  shell.material=grundstoff(mesh)
  shell.scale.setScalar(1)
  bone.add(shell)
 }
 return bone
}

// Die Stammgruppe einer verlorenen Extremität bleibt wie in 5.1 aus.
// Die verbleibende Uniform erhält nur ihre tatsächlich noch getragenen
// Segmente. Beide Hälften folgen ihren eigenen Gelenken ohne neue Textur.
function rest52(r,j,zone,teil){
 const arm=zone.startsWith('arm'),prox=arm?j.arm:j.leg,distal=arm?j.elbow:j.knee
 const name='Rest · '+zone,ende=endstueck52(teil)
 let g=r.extras.get(name)
 if(!g){
  g=new T.Group();g.name=name;prox.parent.add(g);r.extras.set(name,g)
  g.base=kopie52(prox,g)
  g.bend=kopie52(distal,g.base)
 }
 function folgen(ziel,quelle){
  ziel.position.copy(quelle.position)
  ziel.quaternion.copy(quelle.quaternion)
  const m=quelle.children.find(q=>q.isMesh)
  if(m&&ziel.children[0]){ziel.children[0].scale.copy(m.scale);ziel.children[0].geometry=m.geometry}
 }
 g.visible=true
 folgen(g.base,prox)
 g.bend.visible=ende
 if(ende)folgen(g.bend,distal)
 const endeAm=ende?g.bend:g.base
 const rand=r.extra('Restnaht · '+zone,endeAm,'Saum')
 if(rand.parent!==endeAm)endeAm.add(rand)
 const laenge=ende?(arm?.315:.35):(arm?.322:.39)
 rand.position.y=-laenge*(endeAm.children[0]?.scale.y??1)+.035
 rand.rotation.x=Math.PI
 rand.scale.setScalar((arm?.83:.97)*(ende?.81:1))
}
function loseTeile(r,e,full,s,options){
 r.teilstempel=0
 if(!e.parts)return
 for(const [name,part] of Object.entries(e.parts)){
  if(!part)continue
  const helm=name==='helmet',zone=helm?name:name.slice(0,4)
  if(helm)r.helm.visible=false
  if(!helm&&!full)continue
  if(s&&dist(s.p,part)>(options.mobile||options.low?19:36))continue
  const arm=zone.startsWith('arm')
  const j=r.limbs.find(j=>key(j)===zone.at(-1))
  if(!j&&!helm)continue
  const abschnitt=helm?null:stuecke53(e,name)
  const schub=name===zone?0:endstueck52(abschnitt.teil)?5:9
  r.teilstempel|=helm?16:(arm?1:4)*(zone.endsWith('L')?1:2)<<schub
  const ident='Lose Teile · '+name
  let g=r.extras.get(ident)
  if(!g){
   g=new T.Group();g.name=ident;r.root.add(g);r.extras.set(ident,g)
   if(helm){
    const shell=kopie52(r.helm,g)
    shell.position.y=-.131
    g.shell=kopie52(r.mimic.helmet,shell)
   }else{
    const root=kopie52(arm?j.arm:j.leg,g)
    const bend=kopie52(arm?j.elbow:j.knee,root)
    bend.position.y=arm?-.322:-.39
    g.ende=kopie52(arm?j.wrist:j.fuss,bend)
    g.ende.position.y=arm?-.315:-.35
    g.base=root;g.bend=bend
   }
  }
  g.visible=true
  local(g,part)
  const q=world.setFromEuler(frameEuler.set(helm?part.pitch:-Math.PI/2-part.pitch,Math.PI-part.yaw,0,'YXZ'))
  q.multiply(swing.setFromAxisAngle(axis,part.roll))
  rotate(g,q)
  if(helm){
   // Nach derselben Slotnummer kann ein anderes Gesichtsprofil folgen.
   for(let i=0;i<g.shell.children.length;i++){
    const src=r.mimic.helmet.children[i],m=g.shell.children[i]
    m.visible=src.visible;m.geometry=src.geometry
   }
  }else{
   const fold=(arm?-1:1)*(part.bend||0)*.5
   const {teil,oben,unten,spitze}=abschnitt,ende=endstueck52(teil)
   const laenge=arm?.315:.35
   for(const m of g.base.children)if(m.isMesh)m.visible=oben
   for(const m of g.bend.children)if(m.isMesh)m.visible=unten
   g.ende.visible=spitze
   g.base.position.y=teil?0:(unten?arm?.319:.379:arm?.161:.195)*Math.cos(fold)
   g.bend.position.y=teil?(ende?laenge:laenge*.5):arm?-.322:-.39
   g.base.rotation.x=-fold;g.bend.rotation.x=2*fold
   const cap=r.extra('Stoffrand · '+name,g.base,'Saum')
   cap.position.y=teil?(ende?.042:laenge*.5-.012):arm?.068:.033
   cap.scale.setScalar((arm?.85:1)*(ende?.64:1))
   if(!spitze){
    const ziel=unten?g.bend:g.base
    const saum=r.extra('Gegennaht · '+name,ziel,'Saum')
    if(saum.parent!==ziel)ziel.add(saum)
    saum.position.y=-(unten?laenge:arm?.322:.39)+.035
    saum.rotation.x=Math.PI
    saum.scale.setScalar((arm?.83:.97)*(unten?.81:1))
   }
  }
 }
}
const frameEuler=new T.Euler()

function kappe(r,part,arm){
 const g=r.extra('Naht · '+(arm?'arm':'leg')+key(part),r.body,'Saum')
 if(arm){
  g.position.set(.234*part.side,.455,0)
  g.rotation.z=-part.side*1.78
 }else{
  g.position.set(.128*part.side,-.112,-.018)
  g.rotation.x=Math.PI
 }
}
function visierschaden53(r,e,t,ruhig){
 if(!r.visor||e.visor>1)return
 const spur=e.impact?.spuren?.findLast(q=>q.kopf52==='visier'&&q.zeit<=t)
 if(!spur)return
 const alter=t-spur.zeit
 if(e.visor===1){
  const schwingung=ruhig?0:Math.sin(alter*38)*Math.exp(-13*alter)
  r.visor.rotation.x=-.24+.21*schwingung
  r.visor.rotation.z=Math.sign(spur.x||1)*(.1+.05*schwingung)
  return
 }
 const traeger=r.grade==='laborVisier'?r.head:e.helmetOff?r.extras.get('Lose Teile · helmet')?.shell.parent:r.helm
 if(!traeger)return
 const g=r.extra('Gebrochenes Visier',traeger,'Visierrest')
 if(g.parent!==traeger)traeger.add(g)
 g.position.set(0,.116,.235)
 g.rotation.z=Math.sign(spur.x||1)*.073
}
// Nur die stärkste Naht pro Seite erhält räumliche Stoffkanten. Die
// übrigen Einschläge bleiben im Material, auch bei Wechsel der Stufe.
function stoffkanten54(r,e,t,o){
 const w=e.impact
 if(!w?.spuren||e.ko||o.low||o.gore!=='extreme'&&o.gore!=='uncut')return
 const uncut=o.gore==='uncut',naht=[null,null],stoff=[null,null]
 for(const q of w.spuren){
  if(q.zeit>t||q.art==='metall'||q.zone==='head')continue
  if(q.zone!=='chest'&&q.zone!=='abdomen'){
   if(!uncut||!r.lod||w.missing[q.zone]||endstueck52(q.detail)||q.r<.085&&!(q.stufe52>=2))continue
   const i=q.zone.endsWith('R')?0:1
   if(!stoff[i]||stoff[i].r<=q.r)stoff[i]=q
   continue
  }
  if(Math.abs(q.nz)<.45)continue
  const i=q.nz>0?0:1
  if(!naht[i]||naht[i].r<=q.r)naht[i]=q
 }
 for(let i=0;i<2;i++){
  const q=naht[i]
  if(!q||!i&&e.vest>0)continue
  const art=uncut?nahtart56(q):'Naht'
  if(q.r<.085&&!(q.stufe52>=2)&&art==='Naht')continue
  const g=r.extra('Geöffnete Naht '+i,r.body,art)
  const stufe=q.stufe52||1,seit=Math.max(0,t-q.zeit)
  const a=o.motion?0:.25*Math.exp(-3.8*seit)*Math.sin(23*seit)
  g.position.set(clamp(q.x,-.186,.186),clamp(q.y,.057,.456),i?-.229:.224)
  g.rotation.set(a,i?Math.PI:0,.32*q.nx+q.x*4)
  g.scale.setScalar(clamp(q.r*10+.11*(stufe-1),.69,1.55))
 }
 // Im Nahbereich je eine Kante links und rechts. Beim Wechsel vom
 // Oberarm zum Unterarm wandert die Naht auf das richtige Gelenk.
 for(let i=0;i<2;i++){
  const q=stoff[i]
  if(!q)continue
  const j=r.limbs[i],arm=q.zone.startsWith('arm')
  const node=arm?(q.unten?j.elbow:j.arm):(q.unten?j.knee:j.leg)
  const g=r.extra('Stoffkante '+i,node,nahtart56(q))
  if(g.parent!==node)node.add(g)
  const stretch=node.children.find(c=>c.isMesh)?.scale.y??1
  const winkel=Math.hypot(q.x,q.z)>.035?Math.atan2(q.x,q.z):Math.atan2(q.nx,q.nz)
  const radius=arm?(q.unten?.099:.115):(q.unten?.113:.136)
  g.position.set(radius*Math.sin(winkel),q.y*stretch,radius*Math.cos(winkel))
  const flattern=o.motion?0:.37*Math.exp(-4*(t-q.zeit))*Math.sin(28*(t-q.zeit))
  g.rotation.set(flattern,winkel,.37*q.ny,'YXZ')
  g.scale.setScalar(clamp(q.r*6.7,.52,.85))
 }
}
function nahtart56(q){
 if(q.art==='spreng')return 'Splitterfächer'
 if(q.art==='garbe')return 'Garbensaum'
 if(q.art==='gross')return 'Eintrittskragen'
 if(q.art==='aus')return 'Austrittsfalte'
 return q.stufe52>=2?'Risssaum':'Naht'
}
// Nur tatsächlich vorhandener Schutz kann brechen. Die Druckmarke bleibt
// an der beweglichen Kappe, der Maskensaum sitzt dagegen im Gesicht.
function schutz55(r,e,t,o){
 const spuren=e.impact?.spuren
 if(o.gore!=='uncut'||o.low||e.ko||!spuren||!r.lod)return
 const lose=r.extras.get('Lose Teile · helmet')
 const helm=e.helmetOff?(lose?.visible?lose.shell:null):r.mimic.helmet
 const schale=helm&&spuren.findLast(q=>q.zone==='head'&&q.kopf52!=='visier'&&q.detail==='helmet'&&q.zeit<=t)
 if(schale){
  const u=Math.atan2(schale.x,schale.z+.013)
  const g=r.extra('Schalenkante',helm,'Helmbruch')
  if(g.parent!==helm)helm.add(g)
  const h=clamp(schale.y,.09,.207),rundung=clamp((h-.109)*7)
  g.position.set((.168-.062*rundung)*Math.sin(u),h,(.202-.093*rundung)*Math.cos(u)-.013)
  g.rotation.set(-.41-.47*rundung,u,u*.34,'YXZ')
  g.scale.setScalar(.73+.12*(schale.stufe52||1))
 }
 const art=Math.floor((r.profile-5)/4),schnee=art===4,eingriff=art===6
 if(!schnee&&!eingriff&&!(art===5&&(r.profile-5)%4===2))return
 const auge=helm&&spuren.findLast(q=>q.zone==='head'&&q.zeit<=t&&q.z>.046&&Math.abs(q.y-(schnee?.037:.139))<.098)
 if(auge){
  const g=r.extra('Brillenbruch',helm,'Glasstern')
  if(g.parent!==helm)helm.add(g)
  const seite=Math.sign(auge.x||1)
  g.position.set(.073*seite,schnee?.037:.139,schnee?.216:.214)
  g.rotation.y=.28*seite
 }
 const riss=(schnee||eingriff)&&r.head.visible&&spuren.findLast(q=>q.zone==='head'&&q.zeit<=t&&q.y<-.012&&q.z>.035)
 if(riss){
  const g=r.extra('Maskenriss',r.head,'Maskenrand')
  const seite=Math.sign(riss.x||1)
  g.position.set(seite*.063,clamp(riss.y,-.119,-.05),.187)
  const lose=o.motion?0:.34*Math.sin(24*(t-riss.zeit))*Math.exp(-3*(t-riss.zeit))
  g.rotation.set(lose,seite*.55,.23*seite)
 }
}
function schaden(r,e,full,uncut){
 const h=e.impact,cut=e.sever
 r.head.visible=!(full&&h?.missing?.head)
 if(full&&r.head.visible&&h?.spuren){
  const treffer=h.spuren.findLast(q=>q.zone==='head'&&q.kopf52)
  if(treffer){
   const seite=Math.sign(treffer.x)||1
   if(treffer.kopf52==='schlaefe'&&!e.helmetOff){
    const g=r.extra('Gelöster Ohrbügel',r.head,'Gehörschutz')
    g.position.set(.198*seite,-.041,.009);g.rotation.z=seite*.45
   }
   if(treffer.kopf52==='visier'&&e.visor===1){
    const g=r.extra('Gesprungene Sichtscheibe',r.head,'Glasrand')
    g.position.set(.083*seite,.105,.211);g.rotation.z=seite*.26
   }
  }
 }
 const torso=h?.last?.zone
 if(!h?.spuren&&(torso==='chest'||torso==='abdomen')&&h.last.material==='body'){
  const scar=r.extra('Riss an der Weste',r.body,'Riss')
  scar.position.set(.065,.33-(torso==='abdomen'?.19:0),.235)
  scar.scale.setScalar(h.last.impulse>3?1.4:1)
 }
 if(!r.head.visible){
  const g=r.extra('Halsabschluss',r.body,'Saum')
  g.position.set(0,.554,0);g.scale.set(1.21,1,1.1)
  if(h.kopf52){
   const k=h.kopf52,stufe=h.last?.kopfStufe||(h.bruch53==='gross'?3:2)
   const seitlich=k==='schlaefe'||k==='wange'
   const russ=e.russ?.zonen52
   const brand=russ?.head>=2||russ?.chest===3
   const form=uncut?(seitlich?' Flanke':k==='hinten'?' Nacken':k==='kinn'?' Kinn':k==='stirn'?' Stirn':k==='scheitel'?' Scheitel':''):''
   const typ='Kopfbruch '+(h.bruch53||'punkt')+(seitlich?' seitlich':'')+form+(brand?' versengt':'')+(r.trocken?' trocken':'')
   const bruch=r.extra('Kopfbruch',r.body,typ)
   // Auch beim Nachtreffer am Boden gilt die örtliche Richtung des
   // Einschlags. Die letzte lebende Reaktion wird nicht überschrieben.
   const ort=h.spuren?.findLast(q=>q.zone==='head'&&q.kopf52===k&&q.art!=='aus')
   const seite=Math.sign(ort?.x||ort?.nx||e.direction||1)
   bruch.position.set(seitlich?.029*seite:0,.601,k==='hinten'?.043:k==='kinn'?-.041:0)
   const delta=(e.impactYaw??e.yaw)-e.yaw
   const winkel=ort?Math.atan2(ort.nx,Math.abs(ort.nz)):Math.atan2(Math.sin(delta),Math.cos(delta))
   bruch.rotation.set(k==='kinn'?-.34:k==='hinten'?.39:k==='stirn'?-.18:.08,winkel*.43+(seitlich&&seite<0?Math.PI:0),(seitlich?.29*seite:0)+.17*Math.sin(winkel))
   bruch.scale.set(k==='kinn'?.78:1,(k==='scheitel'?1.32:1)*(stufe===3?.56:1),k==='hinten'?.66:.96)
  }
 }
 for(const j of r.limbs){
  for(const limb of ['arm','leg']){
   const zone=limb+key(j),arm=limb==='arm'
   const fehlt=h?.missing?.[zone]||cut?.limb===limb&&Math.sign(cut.side)===-j.side
   const verloren=full&&fehlt
   j[limb].visible=!verloren
   if(verloren&&h?.schnitt52?.[zone])rest52(r,j,zone,h.schnitt52[zone])
   else if(verloren)kappe(r,j,arm)
   else if(fehlt||h?.damage?.[zone]>0&&!h.spuren){
    const g=r.extra('Stoffschaden · '+zone,j[limb],'Riss')
    g.position.set(j.side*.056,arm?-.171:-.21,arm?.108:.128)
    g.rotation.y=j.side*.45
    g.scale.setScalar((h?.damage?.[zone]||100)>=40?1.18:.81)
   }
  }
 }
}

const abwehr=(e,t)=>e.versorgungSeit!=null||e.hilftBrand!=null||e.schreckBis>t
function starkVerletzt(e,t){
 const w=e.impact
 // Ein leichter Sonderkontakt behält die kurze Helm-, Druck- oder
 // Brandreaktion aus dienst-helm, ohne die ganze Haltung zu wechseln.
 const h=w?.last
 const ruhe=h&&(h.zone==='head'||h.detail==='chest'||h.detail==='vest'||h.detail==='back')
 const ausklang=h&&(ruhe||h.aktion==='cover'||h.detail==='abdomen')&&
  t>=h.at&&t<h.at+(ruhe?2.58:.72)&&h.load!=='soft'&&h.material!=='shield'
 const leicht=h?.zone==='head'&&h.damage<9&&e.kopfBis>=h.at
 const stoss=w&&!leicht&&(w.flinchUntil>t||abfangen(w,t)>0||ausklang)
 const nachwirkung=w?.folgen55?.some(q=>q.at>t-3&&(!leicht||q.zone!=='head'))
 return abwehr(e,t)||reflex53(e,t)>0||entlasten52(e,t)>0||nachwirkung||w&&e.blut51?.stellen54?.some(q=>q.ort!=='head'&&q.bis>t)||w&&(brandPanik(e,t)||w.posture!=='stand'||w.pistol||w.drawUntil>t||stoss||
  w.damage?.armL||w.damage?.armR||w.damage?.legL||w.damage?.legR)
}
function ausrichten(r,e,p,t,fall){
 const {body,head,root}=r,w=e.impact||{}
 r.verbogen=true
 x.subVectors(p.shoulderL,p.shoulderR).normalize()
 y.subVectors(fall?p.chest:p.head,p.hip).normalize()
 axes(base)
 local(body,p.hip);rotate(body,base)
 local(head,p.head)
 if(!fall){
  // Der Brustkorb liegt nach vorn geneigt, der Blick bleibt bei der
  // Deckung. Zum Löschen oder Kriechen zieht die Wache das Kinn an.
  const low=p.low||0,guard=w.posture==='roll'||w.posture==='crawl'
  head.rotation.x+=-low*(guard?.67:1.14)
  if(w.posture==='roll')head.rotation.z+=.37*Math.sin((w.rollUntil-t)*7.39)
  if(!guard)head.rotation.x-=w.pitch||0
  const druck=abfangen(w,t)*(e.impactWeight||0)
  if(druck&&w.last.zone==='head'){
   const winkel=(e.impactYaw||0)-e.yaw
   const taumeln=w.last.detail==='helmet'?Math.sin((t-w.last.at)*19)*.49:0
   head.rotation.x+=.53*druck*Math.cos(winkel)
   head.rotation.z+=.46*druck*Math.sin(winkel)
   head.rotation.y+=druck*(.24*Math.sin(winkel)+taumeln)
   const art=w.last.kopf52,seite=e.direction||1
   if(art==='kinn')head.rotation.x-=.42*druck
   else if(art==='wange')head.rotation.y+=.38*seite*druck
   else if(art==='schlaefe')head.rotation.z+=.46*seite*druck
   else if(art==='scheitel')head.rotation.x+=.24*druck
   else if(art==='stirn')head.rotation.x-=.31*druck
   else if(art==='hinten')head.rotation.x+=.34*druck
  }else if(druck&&w.last.detail==='abdomen')head.rotation.x+=.46*druck
  else if(druck&&w.last.detail==='chest')head.rotation.x-=.23*druck
  if(!guard&&brandPanik(e,t)){
   const alter=Math.max(0,t-(e.burn.since??t)),druck=clamp(alter/.12)*(e.burn.stark===false?clamp((.42-alter)/.14):1)
   head.rotation.x+=druck*(.37+.105*Math.sin(alter*17))
   head.rotation.z+=druck*.19*Math.sin(alter*11)
   head.rotation.y+=druck*.26*Math.sin(alter*7)
  }
 }
 // Der Hals endet immer im Kragen. Besonders bei liegendem Schiessen
 // bleibt der Blick waagrecht, während der Hals dem Rücken folgt.
 const neck=r.mimic.neck
 a.set(0,.523,0).sub(head.position)
 const k=a.length()
 neck.quaternion.copy(head.quaternion).invert().multiply(world.setFromUnitVectors(axis,a.normalize()))
 neck.scale.y=clamp(k/.24,.56,1.58)
 if(r.shadow&&!fall&&p.low){
  r.shadow.scale.y+=1.28*p.low
  r.shadow.position.z=.06*p.low
  r.shadow.rotation.set(-Math.PI/2,0,0)
 }
 for(const j of r.limbs){
  const k=key(j),arm='arm'+k,leg='leg'+k
  const shoulder=p['shoulder'+k],thigh=p['thigh'+k]||a.copy(p.hip).addScaledVector(x,j.side*.138)
  // a wird in segment als Arbeitsvektor verwendet. Vor dem Wechsel der
  // Kette den jeweiligen Ursprung daher sofort in lokale Koordinaten bringen.
  segment(j.leg,thigh,p[leg],base)
  segment(j.knee,p[leg],p['foot'+k],base)
  if(w?.missing?.[leg]&&!w.schnitt52?.[leg]){
   // Reine Ersatzsilhouette. Sie hat kein zugehöriges Treffervolumen.
   j.leg.quaternion.copy(root.getWorldQuaternion(world).invert().multiply(base))
   j.leg.rotateX(-.077);j.leg.rotateZ(j.side*.068)
   j.knee.position.set(0,-.39,0);j.knee.rotation.set(.19,0,0)
  }
  segment(j.arm,shoulder,p[arm],base)
  segment(j.elbow,p[arm],p['hand'+k],base)
  local(j.wrist,p['hand'+k])
  if(w?.missing?.[arm]&&!w.schnitt52?.[arm]){
   j.arm.rotation.set(-.13,-j.side*.04,j.side*.08)
   j.elbow.position.set(0,-.322,0);j.elbow.rotation.set(-.39,0,0)
   j.wrist.position.set(0,-.315,0)
  }
 }
}
function ausruestung(r,e,s,t,p,fall){
 const w=e.impact,draw=Math.max(0,(w?.drawUntil||0)-t)
 const reserve=s?hatReserve(e,s):w?.sidearm
 const ziehen=draw>0&&!fall&&!e.resigned
 const inHand=w?.pistol&&(!ziehen||w.own||draw<.56)
 if(reserve||w?.pistol&&!w.own||e.sideDrop){
  const holster=r.extra('Gürteltasche',r.body,'Holster')
  holster.position.set(-.286,-.025,.03)
  holster.rotation.z=-.096
  if((reserve||ziehen)&&!inHand){
   const gun=r.extra('Pistole im Holster',holster,'Reservepistole')
   gun.position.set(0,.097,-.094)
  }
 }
 const {weapon}=r
 if(r.mag&&w?.last?.lader53&&t-w.last.at<.455&&e.reload>t)r.mag.visible=false
 if(!p)return
 if(fall||e.resigned||e.assisting!=null||e.rescuedBy!=null||abwehr(e,t)){
  weapon.visible=false
  return
 }
 const k=w.hand===-1?'L':'R'
 const j=r.limbs.find(j=>key(j)===k)
 if(w.damage['arm'+k]>=100||ziehen&&!inHand||e.escaped||e.escapeGoal){
  weapon.visible=false
  return
 }
 if(inHand)weapon.visible=true
 if(!weapon.visible||!r.job?.id)return
 if(weapon.parent!==j.elbow)j.elbow.add(weapon)
 weapon.position.copy(j.wrist.position)
 // Die lokale -Y-Achse zeigt durch den Lauf. Das offene Visier liegt
 // 96 mm über der Griffmitte, die Waffe dreht sich um die Schusshand.
 const palm=p['hand'+k],age=t-(e.shotAt??-5)
 const kick=age>=0&&age<.21?Math.sin(Math.PI*Math.sqrt(age/.21)):0
 const reload=Math.sin(Math.PI*clamp(((w.reloadUntil||0)-t)/1.73))
 const lift=clamp(draw/.56),cock=lift*lift*(3-2*lift)
 a.subVectors(p.muzzle,palm)
 const pitch=Math.atan2(a.y-.042,Math.hypot(a.x,a.z))
 world.setFromEuler(frameEuler.set(-Math.PI/2-pitch-.235*kick+.27*reload,Math.PI-e.yaw,.51*reload,'YXZ'))
 if(cock>0||brandPanik(e,t)||w.posture==='roll'||w.posture==='crawl'){
  r.body.getWorldQuaternion(swing)
  world.slerp(swing,cock||.76)
 }
 rotate(weapon,world)
 if(inHand&&(r.equipped||r.job.id)==='pistol'&&cock<.001&&!reload&&!kick&&!brandPanik(e,t)){
  // Offset an der echten Laufkrone der Dienstpistole. Die Finger umgreifen
  // den Griff etwas oberhalb seiner Mitte, der Blitz beginnt am Lauf.
  a.set(0,-.224,.096).applyQuaternion(world)
  local(weapon,b.copy(p.muzzle).sub(a))
 }
}

export function trefferPose(r,e,s,t,options,fall){
 if(!r.extras)return
 const uncut=options.gore==='uncut',full=(uncut||options.gore==='full'||options.gore==='extreme')&&!e.ko
 r.trocken=(options.blutmenge??1)<=0
 const p=fall?ruhePose(e):e.hp>0&&!e.board&&!e.schlaf&&!e.wecken&&
  e.assisting==null&&(e.rescuedBy==null||e.impact?.posture==='ground')&&starkVerletzt(e,t)?koerper(e,t):null
 if(p){
  ausrichten(r,e,p,t,fall)
  if(r.lamp)r.lamp.visible=false
  if(r.griff)r.griff.werk.visible=false
 }
 ausruestung(r,e,s,t,p,fall)
 schaden(r,e,full,uncut)
 stoffkanten54(r,e,t,options)
 loseTeile(r,e,full,s,options)
 schutz55(r,e,t,options)
 visierschaden53(r,e,t,options.motion)
 trefferStoff(r,e,t,options)
}

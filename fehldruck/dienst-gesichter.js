// Köpfe in Millimetern, Blickrichtung +Z. Die fünf Schnitte teilen sich nur
// Bezugspunkte wie die Augenlinie und den Sitz des Helms. Helligkeit und
// Kontur des Kiefers müssen auch in der kleinen Silhouette lesbar bleiben.
import {schnitt,schnitte} from './dienst-bekleidung.js'
const T=globalThis.THREE
const faces=[
 {skin:0xe7aa7b,hair:0x4a3124,iris:0x446362,cover:0x6b7053,jaw:.84,chin:0,nose:201,brow:1},
 {skin:0x965a3c,hair:0x281d1b,iris:0x55321f,cover:0x414d45,jaw:1.08,chin:4,nose:194,brow:4},
 {skin:0xce8861,hair:0x585047,iris:0x446162,cover:0x606658,jaw:.96,chin:12,nose:216,brow:0},
 {skin:0xbb7650,hair:0x30211e,iris:0x452b1e,cover:0x71644b,jaw:.93,chin:-3,nose:207,brow:-2},
 {skin:0xc88056,hair:0x40352e,iris:0x41311f,cover:0x383d37,jaw:1.12,chin:13,nose:221,brow:7}
]
const heads=new Map()
const ink=0x231c1e,web=0x393a30,edge=0x262825
const tint=(color,f)=>new T.Color(color).multiplyScalar(f).getHex()
const front=[0,0,1]
function patch(o,color,points,normal=front){
 const data=o.buffer??={pos:[],norm:[],col:[]},c=new T.Color(color)
 const [x,y,z]=points[0]
 for(let i=2;i<points.length;i++){
  const a=points[i-1],b=points[i]
  const v=new T.Vector3(a[0]-x,a[1]-y,a[2]-z),w=new T.Vector3(b[0]-x,b[1]-y,b[2]-z)
  v.cross(w).normalize()
  const invert=v.x*normal[0]+v.y*normal[1]+v.z*normal[2]<0
  if(invert)v.negate()
  for(const p of invert?[points[0],b,a]:[points[0],a,b]){
   data.pos.push(p[0]*.001,p[1]*.001,p[2]*.001)
   data.norm.push(v.x,v.y,v.z);data.col.push(c.r,c.g,c.b)
  }
 }
}
// Vom Nasenansatz über Jochbein und Schläfe bis zum Hinterkopf. Eine
// gespiegelte Hälfte pro Seite, der Unterkiefer ist profilspezifisch.
function sculpt(face,p,id,lod){
 const {skin,hair,jaw:j,chin:h}=p,beard=id===2,stubble=id===1||id===4
 const rows=[
  [147,143,42,139,83,116,111,78,126,11],
  [92,166,48,162,96,138,129,98,143,20],
  [64,173,44,166,101,145,132,111,145,22],
  [35,160,42,151,93,138,130,112,145,26],
  [9,165,44,157,99,147,136,111,148,29],
  [-16,169,43,159,96,142,132,106,144,28],
  [-48,175,42,164,86,131,121,97,136,24],
  [-78,173,46,161,81*j,129,112*j,94,127*j,19],
  [-109-h*.45,167,47,156,79*j,126,107*j,79,110*j,11],
  [-139-h,157,42*j,148,65*j,117,80*j,64,80*j,0],
  [-149-h,129,36*j,117,51*j,76,52*j,30,50*j,-11]
 ]
 for(const s of [-1,1]){
  let last
  for(let i=0;i<rows.length;i++){
   if(!lod&&[1,4,7,9].includes(i))continue
   const [y,z,a,b,c,d,e,f,g,k]=rows[i]
   // Hinter dem Kieferwinkel steigt der Schädel zum Haaransatz an.
   const back=[141,156,162,164,162,158,147,133,114,91,76][i]
   const rise=Math.max(0,-y-35)
   const ring=[[0,y,z],[a*s,y,b],[c*s,y,d],[e*s,y,f],[g*s,y+rise*.19,k],
    [g*.85*s,y+rise*.39,-back*.57],[g*.51*s,y+rise*.57,-back*.89],[0,y+rise*.61,-back]]
   // Die Schädeldecke schliesst genau am letzten Stirnring an. So bleiben
   // Haaransatz und Hinterkopf auch aus der Aufsicht unter dem Helm erhalten.
   if(i===0){
    const hoehe=[202,205,193,207,196][id]
    const crown=ring.map(([X,,Z])=>[X*.74,hoehe-18,(Z+9)*.73-9])
    const top=[0,hoehe,-9]
    for(let n=0;n<7;n++){
     const c=tint(hair,.91+.07*((n+id)%3))
     patch(face,c,[ring[n],ring[n+1],crown[n+1],crown[n]],[s*n*.29,.75,1-n*.26])
     patch(face,tint(c,1.12),[crown[n],crown[n+1],top],[0,1,0])
    }
   }
   if(last)for(let n=0;n<7;n++){
    let color=tint(skin,[1,.97,.89,.79,.7,.62,.54][n])
    if(n>=5&&i<=7||n===4&&i<=4)color=hair
    else if(i===3||i===4)color=tint(skin,n===1?.58:n===0?.83:.86)
    else if(i===5&&n===1)color=tint(skin,1.06)
    if(i>=7&&(n>=2||i>=9)){
     if(beard)color=tint(hair,n===0?1.8:n===1?1.4:.96)
     else if(stubble)color=new T.Color(skin).lerp(new T.Color(0x2a2c2e),n===0?.43:.57).getHex()
    }
    patch(face,color,[last[n],last[n+1],ring[n+1],ring[n]],[s*n*.35,0,1-n*.21])
   }
   last=ring
  }
  patch(face,beard?hair:tint(skin,.56),last,[0,-1,0])
 }
}
function features(m,p,id,lod,s){
 const {face,lids,pupils,jaw}=m,{skin,hair,brow,nose,iris}=p
 const shade=tint(skin,.67),light=tint(skin,1.16),lip=tint(skin,.69)
 const draw=(o,c,...pts)=>patch(o,c,pts.map(([x,y,z])=>[s*x,y,z]),[s*.36,0,1])
 const plane=(c,...pts)=>draw(face,c,...pts)
 const frown=51-brow,tip=nose
 // Nasenwurzel, Rücken, Spitze, Flügel mit zurückspringendem Nasenloch.
 const width=id===1?39:id===4?36:30
 plane(skin,[0,66,175],[12,51,170],[16,-4,tip-9],[0,-9,tip])
 plane(tint(skin,.8),[12,51,170],[31,23,152],[width,-20,165],[16,-4,tip-9])
 plane(light,[0,-9,tip],[16,-4,tip-9],[18,-17,tip-7],[0,-21,tip-3])
 plane(shade,[18,-17,tip-7],[16,-4,tip-9],[width,-20,165],[width*.9,-27,181])
 plane(tint(skin,.58),[0,-21,tip-3],[18,-17,tip-7],[width*.9,-27,181],[0,-34,175])
 if(lod===2){
  plane(tint(skin,.23),[10,-27,tip-14],[19,-22,tip-9],[width*.82,-26,186],[17,-29,tip-17])
  plane(tint(skin,.78),[6,-34,175],[12,-35,175],[17,-52,175],[8,-51,175])
 }
 // Die äussere Lidkante liegt fest auf der Augenhöhle. Die helle
 // Augenöffnung und die Iris schliessen um die gleiche waagrechte Achse.
 const end=id===3?39:35
 plane(tint(skin,.45),[23,45,164],[69,55,158],[101,40,145],[78,18,149],[42,20,160])
 const braue=[[19,frown,172],[28,frown+14,172],[79,72+brow*.4,161],[108,57,146],[76,58,162],[36,frown-2,171]]
 // Nur die Nahansicht hat bewegliche Brauen. Der Drehpunkt bleibt auf
 // der Augenhöhle. Aus der Distanz bleibt die Braue in der Kopfgeometrie.
 if(lod===2)draw(s<0?m.braueL:m.braueR,hair,...braue.map(([x,y,z])=>[x-62,y-58,z-162]))
 else plane(hair,...braue)
 plane(tint(skin,.21),[29,32,164],[56,35,164],[94,end,153],[74,31,158],[50,30,164])
 if(lod){
  draw(lids,ink,[29,-1,165],[54,11,162],[82,11,155],[96,end-33,152],[75,-7,157],[46,-9,162])
  draw(lids,0xdac8a9,[32,0,165],[52,7,164],[75,8,159],[92,end-33,154],[69,-5,160],[49,-6,164])
  const disc=(c,r,z)=>{
   const vertices=[]
   for(let n=0;n<8;n++){
    const a=Math.PI*n*.25,x=r*Math.sin(a)
    vertices.push([60+x,1+r*Math.cos(a),z-x*.19])
   }
   draw(pupils,c,...vertices)
  }
  disc(iris,7.7,165)
  disc(0x171416,4.6,166)
  if(lod===2)draw(pupils,0xd1bfa3,[56,4,168],[59,5,168],[59,2,168],[56,2,168])
  plane(tint(skin,.83),[30,31,165],[50,23,165],[79,25,158],[92,32,154],[81,19,156],[49,17,163])
  plane(tint(skin,1.045),[44,9,159],[84,15,154],[108,10,140],[91,3,152])
 }
 // Die Oberlippe liegt im Schatten. Nur die Unterlippe bewegt sich.
 const corner=id===4?-74:id===0?-63:-68
 plane(lip,[0,-56,177],[15,-52,177],[54,corner,163],[0,-63,180])
 plane(ink,[0,-61,181],[24,-60,176],[54,corner,164],[25,-67,177],[0,-70,181])
 draw(jaw,tint(skin,.86),[0,-66,182],[23,-65,178],[48,corner-1,165],[21,-76,176],[0,-78,180])
 draw(jaw,shade,[0,-78,180],[21,-76,176],[29,-82,172],[0,-85,175])
 if(id===2||id===3||id===4){
  plane(hair,[0,-44,181],[24,-38,179],[30,-57,178],[0,-56,183])
  plane(hair,[24,-38,179],[53,-52,166],[62,-77,159],[30,-57,178])
  if(id===2){
   plane(tint(hair,1.26),[0,-86,177],[41,-80,168],[50,-114,158],[0,-119,168])
   plane(hair,[41,-80,168],[62,-66,160],[86,-62,134],[74,-111,140],[50,-114,158])
  }
 }
 if(lod===2){
  if(id!==0){
   plane(shade,[32,-30,167],[45,-37,166],[63,-66,157],[43,-42,167])
   plane(tint(skin,.58),[38,15,161],[61,11,160],[88,16,153],[62,8,160])
  }
  if(id===2||id===4){
   plane(shade,[88,30,156],[113,32,138],[103,28,146])
   plane(shade,[88,29,156],[112,19,138],[109,23,143])
   plane(shade,[15,64,174],[18,82,169],[20,65,174])
  }
  if(id===4&&s===1)plane(light,[65,87,165],[75,88,162],[92,54,157],[83,54,159])
 }
}
// Die Helmkante folgt dem Haaransatz, steigt vorne über die Brauen
// und reicht hinten tief in den Nacken. Die Laschen laufen hinter der Wange.
function helmet(shell,face,neck,p,id,lod,shape){
 const {skin,hair,cover,art}=p
 const muetze=art===2||art===7||art===8||art===0&&id===1
 const schnee=art===4,weste=art===1
 const count=lod===0?10:lod===1?14:20
 function ring(y,w,d,tilt){
  return Array.from({length:count},(_,i)=>{
   const a=i*2*Math.PI/count
   return [w*Math.sin(a),y+tilt*Math.cos(a),d*Math.cos(a)-13]
  })
 }
 const rings=muetze?
  [ring(56,149,168,41),ring(67,165,178,35),ring(89,166,178,34),
   ring(119,162,163,26),ring(172,150,150,13),ring(192,107,108,5),ring(202,63,61,0)]:
  [ring(38,155,180,54),ring(46,182,221,53),ring(62,182,218,52),
  ring(102,174,199,32),ring(164,158,168,14),ring(217,115,121,4),ring(239,61,65,0)]
 if(!lod)rings.splice(3,1)
 for(let i=1;i<rings.length;i++){
  const prev=rings[i-1],curr=rings[i]
  for(let n=0;n<count;n++){
   const a=(n+1)%count,u=(n+.5)*2*Math.PI/count
   const c=i<=2?edge:i===3&&lod?tint(cover,.71):tint(cover,1+(n%3-1)*.04)
   patch(shell,c,[prev[n],prev[a],curr[a],curr[n]],[Math.sin(u),i===1?-1:.3,Math.cos(u)])
  }
 }
 patch(shell,cover,rings.at(-1),[0,1,0])
 // Die dunkle Innenschale wird beim Überschlag von unten sichtbar.
 const innen=ring(153,112,118,9)
 for(let n=0;n<count;n++){
  const a=(n+1)%count,u=(n+.5)*2*Math.PI/count
  patch(shell,tint(edge,.69),[rings[0][n],rings[0][a],innen[a],innen[n]],[-Math.sin(u),-.4,-Math.cos(u)])
 }
 patch(shell,edge,innen,[0,-1,0])
 // Kehle und Nacken zeigen auch beim liegenden Blick zum Stehkragen.
 shape(neck,tint(skin,.69),0,-.153,-.009,.199,.242,.21,2,-.074)
 shape(neck,tint(skin,.57),0,-.169,.085,.081,.111,.036,6,.112)
 for(const s of [-1,1]){
  shape(face,hair,s*.131,.023,.036,.032,.087,.077,0,-.21,0,s*.07)
  if(lod)shape(face,skin,s*.143,-.009,.012,.05,.092,.057,lod===2?1:6,-.24,0,-s*.13)
  if(lod===2){
   shape(face,tint(skin,.48),s*.162,-.006,.019,.018,.055,.031,1,-.26)
   shape(face,tint(skin,.96),s*.159,-.027,.036,.017,.026,.024,6)
  }
  if(muetze){
   shape(face,hair,s*.082,.032,-.119,.123,.128,.089,6,0,-s*.41)
   if(lod)shape(shell,tint(cover,1.3),s*.085,.135,.135,.008,.091,.013,0,-.39,s*.45)
   continue
  }
  shape(shell,web,s*.145,-.01,.072,.025,.163,.034,0,-.27,0,-s*.137)
  shape(shell,web,s*.103,-.111,.079,.027,.123,.036,0,.167,0,-s*.74)
  shape(shell,web,s*.043,-.15,.088,.095,.019,.034,0,s*.127,0,-s*.142)
  shape(shell,edge,s*.137,-.067,.087,.034,.033,.046,0,0,0,-s*.23)
  if(lod===2){
   shape(shell,0x8f8d79,s*.142,-.066,.094,.034,.011,.04,0,0,0,-s*.23)
   shape(shell,edge,s*.17,.082,.047,.022,.055,.086,0,.2,s*.287,s*.15)
   shape(shell,0x8f8d79,s*.182,.077,.056,.025,.011,.016,2,0,0,Math.PI/2)
   shape(shell,tint(cover,.6),s*.122,.144,.118,.054,.011,.02,0,0,s*.78,-s*.17)
   shape(shell,tint(cover,1.17),s*.122,.151,.115,.055,.01,.02,0,0,s*.78,-s*.17)
  }
 }
 // Ein gefalteter Windschutz für Winterdienst und Eingreiftrupp.
 // Das Gewebe ist Teil des Gesichtsmeshs und übernimmt dessen Aufdruck.
 if(art===4||art===6){
  const maske=art===4?0x445a6a:0x262d31
  for(const a of [-1,1]){
   shape(face,maske,a*.066,-.072,.149,.161,.148,.051,6,-.17,a*.55,-a*.12)
   if(lod)for(let n=0;n<3;n++)shape(face,tint(maske,n===1?.52:1.38),a*.071,-.047-n*.032,.171-n*.006,
    .151,.009,.008,0,-.1,a*.55,-a*.12)
  }
  shape(face,tint(maske,.73),0,-.065,.191,.041,.149,.039,6,-.17)
 }
 if(muetze){
  shape(shell,edge,0,.099,.179,.287,.023,.197,6,.125)
  shape(shell,cover,0,.109,.181,.283,.014,.193,6,.125)
  shape(shell,art===8?0xe8b14e:0x98a4a3,0,.151,.158,.051,.036,.016,0,-.35)
 }else if(weste){
  shape(shell,cover,0,.109,.159,.338,.023,.221,6,.07)
  shape(shell,0xf8e7a0,0,.165,.133,.033,.114,.044,0,-.51)
 }else if(schnee||art===6||art===5&&id===2){
  // Die Schneebrille sitzt vor den Augen, beim Eingriff liegt der
  // hochgeschobene Augenschutz sichtbar am vorderen Helmrand.
  const y=schnee?.037:.139,z=schnee?.177:.175
  for(const s of [-1,1]){
   shape(shell,edge,s*.073,y,z,.165,.093,.039,6,0,s*.28)
   shape(shell,schnee?0x9f642d:0x3e5961,s*.071,y,z+.019,.139,.067,.029,6,0,s*.28)
   if(lod)shape(shell,schnee?0xffd398:0x9ebabb,s*.085,y+.018,z+.031,.084,.009,.006,0,0,s*.28,-.11)
   if(schnee)shape(neck,0x556975,s*.077,-.159,-.011,.144,.104,.275,6,-.11,-s*.15)
  }
 }else if(lod){
  const line=id===4?0xa63329:id===2?0xafa17f:0x777761
  shape(shell,line,0,.15,.174,.052,.019,.023,0,-.42)
  shape(shell,edge,0,.15,.186,.018,.02,.005,0,-.42)
 }
}
const parts=['face','lids','pupils','jaw','helmet','neck','braueL','braueR']
export function faceRig(head,joint,helm){
 const m={}
 for(const name of parts)m[name]=joint(name==='helmet'?helm:head,0,(name==='pupils'||name==='lids')?.033:0)
 m.braueL.position.set(-.062,.058,.162)
 m.braueR.position.set( .062,.058,.162)
 return m
}
export function appearance(r,profile,lod,shape,bake){
 if(!r.mimic||r.profile===profile&&r.lod===lod)return
 const key=profile*3+lod
 if(!heads.has(key)){
  const id=profile<5?profile:(profile-5)%4,art=Math.floor((profile-5)/4)
  const p=profile<5?faces[id]:{...faces[id],art,cover:schnitte[art][3]}
  const m={}
  for(const name of parts)m[name]=new T.Group()
  sculpt(m.face,p,id,lod)
  for(const s of [-1,1])features(m,p,id,lod,s)
  helmet(m.helmet,m.face,m.neck,p,id,lod,shape)
  for(const name of parts)bake(m[name])
  heads.set(key,m)
 }
 // Der Kontaktabzug speichert die Transformationen der festen Gelenke.
 // Beim Wechsel von Posten oder Zoom daher nur deren Mesh austauschen.
 const source=heads.get(key)
 for(const name of parts){
  const j=r.mimic[name],model=source[name].children[0],mesh=j.children[0]
  if(!mesh&&model)j.add(model.clone())
  if(mesh){
   if(model)mesh.geometry=model.geometry
   mesh.visible=!!model
  }
 }
 for(const [mesh,full,far] of r.details)mesh.geometry=lod?full:far
 r.profile=profile;r.lod=lod
}
// Die drei fest benannten Hofposten lassen sich bereits an der Helmkante
// auseinanderhalten. Im übrigen Dienstplan entscheidet der volle Postenname.
const yard=['Hof/Querbahn','Hof/Westlager','Hof/Ostgang']
export function profileFor(e,s){
 if(e.kind==='boss')return 4
 if(s.sw&&e.sw)return 5+schnitt(e,s)*4+((e.id*3+s.sw.n)&3)
 const index=yard.indexOf(e.posten)
 if(index>=0)return index
 if(s.practice&&!e.posten&&e.id<3)return e.id
 const post=e.posten||((s.op||'story')+'/'+(e.slot??e.id))
 let key=0
 for(let i=0;i<post.length;i++)key=Math.imul(key^post.charCodeAt(i),16777619)
 return (key^(key>>>16))&3
}
const view=new T.Vector3()
export function detailFor(r,e,camera,height){
 if(!camera||!height)return 2
 // Projektionsmatrix statt Spielerabstand. So zählen auch der stufenlose
 // Zoom, die vertikale Auflösung und der Tiefenversatz am Bildrand.
 const z=-view.set(e.x,e.y+1.65-(e.duck||0),e.z).applyMatrix4(camera.matrixWorldInverse).z
 if(z<=0)return 0
 // 40 cm Kopfhöhe. Verschiedene Schwellen beim Nähern und Entfernen
 // verhindern ständiges Umschalten an der Kante einer Detailstufe.
 const pixels=.2*height*camera.projectionMatrix.elements[5]*(e.kind==='boss'?1.145:1)/z
 if(pixels>(r.lod===2?37:45))return 2
 return pixels>(r.lod?13:16)?1:0
}
export function expression(r,e,t,awake,hit,swing){
 const {pupils,lids,jaw}=r.mimic
 const blink=(t+e.id*.873)%(3.29+.14*r.profile)
 const squeeze=Math.max(0,1-Math.abs(blink-.091)/.079)
 const kontakt=e.impact?.last,kopf=kontakt?.zone==='head'&&kontakt.kopf52
 const dauer=kopf==='visier'?.26:kopf==='schlaefe'?.5:.36
 const anteil=kopf?(t-kontakt.at)/dauer:0
 const schutz=anteil>0&&anteil<1?awake*Math.sin(Math.PI*Math.sqrt(anteil)):0
 const opening=awake*(e.flashUntil>t?.062:1-Math.max(squeeze,hit*.79,schutz*.97))
 lids.scale.y=pupils.scale.y=Math.max(.018,opening)
 pupils.position.x=awake*Math.sin(t*1.72+e.id)*(e.state==='combat'?.0007:.0031)
 pupils.visible=awake>.01
 jaw.position.y=-.004*awake*Math.max(hit,swing)-(kopf==='kinn'?.013:.003)*schutz
 // Kurzes Blinzeln auf der betroffenen Seite und Luft holen nach einem Brustkontakt.
 const stoss=kontakt&&t>=kontakt.at?Math.min(1,(t-kontakt.at)*9)*Math.max(0,1-(t-kontakt.at)/1.45)*awake:0
 const seite=e.direction||1
 const asym=kopf&&kopf!=='scheitel'&&kopf!=='stirn'?stoss*seite:0
 lids.rotation.z=asym*.127
 pupils.rotation.z=asym*.058
 pupils.position.x-=asym*.012
 const atem=stoss*(kontakt?.zone==='chest'||kontakt?.zone==='abdomen'?1:0)
 jaw.position.y-=atem*(.007+.005*Math.sin(t*13))
 jaw.rotation.x=kopf==='kinn'?.072*schutz:.076*atem
 jaw.rotation.z=(kopf==='wange'||kopf==='schlaefe')?(e.direction||1)*.074*schutz:0
 // Zähne zusammenbeissen beim Versorgen, dann nach Luft ringen.
 // Schreck, Hitze und Hilferuf beeinflussen die bestehenden Gesichtsgelenke.
 const versorgen=e.versorgungSeit!=null||e.behandlung!=null
 const flucht=e.panikBis54>t||e.schreckBis>t||e.burn?.until>t
 const ruf=awake&&t>=e.rufZeit52&&t<e.rufZeit52+1.05?Math.sin((t-e.rufZeit52)*Math.PI/1.05):0
 const drang=awake*(flucht?.78:versorgen?.36:0)
 const atmen=drang*(.48+.52*Math.sin(t*(flucht?17:8)+e.id))
 jaw.position.y-=.011*atmen+.014*ruf*(.57+.43*Math.sin(t*29))
 jaw.rotation.x+=.106*atmen+.139*ruf
 pupils.position.x+=drang*.005*Math.sin(t*6.46+e.id)
 // Wache und Film verwenden dieselbe Weltzeit. Erschöpfung und Sorge
 // um die verletzte Seite überdauern den ersten kurzen Schmerzreflex.
 const neu=e.impact?.folgen55
 const druck=neu?.findLast(q=>q.druck>0)
 const alter=t-(druck?.druckAt??druck?.at)
 const taub=druck&&alter>=0?awake*druck.druck*Math.max(0,1-alter/1.68):0
 const last=awake*Math.min(1,(e.blut51?.stellen54?.length||0)*.37)
 const luft=last*(.5+.5*Math.sin(t*7.42+e.id))
 const rauch=e.burn?.stark?awake*Math.max(0,Math.sin(12*(t-(e.burn.since??t))))**4:0
 const pflege=versorgen?awake:0
 const augenblick=Math.max(stoss,taub,pflege*.62,rauch)
 const senke=pflege*.72+last*.27
 const blick=kontakt?.zone?.endsWith('L')?-1:kontakt?.zone?.endsWith('R')?1:0
 if(e.burn||versorgen||last||taub)
  lids.scale.y=pupils.scale.y=Math.max(.018,opening*(1-Math.max(.72*drang,.29*luft,.76*taub,.81*rauch)))
 pupils.position.x+=.004*blick*Math.max(pflege,stoss)+.003*taub*Math.sin(19*t)
 pupils.position.y=.033-.0029*senke+.0014*taub
 jaw.position.y-=.008*rauch+.005*luft+.007*taub
 jaw.rotation.x+=.062*rauch+.042*luft+.075*taub
 if(r.lod===2){
  const hoch=.009*drang+.007*taub-.006*augenblick-.002*last
  const zug=.097*drang-.159*augenblick-.056*luft
  const {braueL:l,braueR:rgt}=r.mimic
  l.position.y=.058+hoch-.004*asym
  rgt.position.y=.058+hoch+.004*asym
  l.rotation.z=zug-.07*asym
  rgt.rotation.z=-zug-.07*asym
 }
}

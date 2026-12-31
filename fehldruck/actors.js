import {spritzBild52} from './spritzer-modell52.js'
import {bindenFarbe52} from './impact-stoff.js'
import {hilfepose} from './hilfe-pose.js'
import {karte} from './swiss-karte.js'
import {ruhestand,aufrichten} from './gang.js'
import {gangPose,bein} from './gang-gelenke.js'
import {montiere,grundpose,trefferPose} from './impact-modell.js'
import {ladebild,mechanik} from './dienst-ladebild.js'
import {schonung} from './dienst-wunden.js'
import {stance,followTurn} from './dienst-haltung.js'
import {kopfreaktion,helmflug} from './dienst-helm.js'
import {auftrag} from './dienstplan.js'
import {benchModel} from './arms.js'
import {variantFor} from './weapons.js'
import {halterVorrat,reserveOf} from './munition.js'
import {ankleiden} from './dienst-bekleidung.js'
import {gasClear} from './wirkung.js'
import {waermePerson,waermeSicht,kombi53} from './swiss-waerme.js'
import {faceRig,appearance,expression,profileFor,detailFor} from './dienst-gesichter.js'
import {uniforms,fatigues,seams,wear,hardware} from './dienst-modelle.js'
import {duty,posts,sweep,rank,role,gunProfile,emptyHanded,deployed} from './dienst.js'
import {clamp,dist,face,truck,angle,wall,vec,eyes,clear,smokeFree} from './space.js'
import {labGlass,laraWalk,labPose} from './labor.js'
import {tedPosition,DEPART_AT,floorAt} from './layout.js'
import {desks} from './story.js'
import {portrait,reach,signing} from './world-acting.js'
const T=globalThis.THREE,ink=0x101017,coat=0x313136,gray=0x7d7b77,red=0xd52a29,paper=0xeee9d7,teal=0x158988,brass=0xc89a51
const forms=[new T.BoxGeometry(),new T.SphereGeometry(.5,12,8),new T.CylinderGeometry(.5,.5,1,12),new T.CylinderGeometry(.31,.5,1,9),new T.ConeGeometry(.5,1,6),
 new T.CylinderGeometry(.5,.429,1,8),
 new T.LatheGeometry([[0,-.5],[.36,-.483],[.476,-.36],[.5,.18],[.431,.36],[.294,.469],[0,.5]].map(([x,y])=>new T.Vector2(x,y)),8)
].map(g=>g.index?g.toNonIndexed():g)
const paint=new T.MeshLambertMaterial({vertexColors:true,flatShading:true})
export function joint(parent,x=0,y=0,z=0){
 const j=new T.Group();parent.add(j);j.position.set(x,y,z);return j
}
// Statische Elemente eines Gelenks belegen gemeinsam einen Zeichenaufruf.
export function shape(o,c,x,y,z,w,h,d,k=0,rx=0,ry=0,rz=0){
 const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(w,h,d))
 const color=new T.Color(c),g=forms[k],p=g.attributes.position,n=g.attributes.normal,normal=new T.Matrix3().getNormalMatrix(m)
 const a=o.buffer??={pos:[],col:[],norm:[]},v=new T.Vector3()
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i).applyMatrix4(m);a.pos.push(v.x,v.y,v.z)
  v.fromBufferAttribute(n,i).applyMatrix3(normal).normalize();a.norm.push(v.x,v.y,v.z);a.col.push(color.r,color.g,color.b)
 }
}
export function bake(root){
 root.traverse(o=>{
  if(!o.buffer)return
  const g=new T.BufferGeometry()
  for(const [n,a] of [['position','pos'],['normal','norm'],['color','col']])g.setAttribute(n,new T.Float32BufferAttribute(o.buffer[a],3))
  o.add(new T.Mesh(g,paint));delete o.buffer
 })
}
const smooth=v=>clamp(v)**2*(3-2*clamp(v))
const contact=new T.Vector3(),facing=new T.Quaternion(),swingTurn=new T.Quaternion()
const lineTop=new T.Vector3(),lineBottom=new T.Vector3(),jointA=new T.Vector3(),jointB=new T.Vector3()
const along=new T.Vector3(0,1,0),direction=new T.Vector3(),fallAxis=new T.Vector3()
function tearCord(r,e,age){
 const tearing=age>=0&&age<.89
 r.cord.visible=!!(e.shield||tearing)&&e.y>4&&e.z>36.2&&e.z<42
 if(!r.cord.visible)return
 const pull=tearing?1-smooth((age-.36)/.29):0,release=tearing?smooth((age-.32)/.47):0
 const hand=r.limbs[0]
 if(pull)reach(r,hand,-.633,.942-.69*smooth(age/.36),.308,pull,false)
 r.root.worldToLocal(lineTop.set(49.48,7.875,39.15))
 if(tearing)r.root.worldToLocal(hand.wrist.getWorldPosition(lineBottom))
 else lineBottom.set(-.46,1.54,-.084)
 lineBottom.lerp(lineTop,.998*release)
 jointA.copy(lineTop)
 for(let i=0;i<r.links.length;i++){
  const seg=r.links[i],u=(i+1)/r.links.length,curve=Math.sin(Math.PI*u)
  jointB.lerpVectors(lineTop,lineBottom,u)
  jointB.y-=(.237-pull*.207)*curve*(1-release)
  jointB.z+=curve*(.058+.16*Math.sin(age*18)*release)
  seg.position.lerpVectors(jointA,jointB,.5)
  direction.subVectors(jointB,jointA)
  seg.scale.y=Math.max(.001,direction.length())
  seg.quaternion.setFromUnitVectors(along,direction.normalize())
  jointA.copy(jointB)
 }
}
// Im Nahbereich trifft die Kante der Platte. Ohne Tisch endet der Schlag am Boden.
function imprint(e,boss){
 if(e.tableHit){
  const {x,y,z}=e.tableHit
  return {x,y:y+(boss?1.042:.541),z}
 }
 const sin=Math.sin(e.yaw),cos=Math.cos(e.yaw),reach=boss?.849:.642
 return {x:e.x+reach*sin-.176*cos,y:e.y+(boss?1.124:.604),z:e.z-reach*cos-.176*sin}
}
// Der sichtbare Lichtkegel endet am ersten Hindernis. Die Wahrnehmung
// verwendet denselben Schwenkwinkel und prüft die Sichtlinie separat.
const rayShape=new T.CylinderGeometry(.012,.185,1,14,1,true)
const rayMat=new T.MeshBasicMaterial({color:0xffe495,opacity:.071,transparent:true,depthWrite:false})
function flashlight(root){
 const beam=joint(root,0,1.87,.238)
 beam.name='Nachtwache · Lichtsuche'
 const cone=new T.Mesh(rayShape,rayMat)
 cone.rotation.x=-Math.PI/2;cone.position.z=.5
 beam.add(cone)
 return beam
}
function aimLight(r,s){
 const beam=r.lamp
 if(!beam?.visible)return
 beam.getWorldPosition(jointA);beam.getWorldDirection(jointB)
 const length=Math.max(.01,wall(s,jointA,jointB,9.35).d)
 beam.scale.setScalar(length)
}
// Rangwinkel auf dem Ärmel und der abwerfbaren, zweigeteilten Weste.
function regalia(body,limbs,leader){
 const edge=leader?0xd5ae65:0xb8b797,plates=[]
 for(const {side,arm} of limbs){
  shape(arm,0x343930,side*.046,-.086,.101,.112,.112,.033,0,0,side*.47)
  for(let i=0;i<(leader?3:2);i++)for(const s of [-1,1])
   shape(arm,edge,side*.05+s*.022,-.055-i*.027,.123-side*s*.012,.054,.011,.012,0,0,side*.47,-s*.461)
  const panel=joint(body,side*.123,.322,.299)
  plates.push(panel)
  shape(panel,ink,0,0,0,.243,.477,.054)
  shape(panel,leader?0x594c39:0x444e46,0,0,.021,.222,.432,.039)
  shape(panel,0x272c2a,side*.098,0,.048,.018,.433,.023)
  for(let j=0;j<(leader?3:2);j++)shape(panel,edge,-side*.031,-.045+j*.053,.049,.163,.022,.026,0,0,0,-side*.42)
  for(const y of [-.184,.184])shape(panel,gray,-side*.073,y,.048,.028,.028,.024,2,Math.PI/2)
 }
 return plates
}
// Eine Attributfolge, zwei Ausschnitte. Nähte, Falten, Schnallen und
// Finger stehen am Ende desselben Puffers und kosten fern keine Dreiecke.
function bakeUniform(root,body,limbs,l){
 const parts=[body,...limbs.flatMap(({leg,knee,fuss,arm,elbow,wrist})=>[leg,knee,fuss,arm,elbow,wrist])]
 const counts=parts.map(p=>p.buffer.pos.length/3)
 seams(shape,body,limbs,l)
 bake(root)
 return parts.map((p,i)=>{
  const mesh=p.children.find(c=>c.isMesh),full=mesh.geometry,far=new T.BufferGeometry()
  for(const [name,attr] of Object.entries(full.attributes))far.setAttribute(name,attr)
  far.setDrawRange(0,counts[i])
  return [mesh,full,far]
 })
}
function person(root,kind,images,job=null,grade=null,task=null){
 const boss=kind==='boss',large=boss||kind==='shield',ally=!!images[kind]
 const body=joint(root,0,.88),head=joint(body,0,.77,0),l=large?1.21:1
 const outfit=kind==='shield'?'shield':job?.id||({sniper:'rifle',guard:'mp',radio:'compact'})[kind]||kind
 const suit=ally?teal:uniforms[outfit]||coat
 const limbs=[],hinges=[],panels=[],folds=[],links=[]
 const cord=boss?joint(root):null
 const switchBox=boss?joint(root):null,lead=boss?joint(root):null
 if(boss){
  switchBox.name='Hängeschalter Versand'
  shape(switchBox,ink,0,0,0,.193,.326,.173)
  shape(switchBox,brass,0,.042,.024,.171,.23,.196)
  shape(switchBox,red,0,.084,.143,.104,.077,.104,2,Math.PI/2)
  shape(switchBox,ink,0,-.028,.14,.066,.041,.066,2,Math.PI/2)
  shape(switchBox,gray,0,.19,0,.069,.103,.069,2)
  shape(lead,ink,0,0,0,.043,1,.043,2)
 }
 if(boss)for(let i=0;i<8;i++){
  const knot=joint(cord);links.push(knot)
  shape(knot,i%2?paper:red,0,0,0,.047,1.022,.046,2)
  if(i===7)shape(knot,brass,0,.287,0,.085,.415,.081,2)
 }
 let express=null,mimic=null
 const helm=ally?null:joint(head)
 if(helm)helm.name='Diensthelm'
 for(const side of [-1,1]){
  const leg=joint(root,side*.147,.83,0),knee=joint(leg,0,-.39,0)
  const arm=joint(body,side*.323*l,.535),elbow=joint(arm,0,-.322,0)
  const wrist=joint(elbow,0,-.315,0)
  const fuss=ally?null:joint(knee,0,-.35,0)
  limbs.push({arm,elbow,leg,knee,fuss,wrist,side})
 }
 if(ally){
  shape(body,ink,0,.28,0,.56*l,.69,.375,3,Math.PI)
  shape(body,suit,0,.33,-.01,.52*l,.62,.38,3,Math.PI)
  shape(body,ink,0,.06,0,.51*l,.11,.39)
  shape(body,paper,0,.05,.21,.092,.069,.032)
  shape(body,ink,0,-.074,-.04,.55*l,.3,.43,3)
  for(const {side,leg,knee,arm,elbow,wrist} of limbs){
   shape(body,suit,.145*side,-.07,-.032,.24,.31,.445,0,0,0,side*.13)
   shape(body,paper,side*.11,.455,.184,.095,.32,.033,0,0,0,-side*.39)
   shape(body,ink,.21*side,.14,.192,.13,.16,.08)
   shape(leg,coat,0,-.195,0,.217,.446,.237,3,Math.PI)
   shape(knee,ink,0,-.19,0,.197,.413,.202,3)
   shape(knee,gray,0,-.04,.095,.14,.13,.042)
   shape(knee,ink,0,-.357,.052,.21,.156,.315)
   shape(knee,gray,0,-.417,.053,.214,.025,.315)
   shape(arm,suit,0,-.15,0,.195,.365,.23,3,Math.PI)
   shape(arm,ink,0,-.015,0,.226,.215,.253,1)
   shape(arm,teal,0,-.104,0,.218,.067,.242,2)
   shape(elbow,suit,0,-.149,0,.19,.29,.213,3)
   shape(wrist,ink,0,.01,0,.143,.141,.144,1)
   shape(wrist,gray,0,.071,0,.162,.045,.168,2)
   for(let j=0;j<4;j++)shape(wrist,0xcebaa8,.036*(j-1.5),-.066,.023,.033,.079,.083,0,-.37)
   shape(wrist,0xcebaa8,-side*.063,-.009,.059,.059,.105,.049,0,-.33,0,side*.31)
  }
  shape(body,ink,0,.61,0,.386,.15,.424,3,Math.PI)
  shape(head,0xb79b86,0,0,0,.37,.443,.365,1)
  const hair=kind==='lara'?0x472e29:0x272124
  shape(head,hair,0,.048,-.039,.419,.418,.38,1)
  if(kind==='lara')for(const t of [-1,1])shape(head,hair,t*.164,-.04,0,.133,.45,.26,1,0,0,.22*t)
  else shape(head,hair,0,.118,-.245,.24,.316,.217,1,.44)
  express=portrait(head,images[kind],.413,kind==='lara'?.471:.504,.218,kind)
  shape(head,brass,-.163,-.099,.093,.026,.061,.024,1)
  shape(body,paper,.15,.363,.212,.117,.152,.011);shape(body,teal,.15,.386,.22,.084,.057,.011)
 }else{
  mimic=faceRig(head,joint,helm)
  fatigues(shape,body,limbs,suit,l)
  wear(shape,body,helm,limbs,outfit,grade)
  if(boss)for(let j=-4;j<=4;j++){
   const cape=joint(body,j*.09,.595,-.254);folds.push(cape);cape.rotation.set(.22,0,j*.106)
   shape(cape,j%2?0x41463a:0x353a32,0,-.478,0,.125,1.038,.09)
   for(let k=0;k<7;k++)shape(cape,ink,0,-.58-k*.05,-.05,.086,.021,.01)
   shape(cape,red,0,-.937,0,.135,.039,.11)
  }
 }
 const lamp=job===posts.watch?flashlight(root):null
 // Gurtkasten rechts, weisse Splitterhülsen am Schulterriemen und
 // der runde Suchspiegel sind auch von hinten unterschiedliche Umrisse.
 const belt=job===posts.heavy?joint(body,-.215,.186,.27):null
 if(belt){
  shape(belt,ink,0,0,0,.23,.24,.13)
  shape(belt,brass,0,.016,.062,.21,.135,.027)
  for(const x of [-.063,0,.063])shape(belt,ink,x,.013,.073,.022,.083,.013)
 }
 if(task==='grenadier'||task==='elite'){
  for(const i of [-1,0,1]){
   shape(body,ink,.225,.373+i*.133,.214,.131,.117,.154,2,0,0,1.43)
   shape(body,paper,.246,.376+i*.133,.239,.122,.078,.146,2,0,0,1.43)
   shape(body,red,.28,.38+i*.133,.26,.102,.042,.123,2,0,0,1.43)
  }
  shape(body,ink,.2,.433,-.263,.232,.547,.192,2)
  shape(body,brass,.2,.563,-.266,.242,.107,.2,2)
 }
 if(task==='tracker'){
  shape(helm,ink,.138,.13,.147,.078,.062,.078,2,Math.PI/2,.22)
  shape(helm,teal,.145,.13,.179,.056,.012,.056,2,Math.PI/2,.22)
 }
 if(task==='elite'){
  for(const j of [-1,1])shape(body,0x953631,j*.166,.448,-.241,.047,.224,.027,0,0,0,j*.24)
  shape(body,0xc5bda1,0,.42,-.234,.241,.039,.074)
 }
 // Hochgeklappter Augenschutz, mit seitlichem Drehpunkt. Nach einem
 // Treffer steht die verbliebene Kante schräg über der freien Stirn.
 const visor=grade==='leader'||grade==='laborVisier'?joint(grade==='laborVisier'?head:helm,0,.078,.034):null
 if(visor){
  shape(visor,0x343e3d,0,.09,.186,.376,.104,.015,0,-.29)
  shape(visor,0x687777,0,.096,.196,.356,.082,.01,0,-.29)
  shape(visor,0xb3c2b4,-.071,.112,.197,.137,.009,.008,0,-.29)
  shape(visor,ink,0,.038,.201,.389,.018,.02,0,-.29)
  for(const side of [-1,1]){
   shape(visor,0x4a4c41,.181*side,.023,.099,.022,.03,.218,0,-.236)
   shape(visor,gray,.181*side,0,0,.062,.033,.062,2,0,0,Math.PI/2)
  }
 }
 const helmetScar=!ally&&!boss?joint(helm):null,vestScar=!ally&&!boss?joint(body):null
 if(helmetScar){
  for(const [x,y,z,a] of [[-.057,.199,.136,.42],[-.034,.166,.171,-.82],[-.043,.136,.188,.33],[-.03,.111,.205,-.96]]){
   shape(helmetScar,paper,x,y,z,.017,.061,.013,0,0,0,a)
   shape(helmetScar,ink,x+.013,y,z+.005,.015,.054,.011,0,0,0,a)
  }
  shape(helmetScar,gray,-.037,.178,.153,.085,.066,.033,1,-.54)
  shape(helmetScar,ink,-.037,.184,.165,.071,.048,.034,1,-.54)
  shape(vestScar,brass,0,0,0,.151,.1,.023,1)
  shape(vestScar,ink,0,-.005,.008,.128,.09,.038,1)
  for(let i=0;i<6;i++){
   const a=i*1.047
   shape(vestScar,i%2?paper:gray,.069*Math.sin(a),.062*Math.cos(a),.015,.018,.045+i%2*.034,.022,0,0,0,-a)
  }
 }
 const plates=grade?regalia(body,limbs,grade==='leader'):null
 const weapon=joint(limbs[0].elbow,0,-.315,0),stamp=joint(limbs[1].elbow,0,-.29,0)
 const mag=joint(weapon,0,-.132,-.038),shank=joint(stamp)
 if(!ally){
  if(job?.id)hardware(shape,weapon,mag,job.id)
  else if(!job){
   shape(mag,ink,0,.033,-.063,.091,.156,.286)
   shape(mag,gray,0,.033,-.19,.105,.167,.051)
   for(let j=0;j<3;j++)shape(mag,gray,.047,.031,-.136+j*.044,.012,.073,.019)
   const length=kind==='sniper'?.94:kind==='radio'||kind==='shield'?.28:.54
   shape(weapon,ink,0,-.158,.045,.117,length,.16)
   shape(weapon,gray,0,-.14,.139,.092,length*.76,.045)
   shape(weapon,ink,0,-length*.6-.165,.059,.081,.223,.081,2)
   shape(weapon,red,0,-length*.6-.28,.059,.075,.02,.075,2)
   shape(weapon,paper,.06,-.27,.017,.078,.185,.078,2)
  }
  shape(shank,brass,0,-.18,0,.072,.6,.072,2)
  shape(stamp,ink,0,-.515,0,.413,.118,.235)
  shape(stamp,red,0,-.579,0,.392,.029,.215)
  if(boss){
   stamp.scale.setScalar(1.65)
   shape(shank,ink,0,-.106,0,.09,.24,.09,2)
   for(const h of [-.36,-.425])shape(stamp,gray,0,h,0,.134,.033,.134,2)
   for(const i of [-1,1]){
    shape(stamp,brass,.12*i,-.461,0,.051,.158,.173,0,0,0,-i*.68)
    shape(stamp,brass,.19*i,-.515,0,.028,.126,.248)
    shape(stamp,red,0,-.52,.119*i,.294,.052,.013)
   }
  }
 }
 const shield=joint(body,0,-.12,.43)
 if(large){
  for(const side of [-1,1]){
   const panel=joint(shield);panels.push(panel)
   shape(panel,ink,-side*.305,.29,0,.661,1.31,.124,0,0,-side*.18)
   shape(panel,gray,-side*.305,.262,.051,.59,1.17,.052,0,0,-side*.18)
   shape(panel,red,-side*.304,.208,.091,.61,.106,.019,0,0,-side*.18)
   for(let j=0;j<4;j++)shape(panel,ink,-side*.302,.57+j*.064,.089,.321,.024,.016,0,0,-side*.18)
   if(boss){
    for(let i=0;i<4;i++)shape(panel,paper,-side*(.082+i*.106),.02+i*.016,.073,.102,.077,.023,0,0,0,-side*.17)
    shape(panel,brass,-side*.46,.52,.071,.216,.332,.044,0,0,0,-side*.09)
   }
   const h=joint(panel,-side*.46,.52,.078);hinges.push(h)
   shape(h,brass,0,0,0,.157,.295,.105);shape(h,paper,0,0,.06,.123,.243,.055)
   shape(h,ink,0,0,.105,.065,.065,.012,1)
  }
  shape(shield,ink,0,.727,.117,.61,.102,.056)
 }
 const details=ally?[]:bakeUniform(root,body,limbs,l)
 if(ally)bake(root)
 return {root,body,head,helm,limbs,mimic,details,stoff:suit,shield,stamp,shank,weapon,hinges,kind,panels,folds,express,eyes:mimic?.pupils,mag,cord,links,switchBox,lead,job,lamp,grade,task,belt,plates,helmetScar,vestScar,visor}
}
// Der Hängeschalter bleibt nach dem Loslassen an der Kabelrinne. Die Glocke
// läuft erst an, wenn die Hand am roten Taster angekommen ist.
function closeDispatch(r,e,t){
 const {switchBox,lead}=r,age=t-(e.deployAt??1e8)
 switchBox.visible=lead.visible=age>=0&&e.kind==='boss'&&e.z>29
 if(!switchBox.visible)return
 const arm=r.limbs[1],pull=smooth((age-.11)/.38)*(1-smooth((age-.69)/.281))
 const tLater=Math.max(0,age-.67),sway=.211*Math.exp(-tLater*1.53)*Math.sin(tLater*8)
 if(pull>0){
  reach(r,arm,.868,.962-.29*smooth((age-.35)/.2),.216,pull,false)
  r.head.rotation.y+=.61*pull
  r.head.rotation.x-=.277*pull
  arm.wrist.rotation.x=-.51*pull
 }
 r.root.worldToLocal(lineTop.set(53.42,7.745,34.72))
 r.root.worldToLocal(lineBottom.set(53.42+sway,7.094,34.72+.42*sway))
 if(pull>0){
  r.root.worldToLocal(arm.wrist.getWorldPosition(contact))
  contact.y+=.055;contact.z+=.064
  lineBottom.lerp(contact,pull)
 }
 switchBox.position.copy(lineBottom)
 switchBox.rotation.set(.096*pull,0,sway-.247*pull)
 lineBottom.y+=.176
 direction.subVectors(lineBottom,lineTop)
 lead.position.lerpVectors(lineTop,lineBottom,.5)
 lead.scale.y=Math.max(.012,direction.length())
 lead.quaternion.setFromUnitVectors(along,direction.normalize())
}
// Die Waffe liegt unabhängig von der Wache in der Welt. Auch ein Tausch
// bleibt hier sichtbar. Die Geometrie wird pro Typ nur einmal aufgebaut.
// Getauschte Waffen behalten Aufsätze, Verschluss und beide Ladestände.
// Der Katalog von benchModel teilt die Geometrien mit der Werkstatt.
export function modellnummer(w,g){
 const mod=w.mods?.[g.id],b=g.bau53
 const feld=b?[+!!b.seite,+!!b.mess,b.form||0,+!!b.stativ,+!!b.waerme,b.zoom,
   +!!b.gurt,+!!b.impuls,b.rohre?.join(','),b.rohre?g.count%4:''].join('/'):''
 // Auch bei gleicher Füllhöhe kann der nächste Fund eine andere Sorte tragen.
 const sorten=g.ksg&&(g.zubehoer==='rohre'||g.beschlag==='modus')?
   [g.ksg.zu,...g.ksg.rohre.map(r=>r.join(','))].join('/') :
   g.id==='tomahawk'?g.beil136!==false :
   g.id==='billard'?!!g.spent :
   g.id==='snake'?[g.links128,g.rounds?.[0],g.rounds?.[g.links128]].join('/') :
   g.id==='judge'||g.id==='rsh12'||g.id==='nitro'?
   [g.selected,g.rounds,g.leftRounds,g.spent,g.leftSpent,g.live128,g.liveLeft128,g.chamber128,g.chamberLeft128].join('/') :
   g.id==='rocket'&&g.beschlag==='modus'?[g.rounds?.[0],g.selected,!!reserveOf(g,g.selected)].join('/') :
   g.id==='six12'&&g.zubehoer==='marke'||g.id==='gm94'&&g.beschlag==='marke'?[g.spent,g.rounds].join('/'):''
 return [g.id,variantFor(w,g),mod?.grip,mod?.load,g.mag,g.left,g.alt,g.muzzle,g.barrel,g.slide,g.schaft,g.geklappt,g.carrier,
  g.optic,g.laser,g.fireMode,g.akimbo,g.zoom,g.magazine,g.grip,g.support,g.extra,g.gehaeuse,g.detail,g.vorderschaft,g.zubehoer,g.beschlag,
  g.zubehoer==='etui'||g.beschlag==='etui'||g.zubehoer==='halter'||g.beschlag==='halter'?Math.min(10,reserveOf(g,g.selected??'normal')):0,
  g.extra==='quiver'||g.extra==='holder'?Math.min(g.id==='lever'?5:3,halterVorrat(g)):0,g.chamber,g.chambers?.join(','),
  g.schrot,g.leftSchrot,g.leftChamber,g.leftChambers?.join(','),g.leftChamberLoads,g.chamberLoads,
  g.leftSpent,g.spent,g.zweitMag,!!g.reserve,g.ksg?.aktiv,g.ksg?.rohre.map(r=>r.length).join(','),
  g.tubes?.join(','),g.tube,g.seek,Math.ceil((g.temp||0)*10),g.hot,sorten,feld,g.salven142].join('|')
}
export function abgelegt(w,g){
 const mods={...w.mods?.[g.id],variant:variantFor(w,g)}
 const körper=benchModel(g.id,mods,g.alt,true,g)
 körper.name='Exemplar · '+g.id
 // Bei der Armbrust liegen die beiden Wurfarme auf der Einlage.
 if(g.id==='bow')körper.rotation.z=0
 körper.rotation.y=Math.PI/2
 if(g.akimbo){
  // Im Koffer liegen beide Waffen nebeneinander auf derselben Einlage.
  // Die gestaffelte Präsentationspose der Werkstatt würde links schweben.
  const [rechts,links]=körper.children
  rechts.position.set(0,0,0);links.position.set(0,0,0)
  körper.updateMatrixWorld(true)
  const r=new T.Box3().setFromObject(rechts),l=new T.Box3().setFromObject(links)
  links.position.x=(l.min.y-r.min.y)*1000
  links.position.y=(l.max.z-r.min.z+.024)*1000
 }
 const b=new T.Box3().setFromObject(körper)
 körper.position.set(-(b.min.x+b.max.x)*.5,-b.min.y,-(b.min.z+b.max.z)*.5)
 return körper
}
export function droppedModel(id){
 const root=new T.Group(),g=joint(root)
 g.name=id
 if(id==='bar'){
  shape(g,red,0,0,0,.04,.879,.04,2,Math.PI/2)
  shape(g,ink,0,0,.384,.043,.161,.043,2,Math.PI/2)
  for(const side of [-1,1])shape(g,gray,side*.013,0,.48,.022,.099,.019,0,Math.PI/2,.09)
  for(let k=0;k<7;k++){
   const a=.52*k
   shape(g,k<4?red:gray,.068-.068*Math.cos(a),0,-.427-.081*Math.sin(a),.046,.05,.04,0,Math.PI/2,-a)
  }
  shape(g,gray,.133,0,-.373,.046,.023,.123)
 }else if(id==='bow'){
  shape(g,ink,0,.019,-.061,.083,.073,.689)
  shape(g,0x95512d,0,.014,.299,.081,.089,.249)
  shape(g,gray,0,.069,-.114,.021,.017,.589)
  shape(g,brass,0,.11,-.044,.079,.21,.073,2,Math.PI/2)
  for(const side of [-1,1]){
   shape(g,gray,side*.139,.036,-.342,.327,.042,.03,0,-side*.36)
   shape(g,red,side*.293,.037,-.286,.068,.024,.068,2)
   shape(g,ink,side*.148,.041,-.16,.391,.008,.009,0,side*.704)
  }
 }else{
  const pair=id==='dual'
  for(const side of pair?[-1,1]:[0]){
   const mount=joint(g,side*.136,0,0)
   mount.quaternion.set(.5,.5,.5,.5)
   const front=hardware(shape,mount,joint(mount,0,-.132,-.038),pair?'pistol':id)
   mount.position.z=front*.34
  }
 }
 bake(root);return root
}
// Eine gemeinsame Geometrie pro Munitionsart. Die Beilage verschwindet,
// sobald die letzte Patrone übernommen wurde. Keine zweite Beutetabelle.
function droppedAmmo(id){
 const root=new T.Group()
 root.name='Restmunition'
 const shell=id==='double'||id==='pump',single=id==='revolver'||id==='lever'||id==='rifle'
 if(shell||single){
  const tray=joint(root)
  shape(tray,ink,0,.007,0,.147,.014,.104)
  for(let i=-1;i<=1;i++){
   const x=i*.044,h=shell?.079:.088,d=shell?.037:.024
   shape(tray,shell?red:brass,x,.033,0,d,h,d,2,Math.PI/2)
   shape(tray,shell?brass:gray,x,.033,.039,d+.004,.013,d+.004,2,Math.PI/2)
   if(!shell)shape(tray,0x96502d,x,.033,-.052,.024,.032,.024,4,-Math.PI/2)
  }
 }else{
  const heavy=id==='lmg',long=heavy||['carbine','mp','uzi','akm','sg550'].includes(id),l=long?.198:.132,w=heavy?.156:.078,h=heavy?.102:.044
  shape(root,ink,0,h*.5,0,w,h,l)
  shape(root,gray,0,h*.5,l*.51,w+.01,h+.006,.017)
  shape(root,teal,0,h*.5,l*.24,w+.005,h+.004,.026)
  for(let j=-1;j<=1;j++)shape(root,gray,j*w*.27,h,0,.006,.003,l*.28)
  for(let j=0;j<(heavy?4:1);j++)
   shape(root,brass,0,h*.61,-l*.54+j*.025,w*.23,.064,w*.23,2,0,0,Math.PI/2)
 }
 bake(root);return root
}
// Geometrien austauschen, die Gelenke im Figurenpool und in der
// Rückblende behalten ihre Identität. Maximal ein Satz pro Kaliber.
export function setAppearance(r,profile,lod=2){
 appearance(r,profile,lod,shape,bake)
}
const weapons=new Map()
export function heldModel(r,job){
 if(!job?.id||!r.job?.id||job.id===(r.equipped||r.job.id))return
 const frame=r.weapon.children.find(c=>c.isMesh),mag=r.mag.children.find(c=>c.isMesh)
 if(!weapons.has(r.job.id))weapons.set(r.job.id,[frame.geometry,mag.geometry])
 if(!weapons.has(job.id)){
  const w=new T.Group(),m=joint(w,0,-.132,-.038)
  hardware(shape,w,m,job.id);bake(w)
  weapons.set(job.id,[w.children.find(c=>c.isMesh).geometry,m.children.find(c=>c.isMesh).geometry])
 }
 const pair=weapons.get(job.id)
 frame.geometry=pair[0];mag.geometry=pair[1];r.equipped=job.id
}
// Arbeitsgegenstände verwenden je eine gebackene Geometrie. Derselbe
// Handknochen führt Liste, Funkgerät oder Schlüssel auch beim Umgreifen.
const geraete=new Map()
function handgriff(r,art){
 if(!['liste','bund','funk','tasse','kiste','koffer','karte','kelle','ski','werkzeug','tablett'].includes(art))return
 if(!geraete.has(art)){
  const g=new T.Group()
  if(art==='kelle'){
   shape(g,ink,0,.105,0,.038,.278,.037,2)
   shape(g,paper,0,.294,0,.217,.027,.217,2,Math.PI/2)
   shape(g,red,0,.294,0,.165,.032,.165,2,Math.PI/2)
  }else if(art==='karte'){
   shape(g,paper,0,.062,0,.161,.109,.009)
   shape(g,red,-.03,.091,0,.09,.019,.011)
   shape(g,teal,.043,.046,0,.046,.04,.012)
  }else if(art==='werkzeug'){
   shape(g,red,0,-.016,0,.04,.13,.035,2)
   shape(g,gray,0,.095,0,.022,.18,.028)
   for(const i of [-1,1])shape(g,gray,.025*i,.19,0,.022,.073,.027,0,0,0,-i*.31)
  }else if(art==='ski'){
   for(const i of [-1,1]){
    shape(g,red,.036*i,.04,0,.066,1.55,.022)
    shape(g,paper,.036*i,.496,.012,.066,.173,.008)
    shape(g,coat,.036*i,.143,.032,.057,.12,.04)
    shape(g,ink,.036*i,-.194,.036,.057,.085,.048)
    shape(g,red,.036*i,.859,.017,.065,.102,.019,0,.32)
   }
  }else if(art==='tablett'){
   shape(g,gray,0,.042,0,.37,.023,.27)
   shape(g,paper,-.065,.068,0,.189,.03,.189,2)
   shape(g,teal,.095,.102,0,.076,.101,.076,2)
  }else if(art==='kiste'){
   shape(g,0x9c7845,0,.067,0,.45,.229,.299)
   for(const x of [-.16,.16])shape(g,0x735331,x,.067,0,.043,.245,.316)
   shape(g,paper,-.06,.061,.151,.132,.084,.009)
  }else if(art==='koffer'){
   shape(g,coat,0,-.036,0,.042,.118,.145)
   shape(g,teal,0,-.233,0,.183,.324,.432)
   for(const z of [-.127,.127])shape(g,ink,0,-.233,z,.192,.33,.045)
   shape(g,paper,.1,-.153,.01,.009,.084,.123)
  }else if(art==='tasse'){
   shape(g,paper,0,.051,0,.083,.105,.083,2);shape(g,coat,0,.105,0,.068,.004,.068,2)
   shape(g,paper,.046,.06,0,.026,.049,.018)
  }else if(art==='liste'){
   shape(g,ink,0,.12,.02,.222,.31,.018);shape(g,paper,0,.12,.036,.212,.29,.018)
   shape(g,red,0,.227,.049,.17,.028,.006)
   for(const y of [.058,.095,.132,.169])shape(g,ink,-.016,y,.048,.135,.008,.005)
   shape(g,brass,0,.267,.05,.093,.028,.012)
  }else if(art==='funk'){
   shape(g,ink,0,.045,0,.068,.192,.054);shape(g,teal,0,.093,.029,.048,.031,.008)
   shape(g,gray,.024,.159,0,.013,.119,.013,2)
  }else{
   for(const i of [-1,0,1]){
    shape(g,brass,i*.032,-.092,0,.016,.129,.02,0,0,0,.2*i)
    shape(g,brass,i*.045+.017,-.147,0,.045,.025,.02)
   }
   shape(g,red,0,-.036,.021,.043,.078,.023)
  }
  bake(g);geraete.set(art,g)
 }
 const hand=r.limbs[r.kind==='melee'?0:1]
 const werk=geraete.get(art).clone()
 werk.name=art;werk.visible=false;hand.wrist.add(werk)
 return {art,hand,werk}
}
const achseX=new T.Vector3(),achseY=new T.Vector3(),achseZ=new T.Vector3()
const huefte=new T.Quaternion(),schienbein=new T.Quaternion()
const beinBasis=new T.Matrix4(),knochel=new T.Quaternion(),sohle=new T.Euler(),winkel={}
function gehpose(r,e,g,u=1){
 for(let i=0;i<2;i++){
  const {leg,knee,fuss}=r.limbs[i],f=g.fuesse[i],q=bein(e,g,f,winkel)
  if(u===1)leg.position.set(q.hx,g.h,q.hz)
  else leg.position.lerp(achseX.set(q.hx,g.h,q.hz),u)
  achseX.set(q.rx,q.ry,q.rz)
  achseY.set(q.hx-q.kx,g.h-q.ky,q.hz-q.kz).normalize()
  achseZ.crossVectors(achseX,achseY)
  huefte.setFromRotationMatrix(beinBasis.makeBasis(achseX,achseY,achseZ))
  leg.quaternion.slerp(huefte,u)
  knee.position.set(0,-.39,0)
  schienbein.setFromEuler(sohle.set(q.winkel,0,0,'XYZ'))
  knee.quaternion.slerp(schienbein,u)
  const stoff=r.verbogen&&knee.children.find(q=>q.isMesh)
  if(stoff)stoff.scale.y=1
  knochel.copy(huefte).multiply(schienbein).invert()
  knochel.multiply(huefte.setFromEuler(sohle.set(f.roll,e.yaw-f.yaw,0,'YXZ')))
  fuss.quaternion.slerp(knochel,u)
 }
}
function pose(r,e,t,drop,patient,ende,turn=0,s=null,optionen={}){
 grundpose(r)
 const gang=gangPose(e)||ruhestand(s,e)
 const tuer=e.klinke&&gang&&s?.sw&&karte(s.op).doors[e.klinke.id]
 const greift=tuer?Math.sin(Math.PI*clamp((t-e.klinke.beginn)/.46)):0
 for(const j of r.limbs){
  j.leg.quaternion.identity();j.knee.quaternion.identity()
  j.fuss.quaternion.identity()
 }
 const {body,head,root,limbs,weapon,shield,stamp,hinges,panels,mag}=r
 const style=e.fallStyle,unarmed=emptyHanded(e)
 // Eine Rückblende kann mit einer früheren Zeit und demselben Rig kommen.
 const fall=e.bodyFall&&t>=e.bodyFall.time-.018?e.bodyFall:null
 if(r.belt)r.belt.visible=!e.beltBroken
 const duration=style==='knees'?.51:style==='grip'?.49:style==='slide'?.37:style==='back'?.41:.43
 const {age,force,hit,weight,phase,breath,look}=stance(e,t,turn)
 const boss=e.kind==='boss',dead=e.dead>=0?clamp((t-e.dead)/duration):0
 const collapse=Math.sin(Math.PI*dead),bend=style==='knees'?collapse:style==='grip'?.61*collapse:0
 const grab=e.fetch?.grab,collect=grab!=null?smooth((t-grab)/.39):e.rearm?1-smooth((t-e.rearmAt)/.4):0
 // Der Brustkorb gibt vor dem Kopf nach. Das Standbein fängt den Impuls
 // später ab. Die Richtung ist an die Welt gebunden, auch beim Drehen.
 const awake=1-smooth(dead),settle=smooth((dead-.21)/.79),low=e.direction||1
 const recoil=age<0||age>.52?0:Math.exp(-age*7.8)*Math.sin(age*20.5)*force
 const brace=age<0||age>.43?0:Math.sin(Math.PI*smooth((age-.045)/.38))*force
 const impactAngle=(e.impactYaw??e.yaw)-e.yaw
 const lateral=-Math.sin(impactAngle),forward=Math.cos(impactAngle)
 const signal=!e.shield&&!unarmed&&!dead&&!e.wind&&!boss&&e.kind!=='melee'?Math.sin(Math.PI*clamp((t-(e.signalAt??-9))/.48)):0
 const retreat=e.withdrawUntil>t?smooth((e.withdrawUntil-t)/.33)*(1-dead):0
 const headHit=e.zone==='head'?hit:0,armHit=e.zone==='arm'?hit:0,legHit=e.zone==='leg'?hit:0
 // Die Figuren schauen im lokalen Modell nach +Z. Ihre Waffenhand
 // liegt deshalb auf der negativen X-Seite des gedrehten Modells.
 const shoulderHit=e.zone==='shoulder'?hit:0
 const limp=smooth(((e.limpUntil??0)-t)/.48)*(1-dead)
 const sag=smooth(((e.shoulderUntil??0)-t)/.53)*(1-dead)
 const chest=!e.zone||e.zone==='torso'?hit:hit*.23
 const flinchSide=-(e.direction||1)
 const swing=e.wind?clamp((t-e.raise)/(e.wind-e.raise)):0
 const after=t-(e.slam??-3),stuck=t-(e.missedAt??-3)
 const planted=stuck>=0&&stuck<1.19?awake*(1-smooth((stuck-.77)/.42)):0
 const impact=Math.max(planted,awake*clamp(1-after/.47))
 const strike=e.wind&&(unarmed||e.kind==='melee'||boss&&!e.shield)?smooth((swing-.706)/.294):0
 const attack=Math.max(impact,strike)
 const pistole=e.impact?.pistol&&!e.impact.own&&!(e.impact.drawUntil-t>=.56)
 const job=pistole?gunProfile('pistol'):e.rearm?gunProfile(e.rearm.gun.id):r.job,cycle=job?.reload||2.2
 // Der Kontaktabzug kann die sichtbare Waffe von vor dem Treffer erneut zeigen.
 if(!unarmed||pistole)heldModel(r,job)
 if(r.visor){
  r.visor.visible=e.visor>0
  r.visor.rotation.set(e.visor===1?-.24:0,0,e.visor===1?-.1:0)
 }
 if(r.helmetScar){
  // Ältere Stände haben nur eine Modellmarke. Neue Kontakte verwenden
  // stattdessen den tatsächlichen Ort auf der getroffenen Uniform.
  const spuren=e.impact?.spuren
  r.helmetScar.visible=e.helmetHit!=null&&!spuren?.some(a=>a.zone==='head')
  r.vestScar.visible=e.vestHit!=null&&!spuren?.some(a=>a.zone==='abdomen'||a.zone==='chest')
  const plate=r.plates&&e.rallyAt==null
  r.vestScar.position.set(e.id%2?.093:-.093,.312,plate?.353:.259)
 }
 if(r.plates){
  const u=e.rallyAt==null?0:clamp((t-e.rallyAt)/.46)
  for(let j=0;j<2;j++){
   const panel=r.plates[j],side=j?1:-1
   panel.visible=u<1&&(!r.grade?.startsWith("labor")||e.vest>0)
   panel.rotation.set(u*3.4,side*u*1.79,side*.084+side*u*.55)
   panel.position.set(side*(.123+u*.43),.322+.16*u-1.17*u*u,.299+u*.21)
  }
 }
 const laden=job?.id&&!dead&&!unarmed&&e.hp>0&&e.reload>t
 const schusszeit=t-(e.shotAt??-20)
 const bild=job?.id&&(laden||schusszeit>=0&&schusszeit<.62)?
  ladebild(job.id,laden?e.reload-t:0,e.impact?.reloadUntil?1.73:cycle,schusszeit):null
 const reload=laden?bild.greifen:0,walk=awake*(gang?.tempo??clamp(e.walk/1.7))
 const step=walk*(1-attack)
 const plantedSide=gang?gang.seit*23:Math.sin(phase)*step+weight*(1-step)*.52
 const rifle=job?.id&&!['pistol','compact','revolver'].includes(job.id)
 const aim=awake*(e.state==='combat'&&!e.shield&&!unarmed&&!e.wind&&!boss?1:0)*(1-reload)*(1-collect)
 const trail=boss||e.shield?0:turn*awake
 const breakAge=t-(e.breakAt??-3),broken=smooth(breakAge/.48),opening=boss?smooth((t-(e.deployAt??-1))/.42):1
 root.position.set(e.x,e.y+.012+dead*.22,e.z)
 if(e.ko&&e.dragFrom&&t-e.dead<.61){
  const pull=1-smooth((t-e.dead-.09)/.52)
  root.position.x+=(e.dragFrom.x-e.x)*pull
  root.position.z+=(e.dragFrom.z-e.z)*pull
 }
 // Um die Achse quer zum Stoss kippen. Die Wache behält die
 // Ausrichtung ihrer Füsse, statt am ersten Fallbild herumzuschnellen.
 root.rotation.set(0,Math.PI-e.yaw,0)
 if(dead){
  const down=fall?.yaw??e.fall??e.yaw
  fallAxis.set(-Math.cos(down),0,-Math.sin(down))
  const arc=style==='knees'?smooth((dead-.29)/.71):
    style==='slide'?1-(1-dead)**1.55:style==='back'?smooth(dead):
    style==='grip'?smooth((dead-.14)/.86):dead*dead
  root.rotateOnWorldAxis(fallAxis,fall?.arc??(1.53*arc+.028*collapse)*(e.ko?.96:1))
  if(fall)root.rotateY(fall.roll)
 }
 root.scale.setScalar(boss?1.145:1)
 if(e.sw)root.scale.x=1+((e.id*3+e.group)%5-2)*.018
 // Der Schatten bleibt auf dem Boden, auch wenn sich die Figur über
 // ihre Füsse dreht. Dieselbe Berechnung gilt für den Kontaktabzug.
 if(r.shadow){
  const sh=r.shadow,yaw=fall?.yaw??e.fall??e.yaw,length=.7*dead*(fall?Math.sin(fall.arc):1),scale=root.scale.y
  const inv=facing.copy(root.quaternion).invert()
  sh.position.set(Math.sin(yaw)*length,(.007-dead*.22)/scale,-Math.cos(yaw)*length).applyQuaternion(inv)
  sh.rotation.set(-Math.PI/2,-yaw,0,'YXZ');sh.quaternion.premultiply(inv)
  sh.scale.x=.86+.14*step+.13*dead
  sh.scale.y=.65+1.27*dead+.18*step*Math.abs(Math.sin(phase))
  sh.visible=!e.vy&&!fall?.air
 }
 body.position.y=.875+Math.abs(Math.sin(phase))*.038*step+.009*awake*breath-.108*attack-.201*legHit
 const schutz=schonung(e,t)*(1-collect)*(1-reload)*(e.assisting!=null||e.rescuedBy!=null?0:1)
 const tucked=(e.duck||0)*awake/.23
 body.position.y+=.023*tucked*step
 body.position.y-=.083*brace+.097*retreat+.319*bend+.348*collect+.23*tucked
 body.position.y-=.071*limp*(.61+.39*Math.cos(phase)*step*(e.limpSide||1))
 body.position.x=.075*flinchSide*(armHit-legHit-.68*shoulderHit)
 // Während des Schritts und beim Abtauchen gehen die Hüften zurück.
 // Die Stirn bleibt damit über dem engeren Kopfzylinder.
 body.position.z=.193*attack-.068*chest+.159*recoil*forward-.093*(step+tucked)
 body.position.x+=.159*recoil*lateral+.032*plantedSide*step
 body.rotation.set(.13*step-.39*chest+.422*attack+.256*legHit,(.37*chest+.42*armHit)*flinchSide-.174*swing,(.19*chest+.232*legHit)*flinchSide-.104*planted)
 body.rotation.x+=.51*recoil*forward+.147*retreat+.38*bend+.91*collect+.134*tucked
 body.rotation.y+=.21*collect+trail-(rifle?.32:.081)*aim
 body.rotation.z+=.026*plantedSide*awake
 if(style){
  const turn=style==='side'?.47:style==='grip'?-.29:style==='slide'?.6:.14
  body.rotation.y+=low*turn*(settle+.93*collapse)
  body.rotation.z+=low*(style==='side'?.35:.16)*collapse
  body.rotation.x-=(style==='back'?.41:style==='slide'?.32:0)*collapse
 }
 // Nach dem ersten Impuls fängt das belastete Bein das Gewicht ab.
 const abfangen=age>.12&&age<.62?Math.sin(Math.PI*smooth((age-.12)/.5))*force*awake:0
 body.position.y-=.053*abfangen+.031*schutz
 body.rotation.x+=.118*schutz+.15*abfangen
 body.rotation.z+=.117*abfangen*lateral+.063*schutz*flinchSide-.51*recoil*lateral
 body.rotation.y+=.67*shoulderHit*flinchSide
 body.rotation.z+=.28*shoulderHit*flinchSide+.11*sag*(e.shoulderSide||0)
 if(gang){
  // Gleiche Hüftverschiebung für Jacke und Oberschenkel. Der Oberkörper
  // kontert den Schritt, der Blick und die beidhändige Visierung bleiben frei.
  const g=gang,bewegung=step*(.077+.117*g.lauf)
  body.position.x+=g.seit-.032*plantedSide*step
  body.position.y+=g.h-.787+(e.duck||0)-Math.abs(Math.sin(phase))*.038*step-.023*tucked*step
  body.position.z+=g.vor+.093*step
  body.rotation.x+=bewegung*g.vorwaerts-.13*step+.063*(g.antritt-g.bremsen)
  body.rotation.z-=bewegung*g.seite*.73
  body.rotation.y+=g.phase*.083*(1-aim)
  if(greift){
   const vor=g.griff||0
   body.position.z+=.124*vor
   body.rotation.x+=.651*vor
   body.rotation.y-=.215*vor
  }
 }
 // Das Gewicht verlagert sich auf den Standfuss. Der Kasten folgt
 // versetzt. Schrittweite, Fussanker und Visierhaltung bleiben erhalten.
 if(r.belt){
  const last=r.belt.visible&&!unarmed&&!greift?step*(1-aim)*(1-reload)*(optionen.motion?.29:1):0
  const tritt=gang?.phase??Math.sin(phase)
  body.rotation.x+=last*.078
  body.rotation.z-=last*.057*tritt
  r.belt.rotation.set(last*(.093+.066*tritt),0,last*.128*plantedSide)
 }
 head.rotation.set(-headHit*.79-.143*chest+.19*reload+.081*attack,
   awake*look+(rifle?.32:.081)*aim+.343*headHit*flinchSide,-(.253*headHit+.107*chest)*flinchSide)
 head.rotation.x-=.21*recoil*forward+.27*collect+.092*(step+tucked)
 if(style==='back')head.rotation.x-=.44*collapse
 if(gang){
  head.rotation.x+=.13*step-.42*greift-(.077+.117*gang.lauf)*step*gang.vorwaerts
  head.rotation.y-=gang.phase*.083*(1-aim)
 }
 head.rotation.z+=.21*recoil*lateral
 head.rotation.y+=.418*signal+settle*low*(e.ko?.25:.39)
 head.rotation.z+=settle*low*.092
 if(r.mimic){
  expression(r,e,t,awake,hit,swing)
  kopfreaktion(r,e,t,lateral,forward,flinchSide)
 }
 for(let i=0;i<r.folds.length;i++)r.folds[i].rotation.x=.22+.13*step*Math.sin(phase+i*.56)+.23*attack
 shield.visible=!!e.shield||breakAge>=0&&breakAge<.48
 shield.rotation.x=e.shield?.038*awake*Math.sin(t*2):broken*.66
 hinges.forEach((m,i)=>{
  const side=i?1:-1
  m.visible=!!e.shield?.[i]
  const split=e.shield?0:broken
  panels[i].rotation.y=-side*((1-opening)*1.47+(e.shield&&!m.visible?.37:0)+split*1.39)
  panels[i].rotation.z=side*split*.92
  panels[i].position.set(-side*split*.88,-split*split*1.08,.36*split)
 })
 stamp.visible=e.kind==='melee'||boss&&!e.shield;weapon.visible=!stamp.visible&&!unarmed
 const ready=stamp.visible&&!e.wind&&e.braced&&!dead&&!planted
 const grip=reload
 mag.visible=bild?.sichtbar??true
 mag.position.set(bild?.x??0,bild?.y??-.132,bild?.z??-.038)
 mag.rotation.set(bild?.rx??0,bild?.ry??0,bild?.rz??0)
 if(bild&&weapon.visible)mechanik(r,job.id,bild)
 weapon.rotation.set(.124-.31*reload,0,.52*grip)
 const kick=schusszeit>=0&&schusszeit<.29?awake*Math.sin(Math.PI*smooth(schusszeit/.29)):0
 if(job?.id)weapon.rotation.x-=kick*(job.id==='revolver'?.43:.197)
 if(r.lamp){
  r.lamp.visible=!e.helmetOff&&!dead&&e.hp>0&&e.stun<=t&&!unarmed
  r.lamp.rotation.set(.194,r.lamp.visible?-sweep(e,t):0,0,'YXZ')
 }

 for(const j of limbs){
  const {side,arm,elbow,leg,knee}=j,q=(gang?gang.phase:Math.sin(phase)*step)*side
  const struck=side===flinchSide?1:.22
  leg.position.y=.83-legHit*.139
  leg.position.x=side*(.147+.022*weight*awake)
  leg.position.z=side*(.037+.019*weight)*(1-step)*awake
  leg.rotation.x=q*.51-.22*attack-legHit*(.41+.52*struck);leg.rotation.z=side*(.085+legHit*.124)
  knee.rotation.x=Math.max(0,-Math.cos(phase)*side)*step*.73+.41*attack+legHit*(.72+.81*struck)
  const plant=(.51+.37*side*lateral)*brace+.37*retreat+abfangen*(.18+.29*struck)
  const squat=bend+collect*(side<0?.97:.81)+tucked*.66
  leg.position.y-=.09*plant+.348*squat
  leg.rotation.x-=1.04*squat
  knee.rotation.x+=1.96*squat
  leg.rotation.x-=.53*plant
  knee.rotation.x+=1.03*plant
  if(limp&&side===-e.limpSide){
   leg.rotation.x*=1-.67*limp
   knee.rotation.x+=limp*(.39+.14*Math.cos(phase))
  }
  arm.rotation.z=side*(.09+.37*chest+armHit*.992*struck+dead*.6)
  arm.rotation.x=stamp.visible?(side>0?-1.02-swing*1.86+attack*.16:-.49+q*.63-.72*attack):-.45+q*.28-(e.state==='combat'?.71:0)+reload*.69
  elbow.rotation.set(stamp.visible?-.39:e.state==='report'?-2.21:side>0?-.96-reload:-.48,0,0)
  arm.rotation.y=-side*(.24+.41*armHit*struck)
  arm.rotation.x-=.779*armHit*struck
  elbow.rotation.x+=.409*armHit*struck
  arm.rotation.x-=.29*forward*recoil+.102*kick
  arm.rotation.z+=side*.33*brace
  if(side===flinchSide)arm.rotation.x+=1.04*shoulderHit
  if(side===-e.shoulderSide)arm.rotation.x+=.41*sag
  if(unarmed&&!dead){
   // Nach dem Verlust der Waffe aus der Deckung in einen kurzen Haken.
   const punch=side>0?attack:0
   arm.rotation.x=-.73+q*.24+.46*swing-1.03*punch+.46*armHit*struck
   arm.rotation.y=-side*(.32+.41*swing-.28*punch)
   elbow.rotation.x=-1.69+1.58*punch
  }
  if(gang&&!dead&&!e.wind&&!reload&&!collect&&!e.shield){
   const frei=unarmed||!rifle&&side>0||stamp.visible&&side<0
   if(frei){
    const faktor=r.task==='heavy'||r.task==='breach'?.53:1
    arm.rotation.x+=q*(.28+.33*gang.lauf)*faktor
    elbow.rotation.x-=.36*gang.lauf
   }
  }
  if(style&&dead){
   const folded=style==='grip'||style==='knees',outward=side===low
   const spread=folded?(outward?.19:.32):style==='back'?.83:outward?.99:.41
   arm.rotation.z+=side*(spread-.69)*settle
   arm.rotation.x+=((style==='back'?-1.29:folded?.46:-.65)*(outward?1:.48))*collapse
   elbow.rotation.x+=(folded?-.81:.21)*settle
   leg.rotation.z+=side*(style==='slide'&&outward?.39:folded?.06:.142)*settle
   knee.rotation.x+=(folded&&outward?.48:style==='slide'?.24:.08)*settle
   leg.rotation.x-=(folded&&outward?.22:style==='slide'?.18:.07)*settle
  }
  // Das Handgelenk dreht sich unabhängig vom Ellbogen.
  j.wrist.rotation.set(-.08+.31*grip,side*.08,side*(.18+.11*hit))
 }
 if(collect>.001){
  const floor=drop||{x:e.x+Math.sin(e.yaw)*.4,y:e.y+.12,z:e.z-Math.cos(e.yaw)*.4}
  reach(r,limbs[0],floor.x,floor.y+.045,floor.z,collect)
  reach(r,limbs[1],.32,-.04,.273,collect,false)
 }else if(ready){
  reach(r,limbs[1],.012,.157,.376,1,false)
  reach(r,limbs[0],.004,.338,.408,1,false)
 }else if(signal>.001){
  reach(r,limbs[1],.782,.744,.226,signal,false)
 }else if(!stamp.visible&&e.state==='report')reach(r,limbs[1],.208,.719,.17,1,false)
 else if(!stamp.visible&&e.shield&&!dead){
  reach(r,limbs[1],.261,.327,.32,1,false)
  reach(r,limbs[0],-.829+.564*grip,.467-.16*grip,.312,1,false)
  limbs[0].elbow.getWorldQuaternion(weapon.quaternion).invert()
  weapon.quaternion.multiply(root.getWorldQuaternion(facing))
  weapon.rotateX(-1.48-.06*Math.sin(t*3))
 }
 const tragen=gang&&rifle&&e.state!=='combat'&&e.state!=='report'&&!e.wind&&!e.tactic
 if(job?.id&&weapon.visible&&!e.shield&&!unarmed&&!dead&&(tragen||e.state==='combat'||laden)&&signal<.001&&collect<.001){
  // Beide Hände greifen die lange Waffe. Die Stützhand folgt nach dem
  // Abzug dem Pumpgriff. Kurzwaffen bleiben für das Funkgerät einhändig.
  const long=rifle
  const pose=clamp(1-hit)
  // Das Handgelenk zieht die Waffe an die Brust. Erst dann löst
  // die zweite Hand den Einsatz und folgt seinem tatsächlichen Ort.
  reach(r,limbs[0],(long?-.108:-.184)+grip*.142,
   (tragen?.266:.498+.035*kick)-grip*.124,(long?.337-.027*kick:.45)-grip*.076,pose,false)
  limbs[0].elbow.getWorldQuaternion(weapon.quaternion).invert()
  weapon.quaternion.multiply(root.getWorldQuaternion(facing))
  weapon.rotateY(trail);weapon.rotateX(-Math.PI/2-.11*kick+.046*step+(tragen?.39:0))
  if(grip){
   weapon.rotateX(-.29*grip);weapon.rotateZ(-.42*grip)
   head.rotation.x+=.27*grip
  }
  if(long){
   contact.set(.007,-.198+(job.id==='pump'&&bild?bild.y+.132:0),.023)
   weapon.localToWorld(contact);reach(r,limbs[1],contact.x,contact.y,contact.z,pose)
  }else{
   // Die freie Hand liegt am Gurt, damit sie bei Einhandwaffen
   // weder vor der Mündung schwebt noch das Funkgerät verdeckt.
   reach(r,limbs[1],.144,.312,.261,pose,false)
  }
  if(grip){
   contact.set(...bild.hand)
   const bezug=bild.fest?weapon:mag
   bezug.localToWorld(contact)
   reach(r,limbs[1],contact.x,contact.y,contact.z,grip*pose)
  }
 }
 if(stamp.visible){
  const arm=limbs[1],shank=r.shank
  shank.position.set(0,0,0);shank.quaternion.identity();shank.scale.set(1,1,1)
  if(ready||attack>.001){
   // Der übergrosse Stempel bleibt beim Fehlhieb unten. Während des
   // Heraushebelns zuckt der Stiel, dann nimmt die zweite Hand den Griff.
   if(attack>.001){
    const mark=imprint(e,boss)
    reach(r,arm,mark.x,mark.y,mark.z,attack)
    reach(r,limbs[0],mark.x,mark.y+.173,mark.z,planted*smooth(stuck/.18))
   }
   const from=swingTurn.set(-.04,0,0,.9992)
   arm.elbow.getWorldQuaternion(stamp.quaternion).invert()
   stamp.quaternion.multiply(root.getWorldQuaternion(facing))
   stamp.rotateZ(ready?Math.PI+Math.sin(t*3)*.063:planted*Math.sin(stuck*24)*.072)
   if(ready)stamp.rotateX(-.27)
   else stamp.quaternion.slerp(from,1-attack)
   // Wenn der Tisch an der Reichweitengrenze liegt, greift die Hand am
   // Stiel etwas höher. Das Druckfeld bleibt genau an der Anschlagstelle.
   stamp.position.set(0,-.29,0)
   if(planted>0&&e.tableHit){
    const {x,y,z}=e.tableHit
    contact.set(x,y+stamp.scale.y*.558*root.scale.y,z)
    arm.elbow.worldToLocal(contact)
    stamp.position.lerp(contact,planted)
    // Am entfernten Tisch steht die Platte waagrecht. Der gebogene Griff
    // verbindet die eingeschlagene Platte weiterhin mit der Handwurzel.
    arm.wrist.getWorldPosition(contact);stamp.worldToLocal(contact)
    direction.set(contact.x,contact.y+.458,contact.z)
    shank.scale.y=Math.max(.01,direction.length()/.458)
    shank.quaternion.setFromUnitVectors(along,direction.normalize())
    shank.position.copy(contact)
    contact.set(0,-.103,0);shank.localToWorld(contact)
    reach(r,limbs[0],contact.x,contact.y,contact.z,planted*smooth(stuck/.194))
   }
  }else{
    stamp.position.set(0,-.29,0)
    stamp.rotation.set(-.08,0,0)
  }
 }
 if(e.hp>0){
  const aufgabe=e.resigned||ende!=null&&t>=ende
  const down=aufgabe?smooth((t-(e.resignedAt??ende))/.46):0
  if(aufgabe){weapon.visible=shield.visible=stamp.visible=false;if(r.lamp)r.lamp.visible=false}
  const check=e.examKneel!=null&&e.examining!=null?smooth((t-e.examKneel)/.31)*smooth((1.29-t+e.examKneel)/.29):0
  const pull=e.behandlung!=null?1:patient?1-smooth((dist(e,patient)-.68)/.52):0,injured=e.rescuedBy!=null?1:0
  const tief=e.bodengriff||0
  const crouch=Math.max(check,.58*pull,1.43*tief,.88*injured,.46*down)
  if(crouch){
   if(!gang||!aufgabe)body.position.y-=.335*crouch
   body.rotation.x+=.64*check+.29*pull-.27*injured+.74*tief
   head.rotation.x+=.42*check+.15*down+.25*injured-.71*tief
   if(pull||injured||check>.16)weapon.visible=false
   for(const {side,arm,elbow,leg,knee,wrist} of limbs){
    leg.position.y-=.335*crouch
    leg.rotation.x-=crouch*(injured?1.35:.96)
    knee.rotation.x+=crouch*(injured?.84:1.91)
    if(aufgabe){
     arm.rotation.set(-2.43*down,-side*.11,side*(.35+.47*down))
     elbow.rotation.set(-.72*down,0,0);wrist.rotation.x=.34*down
    }else if(check||pull||injured){
     const reach=check?(side===1?-.81:-.17):pull?-1.02:.18
     arm.rotation.set(reach,.09*side,side*(injured?.39:.08))
     elbow.rotation.set(pull?-.33:injured?-.42:-.39,0,0)
    }
   }
  }
  if(schutz&&!e.wind&&!e.shield&&!signal&&!stamp.visible&&!e.fetch&&!e.resigned&&e.stun>t){
   reach(r,limbs[1],-.045,.216,.286,schutz,false)
  }
  if(pull&&!tief){
   const dx=Math.cos(patient.yaw)*.247,dz=Math.sin(patient.yaw)*.247
   for(const limb of limbs)reach(r,limb,patient.x+limb.side*dx,patient.y+1.04,patient.z+limb.side*dz,pull)
  }
  if(e.flashUntil>t&&!e.shield){
   const guard=smooth((e.flashUntil-t)/.31)
   head.rotation.x+=guard*.29;head.rotation.y+=guard*.37
   reach(r,limbs[1],.031,.76,.36,guard,false)
  }
  if(e.gasUntil>t&&!e.shield){
   const cough=smooth((e.gasUntil-t)/.32)
   body.rotation.x+=cough*.22;head.rotation.x+=cough*(.18+.09*Math.sin(18*t))
   reach(r,limbs[1],.028,.63,.34,cough,false)
  }
  if(e.escapeGoal){
   body.rotation.x+=.28
   for(const {arm,elbow,side} of limbs){
    arm.rotation.x=-.18+side*Math.sin(phase)*.89;elbow.rotation.x=-1.29
   }
  }
 }
 if(fall){
  const bend=fall.fold
  body.rotation.x=clamp(body.rotation.x+.51*bend,-.67,.81)
  head.rotation.x=clamp(head.rotation.x,-.54,.58)
  for(const {leg,knee,arm,elbow} of limbs){
   leg.rotation.x=clamp(leg.rotation.x-bend*.73,-1.52,.81)
   knee.rotation.x=clamp(knee.rotation.x+bend*1.23,.015,2.29)
   arm.rotation.z=clamp(arm.rotation.z,-1.37,1.37)
   elbow.rotation.x=clamp(elbow.rotation.x,-2.41,.15)
  }
 }
 if(e.hp&&e.tactic){
  const a=e.tactic,u=clamp((t-a.start)/(a.until-a.start)),wind=Math.sin(u*Math.PI)
  if(a.kind==='grenade'){
   const hand=limbs[1]
   hand.arm.rotation.x=-2.66*wind;hand.arm.rotation.z=.67*wind;hand.elbow.rotation.x=-1.24*(1-u)
   body.rotation.y+=.39*wind
  }else if(a.kind==='breach'){
   const leg=limbs[0]
   leg.leg.rotation.x=-1.41*smooth((u-.28)/.61)
   leg.knee.rotation.x=1.3*wind
   body.rotation.x-=.32*wind
  }else body.rotation.x+=.29
 }
 if(r.griff){
  const {hand,art,werk}=r.griff
  const zeit=t-(e.wartet??t),zyklus=(zeit+e.slot*.27)%4.7
  const plan=e.sw?.dienst
  const still=e.hp>0&&!e.board&&!e.schlaf&&!e.wecken&&e.state==='patrol'&&(e.wartet!=null||plan?.pose==='tragen')&&
   e.stun<=t&&!e.shield&&!e.disarmed&&!e.tactic&&!e.klinke&&!e.einsatz&&!e.burn&&!e.impact?.pistol&&!e.resigned&&
   plan?.anlass!=='Einsatz'&&!e.amKabel
  werk.visible=!!still
  if(still&&plan){
   // Richtung der Dienstgebärde und Zeitpunkt der Geräusche teilen sich den
   // Takt. Die Stützhand führt das Gerät auch auf dem Weg zwischen den Räumen.
   const alter=t-(plan.geste??-4),u=smooth(alter/.32)*(1-smooth((alter-1.34)/.41))
   const schlag=.5+.5*Math.sin(alter*16),tragen=plan.pose==='tragen'
   const lesen=art==='liste'||art==='karte',beugen=plan.pose==='schrauben'||plan.pose==='fenster'
   const koffer=art==='koffer',vorne=art==='tablett'||art==='kiste',klopf=plan.pose==='klopfen'
   const hoch=art==='kelle',funk=art==='funk',glas=art==='tasse'
   let x=hand.side*(koffer||art==='ski'?.405:vorne?.201:.267)
   let y=koffer?-.136:vorne?.232:tragen?.174:.104
   let z=koffer?.079:vorne?.455:.268
   if(hoch){x+=hand.side*.15*u;y+=.602*u;z+=.177*u;head.rotation.y+=.28*u}
   if(klopf){z+=(.188+.134*schlag)*u;y+=.309*u}
   if(beugen){body.rotation.x+=.233*u;z+=.275*u;head.rotation.x+=.32*u;y+=(.072*schlag-.087)*u}
   if(lesen&&!beugen){head.rotation.x+=.353*u;z+=.153*u;y+=.282*u}
   if(funk||glas&&!tragen){y+=(funk?.609:.52)*u;z-=(funk?.083:.022)*u;x*=1-.38*u}
   if(e.sw.rang){head.rotation.y+=.26*Math.sin(2*t);y+=.136*u}
   reach(r,hand,x,y,z,1,false)
   hand.wrist.getWorldQuaternion(werk.quaternion).invert()
   werk.quaternion.multiply(root.getWorldQuaternion(facing))
   if(lesen)werk.rotateX(-.64*u)
   if(hoch||art==='bund'||art==='werkzeug')werk.rotateZ(.42*Math.sin(alter*(hoch?5:8))*u)
   if(glas&&!tragen)werk.rotateX(-.46*u)
  }else if(still){
   const funk=art==='funk',lesen=art==='liste'
   const u=smooth(zeit/.42)*smooth(zyklus/.51)*(1-smooth((zyklus-2.19)/.53))
   head.rotation.x+=(lesen?.37:funk?-.09:.19)*u
   const höhe=funk?.734:lesen?.39:art==='tasse'?.61:.087
   reach(r,hand,hand.side*(funk?.214:.24),höhe,lesen?.392:funk?.158:.23,u,false)
   hand.wrist.getWorldQuaternion(werk.quaternion).invert()
   werk.quaternion.multiply(root.getWorldQuaternion(facing))
   werk.rotateX(lesen?-.84*u:.13*Math.sin(t*2.4))
   if(art==='bund')werk.rotateZ(.21*Math.sin(t*3.9+e.slot))
  }
 }
 if(e.schaltet&&!dead&&s?.sw?.n===13){
  const takt=Math.sin(t*6.4+e.id)
  weapon.visible=false
  body.rotation.x+=.27+.036*takt;head.rotation.x+=.21
  reach(r,limbs[0],-.22,.14+takt*.084,.51,1,false)
  reach(r,limbs[1],.21,.24-takt*.051,.48,1,false)
 }
 if(r.cord){
  tearCord(r,e,breakAge)
  closeDispatch(r,e,t)
 }
 if(e.board||e.schlaf||e.wecken){
  // Ein Insasse ist dasselbe Rig wie die aussteigende Wache. Die vertikale
  // Sitzhöhe entspricht dem abgesenkten Trefferzylinder der Simulation.
  const u=e.board?clamp(e.duck/.39):clamp((e.duck||0)/.47)
  const wagen=e.board&&s?.sw?.konvoi?.find(v=>v.ausstieg?.figur===e.id)
  const ab=wagen?.ausstieg
  const sprung=ab?Math.sin(Math.PI*(1-u))*(1-u):0
  const takt=ab?dist(e,ab.von)*7.2:0
  if(r.lamp)r.lamp.visible=false
  if(r.griff)r.griff.werk.visible=false
  weapon.visible=shield.visible=stamp.visible=false
  if(e.board){
   const dreh=ab?angle(e.yaw-wagen.yaw)*(1-smooth(ab.u/.44)):0
   root.rotation.set(0,Math.PI-e.yaw+dreh,0)
   root.position.set(e.x,e.y+.012,e.z)
   body.rotation.x=.12+dead*.88
   body.position.y=.875-.39*u;body.position.z=-.026*u
   head.rotation.x+=.39*dead
  }else{
   // Auf der Bettkante eingenickt. Beim Aufwachen richtet sich der
   // Oberkörper auf und das Gewicht wandert über die Füsse.
   body.position.y=.875-.37*u;body.position.z=-.39*u
   body.rotation.x=.51*u;head.rotation.x+=.5*u
  }
  for(const {arm,leg,knee,elbow,side} of limbs){
   leg.position.y=.83-.39*u;leg.rotation.x=-1.43*u
   if(!e.board)leg.position.z=-.39*u
   knee.rotation.x=1.48*u
   if(ab){
    // Noch im Türrahmen bewegt sich die Wache relativ zu ihrem Sitz.
    // Am Ende gehen die Hüften in den zweibeinigen Stand über.
    leg.position.y-=.043*(1-u)
    leg.rotation.x-=Math.sin(takt)*side*.56*sprung+.24*(1-u)
    knee.rotation.x+=Math.max(0,Math.cos(takt)*side)*.92*sprung+.48*(1-u)
   }
   arm.rotation.x=-(e.seat===0?1.13:.51)*u;arm.rotation.z=.095*side
   elbow.rotation.x=-.76*u
  }
  if(u<.28&&e.hp>0)gehpose(r,e,aufrichten(s,e),smooth(1-u/.28))
 }
 if(e.amKabel&&e.hp>0&&!e.burn&&!e.resigned&&!e.impact?.pistol){
  body.rotation.x+=.24
  head.rotation.x+=.32
  reach(r,limbs[1],.16,.14+.045*Math.sin(9*t),.52,1,false)
 }
 if(e.klinke&&e.hp>0){
  if(greift){
   // Wie das Schiebeblatt in swiss-welt/konstruktion. Der Griff fährt
   // vom Rand bei 39 % der Breite zum linken Anschlag.
   const quer=tuer.w>tuer.d,k=quer?'x':'z',n=quer?'z':'x'
   const offen=s.sw.doors[tuer.id].open
   contact.set(tuer.x,tuer.y-tuer.h*.5+1.08,tuer.z)
   contact[k]+=Math.max(tuer.w,tuer.d)*(.39-.89*offen)
   contact[n]+=Math.sign(e[n]-tuer[n])*(Math.min(tuer.w,tuer.d)+.105)*.5
   reach(r,limbs[1],contact.x,contact.y,contact.z,greift)
  }else if(!tuer)reach(r,limbs[1],-.2,.14,.61,Math.sin(Math.PI*clamp((t-e.klinke.beginn)/.56)),false)
 }
 // Kopf und beide Waffenarme sinken auf der Weltuhr. Die Füsse bleiben
 // beim Gangsystem, der Todes- und der Bodenpose gehört der ganze Körper.
 if(e.hp>0&&!boss&&!e.board&&!e.resigned&&e.stun>t&&
    (e.impact?e.impact.posture==='stand'&&e.impact.last?.load==='soft':e.hit>=0&&e.stun-e.hit>=2-1e-6&&!(e.flashUntil>t))){
  const u=smooth((t-e.hit)/.19)*smooth((e.stun-t)/.32)
  body.rotation.x+=u*.21;head.rotation.x+=u*.48;head.rotation.z+=u*.16
  for(const {arm,elbow} of limbs){arm.rotation.x+=u*.68;elbow.rotation.x+=u*.38}
 }
 if(r.helm&&!e.parts?.helmet)helmflug(r,e,t,s,optionen)
 trefferPose(r,e,s,t,optionen,fall)
 hilfepose(r,e,s,t,optionen,reach)
 bindenFarbe52(r,e,t,optionen)
 if(gang)gehpose(r,e,gang)
 if(e.hang83?.schwimmen85&&e.hp>0){
  const a=e.hang83,u=clamp((t-a.start)/a.dauer)
  const kraft=1-smooth((u-.88)/.12)
  const zug=optionen.motion?0:Math.sin(u*30)*smooth((.66-u)/.05)
  const kante=smooth((u-.59)/.09)*(1-smooth((u-.85)/.12))
  weapon.visible=shield.visible=stamp.visible=false
  if(r.shadow)r.shadow.visible=false
  body.rotation.set((.46-.2*kante)*kraft,0,.12*zug)
  head.rotation.x-=.39*kraft
  for(const j of limbs){
   const {side,leg,knee,fuss}=j
   leg.rotation.set((-.34+.27*side*zug-.69*kante)*kraft,0,.12*side)
   knee.rotation.set((.58-.34*side*zug+.87*kante)*kraft,0,0)
   fuss.rotation.set(-.27*kraft,0,0)
   reach(r,j,side*.27,.27+.19*zug*side+.38*kante,.41+.16*zug*side,kraft,false)
  }
 }else if(e.hang83?.einstieg84&&e.hp>0&&!e.hang83.fall){
  // Auf der Leiter folgt die Hand dem gegenüberliegenden Tritt.
  // Vor dem Übergang in das Fenster zieht die Figur beide Knie an.
  const b=e.hang83,u=clamp((t-b.start)/b.dauer)
  const stieg=b.y?.75:.36,griff=smooth((u-stieg+.075)/.14)*(1-smooth((u-.9)/.1))
  const lauf=b.y?smooth(u/.18)*(1-griff):0
  const tritt=optionen.motion?0:Math.sin(Math.PI*e.y/.32)*lauf
  weapon.visible=shield.visible=stamp.visible=false
  if(r.shadow)r.shadow.visible=false
  body.rotation.set(.12*lauf+.87*griff,0,.045*tritt)
  body.position.y-=.23*griff
  head.rotation.x+=.29*griff-.17*lauf
  for(const j of limbs){
   const {side,leg,knee,fuss}=j
   const a=side*tritt
   leg.rotation.set(-.54*lauf-.43*a-1.18*griff,0,side*.09)
   knee.rotation.set(.69*lauf+.66*a+1.51*griff,0,0)
   fuss.rotation.set(-.13*lauf-.17*griff,0,0)
   reach(r,j,side*.236,.49-.27*a-.53*griff,.35,1,false)
  }
 }else if(e.hang83&&e.hp>0&&!e.hang83.fall){
  // In der Luft hängen die Beine am Gurt. Kein Standbein und kein
  // Bodenschatten auf der Höhe des Schirms. Vor dem Aufsetzen strecken.
  const seil=e.hang83.seil,u=smooth(e.y/1.2)
  const pendel=optionen.motion?0:Math.sin((t-e.hang83.start)*3.5)
  weapon.visible=false
  if(r.shadow)r.shadow.visible=false
  body.rotation.set(-.18*u,0,.056*pendel*u)
  head.rotation.x+=.41*u
  for(const j of limbs){
   const {side,leg,knee,fuss}=j
   const schritt=side*pendel*.16*u
   leg.rotation.set(-.12-(seil?.92:.55)*u+schritt,0,side*(.08+.12*u))
   knee.rotation.set(.21+(seil?1.04:.64)*u-schritt,0,0)
   fuss.rotation.set(-.09-.12*u,0,0)
   if(seil)reach(r,j,e.x+.14,e.y+(side<0?1.03:1.76),e.z,1)
   else reach(r,j,side*.34,.91+.07*pendel*side,.16,1,false)
  }
 }else if(e.aktion85&&e.hp>0&&!e.burn&&e.stun<=t){
  const a=e.aktion85,u=clamp((t-a.von)/(a.bis-a.von))
  const hub=smooth(u*5)*(1-smooth((u-.84)/.16))
  if(e.typ==='bastionsschild'){
   body.rotation.x+=.32*hub
   shield.rotation.x-=.17*hub
  }else{
   const werk=e.typ==='sprenger'||e.typ==='mechaniker'
   const hoch=e.typ==='beobachter'||e.typ==='kommandeur'
   const takt=werk&&!optionen.motion?.065*Math.sin(t*15):0
   weapon.visible=false
   body.rotation.x+=(werk?.38:hoch?-.07:.18)*hub
   head.rotation.x+=(hoch?-.06:.21)*hub
   for(const j of limbs)reach(r,j,.16*j.side,(hoch?.62:.21)+j.side*takt,hoch?.31:.47,hub,false)
  }
 }else if(e.hilfe83&&e.hp>0&&!e.burn){
  const u=Math.sin(Math.PI*clamp((e.hilfe83.bis-t)/1.1))
  weapon.visible=false;body.rotation.x+=.27*u;head.rotation.x+=.2*u
  for(const j of limbs)reach(r,j,.17*j.side,.26+u*.07*j.side,.45,u,false)
 }
}
function cat(scene,images){
 const root=joint(scene),head=joint(root,0,.38,.296),tail=joint(root,0,.28,-.308),paws=[]
 root.name='General Ted'
 shape(root,0x54535a,0,.267,0,.395,.421,.76,1);shape(root,paper,0,.28,.269,.26,.29,.166,1)
 shape(head,coat,0,0,0,.45,.392,.377,1);const express=portrait(head,images.ted,.458,.476,.212,'ted')
 shape(root,teal,0,.274,.251,.411,.068,.359,2)
 for(const side of [-1,1]){
  shape(head,gray,.147*side,.164,0,.146,.217,.165,4,0,0,-side*.29)
  shape(root,brass,side*.04,.273,.434,.053,.07,.033)
  for(const f of [-1,1]){
   const paw=joint(root,side*.122,.214,.225*f)
   shape(paw,gray,0,-.087,0,.124,.214,.135,1);shape(paw,paper,0,-.167,.027,.13,.083,.167,1)
   paws.push({paw,sign:side*f})
  }
 }
 for(let i=0;i<7;i++)shape(tail,i%2?coat:gray,.064*Math.sin(i*.53),.075*i,-Math.sin(i*.39)*.23,.109,.172,.123,1)
 bake(root)
 // Ein abgerissener Abschnitt der roten Kopie hängt am Messingclip.
 const slip=joint(root,.083,.261,.438)
 slip.name='Teds Zweitschrift'
 shape(slip,0x862026,0,-.073,.001,.196,.144,.019,0,.04)
 shape(slip,0xf14534,.01,-.083,.012,.193,.14,.008)
 shape(slip,paper,0,-.083,.017,.154,.07,.01)
 for(const [x,y,w,h] of [[0,-.061,.047,.01],[.02,-.071,.01,.02],[0,-.082,.047,.01],[-.02,-.093,.01,.019],[0,-.103,.047,.01]])
  shape(slip,ink,x,y,.024,w,h,.005)
 for(let i=0;i<6;i++)shape(slip,red,-.067+i*.031,-.151,.013,.024,.024,.009,0,0,0,.72)
 shape(slip,brass,-.009,.002,.024,.047,.052,.026)
 shape(slip,ink,-.009,-.004,.039,.024,.009,.008)
 bake(slip)
 const curl=joint(root)
 for(let j=0;j<13;j++){
  const a=-2.7+j*.212
  shape(curl,j%2?gray:coat,Math.sin(a)*.285,.099,Math.cos(a)*.354,.13,.126,.15,1)
 }
 bake(curl)
 return {root,head,tail,paws,curl,express,slip}
}
function delivery(scene,images){
 const root=joint(scene),cab=joint(root,0,0,2.14),door=joint(cab,-1.16,1.45,.86),wheels=[]
 root.name='Dianas Laster'
 const hatch=joint(root,0,3.151,-1.43),shutter=joint(root,-1.223,3.049,-1.43)
 hatch.name='Dachluke';shutter.name='Laderollo'
 shape(root,ink,0,.575,0,2.4,.422,6.71)
 shape(root,gray,0,.789,-1.115,2.48,.157,4.74)
 // Das Ladegut gelangt von oben an die geöffnete Seitenwand. Die Klappe
 // kann erst nach dem letzten Paket schliessen.
 for(const [x,w,z,d] of [[0,2.48,-2.86,1.25],[0,2.48,.315,1.88],[-1.026,.428,-1.43,1.61],[1.026,.428,-1.43,1.61]])shape(root,paper,x,3.08,z,w,.116,d)
 shape(hatch,gray,0,0,0,1.71,.068,1.64)
 for(let i=-2;i<=2;i++)shape(hatch,ink,i*.321,.037,0,.028,.024,1.57)
 for(const z of [-3.434,1.205]){
  shape(root,paper,0,1.942,z,2.461,2.199,.104)
  shape(root,red,0,1.57,z,2.479,.33,.116)
 }
 for(const [x,z,d] of [[1.192,-1.115,4.74],[-1.192,-2.974,1.022],[-1.192,.425,1.66]]){
  shape(root,paper,x,1.942,z,.096,2.198,d)
  shape(root,red,x,1.57,z,.118,.33,d)
  for(const dz of [-d/2+.045,d/2-.045])shape(root,ink,x,1.95,z+dz,.124,2.23,.068)
 }
 shape(root,ink,0,.883,-1.43,1.64,.041,1.92)
 shape(root,teal,1.125,1.95,-1.43,.03,1.97,1.97)
 for(let i=0;i<13;i++){
  if(i===6||i===7||i===8){
   for(const j of [-1,1])shape(shutter,i===8?red:paper,0,-.087-i*.167,j*.865,.061,.165,.322)
  }else shape(shutter,i===9?red:paper,0,-.087-i*.167,0,.061,.165,2.052)
 }
 for(const j of [-1,1]){
  shape(shutter,ink,0,-1.257+j*.251,0,.093,.043,1.48)
  shape(shutter,ink,0,-1.257,j*.715,.093,.531,.047)
 }
 shape(shutter,ink,0,-1.257,0,.087,.526,.036)
 shape(shutter,ink,0,-2.142,0,.095,.068,2.055)
 shape(shutter,ink,-.042,-2.02,0,.072,.061,.421)
 // Lenksäule und Handkranz.
 const column=joint(cab,-.60,1.856,.634)
 column.rotation.x=-.47
 for(let i=0;i<14;i++){
  const a=i*Math.PI/7
  shape(column,ink,Math.sin(a)*.227,Math.cos(a)*.227,0,.113,.033,.038,0,0,0,-a)
 }
 shape(column,ink,0,0,0,.395,.074,.056)
 shape(column,gray,0,0,.13,.126,.29,.126,2,Math.PI/2)
 shape(cab,teal,0,1.115,.18,2.37,1.04,2.37);shape(cab,ink,0,2.66,0,2.49,.179,2.18)
 shape(cab,ink,0,.704,1.42,2.54,.24,.229)
 for(let i=-3;i<=3;i++)shape(cab,ink,0,1.084+i*.071,1.402,1.188,.042,.08)
 const lights=joint(root),reverseLamp=joint(root)
 reverseLamp.name='Rückfahrlicht';lights.name='Bremsleuchten'
 for(const j of [-1,1]){
  shape(cab,ink,j*1.289,2.148,.852,.312,.067,.069)
  shape(cab,ink,j*1.412,2.151,.827,.124,.363,.193,1)
  shape(cab,gray,j*1.412,2.154,.757,.113,.299,.079,1)
  for(const f of [-1,1])shape(cab,teal,j*1.12,2,.89*f,.13,1.22,.116)
  shape(cab,paper,j*.878,1.153,1.399,.41,.296,.077)
  shape(root,ink,j*.927,.983,-3.52,.496,.245,.069)
  shape(root,0x712123,j*.986,.983,-3.55,.307,.196,.055)
  shape(root,gray,j*.761,.983,-3.55,.107,.196,.055)
  shape(lights,0xff3628,j*.986,.983,-3.572,.308,.197,.05)
  shape(lights,0xffc398,j*.986,.994,-3.604,.267,.048,.021)
  shape(reverseLamp,0xffffed,j*.761,.983,-3.567,.113,.196,.056)
  shape(reverseLamp,0xffdf78,j*.761,.979,-3.6,.112,.046,.013)
  shape(root,ink,j*.072,1.92,-3.496,.046,2.45,.038)
  for(const z of [-2.15,2.32]){
   const pivot=joint(root,j*1.138,.521,z),wheel=joint(pivot)
   shape(wheel,ink,0,0,0,1.016,.37,1.016,2,0,0,Math.PI/2)
   shape(wheel,gray,j*.198,0,0,.644,.032,.644,2,0,0,Math.PI/2)
   for(let a=0;a<6;a++)shape(wheel,ink,j*.219,Math.sin(a*1.047)*.224,Math.cos(a*1.047)*.224,.045,.068,.068,1)
   wheels.push({wheel,pivot,front:z>0})
  }
 }
 shape(door,teal,0,0,-.901,.093,.612,1.78);shape(door,ink,-.053,.17,-1.39,.065,.071,.32)
 bake(root)
 const diana=person(joint(cab,-.6,.66,.18),'diana',images)
 for(const l of diana.limbs){l.arm.rotation.x=-1.25;l.elbow.rotation.x=-.39;l.leg.rotation.x=-1.41}
 // Der Zustellschein ist in der linken Hand befestigt. Der Fahrerarm
 // folgt weiter dem Lenkrad, bis das erste Bündel in die Luke fällt.
 const route=joint(scene)
 route.name='Dianas Zustellschein'
 shape(route,red,0,.133,0,.349,.284,.019)
 shape(route,paper,0,.134,.013,.321,.243,.009)
 shape(route,ink,0,.227,.02,.314,.037,.005)
 for(const [x,y,w,h,r] of [[-.078,.117,.032,.143,0],[-.1,.172,.062,.027,.56],[-.079,.049,.086,.021,0],
    [.056,.176,.114,.032,0],[.067,.112,.032,.158,-.42],[.052,.121,.092,.017,0]])
  shape(route,ink,x,y,.024,w,h,.009,0,0,0,r)
 bake(route)
 return {root,door,diana,lights,reverseLamp,wheels,hatch,shutter,column,route}
}
export function bodenwaffen142(stage,spritzer=null){
 // Abgelegte Hauptwaffen sind echte Werkstattmodelle inklusive Visier,
 // Magazin und Unterlauf. Nur in einem sichtbaren Umkreis Modelle aufbauen.
 const bodenPool=[]
 return function eigeneWaffen(s,o){
  let n=0
  for(const q of s.abgelegt142||[]){
   if(dist(s.p,q)>23)continue
   const r=bodenPool[n]??=joint(stage)
   n++
   const id=modellnummer(s.w,q.gun)
   if(r.userData.exemplar!==id){
    r.clear();r.add(abgelegt(s.w,q.gun));r.userData.exemplar=id
    r.name='Ablage · '+q.gun.id
   }
   r.position.set(q.x,q.y-.055,q.z);r.rotation.y=q.yaw;r.visible=true
   if(o&&spritzer)spritzer.ablage(r.children[0],q,s,o)
  }
  for(;n<bodenPool.length;n++)bodenPool[n].visible=false
 }
}
export function cast(scene,images,s,stage=scene){
 const bildfeld=new T.Frustum(),projektion=new T.Matrix4()
 const umkreis=new T.Sphere(new T.Vector3(),2.35)
 const models=new Map()
 function floorWeapon(r,e,p,t,w,at=e.drop){
  r.loot.visible=!!at&&dist(p,at)<21
  if(!r.loot.visible)return
  const id=at.gun.id,exemplar=at.exchanged||at.gun.herkunft&&(w.mods?.[id]?.config||variantFor(w,at.gun))
  const modell=exemplar?modellnummer(w,at.gun):id
  if(modell!==r.lootType){
   r.loot.clear()
   if(exemplar){
    const gun=abgelegt(w,at.gun)
    gun.position.y-=.04
    r.loot.add(gun)
   }else{
    if(!models.has(id))models.set(id,droppedModel(id))
    r.loot.add(models.get(id).clone())
   }
   r.lootType=modell
   if(!models.has('ammo-'+id))models.set('ammo-'+id,droppedAmmo(id))
   r.supply=models.get('ammo-'+id).clone();r.loot.add(r.supply)
  }
  const age=t-(e.disarmedAt??-1),u=at.motion?clamp(age/.49):1
  r.supply.visible=!at.motion&&!at.exchanged&&age>.19&&dist(at,p)<12&&
   (at.gun.mag+at.gun.reserve+(at.gun.left||0)>0||!!at.gun.herkunft&&Object.values(at.gun.stock??{}).some(Boolean))
  if(r.supply.visible){
   const q=clamp((age-.19)/.43)
   r.supply.position.set((id==='lmg'?.32:.216)*q,-.043+.26*Math.sin(q*Math.PI),.082*q)
   r.supply.rotation.set(0,-.45*q,(1-q)*2.1)
  }
  r.loot.position.set(at.x,at.y,at.z)
  r.loot.rotation.set(.91*(1-u),at.yaw??e.id*1.753,.34*(1-u),'YXZ')
 }
 const rigs=[],pool=[],ted=cat(scene,images),van=delivery(scene,images)
 const lara=person(joint(scene,85,5,27.52),'lara',images)
 lara.root.name='Lara';lara.root.rotation.y=Math.PI
 // Roter Abdeckstreifen mit Stahleinlage. Der Zeiger berührt die
 // entscheidende Buchungszeile im Kontaktbogen.
 const marker=joint(scene);marker.name='Laras Rotstift'
 shape(marker,red,0,0,0,.024,.81,.026,2)
 shape(marker,brass,0,.363,0,.029,.084,.029,2)
 shape(marker,paper,0,.447,0,.021,.089,.023,3)
 shape(marker,red,0,.487,0,.014,.026,.014)
 shape(marker,ink,0,-.418,0,.033,.171,.028)
 bake(marker)
 const spiegel=labGlass(scene),abbilder=joint(scene)
 abbilder.name='Leuchttisch – anwesende Personen'
 function spiegelbild(s){
  abbilder.visible=false
  const p=s.p
  if(s.op||s.practice||p.z>=26.51||p.z<19||p.x<81||p.x>94||Math.abs(p.y-5)>1)return
  abbilder.visible=true
  const auge=eyes(p)
  let n=0
  for(const e of s.enemies){
   const rig=rigs[e.id]
   if(!rig.root.visible||Math.abs(e.y-5)>.65||e.z>26.49||dist(p,e)>13)continue
   const b=eyes(e),u=(26.64-auge.z)/(53.28-b.z-auge.z)
   const glas={x:auge.x+(b.x-auge.x)*u,y:auge.y+(b.y-auge.y)*u,z:26.64}
   if(Math.abs(glas.x-85)>1.8||!clear(s,b,glas,.14)||!smokeFree(s,b,glas))continue
   rig.root.updateWorldMatrix(true,true)
   rig.root.traverseVisible(o=>{
    if(!o.isMesh||!o.geometry.attributes.color)return
    let kopie=abbilder.children[n++]
    if(!kopie){
     kopie=new T.Mesh(o.geometry,spiegel);kopie.frustumCulled=false
     kopie.matrixAutoUpdate=false;abbilder.add(kopie)
    }
    kopie.visible=true;kopie.geometry=o.geometry;kopie.matrix.copy(o.matrixWorld)
    kopie.matrixWorldNeedsUpdate=true
   })
  }
  for(;n<abbilder.children.length;n++)abbilder.children[n].visible=false
 }
 const shadowDisk=new T.CircleGeometry(.47,12)
 const shadowMat=new T.MeshBasicMaterial({color:0x080808,transparent:true,opacity:.51,depthWrite:false})
 function shadow(r){
  const m=joint(r.root);m.add(new T.Mesh(shadowDisk,shadowMat))
  m.rotation.x=-Math.PI/2;m.position.y=.019;m.scale.y=.65;r.shadow=m
 }
 shadow(lara);shadow(ted)
 // Gleicher Platz im Pool, aber z. B. eine neue Wache im Übungshof.
 function assign(r,e,s){
  r.actor=e
  grundpose(r,true)
  if(r.second)r.second.loot.visible=false
  ankleiden(r,e,s)
  setAppearance(r,profileFor(e,s))
  heldModel(r,e.rearm?gunProfile(e.rearm.gun.id):r.job)
  if(r.helmetScar){
   r.helmetScar.visible=e.helmetHit!=null
   r.vestScar.visible=e.vestHit!=null
  }
  if(r.belt)r.belt.visible=!e.beltBroken
  if(r.visor)r.visor.visible=e.visor>0
  if(r.plates)for(const panel of r.plates)panel.visible=e.rallyAt==null
  for(const part of r.limbs)part.arm.visible=part.leg.visible=true
 }
 // Die Besetzung kann sich ändern. Je Wachtentyp nur die grösste benötigte Anzahl aufbauen.
 function select(s){
  for(const r of pool){
   r.assigned=false;r.actor=null;r.root.visible=r.loot.visible=false
   if(r.second)r.second.loot.visible=false
  }
  rigs.length=0
  for(const e of s.enemies){
   const job=duty(e,s),lead=rank(e,s),task=role(e,s)||null,grade=s.probe53?e.visor>0?'laborVisier':e.vest>0?'laborWeste':null:lead?lead.leader?'leader':'elite':null
   let rig=pool.find(r=>!r.assigned&&r.role===e.kind&&r.job===job&&r.grade===grade&&r.task===task)
   if(!rig){
    rig=person(joint(stage),e.kind,images,job,grade,task);rig.role=e.kind;rig.loot=joint(stage);rig.loot.name='Beutewaffe';shadow(rig)
    if(e.kind!=='boss')montiere(rig,shape,bake)
    pool.push(rig)
   }
   const art=s.sw?e.sw.gerät:!s.duel&&!s.practice&&auftrag(s,e)?.[3]
   if(rig.griff?.art!==art){
    if(rig.griff)rig.griff.werk.removeFromParent()
    rig.griff=handgriff(rig,art)
   }
   assign(rig,e,s)
   rig.root.name=lead?.name||job?.name||e.kind;rig.assigned=true;rigs.push(rig)
  }
 }
 select(s)
 // Eigene Trupps teilen sich die Bewegungs- und Waffenanimationen mit
 // den Wachen. Getrennter Pool, damit Zielerfassung und Beute rein
 // gegnerisch bleiben, auch nach dem Wechsel in eine Kampagnenmission.
 const truppPool=[]
 function verbuendete(s,kamera,ir,options){
  for(const r of truppPool){r.root.visible=r.drohne.visible=false;r.vergeben=false}
  for(const e of s.hof?.soldaten87||[]){
   if(e.fahrzeug88&&s.t-e.einstieg88>.64)continue
   if(kamera){
    umkreis.center.set(e.x,e.y+1.3,e.z)
    if(!bildfeld.intersectsSphere(umkreis))continue
   }
   const job=duty(e,s)
   let r=truppPool.find(q=>!q.vergeben&&q.job===job&&q.rolle===e.rolle&&q.leitung===(e.dienst==='wache'&&!e.slot))
   if(!r){
    r=person(joint(stage),'guard',images,job)
    r.rolle=e.rolle;r.leitung=e.dienst==='wache'&&!e.slot;r.loot=joint(stage);shadow(r);montiere(r,shape,bake)
    const kennung=joint(r.root,0,2.19),farbe=e.rolle==='sanitaet'?0xffffff:0x39ffd4
    const med=e.rolle==='sanitaet',schwer=e.rolle==='panzer'||e.rolle==='flugabwehr'
    const funk=['fuehrung','funker','aufklaerer'].includes(e.rolle)
    if(funk){
     shape(r.body,0x263530,-.18,.77,-.33,.02,.9,.02)
     shape(r.body,0xe4ad46,-.18,1.21,-.33,.033,.055,.033)
     shape(r.helm,e.rolle==='fuehrung'?0xffc460:0x263036,0,.025,.015,.44,.082,.26)
    }
    if(e.rolle==='schwer'||e.rolle==='besatzung'){
     shape(r.helm,0x243640,0,.013,.16,.37,.147,.073)
     for(const j of r.limbs)shape(j.arm,0x1b5352,0,.006,0,.21,.24,.27)
    }
    if(e.rolle==='grenadier'||e.rolle==='versorgung')for(let a=0;a<4;a++)
     shape(r.body,e.rolle==='grenadier'?0xae8b4e:0x78815c,-.156+.102*a,.26,.15,.079,.21,.098)
    r.schluessel=joint(r.limbs[0].elbow,0,-.24,.09)
    shape(r.schluessel,0xa7b6b8,0,0,.1,.047,.036,.33)
    for(const j of [-1,1])shape(r.schluessel,0xdbe3da,j*.038,0,.27,.036,.047,.095)
    r.seil=joint(r.root,0,1.82,-.15)
    shape(r.seil,0x283334,0,6,0,.027,12,.027)
    for(const j of r.limbs)shape(j.arm,0x04e0bf,0,-.135,0,.184,.095,.217)
    shape(r.body,0x08665f,0,.34,-.236,.42,.49,.21)
    shape(r.body,farbe,0,.4,-.351,.34,.069,.038)
    shape(r.body,0x1c2e38,0,.26,-.357,.26,.13,.046)
    if(schwer){
     shape(r.body,0x55613e,.19,.44,-.38,.146,1.1,.146,0,0,0,-.31)
     shape(r.body,0x15272d,.356,.96,-.38,.18,.14,.18,0,0,0,-.31)
    }
    if(med)shape(r.body,farbe,0,.4,-.352,.067,.29,.038)
    if(e.dienst==='wache'&&!e.slot)shape(r.helm,0xffbd40,0,.122,.162,.17,.057,.04)
    for(const j of [-1,1])shape(kennung,farbe,.085*j,0,0,.23,.058,.069,0,0,0,j*.64)
    r.kennung=kennung
    r.drohne=joint(stage)
    if(e.rolle==='drohne'){
     shape(r.drohne,0x264444,0,0,0,.39,.16,.37)
     for(const j of [-1,1])for(const a of [-1,1]){
      shape(r.drohne,0x09e7ad,.18*j,0,.18*a,.36,.045,.07,0,0,-a*j*.785)
      shape(r.drohne,0x1b3233,.32*j,.06,.32*a,.36,.04,.36,1)
     }
     bake(r.drohne)
    }
    bake(r.root);truppPool.push(r)
   }
   r.vergeben=true;r.root.visible=true;r.loot.visible=false
   if(r.root.userData.ir)waermePerson(r.root,false)
   if(e!==r.actor)assign(r,e,s)
   setAppearance(r,r.profile,detailFor(r,e,options.camera,options.viewHeight))
   pose(r,e,s.t,null,null,null,e.gang?.schulter||0,s,options)
   const unten=e.hp?e.deckung88||0:0
   const einstieg=e.fahrzeug88?clamp((s.t-e.einstieg88)/.64):e.aus88!=null?1-clamp((s.t-e.aus88)/.64):0
   const abseilen=e.seil88!=null?1-clamp((s.t-e.seil88)/1.1):0
   r.seil.visible=abseilen>0
   r.schluessel.visible=!!e.hp&&e.werkzeug88>s.t
   if(r.schluessel.visible){
    r.weapon.visible=false
    r.limbs[0].arm.rotation.x=1.17+.36*Math.sin(14*s.t)
    r.schluessel.rotation.y=Math.sin(14*s.t)*.6
   }
   if(e.trage88){
    r.weapon.visible=false;r.body.rotation.x+=.31
    for(const {arm,elbow} of r.limbs){arm.rotation.x=1.13;elbow.rotation.x=.95}
   }
   if(e.getragen88>s.t&&!e.hp){
    r.root.rotation.set(0,Math.PI-e.yaw,Math.PI*.48,'YXZ')
    r.root.position.y+=1.21;r.root.translateY(-.85);r.shadow.visible=false
   }
   if(unten||einstieg||abseilen){
    const kriechen=e.rolle==='schuetze'&&e.state==='combat'&&!e.walk?unten:0
    const knien=unten-kriechen
    r.body.position.y-=.3*knien
    r.body.rotation.x+=.23*knien
    for(const {leg,knee,arm} of r.limbs){
     leg.position.y-=.3*knien;leg.rotation.x-=.92*knien+.69*abseilen;knee.rotation.x+=1.8*knien+.94*abseilen
     if(abseilen)arm.rotation.x=2.47
    }
    r.root.position.y+=abseilen*8+Math.sin(Math.PI*einstieg)*.62+.2*kriechen
    if(kriechen){r.root.rotateX(kriechen*1.4);r.root.translateY(-.82*kriechen);r.head.rotation.x-=1.05*kriechen}
    if(einstieg)r.root.translateZ(1.68*(1-einstieg))
    if(abseilen||kriechen||einstieg)r.shadow.visible=false
   }
   r.kennung.position.y=e.hp?2.18:.8
   r.kennung.scale.setScalar(e.befordert88!=null&&s.t-e.befordert88<1?1.6:1)
   r.kennung.rotation.y=options.camera?Math.atan2(options.camera.position.x-e.x,options.camera.position.z-e.z)-r.root.rotation.y:0
   if(e.rolle==='drohne'&&e.hp){
    r.drohne.visible=true;r.drohne.position.set(e.x,e.y+4.96+(options.motion?0:.08*Math.sin(s.t*3)),e.z)
    r.drohne.rotation.y=-e.yaw
   }
   if(ir)waermePerson(r.root,true,e,s.t)
  }
 }

 const spritzer=spritzBild52(stage,1024)
 const eigeneWaffen=bodenwaffen142(stage,spritzer)
 function update(s,dt,options={}){
  spritzer.start()
  const {t,flags:f,p}=s
  const infrarot=waermeSicht(s,options.camera)||kombi53(s)
  const farbe=!infrarot&&(options.gore==='extreme'||options.gore==='uncut')
  eigeneWaffen(s,farbe&&options)
  const auge=infrarot&&s.sw?.seat!=='ac'?(s.hof?.luft?options.camera?.position:eyes(p)):null
  const viele=s.probe53&&s.enemies.length>=20
  const kamera=options.spielansicht&&(s.sw||s.hof||viele)&&options.camera
  if(kamera)bildfeld.setFromProjectionMatrix(projektion.multiplyMatrices(kamera.projectionMatrix,kamera.matrixWorldInverse))
  if(s.hof?.soldaten87?.length||truppPool.length)verbuendete(s,kamera,infrarot,options)
  for(const e of s.enemies){
   const r=rigs[e.id]
   if(r.root.userData.ir)waermePerson(r.root,false)
   if(r.actor!==e)assign(r,e,s)
   // Beide Beutewaffen sind eigenständige Szenengruppen ausserhalb von root.
   if(e.board&&!deployed(s,e)||s.hof&&e.abgerechnet&&t-e.aus>3){
    r.root.visible=r.loot.visible=false
    if(r.second)r.second.loot.visible=false
    if(r.lamp)r.lamp.visible=false
    if(r.shadow)r.shadow.visible=false
    continue
   }
   floorWeapon(r,e,p,t,s.w)
   if(farbe&&r.loot.visible)spritzer.ablage(r.loot.children[0],e.drop,s,options)
   if(e.sideDrop){
    r.second??={loot:joint(stage)}
    r.second.loot.name='Abgelegte Seitenwaffe'
    floorWeapon(r.second,e,p,t,s.w,e.sideDrop)
    if(farbe&&r.second.loot.visible)spritzer.ablage(r.second.loot.children[0],e.sideDrop,s,options)
   }else if(r.second)r.second.loot.visible=false
   r.root.visible=!options.versteckt51?.has(e)&&!e.drillAbsent&&!e.escaped&&deployed(s,e)&&(!e.verschüttet||s.mode==='crane'&&s.kranZeit-e.quetschZeit<.114)
   // Im einzelnen Kampagnenbild ausserhalb des Sichtkegels keine
   // Uniformen und Arme nachführen. Der Welttakt berechnet dort weiter
   // beide Stützpunkte. Lampenkegel und lose Teile können ins Bild ragen.
   if(kamera&&r.root.visible&&(e.gang||viele&&!e.zeug51?.length&&!e.burn)&&!r.lamp&&!e.parts&&!e.bodyFall&&!e.helmAb){
    umkreis.center.set(e.x,e.y+.9,e.z)
    r.root.visible=bildfeld.intersectsSphere(umkreis)
   }
   if(r.root.visible){
    setAppearance(r,r.profile,detailFor(r,e,options.camera,options.viewHeight))
    pose(r,e,t,e.fetch&&s.enemies[e.fetch.from]?.drop,s.enemies[e.assisting],f.bossDead?s.victoryAt+5:null,e.gang?.schulter??followTurn(e,t),s,options);aimLight(r,s)
    if(infrarot){
     // Wände und teilweise Deckung schneidet der Tiefenpuffer pro Pixel.
     // Rauch und Gas besitzen keine geschlossene Oberfläche.
     const ziel=auge&&eyes(e)
     if(!auge||smokeFree(s,auge,ziel)&&gasClear(s,auge,ziel))waermePerson(r.root,true,e,t)
    }
    if(e.verschüttet){
     const u=clamp((s.kranZeit-e.quetschZeit)/.114)
     r.root.scale.y=1-u*.96;r.root.position.y=e.y-.08*u
    }else if(s.mode==='crane'&&s.kranZeit>.22&&s.kranZeit<1.65&&e.hp&&dist(e,{x:s.rules?.includes('friedlich')?42:48,z:73.7})<9){
     r.head.rotation.x-=.67*clamp((s.kranZeit-.22)/.23)
    }
    // Dieselbe Scheibe folgt der Bodenhöhe. Auf dem Laufsteg wirft sie
    // keinen zweiten Schatten auf die darunterliegende Etage.
    const sh=r.shadow,d=dist(p,e)
    if(sh){
     const y=floorAt(e.x,e.z,e.y,s),height=e.y-y
     sh.visible=height<.42&&!e.vy&&!e.bodyFall?.air&&d<(options.low||options.mobile?17:34)
     if(sh.visible){
      sh.scale.x*=1-.43*clamp(height/.42)
      const flash=!options.flash&&!options.low&&!options.mobile&&s.enemies.some(q=>q.shotAt>t-.096&&Math.abs(q.y-e.y)<1.4&&dist(q,e)<5)
      sh.scale.y*=flash?1.22:1
     }
    }
    if(!infrarot&&(options.gore==='extreme'||options.gore==='uncut')&&d<18)spritzer.figur(r,e,s,options)
    if(e.kind==='boss'&&f.crushed&&t-e.dead>.25)r.root.visible=false
   }
  }
  spritzer.ende()
  spiegelbild(s)
  if(s.op||s.hof)return
  const car=truck(s)
  const expressRoute=!!f.tour
  van.root.position.set(car.x,0,car.z);van.root.rotation.y=car.angle
  van.door.rotation.y=s.stage<4?clamp(1-(t-s.vanAt)*1.95)*.83:0
  const age=f.started?t-s.printAt:-20,load=smooth((age-2.7)/.57)*(1-smooth((age-6.17)/(DEPART_AT-6.17)))
  van.hatch.position.z=-1.43+load*1.731
  van.shutter.scale.y=1-load*.937
  van.column.rotation.z=-car.steer*1.7
  const driver=van.diana,reverse=car.speed<0?1:0
  const ticket=expressRoute?smooth((age-4.31)/.57)*(1-smooth((age-5.96)/.46)):0
  const count=clamp((age-4.77)/.32,0,4.94),nod=Math.sin(Math.PI*(count%1))*(age<6.33?1:0)
  const glance=smooth((age-3.99)/.46)*(1-smooth((age-6.06)/.46))
  const signal=Math.max(smooth((age-4.22)/.58)*(1-smooth((age-6.04)/.53)),
    smooth((age-DEPART_AT-3.7)/.43)*(1-smooth((age-DEPART_AT-5.8)/.57)))
  driver.body.rotation.set(.04+.08*Math.abs(car.steer),-.67*reverse-.571*signal-.394*glance,-.21*reverse+.191*signal)
  driver.head.rotation.set(.021+.063*Math.sin(12*t)*signal-.244*glance+.208*nod+.112*ticket*Math.sin((age-4.67)*8),
   -.81*reverse-.911*signal-.36*glance-.15+.12*Math.sin(t*1.43),.092*Math.sin(t*2.42)+.155*signal)
  driver.body.position.x=-.149*signal
  if(ticket){
   driver.head.getWorldPosition(contact)
   const glanceOut=clamp(angle(Math.atan2(p.x-contact.x,p.z-contact.z)-car.angle),-1.66,-.63)
   driver.head.rotation.y+=(glanceOut-driver.body.rotation.y-driver.head.rotation.y)*ticket
  }
  driver.express(t,driver.head.rotation.y,reverse&&t-s.vanAt<2.9||signal>.67)
  for(const l of driver.limbs){
   contact.set(.184*l.side,.115,-.018);van.column.localToWorld(contact)
   reach(driver,l,contact.x,contact.y,contact.z)
   if(l.side<0){
    reach(driver,l,-.843,.762+.101*nod,-.268+.292*ticket+.046*Math.sin(5*t),signal,false)
    l.wrist.rotation.set(.36*signal,-.33*glance,-.727*signal)
   }
  }
  van.route.visible=ticket>.01
  if(van.route.visible){
   driver.limbs[0].wrist.getWorldPosition(van.route.position)
   van.route.rotation.set(-.08-1.34*(1-ticket),car.angle-Math.PI/2,.27*Math.cos(age*7.6),'YXZ')
  }
  const drive=s.stage<3?0:smooth((t-(s.officeAt??t-20))/13.6)
  const travel=(s.armory===5&&!s.practice?25.8:15)*car.turn-(72+7.5*Math.PI)*drive-clamp(age-DEPART_AT,0,8.2)*11.71
  for(const w of van.wheels){w.wheel.rotation.x=travel*1.95;w.pivot.rotation.y=w.front?car.steer:0}
  van.reverseLamp.visible=car.speed<-.05
  van.lights.visible=Math.abs(car.speed)<1||car.speed<0&&car.turn>.8||car.speed>0&&age>DEPART_AT+7.58
  const lab=labPose(s),wave=s.stage===2&&!f.blind&&p.x>39&&p.z<28
  lara.root.position.set(lab.x,5,lab.z);lara.root.rotation.y=lab.turn
  // Das signierte Blatt läuft unter der festen Schutzscheibe hindurch.
  // Lara bleibt hinter dem Tisch. Die Belichtung und die Entnahme der
  // Platte benutzen ihre eigenen Uhren, auch bei rascher Weitergabe.
  const writing=t-s.fotoAt<4.21?signing(s):null
  let running=laraWalk(lara,s)||lab.walking
  if(writing){
   const {walk,age}=writing
   lara.root.position.x-=2.105*walk
   lara.root.position.z-=.83*walk
   const turn=smooth(age/.31)-smooth((age-.59)/.43)
   const back=smooth((age-3.17)/.38)-smooth((age-3.89)/.32)
   const front=smooth((age-.59)/.43)-smooth((age-3.17)/.38)
   lara.root.rotation.y=-1.94*turn-Math.PI*front-(2*Math.PI-1.2)*back-2*Math.PI*smooth((age-3.89)/.32)
   running=turn+back>.02
  }
  const bend=Math.max(lab.push*.60,lab.mark*.682,(writing?.lean||0)*.536)+lab.grasp*.39*(writing?1-smooth(writing.age/.18):1)
  lara.body.position.set(0,.884-.146*bend,.411*bend)
  lara.body.rotation.x=bend
  const gaze=clamp(angle(Math.PI-face(lara.root.position,p)-lara.root.rotation.y),-.71,.71)
  lara.head.rotation.set(.108*Math.sin(lab.clock*1.67)-bend*.68+.271*lab.mark,gaze*(1-bend)+.41*lab.mark,.085-.13*lab.mark)
  if(writing){
   const nod=smooth((writing.age-2.58)/.23)*(1-smooth((writing.age-2.95)/.25))
   lara.head.rotation.x+=writing.lean*.35+.121*nod*Math.sin(9*(writing.age-2.64))
   lara.head.rotation.y+=writing.lean*.24
  }
  lara.express(lab.clock,gaze+lab.mark*.84,writing&&writing.age>2.55&&writing.age<3.26||wave&&f.warning||lab.push>.15||t-s.proofAt<2.52)
  for(const j of lara.limbs){
   const cycle=running?Math.sin(13*t)*j.side:0
   j.leg.rotation.x=cycle*.62;j.knee.rotation.x=running?.63*Math.max(0,Math.cos(13*t)*j.side):0
   j.arm.rotation.set(-.37-.43*cycle,0,j.side*.06)
   j.elbow.rotation.set(-.81+Math.sin(3*t)*.062,0,0)
   j.wrist.rotation.set(.23*bend,0,j.side*.11)
   reach(lara,j,85-j.side*.491,6.015,lab.labZ+.504,lab.push)
   reach(lara,j,lab.plateX+j.side*.186,6.083,lab.plateZ-.278,lab.grasp*(writing?1-smooth(writing.age/.18):1))
   if(writing&&j.side<0)reach(lara,j,86.665,6.064,26.824,writing.lean)
  }
  marker.visible=lab.mark>.01
  if(marker.visible){
   const hand=lara.limbs[1]
   reach(lara,hand,lab.penX-.073,6.142,26.415,lab.mark)
   hand.wrist.getWorldPosition(jointA)
   jointB.set(lab.penX,5.976,lab.labZ-.183).lerp(jointA,1-lab.mark)
   marker.position.lerpVectors(jointA,jointB,.5)
   direction.subVectors(jointB,jointA)
   marker.scale.y=Math.max(.001,direction.length())
   marker.quaternion.setFromUnitVectors(along,direction.normalize())
  }
  if(writing?.touch>.01){
   const hand=lara.limbs[1],{tip,touch,slide}=writing
   const [x,y,z]=desks.byline.pos
   jointB.set(x+.088+tip.x,y+.002,z+.873*slide+tip.z)
   reach(lara,hand,jointB.x+.049,y+.16,jointB.z+.293,touch)
   hand.wrist.getWorldPosition(jointA)
   jointB.lerp(jointA,1-touch)
   marker.visible=true
   marker.position.lerpVectors(jointA,jointB,.5)
   direction.subVectors(jointB,jointA)
   marker.scale.y=Math.max(.001,direction.length())
   marker.quaternion.setFromUnitVectors(along,direction.normalize())
  }
  if(wave){
   const hand=lara.limbs[0]
   reach(lara,hand,-.51+.154*Math.sin(t*7),1.014,.208,1,false)
   hand.wrist.rotation.z=.41*Math.cos(7*t)
  }
  if(f.pa&&!writing)reach(lara,lara.limbs[1],.218,.767,.134,1,false)
  const cat=tedPosition(s),curl=cat.curl||0,check=cat.check||0,duck=cat.crouch||0
  const jump=Math.sin((cat.jump||0)*Math.PI),walk=cat.gait||0,latch=cat.latch||0
  ted.root.visible=cat.visible
  ted.slip.visible=!!f.postTed&&cat.visible&&(t-s.tedAt>1.52||cat.returning)
  if(ted.slip.visible){
   const flutter=options.motion?0:Math.sin(13*t)*.19*(walk+.57*jump)
   const tuck=cat.returning&&f.list?smooth((t-s.tedReturnAt-1.91)/.39):0
   ted.slip.scale.set(1-.34*tuck,1-.79*tuck,1)
   ted.slip.rotation.set(-.32-.48*jump-.91*curl+flutter,-.21,.2*Math.sin(t*4)*walk)
  }
  ted.root.position.set(cat.x,cat.y,cat.z);ted.root.rotation.y=cat.yaw
  ted.root.scale.set(1-.07*duck,1-.283*curl-.264*duck,1-.24*curl)
  ted.head.position.set(.14*curl-.116*latch,.38-.11*curl-.052*check+.113*latch,.296-.17*curl+.026*jump-.081*latch)
  const look=.29*Math.sin(t*2.27)-(cat.duct?.38+.647*latch:0)
  ted.head.rotation.set(-.11+.11*Math.sin(t*3)+.45*check+.29*curl+.164*latch,
    look*(1-curl)-.43*check+1.32*curl,.12*Math.sin(t*2)-.31*curl-.24*check)
  ted.express(t,look,!!cat.duct&&latch>.84,curl)
  ted.tail.visible=curl<.62;ted.curl.visible=curl>.46
  ted.curl.rotation.y=(1-curl)*1.81
  ted.head.scale.set(1,1+.21*curl,1)
  ted.tail.rotation.x=Math.sin(t*3)*.18-1.49*curl-1.27*duck-1.1*jump-.51*latch
  ted.tail.rotation.z=.43*Math.sin(t*2)+curl*.64
  for(const {paw,sign} of ted.paws){
   const front=paw.position.z>0,right=sign>0&&front,hook=front&&!right?latch:0
   const stride=sign*Math.sin(t*22)*.69*walk
   paw.rotation.set(stride*(1-latch)+(front?-1.08:1.04)*jump+(right?-2.22*check:0)+.59*curl-2.06*hook,0,
    right?-.47*check:-.395*hook)
   paw.scale.y=1+.212*hook
  }
 }
 return {rigs,update,pose,select}
}

// Einzelne Dienstfigur für den offenen Einsatz. Die Karte verwaltet den
// Sichtbereich und den Pool, der Darsteller entspricht der Kampagne.
export function dienstfigur(stage,e,s,grade){
 const r=person(joint(stage),e.kind,{},duty(e,s),grade)
 montiere(r,shape,bake)
 let order
 function stellen(e,s,detail,options){
  if(order!==e.id){
   grundpose(r,true)
   ankleiden(r,e,{...s,sw:{n:6}})
   heldModel(r,r.job)
   order=e.id
  }
  setAppearance(r,profileFor(e,s),detail)
  if(r.visor)r.visor.visible=e.visor>0
  pose(r,e,s.t,null,null,null,0,s,options)
 }
 return {node:r.root,weapon:r.weapon,stellen,
  muzzle:()=>r.weapon.localToWorld(new T.Vector3(0,.018,.53))}
}

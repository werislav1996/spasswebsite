import {zubehoer142} from './arms-142.js'
import {zubehoer138} from './arms-138.js'
import {zubehoer136} from './arms-136.js'
import {zubehoer128} from './arms-128.js'
// Zubehör entsteht nur bei Bedarf und bleibt am jeweiligen Exemplar.
// Keine Geometrie im Renderpfad neu erzeugen, auch beim Zurückspulen.
import {group,bake,box,bevel,barrel,ring,rod,screw,PI,K,iron,steel,coal,nickel,brass,leather} from './arms-mesh.js'
import {faecher33,teile33,lupe33} from './werkstatt-zubehoer.js'
import {capacity} from './ausruestung.js'
import {modell100} from './arms-100-daten.js'
import {etui33} from './arms-etuis.js'
import {beschlag35,istWange} from './arms-beschlaege35.js'
import {form33} from './arms-zubehoer-form.js'
import {sortenanzeige} from './arms-sorten33.js'
import {anzeige35} from './arms-anzeigen35.js'
const gruen=0x8ae8be,orange=0xf6ae48,glas=0x447785,stoff=0x526044
const visiere=new Set(['lupe','punkt','bruecke','glas','nacht','muschel','kimme'])
const anzeigen=new Set(['fenster','salve','rohre','kammer','leuchte','warner','modus','marke'])
const heck=new Set(['platte','fuss'])
const seiten=[-1,1]
function optik(p,k){
 const breit=23
 // Der Fuss liegt am Gehäuse. Die Mittelachse bleibt auch bei Kimme
 // und Korn durchgängig, die Lupe schwenkt um den rechten Zapfen.
 for(const s of seiten){
  bevel(p,iron,s*breit,-15,0,6,35,33,2)
  screw(p,s*(breit+3),-9,0,2.2)
 }
 bevel(p,coal,0,-25,0,breit*2+6,9,48,3)
 if(k==='bruecke'){
  for(let j=-2;j<=2;j++)box(p,steel,0,-19,j*10,42,4,6)
 }else if(k==='kimme'){
  for(const s of seiten){
   bevel(p,K,11*s,-8,0,12,20,8,3)
   barrel(p,gruen,-3,5,2,2,11*s)
  }
  box(p,steel,0,-16,0,38,8,10)
 }else{
  const achse=p.scharnier=group(p,21,-13,0)
  const q=group(achse,-21,13,0)
  const r=k==='punkt'?11:18
  const d=k==='nacht'?73:k==='lupe'?52:k==='muschel'?22:9
  barrel(p,steel,-13,0,5,28,21)
  box(q,coal,18,-12,0,15,8,13,0,0,-.52)
  if(k==='punkt')box(q,iron,0,-17,0,8,16,11)
  for(const z of [-1,1])ring(q,iron,0,0,z*d*.5,r,3.2)
  for(let j=0;j<12;j++){
   const t=PI*j/6
   box(q,j%2?coal:iron,r*Math.sin(t),r*Math.cos(t),0,r*.56,4,d,0,0,-t)
  }
  ring(q,k==='nacht'?gruen:glas,0,0,d*.5+1,r-2,1.3)
  if(k==='nacht')bevel(q,stoff,-21,0,0,11,23,d*.71,4)
  if(k==='muschel')ring(q,K,0,0,14,20,5)
 }
}
function display(p,k){
 const zwei=k==='rohre'||k==='kammer'
 const spalten=zwei?2:1
 bevel(p,iron,0,0,0,17,32,62,4)
 bevel(p,K,-9,0,0,5,26,54,2)
 p.felder=[]
 for(let j=0;j<spalten;j++)for(let i=0;i<6;i++){
  const q=group(p,-12,zwei?5-j*10:0,i*8-20)
  box(q,k==='warner'?0xfb5433:j?orange:gruen,0,0,0,3,zwei?7:14,5)
  p.felder.push(q)
 }
 for(const s of seiten)screw(p,-10,s*10,27,2)
}
function bau(a,key,k){
 const {id,body}=a
 const p=group(id==='shield'?a.guard:body)
 p.name='Zubehör · '+(k==='hoch'?'Erhöhte Wange':teile33[id][key].label)
 if(a.neu?.serie142){zubehoer142(a,p,k);return bake(p)}
 if(a.neu?.serie138){zubehoer138(a,p,k);return bake(p)}
 if(a.neu?.serie136){zubehoer136(a,p,k);return bake(p)}
 if(a.neu?.serie128){zubehoer128(a,p,k);return bake(p)}
 if(beschlag35(a,p,key,k)||form33(a,p,k))return bake(p)
 if(k==='schirm'){
  // Die Blende sitzt direkt am drehbaren Kamerakopf.
  a.neu.gelenk.add(p)
  for(const s of seiten)bevel(p,coal,s*18,0,0,5,34,42,2)
  bevel(p,iron,0,17,0,41,6,46,2)
 }else if(k==='stab'){
  barrel(p,iron,0,0,9,138)
  barrel(p,coal,0,-61,16,31)
  for(const z of [-67,-61,-55])ring(p,brass,0,0,z,16,2)
 }else if(k==='ringe'){
  for(const s of seiten){
   ring(p,steel,0,s*304,-61,36,4,0,PI/2)
   for(const i of seiten)rod(p,coal,[0,s*270,-61],[i*12,s*247,-82],4)
  }
 }else if(k==='schutz'){
  const r=modell100[id].r
  barrel(p,iron,0,0,r+4,28)
  for(const j of [-11,11])ring(p,orange,0,0,j,r+5,3)
 }else if(k==='band'){
  bevel(p,iron,0,0,0,18,27,13,3)
  ring(p,leather,0,-21,0,15,3,0,PI/2)
 }else if(k==='scheide'){
  bevel(p,stoff,0,0,0,18,38,86,5)
  for(const z of [-32,30])box(p,leather,0,0,z,23,42,8)
 }else if(k==='manschette'){
  barrel(p,coal,0,0,22,28)
  ring(p,steel,0,0,-14,22,3)
 }else if(k==='bremse'){
  // Den Handschutz nach vorn neigen. Die Griffseite bleibt abgeschirmt.
  for(const x of seiten)rod(p,coal,[35*x,0,0],[45*x,44,-45],6)
  bevel(p,orange,0,39,-42,112,25,17,5,-.46)
 }else if(visiere.has(k)){
  optik(p,k)
  if(id==='g36c'&&k==='bruecke')bevel(p,iron,0,-35,0,34,17,39,3)
  // Tiefe Visierfüsse für hohe Tragebügel und seitlich versetzte Punkte.
  if(k==='punkt'||['piat','bren','lewis','chauchat','calico'].includes(id)){
   const versetzt=k==='punkt'
   const h=id==='piat'?67:54
   bevel(p,iron,versetzt?20:0,-h/2-17,0,versetzt?56:27,h,24,4)
  }
 }
 else if(anzeigen.has(k)){
  p.pose33=anzeige35(a,p,k)??sortenanzeige(a,p,k)
  if(!p.pose33)display(p,k)
  if(id==='gatling')bevel(p,steel,12,0,0,24,27,33,3)
 }
 else if(k==='etui'||k==='tasche'){
  p.vorrat33=etui33(p,id,k)
 }else if(k==='stuetze'||k==='fuss'){
  bevel(p,iron,0,0,0,37,16,29,3)
  p.stuetzen=[]
  for(const s of seiten){
   const q=group(p,s*13,0,0)
   rod(q,iron,[0,0,0],[24*s,-88,0],6)
   bevel(q,coal,24*s,-88,0,21,12,25,4)
   p.stuetzen.push(q)
  }
 }else if(k==='steg'||k==='huelle'){
  const l=k==='steg'?103:73,c=k==='huelle'?stoff:coal
  bevel(p,c,0,0,0,44,22,l,5)
  for(const s of seiten)for(let j=-2;j<=2;j++)box(p,iron,21*s,6,j*l*.18,6,25,7)
  if(k==='huelle')for(const i of seiten)ring(p,stoff,0,16,25*i,21,4)
 }else if(k==='blende'){
  bevel(p,coal,0,0,0,261,23,48,5)
  box(p,steel,0,7,-21,233,4,6)
 }else if(k==='schlaufe'||k==='oese'){
  const n=k==='oese'?12:35
  bevel(p,iron,0,0,0,29,16,15,4)
  ring(p,leather,0,-n,0,n,4,0,PI/2,0)
 }else if(k==='schaft'||k==='platte'){
  const l=k==='schaft'?172:34
  for(const s of seiten)rod(p,iron,[11*s,0,-8],[16*s,-11,l],6)
  bevel(p,coal,0,-16,l,44,92,21,7)
  for(let i=-3;i<=3;i++)box(p,K,0,-16+i*10,l+10,39,5,5)
 }
 return bake(p)
}
function stand(g,k,n){
 if(k==='salve')return [Math.floor(n/3)/Math.floor(capacity(g)/3)]
 if(k==='modus')return [(g.alt||g.fireMode==='auto'||g.ksg?.aktiv)?1:.33]
 if(k==='warner')return [n<=capacity(g)*.2?1:0]
 if(k==='leuchte')return [(g.id==='tkb059'?n>=3:g.reserve)?1:.17]
 if(k==='marke')return [g.zweitMag!=null?g.zweitMag/30:g.magazine==='standard'?.5:1]
 if(k==='kammer')return [n/capacity(g),g.id==='lemat'?g.schrot:1-n/capacity(g)]
 if(k==='rohre'){
  const max=capacity(g)/2
  return [Math.ceil(n/2)/max,Math.floor(n/2)/max]
 }
 return [n/capacity(g)]
}
export function zubehoerBild(a,g,w,v){
 const {id,height:y,points,front}=a
 if(!teile33[id])return
 const sz=modell100[id]?.w??(front>400?56:39)
 const radius=Math.min(46,sz*.5),hinten=Math.max(0,a.schaftEnde||0)
 const inspektion=v.weight*Math.sin(v.u*PI)
 const m=v.view.install
 for(const key of faecher33){
  const k=g[key]??'none',anker=points[key],vorher=a[key+'Aktiv']
  if(vorher)vorher.visible=false
  anker.position.set(-radius,0,-Math.min(front*.34,120))
  if(k==='none')continue
  const lager=a.lager33??={}
  const p=a[key+'Aktiv']=lager[k]??=bau(a,key,k)
  p.visible=true
  p.rotation.set(0,0,0)
  if(p.pose33)p.pose33(g,v,inspektion)
  else if(id==='shield')p.position.set(k==='blende'?0:-107,k==='blende'?166:-72,19)
  else if(visiere.has(k)){
   const x=k==='punkt'?-radius-9:0,z=points.optic.position.z||-front*.29
   const versatz=id==='lewis'?-43:k==='lupe'||k==='muschel'?38:k==='kimme'?-25:k==='nacht'?-48:0
   p.position.set(x,(a.sight||y+50)-10,z+versatz)
   if(id==='lewis'&&k==='punkt')p.position.y-=9
   // Links neben dem Obermagazin liegen bereits Kimme und Korn.
   if(id==='bren'&&k==='punkt')p.position.y=a.ironY-32
   if(p.scharnier){
    const auf=k==='lupe'?lupe33(g)&&g.zoom:!g.akimbo
    p.scharnier.rotation.z=auf?0:1.72
   }
  }else if(anzeigen.has(k)){
   const daneben=key==='beschlag'&&anzeigen.has(g.zubehoer)
   const z=-Math.min(front*.39,115)
   p.position.set(id==='gatling'?-91:-radius-1,y-13,z+(daneben?65:0))
   const anteile=stand(g,k,a.side<0?g.left:g.mag)
   for(const [i,q] of p.felder.entries())q.visible=i%6<Math.ceil(6*anteile[Math.floor(i/6)])
  }else if(heck.has(k)){
   const ende=hinten>65?hinten:47
   p.position.set(0,k==='platte'?-15:k==='fuss'?-44:-6,k==='platte'?ende-36:Math.max(9,ende-79))
   // Beim FAMAS ist das Heck Teil des Wechselgehäuses. Die Kappe
   // sitzt unmittelbar auf dem Abschluss, auch mit erhöhter Backe.
   if(id==='famas'&&k==='platte'){
    const z={kurzrahmen:217,langrahmen:276,modern29b:217,frei29b:217}[g.gehaeuse]??348
    p.position.z=z-31
   }
   if(g.geklappt&&a.schaftlager?.visible){
    p.position.copy(points.schaft.position)
    p.quaternion.copy(a.schulter[g.schaft].quaternion)
   }
  }else if(k==='schaft'){
   // Die Drahtführung sitzt an der C96 unterhalb des Griffkopfs.
   // Auch während des Einschiebens bleibt der Beschlag am Schaftende.
   const achse=a.schulter[g.schaft]?.position.y
   p.position.set(0,achse||-16,Math.max(0,hinten-31))
   if(id==='c96'&&g.schaft==='wood')p.position.z=260
  }
  else if(k==='steg'||k==='huelle'){
   const d=k==='huelle'?front-52:Math.min(front-46,Math.max(45,front*.61))
   p.position.set(0,y-(k==='huelle'?15:29),-d)
   if(id==='m14ebr'&&k==='steg')p.position.z=-205
  }else if(k==='stuetze')p.position.set(0,y-39,-front*.65)
  else if(k==='etui'||k==='tasche'){
   // An der C96 und am SAA sitzt das Licht vor der linken Griffschale.
   const rechts=id==='c96'?a.side>0:id==='saa'
   p.rotation.y=rechts?PI:0
   p.position.set((rechts?1:-1)*(radius+5),y-21,k==='etui'&&hinten>121?hinten-84:-Math.min(150,front*.42))
   if(id==='c96'&&hinten>121)p.position.set(29*a.side,-79,hinten-84)
   if(id==='gm94'&&k==='etui'&&g.schaft==='schlaufe106'){
    // Am linken Draht, im lokalen System des seitlichen Scharniers.
    const arm=a.schulter[g.schaft]
    p.position.set(-arm.position.x-30,-4,153).multiply(arm.scale).applyQuaternion(arm.quaternion).add(arm.position)
    p.quaternion.copy(arm.quaternion)
   }
  }else if(k==='schlaufe')p.position.set(0,y-32,-front*.54)
  else if(k==='oese')p.position.set(0,-102,36)
  if(a.neu?.spezial){
   if(anzeigen.has(k)){
    p.rotation.y=PI
    p.position.set(radius+2,id==='saw'?-19:0,id==='saw'?-124:-69)
   }else if(k==='schirm')p.position.set(0,-8,-268)
   else if(k==='ringe')p.position.set(0,0,0)
   else if(k==='stab')p.position.set(0,-22,-272)
   else if(k==='band'){
    if(id==='blade')p.position.set(0,y,63)
    else p.position.set(-18,y,-55)
    p.rotation.x=-PI/2
   }else if(k==='scheide'){
    p.position.set(-18,y-40,-94)
    p.rotation.x=-.095
   }
   else if(k==='manschette')p.position.set(0,y,-52)
   else if(k==='bremse')p.position.set(0,26,-196)
   else if(k==='schutz')p.position.set(0,y,-front+75)
  }
  p.vorrat33?.(g,v,inspektion)
  if(p.stuetzen)for(const q of p.stuetzen)q.rotation.x=-1.28*(1-(w.brace||inspektion))
  if(m&&m.before[key]!==m.after[key]&&!(istWange(m.before[key])&&istWange(m.after[key]))){
   const weg=Math.max(0,1-Math.abs(m.phase-.69)*4)
   p.position.x-=38*weg
   p.position.y-=29*weg
  }
  anker.position.copy(p.position)
 }
}

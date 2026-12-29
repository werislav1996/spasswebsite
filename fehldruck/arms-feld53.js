// Verschraubte Feldteile werden erst bei der ersten Montage gebaut.
// Alle Verschiebungen folgen der Waffe vor der Berechnung beider Hände.
import {PI,K,coal,iron,steel,brass,box,barrel,rod,ring,bevel,bake} from './arms-mesh.js'
import {teil} from './arms-serie.js'
import {mp43Abstand} from './arms-punkte.js'
import {seitlich53,stuetze53,hybrid53} from './umbau53.js'

const blau=0x304756,mint=0x58eed9
function bauen(a,b,key,name,zeichne,traeger=a.body){
 if(!a.satz53[key]&&b){
  const q=teil(traeger,name)
  zeichne(q,a.id)
  a.satz53[key]=bake(q)
 }
 const q=a.satz53[key]
 if(q)q.visible=!!b
 return b?q:null
}
function prisma(q){
 const f=teil(q,'Schrägmontage',57,57,-52)
 f.rotation.z=-PI/4
 rod(q,iron,[0,25,-52],[29,29,-52],8)
 rod(q,coal,[29,29,-52],[42,42,-52],8)
 bevel(f,iron,0,-19,0,51,9,28,4)
 box(f,coal,0,-13,0,38,4,18)
 for(const i of [-1,1])box(f,steel,i*18,1,-4,4,29,8)
 box(f,iron,0,15,-4,39,4,9)
 box(f,0xff6439,0,-10,10,6,2,3)
}
function messung(q,id){
 bevel(q,blau,0,0,0,30,34,75,5)
 barrel(q,K,0,35,9,7)
 barrel(q,mint,0,39,5,3)
 for(const i of [-1,1])box(q,steel,0,i*14,-30,28,5,6)
 box(q,iron,14,-7,0,18,12,38)
 if(id==='compound'){
  // Der schmale Mittelsteg sitzt weiter innen als eine Gewehrschiene.
  bevel(q,coal,25,-7,0,18,15,24,3)
  box(q,steel,27,-6,0,6,14,12)
 }
}
function spreizer(q,id){
 if(id==='double'){
  for(const s of [-1,1])spreizer(teil(q,'Formerring',s*16,0,0))
  return
 }
 for(const z of [6,12,18])ring(q,z===12?coal:steel,0,0,z,17,3.5)
 for(const i of [-1,1]){
  box(q,iron,0,i*17,14,24,9,26)
  box(q,brass,0,i*17,1,20,6,2)
 }
}
function stuetze(q){
 box(q,iron,0,0,0,58,14,18)
 // Sattel am Lauf, auch wenn der Vorderschaft vor der Klemme endet.
 bevel(q,coal,0,12,0,22,16,16,3)
 for(const z of [-5,5])ring(q,iron,0,27,z,12,3)
 for(const i of [-1,1])box(q,steel,i*10,11,0,4,9,8)
 for(const i of [-1,1]){
  const f=teil(q,'Teleskopstütze',i*24,0,0)
  barrel(f,brass,0,0,8,13)
  rod(f,coal,[0,0,0],[i*20,-92,0],8)
  const innen=teil(f,'Innenrohr')
  rod(innen,steel,[i*15,-69,0],[i*37,-170,0],5)
  bevel(innen,K,i*37,-170,0,26,13,26,4)
 }
}
export function poseFeld53(a,g,w,aim,front,t){
 const b=g.bau53
 if(!b&&!a.satz53)return
 a.satz53??={}
 const seit=g.optic!=='side'&&seitlich53(g)
 const q=bauen(a,seit,'seite','Seitenvisier 45°',prisma)
 if(q){
  const t0=Math.max(0,Math.min(1,(t-(w.optikAb??-1))/.185))
  const u=aim*t0*t0*(3-2*t0)
  a.body.rotation.z+=u*PI/4
  a.body.position.y+=(a.sight-57*Math.SQRT2)*u
  a.body.position.x+=a.sichtX*u
 }
 const mess=bauen(a,b?.mess||hybrid53(g),'mess','Entfernungsmesser',messung)
 if(mess)mess.position.set(-37,a.height+15,-136)
 const form=bauen(a,b?.form,'schrot','Schrotformer',spreizer,a.break||a.body)
 if(form){
  form.position.set(0,a.height,-front)
  const winkel=b.form===1?0:PI/2
  if(a.break){
   form.position.sub(a.break.position)
   for(const ring of form.children){
    ring.position.x=Math.sign(ring.position.x)*mp43Abstand(g.barrel)
    ring.rotation.z=winkel
   }
  }else form.rotation.z=winkel
 }
 const f=bauen(a,stuetze53(g)&&g.support!=='bipod','stativ','Kantenstütze',stuetze)
 if(f){
  f.position.set(0,a.height-27,-Math.max(124,Math.min(478,front*.73)))
  const u=w.stand53?w.brace||0:0
  // Zuerst unter dem Lauf nach unten schwenken, dann die Füsse spreizen.
  // So bleiben beide Lichtachsen auch während der Bewegung frei.
  const spreizen=Math.max(0,Math.min(1,(u-.46)/.54))
  const hub=66*(1-u)
  for(const bein of f.children)if(bein.isGroup){
   const seite=Math.sign(bein.position.x)
   bein.rotation.x=1.53*(1-u)
   bein.rotation.z=-seite*.276*(1-spreizen*spreizen*(3-2*spreizen))
   bein.children[0].position.set(-seite*hub*37/170,hub,0)
  }
 }
}

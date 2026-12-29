// Verschraubte Feldteile werden erst bei der ersten Montage gebaut.
// Alle Verschiebungen folgen der Waffe vor der Berechnung beider Hände.
import {PI,K,coal,iron,steel,brass,box,barrel,rod,ring,bevel,bake} from './arms-mesh.js'
import {teil} from './arms-serie.js'
import {seitlich53,stuetze53,hybrid53} from './umbau53.js'

const blau=0x304756,mint=0x58eed9
function bauen(a,b,key,name,zeichne){
 if(!a.satz53[key]&&b){
  const q=teil(a.body,name)
  zeichne(q)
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
function messung(q){
 bevel(q,blau,0,0,0,30,34,75,5)
 barrel(q,K,0,35,9,7)
 barrel(q,mint,0,39,5,3)
 for(const i of [-1,1])box(q,steel,0,i*14,-30,28,5,6)
 box(q,iron,14,-7,0,18,12,38)
}
function spreizer(q){
 ring(q,steel,0,0,0,17,20)
 ring(q,coal,0,0,7,18,4)
 for(const i of [-1,1]){
  box(q,iron,0,i*14,-15,37,6,25)
  box(q,brass,0,i*14,-28,20,4,2)
 }
}
function stuetze(q){
 box(q,iron,0,0,0,58,14,18)
 for(const i of [-1,1]){
  const f=teil(q,'Teleskopstütze',i*24,0,0)
  barrel(f,brass,0,0,8,13)
  rod(f,coal,[0,0,0],[i*25,-111,0],8)
  rod(f,steel,[i*15,-63,0],[i*37,-170,0],5)
  bevel(f,K,i*37,-170,0,29,13,26,4)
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
 const teil=bauen(a,b?.form,'schrot','Schrotformer',spreizer)
 if(teil){
  teil.position.set(0,a.height,-front+9)
  teil.rotation.z=b.form===1?0:PI/2
 }
 const f=bauen(a,stuetze53(g)&&g.support!=='bipod','stativ','Kantenstütze',stuetze)
 if(f){
  f.position.set(0,a.height-27,-Math.max(124,Math.min(478,front*.73)))
  const u=w.stand53?w.brace||0:0
  for(const bein of f.children)if(bein.isGroup)bein.rotation.x=1.53*(1-u)
 }
}

// Alle drei Fahrgestelle verwenden die Ortsmaterialien und den gleichen
// Meterraum wie das Fahrwerk. Das Laufband läuft geschlossen über beide Räder.
const PI=Math.PI,R=PI/2,B=0x15191a,K=0x282f30,S=0x515c5e,E=0x949b94,W=0xe8e8d2,
 gelb=0xffbc45,rot=0xc9432b,glas=0x3bb4ad
function gruppe(k,parent,x=0,y=0,z=0){
 const q=k.begin()
 parent.add(q);q.position.set(x,y,z)
 return q
}
function laufwerk(k,root,m,seite,farbe,bewegung){
 const {w,d}=m,{box:b,cyl:c}=k,x=seite*(w/2-.35)
 const laenge=d-1.18,r=.489,bogen=Math.PI*r,umlauf=2*(laenge+bogen)
 const zahl=Math.round(umlauf/.235),teilung=umlauf/zahl
 const band=gruppe(k,root,x,0,0)
 band.name=seite<0?'Kette links':'Kette rechts'
 // Pro Seite nur eine dynamische Instanzcharge. Stege und Gummipolster
 // werden auch auf dem oberen Rücklauf und in den Umlenkungen gezeichnet.
 for(let j=0;j<zahl;j++){
  b(0,.08,j*teilung-laenge/2,.666,.115,teilung*.935,j%4?S:0x384144,6)
  b(0,.022,j*teilung-laenge/2,.466,.042,teilung*.64,K)
 }
 k.end()
 const rollen=[],n=m.d>7?8:7
 for(let j=0;j<n;j++){
  const antrieb=!j||j===n-1,rad=antrieb?.431:.393,z=(j/(n-1)-.5)*laenge
  const teil=gruppe(k,root,x,.547,z)
  c(0,0,0,rad*2,.512,rad*2,B,6,0,0,R)
  c(seite*.255,0,0,rad*1.68,.062,rad*1.68,antrieb?K:farbe,0,0,0,R)
  c(seite*.296,0,0,rad*.79,.071,rad*.79,antrieb?E:S,6,0,0,R)
  for(let i=0;i<8;i++){
   const a=i*PI/4
   b(seite*.3,Math.sin(a)*rad*.625,Math.cos(a)*rad*.625,.032,.059,antrieb?.12:.055,i===0?W:antrieb?E:K,6,-a)
   if(antrieb)b(0,Math.sin(a)*rad,Math.cos(a)*rad,.473,.101,.089,S,6,-a)
  }
  k.end();rollen.push({teil,rad,z,antrieb})
 }
 const staub=gruppe(k,root,x,0,0)
 for(let i=0;i<6;i++)k.ell(Math.sin(i)*.26,i*.084,i*.28,.31+i*.126,.18+.08*i,.5+i*.149,0xb8986c,16)
 k.end()
 let tr,letzt,lose
 bewegung.push((v,s)=>{
  const a=v.antrieb,weg=(seite<0?a?.links:a?.rechts)??v.strecke??0
  const bewegt=v.id==='tank'?v.state==='fahrt':v.speed!==0
  const tempo=bewegt?((seite<0?a?.lastL:a?.lastR)??v.speed):0
  const nah=Math.hypot(s.p.x-v.x,s.p.z-v.z)<142
  band.visible=nah
  for(const {teil} of rollen)teil.visible=nah
  staub.visible=nah&&Math.abs(tempo)>.16&&!a?.hall&&v.x>77
  if(staub.visible){
   staub.position.z=Math.sign(tempo)*(laenge*.5+.18+Math.sin(weg*3.4)*.08)
   staub.scale.set(1,.32+Math.min(1,Math.abs(tempo)/11),Math.sign(tempo))
  }
  if(!nah)return
  for(const {teil,rad,z,antrieb} of rollen){
   teil.rotation.x=-weg/rad
   teil.position.y=.547+(antrieb?0:.14*(a?.hub||0)+.017*Math.sin(weg*1.44-z*1.29))
  }
  const mesh=band.children[0]
  const gerissen=!!(s.sw?.werk&&(v.antriebsausfall||v.ketteBis>s.t||!v.hp))
  if(!mesh?.isInstancedMesh||letzt===weg&&lose===gerissen)return
  letzt=weg;lose=gerissen;tr??=new globalThis.THREE.Object3D()
  for(let j=0;j<zahl;j++){
   let u=((weg+j*teilung)%umlauf+umlauf)%umlauf,t,y,z
   if(u<laenge){t=0;y=.069;z=u-laenge/2}
   else if(u<laenge+bogen){t=(u-laenge)/r;y=.069+r*(1-Math.cos(t));z=laenge/2+Math.sin(t)*r}
   else if(u<2*laenge+bogen){t=PI;y=.069+2*r;z=laenge*1.5+bogen-u}
   else{t=PI+(u-2*laenge-bogen)/r;y=.069+r*(1-Math.cos(t));z=-laenge/2+Math.sin(t)*r}
   const abwurf=gerissen&&u>laenge&&u<2*laenge+bogen
   if(abwurf){t=0;y=.08;z=laenge*.5-(u-laenge)}
   tr.rotation.x=-t
   tr.position.set(abwurf?seite*.56:0,y,z);tr.scale.set(.666,.105,teilung*.932)
   tr.updateMatrix();mesh.setMatrixAt(j*2,tr.matrix)
   tr.position.set(abwurf?seite*.56:0,y-.055*Math.cos(t),z+.055*Math.sin(t));tr.scale.set(.466,.027,teilung*.64)
   tr.updateMatrix();mesh.setMatrixAt(j*2+1,tr.matrix)
  }
  mesh.instanceMatrix.needsUpdate=true
  mesh.computeBoundingSphere()
 })
}
export function panzer(k,v,root,m,bewegung){
 const {box:b,cyl:c,wire,halo,sign}=k,{w,d,h}=m,apc=v.kind==='apc',eigen=v.id==='tank'
 const farbe=eigen?0x627c72:apc?0xa78a55:0x514e43,rand=eigen?0x40564b:apc?0x695739:0x302f2c
 const akzent=eigen?gelb:rot,front=-d/2,heck=d/2
 for(const seite of [-1,1]){
  const x=seite*(w/2-.35)
  b(x,.54,0,.445,.876,d-.84,B,6)
  b(x,1.113,0,.706,.116,d-.428,rand,6)
 }
 k.end()
 for(const seite of [-1,1])laufwerk(k,root,m,seite,farbe,bewegung)
 const wanne=gruppe(k,root)
 b(0,.908,.09,w-.73,1.03,d-.68,rand,6)
 b(0,1.412,.38,w-.359,.62,d-1.084,farbe)
 b(0,1.288,front+.71,w-.45,.38,1.51,farbe,0,-.44)
 b(0,.745,front+.434,w-.586,.26,.874,rand,6,.5)
 b(0,1.447,front+1.192,w-.323,.046,.129,E)
 for(const i of [-1,1]){
  const x=i*(w/2-.048)
  for(let j=0;j<7;j++){
   const z=(j-3)*(d-.67)/7
   b(x,1.216+(j%2)*.042,z,.115,.55,(d-.78)/7,j%3?farbe:rand,0,0,0,i*.13)
   for(const n of [-1,1])b(x+i*.054,1.416,z+n*.322,.065,.063,.068,E,6)
   if(j===1||j===4)b(x+i*.05,1.092,z,.031,.036,.413,E,6)
  }
  b(i*w*.361,1.412,front+.304,.469,.247,.294,K,6,-.42)
  b(i*w*.361,1.445,front+.148,.378,.105,.077,W,12,-.42)
  b(i*w*.352,1.26,heck-.11,.29,.124,.174,rot,12)
  for(const z of [front+.237,heck-.104])halo(i*w*.247,.879,z,.251,.251,.37,E,6)
  for(let j=0;j<15;j++)b(i*w*.31,1.739,1.14+j*.126,.318,.046,.063,j%4?K:E,6)
  wire(i*1.12,1.729,-1.58,i*1.12,1.729,1.547,.034,E)
  for(let j=0;j<6;j++)b(i*(w*.5-.287),1.58,-.866+j*.27,.417,.063,.122,j%2?S:E,6)
 }
 if(apc){
  b(0,1.815,.749,w-.534,.634,d*.59,farbe)
  for(const i of [-1,1]){
   b(i*(w/2-.236),1.868,.912,.074,.176,2.812,K)
   for(let j=0;j<4;j++)b(i*(w/2-.191),1.868,.022+j*.596,.037,.111,.404,glas,7)
   b(i*.534,1.43,heck-.013,.998,1.281,.101,rand,7)
  }
 }else{
  for(let j=0;j<13;j++)b(0,1.742,1.858+j*.106,w*.47,.062,.056,B,6)
 }
 k.end()
 const turm=gruppe(k,root,0,eigen?2.292:h-.18,-.23)
 const breite=w*(apc?.46:eigen?.718:.776),tiefe=apc?1.72:eigen?2.87:3.263
 c(0,apc?-.474:eigen?-.42:-.813,0,breite*.945,apc?.258:eigen?.357:.618,breite*.945,K,6)
 b(0,apc?-.22:eigen?.013:-.238,.086,breite,.773,tiefe,farbe)
 b(0,eigen?.04:-.235,-tiefe*.454,breite*.825,.631,.68,rand,0,-.236)
 for(const i of [-1,1]){
  const x=i*breite*.492
  b(x,eigen?0:-.22,.053,.172,.576,tiefe*.769,rand,0,0,0,i*.261)
  if(!eigen)for(let j=0;j<(apc?2:5);j++)b(x+i*.079,-.172,-tiefe*.303+j*.438,.178,.459,.391,farbe,7,0,-i*.082)
  if(eigen)sign('PZ · 17',x+i*.116,.045,.074,1.283,.374,i*R,W,rand)
  b(x+i*(eigen?.108:.189),eigen?.015:-.23,-tiefe*.31,.043,.43,.139,akzent,12)
  const oben=eigen?.454:.198
  c(i*breite*.244,oben,.455,.604,.107,.604,rand)
  c(i*breite*.244,oben+.062,.455,.486,.056,.486,farbe)
  b(i*breite*.244,oben+.108,.455,.114,.044,.31,K,6)
  wire(i*breite*.412,oben-.039,-.59,i*breite*.412,oben-.039,1.04,.024,E)
  b(i*breite*.311,oben,-.548,.306,.181,.287,B,6)
  b(i*breite*.311,oben+.021,-.696,.254,.094,.024,glas,12)
  for(let j=0;j<3;j++)c(x*.914,oben-.369,-tiefe*.403+j*.113,.118,.357,.118,K,6,-.58,0,-i*.592)
 }
 if(eigen)sign('PZ · 17',0,.038,tiefe*.5+.095,1.28,.364,0,W,rand)
 if(!apc)wire(-.794,.32,.97,-.832,1.441,1.085,.025,B)
 k.end()
 const lauf=gruppe(k,turm),radius=apc?.136:eigen?.233:.285,lang=apc?3.93:eigen?4.38:4.34
 b(0,0,-tiefe*.425,apc?.576:.961,.621,.655,K,6)
 c(0,0,-lang/2,radius,lang-.069,radius,S,6,R)
 for(const [z,gross] of [[-tiefe*.54,1.76],[-lang*.698,1.32],[-lang+.185,1.447]])c(0,0,z,radius*gross,.317,radius*gross,farbe,6,R)
 c(0,0,-lang+.018,radius*.846,.035,radius*.846,B,0,R)
 c(.353,.071,-1.76,.079,1.78,.079,B,0,R)
 k.end()
 const russ=gruppe(k,wanne)
 for(let j=0;j<7;j++)b((j-3)*.343,1.78,2.405+Math.sin(j)*.435,.442,.074,.78+(j%2)*.447,0x25231f,6)
 k.end()
 const glut=gruppe(k,wanne,0,1.723,2.376)
 for(let j=0;j<7;j++)b(0,0,(j-3)*.106,1.316,.011,.036,0xce662e,12)
 k.end()
 bewegung.push((q,s)=>{
  const a=q.antrieb
  wanne.position.y=a?.hub||0
  wanne.rotation.set(a?.nicken||0,0,a?.rollen||0)
  turm.position.y=(eigen?2.292:h-.18)+wanne.position.y
  turm.rotation.y=q.yaw-(q.turret??q.yaw)
  lauf.rotation.x=q.waffenausfall?-.155:q.pitch||0
  const stoss=Math.max(0,1-(s.t-(q.ausgeloest??-1))*4.8)
  lauf.position.z=Math.max(stoss,q.pull||0)*(apc?.131:.39)
  russ.visible=q.hp<q.maxHP*.61
  const hitze=q.hp>0?.24+.35*Math.min(1,Math.abs(q.speed)/6):Math.max(0,1-(s.t-q.hit)/15)
  glut.visible=hitze>.02;glut.scale.x=hitze;glut.scale.z=hitze
 })
}

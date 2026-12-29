// Die acht freien Entwürfe sitzen auf den Gelenken der Serienmodelle.
// Bewegliche Beschläge werden nur bei der ersten Auswahl einer Hand gebaut.
import {K,coal,iron,steel,nickel,brass,wood,leather,white,PI,
 group,bake,box,bevel,cyl,barrel,rod,screw,ring,streak,wear} from './arms-mesh.js'
import {wechselMarken} from './arms-zeit.js'
import {menge,behalten} from './arms-ladung.js'
import {pruefung63} from './arsenal63-profile.js'

const seiten=[-1,1],blau=0x28343e,hell=0xde9a58,nuss=0x884323
function teil(f,eltern,name,...ort){
 const p=group(eltern,...ort)
 p.name=name
 f.teile.push(p)
 return p
}
function maserung(p,x,y,z,l,h,grund,dunkel,licht){
 const s=Math.sign(x)
 bevel(p,grund,x,y,z,6,h,l,3)
 for(let i=0;i<8;i++){
  const mitte=y+(i-3.5)*h*.096
  streak(p,i%3?dunkel:licht,x+3.2*s,mitte,z+l*Math.sin(2*i)*.048,l*(.91-i*.054),h*.066,.036*Math.cos(i))
 }
}
function baikal(q,a,f){
 // Der Steg folgt mit der Laufgruppe auch einem kürzeren Lauf. Der Vorderschaft
 // und die beiden Auszieher bleiben dagegen am hinteren Ende des Laufpaars.
 bevel(q,iron,0,-3,-13,69,58,106,10)
 bevel(q,blau,0,-17,-66,64,32,57,6)
 bevel(q,coal,0,3,-59,66,43,15,7)
 cyl(q,nickel,0,-24,-147,10,74,0,0,PI/2)
 const steg=teil(f,a.lauf,'Feine Laufschiene')
 for(let i=0;i<15;i++)bevel(steg,iron,0,50,-i*29,8,7,6,2)
 box(steg,blau,0,54,-202,9,3,423)
 box(steg,brass,0,55.7,-202,1.6,.9,423)
 const vorn=teil(f,a.lauf.parent,'Sportvorderschaft')
 const backe=teil(f,a.schulter.walnut,'Helle Schaftbacke')
 const hebel=teil(f,a.release,'Daumenplatte')
 bevel(hebel,nickel,0,6,34,18,5,31,2)
 for(let i=0;i<6;i++)box(hebel,blau,0,9,22+i*4,15,2,2)
 f.zieher=[]
 for(const s of seiten){
  maserung(vorn,s*30,5,-159,207,31,hell,wood,0xc88641)
  maserung(backe,s*27,-31,154,116,73,hell,wood,0xc88641)
  maserung(backe,s*23,-20,61,100,39,0xc88641,nuss,hell)
  screw(backe,s*30,-32,197,4)
  bevel(q,nickel,s*34,-3,-11,6,36,81,3)
  bevel(q,blau,s*37,-3,-11,3,29,74,1)
  ring(q,brass,s*39,-3,-11,10,1.3,0,PI/2)
  for(const k of seiten){
   screw(q,s*39,-3,-11+k*30)
   for(let i=0;i<3;i++)box(q,nickel,s*39,-3,-11+k*(13+i*4),1,2,11,.7*k)
  }
  const e=teil(f,a.lauf.parent,'Auszieher '+(s<0?'links':'rechts'),s*16,31,34)
  f.zieher.push(e)
  box(e,nickel,0,-13,-9,13,5,26)
  box(e,brass,0,-11,3,9,3,3)
  ring(vorn,steel,s*16,31,35,13.8,1.2)
 }
}
function winchester(q,a,f){
 const p=teil(f,a.neu.hebel,'Lederwicklung am Bügel')
 // Konische Nähte und die beiden Kappen folgen dem Hebel bis zum Anschlag.
 for(const [y,z,b,c,n] of [[-72,35,-116,75,7],[-116,75,-111,146,9],[-111,146,-66,155,5]]){
  const ort=t=>[0,y+(b-y)*t,z+(c-z)*t]
  rod(p,leather,ort(0),ort(1),9.3)
  for(let i=0;i<n;i++){
   rod(p,i%3?wood:nuss,ort((i+.07)/n),ort((i+.9)/n),9.7)
   rod(p,0xc88641,ort((i+.06)/n),ort((i+.22)/n),10)
  }
 }
 for(const [y,z] of [[-72,35],[-116,75],[-111,146],[-66,155]])cyl(p,brass,0,y,z,7,21,0,0,PI/2)
 for(const s of seiten){
  bevel(q,blau,27*s,2,-71,5,49,220,2)
  for(const [y,z,l] of [[24,-71,197],[-18,-93,136],[18,-11,71],[9,-136,51]])
   streak(q,y<15?steel:nickel,29.8*s,y,z,l,3,.014)
  wear(q,29.8*s,8,-74,153,1887,iron,nickel)
  for(const z of [25,-68,-157])screw(q,30*s,-8,z,4.2)
 }
 f.sperre=teil(f,q,'Bügelsperre',0,-20,-69)
 for(const s of seiten){
  cyl(f.sperre,brass,s*30,0,0,6,5,0,0,PI/2)
  rod(f.sperre,steel,[s*31,0,0],[s*31,9,28],3.2)
 }
}
function nacht(q,a,f){
 const T=globalThis.THREE
 for(const s of seiten){
  for(const z of [-153,51]){
   rod(q,blau,[s*12,79,z],[s*23,21,z+12],7)
   screw(q,s*17,77,z,4)
  }
  bevel(q,iron,s*15,76,-51,7,16,192,3)
  box(q,nickel,s*18,80,-51,2,2,170)
  for(let i=0;i<8;i++)box(q,K,s*18,74,-88+i*11,3,10,6,-.21)
 }
 const licht=teil(f,a.leuchte,'Lampenschutz')
 barrel(licht,blau,0,9,19,39)
 ring(licht,nickel,0,0,-19,17.5,2)
 for(let i=0;i<7;i++)ring(licht,iron,0,0,-11+5*i,19.5,1.5)
 const s=-a.side
 f.taste=teil(f,a.leuchte,'Lichtschalter',s*14,0,55)
 cyl(f.taste,K,0,0,0,10,8,0,0,PI/2)
 cyl(f.taste,brass,s*5,0,0,7,4,0,0,PI/2)
 // Auslaufende Streuung mit zwei unterschiedlich weiten Öffnungswinkeln.
 // Der Kegel bleibt Teil der Leuchte, auch bei Kombimodul und linker Hand.
 const strahl=f.strahl=group(licht,0,0,-21)
 strahl.name='Lichtkegel'
 strahl.add(new T.Mesh(new T.CircleGeometry(12,24),new T.MeshBasicMaterial({color:0xfff6d7,side:T.DoubleSide})))
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:'varying float t; void main(){ t=uv.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader:'varying float t; void main(){ gl_FragColor=vec4(1.,.87,.56,.26*t*t); }'
 })
 for(const r of [44,105]){
  const kegel=new T.Mesh(new T.CylinderGeometry(12,r,510,32,1,true),material)
  kegel.rotation.x=PI/2
  kegel.position.z=-255
  strahl.add(kegel)
 }
}
function colt(q,a,f){
 const schlitten=teil(f,a.schlittenTeile.match,'Sportwangen')
 const schalen=teil(f,a.schalen.wood,'Gemaserte Griffschalen',0,-64,8)
 schalen.rotation.x=-.2
 const kimme=teil(f,a.mechanik,'Kontrastkimme')
 for(const s of seiten){
  bevel(schlitten,nickel,s*22,14,-62,4,23,178,2)
  box(schlitten,blau,s*24,8,-65,2,2,159)
  for(const von of [-146,-6])for(let i=0;i<6;i++)box(schlitten,iron,s*24,15,von+5*i,2,18,2.6,.22)
  maserung(schalen,s*22,0,0,34,64,nuss,0x4c281e,0xc6814e)
  for(const y of [-23,23])screw(schalen,s*25,y,0,3.5)
  box(kimme,white,s*7.8,39,26,2.7,11,2)
  box(kimme,white,s*12,33.8,26,11,2.5,2)
 }
 f.fang=teil(f,q,'Schlittenfang',-22,-4,-51)
 cyl(f.fang,steel,0,0,0,5,11,0,0,PI/2)
 bevel(f.fang,iron,0,0,16,6,7,32,2)
 for(let i=0;i<3;i++)box(f.fang,nickel,-4,0,21+i*4,5,6,2,.21)
}
function erma(q,a,f){
 const griff=teil(f,a.schalen.struktur,'Dunkle Bakelitschalen',0,-66,8)
 griff.rotation.x=-.3
 for(const s of seiten){
  bevel(griff,0x322725,s*20,-5,0,7,77,38,3)
  for(let i=0;i<11;i++)box(griff,0x4c3129,24*s,17-4.7*i,0,2,1.8,30,.08)
  for(const y of [25,-35])screw(griff,s*24,y,0,3)
  bevel(q,0x322725,23*s,-12,-62,7,22,161,3)
  streak(q,steel,s*26.8,-5,-74,102,1.5)
  screw(q,s*27,-13,-128)
 }
 const lager=teil(f,a.schulter.wire,'Blankes Schaftgelenk')
 for(const y of [-25,7]){
  cyl(lager,steel,0,y,0,12,7)
  cyl(lager,blau,0,y,0,12.3,3)
  ring(lager,nickel,0,y+3,0,10,1.2,PI/2)
 }
 for(const s of seiten)wear(lager,12.4*s,-24,0,13,40,steel,nickel)
 f.raste=teil(f,a.schulter.wire,'Rastbolzen')
 cyl(f.raste,nickel,0,11,0,7,9)
 box(f.raste,coal,0,16,0,3,2,9,0,.48)
}
function springfield(q,a,f){
 const schaft=teil(f,a.schulter.wood,'Schiessstandschaft')
 const clip=teil(f,a.neu.clip,'Clipkanten')
 for(const s of seiten){
  maserung(schaft,s*26,-38,163,134,63,nuss,0x4c281e,0xc6814e)
  maserung(q,s*26,-10,-88,221,33,nuss,0x4c281e,0xc6814e)
  maserung(q,s*26,-11,-311,212,24,nuss,0x4c281e,0xc6814e)
  for(const z of [-188,-18])screw(q,s*29,-9,z,4)
  bevel(q,blau,s*19,34,-122,8,8,86,2)
  box(q,steel,s*18,38,-122,2,2,79)
  for(const z of [-14,14])box(clip,nickel,s*16,0,z,3,46,3)
 }
 f.sperre=teil(f,q,'Clipverriegelung',-31,-4,-114)
 cyl(f.sperre,iron,0,0,0,6,8,0,0,PI/2)
 bevel(f.sperre,blau,-2,0,15,6,10,33,2)
 for(let i=0;i<4;i++)box(f.sperre,steel,-6,0,15+i*4,2,8,2,.14)
}
function sturm(q,a,f){
 const schieber=teil(f,a.slide,'Geprägte Verschlusskante')
 for(const s of seiten){
  bevel(q,0x394b58,s*29,3,-76,7,49,239,3)
  // Die schrägen Flanken fangen das Licht beim Drehen der Waffe.
  for(const [y,z,l] of [[21,-72,208],[-15,-28,101],[9,-51,131]]){
   bevel(q,blau,s*32,y,z,4,9,l,2)
   bevel(q,iron,s*33,y,z,6,7,l-5,3)
   streak(q,steel,s*36.1,y+1,z,l-8,1.9)
  }
  for(let j=0;j<6;j++){
   const z=-126-j*11
   box(q,blau,s*33,-4,z,6,28,7,-.19)
   rod(q,iron,[s*34,-15,z-2],[s*34,7,z+2],3.4)
  }
  for(const z of [24,-101,-184])screw(q,s*36,12,z,3.4)
  box(schieber,steel,s*35,23,-103,3,5,61)
 }
 f.hebel=teil(f,q,'Sicherungsflügel',-38,-5,-65)
 cyl(f.hebel,nickel,0,0,0,7,8,0,0,PI/2)
 bevel(f.hebel,blau,-1,0,14,5,8,33,2)
 for(let i=0;i<3;i++)box(f.hebel,steel,-4,0,20+i*4,3,8,2)
}
function rheinmetall(q,a,f){
 const deckel=teil(f,a.neu.deckel,'Zuführdeckel')
 const zufuhr=teil(f,a.neu.gurt,'Offene Gurtführung')
 for(const s of seiten){
  bevel(deckel,blau,s*36,10,116,11,21,159,4)
  for(let i=0;i<7;i++)box(deckel,steel,s*36,21,58+i*19,8,2,8)
  for(const z of [49,182])screw(deckel,s*42,10,z,4)
  rod(q,iron,[-29,24,-155+s*37],[-82,24,-155+s*37],5)
  rod(q,steel,[-82,24,-155+s*37],[-82,-19,-155+s*37],4)
 }
 f.marken=[]
 for(const [i,glied] of a.neu.glieder.entries()){
  const b=teil(f,glied,'Lasche '+(i+1))
  for(const z of [-12,12])barrel(b,blau,0,z,8,4)
  if(i<4)box(b,iron,-7.5,3,0,15,6,12)
  else if(i<10)box(b,iron,0,-8,0,7,16,11)
  const marke=group(b)
  marke.name='Gurtmarke'
  barrel(marke,brass,0,0,8.5,6)
  f.marken.push(marke)
 }
 // Der Schlepphebel bleibt an der Waffe. Der Gurt gleitet beim
 // Einlegen auf ihn zu und verschwindet beim Abnehmen des Kastens.
 f.klinke=teil(f,q,'Gurtklinke',-41,39,-191)
 cyl(f.klinke,steel,0,0,0,5,12,0,0,PI/2)
 bevel(f.klinke,iron,-6,0,19,10,7,45,2)
 box(f.klinke,nickel,-6,-4,38,11,8,6)
 for(const z of [-31,31])bevel(zufuhr,steel,-63,-9,z,37,4,4,1)
}
const formen={double:baikal,w1887:winchester,hs10:nacht,m1911:colt,mp40:erma,garand:springfield,stg44:sturm,mg34:rheinmetall}
export function baueFrei32(q,a){
 const f=a.frei32={teile:[]}
 q.userData.frei32=true
 formen[a.id](q,a,f)
 for(const p of f.teile)bake(p)
}

const ramp=(u,a,b)=>{const k=Math.min(1,Math.max(0,(u-a)/(b-a)));return k*k*(3-2*k)}
const hub=(u,a,b,c,d)=>ramp(u,a,b)*(1-ramp(u,c,d))
export function poseFrei32(a,g,v){
 const {id,neu,side,frei32:f,rahmenAktiv:q}=a
 const {age,mostRecent,view,test=0,rp}=v
 const m=view.install
 const wechsel=m&&m.before.gehaeuse!==m.after.gehaeuse
 const einbau=wechsel?m.after.gehaeuse==='frei32'?1-ramp(m.phase,.38,.69):ramp(m.phase,.12,.38):0
 const schlag=mostRecent&&!mostRecent.under?hub(age,0,.018,.026,.092):0
 const pruefen=Math.max(test,einbau)
 q.position.set(-side*21*einbau,9*einbau,22*einbau)
 q.rotation.z=-side*.083*einbau
 if(wechsel&&!g.akimbo&&!m.loadLeft&&m.before.magazine===m.after.magazine&&m.before.support===m.after.support)
  v.freiKontakt=hub(m.phase,.01,.15,.69,.88)
 // Bei diesen drei Kontrollen greift die zweite Hand an einen Beschlag.
 // Das Magazin bleibt im Schacht, statt wie bei der Serienprüfung mitzugehen.
 if(v.weight&&!v.reload&&(id==='m1911'||id==='stg44'||id==='mp40'&&a.schulter.wire.visible)){
  a.mag.position.set(...a.magHome)
  a.mag.rotation.set(0,0,0)
  if(neu.raste)neu.raste.rotation.x=0
 }
 switch(id){
 case 'double':
  for(const [i,p] of f.zieher.entries()){
   const leer=i>=g.mag,weg=leer?21:4
   p.position.z=34+weg*v.open+2*einbau+(i===g.mag?2*schlag:0)
   // Bei der reinen Kontrolle bleibt der Patronenbestand unverändert.
   // Die leere Hülse hebt sich heraus, der dunkle Lauf wird einsehbar.
   if(leer&&!v.reload&&v.open>0){
    const h=ramp(v.open,.45,.94)
    const {shell}=a.shells[i]
    shell.position.z+=h*71
    if(h===1||v.u>.5)shell.visible=false
   }
  }
  a.points.gehaeuse.position.set(-28,18,-45)
  break
 case 'w1887':
  f.sperre.rotation.x=-.69*Math.max(pruefen,neu.hebel.rotation.x/.86,.42*schlag)
  a.points.gehaeuse.position.set(-29,-18,-65)
  break
 case 'hs10':{
  f.taste.position.x=-side*(14-5*pruefen-1.3*schlag)
  // Der Taster läuft vor, Licht gibt es erst mit dem hörbaren Klick.
  const [,,[an],[aus]]=pruefung63.hs10
  f.strahl.visible=g.akimbo?test>.5:v.weight>0&&v.u>=an&&v.u<aus
  f.strahl.scale.setScalar(g.akimbo?test:v.weight)
  if(!g.akimbo&&v.fassen&&a.leuchte.visible)v.freiKontakt=v.fassen
  a.points.gehaeuse.position.set(-side*19,57,-146)
  break
 }
 case 'm1911':{
  // Das kurze Zurückziehen dient nur der Kontrolle. Der echte
  // Schlittenfang bleibt bei leerem Magazin bis zum Schliessen oben.
  if(test)a.slide.position.z=Math.max(a.slide.position.z,37*test)
  const offen=(side<0?g.left:g.mag)===0||v.leer?ramp(a.slide.position.z,13,31):0
  f.fang.rotation.x=-.32*Math.max(offen,pruefen,.39*schlag)
  if(!g.akimbo&&v.fassen)v.freiKontakt=v.fassen
  a.points.gehaeuse.position.set(-22,-4,-51)
  break
 }
 case 'mp40':{
  const arm=a.schulter.wire
  if(arm.visible){
   // Die Werkstatt legt vor jeder Pose den gewählten Anschlagwinkel an.
   // Die Kontrolle dreht ihn um, ohne die gewählte Stufe zu überschreiben.
   if(test)arm.rotation.y=side*PI*.985*(g.geklappt?1-test:test)
   f.raste.position.y=-5*Math.max(4*test*(1-test),einbau,.29*schlag)
   if(v.fassen)v.freiKontakt=v.fassen
  }
  a.points.gehaeuse.position.set(-24,-8,41)
  break
 }
 case 'garand':
  f.sperre.rotation.x=-.31*Math.max(pruefen,hub(rp,.045,.16,.66,.76),mostRecent?.last?hub(age,0,.047,.092,.19):.21*schlag)
  a.points.gehaeuse.position.set(-32,-5,-102)
  break
 case 'stg44':
  f.hebel.rotation.x=.41*pruefen+.11*schlag-(g.alt?.37:0)
  if(v.fassen)v.freiKontakt=v.fassen
  a.points.gehaeuse.position.set(-34,-4,-57)
  break
 case 'mg34':{
  // Die fünfte Lasche bleibt auch bei mehr als elf Patronen verfolgbar.
  // Vor der Verriegelung kann schon der neue Gurt im Deckel liegen.
  const r=v.reload,zeit=wechselMarken(id)
  const n=!r||rp>=zeit.lock?g.mag:rp<zeit.insert?r.initial:Math.min(v.cap,behalten(r)+menge(g))
  for(let i=0;i<f.marken.length;i++)f.marken[i].visible=(n-i)%5===1
  f.klinke.rotation.x=-Math.max(.67*pruefen,-.58*neu.deckel.rotation.x,.34*schlag)
  a.points.gehaeuse.position.set(-38,32,-151)
  break
 }
 }
}
export function handFrei32(a,v,main,off,track){
 const {frei32:f,side}=a,k=v.freiKontakt
 if(v.view.install){
  const p=a.points.gehaeuse.position
  track(off.g,a.rahmenAktiv,p.x-14*side,p.y-17,p.z,.11,.18,.74,k)
 }else if(a.id==='mp40')track(off.g,a.schulter.wire,-14,-14,43,.14,.21,.64,k)
 else if(a.id==='hs10')track(off.g,f.taste,-16*side,-21,11,.07,.22,.65,k)
 else if(a.id==='stg44')track(off.g,f.hebel,-13,-24,17,.04,.11,.35,k)
 else if(a.id==='m1911'){
  track(off.g,a.slide,-18,25,4,.14,.26,1.3,k)
  main.thumb.rotation.z-=.47*v.test
 }
}

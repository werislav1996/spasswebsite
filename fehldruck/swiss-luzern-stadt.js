// Zusätzliche Luzerner Baukörper. Inserate und Beschläge benutzen den
// vorhandenen Druckatlas, die statischen Bauteile dieselben Instanzchargen.
const P=Math.PI,R=P/2,licht=0xffcf87,schiefer=0x354955,patina=0x31605e,
 sand=0xbba582,hell=0xe6dab9,eisen=0x343938,nuss=0x604634,rost=0x973f30,
 nacht=0x22333e,messing=0xd09b47,grau=0x849196,stahl=0x526473
const pfeiler=Array.from({length:7},(_,i)=>(-1841+i*67)/10)
const perron=[61,68.5,76,83.5]
const parzellen=[
 // Mitte der Front, Breite, Tiefe, Traufhöhe über Platz, Putz, Läden.
 [-132.9,-106.4,13.8,9.4,15.2,0xd8b588,0x764839],
 [-60,-53.1,8.2,7.2,11.9,0xd3b890,0x3b6f68],
 [-51.5,-53.5,8.65,8.6,14.4,0xbd8062,0x694329],
 [-43.2,-53.16,7.8,7.1,10.88,0xc9b896,0x4a5962],
 [-114.75,-125.58,15.42,20.3,13.44,0xb59977,0x4e6461],
 [-86.63,-125.58,14.68,20.25,10.61,0x979785,0x794c36]
]
// An der Rückseite des Markts grenzt der Lieferhof direkt an vier Lager.
const speicher=[[-108,-95,8.2],[-95,-78.5,10.6],[-78.5,-61,9.4],[-61,-49.5,7.95]]
const lieferung=[[-153.95,-39.82,1.62,1.13,1.21],[-150.72,-39.78,1.04,.94,1.85]]
export function stadtPlan(m){
 const r=m.nodes.Arkaden
 // Die südliche Schaufensterwand entfällt bereits beim Schliessen des
 // Grundrisses. Nur die Widerlager zwischen den sechs Jochen tragen Last.
 r.sides={...r.sides,S:[[r.x-r.w/2,r.x+r.w/2]]}
 r.inventar='bankN24 brotW16 telefonE21'
 // Die freistehenden Marktstände und das Café besetzen bereits drei Ränder.
 m.nodes.Kornmarkt.inventar='bankS79'
}

export function stadtGrund(m,bau,kaffee){
 const haeuser=m.luzern.haeuser=[]
 function fest(id,x,z,w,d,h,mat='concrete'){
  const b={kind:'sbau',bau:true,modell:'luzern',id:id+' '+x+'/'+z,x,y:4+h/2,z,w,h,d,mat}
  m.solids.push(b)
  return b
 }
 for(const x of pfeiler)fest('Pfeiler Unter der Egg',x,-100.5,1.02,1.28,5)
 for(const [x,z,w,d,h] of parzellen)haeuser.push(fest('Platzhaus',x,z-d/2,w,d,h))
 // Die bestehenden Schaufenster stehen in swiss-ortsbau, swiss-reussbild
 // und swiss-ortskanten. Die Baufluchten schliessen die neuen Platzflächen.
 for(const [x,z,w,d] of [
  [-186.4,-126.48,9.67,17.77],[-113.82,-120.36,17.56,9.74],[-85.55,-120.36,17.31,9.74],
  [-164.96,-81.4,9.8,9.73],[-151.8,-75.8,12.5,9.73],[-158.85,-33.4,20.3,9.73],
  [-141.8,-27.62,10.7,9.73],[-132.1,-24.4,8.1,9.73],
  [-133.6,-77.04,8.53,6.68],[-94.78,-73.09,10.43,6.68],
  [-72.46,-94.42,6.68,27.03],[-127.29,-86.61,6.68,9.88],
  [-113.99,-23.21,15.82,9.57],[-102.57,-23.17,7.02,9.69],
  [-56.12,-28.82,10.4,9.73],[-46,-27.72,9.63,9.73],
  [-38.25,-28.85,5.86,9.73],[-26.41,-28.82,14.42,9.73],
  [143,97.69,27,13.38]
 ])haeuser.push(fest('Bestehende Hausfront',x,z,w,d,8.82))
 for(const x of [-181.8,-178.05,-148.2])kaffee(x,4,-114.01,0x3b615a)
 fest('Laubenpfeiler',-105.51,-112.71,.76,1.33,3.48)
 fest('Hofmauer am Velo',-121.98,-30.46,.21,3.45,2.28)
 for(const [x,z,w,d,h] of lieferung)fest('Backstube',x,z,w,d,h,'metal')
 const h=m.nodes.Seehangar,[l,u]=h.sides.W[0]
 m.solids.push({kind:'sbau',bau:true,id:'Sturz Fusszugang',x:h.x-h.w/2,y:10.25,z:(l+u)/2,
  w:.22,h:5.5,d:u-l,mat:'metal',farbe:patina,stil:6})
 for(const z of perron)for(const x of [82.4,95.6])fest('Perronstütze',x,z,.26,.26,4.49,'metal')
 for(const z of [62.2,64.72,67.24])bau('wagenzug',94.24,4,z,1.05,1.44,2.24,stahl)
}

export function altstadt(k,m,bewegt){
 // Am Wasser liegt die Fundamentkante unter der jeweils eigenen Grundfläche.
 for(const {x,z,w,d} of m.luzern.haeuser)k.box(x,1.568,z,w+.041,4.802,d+.041,0x847661,17)
 rathaus(k,m.nodes.Arkaden)
 markt(k,m,bewegt)
 backhaus(k,m)
 halle(k,m)
 schifffahrt(k,m,bewegt)
 seecafe(k,bewegt)
}

// Der Gastgarten liegt auf einem vertäuten Ponton neben der Seeterrasse.
// Das durchgehende Geländer bleibt die Grenze der begehbaren Kaifläche.
export function seecafe(k,bewegt){
 const {box:B,cyl:C,wire:W,sign:S,flat:F,ell:E}=k
 const tuch=0xc7563c,leinen=0xf8e5b8
 function laterne(x,z,h){
  C(x,h/2,z,.094,h,.094,eisen)
  C(x,h,z,.33,.49,.33,licht,12)
  for(const s of [-1,1])C(x,h+s*.256,z,.435,.082,.435,patina,6)
  k.shaft(x,h+.397,z,.52,.218,.52,patina,6)
  E(x,h,z,.42,.53,.42,licht,13)
  F(x,.037,z,5.8,5.8,licht,13)
 }
 function rettung(x,z,a){
  k.halo(x,.71,z,.79,.79,.84,tuch,12,0,a)
  for(let i=0;i<4;i++){
   const t=(i+.5)*R,u=.341*Math.cos(t)
   B(x+u*Math.cos(a),.71+.341*Math.sin(t),z-u*Math.sin(a),.133,.145,.101,leinen,12,0,a,t)
  }
 }
 for(const z of [73,92,111,121,132])laterne(35.92,z,3.25)
 for(const x of [47,64,81,98])laterne(x,135.08,3.25)
 for(const x of [-229.4,-223.2])laterne(x,-104.94,2.67)
 rettung(-227,-105.13,P)
 rettung(36.094,121,R)
 S('STEG   1    /    ALTSTADT   →',-227.45,1.56,-104.97,3.75,.51,P,hell,patina)
 B(-227.45,1.56,-104.91,3.81,.58,.094,eisen)
 for(const x of [-229,-226])B(x,.96,-104.91,.061,1.68,.061,eisen)
 // An der Rampe und an der Werkseite sieht man, wo der Kai weiterführt.
 for(const [x,z,w,a] of [[41,63,'WERFT   ↑',P],[41,130,'←   HANGAR',P],[83,131,'WERFT   ↑',-R]])
  S(w,x,.043,z,3.04,.7,a,hell,patina,0,-R)
 for(const z of [113,123,131]){
  B(35.92,.792,z,.32,.36,2.42,nuss,19)
  for(let i=0;i<13;i++){
   const Z=z+.17*(i-6)
   E(35.92,1.003,Z,.34,.29,.28,0x405b42,23)
   E(36.01,1.138+.052*Math.sin(i*13),Z,.158,.14,.169,i%3?tuch:leinen)
  }
 }
 const deck=k.begin(32.23,0,124)
 B(32.23,-.245,124,6.58,1.07,18,nacht,6)
 B(32.23,.117,124,6.67,.183,18.08,patina)
 for(let i=0;i<48;i++)B(32.23,.301,115.19+.375*i,6.58,.09,.367,0xb8875f,19)
 for(const z of [115.12,119.56,124,128.44,132.88]){
  B(29.12,.856,z,.095,1.1,.095,hell)
  C(35.64,-.065,z,.314,1.02,.314,eisen)
 }
 for(const y of [.8,1.31])B(29.12,y,124,.051,.051,17.88,hell)
 // Die Kaffeeklappe ist noch geschlossen, die Tische sind für die Morgenschicht gedeckt.
 B(30.69,1.71,118.22,3.25,2.77,5.62,patina,6)
 B(32.323,1.94,118.22,.101,1.454,4.93,nuss,19)
 for(let i=0;i<8;i++)B(32.409,1.305+i*.171,118.22,.122,.145,4.84,0x805136,19)
 B(32.756,1.228,118.22,.88,.129,5.01,sand,19)
 for(let i=0;i<11;i++){
  const z=115.67+i*.512,c=i%2?leinen:tuch
  B(31.22,3.326,z,4.77,.112,.516,c,14,0,0,-.089)
  B(33.56,2.998,z,.103,.252,.513,c,14)
 }
 S('CAFÉ   AM   SEE',32.391,2.899,118.22,4.63,.533,R,leinen,patina)
 S('AB   06.00',30.74,2.013,115.381,2.21,.496,P,leinen,patina)
 for(const z of [116.32,120.12]){
  B(32.887,2.76,z,.96,.041,.084,licht,12)
  C(32.872,1.394,z,.154,.202,.154,leinen)
 }
 for(const [x,z,offen] of [[34.51,117,false],[34.51,120,false],[32.37,123.38,true],[33.65,126.8,false],[31.14,129.86,true],[34.27,131,false]]){
  const ton=offen?tuch:patina
  C(x,.741,z,.085,.786,.085,eisen)
  C(x,1.132,z,1.027,.077,1.027,leinen)
  C(x+.208,1.23,z,.142,.123,.142,patina)
  C(x-.169,1.182,z+.144,.249,.029,.249,hell)
  for(const s of [-1,1]){
   B(x,.802,z+s*.777,.507,.087,.495,ton,19)
   for(const j of [-1,1])W(x+j*.207,.362,z+s*.972,x+j*.207,1.316,z+s*1.022,.044,eisen)
   for(const j of [-1,1])W(x+j*.207,.362,z+s*.577,x+j*.207,.761,z+s*.571,.044,eisen)
   for(const y of [1.076,1.248])B(x,y,z+s*1.018,.502,.124,.068,ton,19)
  }
  if(!offen)continue
  C(x,2.169,z,.062,2.058,.062,nuss)
  k.shaft(x,3.047,z,3.68,.652,3.68,tuch,14)
  for(let j=0;j<8;j++){
   const a=j*P/4
   W(x,3.388,z,x+1.769*Math.cos(a),2.737,z+1.769*Math.sin(a),.045,leinen)
  }
 }
 k.end()
 for(const z of [116,130])W(35.47,.311,z,35.995,.063,z+1.54,.055,sand)
 // Kleine Barkasse am Ende des Stegs. Die Festmacher liegen unter der Reling.
 const boot=k.begin(46,0,138.6)
 E(46,-.303,138.6,8.3,1.34,2.69,nacht,6)
 C(46,.103,138.6,7.44,.21,2.38,leinen)
 B(45.24,.637,138.6,3.32,.896,1.73,patina)
 B(45.24,.817,138.6,3.39,.42,1.78,schiefer)
 B(45.24,1.14,138.6,3.7,.124,2.06,leinen)
 for(const x of [43.69,44.72,45.75,46.78])B(x,.817,137.69,.07,.443,.052,hell)
 S('LU   403',45.24,.339,137.726,1.44,.242,P,leinen,patina)
 for(const x of [47.48,48.35])B(x,.297,138.6,.297,.159,1.54,nuss,19)
 k.end()
 for(const x of [43.2,48.8])W(x,.211,138.05,x-.88,.092,135.09,.048,sand)
 bewegt.push((s,o)=>{
  deck.position.y=o.motion?0:.025*Math.sin(s.t*.91)
  boot.position.y=o.motion?0:.066*Math.sin(s.t*1.55)
  boot.rotation.x=o.motion?0:.034*Math.sin(s.t*1.28)
 })
}

// Die gleichen Zifferblätter zeigen den Zeitpunkt der Ankunft, 04.05 Uhr.
function uhr(k,x,y,z,a,d){
 const ort=(u,v,t)=>[x+Math.cos(a)*u+Math.sin(a)*t,y+v,z-Math.sin(a)*u+Math.cos(a)*t]
 for(const [r,t,f] of [[1,0,eisen],[.94,.04,messing],[.89,.06,hell]])
  k.cyl(...ort(0,0,t),r*d,.065,r*d,f,0,R,a)
 for(let i=0;i<12;i++){
  const q=i*P/6
  k.box(...ort(.383*d*Math.sin(q),.383*d*Math.cos(q),.105),d*.024,d*(i%3?.072:.114),.02,eisen,0,0,a,-q)
 }
 for(const [q,l,b] of [[P*49/72,.25,.054],[P/6,.338,.032]])
  k.box(...ort(.5*l*d*Math.sin(q),.5*l*d*Math.cos(q),.131),d*b,d*l,.03,eisen,0,0,a,-q)
 k.cyl(...ort(0,0,.15),d*.07,.04,d*.07,rost,0,R,a)
}

function rathaus(k,r){
 const {box:B,wire:W,cyl:C,sign:S}=k,z=r.z+r.d/2
 for(const [j,x] of pfeiler.entries()){
  B(x,6.5,z,.93,5,1.21,0xa08d73,17)
  for(const y of [4.28,6.67,6.81])B(x,y,z,1.024,y<5?.56:.14,1.29,sand,17)
  if(j===6)break
  // Tonnen mit versetzten Ansätzen. Jede äussere Archivolte erhält
  // einzelne Keilsteine und einen breiteren Schlussstein.
  const X=x+3.35,tiefe=[5.2,7.4,6.2,4.7,7.7,5.9][j]
  for(let i=0;i<15;i++){
   const a=(i+.5)*P/15,c=Math.cos(a),s=Math.sin(a)
   const breit=Math.hypot(3.29*s,1.98*c)*P/15,q=Math.atan2(-1.98*c,3.29*s)
   const u=X+3.29*c,v=6.73+1.98*s
   B(u,v,z-tiefe/2,breit+.046,.32,tiefe,0x958469,17,0,0,q)
   B(u,v,z+.312,breit+.031,i===7?.67:.45,.78,i%3?sand:0xd2bc99,17,0,0,q)
   if(v<8.44)B(u,(9+v)/2,z,.7,9-v,.78,0xa5947a,17)
  }
  const Z=z-1.7-j%2*.46
  W(X,8.48,Z,X,7.62,Z,.039,eisen)
  C(X,7.32,Z,.362,.49,.362,licht,12)
  for(const h of [7.04,7.59])C(X,h,Z,.497,.085,.497,eisen)
  k.flat(X,4.036,Z,6.7,5.3,licht,13)
  k.quad(X,7.32,Z+.21,1.64,1.64,1,licht,13)
 }
 // Läden auf der Innenseite. Der Durchgang des Busrondells bei x=-164 bleibt offen.
 for(const x of [-180.66,-171.04,-155.36]){
  B(x,5.46,-117.31,5.7,2.9,.14,0x435755,6)
  for(const s of [-1,1])B(x+s*2.93,5.52,-117.26,.18,3.03,.27,nuss,19)
  B(x,7.04,-117.14,6.14,.35,.51,patina)
 }
 S('WIRTSHAUS   ZUR   EGG',-180.66,7.04,-116.865,4.7,.32,0,hell,null)
 B(-148.39,5.36,-117.33,1.62,2.72,.168,nuss,19)
 for(const s of [-1,1])B(-148.39+s*.399,5.99,-117.216,.615,.992,.068,schiefer)
 B(-147.88,5.17,-117.177,.34,.067,.083,messing)
 // Sandsteinsockel, gekuppelte Fenster und geknickte Dachtraufe über der Laube.
 B(-164,13.05,-109,41,8.08,17,0xb39d7b,17)
 for(const y of [9.19,13.03,16.98])B(-164,y,-109,41.51,.29,17.62,0xd4be98,17)
 for(let i=0;i<12;i++)for(let j=0;j<2;j++){
  const x=-182.4+i*3.34,y=11.05+j*3.87
  B(x,y,-100.431,2.38,2.7,.22,sand,17)
  for(const s of [-1,1])B(x+s*.53,y,-100.29,.907,2.38,.084,i===4+j*4?licht:nacht,i===4+j*4?12:0)
  B(x,y+.45,-100.206,2.11,.109,.105,hell)
  B(x,y-1.31,-100.3,2.59,.154,.48,hell)
 }
 for(const s of [-1,1]){
  giebelwand(k,-164+s*20.5,-109,17,2,s,patina)
  B(-164,19.46,-109+s*4.45,42.8,.33,10.51,0x713b30,6,s*.503)
  B(-164,17.13,-109+s*8.96,42.95,.21,.68,nuss)
 }
 for(let j=0;j<13;j++)B(-164,17.29+j*.369,-109,41,.39,17.07-j*1.31,0x9b7851,17)
 B(-164,21.97,-109,42.88,.28,.44,0x713729)
 // Der Turm reitet auf der Stirnwand, die offene Durchfahrt liegt darunter.
 const x=-146.75,t=-110.98
 B(x,19.86,t,7.15,21.6,7.15,0xac8863,17)
 for(const y of [17.3,23.52,29.07,30.54])B(x,y,t,7.68,.29,7.68,hell,17)
 for(const s of [-1,1]){
  uhr(k,x+s*3.64,26.49,t,s*R,4.4)
  uhr(k,x,26.49,t+s*3.64,s>0?0:P,4.4)
  for(const j of [-1,1])B(x+s*3.45,20,t+j*3.45,.5,21.21,.5,sand,17)
 }
 for(let i=0;i<14;i++)B(x,30.94+i*.397,t,8.43-i*.522,.421,8.43-i*.522,0x4a5458,6)
 C(x,37.3,t,.12,3.4,.12,eisen)
 k.ell(x,36.25,t,.61,.61,.61,messing)
 B(x+.81,38.45,t,1.53,.68,.076,rost,14)
 S('UNTER  DER  EGG',-164,9.414,z+.733,5.18,.39,0,eisen,hell)
}

// Zweifarbiger Fischreiher im Korn. Nur das Eckhaus trägt diese Malerei.
function wandbild(k,x,y,z){
 const uv=k.stamp('LU/reiher',.64,(c,w,h)=>{
  c.scale(w/100,h/160)
  const f=(ton,...punkte)=>{
   c.fillStyle=ton;c.beginPath()
   for(const [u,v] of punkte)c.lineTo(u,v)
   c.closePath();c.fill()
  }
  c.fillStyle='#b46d40';c.beginPath();c.arc(50,47,38,0,2*P);c.fill()
  for(let i=0;i<4;i++)f(i%2?'#456563':'#314b55',[4,106+i*9],[30,99+i*9],[62,107+i*9],[96,102+i*9],[91,112+i*9],[44,119+i*9],[10,115+i*9])
  const e='#ede1bf',d='#293f4b',o='#a87532'
  for(const u of [49,57])f(d,[u,91],[u+3,91],[u+3,121],[u+10,122],[u,125])
  f(e,[15,98],[39,68],[63,68],[67,52],[52,38],[43,41],[49,32],[63,33],[79,51],[74,78],[57,98])
  f(d,[8,106],[37,74],[58,75],[39,91])
  f('#58716f',[14,97],[40,70],[56,71],[29,88])
  f(d,[47,33],[59,30],[79,33],[56,36])
  f('#ffd376',[12,40],[47,35],[45,41])
  for(const s of [1,-1])for(let i=0;i<7;i++){
   const X=50+s*(42-i*.3),Y=144-i*8
   f(o,[X,Y],[X-s*7,Y-11],[X,Y-6],[X+s*4,Y-16])
  }
 },230)
 k.poster(uv,x,y,z,4.52,7.06)
}

function giebelwand(k,x,z,d,n,s,f){
 const X=x+s*.087,joche=Math.floor(d/3.3)
 for(let i=0;i<joche;i++)for(let j=0;j<n;j++){
  const Z=z+((i+.5)/joche-.5)*d,Y=10.31+j*3.26
  k.box(X,Y,Z,.211,2.041,1.622,nuss)
  const warm=i===1&&j===1
  k.box(X+s*.129,Y,Z,.079,1.804,1.413,warm?licht:nacht,warm?12:0)
  k.box(X+s*.201,Y,Z,.068,1.836,.094,hell)
  k.box(X+s*.202,Y+.311,Z,.069,.081,1.473,hell)
  k.box(X+s*.21,Y-1.042,Z,.494,.125,1.874,sand)
  if(!(i%2))for(const t of [-1,1])k.box(X+s*.11,Y,Z+t*1.1,.114,1.998,.477,f,6)
 }
 k.cyl(X+s*.154,7.91+n*1.43,z-d*.446,.164,7.82+n*2.86,.164,stahl)
}

function markt(k,m,bewegt){
 const {box:B,cyl:C,wire:W}=k
 for(const [i,[x,z,w,d,H,putz,farbe]] of parzellen.entries()){
  const y=H+4
  B(x,H/2+4,z-d/2,w,H,d,putz,17)
  B(x,5.87,z+.01,w,3.75,.2,sand,17)
  B(x,5.31,z+.143,2.18,2.62,.17,nuss,19)
  for(const s of [-1,1])B(x+s*.466,5.91,z+.24,.729,1.095,.047,i===1?licht:nacht,12)
  for(const j of [7.6,y])B(x,j,z-d/2,w+.15,.22,d+.47,hell,17)
  for(const s of [-1,1])B(x,y+.126*d,z-d/2+s*d*.26,w+.7,.32,d*.608,0x78443b,6,s*.439)
  for(let j=0;j<8;j++)B(x,y+d*(j+.5)*.028,z-d*.5,w-.025,d*.029,d*(1-j/8),putz,17)
  B(x+w*.26,y+d*.18,z-d*.61,.78,2.68,.89,nuss,2)
  if(!i||i>=4){
   const s=i===5?-1:1
   giebelwand(k,x+s*w*.5,z-d/2,d,Math.floor((H-3.75)/3.12),s,farbe)
  }
  const anz=i===0?4:3
  for(let j=0;j<Math.floor((H-3.5)/3.02);j++)for(let a=0;a<anz;a++){
   if(!i&&(a===1||a===2)&&j<2)continue
   const X=x+w*((a+.5)/anz-.5),Y=9.37+j*3.12,erker=i===2&&a===1&&j===0
   const t=z+(erker?.956:.117)
   if(erker){
    B(X,Y,z+.439,2.252,2.42,1.1,sand,19)
    B(X,Y+1.183,z+.448,2.54,.18,1.435,nuss)
    for(const s of [-1,1])W(X+s*.78,Y-1.667,z,X+s*.78,Y-1.121,z+.859,.129,nuss,'box')
   }
   B(X,Y,t,1.52,1.96,.11,nuss)
   B(X,Y,t+.086,1.29,1.746,.077,(i*7+j*2+a)%11===1?licht:nacht,12)
   B(X,Y,t+.147,.075,1.755,.029,hell)
   B(X,Y+.33,t+.15,1.35,.078,.04,hell)
   B(X,Y-.977,t+.147,1.71,.128,.34,hell)
   if(!erker)for(const s of [-1,1])B(X+s*.987,Y,t,.425,1.885,.073,farbe,6,0,s*(i%2?.12:.34))
  }
  C(x+(i%2?1:-1)*(w/2-.21),4+H/2,z+.24,.152,H,.152,stahl)
  for(let j=0;j<3;j++)B(x-w*.41+j*.27,7.99+j*.13,z+.031,1.28-j*.11,.29,.084,0xd5b68d,17)
  if(!i)wandbild(k,x,10.97,z+.146)
 }
 // Das Becken bleibt exakt das vorhandene Hindernis. Die tiefen Speier
 // liegen innerhalb seines Randes und ändern die Sprunghöhe nicht.
 const brunnen=m.props.find(b=>b.type==='brunnen'&&b.room==='Kornmarkt')
 if(brunnen){
  const {x,z}=brunnen
  for(let i=0;i<8;i++){
   const a=i*P/4
   B(x+1.211*Math.sin(a),4.592,z+1.211*Math.cos(a),1.027,.37,.19,sand,17,0,a)
   C(x+1.217*Math.sin(a),4.771,z+1.217*Math.cos(a),.127,.216,.127,messing,0,R,a)
   W(x+1.134*Math.sin(a),4.81,z+1.134*Math.cos(a),x+.872*Math.sin(a),4.783,z+.872*Math.cos(a),.031,0x95c7ca)
  }
 }
 // Die grüne Plane bleibt zu, die rote rollt von der vorderen Latte aus auf.
 for(const b of m.solids.filter(b=>b.room==='Kornmarkt'&&b.art==='markt')){
  const {x,z,w,d,h}=b,Z=z+d/2+.052,Y=4+h-.31,offen=b.taktik==='Saisonobst'
  const plane=k.begin(x,Y,Z)
  B(x,Y-.598,Z,w-.13,1.213,.03,b.farbe,14)
  C(x,Y-1.203,Z,.127,w-.086,.127,nuss,0,0,0,R)
  for(const s of [-1,1])B(x+s*w*.447,Y-.598,Z+.037,.056,1.214,.023,hell)
  k.end()
  if(offen)bewegt.push((s,o)=>{plane.scale.y=o.motion?.2:1-.82*Math.min(1,Math.max(0,((s.sw.active??0)-30)/8))})
 }
}

function backhaus(k,m){
 const {box:B,cyl:C,wire:W,sign:S}=k
 // Die Ofenreihe und die Kuchenvitrine stammen aus swiss-reussbild.
 // Die Lieferluke ist schmal, das öffentliche Ladenportal bleibt begehbar.
 const z=-39.149
 B(-152.35,5.477,z,5.76,2.87,.128,nuss,19)
 for(let j=0;j<4;j++){
  const x=-154.338+j*1.32
  B(x,5.752,z-.097,1.189,1.832,.063,j===1?nacht:licht,12)
  B(x,5.752,z-.147,1.189,1.83,.034,0xbcd2d3,8)
  for(const s of [-1,1])B(x+s*.542,5.77,z-.178,.094,1.797,.033,hell,15)
  B(x,5.013,z-.191,1.126,.34,.027,hell,15)
  B(x,6.091,z-.229,1.21,.058,.051,nuss)
 }
 B(-152.35,4.847,z-.189,5.95,.117,.41,sand)
 S('BACKSTUBE   ·   ANLIEFERUNG',-152.35,7.039,z-.104,4.55,.303,P,hell,patina)
 k.flat(-152.35,4.029,-41.14,8.88,6.213,licht,13)
 const [[a,b],[x,v]]=lieferung
 for(const s of [-1,0,1])B(a+s*.667,4.084,b,.139,.165,1.127,nuss,19)
 for(let i=0;i<5;i++)B(a,4.164,b+(i-2)*.224,1.62,.057,.2,0xb38552,19)
 for(let i=0;i<3;i++)for(const s of [-1,1]){
  const q=4.37+i*.315
  k.ell(a+s*.398,q,b,.837,.423,1.192,i%2?0xd3b893:hell,14,0,.067*s)
  B(a+s*.4,q,b-.554,.324,.113,.061,rost)
 }
 for(const i of [-1,1])for(const j of [-1,1]){
  C(x+i*.469,4.118,v+j*.397,.218,.102,.218,eisen,0,0,0,R)
  B(x+i*.469,4.991,v+j*.397,.051,1.712,.055,grau,6)
 }
 for(let i=0;i<10;i++)B(x,4.269+i*.17,v,.965,.054,.898,i%3?grau:nuss,6)
 const r=m.nodes.Konditorei,[l,u]=r.sides.N[0],Z=r.z-r.d/2
 for(const j of [l,u])B(j,5.57,Z-.097,.154,3.14,.32,patina)
 B((l+u)/2,7.218,Z-.598,u-l+.81,.176,1.62,patina,14,-.146)
 S('KONDITOREI',(l+u)/2,7.119,Z-1.429,u-l+.398,.377,P,hell,patina)
 // Gepäckträger und Vorderrad des Velos im offenen Hof markieren die Lieferseite.
 B(-121.98,5.14,-30.46,.21,2.28,3.45,0x957954,17)
 B(-121.98,6.34,-30.46,.357,.143,3.66,nuss)
}

function halle(k,m){
 const {box:B,wire:W,sign:S}=k
 // Stromaufwärts weist die alte Abfertigung zum seitlich liegenden Portal.
 for(const [i,[l,r,h]] of speicher.entries()){
  const x=(l+r)/2,w=r-l
  B(x,1.584,-166,w,4.842,10,0x847661,17)
  B(x,4+h/2,-166,w,h,10,[0x9b7458,0xb79d77,0xa48b6f,0xb2a589][i],i%2?17:2)
  B(x,4+h,-166,w+.28,.42,10.76,schiefer,6)
  B(x,6.12,-160.933,w*.59,4.226,.18,patina,6)
  B(x,8.26,-160.59,w*.62,.226,1.46,schiefer)
  for(let j=-2;j<=2;j++){
   B(x+j*w*.175,h+2.15,-160.941,w*.152,1.56,.178,nuss)
   B(x+j*w*.175,h+2.15,-160.842,w*.138,1.365,.087,j+i===2?licht:nacht,12)
   B(x+j*w*.175,h+2.15,-160.762,.073,1.371,.064,sand)
  }
  for(const j of [-1,1])B(x+j*w*.317,6.169,-160.82,.27,4.37,.364,sand)
 }
 S('MARKTHALLE    ›',-101.5,8.296,-159.826,6.34,.691,0,hell,patina)
 for(const s of [-1,1]){
  const x=s<0?-107.04:-93.97
  for(const z of [-130.3,-139.98]){
   B(x-s*.12,5.61,z,.237,3.22,4.37,patina,6)
   B(x-s*.27,7.323,z,.924,.23,4.943,schiefer)
   B(x-s*.52,7.159,z,.142,.097,1.874,licht,12)
   k.flat(x-s*1.612,4.018,z,3.55,4.72,licht,13)
  }
 }
 // Die Binder des Hauptgangs bleiben sichtbar. An beiden Längsseiten verläuft
 // das Sägezahndach über den Verkaufsreihen, ohne den Kühlraum zu schneiden.
 for(let i=0;i<5;i++){
  const x=-44.46+i*10.21
  B(x,12.783,-154,10.85,.237,37.677,stahl,6,0,0,-.193)
  B(x-5.05,12.48,-154,.19,2.807,37.14,0x627d84,6)
  for(const s of [-1,1]){
   B(x,12.124,-154+s*18.554,10.22,2.315,.22,patina,6)
   for(let j=-2;j<=2;j++)B(x+j*1.99,12.03,-154+s*18.69,1.79,1.337,.093,i===2?0xe0be8b:schiefer,12)
  }
 }
 const q=m.solids.find(b=>b.taktik==='Kühltheke der Fischhalle')
 if(q){
  // Die vorhandene Theke steht quer zum Mittelgang, Front nach +x.
  const {x,z,w,d}=q
  B(x+w/2+.052,5.494,z,.222,.159,d-.31,0xb8d4d7)
  B(x+w/2+.169,5.701,z,.042,.51,d-.1,0x98c3d0,8)
  for(let j=0;j<12;j++){
   const Z=z+(j-5.5)*.602
   k.ell(x+w/2+.078,5.636,Z,.143,.169,.46,j%2?0x96b6b9:0x7d959c,6,.118)
   B(x+w/2+.087,5.627,Z-.231,.09,.174,.14,nacht,0,.727)
  }
  S('SEEFISCH',x+w/2+.144,5.939,z,3.08,.366,R,hell,patina)
 }
 // Rampentor, Vordach und Wandschutz; die Achse nach Osten bleibt frei.
 for(const s of [-1,1]){
  const Z=-154+s*4.03
  B(1.587,6.92,Z,.39,5.84,.39,patina)
  B(1.754,4.83,Z,.231,1.66,.401,messing,11)
  W(1.66,10.72,Z,6.748,8.655,Z,.092,schiefer)
 }
 B(4.48,8.66,-154,6.15,.246,12.66,schiefer,6)
 B(4.49,8.46,-154,.21,.09,6.87,licht,12)
 // Die geschlossene Seite der Kühltheke ist vom Laubengang zuerst sichtbar.
 if(q){
  const X=q.x-q.w/2-.052
  B(X,5.492,q.z,.174,1.138,q.d-.411,schiefer,6)
  for(let j=0;j<4;j++){
   const Z=q.z+(j-1.5)*1.741
   B(X-.111,5.468,Z,.073,.832,1.561,grau,6)
   B(X-.151,5.664,Z,.041,.065,1.041,eisen)
  }
  S('FISCHHALLE',X-.144,5.813,q.z,2.872,.347,-R,hell,patina)
 }
 S('ANLIEFERUNG',1.314,9.178,-154,5.33,.464,-R,hell,patina)
}

// Ortsachsen des Schiffs. Die Verholleinen enden immer an der Kaimauer.
function kursschiff(k,bewegt,x,z,a,L,name,farbe,befestigt){
 const c=Math.cos(a),s=Math.sin(a)
 const ort=(u,h,v)=>[x+u*c+v*s,h,z-u*s+v*c]
 const B=(u,h,v,w,H,d,f,m=0,r=0)=>k.box(...ort(u,h,v),w,H,d,f,m,0,a+r)
 const W=(u,h,v,U,H,V,d,f)=>k.wire(...ort(u,h,v),...ort(U,H,V),d,f)
 const schiff=k.begin(x,0,z)
 // Der Rumpf verjüngt sich zum Steven. Längsgurte und Schanzkleid folgen der Kontur.
 B(0,.186,0,5.66,1.981,L-5,nacht,6)
 B(0,1.174,0,5.89,.28,L-5,hell)
 B(0,.69,0,5.748,.259,L-5,farbe)
 for(const i of [-1,1]){
  const Z=i*(L/2-2.51)
  k.ell(...ort(0,.411,Z),5.669,1.986,5.24,nacht,0,0,a)
  k.cyl(...ort(0,1.166,Z),5.832,.301,5.356,hell,0,0,a)
  B(0,2.24,Z*.84,4.38,1.958,.26,hell)
  for(const j of [-1,0,1])B(j*1.314,2.383,Z*.84+i*.153,1.163,.959,.092,schiefer)
 }
 B(0,2.223,0,4.38,1.88,(L-5)*.84,hell)
 B(0,3.215,0,4.98,.21,(L-5)*.854,farbe)
 const n=Math.floor((L-6)/1.9)
 for(const i of [-1,1]){
  for(let j=0;j<n;j++)B(i*2.219,2.344,(j-(n-1)/2)*1.562,.062,.921,1.329,j===n-2&&i>0?licht:schiefer,12)
  const Z=L/2-2.71
  W(i*2.784,2.05,-Z,i*2.784,2.05,Z,.066,hell)
  for(let j=0;j<=n;j++)W(i*2.784,1.249,Z*(j*2/n-1),i*2.784,2.061,Z*(j*2/n-1),.048,hell)
  k.sign(name,...ort(i*2.351,1.527,0),4.212,.32,a+i*R,farbe,hell)
 }
 B(0,3.953,2.49,3.83,1.448,3.378,hell)
 B(0,4.122,2.49,3.91,.766,3.435,schiefer)
 B(0,4.758,2.49,4.187,.21,3.73,farbe)
 k.cyl(...ort(0,4.077,-2.22),1.58,1.943,1.57,farbe)
 k.cyl(...ort(0,4.984,-2.22),1.683,.485,1.69,nacht)
 W(0,4.81,2.5,0,7.48,2.5,.103,schiefer)
 W(0,6.631,2.5,0,3.32,6.22,.029,eisen)
 k.ell(...ort(0,7.481,2.5),.213,.189,.228,licht,12)
 k.end()
 for(const i of [-1,1]){
  const v=i*(L/2-2.61)
  W(2.73,1.39,v,befestigt,3.812,v+i*1.77,.065,0x958167)
 }
 bewegt.push((s,o)=>{schiff.position.y=o.motion?0:.043*Math.sin(s.t*1.4+x)})
}

function schifffahrt(k,m,bewegt){
 const {box:B,wire:W,sign:S}=k
 // Schmale Personenportale zum Zoll, das Frachtrolltor liegt daneben.
 for(const x of [77,100]){
  B(x,6.12,28.146,7.41,4.24,.157,stahl,6)
  B(x,8.321,28.392,7.8,.241,.98,patina)
  for(const j of [-1,0,1])B(x+j*2.14,6.836,28.251,1.891,.646,.083,nacht)
 }
 S('SEEZOLL   /   FRACHT',89,8.03,28.303,6.34,.614,0,hell,patina)
 B(68.815,7.52,16,3.83,.24,9.85,patina,6)
 B(68.6,7.331,16,.31,.131,6.21,licht,12)
 S('ZOLLHALLE',66.879,7.561,16,5.63,.67,-R,hell,patina)
 for(const z of [13.67,18.33]){
  W(70.366,9.33,z,67.017,7.617,z,.071,schiefer)
  B(70.337,5.741,z,.289,3.482,.38,patina)
 }
 B(89,9.93,16,37.98,.571,25.249,patina,6)
 for(let j=0;j<8;j++)B(73.27+j*4.48,10.456,16,1.98,.79,20.321,stahl,6)
 // Schmetterlingsdach in Längsrichtung des Anlegers. Die Pfetten sind
 // zwischen den Stützen durchlaufend. Auf dem Kiosk bleibt die Tür benutzbar.
 for(const i of [-1,1]){
  const x=89+i*6.6
  B(89+i*4.137,8.713,72.25,8.497,.24,28.42,patina,6,0,0,i*.128)
  B(x,8.71,72.25,.25,.276,28.56,eisen)
  B(89+i*8.266,9.221,72.25,.176,.311,28.62,sand)
  for(const z of perron){
   B(x,6.245,z,.26,4.49,.26,patina,6)
   B(x,4.348,z,.302,.696,.306,schiefer)
   B(x,5.43,z,.274,.217,.274,messing)
   W(x,7.071,z,x-i*2.284,8.57,z,.164,eisen,'box')
   W(x,7.339,z,x+i*1.227,8.967,z,.148,eisen,'box')
   B(89+i*3.561,8.306,z,2.92,.105,.279,licht,12)
  }
 }
 W(89,8.397,68.5,89,7.69,68.5,.133,eisen)
 B(89,7.058,68.5,1.36,1.332,.24,patina)
 uhr(k,89,7.058,68.348,P,1.192)
 uhr(k,89,7.058,68.647,0,1.192)
 const r=m.nodes.Kiosk
 B(r.x,8.325,r.z,r.w+.9,.346,r.d+.86,patina)
 for(const i of [-1,1]){
  B(106.84,5.58,72+i*2.167,.135,2.181,2.126,stahl,6)
  B(106.681,4.533,72+i*2.167,.502,.143,2.185,nuss)
 }
 S('KIOSK',106.656,7.33,72,4,.68,-R,hell,patina)
 kursschiff(k,bewegt,73,65,0,20,'REUSS',0x904136,8)
 kursschiff(k,bewegt,173,81,-R,30,'PILATUS',patina,15.9)
 // Der vorhandene Westdurchgang bei z=116 ist der Fusszugang, das
 // Betriebsflugzeug kommt durch ein eigenes, geschlossenes Schiebetor.
 const h=m.nodes.Seehangar,X=h.x-h.w/2,[l,u]=h.sides.W[0]
 B(X-.192,7.615,106.16,.236,7.23,14.81,stahl,6)
 for(let i=0;i<10;i++){
  const z=99.64+i*1.464
  B(X-.35,9.083,z,.101,1.16,1.327,i===3?licht:schiefer,12)
  B(X-.364,7.557,z-.716,.141,7.094,.114,eisen)
 }
 B(X-.31,11.409,106.22,.794,.571,15.21,patina)
 for(const j of [l-.082,u+.082]){
  B(X-.129,5.774,j,.285,3.548,.159,patina)
  B(X-.26,4.54,j,.16,1.08,.146,stahl,6)
  B(X-.28,6.23,j,.048,1.76,.047,licht,12)
 }
 B(X-1.38,7.595,116,3.312,.25,5.21,patina)
 B(X-1.57,7.421,116,.236,.093,4.67,licht,12)
 S('EINGANG',X-3.055,7.594,116,3.386,.511,-R,hell,patina)
 B(X-.192,8.394,(u+134)/2,.289,8.78,134-u,patina,6)
 S('SEEHANGAR',X-.367,10.125,125.82,12.17,1.644,-R,hell,patina)
 for(let i=0;i<6;i++)B(X-.363,7.136,120.22+i*2.185,.128,1.621,2.066,i===2?licht:schiefer,12)
 B(h.x,13.39,116,46.552,.748,39.28,schiefer,6)
 for(let i=0;i<5;i++)B(h.x,14.115,100.372+i*7.863,42,.946,3.99,stahl,6,-.152)
}

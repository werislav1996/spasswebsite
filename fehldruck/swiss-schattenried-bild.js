import {vorOrt} from './swiss-fahrzeugrahmen.js'
import {frachtFrei54} from './swiss-schattenried-feld.js'
import {charcoal,slate,steel,light,paper,white,petrol} from './world-ink.js'

const ocker=0xf0b744,blau=0x234861,eis=0xc4f1ff
const P=Math.PI,R=P/2

function wehr(k,m){
 const {box:B,wire:W,flat:F,cyl:C,sign:S}=k
 // Die alten Linien dienen weiterhin der Patrouille. Der Kies läuft bis
 // unter das Vordach, die Reifenspuren zweigen zur Öffnung im Zaun ab.
 const spur=(x,z,X,Z,w,farbe,art=4,h=.009)=>{
  const a=Math.atan2(X-x,Z-z)
  F((x+X)/2,h,(z+Z)/2,w,Math.hypot(X-x,Z-z),farbe,art,a)
 }
 for(const [x,z,X,Z] of [[-216,-107,-206,-64],[-206,-50,-218,-27],[-218,-27,-246,-19]])
  spur(x,z,X,Z,2.87,0x827862,5)
 for(const i of [-1,1]){
  spur(-207,-114+i,-141,-114+i,.53,0x675c46)
  spur(-135+i,-108,-135+i,-84.4,.56,0x615a4f)
 }
 // Ausgefahrene Kurve um den Zaunknick und trockener Beton im Tor.
 for(let j=0;j<12;j++){
  const a=j*P/24,b=(j+1)*P/24
  for(const r of [5,7])spur(-141+r*Math.sin(a),-108-r*Math.cos(a),
   -141+r*Math.sin(b),-108-r*Math.cos(b),.55,0x544c3d,4,.015)
 }
 for(const [x,z,w,d] of [[-135,-57,15.4,13],[-135,-74,5.8,21],[-202.8,-27,22.55,6.41]])
  F(x,.013,z,w,d,0x555e61,4)
 for(const r of [-1,1]){
  F(-135+r*1.14,.018,-67.04,.36,33.06,0x374447,4)
  F(-202.7,.018,-27+r*1.19,22.6,.32,0x394548,4)
 }
 for(let j=0;j<6;j++){
  const x=-135+(j-2.5)*1.5
  B(x,.023,-55.7,.075,.035,1.79,ocker,11,0,-.59)
 }
 // Spiegelnde, flache Rinne. Der betonierte Durchlass sitzt bündig
 // unter dem Feldweg. Kein zusätzlicher Körper im Wasser.
 for(const [x,X] of [[-233,-208.47],[-203.53,-198.2]]){
  const w=X-x,a=(x+X)/2
  F(a,.017,-57,w,6.2,0x344d3d,23)
  F(a,.025,-57,w,3.58,0x324f60,20)
  for(const i of [-1,1]){
   B(a,.042,-57+i*2.1,w,.095,.67,0x646755,17,i*.145)
   for(let j=0;j<w;j+=1.4)k.ell(x+j,.072,-57+i*(2.51+.15*Math.cos(j)),.67,.16,.58,0x56634f,23)
  }
 }
 for(let j=0;j<8;j++)k.ell(-227+j*2.17,.127,-59.6+.2*Math.sin(j),2.39,.27,.87,0xb8cdd2,21)
 F(-206,.025,-57,4.94,3.58,0x324f60,20)
 for(let j=0;j<=18;j++)B(-206,1.092,-60+j/3,4.93,.025,.055,steel)
 for(const z of [-60.1,-53.9])B(-206,1.101,z,5.04,.04,.18,ocker,11)
 for(const s of [-1,1]){
  B(-206+s*2.53,.87,-57,.18,.33,6.2,slate,6)
  for(let j=-3;j<=3;j++)B(-206+s*2.51,.39,-57+j*.56,.06,.73,.057,steel)
  for(let j=0;j<6;j++){
   const h=(j+.5)*.18-.1
   if(h>0)B(-206,h/2-.045,-57+s*(6.675-j*.65),4.92,h+.09,.65,0x676b61,17)
  }
 }
 // Unter den Zaunfeldern läuft ein durchgehender Betonsockel. Die
 // gemauerte Mündung bildet den Abschluss der Rinne auf der Feldseite.
 for(const [z,d] of [[-81.15,43.7],[-47.85,15.7]])B(-198,.085,z,.36,.29,d,0x777c72,17)
 B(-198,.66,-57,.74,.34,4.6,0x757d76,17)
 for(const s of [-1,1])B(-198,.22,-57+s*2.08,.74,.54,.44,0x777c72,17)
 B(-198,.245,-57,.25,.49,3.72,0x10191a)
 for(let j=-4;j<=4;j++)B(-198.19,.26,-57+j*.39,.073,.54,.061,steel)
 for(let j=0;j<12;j++)B(-232.8+j*.073,.091,-57,.037,.09,3.61,slate)
 // Maschendraht zwischen den markierten tragenden Holmen. Am Graben
 // stehen die Pfosten schon im Ortsbau, die neuen Felder schliessen an.
 const draht=(x,z,X,Z,n,pfosten=true)=>{
  const dx=(X-x)/n,dz=(Z-z)/n
  for(let i=0;i<=n;i++){
   const a=x+i*dx,b=z+i*dz
   if(pfosten)C(a,1.14,b,.111,2.36,.111,steel)
   B(a,.105,b,.29,.21,.29,0x777e77,17)
   if(!i)continue
   for(let j=0;j<6;j++){
    const u=j/6,v=(j+1)/6
    for(const y of [.36,1.16])for(const s of [0,1])
     W(a-u*dx,y+.8*s,b-u*dz,a-v*dx,y+.8*(1-s),b-v*dz,.019,0x819598,'beam')
   }
  }
 }
 for(const feld of m.zaunfelder)draht(...feld)
 for(const x of [-139,-131]){
  B(x,1.28,-103,.32,2.56,.32,ocker,11)
  B(x,2.62,-103,.42,.13,.42,eis,12)
 }
 S('H1  /  WEST',-141.64,1.77,-103.13,4.1,.87,P,paper,blau)
 // Ein angeschnittener, vom Hallentor beleuchteter Fichtenast.
 W(-208,3.29,-113.6,-213.3,2.94,-111.81,.095,0x655344)
 for(let i=0;i<14;i++)for(const r of [-1,1]){
  const x=-208-i*.369,z=-113.6+i*.125
  const h=3.29-i*.024,u=.77-i*.034
  W(x,h,z,x-u,h-.24,z+r*u,.059,0x3c5645)
  for(let j=0;j<4;j++)W(x-u*j/4,h-.06*j,z+r*u*j/4,
   x-u*(j/4+.25),h-.22-.049*j,z+r*u*(j/4+.37),.068,j===3?0x718b80:0x325747)
 }
 // Gummirost, Stiefel und Tischleuchte der Messhütte.
 B(-218,.034,-132.59,1.95,.05,1.59,charcoal,7)
 for(let i=0;i<12;i++)B(-218.87+i*.158,.067,-132.59,.07,.019,1.55,slate)
 for(const x of [-219.49,-219.77]){
  C(x,.24,-132.51,.22,.46,.245,0x35403d)
  B(x,.095,-132.63,.23,.19,.42,0x343837)
  C(x,.469,-132.51,.24,.037,.256,ocker)
 }
 const p=m.props.find(v=>v.room==='Wetterhütte'&&v.type==='pult')
 if(p){
  const y=p.y+p.h/2
  C(p.x,y+.23,p.z,.045,.46,.045,steel)
  C(p.x,y+.48,p.z,.37,.18,.37,petrol)
  C(p.x,y+.378,p.z,.33,.05,.33,0xffdfa1,12)
  F(p.x,y+.011,p.z,.87,1.21,0xffcc7a,13)
 }
 B(-217.42,1.61,-138.36,2.53,1.28,.06,0xe4dcc1)
 S('WIND   WNW   04     /     3 °C',-217.42,2,-138.314,2.29,.27,0,blau,paper)
 for(let i=0;i<15;i++)B(-218.43+i*.145,1.49+.17*Math.sin(i*.61),-138.309,.17,.026,.023,petrol,0,0,0,.54*Math.cos(i*.61))
}

function hangar(k,m){
 const {box:B,wire:W,flat:F,cyl:C,sign:S}=k
 // Oberlichter und Ortgänge bis an die geschlossene Zwischendecke.
 for(let j=0;j<5;j++){
  const x=-161.8+13.4*j
  B(x,13.64,-27,13.48,.24,47,0x466b7e,6,0,0,.108)
  // Matte Farbe auf den einzelnen Sägezähnen. Keine Leuchtfläche im IR.
  const farbe=(u,z,w,d,c)=>B(x+u,13.79+u*Math.tan(.108),z,w,.028,d,c,4,0,0,.108)
  for(const z of [-44,-10])farbe(0,z,13.39,2.16,ocker)
  if(j===1||j===2)farbe(j===1?1.74:-1.74,-27,2.91,21,paper)
  if(j===1||j===2)farbe(j===1?4.98:-4.98,-27,3.42,3.16,paper)
  if(j===3){
   farbe(0,-27,3.12,21,paper)
   farbe(-3.07,-35.96,3.06,3.07,paper)
   for(const i of [-1,1])farbe(i*3.14,-18.1,3.15,3.15,paper)
  }
  B(x+6.62,13.56,-27,.2,1.63,47,0xa6c4ca,6)
  for(const z of [-50.49,-3.51]){
   B(x,12.49,z,13.4,.86,.16,0x426273,6)
   for(let i=0;i<7;i++){
    const h=.24+i*.206
    B(x-5.74+i*1.914,12.83+h/2,z,1.92,h,.15,0x577787,6)
   }
   B(x,13.62,z,13.48,.26,.29,0xa5cbd5,6,0,0,.108)
   B(x,12.57,z+(z<-20?-.1:.1),11.22,.32,.04,0x92b5c2,8)
  }
  for(const z of [-49.68,-4.32])for(const i of [-4,0,4])
   B(x+i,13.87+i*.108,z,1.63,.155,.44,eis,12,0,0,.108)
 }
 for(const x of [-168.45,-101.55])B(x,x<-150?12.53:13.16,-27,.22,x<-150?1.02:2.25,47,blau,6)
 for(const z of [-41,-27.5,-14]){
  B(-135,10.28,z,66.7,.19,.29,blau,6)
  for(let i=0;i<16;i++)
   W(-168.29+4.16*i,i%2?11.73:10.28,z,-164.13+4.16*i,i%2?10.28:11.73,z,.138,steel,'beam')
 }
 for(const x of [-168.28,-101.72])for(const z of [-32.53,-21.47]){
  B(x,9.31,z,.37,5.27,.39,steel)
  W(x,9.44,z,x+(x<-140?1:-1)*5.2,11.7,z,.26,blau,'beam')
 }
 S('H1   /   WARTUNG',-135,10.07,-50.64,11.86,1.36,P,paper,blau)
 S('H1   /   WEST',-191.95,4.88,-27,6.43,.87,-R,paper,blau)
 B(-191.82,4.88,-27,.21,1.13,6.68,blau,6)
 for(const z of [-28.1,-25.9])for(let j=0;j<28;j++){
  F(-176+j*.76,.017,z,.41,.32,j<8?0x565e5d:0x363d41,4)
 }
 for(const z of [-22.7,-31.3])F(-162,.015,z,12,.097,ocker)
 F(-140,.018,-44.5,5.1,3.26,0x697477,5)
 for(let j=0;j<8;j++)B(-147.6+j*.875,1.04,-46.7,.79,.21,.55,j%2?steel:charcoal,6)
 for(const x of [-147.3,-141.7]){
  B(x,1.65,-47.12,.077,1.64,.079,slate)
  B(x,2.43,-46.72,.136,.14,.91,steel)
  B(x,2.36,-46.35,1.21,.087,.24,eis,12)
 }
 for(const i of [-1,1]){
  B(-128.6+i*.34,1.17,-46.175,.64,1.96,.04,0x628293,6)
  B(-128.6+i*.09,1.15,-46.129,.057,.32,.046,paper)
 }
 S('PRÜFBANK   03',-144.5,.52,-46.14,2.34,.34,0,paper,blau)
 // Mobiler Treppensatz, nummerierter Wagen und eine einzelne Schleppstange.
 for(let i=0;i<7;i++)B(-158.57+i*.514,.145+i*.222,-10.4,.52,.139,1.29,light,7)
 for(const z of [-11.04,-9.76]){
  W(-158.78,1.13,z,-155.26,2.65,z,.062,ocker)
  for(const i of [0,3,6])B(-158.63+i*.54,.61+i*.222,z,.051,1.04,.053,ocker)
 }
 for(const x of [-163.18,-160.82,-158.49,-155.62])for(const a of [-1,1])
  C(x,.205,(x<-160?-11:-10.4)+a*.69,.41,.19,.41,charcoal,0,R)
 S('GSE  /  04',-162,.47,-11.74,2.36,.32,P,white,blau)
 F(-162,.023,-11.95,3.82,.088,ocker)
 for(const z of [-10.77,-11.23])W(-163.37,.83,z,-160.5,.83,-11,.105,ocker)
 // Arbeitslicht am geöffneten Schlepper. Die Haube steigt zum Scharnier an.
 B(-105.84,1.23,-41,1.81,.27,1.84,charcoal,6)
 B(-104.06,1.86,-41,.14,1.63,2.04,ocker,6,0,0,-.34)
 for(const z of [-41.71,-41.24,-40.76,-40.29])
  C(-105.69,1.52,z,.27,1.41,.27,steel,6,0,0,R)
 for(const z of [-42.11,-39.89])for(const x of [-106.61,-104.37])
  C(x,.43,z,.86,.28,.86,charcoal,7,R)
 W(-107.4,.12,-39.4,-107.4,2.44,-39.4,.079,steel)
 B(-107.4,2.39,-39.4,.69,.32,.17,0xffeab3,12,-.41)
 F(-106.82,.026,-40.7,5.74,4.52,0xffc67a,13)
 for(let j=0;j<3;j++)k.halo(-78,1.56,-37.25+j*.084,1.22,1.41,1.22,0x295666)
 B(-78,2.13,-37.12,.32,.08,.54,steel)
}

function station(k,m,bewegt){
 const {box:B,sign:S,flat:F,cyl:C,wire:W}=k
 // Tore und Fugen am tatsächlich geschlossenen Kern.
 for(const x of [-9.4,.1,8.96]){
  const z=x===.1?1.09:.093
  B(x,2.34,z,4.39,4.68,.15,0x354a55,6)
  for(let j=0;j<11;j++)B(x,.28+j*.38,z+.081,4.23,.34,.05,0x627681,6)
  B(x,4.72,z,4.6,.11,.35,eis,12)
  for(const r of [-1,1])B(x+r*2.18,1.23,z+.09,.17,2.46,.19,ocker,11)
 }
 for(const [x,z] of [[-9.5,.12],[9,.12],[-.5,1.12]]){
  B(x,7.89,z,x===-.5?13:5.8,.29,.23,blau,6)
  B(x,12.37,z,x===-.5?13:5.8,.29,.23,steel,6)
 }
 for(const [x,z] of [[-12.1,-13],[12.1,-3]]){
  const a=x<0?-R:R
  B(x,10.84,z,.33,.12,2.81,eis,12)
  S(x<0?'LEITERHAUS':'LEITSTAND',x+Math.sign(x)*.21,11.34,z,2.64,.48,a,paper,blau)
 }
 for(const x of [-41.47,-38.53])W(x,.31,-13,x,3.89,-13,.18,steel,'beam')
 // Grundriss am Fenster. Süden ist auf dem Schirm oben und Osten links.
 // Vier Leuchtpunkte benutzen direkt die Weltkoordinaten der Wagen.
 const X=-3.88,Y=9.34,Z=-.32,sx=.011,sy=.0045
 const px=x=>X+sx*(x+15),py=z=>Y+sy*(z-68)
 for(const x of [X-.91,X+.91])B(x,8.88,Z+.1,.067,.64,.29,slate)
 B(X,Y,Z,2.68,1.01,.09,0x112537)
 B(X,Y,Z-.05,2.56,.89,.015,0x264452)
 for(const [x,z,w,d] of [[-67,19,6,82],[-31,64,6,98],[-13,60,153,8],[-49,28,40,5],
  [26,97,6,81],[-67,-12,27,11],[26,60,18,17]])
  B(px(x),py(z),Z-.063,w*sx,d*sy,.014,0x84b2b8)
 S('H1',px(-87),py(-4),Z-.081,.19,.103,P,white,blau)
 S('S17',px(43),py(52),Z-.081,.23,.105,P,ocker,blau)
 for(const id of ['dienst','hofbus','ausladen','escort']){
  const punkt=k.begin()
  B(0,0,0,.064,.042,.019,id==='dienst'?eis:ocker,12)
  k.end()
  bewegt.push(s=>{
   const f=s.sw.flugplatz
   const q=id==='dienst'?(!f?.alt&&f?.wagen):s.sw.konvoi.find(v=>v.id==='swiss10/'+id)
   punkt.visible=vorOrt(q)&&q.hp>0&&!s.sw.seat&&Math.abs(s.p.x-X)<18&&
     Math.abs(px(q.x)-X)<1.23&&Math.abs(py(q.z)-Y)<.41
   if(punkt.visible)punkt.position.set(px(q.x),py(q.z),Z-.094)
  })
 }
 // Gebrauchsspuren der Nachtschicht, ohne weitere frei stehende Möbel.
 const t=m.props.find(v=>v.room==='Ruheraum'&&v.type==='tisch')
 if(t){
  C(t.x+.32,t.y+t.h/2+.164,t.z,.124,.328,.124,steel)
  C(t.x+.32,t.y+t.h/2+.334,t.z,.13,.061,.13,petrol)
  F(t.x-.17,t.y+t.h/2+.016,t.z,.29,.37,paper,0,.24)
 }
 for(let i=0;i<4;i++)B(3.25,8.21+i*.28,-15.894,6.25,.262,.044,0xacd0cb,3)
 S('B1   •   B2   •   B3',9.29,10.26,-14.39,1.84,.23,0,paper,blau)
}

function hof(k){
 const {flat:F,box:B,wire:W,sign:S}=k
 // Bündiges blaues Band am Rand des Betriebswegs. Abzweig zur Bushaltebucht,
 // auf der anderen Seite ein durchgehender Weg bis zum Fuss der Treppe.
 const dienst=(x,z,X,Z)=>{
  const d=Math.hypot(X-x,Z-z),a=Math.atan2(X-x,Z-z)
  F((x+X)/2,.046,(z+Z)/2,1.23,d,0x326270,4,a)
  for(let i=1;i<d;i+=3.4)F(x+(X-x)*i/d,.05,z+(Z-z)*i/d,.16,1.71,paper,4,a)
 }
 dienst(-101.5,-25,-69,-25)
 dienst(-69,-25,-69,55.4)
 dienst(-69,55.4,25.3,55.4)
 dienst(25.3,55.4,36.5,-3)
 dienst(-69,55.4,-69,63.5)
 dienst(-69,63.5,-82,104)
 for(const [x,z,c] of [[-101,-27,0xffc780],[-67,-15,0xffce98],[26,54,0x87c7fb],[26,66,0x9ac8fa]])
  F(x,.053,z,12,9,c,13)
 for(let i=0;i<10;i++){
  const a=i*Math.PI/18
  for(const r of [6.6,8.36]){
   const x=-38+r*Math.cos(a),z=66-r*Math.sin(a)
   F(x,.055,z,.38,r*.18,0x364045,4,a)
  }
  if(i%2===0)B(-38+11*Math.cos(a),.053,66-11*Math.sin(a),.27,.09,.27,0x88bdda,12)
 }
 // Asphalt und Beton bleiben unterschiedliche Materialien. Die zwei
 // Wege vereinigen sich vor demselben Tor. Keine Bewegung in der Kulisse.
 // Fahrbahn, Querungen und Hallenschwelle haben je eine eigene Markierung.
 // An den Knoten enden die Seitenlinien, unter dem Geleit gibt es keine Pfosten.
 for(const s of [-1,1]){
  for(const [l,r] of [[-134,-75],[-59,-37],[-25,16],[36,154],[168,307]])
   F((l+r)/2,.026,60+s*7.28,r-l,.134,paper,4)
  for(const [t,b] of [[-16.4,22.8],[33.4,51.8]])F(-67+s*6.34,.028,(t+b)/2,.13,b-t,ocker,4)
  F(-67+s*2.91,.03,50.5,5.28,.62,paper,4)
 }
 for(let x=-128;x<310;x+=9)if(Math.abs(x+67)>8&&Math.abs(x+31)>7&&Math.abs(x-26)>11&&Math.abs(x-161)>9)
  F(x,.026,60,4.3,.18,ocker,11)
 for(const [l,r] of [[-101.5,-74.5],[-59.5,-51]]){
  F((l+r)/2,.153,-13.63,r-l,.16,ocker,11)
  for(let x=l+1;x<r;x+=2.4)F(x,.154,-14.96,.11,2.57,steel,6)
 }
 for(let j=0;j<9;j++)F(-73+j*1.5,.028,-14.96,.72,2.2,0xc5cec7,4)
 F(-31,.032,69.25,8.39,.67,0xf4cc87,11)
 for(let j=0;j<5;j++)F(-34.62+1.81*j,.029,52.22,.81,2.76,paper,4)
 // Oberlicht, Träger und Entwässerung der gedeckten Planausgabe.
 for(const z of [-44.36,-37.64]){
  B(133.25,4.83,z,33.5,.39,.22,petrol,6)
  B(133.25,5.23,z,33.5,.14,.19,steel,6)
 }
 for(let j=0;j<6;j++){
  const x=119.5+j*5.5
  B(x,5.22,-41,3.85,.15,1.59,0x87a8b2,6)
  B(x,4.81,-41,.2,.17,6.57,steel,6)
  B(x,4.67,-41,2.71,.09,.32,eis,12)
  for(const z of [-44.26,-37.75])B(x,5.24,z,.13,.25,.22,steel,6)
 }
 for(const x of [111,121]){
  B(x,1.16,-22.48,4.7,.6,1.51,0x967047,19)
  for(const a of [-1,1])B(x+a*1.57,1.16,-22.48,.15,.64,1.55,0x494437,6)
  F(x,.028,-24.89,5.7,.18,ocker,11)
 }
 for(const x of [119,147.5])B(x,2.45,-37.53,.14,4.9,.13,steel,6)
 S('PLANARCHIV',133.25,4.77,-37.5,7.55,.72,0,paper,petrol)
 S('WARENANNAHME',117,4.73,-24.82,7.54,.72,P,paper,blau)
 for(const x of [-32,-30])F(x,.027,93,.32,33.4,0x39464c,4)
 for(const i of [-1,1]){
  F(-31+i*4.22,.029,91,.098,51,paper)
  F(-49,.024,28+i*3.8,28,.12,ocker)
  B(-31+i*5.08,3.41,42,.24,.39,14.1,steel,6)
  for(const z of [36.1,47.8])B(-31+i*4.74,3.02,z,.14,.17,1.76,eis,12)
 }
 for(let j=0;j<10;j++)B(-31,3.731,35.68+j*1.4,10.41,.047,.074,steel)
 for(const x of [-32.75,-29.25])F(x,.022,72.13,2.47,.22,0xf1d498)
 // Diagonale auf Stirn und Dach statt zweier identischer Parkplätze.
 B(26,5.27,60,18.35,.062,1.15,ocker,11,0,.572)
 B(26,4.78,52.35,19.17,.49,.176,0x314e58,6)
 B(26,4.98,52.21,18.5,.112,.09,ocker,12)
 for(let j=0;j<6;j++)B(19.43+j*.73,4.78,52.25,.32,.58,.08,ocker,11,0,0,-.64)
 for(let j=0;j<6;j++)B(32.57-j*.73,4.78,52.25,.32,.58,.08,ocker,11,0,0,-.64)
 for(let j=0;j<7;j++)F(5.9+j*1.14,.035,54,.51,4.55,0xc6b593,4,-.44)
 F(91,.016,197.4,17.43,13.34,0x46515b,4)
 for(const x of [84,98]){
  F(x,.028,197.2,.14,12.3,paper)
  B(x,4.83,192.66,2.27,.14,.21,0xffdaa1,12)
 }
 // Betonfugen, Schmelzwasser und Schacht am Rand der Festfläche.
 for(const x of [-8,9,32]){
  F(x,.027,34,1.47,7.31,0x325064,20)
  for(let j=0;j<13;j++)B(x,.049,31.1+j*.48,1.52,.033,.056,steel)
 }
 for(const z of [51,69])W(-90,.028,z,-72,.028,z,.064,ocker,'beam')
 // Einfahrt aus den Betriebsbüros und Packzone H2.
 S('BETRIEBSBÜRO',104,3.72,-32.32,5.25,.76,0,paper,petrol)
 S('DISPOSITION',161,3.92,-34.35,5.52,.73,0,paper,petrol)
 S('DISPOSITION   →',149.85,3.33,-41,4.57,.69,-R,paper,petrol)
 S('HOF   /   AUSFAHRT   →',130.37,4.19,-3,6.32,.96,-R,white,blau)
 for(let j=0;j<3;j++){
  const x=109.18+1.57*j
  F(x,.944,-15.76,.83,.61,0xe0cda2,0,j*.045)
  B(x,.969,-15.77,.52,.026,.4,paper,0,0,j*.045)
  B(x,1.04,-16.03,.81,.21,.021,0xc09a6d,0,-.37)
 }
 for(const x of [121.82,122.55,123.36,124.17])B(x,.83,-11.4,.062,1.64,.11,steel)
 for(let j=0;j<6;j++)B(123,.28+j*.248,-11.37,2.48,.039,.09,light)
 for(const j of [-1,1]){
  F(104+j*1.56,.034,6.31,.081,6.1,paper)
  F(104,.034,6.31+j*3.06,3.17,.076,paper)
 }
 for(const z of [-13.3,-7.8,1.7,7.5]){
  B(104,6.36,z,52.61,.35,.27,0x43525c,6)
  for(const x of [85,93,115,124])B(x,6.11,z,3.45,.12,.39,0xffdca1,12)
 }
 for(const x of [112.8,115.46])S('THUN   /   TOR  2',x,1.12,-10.21,1.36,.22,0,blau,paper)
 for(const x of [140,168,199,234]){
  const z=x<=168?-8.1:128.23
  B(x,3.67,z,.15,7.36,.15,steel)
  B(x,7.18,z,.44,.28,2.42,slate)
  B(x,7.02,z,.38,.094,2.28,eis,12)
  F(x,.032,z+(x<=168?3:-3),12,14,0xf6c880,13)
 }
 for(let j=0;j<7;j++)F(166+j*12,.02,123,5.4,.25,paper)
}

export function schattenriedBild(k,m,bewegt){
 wehr(k,m)
 hangar(k,m)
 station(k,m,bewegt)
 hof(k)
}

// Videofenster der Bodencrew. Die Einweiser stehen in der Disposition,
// nicht als zusätzliche Figuren auf der Schusslinie am Rollweg.
export function wartung(k,bewegt){
 const {box:B,sign:S,cyl:C,wire:W,ell:E,flat:F}=k
 const orange=0xf27633,gruen=0x58e3ba
 function monitor(x,z,a){
  // Die flachen Bildebenen zum Betrachter hin staffeln. Sicht auf den
  // Bildschirm aus beiden Laufrichtungen, ohne die grosse Öffnung zu belegen.
  const d=a===0?1:-1
  const feld=(u,y,t,w,h,c,modus=0)=>B(x+d*u,y,z+d*t,w,h,.014,c,modus)
  const titel=(wort,u,y,w,h,fg,bg)=>S(wort,x+d*u,y,z+d*.153,w,h,a,fg,bg)
  feld(0,2.13,0,4.96,2.64,charcoal)
  feld(0,2.13,.016,4.73,2.41,0x24404d)
  for(const i of [-1,1])feld(i*1.21,2.26,.033,2.25,1.44,0x507484)
  for(let j=0;j<6;j++)feld(-2.14+j*.82,2.36,.048,.051,1.17,slate)
  feld(0,1.782,.061,4.72,.082,steel)
  titel('LIVE    /    DISPOSITION    04',0,3.12,4.48,.304,white,blau)
  for(const [u,weste] of [[-1.01,orange],[.66,ocker]]){
   feld(u,1.804,.075,.68,.737,weste)
   feld(u,2.057,.083,.82,.202,weste)
   feld(u,2.206,.081,.205,.266,0x533a37)
   E(x+d*u,2.412,z+d*.096,.426,.531,.035,0xd29b75)
   feld(u,2.493,.121,.405,.113,0x182834)
   feld(u,2.631,.121,.482,.182,white)
   feld(u,2.569,.137,.581,.056,weste,12)
   feld(u,1.802,.093,.121,.742,blau)
   for(const i of [-1,1]){
    feld(u+.234*i,2.445,.116,.092,.244,charcoal)
    feld(u+.202*i,1.803,.094,.068,.688,white,12)
   }
   feld(u,1.676,.104,.658,.069,white,12)
  }
  feld(0,1.418,.113,4.73,.17,blau)
  const arm=k.begin(x+d*1.035,2.067,z+d*.115)
  feld(1.364,2.067,.115,.704,.174,blau)
  feld(1.708,2.067,.126,.167,.176,ocker)
  feld(1.721,2.389,.125,.094,.513,orange,12)
  k.end()
  const anzeige=frei=>{
   const g=k.begin()
   titel(frei?'P2   /   NORD FREI':'P2   /   NUR SÜD',0,1.161,4.49,.401,white,frei?petrol:0x9e4128)
   feld(1.721,2.868,.134,.134,.134,frei?gruen:orange,12)
   k.end()
   return g
  }
  const offen=anzeige(true),gesperrt=anzeige(false)
  bewegt.push((s,o)=>{
   const frei=frachtFrei54(s)
   offen.visible=frei;gesperrt.visible=!frei
   arm.rotation.z=d*(frei?.07:-.37)+(o.motion?0:d*.162*Math.sin(2.3*s.t))
  })
 }
 monitor(144.95,110.879,P)
 monitor(132.02,71.12,0)
 // Am Prüftisch liegt der zerlegte Verdichter. Die einzelne intakte
 // Laufscheibe dreht langsam im Auswuchtbock zwischen den Arbeitslampen.
 const x=-144.5,z=-46.63
 for(const [i,c] of [ocker,steel,orange].entries()){
  const X=x-2.45+i*.51
  C(X,1.286,z,.318,.26,.318,c,6)
  C(X,1.451,z,.168,.09,.168,charcoal)
 }
 for(const t of [-.26,.26])B(x,1.393,z+t,.156,.486,.127,blau,6)
 const rad=k.begin(x,1.623,z)
 for(let j=0;j<12;j++){
  const a=P*j/6
  B(x+.252*Math.cos(a),1.623+.252*Math.sin(a),z,.351,.078,.19,j%3?steel:light,6,0,.26,a)
 }
 C(x,1.623,z,.214,.779,.214,charcoal,6,R)
 C(x,1.623,z+.398,.17,.05,.17,ocker,6,R)
 k.end()
 bewegt.push((s,o)=>{rad.rotation.z=o.motion?0:-s.t*1.88})
 k.halo(x,1.623,z,.986,.986,1.26,steel,6)
 for(const i of [-1,1]){
  const X=x+i*2.8
  B(X,2.369,z,.172,.095,.652,0xffe5a4,12)
  F(X,.034,z+1.07,4.66,4.32,ocker,13)
 }
 B(x+1.82,1.567,z,.966,.767,.52,slate,6)
 B(x+1.82,1.608,z+.269,.865,.482,.037,charcoal,6)
 for(let j=0;j<24;j++)B(x+1.435+j*.033,1.61+.112*Math.sin(j*.72),z+.294,.032,.053,.014,gruen,12)
 B(x,3.468,-50.228,5.94,.817,.281,blau,6)
 S('H1   /   LAUFRAD   04',x,3.468,-50.074,5.75,.68,0,white,blau)
 // Dieselbe Chargennummer am Förderband und am Südtor.
 for(const [X,Z] of [[132.86,103],[144.23,97.8]]){
  for(const i of [-1,1]){
   S('H1   /   04',X,.683,Z+i*1.631,1.39,.411,i<0?P:0,charcoal,ocker)
   W(X+i*1.149,.18,Z-1.638,X+i*1.149,1.157,Z-1.638,.072,orange,'beam')
   W(X+i*1.149,1.177,Z-1.637,X+i*1.149,1.177,Z+1.637,.072,orange,'beam')
  }
 }
 for(const z of [86,89.2,95.8])S('04',130.518,1.254,z,.396,.233,R,charcoal,ocker)
 S('H1   /   ERSATZTEILE',129.113,2.34,93,4.622,.54,R,white,blau)
}

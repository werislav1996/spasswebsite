import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
import {signaltafel} from './swiss-kulisse-mitte.js'
import {modell} from './swiss-cockpit-modelle.js'

const P=Math.PI,R=P/2,holz=0x864a32,nuss=0x673626,messing=0xd4a260,
 schiefer=0x33454a,stein=0xaaa18b,glas=0x97c7cd,warm=0xffda92

function saal(k,m,bewegt){
 const {box:B,cyl:C,wire:W,sign:S}=k
 // Alte Brandmauer und Aufstockung. Über dem Glas der Regie bleibt der
 // ganze Lichtschlitz frei. Die Tür zum Hof hat kein zweites Portalblatt.
 for(const [x,z,w] of [[6,28,12],[20.5,29,17],[35.5,28,13]]){
  B(x,21.57,z,w+.16,.52,.52,stein,2)
  B(x,21.86,z,w+.36,.08,.72,schiefer,6)
  for(const s of [-1,1])B(x+s*(w/2-.29),17.11,z+.2,.43,9.67,.42,stein,2)
  for(let j=-1;j<=1;j++){
   const X=x+j*w*.285
   B(X,18.33,z+.11,2.33,3.42,.09,0x2e4754,6)
   B(X,18.33,z+.18,.1,3.43,.08,steel)
   B(X,18.99,z+.18,2.35,.08,.08,light)
   B(X,16.61,z+.24,2.61,.16,.48,stein,2)
  }
 }
 for(const j of [-1,1]){
  B(6+2.22*j,13.59,28.19,.24,3.18,.28,schiefer,6)
  W(6+2.21*j,16.38,28.22,6+2.21*j,15.27,30.27,.09,steel)
 }
 B(6,15.24,29.26,5.02,.16,2.61,schiefer,6)
 B(6,15.14,30.16,3.25,.054,.1,warm,12)
 // Die Glasbrücke schliesst an das obere Deck bei y=15 an.
 for(const x of [.2,5.25,10.3]){
  B(x,18.07,.14,.19,6.2,.23,schiefer,6)
  B(x,20.94,4.375,.23,.39,8.74,schiefer,6)
 }
 for(const x of [1.25,8.93])W(x,19.1,.2,x,20.98,2.43,.11,steel,'beam')
 for(const z of [1.83,6.92])B(.07,17.14,z,.25,4.34,.11,steel,6)
 B(.07,19.32,4.375,.25,.18,5.2,steel,6)

 // Dachbinder über den beiden Schienen der vorhandenen Saalbeleuchtung.
 for(const x of [12.215,20.125,28.035]){
  for(const y of [20.31,21.12])B(x,y,10.64,.2,.18,17.28,schiefer,6)
  for(let i=0;i<12;i++)W(x,i%2?20.31:21.12,2+1.44*i,x,i%2?21.12:20.31,3.44+1.44*i,.11,steel,'beam')
 }
 for(const z of [10.63,14.04,17.74]){
  B(20.125,19.51,z,18.92,.17,.2,black)
  for(const x of [12.215,20.125,28.035])W(x,19.51,z,x,20.32,z,.091,steel)
  for(let i=0;i<6;i++){
   const x=12.6+3.05*i
   C(x,19.12,z,.48,.64,.48,charcoal,6,.15)
   C(x,18.79,z-.05,.42,.033,.42,i%2?warm:0xd5e6ff,12,.15)
  }
 }
 // Fertige Wand vor der Rangbrüstung. Die Lamellen und die unterbrochene
 // Goldleiste entsprechen dem Ausschnitt auf dem Sendebild.
 B(20.125,13.47,8.876,15.2,2.94,.084,nuss,19)
 for(let i=-12;i<=12;i++)B(20.125+i*.602,13.47,8.943,.513,2.94,.061,i%3?holz:0x935c41,19)
 for(const y of [12.16,14.91])B(20.125,y,8.998,15.31,.07,.072,messing,6)
 B(18.48,13.47,9.013,1.66,2.78,.053,ox)
 B(18.48,13.89,9.052,1.06,.315,.05,white)
 B(18.48,13.89,9.054,.315,1.06,.05,white)
 B(22.24,13.47,8.99,.31,2.92,.069,black)
 B(22.48,13.47,9,.09,2.92,.08,messing,6)
 B(22.33,13.81,9.045,.52,.15,.06,warm)
 // Die Rückseite der linken Seitenblende zeigt die Nummer und die Streben.
 for(const z of [9.11,10.64,12.25])B(10.91,14.14,z,.14,4.24,.13,holz,19)
 for(const y of [12.15,14.24,16.25])B(10.91,y,10.68,.15,.16,3.37,holz,19)
 for(let i=0;i<2;i++)W(10.84,12.2,9.11+1.55*i,10.84,14.18,10.64+1.55*i,.112,messing,'beam')
 S('17   /   B',10.824,15.23,11.45,1.34,.49,-R,paper,charcoal)
 // Die einzelne, flache Abschlussstufe liegt unter dem Pult. Der
 // gebogene Bühnenrand ist eine bündige Messingeinlage im Parkett.
 const x=20.12,z=11.66
 B(x,12.066,z,1.37,.132,.61,nuss,19)
 B(x,12.564,z,1.177,.88,.52,holz,19)
 B(x,13.04,z,1.37,.1,.61,messing,6)
 B(x,12.63,z+.272,.79,.49,.044,ox)
 for(const [a,b] of [[.35,.107],[.107,.35]])B(x,12.63,z+.299,a,b,.031,paper)
 for(const s of [-1,1]){
  W(x+.53*s,13.08,z+.21,x+.41*s,13.345,z-.09,.031,black)
  C(x+.41*s,13.345,z-.09,.078,.162,.078,black,0,R)
 }
 for(let j=-12;j<=12;j++){
  const a=j*.055
  B(x+6.67*Math.sin(a),12.036,6.13+6.67*Math.cos(a),.381,.018,.09,messing,6,0,a)
 }
 signaltafel(k,bewegt,25.35,17.66,19.017,P,6.721)
}

function regie(k,m,bewegt){
 const {box:B,cyl:C,sign:S}=k,{x,y,z}=m.nodes.Bildtechnik
 // Vor dem Pult bleibt die zustandsabhängige Bodenbuchse aus ortsbau().
 // Der eingesteckte Stecker führt von dort direkt zum kurzen Patchfeld.
 B(x,y+.49,z+1,2.38,.98,.76,schiefer,6)
 B(x,y+.993,z+1,2.46,.074,.82,steel,6)
 B(x,y+.694,z+.594,1.54,.484,.044,black,6)
 C(x,y+.73,z+.553,.284,.064,.284,messing,6,R)
 C(x,y+.73,z+.51,.192,.058,.192,black,6,R)
 for(const s of [-1,1]){
  k.wire(x+s*.102,y+.073,z+.16,x+s*.102,y+.69,z+.5,.038,s<0?ox:charcoal)
  B(x+s*.54,y+.77,z+.555,.21,.06,.048,petrol,12)
  B(x+s*.72,y+1.13,z+1.27,.079,.29,.1,black)
  for(let i=0;i<4;i++)B(x+s*(.281+i*.216),y+1.051,z+.81,.135,.047,.098,i===2?red:charcoal)
 }
 signaltafel(k,bewegt,x,y+1.68,z+1.22,P,1.77,true)
 const alarm=k.begin(x,y,z)
 S('AUSGANG   /   LEITUNG GETRENNT',x,y+2.37,z+1.06,2.32,.28,P,paper,ox)
 k.end()
 bewegt.push(s=>alarm.visible=!!s.sw.unterbruch)
 // Das vorhandene Steuergerät an der Südwand trägt den Quellenvergleich.
 const p=m.props.find(b=>b.room==='Projektorgang'&&b.type==='steuer')
 if(p){
  signaltafel(k,bewegt,p.x,p.y+.99,p.z,P,1.98,true)
  S('RÉDUIT   +   THUN',p.x,p.y+1.71,p.z-.12,2.16,.29,P,paper,petrol)
  for(let i=0;i<5;i++)B(p.x,12.019,p.z-.74-.53*i,.075,.018,.33,messing)
  S('PROJEKTOR',p.x,12.033,p.z-3.4,1.57,.31,P,paper,schiefer,0,-R)
 }
 S('REGIE   ·   ORIGINAL',x+.79,y+.042,z-1.46,2.42,.421,P,paper,ox,0,-R)
 for(const s of [-1,1])B(x+s*1.32,y+.025,z-.36,.089,.023,1.59,messing,6)
 // Geräte und Arbeitsplätze bleiben auf beiden Seiten der grossen Scheibe.
 for(const z of [19.38,28.87])B(x,14.55,z,16.98,.1,.14,schiefer,6)
 for(const x of [14,26.9]){
  B(x,19,24,.18,.19,9.1,schiefer,6)
  for(const z of [20.4,27.8])B(x,20.15,z,.063,2.3,.063,steel)
 }
}

function foyer(k,m,bewegt){
 const {box:B,cyl:C,wire:W}=k
 // Hängendes Hauptbild über dem Mittelgang. Vom Seitensteg aus sieht man
 // die Vorderseite. Das einzelne fern an der Nordwand bleibt der KI-Bezug.
 for(const z of [10.67,15.93]){
  B(96,18.61,z,.088,.78,.088,steel,6)
  B(96.13,16.44,z,.102,3.59,.11,schiefer,6)
 }
 signaltafel(k,bewegt,96,16.44,13.3,-R,6.4)
 // Der öffentliche Kontrollmonitor zeigt dasselbe Signal wie das Foyer.
 signaltafel(k,bewegt,104,14.19,44.12,P,4.5)
 for(const x of [80,87.5,95,102.5,110]){
  B(x,18.81,14,.21,.24,26.84,schiefer,6)
  for(const z of [2.15,25.85])W(x,18.66,z,x,17.21,z<5?.69:27.31,.113,steel,'beam')
 }
 // Ein schmales Band aus Holz und Messing bindet Garderobe und Empfang.
 B(82.19,13.08,.69,6.74,2.16,.17,nuss,19)
 for(const y of [12.28,14.11])B(82.19,y,.95,6.74,.096,.7,holz,19)
 B(82.19,13.96,1.15,6.52,.052,.052,messing,6)
 for(let i=0;i<13;i++){
  const x=79.21+i*.49
  for(const s of [-1,1])W(x,13.89,1.16,x+s*.185,13.77,1.16,.034,messing)
  if(i%3===1||i===5){
   B(x,13.21,1.143,.42,1.11,.179,i===4?ox:schiefer)
   B(x,13.23,1.243,.029,1.055,.023,black)
  }
 }
 for(const b of m.props){
  const {x,y,z,w,h,d}=b,H=y+h/2
  if(b.room==='Publikumsfoyer'&&b.type==='tresen'&&w>d){
   for(let j=0;j<4;j++){
    const X=x-.83+.46*j,Z=z+.18-.045*(j%3)
    B(X,H+.012,Z,.276,.017,.182,paper,0,0,.12*j)
    B(X,H+.023,Z,.125,.008,.046,j%2?ox:schiefer,0,0,.12*j)
    W(X-.097,H+.02,Z,X-.248,H+.02,Z-.135, .021,ox)
   }
  }
  if(b.room==='Presselounge'&&['tisch','bistro'].includes(b.type)){
   for(let j=0;j<3;j++){
    const X=x+(j-1)*w*.24,Z=z+(.31-.3*j)*d
    B(X,H+.016+j*.008,Z,.298,.018,.384,j%2?light:paper,14,0,.7*j)
    C(X+.05,H+.105,Z,.116,.12,.116,paper)
    C(X+.05,H+.166,Z,.107,.008,.107,nuss)
   }
  }
  if(b.room==='Maske'&&b.type==='bad'){
   B(x,H+.78,-25.35,1.43,1.42,.09,schiefer,6)
   B(x,H+.78,-25.29,1.25,1.29,.05,0x86aaa9,6)
   for(const s of [-1,1])for(let i=0;i<4;i++)k.ell(x+s*.622,H+.24+i*.36,-25.196,.114,.114,.108,warm,12)
  }
  if(b.room==='Maske'&&b.type==='stuhl'){
   B(x+.18,H-.21,z,.166,.61,.47,0x344753)
   B(x+.17,H+.015,z,.206,.072,.425,0x475d6b)
   W(x+.19,H-.013,z+.2,x-.17,H-.495,z+.22,.111,schiefer,'beam')
  }
 }
}

function terrasse(k,m,bewegt){
 const {box:B}=k,r=m.nodes.Dachterrasse
 // Die drei Fundamente kommen aus umfeld(). Ergänzt wird die Verkleidung
 // über der Flusskante sowie die freie Mittelachse unter der Westhälfte.
 B(157.25,17.72,14,19.41,11.93,11.58,stein,2)
 for(const z of [.05,27.95]){
  B(167,17.85,z,38.98,11.79,.21,stein,2)
  for(let j=0;j<9;j++){
   const x=149.83+4.24*j
   if(z>24&&Math.abs(x-167)<3.6)continue
   for(const y of [14.82,20.17]){
    B(x,y,z,2.26,3.23,.27,schiefer,6)
    B(x,y,z,.121,3.28,.36,steel,6)
    B(x,y-1.66,z,2.52,.12,.66,light)
   }
  }
 }
 for(const y of [3.44,8.17,13.21,18.64,23.38])B(186.48,y,14,.28,.324,28.12,stein,2)
 for(let i=0;i<6;i++){
  const z=2.38+i*4.65
  B(186.49,13.26,z,.16,19.82,.46,stein,2)
  for(const y of [10.4,15.84,21.04])B(186.491,y,z+1.54,.08,2.84,1.77,0x425963,6)
 }
 for(const z of [13.3,18.7])B(181.75,r.y+.016,z,8.74,.029,.078,messing,6)
 for(const x of [157.04,172.96])B(x,18.49,-14.6,.38,24.18,.43,schiefer,6)
 B(165,25.76,-14.58,16.23,.34,.54,schiefer,6)
 signaltafel(k,bewegt,165,30.5,-14.4,0,17.18)
 // Der öffentliche Bildschirm spiegelt sich nach der Sendung in den
 // Fenstern der beiden Brückenhäuser. Das Licht wandert von Haus zu Haus.
 for(const seite of [-1,1])for(let j=0;j<4;j++){
  const x=178.39+j*3.1,z=18+seite*49.38
  const reihe=k.begin(x,24,z)
  for(let i=0;i<3;i++){
   const y=20.67+i*3.88
   B(x,y,z,1.54,2.16,.045,(i+j)%3?warm:0x9ddad8,12)
   B(x,y,z-seite*.032,.084,2.19,.045,schiefer,6)
   B(x,y+.23,z-seite*.032,1.56,.082,.046,schiefer,6)
  }
  k.end()
  bewegt.push(s=>{reihe.visible=s.sw.abzug!=null&&s.t-s.sw.abzug>j*.54+(seite+1)*.52})
 }
}

function morgenrot(k,bewegt){
 const {box:B,cyl:C,sign:S}=k
 // Der Anbau schliesst an die Bestandsleuchten der Werkhalle an. Die
 // Fensterbank liegt unterhalb der Rollen, auch aus etwa 20 m Entfernung.
 B(216,16.95,30,23,34.6,61,0x987e66,2)
 B(215,19.91,3,23.04,41,33,0x8c7967,2)
 for(const [x,y,z,w,d] of [[216,34.31,30,23.62,62],[215,40.53,3,23.69,33.69]]){
  B(x,y,z,w,.37,d,schiefer,6)
  B(x+1,y+1,z+.29,6.2,1.84,7.45,steel,6)
  for(let j=0;j<3;j++)C(x-.43,y+2.23,z-2.2+2.59*j,2.02,.88,2.02,schiefer,7)
 }
 for(const z of [18.99,53.09]){
  B(201.64,14.11,z,5.98,28.66,.83,stein,2)
  B(201.64,28.49,z,6.52,.39,1.06,schiefer,6)
 }
 B(201.89,9.98,36.02,5.67,21.12,33.36,0x887966,2)
 for(let j=0;j<6;j++)B(198.91,14.26,21.97+5.56*j,.29,10.44,.59,stein,2)
 B(201.68,21.05,36.02,6.45,1.02,33.46,schiefer,6)
 B(201.68,27.71,36.02,6.46,.38,33.68,schiefer,6)
 k.quad(198.81,24.54,36.02,33.39,5.96,1,glas,8,0,-R)
 for(let i=0;i<=6;i++)B(198.77,24.54,19.33+i*5.56,.19,6.05,.15,schiefer,6)
 B(204.41,24.51,36.02,.155,6.03,33.39,0x24434d,6)
 B(198.69,29.31,36.02,.34,3.03,33.61,ox,6)
 S('MORGENROT   /   FREIE PRESSE',198.49,29.31,36.02,30.94,2.16,-R,white,ox)
 signaltafel(k,bewegt,203.23,30.12,3,-R,22.45)

 // Gestell und Farbwerke mit fünf Übergabewalzen.
 B(201.17,22.01,35.68,3.61,.69,29.9,schiefer,6)
 for(let j=0;j<5;j++){
  const z=22.41+4.11*j
  B(201.16,23.45,z,3.38,2.58,1.08,ox,6)
  B(199.44,23.45,z,.092,2.2,.19,red,6)
  C(201.16,23.87,z+1.92,1.78,3.22,1.78,steel,6,0,0,R)
  C(199.49,23.87,z+1.92,.91,.17,.91,charcoal,6,0,0,R)
  C(199.38,23.87,z+1.92,.32,.11,.32,messing,6,0,0,R)
 }
 B(201.16,24.77,31.81,3.16,.105,20.36,schiefer,6)
 B(201.16,24.04,45.35,3.16,.118,7.061,schiefer,6,.211)
 B(201.16,23.12,50.12,3.25,.38,3.55,0x244b69,6)
 for(const z of [21.14,50.08]){
  B(201.16,23.57,z,3.61,1.81,1.91,schiefer,6)
  B(201.16,z<30?25.23:24.62,z,4.38,.36,3.02,schiefer,6)
  B(199.03,23.82,z,.18,z<30?3.18:2.01,3.02,ox,6)
 }
 const licht=k.begin(201.16,26.8,36.02)
 for(let i=0;i<6;i++){
  const z=22.11+5.55*i
  B(201.13,26.78,z,4.39,.148,.34,warm,12)
  B(204.26,25.26,z,.068,2.84,4.75,0x9d7c52,6)
 }
 k.end()
 bewegt.push(s=>licht.visible=s.sw.signal===1)
 const lauf=[]
 for(let i=0;i<8;i++){
  const g=k.begin(201.16,24.9,22)
  g.name='Morgenrot · Bogen '+i
  B(201.16,24.9,22,3.82,.138,2.62,paper,14)
  B(201.16,24.98,22.93,2.54,.028,.467,ox)
  for(const s of [-1,1])B(201.16+s*.586,24.983,21.64,1.013,.031,.872,schiefer)
  // Ein sichtbarer Umschlag am Falz macht den Transport auch auf
  // Augenhöhe lesbar, wo die Oberseite eines flachen Bogens fast verschwindet.
  B(199.25,24.52,22,.063,.78,2.62,paper,12)
  B(199.21,24.64,22.71,.025,.31,.852,ox)
  for(const y of [24.34,24.54,24.74])B(199.21,y,21.49,.025,.069,1.11,charcoal)
  k.end();lauf.push(g)
 }
 bewegt.push(s=>{
  // Alte Stände ohne Sendestart behalten ihre absolute Zeitbasis.
  const takt=s.sw.signal!==1?0:s.sw.sendestart==null?s.t*.24:Math.max(0,s.t-s.sw.sendestart)*.166
  for(const [i,q] of lauf.entries()){
   const z=22+((i/8+takt)%1)*26.62
   q.position.z=z
   q.position.y=24.9-Math.max(0,z-42)*.214
   q.rotation.x=Math.min(1,Math.max(0,z-41.5))*.211
  }
 })
}

function abfahrt(k,bewegt){
 const {box:B,wire:W}=k,x=193.17,y=21.82
 // Bedruckte Bogen laufen bei y=24.90. Selbst das Lastwagendach endet
 // unter der Sichtlinie vom westlichen Rand der Abschlusszone zur Maschine.
 B(x,y-.39,8,7.24,.78,212,0x595954,4)
 for(const s of [-1,1]){
  const X=x+3.35*s
  B(X,y+.149,8,.26,.298,212,light,17)
  B(X,y+.51,8,.092,.109,212,steel,6)
  B(X,y-1.41,8,.52,1.31,212,schiefer,6)
  for(let i=0;i<=53;i++)B(X,y+.28,-98+4*i,.097,.54,.105,schiefer,6)
 }
 for(let i=0;i<21;i++)B(x+1.77,y+.011,-91+9.6*i,.139,.022,4.25,paper)
 // Zwei seitliche Widerlager, vier schlanke Pfeiler mit V-förmigen Köpfen.
 for(const z of [-72,90]){
  B(x,9.77,z,10.14,19.98,21,stein,2)
  for(const s of [-1,1])B(x+s*4.91,17.47,z,2.4,23.1,24.12,0x8c7c67,2)
  B(x,28.16,z,12.15,1.44,24.12,schiefer,6)
 }
 for(const z of [-49,-12,25,62]){
  B(x,7.47,z,3.04,16.14,3.7,stein,17)
  B(x,19.2,z,7.23,1.22,4.16,stein,17)
  for(const s of [-1,1])W(x+s*.81,13.31,z,x+s*2.83,19.25,z,1.6,stein,'beam')
 }
 for(const z of [-44,80]){
  // Das Brückenhaus steht auf zwei Wangen. Unter dem Bogen bleibt der
  // Arm zwischen Terrasse und Viadukt bis zum nächsten Ufer sichtbar.
  B(183.16,23.21,z,12.2,16,25,0x8e7a64,2)
  B(183.16,15.24,z,12.79,.56,25.69,stein,17)
  for(const s of [-1,1]){
   B(183.16+s*5.07,7.27,z,2.06,15.9,25,0x8d8273,2)
   B(183.16+s*5.07,1.06,z,2.49,2.6,25.49,0x59605b,17)
   B(183.16+s*5.07,10.21,z,2.49,.51,25.5,stein,17)
  }
  for(let i=0;i<19;i++){
   const a=(i+.5)*P/19,x=183.16+4.36*Math.cos(a),h=10.54+3.81*Math.sin(a)
   B(x,(15.21+h)/2,z,.84*Math.sin(a)+.02,15.22-h,24.96,0x95866e,17)
   B(x,h,z,.77,.74,25.44,i===9?paper:stein,17,0,0,a-R)
  }
  B(183.16,31.21,z,13,.53,26,schiefer,6)
  for(let i=0;i<3;i++)for(let j=0;j<4;j++)B(178.39+j*3.1,20.67+i*3.88,z+(z<0?12.56:-12.56),1.67,2.32,.12,schiefer,6)
 }
 const kolonne=['van','truck','truck','van'].map((kind,i)=>{
  const v={kind,id:'Abzug '+i,sitze:[],x,y,z:56+i*11.4,yaw:0,hp:1,maxHP:1,door:0,speed:0}
  return {v,w:modell(k,v)}
 })
 bewegt.push(s=>{
  const t=s.sw.abzug==null?0:Math.max(0,s.t-s.sw.abzug)
  const weg=t<2?t*t*1.58:6.32*(t-1)
  for(const [i,{v,w}] of kolonne.entries()){
   v.z=56+i*11.4-weg
   v.speed=Math.min(t*3.16,6.32)
   v.gone=v.z < -74 // unter der Überbauung, hinter dem nördlichen Portal
   w.update(v,s)
  }
 })
}

export function medienhaus(k,m,c,bewegt,stadt){
 saal(k,m,bewegt)
 regie(k,m,bewegt)
 foyer(k,m,bewegt)
 terrasse(k,m,bewegt)
 morgenrot(k,bewegt)
 abfahrt(k,bewegt)
 // Gegenhang hinter den Viaduktportalen.
 for(let j=0;j<9;j++){
  const x=112+17.23*j
  stadt(k,x,-1,142+(j%3)*4,17.06,19+5*(j%4),16.28,[0x9c866e,0xa89a84,0xb4a282][j%3],[0],true)
 }
 // Wohnhäuser hinter der Werkstatt und der öffentlichen Treppe.
 for(const [x,z,h] of [[35,-34,17],[50,-36,14],[64,-33,19],[140,-35,18],[155,-37,14],[169,-35,16]])
  stadt(k,x,11.81,z,14.38,h,14.85,stein,[2],true)
}

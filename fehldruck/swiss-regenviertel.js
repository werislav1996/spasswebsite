// Zürich 22.15. Aufgesetzte Bleche, Rinnen und Bodenfarbe liegen auf
// den bereits begehbaren Flächen. Alle Pfosten und Dächer stehen im Plan.
import {paper,steel,charcoal,light,slate,black} from './world-ink.js'
const P=Math.PI,R=P/2,blech=0x2f605c,gelb=0xf1bd59,warm=0xffda8d,blau=0x17487a
const fort=(t,start,dauer)=>start==null?0:Math.min(1,Math.max(0,(t-start)/dauer))
function nah(k,bewegt,x,z,zeichnen){
 const g=k.begin(x,0,z)
 zeichnen()
 k.end()
 bewegt.push((s,o)=>{g.visible=!(o.low||o.mobile)||Math.hypot(s.p.x-x,s.p.z-z)<30})
}
function wohnen(k,bewegt){
 const {box:B,ell:E,sign:S,wire:W,flat:F}=k
 // Farbige Stirnbänder an beiden Seiten des Trockenplatzes.
 for(const s of [-1,1]){
  const z=34+s*3.53
  B(23.82,3.59,z,10.08,.397,.099,blech)
  B(23.82,3.403,z,10.13,.057,.126,gelb,12)
  B(23.82,3.21,z-s*.137,3.515,.461,.078,blech)
  S('HOF   17',23.82,3.21,z-s*.137+s*.044,2.565,.347,s>0?0:P,paper,blech)
  B(23.82,3.506,z-s*.685,3.88,.058,.168,warm,12)
  for(const x of [19.04,28.6]){
   W(x,2.53,34+s*3.28,x+Math.sign(23.82-x)*1.07,3.57,34+s*3.28,.095,blech,'box')
   B(x,1.053,34+s*3.28,.173,.175,.173,gelb)
  }
 }
 for(let i=0;i<17;i++)B(19.05+i*.596,3.767,34,.055,.055,6.99,0x70938b)
 for(const x of [19.2,28.44])B(x,3.77,34,.126,.14,7.08,blech)
 F(23.82,.021,34,8.879,6.137,0xb6916b,13)
 // Die Fahrradständer stehen im Regenschatten, aussen glänzt die Traufkante.
 F(-21.164,.019,60,4.363,6.729,0x746e60,17)
 for(const x of [-23.36,-18.97])B(x,.026,60,.084,.025,6.9,steel)
 S('VELO',-19.148,2.223,60,1.61,.345,R,paper,blech)
 // Westfenster an der östlichen Häuserzeile. Zwei schwere Stoffbahnen
 // laufen zu, die Silhouette bleibt dahinter und erscheint nicht erneut.
 const x=31.5,y=5.135,z=25+(2.5-1)*(19-.7)/6
 B(x-.26,y,z,.036,1.67,1.59,0xf3b879,12)
 E(x-.319,y+.215,z-.162,.111,.291,.247,0x53382d)
 E(x-.315,y-.413,z-.17,.143,1.085,.565,0x62463c)
 for(const s of [-1,1]){
  const g=k.begin(x-.401,y,z+s*.831)
  B(x-.401,y,z+s*.421,.046,1.714,.848,0x873e36,14)
  for(let j=0;j<6;j++)B(x-.435,y,z+s*(.074+.137*j),.041,1.694,.057,0xb25b43,14)
  k.end()
  bewegt.push(a=>{
   const v=fort(a.t,a.sw.vorhangAb,1.08),d=v*v*(3-2*v)
   g.scale.z=.16+.84*d
  })
 }
 B(x-.47,y,z,.045,1.818,.064,blech)
 B(x-.467,y+.82,z,.047,.083,1.861,blech)
 B(x-.47,y-.873,z,.287,.083,1.89,0xb59470)
 nah(k,bewegt,17,49,()=>{
  // Die Holzauflage folgt den vorhandenen Betonrändern.
  for(const [x,z] of [[17.78,50.06],[-6.83,67.77]]){
   for(let j=0;j<3;j++)B(x,.399,z+1.61-j*.109,3.22,.046,.098,0xba814f,19)
  }
 })
}
function fahrgast(k,bewegt){
 const {box:B,ell:E,wire:W}=k
 const x=20.27,z=167.54,y=4.113
 // Mantel, Schal und Umhängetasche. Die Glieder schwingen beim Weglaufen
 // gegengleich. Der Weg führt westlich um das Ende der Wartewand.
 const mantel=0xb78039,haar=0x392926,hose=0x2a3644
 const koerper=k.begin(x,y,z)
 E(x,y+1.506,z,.213,.296,.235,0xc98d6d)
 E(x,y+1.59,z-.026,.247,.207,.243,haar)
 E(x,y+1.485,z-.073,.252,.288,.174,haar)
 for(const s of [-1,1]){
  E(x+s*.044,y+1.524,z+.107,.029,.016,.018,haar)
  E(x+s*.107,y+1.496,z+.012,.031,.064,.052,0xb87d5e)
  B(x+s*.043,y+1.555,z+.109,.051,.014,.013,haar)
 }
 E(x,y+1.493,z+.115,.035,.049,.046,0xb47959)
 B(x,y+1.446,z+.107,.066,.009,.017,0x794638)
 E(x,y+1.368,z,.31,.134,.319,0x993c30)
 E(x,y+1.09,z,.42,.628,.289,mantel)
 B(x,y+1.111,z+.144,.012,.381,.009,0x604427)
 for(let j=0;j<4;j++)E(x+.035,y+1.242-.083*j,z+.143,.022,.023,.014,haar)
 E(x,y+.871,z,.444,.366,.336,mantel)
 W(x-.182,y+1.317,z+.077,x-.074,y+1.194,z+.157,.035,haar,'box')
 W(x-.074,y+1.194,z+.157,x+.209,y+.893,z+.16,.035,haar,'box')
 B(x+.209,y+.921,z,.131,.261,.296,haar,14)
 k.end()
 const teile=[]
 for(const s of [-1,1]){
  const bein=k.begin(x+s*.107,y+.808,z)
  E(x+s*.1,y+.627,z,.166,.494,.178,hose)
  E(x+s*.103,y+.265,z-.02,.131,.471,.123,hose)
  E(x+s*.103,y+.061,z+.047,.148,.119,.261,black)
  k.end()
  const arm=k.begin(x+s*.194,y+1.303,z)
  E(x+s*.212,y+1.154,z,.147,.354,.179,mantel)
  W(x+s*.215,y+1.046,z,x+s*.198,y+.934,z+.248,.126,mantel)
  E(x+s*.198,y+.925,z+.257,.089,.111,.127,haar)
  k.end()
  teile.push({bein,arm,s})
 }
 const weg=[[x,z],[9.71,167.66],[9.43,163.53],[5.37,161.15]]
 bewegt.push(a=>{
  const t=fort(a.t,a.sw.fluchtAb,5.8)*5.8
  let d=t*3.43,u=x,v=z,yaw=.45
  for(const [X,Z] of weg.slice(1)){
   if(d<=0)break
   const l=Math.hypot(X-u,Z-v),f=Math.min(1,d/l)
   yaw=Math.atan2(X-u,Z-v);u+=(X-u)*f;v+=(Z-v)*f;d-=l
  }
  const rennt=d<=0&&t>0,schritt=rennt?Math.sin(t*12.59):0
  const b=y+.042*Math.abs(schritt)
  koerper.position.set(u,b,v);koerper.rotation.set(rennt?.135:0,yaw,0,'YXZ')
  for(const {bein,arm,s} of teile){
   function glied(g,breite,h,a){
    g.position.set(u+s*breite*Math.cos(yaw),b+h,v-s*breite*Math.sin(yaw))
    g.rotation.set(a,yaw,0,'YXZ')
   }
   glied(bein,.107,.808,s*schritt*.76)
   glied(arm,.194,1.303,-s*schritt*.59)
  }
 })
}
function verkehr(k,bewegt){
 const {box:B,flat:F,wire:W,sign:S}=k
 // Weiss emailliertes Dachband und durchgehend beleuchtete Linienanzeige.
 for(const s of [-1,1]){
  B(20.5,7.2,166.95+s*1.91,16.16,.247,.103,blau)
  B(20.5,7.087,166.95+s*1.948,16.19,.05,.073,paper,12)
 }
 for(const x of [15.12,25.91])B(x,7.111,167.5,3.224,.057,.219,0xdef5ff,12)
 for(const x of [15.32,20.5,25.68])B(x,5.64,165.75,.079,2.96,.085,blech)
 for(const z of [144.06,148.4,152.74]){
  B(18,7.969,z,10.96,.107,.203,slate)
  B(18,7.895,z,4.106,.072,.132,warm,12)
 }
 for(const x of [12.556,23.444]){
  W(x,1.095,138,x,5.095,160.5,.068,steel)
  for(let j=0;j<8;j++){
   const z=138.29+3.125*j,h=4*(z-138)/22.5
   B(x,.55+h,z,.048,1.106,.048,slate)
  }
 }
 // Gebrochener Lichtsaum auf nassem Asphalt. An der Querung setzt
 // die weisse Haltekante aus, der Fussweg bleibt bündig.
 for(const [x,w] of [[-19.75,99.1],[45.75,23.65]])B(x,4.052,170.43,w,.018,.112,0xded7ba)
 for(const x of [13.68,24.61,29.21,36.19]){
  F(x,4.071,172.87,2.08,5.463,0x6499bb,13)
  for(let i=0;i<8;i++)F(x+.27*Math.sin(17*i),4.074,171.32+i*.419,.51+.29*Math.sin(i*2),.156,0xacc4c8,13)
 }
 S('4',13.18,7.57,165.23,.72,.704,P,paper,blau)
 S('4',27.82,7.57,165.23,.72,.704,P,paper,blau)
 fahrgast(k,bewegt)
}
function beladung(k,m,bewegt){
 const {box:B,wire:W,cyl:C,sign:S}=k
 for(const {x,z,type,farbe:c,h} of m.strassenraum){
  if(type==='druckgut'){
   for(const i of [-1,0,1])B(x+i*.706,4.072,z,.158,.144,1.14,0x996840,19)
   for(let j=0;j<6;j++)B(x,4.138,z+(j-2.5)*.19,1.61,.04,.162,0xc58b58,19)
   for(let j=0;j<c;j++){
    B(x,4.37+.424*j,z,1.572,.418,1.098,j%2?0xac8e64:0xd5bb8e,14)
    for(const u of [-1,1])B(x+u*.424,4.37+.424*j,z,.041,.423,1.107,blech)
   }
   for(const u of [-1,1])B(x,4+h-.189,z+.557*u,.374,.178,.012,paper)
  }else if(type==='rollbox'){
   B(x,4.982,z,2.142,1.401,1.435,c,6)
   for(const u of [-1,1]){
    for(const a of [-1,1])C(x+u*.877,4.148,z+a*.598,.296,.087,.296,charcoal,0,R)
    B(x,5.642,z,2.161,.175,1.45,0x497f70)
    B(x,5.086,z+u*.72,1.266,.495,.022,0xd7d2af)
    S('ALTPAPIER',x,5.086,z+u*.737,1.157,.231,u>0?0:P,blech,0xd7d2af)
   }
  }
 }
 // Entlang der alten Maschinenhalle haben die Lieferbuchten eigene
 // Rollgitter, Stossfänger und nach unten gerichtete Arbeitsleuchten.
 for(const x of [91.31,102.52]){
   const z=229.54
   B(x,6.212,z,6.124,4.417,.094,blech,6)
   for(let i=0;i<15;i++)B(x,4.17+.277*i,z+.061,6.048,.046,.054,steel)
   for(const a of [-1,1])B(x+a*2.987,4.576,z+.178,.228,1.152,.238,charcoal)
   B(x,8.463,z+.396,6.937,.26,1.059,slate)
   B(x,8.269,z+.735,4.119,.071,.18,warm,12)
   W(x-3,8.374,z+.735,x+3,8.374,z+.735,.093,steel)
   k.flat(x,4.024,z+2.812,7.072,5.91,warm,13)
 }
 nah(k,bewegt,94,236,()=>{
  for(let j=0;j<106;j++){
   const x=78.3+42.7*((j*.618034)%1),z=229.77+5.462*((j*.3719)%1)
   B(x,4.015,z,.098+.028*(j%4),.026,.076,j%2?0x716a5e:0x999189,0,0,j*1.72)
  }
 })
}
function betrieb(k,bewegt){
 const {box:B,sign:S,flat:F,wire:W}=k
 // Fenster der Pförtnerloge zum Trottoir und in die Einfahrt.
 for(const x of [24.63,26.32,28.01]){
  B(x,6.123,187.428,1.677,1.865,.106,blech)
  B(x,6.123,187.355,1.536,1.676,.05,x<25?0xbb915f:0x455a61,12)
  B(x,6.579,187.307,1.56,.075,.044,blech)
 }
 B(26.321,5.178,187.32,5.166,.152,.457,slate)
 S('LOGE',26.27,7.628,187.397,2.618,.462,P,paper,blech)
 for(const z of [190.05,192.24,194.43,198.51,200.7,202.89]){
  B(29.055,6.194,z,.107,2.082,2.147,blech)
  B(29.128,6.21,z,.055,1.861,1.955,z<196?0x3c5660:0xe2b470,12)
  B(29.163,6.614,z,.082,.075,1.984,blech)
  B(29.194,5.145,z,.43,.106,2.18,slate)
  if(z>198)for(let i=0;i<6;i++)B(29.19,7.059-i*.116,z,.056,.051,1.977,0x917453)
 }
 // Beide Stirnseiten der Durchfahrt. Der hohe Querbau verdeckt die
 // hintere Torkante aus der Ferne. Dieselbe Farbfolge wiederholt sich dort.
 for(const z of [187.41,210.45,211.55]){
  const a=z>211?0:P
  B(z<190?41.25:46,8.946,z,z<190?24.41:14.92,.843,.134,0x9f392c)
  S('MORGENROT    /    DRUCKEREI',z<190?41.25:46,8.944,z+Math.cos(a)*.081,z<190?13.8:11.46,.695,a,paper,0x9f392c)
  for(const x of z<190?[29.54,52.96]:[39.04,52.96]){
   B(x,6.453,z,.879,4.846,.127,slate)
   for(let j=0;j<4;j++)B(x,4.582+j*.45,z+Math.cos(a)*.09,.869,.216,.074,j%2?charcoal:gelb)
  }
 }
 for(const z of [188.4,196.2,204.15,209.4]){
  B(z<205?41.25:46,9.243,z,z<205?23.68:13.64,.221,.205,charcoal)
  B(46,9.102,z,5.306,.085,.217,warm,12)
  F(46,4.032,z,9.125,5.422,gelb,13)
 }
 for(const x of [29.5,53])for(const z of [188.21,196.18,204.05]){
  W(x,7.72,z,x+Math.sign(46-x)*1.86,9.261,z,.19,steel,'box')
 }
 for(const z of [244.55,246.03]){
  F(108.76,4.026,z,123.61,.261,0x273335)
  for(const s of [-1,1])F(108.76,4.028,z+s*.132,123.61,.041,steel)
  for(let j=0;j<26;j++){
   const x=49.18+j*4.742
   F(x,4.029,z,4.686,.139,0x416171)
   F(x+.6*Math.sin(j),4.031,z,.305+1.27*Math.cos(j*.51)**2,.094,j<3||j>22?warm:0x9bc7c6,12)
  }
 }
 for(const x of [45.26,46.74]){
  F(x,4.026,215.62,.249,57.4,charcoal)
  F(x,4.028,215.62,.123,57.4,0x537482)
  for(let j=0;j<14;j++)F(x,4.03,189.44+4.073*j,.087,.52+(j%3)*.32,j<6?warm:light,13)
 }
 for(let j=0;j<=19;j++)F(50+j*6,4.021,246.2,.028,20.4,0x56534e)
 for(const z of [237.9,242.1,248.71,254.64])F(108,4.022,z,117.98,.031,0x534f48)
 // Abgeriebene Randmarkierungen in unregelmässig belegten Buchten.
 for(let j=0;j<13;j++){
  const x=75+j*3.42
  F(x,4.026,253.39,.093,3.84,0xb5a277)
  F(x+.19,4.027,251.12,.491,.087,0xd2b977)
  if(j%4!==1)F(x,4.027,255.88,.096,.44,0xcab381)
 }
 for(const z of [238,249.24]){
  B(171.32,6.05,z,.121,4.1,3.762,0x475e5c,6)
  for(let j=0;j<14;j++)B(171.24,4.16+j*.273,z,.063,.033,3.75,steel)
  B(171.005,8.094,z,.592,.298,4.09,blech)
 }
 B(171.283,7.208,244,.127,.681,4.703,blech)
 S('PAPIERLAGER',171.21,7.208,244,4.075,.459,-R,paper,blech)
 S('PERSONAL',163.534,6.886,244.2,.924,.228,-R,paper,blech)
 for(const z of [243.02,244.983])B(171.311,5.14,z,.141,2.28,.104,gelb)
 B(170.687,8.177,244,.164,.076,3.782,warm,12)
 F(169.1,4.03,244,6.154,5.581,warm,13)
 for(const [z,breite,titel,h] of [[248,8,'VERSAND   /   01',8.766],[255.8,2.456,'PERSONAL',6.948]]){
  B(245.68,h,z,.216,.454,breite,blech)
  S(titel,245.802,h,z,breite*.85,.343,R,paper,blech)
  B(246.61,8.927,z,.261,.119,breite*.76,warm,12)
  F(249.49,4.031,z,7.737,breite*.92,gelb,13)
 }
 for(const z of [243.83,252.17]){
  B(245.736,6.313,z,.257,4.617,.264,slate)
  for(let i=0;i<4;i++)B(245.891,4.27+i*.384,z,.067,.194,.257,gelb)
  F(251.569,4.024,z,11.474,.128,gelb)
 }
 nah(k,bewegt,245.5,248,()=>{
  for(let i=0;i<15;i++)B(245.583,8.685,244.231+.535*i,.138,.107,.173,steel)
  for(let i=0;i<18;i++)F(254.1,4.025,244.2+.457*i,.859,.142,0xcba95d,0,.5)
 })
}
export function regenviertel(k,m,bewegt){
 wohnen(k,bewegt)
 verkehr(k,bewegt)
 betrieb(k,bewegt)
 beladung(k,m,bewegt)
}

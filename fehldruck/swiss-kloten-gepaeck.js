// Hinter den Fenstern der Westannahme läuft eine weitere Zuführung. Die
// Aufgabe, der orange Koffer und der Wagen tragen alle dieselbe weisse Binde.
const stahl=0x344456,alu=0x95a5ad,blau=0x113b61,schwarz=0x171f26,
 gelb=0xffc34b,weiss=0xe1f3fa,gruen=0x11705e,orange=0xd46127,R=Math.PI/2

function koffer(B,x,y,z){
 B(x,y,z,.82,.47,.6,orange,6)
 B(x+.14,y,z,.087,.478,.612,weiss)
 B(x-.1,y+.248,z,.32,.042,.11,schwarz)
}
function west(k,bewegt,S){
 const {box:B,cyl:C}=k
 // Glasfronten in den drei aufeinander folgenden Gängen. An der Innenecke
 // sitzt die Weiche. Der zweite Arm führt zur Annahme für Sperrgepäck.
 for(const [l,r,z] of [[-121.5,-52.93,50.48],[-47.93,-6,13.35],[-61.5,0,2.32]]){
  const x=(l+r)/2,w=r-l
  B(x,-.08,z-.84,w,.16,3.84,stahl,17)
  B(x,3.45,z-.84,w,.13,3.84,alu,6)
  B(x,1.71,z-2.68,w,3.42,.16,alu,17)
  if(z!==50.48)for(const j of [l,r])B(j,1.71,z-.8,.16,3.42,3.83,stahl)
  for(let u=l+2.7;u<r;u+=8.4){
   B(u,2.99,z,.11,.08,1.37,weiss,12)
   B(u,1.66,z-2.54,.27,3.31,.17,stahl)
  }
  if(z===2.32)continue // Hauptlinie aus der Bandwarte
  B(x,.65,z,w,.32,1.29,blau)
  B(x,.827,z,w,.062,1.14,schwarz,18)
  for(let u=l+1.25;u<r;u+=3.67)B(u,.27,z,.2,.54,1.12,stahl)
  for(const X of [l+.72,r-.72]){
   for(const j of [-1,1])B(X,.93,z+j*.63,1.51,1.86,.11,stahl)
   B(X,1.895,z,1.51,.14,1.39,blau)
   B(X,1.34,z,.08,.97,1.16,schwarz,7)
   B(X,1.65,z+.702,.29,.09,.042,gelb,12)
  }
  for(let u=l+9;u<r-5;u+=15.7){
   for(const s of [-1,1])B(u,1.24,z+s*.59,.096,.89,.106,alu)
   B(u,1.689,z,.23,.13,1.36,stahl)
   B(u,1.53,z+.65,.111,.104,.061,0x70eabb,12)
   for(let j=0;j<8;j++)B(u+1+j*.22,.86,z+.62,.047,.65,.059,gelb)
   B(u+1.77,1.155,z+.62,1.61,.09,.065,gelb)
  }
  const n=z===50.48?4:2
  for(let i=0;i<n;i++){
   const start=l+.72,weg=w-1.44,gruppe=k.begin(start,0,z)
   if(i===0)koffer(B,start,1.095,z)
   else B(start,1.081,z,.97,.446,.65,[0,gruen,blau,0x99543e][i],6)
   k.end()
   bewegt.push((s,o)=>{gruppe.position.x=start+((o.motion?5:s.t*1.33)+i*weg/n)%weg})
  }
 }
 // Die Westseite der Längsverglasung dient als Ausgabe- und Prüfplatz.
 B(-54.93,-.08,33.59,4.04,.16,28.52,stahl,17)
 B(-54.93,3.46,33.59,4.04,.15,28.52,alu)
 B(-56.88,1.73,33.59,.16,3.46,28.52,stahl,6)
 B(-54.93,1.73,19.4,4.04,3.46,.17,alu)
 B(-54.11,.65,35.14,1.22,.35,26.66,blau)
 for(let z=22;z<48;z+=.36)C(-54.11,.843,z,.113,1.07,.113,alu,6,0,0,R)
 for(const z of [22,28,34,40,46]){
  B(-54.11,.27,z,1.08,.54,.19,stahl)
  B(-54.67,3.225,z,2.67,.117,.25,weiss,12)
  B(-56.716,1.54,z,.13,2.41,3.71,alu,7)
 }
 for(const z of [23.5,25.63,36.55,44.9])koffer(B,-54.11,1.14,z)
 for(const z of [22.12,40.14,47.16]){
  for(const s of [-1,1])B(-54.11+s*.65,1.094,z,.13,2.188,1.33,blau)
  B(-54.11,2.12,z,1.37,.141,1.33,alu)
  B(-54.11,1.46,z,1.24,1.09,.086,schwarz,7)
  B(-53.38,1.67,z,.05,.1,.48,gelb,12)
 }
 B(-54.86,.58,29.71,2.76,1.16,3,stahl)
 B(-54.1,1.49,29.71,.65,.65,2.35,0xa7734b,14)
 for(const j of [-1,1])B(-54.1,1.49,29.71+j*.74,.67,.67,.083,gelb)
 B(-53.395,1.25,32.05,.33,1.41,.86,blau)
 B(-53.21,1.72,32.05,.11,.54,.83,schwarz)
 B(-53.147,1.72,32.05,.021,.42,.711,gruen,12)
 S('ANNAHME WEST    /    SPERRGUT',-52.743,3.14,29.72,5.26,.57,R,gruen)
 S('WEICHE   /   04',-52.743,3.14,43.57,3.75,.55,R)
 S('ZUR SORTIERUNG   →',-50.43,2.94,14.46,4.34,.51,0)
 S('←   Ankunft    /    04',-52.84,2.26,16.875,4.11,.61,R)
 S('Ankunft    /    04    →',-50.43,2.29,56.413,4.11,.61,Math.PI)
 S('04    /    TRANSFER',-83.24,3.12,51.691,5.83,.67,0,gruen)
}

// Hinter der geöffneten Bordwand liegt bereits eine erste Lage Gepäck.
function ruecklauf(k,S){
 const {box:B,cyl:C}=k
 // Leicht geneigte Rollen auf zwei Böcken. Der letzte Zylinder liegt
 // auf Höhe der Ladefläche, direkt hinter der Lichtschranke.
 for(let j=0;j<12;j++)C(15.31+.167*j,.788-.0146*j,30.75,.113,.99,.113,alu,6,R)
 for(const x of [15.43,17.05])B(x,.309,30.75,.166,.618,.99,stahl)
 B(16.225,.597,30.75,2.038,.161,1.04,blau,6,0,0,-.087)
 B(18.38,.506,30.75,2.3,.292,1.08,blau,6)
 B(19.492,.929,30.75,.088,.611,1.136,alu,7)
 for(const j of [-1,1]){
  const z=30.75+j*.55
  B(16.22,.78,z,2.06,.21,.068,alu,6,0,0,-.087)
  B(18.38,.85,z,2.3,.77,.079,alu,7)
  B(18.38,1.223,z,2.3,.085,.104,gelb)
  B(17.11,1.08,z,.13,.57,.16,stahl)
  B(17.11,1.29,z+j*.088,.103,.089,.027,0x78efae,12)
  for(const x of [17.62,19.13]){
   C(x,.224,z,.448,.125,.448,schwarz,6,R)
   C(x,.224,z+j*.06,.197,.09,.197,alu,6,R)
  }
  S('03   /   B14',18.38,.887,z+j*.046,1.32,.347,j===1?0:Math.PI)
 }
 B(18.38,.662,30.75,2.18,.043,.99,schwarz,18)
 koffer(B,18.84,.92,30.75)
 koffer(B,18.84,1.417,30.75)
 koffer(B,16.59,.98,30.75)
 B(15.54,1.13,31.37,.41,.53,.18,blau)
 B(15.54,1.15,31.257,.23,.19,.061,gelb,12)
 // Die Beschriftung ist aus der Halle und von der Wendeseite lesbar.
 for(const x of [15.43,19.68])B(x,4.94,30.7,.067,3.31,.067,stahl)
 B(17.55,3.19,30.7,4.52,.61,.13,blau)
 for(const j of [-1,1])S('LADEPLATZ    03    /    B14',17.55,3.19,30.7+j*.074,4.46,.56,j===1?0:Math.PI)
 for(const z of [29.91,31.6])k.flat(18.6,.023,z,4.9,.104,gelb)
 for(let i=0;i<4;i++)k.flat(20.76,.024,30.16+i*.38,.5,.116,gelb,0,-.58)
}
function aufsichten(k,S){
 const {box:B,cyl:C}=k
 // Störungsanzeige an der Innenseite des Podests. Zwei schmale Kopien
 // stehen quer zur Laufrichtung, schon von den Treppen aus sichtbar.
 B(-66.34,2.985,-8.23,.19,1.09,2.33,stahl)
 S('B14    /    BANDWARTE',-66.23,3.32,-8.23,2.25,.278,R)
 B(-66.22,2.913,-8.23,.032,.42,2.14,schwarz)
 for(let i=0;i<6;i++){
  B(-66.189,2.912,-9.03+i*.32,.036,.083,.27,i===3?gelb:0x7fd9a5,12)
  B(-66.117,2.455,-9.03+i*.32,.13,.074,.139,i===3?orange:alu)
 }
 for(const j of [-1,1]){
  B(-65.39,3.54,-8.23+j*1.17,2.1,.46,.107,stahl)
  S('B 14     /    03   OK',-65.39,3.54,-8.23+j*1.236,2.06,.38,j>0?0:Math.PI,gruen)
 }
 B(-66.361,4.097,-8.23,.111,1.51,2.31,alu,7)
 B(-66.238,4.181,-8.23,.149,.071,2.14,weiss,12)
 for(const y of [.907,2.61])B(36.25,y,9.038,.27,.11,4.43,stahl)
 for(const j of [-1,1])S('B 14     /    SORTIERBAND',36.25+j*.093,3.07,9.0375,3.96,.59,j*R)
 // Der Rollenwechsel findet an der Nordwerkbank statt. Der Ausbau zeigt
 // die freien Lagerstellen und eine der ausgebauten Rollen im Halter.
 const x=41.82
 B(x,1.715,11.362,2.52,1.12,.114,stahl,7)
 S('ROLLE   /   B 14',x,2.064,11.427,2.23,.29,0)
 for(const j of [-1,1]){
  B(x+j*.886,1.53,11.531,.155,.57,.15,blau)
  C(x+j*.886,1.58,11.639,.189,.095,.189,schwarz,6,R)
 }
 C(x+.06,1.142,12.071,.249,1.51,.249,alu,6,0,0,R)
 for(const j of [-1,1]){
  B(x+.06+j*.586,.96,12.071,.119,.31,.277,blau)
  C(x+.06+j*.797,1.142,12.071,.091,.176,.091,schwarz,6,0,0,R)
 }
 B(x,2.4,11.731,2.66,.111,.68,stahl)
 B(x,2.325,11.883,2.47,.059,.16,weiss,12)
}
function ausfahrt(k,S){
 const {box:B,flat:F,wire:W}=k
 // Das äussere Band liegt am Fussweg, die zwei gelben Ränder umschliessen
 // die Fahrbahn und treffen tangential auf die Öffnung in der Ostwand.
 for(const j of [-1,1]){
  F(46.125+j*2,.035,71.5,.134,19,gelb)
  const r=6-j*2
  for(let n=0;n<14;n++){
   const a=(n+.5)*R/14
   F(52.125-r*Math.cos(a),.035,81+r*Math.sin(a),.134,r*.116+.016,gelb,0,a)
  }
  F(52.64,.035,87-j*2,1.062,.134,gelb)
  for(let i=0;i<6;i++){
   const a=(i+.5)/6
   F(53.125+2.73*a,.035,87-j*(2+1.37*a),.14,.545,gelb,0,R+j*.465)
  }
 }
 // Leitlicht, Kabelversorgung und zwei von der Fahrbahn aus erreichbare
 // Wartungskästen auf der anderen Seite der unterbrochenen Brüstung.
 for(const z of [67.5,76.5]){
  B(43.87,.997,z,.215,.093,7.69,stahl)
  for(const u of [-3.2,-1.6,0,1.6,3.2])B(43.87,.72,z+u,.205,.166,.51,weiss,12)
  F(42.37,.032,z,2.7,8.91,0x456869,17)
  B(39.42,1.28,z,.45,1.52,1.16,alu,7)
  B(39.667,1.58,z,.065,.43,.94,schwarz)
  B(39.716,1.58,z,.043,.104,.53,gelb,12)
  W(39.45,2.02,z,39.45,3.5,z,.089,stahl)
 }
 B(39.45,3.5,82,.22,.23,38.52,stahl,7)
 for(const z of [64,70,76,82,88])B(39.74,3,z,.33,.19,1.89,0x9fe5ed,12)
 for(const z of [84,90])B(52.96,1.72,z,.25,3.44,.14,0xb7ebed,12)
 B(52.96,3.594,87,.29,.593,6.27,stahl)
 S('GEPÄCK    /    B14    →',53.117,3.595,87,5.92,.521,R,gruen)
 S('B14    /    STANDPLATZ   ↑',52.798,3.595,87,5.92,.521,-R,gruen)
 // Südlich der Kurve ist Platz für die Instandhaltung, die Fahrspur
 // endet davor. Die Bodenmarken folgen hier den Stellflächen.
 for(const z of [94.6,100.7,106.8]){
  F(49.91,.024,z,5.35,.117,alu)
  F(42.08,.024,z,4.51,.117,alu)
 }
 for(const x of [40.73,51.6])B(x,3.65,99.8,.21,.14,14.88,0xfac68d,12)
 // Der Schlepper fährt eben weiter. Seitlich davon führt die gesicherte
 // Aussentreppe von der Werkstattgalerie zum unteren Betriebszugang.
 B(89.52,3.51,80.241,26.7,7.02,1.23,alu,17)
 B(90.56,4.48,80.88,2.37,2.92,.13,blau)
 S('B14   /   DIENST',90.56,5.61,80.959,2.12,.419,0)
 B(90.56,2.952,81.94,2.63,.19,2.27,stahl)
 B(90.56,4.01,83.03,2.61,.096,.098,gelb)
 for(const j of [-1,1]){
  const x=90.56+j*1.31
  B(x,2.02,83.03,.107,4.04,.107,stahl)
  for(let i=0;i<17;i++){
   const u=x+j*(i+.5)*.316,y=(17-i)*.179
   B(u,y-.085,82.04,.326,.17,1.95,stahl,7)
   B(u+j*.152,y-.039,82.04,.03,.063,1.955,alu)
   if(i%4===0)B(u,y+.43,82.96,.088,1.052,.092,stahl)
  }
  W(x,4.01,82.96,x+j*5.37,.97,82.96,.096,gelb)
  W(x,2.79,82.96,x+j*4.95,.02,82.96,.16,stahl)
  B(x+j*5.61,1.09,82.01,.199,2.18,2.097,stahl,7)
  B(x+j*5.61,1.63,83.071,.197,.081,.072,gelb,12)
 }
 B(89.43,-.14,81.92,26.83,.28,2.27,stahl,17)
}
export function umschlagBild(k,bewegt,schild){
 const S=(...args)=>schild(k,...args)
 west(k,bewegt,S)
 ruecklauf(k,S)
 aufsichten(k,S)
 ausfahrt(k,S)
}

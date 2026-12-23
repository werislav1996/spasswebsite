// Die Wandenden liegen auf den tatsächlichen Portalebenen. Bei schrägen
// Anschlüssen haben die zwei Seiten dadurch unterschiedliche Längen.
const schwarz=0x151e27,blau=0x153854,gruen=0x11645d,alu=0x8797a2,stahl=0x364857,
 licht=0xfff0d2,glas=0x9ec9d9,gelb=0xffc341,R=Math.PI/2
const gänge=[
 // Anfang, Ende, Boden, lichte Breite, Begrenzung jeweils durch x oder z
 [-268,22,-235.5,29.772,0,5,'Ecke','x'],
 [-208.5,36.78,-172.5,46.86,0,5.52,'x','x'],
 [-158,-62,-141.5,-62,6,9.92,'x','x'],
 [-84.5,-62,-80,-62,6,9.92,'x','x'],
 // Der Steg zum Reisebüro füllt das Nordportal mit 7,20 m zwischen
 // den Brüstungsachsen. Die Glasfelder sitzen auf denselben Achsen.
 [-113,-81,-113,-89.5,6,7.31,'z','z'],
 [-174.94,-47,-175.625,-36,6,3.6,'z','z'],
 [-166.5,-30,-146,-30,6,3.6,'x','x'],
 [-130.1875,-37,-128.125,-40,6,3.6,'z','z'],
 [-168.351,-24,-160,-17.45,6,2.85,'z','x']
]
function feld([x,z,X,Z,y,w,anfang,ende]){
 const L=Math.hypot(X-x,Z-z),dx=(X-x)/L,dz=(Z-z)/L,winkel=Math.atan2(dx,dz)
 const ort=(s,t,h)=>[x+s*dz+t*dx,y+h,z-s*dx+t*dz]
 const einzug=(achse,s)=>achse==='x'?-s*dz/dx:achse==='z'?s*dx/dz:s>0?2.22:-.13
 return {x,y,z,X,Z,L,w,dx,dz,winkel,ort,ränder:[-1,1].map(j=>{
  const s=j*(w/2-.055)
  return {s,von:einzug(anfang,s),bis:L+einzug(ende,s)}
 })}
}
export function passagenBau(m,B){
 for(const g of gänge){
  const {x,y,z,X,Z,L,dx,dz,w,ort,ränder}=feld(g)
  m.daechergang.push({a:{x,y,z},b:{x:X,y,z:Z},dx:X-x,dz:Z-z,d2:L*L,rad:w/2,klang:y?'office':'stairs'})
  // Strahl- und Körperprüfung arbeiten mit achsparallelen Quadern. Kurze
  // Hüllen folgen der geraden Scheibe, die optische Fläche bleibt durchgehend.
  for(const {s,von,bis} of ränder){
   ;(m.stegScheiben??=[]).push({a:{x,y,z},x:X-x,z:Z-z,L,s,von,bis})
   const n=Math.max(1,Math.ceil(Math.min(Math.abs(dx),Math.abs(dz))*(bis-von)/.23))
   const l=(bis-von)/n
   for(let i=0;i<n;i++){
    // An den schrägen Zargen darf die äussere Ecke eines Prüfkörpers
    // den seitlichen Durchgang nicht verengen.
    const schritte=n>1&&(i<2||i>=n-2)?4:1,breite=l/schritte
    for(let j=0;j<schritte;j++){
     const mitte=von+l*i+breite*(j+.5)
     const b=B('Stegfenster',...ort(s,mitte,1.665),Math.abs(dx)*breite+.07,3.33,Math.abs(dz)*breite+.07,glas,8,'glass')
     b.modell=true
    }
   }
  }
  const n=Math.ceil(L/4.2),l=L/n
  for(let i=0;i<n;i++){
   B('Stegdach',...ort(0,l*(i+.5),3.42),Math.abs(dx)*l+Math.abs(dz)*w,.18,Math.abs(dz)*l+Math.abs(dx)*w,alu).modell=true
  }
 }
 // Der Durchlass bleibt offen. Die Leser flankieren den Eingang, nie
 // die Lauflinie zwischen Stapeln, Treppe und Kontrollplätzen.
 for(const [x,z] of [[-175.625,-35.5],[-130.1875,-36.53],[-64,-56.55]]){
  for(const j of [-1,1])B('Ausweiskontrolle',x+j*(x===-64?1.865:1.57),6.584,z,.28,1.168,.77,stahl)
 }
 // Verlängerung des unteren Parktreppenpodests bis um die Ecke.
 B('Ankunft Stirnwand',-268,.5,24.38,4.72,1,.14,blau)
 B('Ankunft Fenster',-268,2.16,24.38,4.72,2.32,.12,glas,8,'glass')
 B('Ankunft West',-270.337,1.66,23.2,.14,3.32,2.5,alu)
 B('Abgang P1',-268,3.42,23.15,4.85,.18,2.75,alu)
 // Kurze Überdachung und Haltebucht neben der Fahrspur von R1.
 B('Taxivordach',-185.64,10.46,-94.5,5.74,.24,21.16,stahl)
 B('Vorfahrt Ost',-173.57,10.46,-94.5,5.1,.24,20.5,stahl)
 B('Vorfahrt Süd',-178.98,10.46,-79.27,10.32,.24,10.56,stahl)
 B('Rammschutz',-188.78,6.52,-91.68,.24,1.04,14.04,alu)
 for(const j of [-1,1]){
  B('Leitplanke',-180+j*4.91,6.52,-125.49,.16,1.04,47.94,alu)
  B('Wartegerüst',-187.9,8.19,-91.8+j*6.45,.25,4.38,.25,stahl)
  B('Eingangssäule',-178.85+j*4.85,8.19,-84.22,.24,4.38,.24,stahl)
 }
 B('Strassensperre',-180,6.48,-149.22,9.86,.96,.25,stahl)
 // Kurzer Durchgang zur Schalterseite und Windschutz am Taxiruf.
 B('Taxiruf Schutzglas',-183.97,6.59,-77.11,.1,1.18,2.57,glas,8,'glass')
 B('Check-in Schutzglas',-173.07,6.59,-79.24,.1,1.18,10.54,glas,8,'glass')
}
function steg(k,g){
 const {L,w,ort,winkel,ränder}=feld(g),{box:B}=k
 const teil=(s,t,h,b,H,d,c,stil=6)=>B(...ort(s,t,h),b,H,d,c,stil,0,winkel)
 const anfang=Math.min(...ränder.map(r=>r.von)),ende=Math.max(...ränder.map(r=>r.bis))
 teil(0,(anfang+ende)/2,3.42,w+.17,.18,ende-anfang+.12,stahl)
 for(const {s,von,bis} of ränder){
  const mitte=(von+bis)/2,l=bis-von
  teil(s,mitte,.255,.127,.51,l,alu)
  teil(s,mitte,1.07,.149,.082,l,blau)
  teil(s,mitte,3.19,.18,.29,l,alu)
  const n=Math.ceil(l/4.25)
  for(let i=0;i<=n;i++)teil(s,von+l*i/n,1.72,.11,3.4,.125,stahl)
 }
 const n=Math.ceil(L/5)
 for(let i=0;i<n;i++){
  const t=L*(i+.5)/n
  teil(0,t,3.24,w,.173,.22,alu)
  teil(0,t,3.133,w*.62,.063,.156,licht,12)
  k.flat(...ort(0,t,.022),w*.86,3.8,0xe9d8ab,13,winkel)
 }
}
function ankunft(k,S){
 const {box:B}=k
 S('←   Ankunft    /    Gepäck  04',-268,2.05,24.27,4.22,.58,Math.PI,licht,blau)
 S('P 3    /    Parkdeck    →',-270.25,2.19,23.08,2.17,.41,R,licht,blau)
 for(const [x,z,s,text] of [[-235.5,29.77,-1,'Gepäck  04  ↑'],[-235.5,29.77,1,'↑   Parkdeck  P3'],[-208.5,36.78,-1,'Ankunft  /  04   ↑'],[-208.5,36.78,1,'P3   /   Ausgang   ↑'],[-172.5,46.86,-1,'Ankunft  /  04   ↑'],[-172.5,46.86,1,'P3   /   Ausgang   ↑']]){
  B(x+s*.13,2.76,z,.105,.49,3.51,blau)
  S(text,x+s*.19,2.76,z,3.39,.434,s*R)
 }
 // Die Vorfahrt eine Ebene höher ist von der Ankunft aus durch die
 // Nordseite sichtbar. Stützen unter dem Parkhaus und die nahen Abholbuchten
 // geben der Überführung auch aus dem Rückweg eine erkennbare Unterseite.
 B(-215,-.185,33,156,.27,59,stahl,17)
 for(let x=-260;x<=-178;x+=13){
  for(const z of [13,54]){
   B(x,2.91,z,.55,5.82,.75,alu,17)
   B(x,5.42,z,1.38,.81,6.79,stahl,6)
  }
 }
 for(const z of [13,54]){
  B(-221,5.85,z,91,.42,7,stahl,6)
  B(-221,5.54,z,91,.35,.43,alu)
  for(let x=-258;x<=-178;x+=13)B(x+4,5.57,z+2.56,4,.11,.2,licht,12)
 }
 B(-198,2.61,19,28,5.22,4.9,alu,6)
 B(-198,2.14,21.48,27.76,2.41,.084,blau,7)
 S('ABHOLUNG  /  PICK-UP    01 – 06',-198,4.18,21.53,19,.86,0,licht,gruen)
 for(let i=0;i<6;i++){
  const x=-209.5+i*4.59
  B(x,2.16,21.55,.11,2.51,.12,stahl)
  B(x+1.24,3.08,21.56,2.31,.075,.12,i<3?licht:alu,12)
  k.flat(x,.016,25,.109,5.84,gelb)
 }
}
function strasse(k,S){
 const {box:B,flat:F}=k
 // Der sichtbare Weiterweg liegt ausserhalb der freigegebenen Fahrbahn.
 // Am Schrankenbalken endet die begehbare Spur, hinter ihm biegt die Strasse
 // als durchgehende Zufahrt zum tieferen Parkhaus ab.
 for(let i=0;i<12;i++){
  const a=(i+.5)*R/12,x=-197.5+17.5*Math.cos(a),z=-149.2-17.5*Math.sin(a)
  B(x,5.755,z,10.22,.492,3.02,stahl,17,0,a)
  for(const j of [-1,1]){
   const r=17.5+4.95*j
   B(-197.5+r*Math.cos(a),6.52,-149.2-r*Math.sin(a),.22,1.04,r*.136+.065,alu,6,0,a)
  }
  if(i%2===0)F(x,6.023,z,.14,1.51,licht,0,a)
 }
 B(-222.48,5.755,-166.7,50,.49,10.18,stahl,17)
 for(const j of [-1,1])B(-222.5,6.52,-166.7+4.93*j,50,1.04,.23,alu)
 B(-246,8.96,-166.7,9,6.11,23,stahl,6)
 B(-241.42,8.29,-166.7,.24,4.52,9.62,0x131b24)
 S('P 3    /   AUSFAHRT',-241.27,10.74,-166.7,8.16,.695,R)
 for(let i=0;i<4;i++){
  B(-195-i*11,2.82,-166.7,2.27,5.64,5.51,alu,17)
  B(-195-i*11,8.41,-172,.147,4.85,.147,stahl)
  B(-195-i*11,10.82,-170.92,.22,.11,2.42,licht,12)
 }
 // Die aufgeständerte Zufahrt ist auch vom Reisebüro aus sichtbar.
 // Die Tragwand liegt unter dem äusseren Rand und läuft in das Widerlager
 // der Kurve. Die seitlichen Streben tragen den auskragenden Fahrbahntisch.
 B(-180,5.685,-125.17,9.98,.54,48.66,stahl,17)
 B(-176.13,2.69,-125.17,.63,5.49,48.66,alu,17)
 B(-179.56,2.73,-149.31,9.09,5.57,1.96,alu,17)
 for(let z=-147;z<=-102;z+=9){
  B(-180,5.11,z,9.66,.72,.76,stahl,17)
  B(-182.43,2.43,z,1.31,4.87,.75,alu,17)
 }
 // Reflektierender Abschluss am Ende der begehbaren R1-Spur.
 for(let i=0;i<12;i++)B(-184.41+.8*i,6.775,-149.065,.62,.21,.04,i%2?licht:0xce4028,12)
 for(const j of [-1,1])S('NUR DIENSTFAHRTEN',-180+j*2.849,6.327,-149.071,3.42,.404,0,licht,blau)
 for(let i=0;i<4;i++){
  const a=(.15+i*.23)*R
  const x=-197.5+22.57*Math.cos(a),z=-149.2-22.57*Math.sin(a)
  B(x,8.6,z,.111,5.28,.111,stahl)
  B(x-Math.cos(a),11.23,z+Math.sin(a),2.22,.117,.19,licht,12,0,a)
  B(x,7.526,z,1.62,.796,.14,blau,6,0,a-R)
  S('←',x-.106*Math.cos(a),7.526,z+.106*Math.sin(a),1.43,.667,a-R,licht,blau)
 }
 S('AUSFAHRT   P3',-180,11.17,-143.575,2.93,.72,0,licht,gruen)
 for(const j of [-1,1])for(let z=-148;z<-102;z+=5)B(-180+4.813*j,6.7,z,.06,.11,.57,licht,12)
 for(let j=0;j<11;j++)F(-185.8+j*1.1,6.038,-86.61,.58,2.76,licht)
 for(const x of [-185.92,-173.66]){
  F(x,6.028,-94.7,3.56,12.71,0x5c6e73,17)
  for(const s of [-1,1])F(x+s*1.78,6.04,-94.69,.099,12.76,gelb)
  B(x,10.294,-94.25,.27,.095,18.98,licht,12)
  F(x,6.056,-94.12,3.51,16,0xf6cca1,13)
 }
 B(-178.3,9.55,-84.14,9.7,.99,.18,blau)
 S('↑   CHECK-IN     /     TAXI   →',-178.3,9.55,-84.247,9.47,.78,Math.PI)
 S('←  TAXI     /     ABHOLUNG   ↑',-178.3,9.55,-84.036,9.47,.78,0)
 S('CHECK-IN    ↑',-176.29,8.9,-74.11,5.45,.65,Math.PI)
 for(let j=0;j<5;j++)F(-182.03+.83*j,6.04,-80.14,1.96,.106,gelb)
 for(let j=0;j<4;j++)F(-177.8+j*.34,6.04,-79.86+j*1.58,.097,1.28,gelb,0,.189)
 S('TAXI    /    RUF',-186.2,9.58,-103.15,3.66,.58,Math.PI,blau,gelb)
 B(-186.2,9.58,-103.03,3.86,.7,.17,blau)
 S('TAXI    /    RUF',-186.2,9.58,-102.93,3.66,.58,0,blau,gelb)
}
function reisebuero(k){
 const {box:B}=k
 // Widerlager und zwei Lichtbänder am vorgelagerten Nordflügel.
 B(-113,2.91,-89.05,7.9,5.82,15.88,stahl,17)
 for(const j of [-1,1]){
  const x=-113+j*7.67
  B(x,4.93,-94.32,7.29,10.05,4.58,alu,17)
  B(x,7.76,-92,7.02,1.52,.1,blau,7)
  B(x,8.46,-91.93,6.83,.132,.09,licht,12)
  for(let i=-1;i<=1;i++)B(x+i*1.91,7.77,-91.91,.092,1.53,.16,stahl)
  B(-113+j*3.59,7.55,-85.25,.099,.36,8.39,alu,6)
 }
}
function personal(k,S){
 const {box:B,flat:F}=k
 for(const [x,z,name] of [[-175.625,-35.5,'KONTROLLE'],[-130.1875,-36.53,'CREW'],[-64,-56.55,'SERVICE   B14']]){
  const y=x===-64?8.73:8.77
  for(const j of [-1,1]){
   const u=x+j*(x===-64?1.865:1.57)
   B(u,7.18,z,.304,.094,.81,alu)
   B(u,7.26,z-.244,.211,.102,.238,schwarz)
   B(u,7.321,z-.244,.172,.032,.123,0x78f6c5,12)
   B(u,6.77,z-.4,.31,.17,.052,0x96fac3,12)
   B(u,6.77,z+.4,.31,.17,.052,0x96fac3,12)
   B(u+j*.165,7.956,z-.281,.092,1.611,.137,alu)
   B(u+j*.165,7.935,z+.112,.075,1.553,.679,glas,8)
  }
  B(x,y,z-.287,3.62,.453,.13,gruen)
  S('AUSWEIS    /    '+name,x,y,z-.364,3.54,.419,Math.PI,licht,gruen)
  S('ZUTRITT    /    CREW',x,y,z-.213,3.54,.419,0,licht,gruen)
  F(x,6.024,z,2.92,1.22,gruen,7)
  for(const i of [-1,1])F(x,6.033,z+i*.55,2.92,.072,gelb)
 }
 // Sichtschutz am WC, zwei Spiegel und gemeinsamer Versorgungsschacht.
 const g=feld(gänge[gänge.length-1])
 for(const {s,von,bis} of g.ränder)B(...g.ort(s,(von+bis)/2,1.504),.079,.78,bis-von,0x668290,7,0,g.winkel)
 B(-152.109,7.64,-14.965,.077,1.29,3.45,alu)
 for(const z of [-15.98,-13.95]){
  B(-152.168,7.62,z,.053,.933,1.28,0xb4d7da,6)
  B(-152.205,8.169,z,.136,.083,1.29,licht,12)
 }
 B(-152.232,7.43,-14.965,.22,.569,.236,blau)
 B(-152.365,7.226,-14.965,.19,.053,.08,alu)
 B(-152.128,8.873,-14.965,.085,.47,2.59,stahl,7)
 // Oberhalb der Spüle hängt der Spätdienstplan mit dem Anschluss für die
 // Kaffeemaschine. Die Ausweiskontrolle hat eigene Schliessfächer.
 B(-140.93,7.57,-23.17,2.18,.865,.15,gruen)
 S('B 14   /   NACHTDIENST',-140.93,7.62,-23.263,2.03,.326,Math.PI,licht,gruen)
 for(let i=0;i<5;i++){
  const x=-184.45+i*.58
  B(x,7.54,-24.092,.562,1.84,.057,blau,7)
  B(x+.168,7.42,-24.132,.057,.161,.03,alu)
  B(x,8.063,-24.132,.176,.074,.027,licht)
 }
}
export function passagenBild(k,S){
 for(const g of gänge)steg(k,g)
 ankunft(k,S)
 strasse(k,S)
 reisebuero(k)
 personal(k,S)
}

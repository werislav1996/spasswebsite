// Kloten Ost. Das Dach der Haltestelle endet vor dem Busprofil. Beim
// Überqueren der Wartungsinsel bleiben beide Fahrtrichtungen einsehbar.
const stahl=0x354652,blau=0x164a68,gruen=0x0e6959,alu=0x91a4ad,hell=0xe2e8df,
 gelb=0xf7ba39,licht=0xc9f6ff,rot=0xa93931,gummi=0x212a33,R=Math.PI/2,P=Math.PI
export function serviceBau(teil,dach){
 // Zwischen der Fahrgasse und dem Weg zur Remise steht die Betriebsinsel.
 dach('Betriebsinsel',268.1,66.7,14.4,6.7,4.39)
 for(const x of [261.35,274.85])for(const z of [63.99,69.41])teil('Inselstütze',x,2.195,z,.22,4.39,.22,stahl)
 teil('Druckluftschrank',271.31,1.015,67.36,3.27,2.03,1.24,blau)
 teil('Reifendepot Service',264.1,.65,68.89,3.45,1.3,1.04,stahl)
 // Leuchtkasten am Knick. Rückseite und Seiten zeigen die tatsächlichen
 // Anschlüsse. Keine Stütze in der Nordzufahrt oder der Busfahrbahn.
 for(const z of [47.8,56.2])teil('Pylon Serviceweg',294.3,3.09,z,.32,6.18,.32,stahl)
 teil('Wegweiser Serviceweg',294.3,4.69,52,.32,2.49,8.35,blau)
 teil('Wegweiser Tor 2',251.8,2.602,69.2,5.32,.7,.194,gruen)
 // Haltestelle am kurzen Weg und zwei unterschiedlich genutzte Vorbauten
 // an der Ostwand der Remise. Die beiden Fahrbahnen bleiben durchgehend frei.
 dach('Wartedach Bus',244,108.6,4.32,12.3,3.3)
 for(const z of [103.11,114.13])teil('Haltestelle',245.77,1.65,z,.26,3.3,.26,stahl)
 teil('Bank Busausgang',244.85,.27,108.4,.7,.54,4.86,blau)
 for(const z of [82.4,101.1]){
  dach('Remisenkragarm',275.76,z,10.74,8.2,4.34)
  for(const x of [271,280.42])teil('Kragarmstütze',x,2.17,z+3.74,.28,4.34,.28,stahl)
 }
 teil('Reifenannahme Remise',274.52,.64,85.44,5.46,1.28,1.02,blau)
 teil('Ladeschrank Remise',272.04,1.32,101.1,3.29,2.64,4.89,alu)
 // Die ausgebaute Achse sitzt auf zwei Montageböcken. Der westliche
 // Arbeitsplatz des Mechanikers und das bereitgestellte Rad bleiben frei.
 teil('Achsbock Werkstatt',291.52,.6,129.64,1.89,1.2,2.56,stahl).modell=true
 // Von der Werkzeugausgabe zum betriebsseitigen Tor 01. Der Sichtkanal
 // durch das Tor zur Rollplatte bleibt zwischen den Stützen frei.
 dach('Verladegang',282.27,156.7,6.38,34.36,4.14)
 for(const z of [140,152,163,173.47]){
  teil('Ladesäule',279.46,2.07,z,.24,4.14,.24,stahl)
 }
 for(const z of [145.6,157.55,168.63]){
  teil('Brüstung Verladegang',279.46,.575,z,.24,1.15,8.32,blau)
 }
}

function wartung(k,tafel){
 const {box:B,cyl:C,flat:F,wire:W}=k
 // Freier Blick aus der Remise in Richtung Werkstatttor.
 for(const z of [82.4,101.1]){
  B(280.99,3.96,z,.22,.76,8.15,blau)
  tafel(k,z<90?'RÄDER   /   1':'LADEN   /   2',281.123,3.98,z,6.68,.63,R,blau)
  B(277.32,4.03,z,.42,.12,6.1,licht,12)
  F(277.32,.04,z,8.6,8,0xa3e3ff,13)
  B(270.424,2.04,z,.061,4.08,6.8,stahl,6)
  B(270.463,2.67,z,.039,.66,6.48,0x346177)
 }
 for(const [x,z,n] of [[274.52,85.44,6],[264.1,68.89,4]]){
  for(let i=0;i<n;i++)C(x+(i-(n-1)/2)*.77,.98,z,.84,.56,.84,gummi,4,0,0,R)
  B(x,1.19,z-.547,n*.76,.125,.067,gelb)
 }
 for(const a of [-1,1]){
  B(272.04,1.76,101.1+a*1.21,3.35,.65,1.88,stahl)
  B(273.75,1.86,101.1+a*1.21,.048,.17,.87,licht,12)
  W(273.73,1.54,101.1+a*1.21,274.64,.26,101.1+a*1.16,.113,gummi)
  W(274.64,.26,101.1+a*1.16,273.77,1.22,101.1+a*1.68,.113,gummi)
 }
 // Ausgebaute Hinterachse auf dem Bock. Die linke Bremsscheibe ist frei,
 // rechts ist das Rad bereits montiert. Der Mechaniker arbeitet von Westen.
 const x=291.52,z=129.64
 B(x,.22,z,1.89,.41,2.56,blau,6)
 for(const j of [-1,1]){
  B(x,.66,z+.81*j,1.71,.54,.26,gelb,11)
  B(x+j*.675,.654,z,.21,.67,2.46,stahl)
 }
 C(x,1.077,z,.34,1.83,.34,alu,6,0,0,R)
 C(x+.71,1.077,z,1.04,.42,1.04,gummi,4,0,0,R)
 C(x-.77,1.077,z,.647,.24,.647,alu,6,0,0,R)
 C(x-.93,1.077,z,.238,.11,.238,stahl,6,0,0,R)
 B(x-.799,1.33,z+.108,.221,.217,.233,rot)
 W(x-.815,1.37,z+.108,x-.475,1.55,z+.96,.044,gummi)
 W(x-.475,1.55,z+.96,x+.12,2.92,z+.97,.047,gummi)
 B(x,2.93,z+.978,2.37,.2,.265,stahl)
 B(x,2.79,z+.978,1.48,.073,.165,licht,12)
 // Werkzeugrückwand und Entnahmeschalen über der bestehenden Werkbank.
 for(let i=0;i<6;i++){
  const a=117.66+i*.384
  W(274.22,1.284,a,274.22,1.834,a,.06,alu,'box')
  B(274.22,1.811,a,.072,.139,.162,gelb)
  B(274.73,1.02,a,.386,.147,.33,i<3?blau:rot)
 }
}

export function serviceBild(k,tafel){
 const {box:B,cyl:C,wire:W,flat:F}=k
 for(const j of [-1,1]){
  W(249,.025,63+j*2.82,286,.025,54+j*2.82,.124,gelb,'box')
  F(286+j*2.54,.03,83.6,.128,51.8,gelb)
  F(267.7,.032,66.7+j*3.32,14.34,.128,hell)
  B(268.1,4.006,66.7+j*3.301,14.46,.747,.22,blau)
  tafel(k,j>0?'←    BUSGARAGE':'SERVICE    /    LUFT',268.1,4.006,66.7+j*3.443,9.5,.686,j>0?0:P)
  B(268.1,4.25,66.7+j*1.84,8.87,.093,.29,licht,12)
  C(271.31+j*.72,1.31,66.63,.714,.32,.714,gummi,4,R)
  C(271.31+j*.72,1.31,66.44,.369,.12,.369,gelb,6,R)
  B(244,3.05,108.6+j*6.08,4.34,.64,.23,blau)
  tafel(k,'B 14   /   BUS',244,3.05,108.6+j*6.222,3.99,.48,j>0?0:P)
  B(244,3.04,108.6+j*3.18,.28,.127,4.41,licht,12)
 }
 F(268.1,.05,66.7,15.49,8.09,0xfce8ad,13)
 B(244.85,.587,108.4,.715,.117,4.91,alu,6)
 // Beim Blick vom Busausgang zur Busspur liegt die weisse Abkürzung
 // rechts. Auf dem Gegenweg zeigt das Schild direkt in den kurzen Gang.
 tafel(k,'↑    FUSSWEG    /    TOR 2',251.8,2.602,69.06,5.29,.646,P,gruen)
 tafel(k,'TOR 2   /   ZU FUSS    ↘',251.8,2.602,69.34,5.29,.646,0,gruen)
 tafel(k,'WERKSTATT    →',294.1,5.144,52,8.14,1.224,-R,gruen)
 tafel(k,'01    /    VERLADUNG',294.1,3.99,52,8.14,.867,-R,blau)
 B(294.06,6.09,52,.18,.12,8.33,licht,12)
 for(const z of [54,68,89,106]){
  F(286,.041,z,.18,2.97,hell)
  for(const i of [-1,1])W(286,.049,z+1.48,286+i*.78,.049,z+.49,.145,hell,'box')
 }
 for(const z of [140,152,163,173.47]){
  B(282.28,4.008,z,6.37,.25,.26,stahl)
  B(282.44,3.86,z,3.36,.085,.181,licht,12)
  F(282.44,.045,z,6.25,7.2,0xb5d4ec,13)
 }
 // Die Übergabe ist von der Werkstatt aus am roten Rollplattenzeichen
 // zu erkennen. Das letzte Drittel des überdachten Zugangs ist seitlich offen.
 for(const z of [150.21,161.86])for(const j of [-1,1])B(279.46+j*.125,.874,z,.069,.34,.26,gelb,11)
 B(282.28,3.56,173.19,6.37,.73,.18,blau)
 tafel(k,'TOR 01    /    ÜBERGABE',282.28,3.56,173.075,6.17,.597,P,blau)
 wartung(k,tafel)
}

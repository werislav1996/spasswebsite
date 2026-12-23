// Werkdienst West, Anschlüsse an die Triebwerksprüfung und Grenze des
// Schlepperhofs. Die Geländer schliessen die tatsächlichen Plattenenden ab.
const P=Math.PI,R=P/2,petrol=0x155969,stahl=0x374953,alu=0x9daeb6,blau=0x174762,
 gelb=0xffbe3f,licht=0xd9f9ff,gruen=0x12634f,rot=0xb33f35,hell=0xe0ebe8
export function werkdienstBau(m,teil){
 for(const a of [137.51,152.79])teil('Prüfbrücke',a,2.19,227.46,.25,4.38,.26,stahl)
 teil('Prüfbrücke',145.15,3.84,227.46,15.54,1.24,.25,petrol)
 teil('Prüfschrank N1',135.18,1.52,228.56,3.97,3.04,1.47,stahl)
 teil('Leitstand Rückgabe',140.42,.507,150.04,2.76,1.014,1.18,blau)
 teil('Rückgabefach',141.69,1.23,146.5,.52,2.46,4.89,stahl)
 for(const [a,b,c,d] of [[316.75,205.26,327.75,205.26],[141.65,244.24,156.37,244.24],
  [132.05,213,132.05,229.36],[132.05,229.36,141.65,229.36],[141.65,229.36,141.65,244.24]]){
  m.rails.push([a,b,c,d,0])
 }
 // Der massige Sockel liegt nördlich der beiden Zufahrten. Von der
 // Annahmeseite bleibt die Diagonale zur Waage frei.
 teil('Kennung Luftfracht',228.71,1.66,148.23,.23,3.32,.23,stahl)
 teil('Kennung Luftfracht',228.71,3.87,148.23,5.71,1.13,.23,blau)
}
export function werkdienstBild(k,m,tafel){
 const {box:B,wire:W,flat:F,cyl:C}=k
 // Eintritt, Rückgabe und Arbeitsplatz liegen in Blickfolge. Der Weg zur
 // W2-Bucht führt im Anschluss über die Schrauberbank zum Prüfgang.
 tafel(k,'RÜCKGABE',141.4,2.08,146.5,4.44,.53,-R)
 for(const z of [144.8,145.92,147.04,148.16]){
  B(141.39,1.21,z,.086,1.46,.978,petrol)
  B(141.34,1.128,z,.071,.154,.778,stahl)
  B(141.27,1.23,z,.038,.06,.57,gelb)
 }
 B(140.42,1.056,150.04,2.84,.085,1.24,alu,6)
 for(const i of [-1,0,1]){
  B(140.42+i*.83,1.164,150.04,.72,.146,.77,i===0?rot:stahl)
  C(140.42+i*.83,1.26,150.04,.29,.065,.29,alu,6)
 }
 // Werkzeuge über der westlichen Montagetischkante.
 tafel(k,'AUSGABE   /   W 2',128.138,2.54,148.34,4.16,.63,R,gruen)
 for(let i=0;i<7;i++){
  const z=147.39+i*.315
  B(128.17,1.591,z,.074,.71,.097,alu)
  B(128.17,1.816,z,.088,.241,.209,i%3===0?gelb:stahl)
 }
 tafel(k,'PRÜFSTAND   /   N 1   ↑',135,3.13,161.848,4.66,.565,P,gruen)
 tafel(k,'↑    GERÄTEAUSGABE',135,3.13,162.152,4.66,.565,0,blau)
 // Beide Bodenlinien vereinigen sich vor der Brücke und schwenken dann
 // nach links in die tatsächliche Westöffnung der Motorenprüfung.
 const [l,r]=m.nodes.Motorenprüfung.sides.W[0],tor=(l+r)/2
 const knick=m.nodes.Werkzeuggang.z
 const linie=(x,z,X,Z)=>F((x+X)/2,.015,(z+Z)/2,.109,Math.hypot(X-x,Z-z)+.04,0xdaae59,0,Math.atan2(X-x,Z-z))
 for(const j of [-1,1]){
  linie(135+j*1.03,211.48,135+j*1.03,knick)
  linie(135+j*1.03,knick,145+j*1.53,227.19)
  linie(145+j*1.53,227.19,151,tor-j*1.53)
  linie(151,tor-j*1.53,156.5,tor-j*1.53)
  B(145.15+j*7.64,1.725,227.31,.253,1.49,.101,gelb,11)
  B(145.15+j*3.81,3.176,227.46,6.92,.099,.32,licht,12)
  F(145.15+j*3.81,.04,227.46,8.2,8.1,0x91c7e8,13)
 }
 tafel(k,'←    MOTORENPRÜFUNG    /    N 1',145.15,3.84,227.291,13.73,1.091,P,petrol)
 tafel(k,'↖   AUSGABE      /      W 2   ↑',145.15,3.84,227.63,12.9,1.06,0,blau)
 for(const x of [149,153.5]){
  F(x,.033,tor,2.1,.25,hell)
  for(const j of [-1,1])W(x+.99,.05,tor,x+.21,.05,tor+j*.647,.164,hell,'box')
 }
 // N1-Prüfschrank mit Leitungsweg über die Brücke bis zur Scheibe der
 // Motorenprüfung. Das obere Fensterband bleibt vollständig durchsichtig.
 tafel(k,'N 1    /    PRÜFFELD',135.18,2.529,227.781,3.76,.629,P,petrol)
 for(const x of [133.97,135.18,136.39]){
  B(x,1.38,227.79,1.11,1.66,.086,alu,6)
  B(x,1.651,227.73,.783,.453,.066,stahl)
  B(x,1.716,227.682,.57,.075,.037,0x91fac8,12)
  B(x,.901,227.696,.531,.31,.13,gelb,11)
 }
 for(const i of [-1,1]){
  const z=227.46+i*.09
  W(135.18,3.01,z+.623,135.18,4.61,z,.147,alu)
  W(135.18,4.61,z,164.73,4.61,z,.147,alu)
  W(164.73,4.61,z,164.73,4.61,229.66,.147,alu)
  W(164.73+i*.116,4.47,229.76,164.73+i*.116,4.47,233.56,.115,alu)
  W(164.73+i*.116,4.47,233.56,164.73+i*.116,1.783,233.56,.115,alu)
 }
 // Seitentor 02. Die schwarz-gelbe Schranke begrenzt nur die Südseite,
 // die Einfahrt und der Platz zum Aussteigen bleiben bis zum Hof offen.
 for(const x of [317.21,322.29,327.23]){
  B(x,1.04,205.26,.21,.26,.21,stahl)
  B(x,1.202,205.26,.17,.125,.175,0xff5542,12)
  F(x,.042,204.78,2.7,2.24,0xfaa34f,13)
 }
 B(322.26,.696,205.26,11.01,.32,.133,gelb,11)
 for(const j of [-1,1]){
  F(322.27,.036,197+j*2.793,11.08,.11,hell)
  B(322.27,.656,205.26+j*.106,4.55,.66,.077,stahl)
  tafel(k,j<0?'←    SCHLEPPERHOF':'TOR 02    →',322.27,.656,205.26+j*.167,4.35,.57,j<0?P:0,blau)
  tafel(k,j<0?'WAAGE   03   ↖':'↑    VORFELD',228.71,3.87,148.23+j*.152,5.33,.901,j<0?P:0,blau)
 }
}

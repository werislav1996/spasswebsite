// Hinter dem Sicherheitsstreifen liegen die nicht zugänglichen Hallen der
// zweiten Reihe. Je Himmelsrichtung teilen sie eine instanzierte Baugruppe.
const R=Math.PI/2,P=Math.PI,stahl=0x344452,blau=0x20516a,gelb=0xe7ad39,
 licht=0xc8eff9,beton=0x798995,rot=0xcb4238,gruen=0x166253
function rand(k,x,z,w,h,d,a,reihen){
 const {box:B}=k,u=Math.cos(a),v=Math.sin(a)
 const bau=(l,y,t,b,H,D,c,stil=6)=>B(x+u*l+v*t,y,z-v*l+u*t,b,H,D,c,stil,0,a)
 bau(0,h*.49,0,w,h,d,beton)
 bau(0,h,0,w+.81,.52,d+.79,stahl)
 bau(0,h*.73,0,w+.09,h*.14,d+.19,blau)
 for(let i=0;i<reihen;i++){
  const p=w*((i+.5)/reihen-.5),t=d*.5
  bau(p,h*.32,t+.18,w/reihen*.76,h*.65,.36,stahl)
  bau(p,h*.461,t+.39,w/reihen*.71,h*.082,.099,i%4?0x456179:0xb4c4b7,i%4?0:12)
  bau(p,h*.705,t+.69,w/reihen*.52,.18,1.5,stahl)
  if(i%2===0)bau(p,h*.675,t+1.31,w/reihen*.39,.129,.12,licht,12)
 }
 for(const j of [-1,1]){
  bau(j*w*.37,h+.87,-d*.24,w*.145,1.49,d*.23,stahl)
  bau(j*w*.4,h+1.82,-d*.24,.39,.36,.39,rot,12)
  bau(j*(w*.5+.04),h*.461,0,.12,h*.07,d*.86,0x527089)
 }
}
// Nicht betretbare Schleppgasse zwischen W2, Verladehof und Frachtremise.
// Der rote Rand folgt der Stufe der vorhandenen Fussplatten. Die Leitlinie
// kommt vom Vorfeld und biegt mit 14 m Radius zur Frachtwaage ab.
function schleppgasse(k){
 const {box:B}=k,weiss=0xd9e1db
 k.begin(180,0,192)
 const linie=(x,z,u,v,c,w=.16)=>B((x+u)/2,-.018,(z+v)/2,
  Math.hypot(u-x,v-z)+.023,.026,w,c,0,0,-Math.atan2(v-z,u-x))
 for(const [l,r,t,b] of [[153.6,188,131.1,179],[153.6,209.9,179,219.9],[153.6,206.9,219.9,224.9]]){
  B((l+r)/2,-.147,(t+b)/2,r-l,.19,b-t,0x475666,4)
 }
 for(const j of [-1,0,1]){
  const rad=14+j*5.4,c=j?weiss:gelb
  linie(182-rad,131.1,182-rad,185,c)
  for(let i=0;i<8;i++){
   const a=i*R/8,b=(i+1)*R/8
   linie(182-rad*Math.cos(a),185+rad*Math.sin(a),182-rad*Math.cos(b),185+rad*Math.sin(b),c)
  }
  linie(182,185+rad,209.9,185+rad,c)
 }
 linie(154,223.86,206,223.86,rot,.39)
 linie(206,223.86,206,205.9,rot,.39)
 for(let i=0;i<16;i++)linie(154.3+i*3.24,223.37,156.63+i*3.24,219.65,weiss,.31)
 for(let i=0;i<9;i++){
  const x=155+i*6.33
  B(x,.066,224.31,.43,.24,.43,stahl)
  B(x,.227,224.31,.34,.088,.34,0xff6a41,12)
  B(160,.083,137+i*8,.3,.26,.3,0x6eabfc,12)
 }
 k.end()
}
export function betriebsrand(k,tafel){
 const {box:B,flat:F}=k
 schleppgasse(k)
 k.begin(191,0,28)
 for(const [x,z,w,h,d,n] of [[104,19,61,12,27,5],[177,14,72,17,23,6],[277,5,82,11,24,6],
  [345,12,36,16,19,3]])rand(k,x,z,w,h,d,0,n)
 for(let i=0;i<24;i++){
  B(100+i*8.7,.18,37,.31,.32,.31,i%4?0x6d9ed0:gelb,12)
  B(100+i*8.7,.11,37,.5,.24,.5,stahl)
 }
 k.end()
 k.begin(346,0,95)
 for(const [x,z,w,h,d,n] of [[364,63,78,13,33,5],[339,128,49,9,24,4],[397,215,132,18,42,7]])rand(k,x,z,w,h,d,-R,n)
 // Benachbartes Rollfeld mit durchgehendem Rand und einer Rollwegachse.
 B(321,-.248,91,28,.42,140,0x444f55,4)
 for(let i=0;i<12;i++){
  B(319,-.014,26+i*11,.18,.042,6.2,gelb)
  for(const j of [-1,1])B(321+j*13.7,.116,26+i*11,.35,.28,.35,0x6eabfc,12)
 }
 k.end()
 k.begin(113,0,190)
 for(const [x,z,w,h,d,n] of [[91,144,54,9,17,4],[78,213,73,16,22,6]])rand(k,x,z,w,h,d,R,n)
 rand(k,119,291,73,12,32,P,4)
 rand(k,279,283,76,13,29,P,5)
 k.end()
 // Seiten hinter dem Hallenausgang und Anschluss des Zubringers.
 for(const j of [-1,1]){
  for(let i=0;i<9;i++){
   const z=279+i*5.21
   B(206+j*3.94,1.633,z,.083,1.18,.11,stahl)
   B(206+j*3.94,2.24,z,.13,.13,5.23,stahl)
  }
 }
 // Vom Flügel und aus der Kabine unterscheidbare Betriebsbereiche.
 tafel(k,'←   WERKDIENST     /     TUNNEL   ↑',110.644,7.04,87,11.05,1.43,R,blau)
 tafel(k,'↓   ZUR WAAGE     /     VORFELD',110.644,6.05,87,10.14,.49,R,gruen)
 for(const j of [-1,1]){
  B(190,1.836,73+j*1.393,9.08,.34,.042,blau)
  tafel(k,'B 14    /    VORFELDBUS',190,1.846,73+j*1.446,6.04,.297,j>0?0:P,blau)
 }
 for(let i=0;i<6;i++)F(176.3+i*4.6,.038,112.49,.23,1.96,gelb)
 // Die Leuchten der Ostfassade orientieren zum Werkstatttor. Auf dem
 // Rückweg weist ein eigenes Schild zum markierten Fussweg der Busremise.
 tafel(k,'BUSSPUR    ↑',286,3.68,110.692,5.42,.67,0,blau)
 tafel(k,'VORFELDBOGEN   ↑',140,3.086,138.148,3.55,.518,0,blau)
}

export function hallenbild(k,m,tafel){
 const {flat:F,box:B,wire:W}=k
 // Rangiergasse, zwei belegte Parkstände und die markierte Übernahmezone.
 for(const p of m.props.filter(p=>p.room==='Fahrzeughalle'&&p.type==='auto')){
  const quer=p.w>p.d
  for(const j of [-1,1])F(p.x+(quer?0:j*1.52),.028,p.z+(quer?j*1.52:0),quer?5.95:.118,quer?.118:5.95,0xc7cfc9)
  F(p.x,.024,p.z,quer?6.18:3.18,quer?3.18:6.18,0x8c9fa9,13)
 }
 for(const j of [-1,1]){
  F(206+j*2.522,.032,266.911,.145,13.96,gelb)
  B(206+j*3.67,4.74,273.78,.18,.15,.26,licht,12)
  B(206+j*3.67,4.74,274.22,.18,.15,.26,licht,12)
  B(209.04+j*1.86,5.75,257.68,.18,.136,5.51,licht,12)
  for(const z of [255.51,259.91])W(209.04+j*1.86,5.84,z,209.04+j*1.86,6.94,z,.049,stahl)
 }
 F(208.41,.046,257.71,6.24,8.37,0xd1ffea,13)
 // Ein von beiden Eingängen sichtbarer Hänger über dem Geländewagen.
 B(208.49,4.67,257.03,4.26,.86,2.77,gruen)
 for(const j of [-1,1]){
  W(208.49+j*1.7,5.05,257.03,208.49+j*1.7,6.95,257.03,.047,stahl)
  tafel(k,'4×4   /   02     ↓',208.49,4.67,257.03+j*1.425,4.13,.765,j>0?0:P,gruen)
 }
 for(const j of [-1,1])tafel(k,'4×4  /  02    ↓',208.49+j*2.17,4.67,257.03,2.71,.765,j*R,gruen)
 tafel(k,'WERKDIENST   ↑',186.187,4.46,244.46,7.05,.82,R,blau)
 tafel(k,'↑   VERLADUNG',207.49,4.46,240.186,6.79,.83,0,blau)
 tafel(k,'RÜCKWEG   /   HALLE 02',206,4.46,274.2,7.07,.81,0,blau)
 tafel(k,'WARTUNG     01',225.802,3.17,263.11,5.54,.779,-R,blau)
 for(const i of [-1,1]){
  F(219.26,.029,263.08+i*3.38,11.69,.1,gelb)
  B(225.796,2.162,263.12+i*.76,.09,.69,1.38,stahl,6)
  for(let j=-2;j<=2;j++)B(225.738,2.23,263.12+i*.76+j*.211,.06,.34,.066,licht)
 }
}

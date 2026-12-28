// Die beiden Betriebsflächen von Tiefschlag. Handläufe, Antritte, Decks und
// die festen Arbeitsplätze werden in der Karte gebaut, hier nur beschlagen.
import {kennfarbe} from './swiss-werktross.js'
const R=Math.PI/2,schwarz=0x17242b,stahl=0x385361,blech=0x81959d,weiss=0xede9d8
const gelb=0xf3b64b,rot=0xac4931,licht=0xffdf94,teer=0x323f45,holz=0x9e7452

// Die Wege und die alten Hallenböden bleiben obenauf. Die Aussparung
// zwischen Packerei und Transporthof gehört zur gesperrten Talstrasse.
const weiden=[[2817,110,4],[2727,-56,6],[2842,-49,5],[2901,110,7],[2997,102,5],[2946,-30,8],[3009,3,5]]
 .flatMap(([x,z,n])=>Array.from({length:n},(_,i)=>[x+i*7.1,z+3*Math.sin(i*2.41),i]))
const hecken=[[2770,53,10],[2848,49,2],[2856,-10,16],[2884,15,4],[2921,69,18],[2998,72,7],[3021,40,6]]
export function werftwiesen(m,B,wiese){
 wiese('Grasstreifen Flughalle',-126,-35,16,28,1,0x546755)
 // Die Treppe zum Flugstand hat einen eigenen Antritt und Unterbau.
 wiese('Wiese am Nordtor',-126,-106,-31,-16,1,0x546755)
 wiese('Wiese am Flugfeld',-102,-35,-31,-16,1,0x546755)
 wiese('Werftwiese',2850,3029,-11,116.5,5,0x626e56)
 wiese('Packerei',3029,3079,-11,41,5,0x626e56)
 wiese('Hofwiese',3029,3079,98.5,116.5,6,0x626e56)
 // Die Hofseite der Rohrbrücke hat sechs freistehende Leitungen.
 for(const s of [-1,1])for(let j=0;j<3;j++)
  B('Steigleitung',2898.6+j*1.73,3.24,84+s*10.45,.92,6.48,.92,stahl,6,'metal').modell=true
 const gruen=(x,z)=>m.wiesen.some(r=>x>=r.l&&x<=r.u&&z>=r.t&&z<=r.f)
 for(const [x,z] of weiden)if(gruen(x,z))B('Weidenstamm',x,1.7,z,.38,3.4,.38,holz,19,'wood').modell=true
 // Begrenzungen entlang des Zauns und zur Böschung. Die beiden
 // Zufahrten der Kolonne und der Ladeweg bleiben frei.
 const zaun=(x,z,X,Z)=>{
  const n=Math.ceil(Math.hypot(X-x,Z-z)/4)
  for(let j=0;j<=n;j++)
   B('Zaunpfosten',x+(X-x)*j/n,.89,z+(Z-z)*j/n,.088,1.86,.088,stahl,6,'metal')
  for(const y of [.46,1.06,1.77])
   B('Zaunholm',(x+X)/2,y,(z+Z)/2,Math.abs(X-x)+.067,.063,Math.abs(Z-z)+.067,blech,6,'metal')
 }
 zaun(-126,16,-126,28)
 zaun(-126,28,-35,28)
 zaun(-35,17.5,-35,28)
 zaun(-126,-31,-126,-16)
 zaun(-126,-31,-106,-31)
 zaun(-102,-31,-35,-31)
 zaun(-35,-31,-35,-17.5)
 for(const x of [-106,-102])zaun(x,-31,x,-19)
 zaun(2850,41,2850,116.5)
 zaun(2850,-14.5,2850,-11)
 zaun(2850,-11,3079,-11)
 zaun(2850,116.5,3079,116.5)
 zaun(3079,-11,3079,41)
 zaun(3079,69.5,3079,116.5)
 zaun(3029,41,3049.5,41)
 zaun(3029,69.5,3034.4,69.5)
 zaun(3043.6,69.5,3049.5,69.5)
 for(const z of [41,69.5])zaun(3058.5,z,3079,z)
 zaun(3029,41,3029,69.5)
 for(const x of [3049.5,3058.5])zaun(x,41,x,69.5)
}

export function kranOrt(m,t){
 return {x:m.nodes.Werfthalle.x+9.75*Math.sin(t*.112),y:6.86,z:11.1,tempo:Math.abs(Math.cos(t*.112))}
}

function landeplatz(k,r,d){
 const {x,z,w}=r,{box:B,cyl:C,flat:F}=k
 // pressKit skaliert die Einheitsgeometrie mit dem Durchmesser.
 C(x,.009,z,d,.012,d,0x405a5c,5)
 for(let i=0;i<40;i++){
  const a=i*Math.PI/20,u=Math.sin(a),v=Math.cos(a)
  B(x+u*d*.445,.022,z+v*d*.445,d*.071,.014,.35,weiss,0,0,a)
  if(i%5)continue
  const X=x+u*d*.49,Z=z+v*d*.49
  B(X,.033,Z,.42,.061,.24,schwarz,6,0,a)
  B(X,.071,Z,.31,.028,.17,0x88ecce,12,0,a)
  F(X,.09,Z,1.85,1.85,0xa2ffdc,13)
 }
 const l=d*.36
 for(const s of [-1,1]){
  F(x,.026,z+s*l*.32,l,l*.125,weiss)
  F(x+w*.47*s,.022,z,.155,r.d-.6,gelb)
 }
 F(x,.027,z,l*.125,l*.54,weiss)
}

function flughalle(k,m){
 const {box:B,cyl:C,wire:W,flat:F,sign:S}=k
 const stand=m.nodes.Flugstand
 // Zwischen den Stützen bleibt nur der gekieste Bahndamm. Der graue Belag
 // endet an den begehbaren Kanten, einschliesslich der beiden Podeste.
 B(-81,-.81,-7.5,92,1.5,119,0x546755,23)
 for(const s of [-1,1]){
  for(let j=0;j<6;j++){
   const x=-119+j*14.5
   k.ell(x,-.33,s>0?37:-58,24,3+j%3,19,0x546955,23)
  }
  const rand=s<0?41.98:46.99
  B(-82+rand/2,.084,15.91*s,rand,.17,.19,stahl,6)
  B(-82+rand/2,.175,15.91*s,rand,.025,.19,gelb)
  for(let i=0;i<9;i++){
   const x=-78.5+i*7.75
   B(x,.021,s*3.26,4.81,.018,.104,gelb)
   B(x,.034,s*4.16,.47,.074,.17,stahl)
   B(x,.077,s*4.16,.42,.021,.133,licht,12)
   F(x,.092,s*4.16,3,2.1,licht,13)
  }
  // Die offene Faltwand und der Windsack gehören bereits zu flugbucht().
  B(-82.72,5.13,s*6.49,.71,9.91,.18,schwarz,6)
  for(let j=0;j<7;j++)B(-83.105,1.42+j*.38,s*6.49,.047,.2,.19,gelb,11)
  for(const x of [-120,-100,-80,-60,-40])F(x,.051,s*1.38,7.7,.32,schwarz,16)
  F(-86,.03,s*4.86,9.3,3.47,0xffca76,13)
 }
 // Lasten des Standes über Gurt, Diagonalen und Fussplatten abtragen.
 for(const z of [-50.53,-37.46]){
  B(stand.x,5.7,z,20.29,.56,.32,stahl,6)
  for(const x of [-70.7,-61,-51.3]){
   B(x,2.72,z,.39,5.44,.41,stahl,6)
   B(x,.44,z,.83,.88,.81,0x848886,17)
   B(x,1.13,z,.411,.43,.432,gelb,11)
   if(x<-52)W(x,.81,z,x+9.7,5.4,z,.18,blech,'beam')
  }
 }
 for(const {kind,a,b,w} of m.ways)if(kind==='stairs'&&a.x<0){
  const dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz),A=Math.atan2(dx,dz)
  for(const t of [.21,.5,.79]){
   const x=a.x+t*dx,y=a.y+(b.y-a.y)*t-.35,z=a.z+t*dz
   B(x,y,z,w+.16,.26,.29,stahl,6,0,A)
   for(const i of [-1,1]){
    const X=x+i*dz/L*1.6,Z=z-i*dx/L*1.6
    B(X,y*.5-.11,Z,.21,y+.22,.23,stahl,6,0,A)
    B(X,.14,Z,.55,.35,.58,blech,17,0,A)
   }
   W(x-dz/L*1.6,.22,z+dx/L*1.6,x+dz/L*1.6,y,z-dx/L*1.6,.14,blech,'beam')
  }
 }
 B(-61,8.68,-37.33,8.47,.21,.32,stahl,6)
 S('FLUGSTAND',-61,9.42,-37.404,4.36,.62,0,weiss,stahl)
 S('BEOBACHTUNG',-104,4.33,-15.85,5.14,.61,0,weiss,stahl)
 B(-104,4.32,-16,7.38,.82,.25,stahl,6)
 B(-99.25,1.58,9.5,1.26,.061,.28,schwarz,6)
 for(const i of [-1,1])B(-99.25+i*.47,1.66,9.5,.24,.13,.24,gelb,12)
 for(const z of [-10.39,10.39])B(.2,.035,z,18.55,.07,.18,gelb,11)
 for(let i=-2;i<=2;i++)C(9.28,.042,4.81*i,.22,.084,.22,licht,12)
 landeplatz(k,m.nodes.Seeausflug,16)
}

function werftgrund(k){
 const {box:B,cyl:C,ell:E}=k
 // Niedrige Wiesen zwischen Zufahrten und Hallen. Die kleinen, erhöhten
 // Kais der äusseren Schuppen enden seitlich der beiden Schiffskurse.
 B(2964.5,-.81,33,229,1.5,206,0x626e56,23)
 B(2784.5,-.55,-52,131,1.29,70,0x667360,23)
 B(2834.2,-.55,-15.79,31.6,1.26,2.42,0x566651,23)
 B(2808.5,-.72,85,83,1.24,66,0x647259,23)
 B(2839,-.57,46.5,22,1.01,12,0x5e6e56,23)
 for(const [x,z,w,s] of [[2794,55.5,52,1],[2752,-20.76,63,-1],[2838,-14.94,38,-1]]){
  B(x,-.43,z+s*1.32,w,1.13,3.16,0x6d8083,17)
  B(x,.178,z-s*.164,w,.09,.19,stahl,6)
  for(let i=0;i<8;i++){
   const X=x+w*((i+.5)/8-.5)
   C(X,.044,z-s*.31,.37,.68,.37,holz,19)
   C(X,.389,z-s*.31,.39,.078,.39,gelb,6)
  }
 }
 // Weiden am alten Wasserarm, Büsche und schmale Hecken an den Parzellen.
 for(const [x,z,i] of weiden){
  const h=4.4+1.3*Math.cos(x*1.3)
  C(x,h*.35,z,.38,h*.86,.38,0x58483c,19)
  E(x,h*.82,z,h*.89,h,h*.82,i%2?0x455d48:0x536947,23)
  E(x+1.4,h*.67,z+.61,h*.67,h*.68,h*.59,0x415b48,23)
 }
 for(const [x,z,n] of hecken){
  for(let i=0;i<n;i++)E(x+3.37*i,.33,z+.63*Math.sin(i*1.3),4.77,2.37+.55*Math.sin(i*.83),2.71,0x495e49,23)
 }
}

function kai(k,m){
 const {box:B,cyl:C,wire:W,sign:S,flat:F}=k
 landeplatz(k,m.nodes.Landefeld,22)
 // Die Stirn am Rampenscharnier und die beiden Ausstiege des Kutters sind
 // eben und offen. Die Pfähle sitzen nur an den übrigen Kaikanten.
 B(2783,-.17,23.07,29,.52,.14,teer,17)
 B(2768.6,-.42,32,.2,.81,18,0x414e50,17)
 for(const z of [24,26.5,28.6,35.4,37.8,40]){
  C(2768.54,.068,z,.37,.29,.37,stahl,6)
  k.halo(2768.53,.211,z,.335,.33,.36,blech,6,0,R)
 }
 for(const x of [2769,2781,2786,2793,2799]){
  B(x,.023,40.65,1.29,.037,.63,0x454f51,6)
  k.halo(x,.095,40.65,.4,.42,.46,blech,6)
 }
 for(let i=0;i<13;i++){
  const x=2768.79+i*.39
  B(x,.016,32,.382,.029,4.04,i%3?0x846e57:0x93785f,19)
 }
 for(const z of [29.9,34.1])B(2771.1,.03,z,5.14,.05,.17,gelb,11)
 // Der separate Slip liegt in der Achse des bereits gebauten Portalkrans.
 // Er fällt vom letzten begehbaren Betonstreifen weg ins Wasser ab.
 B(2819,-.66,45.9,10,.49,10.1,0x646f72,17,.097)
 for(const i of [-1,1]){
  B(2819+i*2,.01,27.5,.18,.038,27,blech,6)
  B(2819+i*2,-.364,45.9,.2,.16,10.1,stahl,6,.097)
  F(2819+i*2.22,.039,28.4,.47,24,teer,16)
  for(let j=0;j<6;j++)B(2819+i*4.8,.027,17+j*4,.13,.026,2.16,gelb)
  for(const z of [20,35])B(2819+i*9,.81,z,.35,.61,.39,gelb,11)
  B(2830,2.65,i*6.1,.78,.76,.76,gelb,11)
  for(const x of [2814,2822,2841,2854,2867,2880,2893]){
   B(x,.022,i*3.69,5,.023,.121,weiss)
   F(x,.04,i*1.31,6.6,.49,schwarz,16)
  }
 }
 for(let i=0;i<8;i++)B(2800+i*2.26,.018,40.83,1.73,.032,.22,gelb,11)
 for(const z of [-14.31,14.31])B(2800,.018,z,34.63,.029,.17,gelb)
 for(const z of [-5.5,5.5])B(2830,5.215,z,.55,.151,.78,licht,12)
 S('WERFT   /   SÜD',2829.574,5.71,0,7.81,.67,-R,weiss,stahl)
 S('WERFT   ·   7',2899.74,6.58,0,8.67,1.1,-R,weiss,stahl)
 B(2899.9,6.52,0,.28,1.43,9,stahl,6)
 for(const z of [-2.63,2.63])B(2899.89,3.03,z,.32,6.08,.23,gelb,11)
 // Leitungen und Handräder der Schiffsdiesel-Pumpe.
 for(const z of [29.24,30.35]){
  W(2793.85,.69,z,2793.85,1.75,z,.12,stahl)
  k.halo(2793.85,1.81,z,.38,.38,.51,rot,6,R)
 }
}

function laufkatze(k,m,bewegt){
 const {box:B,cyl:C,wire:W}=k,{x,z}=m.nodes.Werfthalle
 // Unterhalb der Leuchten (UK 8,44). Beide Schienen liegen vollständig
 // innerhalb der 15 m tiefen Halle, die Empore endet schon bei z=7,50.
 for(const s of [-1,1]){
  const Z=z+s*6.22
  B(x,7.91,Z,35.6,.48,.23,stahl,6)
  B(x,8.18,Z,35.6,.068,.43,blech,6)
  for(let j=-2;j<=2;j++){
   const X=x+j*8.7
   B(X,8.87,Z,.22,1.29,.22,stahl,6)
   W(X,8.32,Z,X+1.4*(j>0?-1:1),9.48,Z,.14,blech,'beam')
  }
 }
 const ort=kranOrt(m,0),kran=k.begin(x,0,z)
 kran.name='Brückenkran 06'
 B(x,7.47,z,1.16,.52,13.2,gelb,6)
 B(x,7.14,z,1.34,.14,13.19,stahl,6)
 for(const i of [-1,1]){
  B(x+i*.61,7.48,z,.068,.29,13,0xd48931,11)
  B(x,7.6,z+i*6.22,1.78,.144,.6,teer,6)
  W(x+.24*i,ort.y-.2,ort.z,x+.144*i,4.53,ort.z,.051,schwarz)
 }
 B(x,ort.y,ort.z,1.51,.41,1.19,stahl,6)
 C(x,ort.y-.2,ort.z,.49,.91,.49,blech,6,R)
 B(x,4.43,ort.z,.59,.42,.32,gelb,11)
 k.halo(x,4.06,ort.z,.57,.65,.68,schwarz,6,0,R)
 k.end()
 bewegt.push(s=>kran.position.x=kranOrt(m,s.t).x)
}

function werkstatt(k,m){
 const {box:B,wire:W,cyl:C,sign:S,flat:F}=k
 const boot=m.props.find(p=>p.type==='boot')
 const {x,z}=boot
 for(const s of [-1,1]){
  // Die vorhandenen Böcke stehen 2,974 m vor und hinter der Bootsmitte.
  const X=x+s*2.974
  B(X,.083,z,.84,.166,3.17,stahl,6)
  for(const j of [-1,1]){
   W(X,.11,z+1.53*j,X,.69,z+.77*j,.19,holz,'beam',19)
   B(X,.67,z+j*.85,.77,.13,.55,schwarz,6)
   C(X,.125,z+j*1.35,.22,.21,.22,blech,6)
  }
  B(2921.1,.022,z+s*1.27,39.4,.034,.115,blech,6)
  F(2921.1,.044,z+s*1.53,39,.31,schwarz,16)
  for(let i=0;i<6;i++)B(2914+i*5.7,.028,z+s*1.79,2.21,.02,.07,gelb)
  // Fussweg an den Enden des Hallenstegs und über dem Werkplatz.
  for(const X of [2911.35,2946.65])B(X,3.118,4.4*s,.132,.024,5.35,gelb)
  for(const X of [2905.32,2953.66])B(X,.021,s*.83,.29,.031,1.59,gelb,11)
  for(let i=0;i<10;i++)F(2918+i*3.08,.029,29.51+s*2.11,2.35,.103,gelb)
 }
 // Der offene Durchgang unter der Empore hat keinen eigenen Innenausbau.
 // Die beiden Lichtreihen sind direkt an der Tragplatte befestigt.
 const unten=m.nodes['Unter dem Hallensteg']
 for(let i=0;i<4;i++)for(const seite of [-1,1]){
  const X=unten.x+unten.w*((i+.5)/4-.5),Z=unten.z+seite*unten.d/4
  B(X,unten.h-.155,Z,2.51,.15,.37,0x26282b)
  B(X,unten.h-.237,Z,2.38,.042,.274,0xe0f3fa,12)
  F(X,.014,Z,8,unten.d/2,0x90acbc,13)
 }
 B(2929,2.73,7.31,36,.27,.34,stahl,6)
 for(const X of [2911.21,2923,2935,2946.79]){
  B(X,1.34,7.3,.353,.51,.351,gelb,11)
  B(X,2.54,7.3,1.07,.14,.51,teer,6)
 }
 for(const X of [2913,2920,2927,2934,2941,2945]){
  F(X,3.132,7.06,1.84,.14,gelb)
  F(X,.037,-4,2.84,.13,weiss)
 }
 S('WERKBANK',2959.91,3.14,0,3.38,.47,-R,weiss,stahl)
 S('HOFTOR',2959.77,4.24,27.5,4.8,.69,-R,weiss,stahl)
 B(2959.88,4.27,27.5,.19,.81,6.2,stahl,6)
 for(const Z of [10.95,17.25]){
  B(2962.88,1.91,Z,.09,1.58,2.47,0x344656,6)
  B(2962.44,2.66,Z,.84,.12,2.48,stahl,6)
  B(2962.29,2.587,Z,.36,.04,2.33,0xe7f6f3,12)
  for(let j=-2;j<=2;j++){
   const z=Z+j*.39
   B(2962.81,1.87,z,.082,.49+j*.064,.063,blech,6)
   B(2962.81,1.58-j*.03,z,.091,.24,.087,j%2?rot:gelb,6)
  }
  F(2961.67,.036,Z,2.5,3.9,0xffeca6,13)
 }
 for(let i=0;i<4;i++)k.halo(2962.73-i*.048,1.39,19.42,.83,.9,.54,0xba4e29,6,0,R)
 W(2962.53,1.31,19.82,2962.43,.27,20.32,.063,rot)
 // Schutzkleidung bleibt innerhalb der festen Stellfläche an der Südwand.
 for(const s of [-1,1])C(2911.6+s*1.39,1,30,.082,2,.082,blech,6)
 W(2910.16,2,30,2913.04,2,30,.087,blech)
 for(let j=0;j<4;j++){
  const X=2910.59+j*.657,c=j===2?rot:j%2?0x2c5467:0xcc9032
  for(const i of [-1,1]){
   W(X,1.93,30,X+i*.22,1.76,30,.045,holz,'beam',19)
   B(X+i*.235,1.46,30,.12,.604,.21,c,14,0,0,.19*i)
  }
  B(X,1.96,30,.061,.117,.061,blech)
  B(X,1.315,30,.41,.91,.29,c,14)
  B(X,1.206,30,.42,.082,.297,weiss,6)
  B(X,1.306,29.849,.034,.89,.024,schwarz)
  F(X,.01,29.53,.64,.95,teer,16)
 }
}

function segel(k){
 const {box:B,wire:W,cyl:C}=k,x=3018.2,z=31.7
 B(x,.816,z,4.8,.128,1.95,holz,19)
 for(const i of [-1,1])for(const j of [-1,1])B(x+i*2.12,.39,z+j*.71,.097,.78,.097,stahl,6)
 // Halbfertige Fock mit gestepptem Saum, Verstärkung, offenen Ösen und
 // den abgeschnittenen Bahnen neben dem Rollenschneider.
 for(let i=0;i<27;i++){
  const d=1.61-i*.055
  B(x-2.11+.156*i,.894,z+.804-d/2,.158,.027,d,i<3?rot:i%7?weiss:0xd1cab3,14)
 }
 W(x-2.14,.912,z-.802,x+2.044,.912,z+.697,.033,holz)
 for(let i=0;i<6;i++)k.halo(x-2.036,.921,z-.63+i*.255,.114,.114,.177,stahl,6,R)
 for(let j=0;j<3;j++)B(x+.36+j*.42,.898,z-.59,.34,.027,.12,0xd1cab3,14,0,j*.56)
 C(x+1.71,.97,z-.59,.18,.72,.18,weiss,14,0,0,R)
}

function unterfuehrung(k){
 const {box:B,wire:W,cyl:C,sign:S}=k
 // Die Rohrbrücke trägt die Versorgungsleitungen von der Halle über die
 // Werkstrasse. Die Lichtbänder liegen oberhalb des Fahrzeugprofils.
 for(const s of [-1,1]){
  const z=84+s*7.67
  B(2904,1.27,z,35,.49,.12,stahl,6)
  B(2904,1.54,z,35,.073,.13,gelb)
  B(2904,.054,84+s*6.14,35,.101,.24,teer,7)
  for(let j=0;j<7;j++){
   const x=2887+j*5.66
   B(x,2.52,z,.32,5.03,.3,stahl,6)
   B(x,1.21,z,.37,.69,.36,gelb,11)
   B(x,5.08,84+s*3.74,1.97,.17,.39,teer,6)
   B(x,4.968,84+s*3.74,1.84,.07,.28,0xe7f4ed,12)
   k.flat(x,.047,84+s*3.74,5.81,4.77,0xe2c681,13)
   for(let i=0;i<4;i++)B(x+i*.18,.117,84+s*6.14,.046,.03,.225,blech)
  }
 }
 for(const x of [2886.47,2921.53]){
  B(x,5.14,84,.87,.66,16.61,stahl,6)
  B(x,4.88,84,.923,.189,14.72,gelb,11)
 }
 S('DURCHFAHRT   4,5 m',2885.98,5.77,84,6.8,.81,-R,weiss,stahl)
 B(2886.05,5.77,84,.11,.86,7.22,stahl,6)
 for(let j=0;j<3;j++){
  const x=2898.6+j*1.73
  C(x,6.48,84,.92,21,.92,j===1?rot:blech,6,R)
  for(let i=-2;i<=2;i++)C(x,6.48,84+i*4.76,1.05,.23,1.05,stahl,6,R)
  for(const s of [-1,1])C(x,3.24,84+s*10.45,.92,6.48,.92,j===1?rot:blech,6)
 }
 for(let j=-2;j<=2;j++){
  const z=84+j*3.72
  B(2900.32,5.75,z,6.7,.61,.34,stahl,6)
  W(2896.99,5.46,z,2897.99,6.05,z,.14,blech,'beam')
 }
}

function absturzsicherung(k,m){
 for(const {a,b,w,kind,length} of m.ways)if(kind==='stairs'){
  const dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz)
  const halle=a.x>0,n=halle?4:Math.ceil(length/2.8),oberkante=halle?2.28:1.82
  for(const s of [-1,1]){
   const x=a.x+s*dz*w/(2*L),z=a.z-s*dx*w/(2*L)
   for(const h of halle?[1.39,1.82,2.28]:[1.39,1.82])k.wire(x,a.y+h,z,x+dx,b.y+h,z+dz,.072,h===oberkante?gelb:blech)
   for(let j=0;j<=n;j++)k.box(x+dx*j/n,a.y+(oberkante+1)/2+(b.y-a.y)*j/n,z+dz*j/n,.072,oberkante-.94,.072,stahl)
  }
 }
}

function transport(k){
 const {box:B,cyl:C,sign:S}=k,z=93
 k.shade(3058.2,0,z,10.3,3.42)
 B(3058.22,.67,z,9.04,.55,2.28,teer,6)
 B(3061.65,1.5,z,2.28,1.41,2.48,0x6c4036,6)
 B(3061.65,2.51,z,2.16,.97,2.39,0x233e4e,6)
 B(3061.65,3.026,z,2.33,.228,2.51,rot,6)
 for(const s of [-1,1]){
  B(3057.11,1.35,z+s*1.286,6.81,.37,.062,kennfarbe,7)
  for(const i of [-1,1])B(3056.93+i*.17,1.35,z+s*1.331,.14,.374,.036,weiss,7,0,0,-.29)
  S('R 17',3059.1,1.9,z+s*1.094,1.42,.47,s>0?0:Math.PI,weiss,rot)
 }
 B(3061.65,3.156,z,.97,.037,2.13,kennfarbe,7)
 B(3062.76,.857,z,.17,.291,2.56,schwarz,6)
 B(3062.772,2.49,z,.112,.97,.095,0x6c4036,6)
 for(let i=0;i<6;i++)B(3062.83,1.19+i*.103,z,.113,.061,1.33,schwarz,6)
 B(3057.11,1.04,z,6.8,.22,2.48,blech,6)
 for(const s of [-1,1]){
  B(3062.47,2.51,z+s*1.208,.23,.95,.084,rot,6)
  B(3061.65,1.81,z+s*1.248,2.29,.22,.045,gelb,11)
  B(3062.815,1.228,z+s*.93,.093,.26,.4,licht,12)
  B(3057.11,1.346,z+s*1.19,6.8,.397,.12,0x824337,6)
  for(const x of [3054.75,3056.08,3061.65]){
   C(x,.524,z+s*1.06,1.048,.39,1.048,schwarz,6,R)
   C(x,.524,z+s*1.261,.636,.077,.636,blech,6,R)
   C(x,.524,z+s*1.311,.328,.088,.328,teer,6,R)
  }
  for(let i=0;i<6;i++)B(3054+i*1.24,1.31,z+s*1.248,.083,.48,.062,blech,6)
  B(3052,1.16,z+1.89*s,3.27,.053,.17,gelb,11)
 }
 for(const x of [3058.35,3059.65]){
  B(x,1.218,z,1.24,.14,2.14,holz,19)
  B(x,1.894,z,1.225,1.2,2.11,0x8c6a4a,19)
  for(const i of [-1,1])B(x+i*.37,1.899,z,.078,1.24,2.147,stahl,6)
 }
 // Hinter der nördlichen Schranke führt die Betriebsstrasse zwischen
 // Packerei und Garage aus dem Tal. Die Spielfläche endet am Tor.
 B(3039,5.51,69.85,10,.94,.44,stahl,6)
 S('SCHÖLLENEN   ↱',3039,5.51,70.09,6.7,.83,0,weiss,0x285c54)
 for(let i=-4;i<=4;i++)B(3039+i*.96,1.08,69.85,.47,.18,.13,rot)
 for(let i=0;i<3;i++)for(const s of [-1,1])B(3039+s*.74,.05,72+i*3.4,1.97,.033,.23,gelb,0,0,-s*.93)
 B(3039,.021,60.75,8.2,.042,17.5,teer,4)
 B(3094,.021,48,118,.042,8,teer,4)
 for(let j=0;j<14;j++)B(3043+j*8,.06,48,3.81,.021,.12,weiss)
}

export function werft(k,m,bewegt){
 flughalle(k,m)
 absturzsicherung(k,m)
 werftgrund(k)
 kai(k,m)
 laufkatze(k,m,bewegt)
 werkstatt(k,m)
 segel(k)
 unterfuehrung(k)
 transport(k)
}

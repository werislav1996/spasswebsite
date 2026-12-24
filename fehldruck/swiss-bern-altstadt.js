import {black,charcoal,slate,steel,paper,ox} from './world-ink.js'
import {signaltafel} from './swiss-kulisse-mitte.js'
import {laeden,ladenTiefe,galerie,buchen} from './swiss-bern-markt.js'

const P=Math.PI,R=P/2,gruen=0x2b5851,kupfer=0x4e756b,holz=0x754b32,licht=0xffda98
const stein=0xaea287,hell=0xccbb95,ziegel=0x834935,schiefer=0x334440,messing=0xd5a354

// Ortsachse u entlang der Fassade, v nach aussen. Die Untersicht der
// Kehle folgt demselben Bogen wie die Stirnseite der einzelnen Keilsteine.
function front(k,x,y,z,a){
 const c=Math.cos(a),s=Math.sin(a)
 const ort=(u,h,v)=>[x+c*u+s*v,y+h,z+c*v-s*u]
 const B=(u,h,v,w,H,d,f,m=0,roll=0)=>k.box(...ort(u,h,v),w,H,d,f,m,0,a,roll)
 function bogen(w,h,d,ab=0,ton=stein){
  const n=15
  for(let i=0;i<n;i++){
   const t=(i+.5)*P/n,u=Math.cos(t)*w/2,v=h*Math.sin(t)
   const l=P/n*Math.hypot(w/2*Math.sin(t),h*Math.cos(t))
   B(u,v,ab,l+.028,i===7?.47:.36,d,i===7?hell:i%2?ton:0xb9aa8e,17,
    Math.atan2(-h*Math.cos(t),w/2*Math.sin(t)))
   B(u,(h+v)/2+.18,ab,Math.abs(Math.sin(t))*P*w/(2*n)+.035,h-v+.17,d*.88,ton,17)
  }
 }
 return {B,ort,bogen}
}

function laubbaum(k,x,y,z,s){
 for(const i of [-1,1]){
  k.wire(x,y+2.45,z,x+i*.86*s,y+4.48*s,z+i*.25,.16,holz)
  k.ell(x+i*1.05*s,y+4.28*s,z+i*.59,3.8*s,3.55*s,4.4*s,i>0?0x536439:0x64713e)
 }
 k.ell(x-.23,y+5.65*s,z,4.34*s,3.12*s,3.88*s,0x758448)
}

// Von der Aare zu den Lauben. Je Leitast stehen hier die Ansatzhöhe am
// Stamm, die örtliche Lage des Laubs (x, Höhe, z) und seine Ausdehnung.
// Die dritte Buche wächst am Zytbogen zur Flussseite hin aus.
const kronen=[
 {laub:[0x475f39,0x536938,0x6c8145,0x84944f],aeste:[
  [2.54,-1.72,4.39,.63,3.04,2.56,2.9],
  [2.93,1.42,4.98,-.86,3.58,3.46,3.17],
  [3.28,1.07,5.48,.91,2.95,2.73,2.22],
  [3.68,-.61,6.28,-.22,3.93,3.65,3.83]]},
 {laub:[0x525f32,0x657238,0x79833f,0x8c934b],aeste:[
  [2.77,.85,4.54,1.12,2.61,2.69,2.88],
  [2.58,-1.73,4.83,-.47,3.21,2.87,3.54],
  [3.16,1.93,5.14,-.41,2.87,2.75,3.36],
  [3.53,-.28,5.55,-1.32,3.65,3.16,2.95],
  [3.7,.06,6.02,.49,4.18,2.96,3.3]]},
 {laub:[0x395936,0x506c40,0x617944,0x778c4a],aeste:[
  [2.68,-.47,4.53,-1.57,2.77,2.58,2.95],
  [3.18,1.61,5.21,-.73,2.68,3.7,2.91],
  [3.44,-1.15,5.81,.06,2.98,3.72,2.66],
  [3.72,.41,6.68,-.58,3.47,3.46,3.36]]},
 {laub:[0x506738,0x607638,0x718540,0x85964b],aeste:[
  [2.51,1.8,4.51,.27,2.92,2.71,2.74],
  [2.93,-1.1,4.94,1.14,3.07,3.23,2.78],
  [3.12,-1.65,5.59,-.86,3.15,3.66,3.32],
  [3.47,.92,5.38,-1.31,3.44,2.96,2.95],
  [3.59,1.34,6.07,.52,3.22,3.27,3.05],
  [3.7,-.56,6.48,.09,3.13,3.17,3.33]]}
]
function promenade(k,m){
 for(const b of m.solids){
  if(b.id!=='Promenadenbaum')continue
  const {x,z,farbe}=b,y=b.y-b.h/2
  const {laub,aeste}=kronen[buchen.indexOf(x)]
  // Der Baumschacht endet an der Brüstung. Sein Rost liegt im Pflaster.
  k.box(x,y+.009,z+.18,1.04,.018,.82,0x49483a,7)
  for(const j of [-1,1])k.box(x+j*.54,y+.013,z+.18,.04,.026,.825,0x777568,6)
  for(const [i,[ansatz,u,h,v,w,H,d]] of aeste.entries()){
   const knick=[x+.57*u+.13*v,y+ansatz+.34*(h-ansatz),z+.57*v-.13*u]
   const ton=laub[Math.round(i*3/(aeste.length-1))]
   k.wire(x,y+ansatz,z,...knick,i<2?.203:.16,farbe,'tube',19)
   k.wire(...knick,x+u,y+h,z+v,.116,farbe,'tube',19)
   k.ell(x+u,y+h,z+v,w,H,d,ton,0,v*.09,-v*.24,-u*.12)
  }
 }
}

// Mehrere schmale Parzellen teilen die Trauflinie. Die Wohnfenster liegen
// oberhalb der Decke, das Pflaster und die Schaufenster bleiben getrennt.
function giebel(k,x,y,z,w,d,a,n,farbe,gaube=false){
 const {B,ort}=front(k,x,y,z,a),h=n*3.18+.52
 B(0,h/2,-d/2,w,h,d,farbe,17)
 B(0,.19,.08,w,.38,.44,stein,17)
 for(let j=0;j<n;j++)for(const i of [-1,0,1]){
  const u=i*w*.296,v=1.82+j*3.18
  B(u,v,.068,1.42,1.98,.16,0x766953)
  B(u,v,.17,1.17,1.74,.052,(i+j+Math.abs(Math.round(x)))%8===0?0xe6c18f:0x334747,6)
  B(u,v,.208,.064,1.74,.062,paper)
  B(u,v+.38,.213,1.19,.07,.067,paper)
  B(u,v-1.02,.21,1.62,.143,.436,hell,17)
  if(i===0&&j===0||!j&&n===2)for(const s of [-1,1])
   B(u+s*.967,v,.119,.458,1.861,.12,gaube?gruen:0x803c31,19)
 }
 B(0,h-.12,-d/2,w+.25,.32,d+.82,schiefer,6)
 for(const i of [-1,1])B(i*w*.249,h+w*.128,-d/2,w*.587,.29,d+1.04,ziegel,6,-i*.485)
 for(let j=0;j<8;j++)B(0,h+.032*w*(j+.44),-d/2,w*(1-(j+.44)/8),w*.035,d,farbe,17)
 B(0,h+.272*w,-d/2,.29,.237,d+1.02,0x6a3827)
 if(gaube){
  B(-w*.237,h+1.76,-3,.91,2.53,.82,stein,2)
  B(-w*.237,h+3.07,-3,1.12,.18,1,schiefer)
  B(0,h+.7,.19,2.43,1.65,.88,farbe)
  B(0,h+.68,.65,1.59,1.14,.076,schiefer,6)
  B(0,h+1.54,.25,2.79,.24,1.22,kupfer,6)
  k.wire(...ort(w*.5-.18,.38,.23),...ort(w*.5-.18,h,.23),.128,kupfer)
 }
}

function matte(k,m,stadt){
 const {box:B,cyl:C,wire:W}=k
 // Die bisherige vordere Hausreihe am anderen Ufer bleibt erhalten.
 // Der rückwärtige Hang, Gartenmauern und gestaffelte Firste schliessen sie ab.
 B(-318,.11,101,46,1.22,248,0x887c68,2)
 for(const [z,x,l,h] of [[24,-309,3,5],[83,-324,3,9],[142,-327,2,12],[202,-310,3,6]]){
  B(x,h*.5,z,27,h,16*l+1,0x867c65,2)
  B(x,h+.05,z,26.87,.15,16*l+.8,0x667847,23)
  for(let j=0;j<l;j++){
   const Z=z+(j-(l-1)*.5)*16,X=x-1.66+(j%2)*2
   stadt(k,X,h,Z,13.2,10+(j%3)*2.3,14.5,[0xb99973,0xbbaf94,0x999f8a][j],[1],true)
   C(x+9,h+1.41,Z,.32,2.9,.32,holz)
   laubbaum(k,x+9,h,Z,.88)
   B(x+12.3,h+.43,Z,.59,.86,16,0x788348,23)
  }
 }
 // An der Stützmauer der Stadtplatte ist dem feuchten Sockel nur eine
 // Flickstelle vorgesetzt. Die Decksteine reichen bis zum Galerieträger.
 for(const [z,d] of [[107,52],[166,30]]){
  B(-239.28,11.926,z,.69,.174,d,hell,17)
  for(let u=z-d/2+1.44;u<z+d/2-1;u+=5.18){
   B(-239.384,.792,u,.113,.58,2.51,0x635f4e,2)
   B(-239.459,11.532,u,.31,.213,2.54,0xa8a28a,17)
  }
 }
 for(const z of [133.31,150.69]){
  B(-225.94,10.84,z,26.32,1.82,.86,0xa59174,2)
  B(-225.94,11.87,z,26.32,.25,1.07,hell,17)
  for(const x of galerie){
   B(x,9.8,z,1.44,.63,1.41,hell,17)
   B(x,.55,z,1.37,1.11,1.39,0x726957,2)
  }
  B(-235.53,.035,z===133.31?134.76:149.24,6.43,.065,.34,0x4c514a,7)
 }
 for(const z of [135.97,148.03])B(-231.83,11.5,z,1.41,.24,3.16,licht,12)
 for(const x of [-230.91,-214.44])B(x,11.31,142,1.17,.87,16.36,schiefer,6)
 B(-222,11.77,133.16,21.48,.32,1.06,hell)
 B(-230.45,13.23,142,.6,.12,4.93,hell,17)
 // Velo und Bank stehen bereits im Möblierungsplan.
 B(-245,2.71,150.92,4.5,.15,2.51,kupfer,6,.12)
 for(const x of [-246.93,-243.07])W(x,1.85,151.7,x,2.78,150,.081,schiefer)
 B(-256.3,2.63,132.88,4,.13,1.91,gruen,6,-.08)
 for(const x of [-257.94,-254.66])B(x,1.32,131.98,.13,2.65,.13,gruen)
 promenade(k,m)
 // Aus der Matte ist nur die Turmspitze über der Baumreihe sichtbar.
 B(-195,21.1,105,10,18.4,12,0xa99979,2)
 for(const i of [-1,1])for(const j of [-1,1]){
  B(-195+4.81*i,23.1,105+j*5.83,.97,22.3,.92,stein,2)
  k.shaft(-195+4.81*i,36.66,105+j*5.83,1.7,5.3,1.7,schiefer)
 }
 for(const i of [-1,0,1])B(-200.09,26,105+i*2.36,.14,5.89,1.1,schiefer)
 C(-195,32.5,105,9,5.1,9,0x938e7b,17)
 k.shaft(-195,45.5,105,10.9,21.8,10.9,schiefer)
 C(-195,56.98,105,.16,2.53,.16,messing)
 // Böschung und Zytbogen sind vom Uhrturm getrennt.
 front(k,-196,15,137,-R).bogen(7.84,2.14,2.61)
 B(-196,17.68,137,2.93,.63,9.46,0x8a785f,2)
 B(-196,18.08,137,3.38,.2,9.82,kupfer,6)
 for(const z of [133.08,140.92])B(-196,14.76,z,2.97,.49,1.52,hell)
}

function laubengasse(k,m,bewegt){
 const {box:B,wire:W,ell:E}=k
 const r=m.nodes.Lauben
 // Das bestehende Quergebälk schliesst in einem durchgehenden Traufbalken.
 B(-150,16.46,150.849,59,.68,.414,stein,17)
 B(-150,16.071,150.85,59,.128,.54,hell)
 B(-150,16.99,150.849,59,.42,.363,0x877960,17)
 for(const x of [-179.51,-120.49]){
  const {B}=front(k,x,17.33,140,x<-150?-R:R)
  for(const j of [0,1,2])for(const i of [-2,-1,0,1,2]){
   const y=1.74+j*3.19,u=i*3.63
   B(u,y,.207,1.6,2.02,.24,0x887c69)
   B(u,y,.334,1.34,1.8,.042,0x324249)
   B(u,y,.366,.085,1.83,.05,paper)
   B(u,y+.277,.366,1.36,.065,.058,paper)
   B(u,y-1.02,.326,1.83,.137,.49,hell,17)
   if(!j)for(const s of [-1,1])B(u+s*1.029,y,.27,.51,1.94,.22,gruen,19)
  }
 }
 // Die Spannweiten folgen den tatsächlich aufgestellten Pfeilern. Am
 // Endhalt ist das mittlere Joch für den Zugang von der Strasse breiter.
 for(const s of [-1,1]){
  const z=142+s*5.58
  const reihe=m.props.filter(b=>b.room==='Lauben'&&b.type==='pfeiler'&&Math.sign(b.z-142)===s).sort((a,b)=>a.x-b.x)
  for(const p of reihe){
   const sand=[0x90917b,0x89907f,0x99977d,0x94947f][Math.abs(Math.round(p.x*11))%4]
   B(p.x,12+r.h/2,p.z,.601,r.h,.603,sand,17)
   for(let j=0;j<5;j++)B(p.x,12.79+j*.414,p.z,.609,.018,.611,0x565a4d)
   B(p.x,12.084,p.z,.679,.168,.677,0x4c5147)
   B(p.x,12.36,p.z,.65,.72,.65,0x746e5d,17)
   B(p.x,14.99,p.z,.87,.29,.86,hell,17)
   k.shade(p.x,12.01,p.z,1.38,2.55)
  }
  const xs=[-179.47,...reihe.map(p=>p.x),-120.53]
  for(let i=1;i<xs.length;i++){
   const x=.5*(xs[i]+xs[i-1]),w=xs[i]-xs[i-1]
   front(k,x,15.09,z,0).bogen(w,1.59,.62)
   B(x,16.99,z,w,.42,.54,stein,17)
   if(s===1)k.flat(x,12.028,149.13,w*.74,6.41,0xf1bd69,13,-.25)
  }
 }
 const farben=[0xb29e81,0x929579,0xbfb397,0xb29574,0xaaa998,0xcdac84,0xa59a7d]
 for(const [i,x] of laeden.entries()){
  const d=ladenTiefe[i],v=133+d,c=[0x78452e,gruen,0x876641,gruen,0x385747,0x742c31,0x52554d][i]
  const a=(u,h,t,w,H,D,f,m=0)=>B(x+u,12+h,133+t,w,H,D,f,m)
  const f=(u,h,t,w,H,D,F,m=0)=>a(u,h,d+t,w,H,D,F,m)
  a(0,1.58,.13,7.98,2.86,.09,0x2a352e)
  a(0,.33,d/2,7.98,.66,d,c,19)
  a(0,2.83,d/2,7.98,.34,d,c,19)
  for(const u of [-3.9,1.95,3.9])a(u,1.62,d/2,.18,2.79,d,c,19)
  f(-1,1.64,-.04,5.79,2.04,.045,0x9ccbcc,8)
  f(-1,2.64,.01,5.81,.062,.17,licht,12)
  f(-1,.68,.02,5.89,.085,.16,hell)
  // Der Hausflur und der Apothekeneingang liegen in der Leibung.
  a(2.93,1.33,.19,1.84,2.66,.09,i===4?gruen:holz,19)
  a(2.93,1.77,.246,1.42,1.25,.061,0x5b776e,6)
  a(2.34,1.08,.293,.053,.369,.065,messing)
  a(2.93,.033,.71,1.73,.052,.88,0x827e6e,17)
  a(2.89,.062,.79,.89,.009,.71,0xa49c85,4)
  k.sign(String(18+i*2),x+1.95,14.18,v+.09,.34,.26,0,paper,gruen)
  if(i===0){
   for(const j of [-1,0,1]){
    const u=-.98+1.61*j
    a(u,.91,.68,1.39,.38,.71,0xaa7149,19)
    for(let t=-2;t<=2;t++)E(x+u+.224*t,13.15+.03*Math.cos(t),133.71,.245,.314,.56,0xe2a858,0,-.28)
   }
  }else if(i===1){
   for(const u of [-2.49,.09]){
    k.halo(x+u,13.42,133.64,1.27,1.27,.52,charcoal)
    for(let j=0;j<5;j++)W(x+u,13.42,133.64,x+u+.554*Math.sin(2*P*j/5),13.42+.554*Math.cos(2*P*j/5),133.64,.019,steel)
   }
   for(const [u,h,U,H] of [[-2.49,1.42,-1.29,1.38],[-1.29,1.38,-1.78,2.26],[-1.78,2.26,-2.49,1.42],[-1.78,2.26,-.27,2.15],[-.27,2.15,-1.29,1.38],[-.41,2.53,.09,1.42]])
    W(x+u,12+h,133.68,x+U,12+H,133.68,.077,0xbc4737)
   a(-1.78,2.3,.68,.51,.101,.18,black)
  }else if(i===4){
   for(const [w,h] of [[.3,1.36],[1.36,.3]])a(-1,1.68,.47,w,h,.052,0x71e2a0,12)
   for(const u of [-2.97,-2.51,.27,.73,1.19])a(u,.94,.43,.29,.51,.23,paper)
  }else if(i!==3){
   for(let j=-2;j<=2;j++){
    const u=j*.95-.97
    a(u,1.03,.32,.81,.68,.25,0x77543c,19)
    a(u,1.56+.12*Math.cos(j),.32,.55,.35,.29,[paper,ox,0x6c8765][Math.abs(j)])
   }
  }
  if([0,1,4].includes(i)){
   const text=i===0?'BACKSTUBE':i===1?'VELO  ·  SERVICE':'APOTHEKE'
   k.sign(text,x-.95,14.861,v+.019,3.31,.272,0,paper,c)
   for(let j=-6;j<=6;j++)B(x-.9+j*.46,15.28+.023*j*(i===0),v+.72,.469,.09,1.68,j%2?paper:c,14,.24)
  }
  giebel(k,x,12+r.h+.11,151.05,8.31,22.21,0,i%3===0?3:2,farben[i],i%2===1)
 }
 signaltafel(k,bewegt,-150,15.04,133.85,0,4.83)
 B(-150,15.08,133.58,5.27,3.06,.27,schiefer,6)
 // Nach der Ankunft in der Gasse rückt ein Vorhang zum linken Rahmen.
 const vorhang=k.begin(-158.91,19.13,151.31)
 for(let j=0;j<7;j++)B(-158.83+.143*j,19.13,151.32+.019*(j%2),.159,1.57,.034,0xe9dab6,14)
 k.end()
 bewegt.push((s,o)=>{
  const ab=s.sw.rows?.[1]?.from
  vorhang.scale.x=ab==null||o?.motion?1:1-.69*Math.min(1,Math.max(0,(s.sw.active-ab)/1.54))
 })
 for(const x of [-174,-126]){
  B(x,12.037,149.98,2.53,.052,1.24,schiefer,6)
  for(let i=-4;i<=4;i++)B(x+i*.247,12.072,149.98,.218,.02,1.11,0x5b655d,7)
 }
 for(const s of [-1,1])for(let i=0;i<3;i++){
  const x=-150+s*(10.8+i*8.3)
  giebel(k,x,11.91,159.12,8.3,12,P,i===1?4:3,farben[i+1],i===1)
  if(i===0){
   const {B}=front(k,x-s*4.19,12,165,-s*R)
   for(let j=0;j<3;j++)for(const u of [-3.46,0,3.46]){
    B(u,1.91+3.18*j,.109,1.6,1.93,.16,schiefer,6)
    B(u,1.91+3.18*j,.218,.073,1.93,.08,paper)
    B(u,1.04+3.18*j,.128,1.91,.2,.32,stein)
   }
  }
 }
}

function brunnen(k,bewegt){
 const {box:B,cyl:C,ell:E,wire:W}=k
 // Die zwei vorhandenen Becken liegen hintereinander. Das Wasser vom
 // Sandsteintrog läuft durch das kurze Gitter zum runden Sammelbecken.
 const x=-103.87,z=138.2
 for(const [y,w,h] of [[13.23,.72,.33],[13.5,.57,.16],[15.33,.58,.21],[15.52,.74,.17]])B(x,y,z,w,h,w,hell,17)
 C(x,15.92,z,.37,.72,.37,kupfer,6)
 E(x,16.32,z,.53,.55,.53,messing,6)
 for(const [u,v] of [[.67,0],[0,.51]])W(x,14.34,z,x+u,14.34,z+v,.117,messing)
 for(let i=0;i<8;i++){
  const punkt=t=>[x+.67+.51*t,14.34-1.28*t*t,z]
  W(...punkt(i/8),...punkt((i+1)/8),.061,0xa8d8cb,'tube',20)
 }
 k.halo(x+1.18,13.06,z,.46,.34,.059,0xc6e8db,20,R)
 B(-101.6,12.035,136.49,3.46,.052,.44,0x60564a,7,0,.37)
 for(let i=-6;i<=6;i++)B(-101.6+i*.24,12.068,136.49-i*.093,.063,.025,.41,steel,6,0,.37)
 // Blumen in Töpfen, leere Gemüsekisten und ein Korb mit losem Deckel.
 for(let j=-3;j<=3;j++){
  const X=-82.85+j*.276,Z=135.92+.124*Math.sin(j*2)
  C(X,13.13,Z,.294,.34,.294,0x985732)
  for(let i=0;i<3;i++){
   const U=X+.11*Math.cos(i*3),H=13.58+.19*Math.sin(i+j*5)
   W(X,13.23,Z,U,H,Z+.07*i,.024,gruen)
   E(U,H,Z+.07*i,.168,.124,.163,[0xc45547,0xf3ba51,0xd7c0d2][(i+j+3)%3])
  }
 }
 for(const u of [-1,0,1])for(const h of [.23,.55]){
  B(-98.16+u*.74,12+h,147.11,.72,.289,.075,0xba8756,19)
  B(-98.16+u*.74,12+h,147.064,.29,.062,.032,holz)
 }
 C(-101.6,13.24,147.65,.91,.44,.84,0xbd8e55,19)
 const deckel=k.begin(-101.6,13.48,148.05)
 C(-101.6,13.48,147.65,.95,.084,.88,0xdfb46f,19)
 k.end()
 bewegt.push((s,o)=>{deckel.rotation.x=o?.motion?0:.17*Math.max(0,Math.sin(s.t*1.42)-.18)})
}

function passage(k,stadt){
 const {box:B,wire:W}=k
 // Hinter der festen Marktzeile ist bei z 109 ein kleiner Doppelhof.
 // Kein Haus, Fallrohr oder Vordach greift über die inneren Leibungen.
 for(const [x,z,w,d,a] of [[-100.08,106.4,16.82,15,R],[-79.06,106.4,16.82,15,-R]]){
  giebel(k,x,11.93,z,w,d,a,4,0xb7a580,true)
 }
 for(const [x,z,w,d] of [[-113,104,13,19],[-133,109,22,20],[-152,109,14,21],[-180,108,21,19],[-67,105,13,17],[-54,113,12,25],[-57,139,13,23]]){
  stadt(k,x,11.82,z,w,13+Math.abs(x)%5,d,0xb49c7d,[0,1,2,3],true)
 }
 // Durch den schmalen Hinterhof sieht die Redaktion die Rückseite der Lauben.
 B(-164.25,14.56,130.83,10.5,5.42,4.23,0xa69c85,2)
 for(const x of [-167.42,-164.25,-161.08])for(const y of [14,19.08,22.26]){
  B(x,y,128.61,1.83,1.94,.27,schiefer,6)
  B(x,y,128.45,.08,1.94,.059,hell)
  B(x,y+.34,128.45,1.84,.08,.059,hell)
  B(x,y-1.02,128.62,2.06,.16,.58,stein,17)
 }
 // Das Haus über dem Durchlass hat zwei Stirnseiten und ein einziges Dach.
 giebel(k,-90,17.36,124.33,9.24,9.43,0,2,0xbeab89,true)
 for(const z of [115.36,123.75]){
  front(k,-90,15.14,z,0).bogen(8.95,1.42,.87)
  for(const s of [-1,1])B(-90+s*4.62,15.07,z,.69,.27,1.14,hell)
 }
 for(const z of [116.65,121.57]){
  B(-90,16.76,z,8.81,.24,.17,holz,19)
  B(-90,16.57,z,1.25,.13,.21,licht,12)
  k.flat(-90,12.051,z,6.9,4.8,0xf5b54c,13)
 }
 for(const x of [-98,-82.3])for(const z of [97.8,115.01]){
  B(x,14.21,z,6.04,4.48,.26,0xb3a288,2)
  B(x,16.53,z,6.28,.28,.68,hell)
 }
 for(const z of [46.52,65.53]){
  B(-90,16.08,z,7.63,.17,2.93,gruen,6)
  B(-90,15.99,z,4.91,.059,.201,licht,12)
 }
 for(const s of [-1,1]){
  const x=-90+s*3.466
  for(let j=0;j<4;j++){
   const z=48+j*5.29
   B(x,14.05,z,.114,2.47,3.15,0x38524b)
   for(const i of [-1,1])B(x-s*.082,14.05,z+i*.73,.09,2.18,1.37,0x748b80,6)
   B(x-s*.132,12.89,z,.38,.097,3.26,hell)
  }
  W(x,15.8,45.4,x,15.8,67,.067,schiefer)
 }
 B(-90,15.09,45.24,4.9,.76,.16,0x674b36,19)
 k.sign('CAFÉ',-90,15.11,45.345,2.52,.46,0,paper,0x674b36)
 for(const i of [-1,1])B(-90+i*2.13,15.61,45.23,.071,.54,.08,schiefer)
 // Eine breite Lieferungsluke bleibt auf dem Nordweg frei.
 for(const x of [-186.5,-126.25]){
  const d=x===-186.5?12:54.5
  for(const s of [-1,1]){
   B(x,14.11,80+s*3.6,d,4.36,.2,0xab956c,2)
   B(x,12.32,80+s*3.47,d,.58,.11,0x85785f,17)
   for(let u=2;u<d-1;u+=6){
    const X=x-d*.5+u
    B(X,14.01,80+s*3.44,2.61,1.96,.08,schiefer,6)
    B(X,14.01,80+s*3.33,.087,1.97,.12,stein)
    B(X,14.46,80+s*3.33,2.62,.088,.12,stein)
    B(X,13.01,80+s*3.33,2.83,.139,.32,hell)
   }
  }
 }
 giebel(k,-90,16.31,93,18,26,0,2,0xaca284,true)
 giebel(k,-90,16.31,45,25,22,0,2,0xb8a37f)
}

function handwerk(k,m){
 const {box:B,cyl:C,wire:W}=k
 // Die Schriftkästen sind fest. Das einzelne Farbwerk in der Setzerei
 // bleibt ausgeschaltet und trägt die Arbeitsbezeichnung des Probedrucks.
 for(const p of m.solids.filter(b=>b.id==='Setzkasten')){
  for(let i=0;i<8;i++){
   B(p.x,12.17+i*.147,p.z-.574,3.13,.126,.039,0xad794b,19)
   for(const j of [-1,1])B(p.x+j*.82,12.17+i*.147,p.z-.602,.23,.049,.034,messing)
  }
  for(let i=-5;i<=5;i++)B(p.x+.286*i,13.39,p.z,.026,.071,.93,0xb69462)
  for(let i=-2;i<=2;i++)B(p.x,13.39,p.z+.192*i,3.08,.072,.025,0xb69462)
 }
 for(const p of m.props.filter(b=>b.room==='Setzerei'&&b.type==='presse')){
  const {B,ort}=front(k,p.x,12,p.z,p.angle)
  B(0,2.29,.954,2.75,.212,.033,0x263633)
  k.sign('PROBEDRUCK',...ort(0,2.29,.979),1.67,.164,p.angle,paper,0x263633)
 }
 for(let j=0;j<13;j++){
  const x=-219.5+j*27/13
  B(x,13.79,88.875,.126,3.41,.118,0x7b725e,17)
  B(x+.076,14.73,88.97,.237,.17,.162,stein)
 }
 const stuhl=m.props.find(p=>p.type==='stuhl'&&p.room==='Zeitungsbüro')
 if(stuhl){
  const {B}=front(k,stuhl.x,12,stuhl.z,stuhl.angle)
  B(0,.68,-.297,.5,.59,.111,0x2c4545,14)
  for(const i of [-1,1])B(.23*i,.66,-.24,.144,.52,.21,0x365351,14,.08*i)
  B(0,.929,-.224,.37,.063,.19,0x66746e,14)
 }
 const e=m.props.find(p=>p.room==='Zeitungsbüro'&&p.type==='pult'&&p.z>88)
 if(e){
  const x=e.x-.28,z=e.z-.037
  B(x,12.828,z,.54,.036,.38,0x737a79,7)
  for(const s of [-1,1])B(x+s*.263,12.884,z,.021,.12,.38,steel,7)
  B(x,12.887,z+.181,.54,.12,.027,steel,7)
 }
 // Ausgestellter Fensterflügel und das Klemmbrett der Bildredaktion.
 B(-166.31,13.69,88.74,.041,.294,.061,messing,6)
 for(const x of [-176.2,-169.3,-162.4]){
  B(x,14.05,69.63,5.85,1.91,.08,0x745637,19)
  for(let j=0;j<6;j++){
   const X=x-2.24+.892*j,Y=14.04+.16*Math.sin(j*5+x)
   B(X,Y,69.692,.744,1.19,.021,paper,14,0,0,.019*Math.sin(j))
   B(X,Y+.385,69.708,.61,.11,.012,j%4===0?ox:charcoal)
   for(let n=0;n<4;n++)B(X,Y+.146-n*.15,69.71,.58,.046,.013,slate)
  }
 }
 for(const X of [-102.37,-77.63])for(let i=0;i<7;i++){
  const z=24.51+i*3.04
  B(X,12.64,z,.076,1.27,3,0x714632,19)
  B(X,13.31,z,.169,.094,3.04,hell)
  if(i%2===1)B(X,14.28,z,.09,.85,1.25,0x7b3022,19)
 }
 for(const t of m.props.filter(p=>p.room==='Café'&&p.type==='tischreihe').slice(0,2)){
  C(t.x+.31,12.819,t.z,.306,.041,.306,paper)
  B(t.x-.226,12.814,t.z,.434,.023,.362,paper,14,0,.143)
  for(let j=0;j<4;j++)B(t.x-.231,12.831,t.z-.088+.059*j,.338,.006,j?.016:.043,j?slate:ox,0,0,.143)
 }
 const x=-98.05,z=39.27
 // Zusammengeklappt neben dem Tisch. Streben und nasse Sitzlatten
 // bleiben unter der Schrittgrenze, auch bei einer schrägen Landung.
 for(const j of [-1,1]){
  W(x-.46,12.067,z+j*.24,x+.44,12.148,z+j*.24,.046,schiefer)
  W(x-.43,12.127,z+j*.21,x+.08,12.058,z+j*.21,.042,schiefer)
  C(x-.13,12.153,z+j*.24,.059,.041,.059,schiefer)
 }
 for(const d of [-.14,-.034,.072,.294,.399])B(x+d,12.158+d*.082,z,.088,.039,.52,holz,19,0,0,.082)
 k.flat(x,12.033,z,1.72,.92,0x576660,8,.09)
}

function endhalt(k,stadt){
 const {box:B,wire:W}=k
 // R1 behält die ganze zwölf Meter breite Strasse. Der geschwungene
 // Schienenstrang verläuft jenseits der überdeckten Haltekante.
 // Der Fahrdraht ruht auf dem Vordach und folgt der Gleismitte.
 const draht=t=>[-174.21+9*Math.cos(t),17.56,187+9*Math.sin(t)]
 W(-165.21,17.56,162,...draht(0),.054,schiefer)
 for(let i=0;i<10;i++)W(...draht(i*R/10),...draht((i+1)*R/10),.054,schiefer)
 for(const z of [176,184]){
  W(-160.5,14.94,z,-160.5,18.41,z,.084,gruen)
  W(-160.5,18.36,z,-165.21,17.56,z,.071,gruen)
 }
 W(-179.62,19.42,162,-165.21,17.56,162,.058,schiefer)
 // Abspannung über dem Scheitelpunkt und Ausfahrt zur nächsten Häuserzeile.
 for(const t of [P/4,R]){
  const [x,y,z]=draht(t),a=x+2.46*Math.cos(t),b=z+2.46*Math.sin(t)
  B(a,15.17,b,.16,6.43,.16,gruen,6)
  W(a,18.33,b,x,y,z,.069,gruen)
 }
 W(...draht(R),-181.96,17.56,196,.054,schiefer)
 // Der Depothof hat dasselbe Pflasterniveau wie die Gleise. Die
 // anschliessenden Häuser stehen mit ihrer ganzen Tiefe auf dem Sockel.
 B(-192.5,5.965,203.75,25,11.96,41.5,0x827b69,2)
 for(const [x,z] of [[-188.32,184.86],[-188.32,207.06]]){
  B(x,15.34,z,13.85,7.3,7.88,0x998a72,2)
  B(x,19.03,z,14.33,.37,8.12,schiefer,6)
  for(const dz of [-2.31,0,2.31]){
   B(x+6.95,15.18,z+dz,.12,2.37,1.68,0x314448,6)
   B(x+7.04,14,z+dz,.36,.13,1.9,hell)
  }
 }
 B(-181.74,14.86,196,1.05,5.91,6.1,gruen,6)
 k.sign('DEPOT   3',-181.19,17.07,196,4.55,.65,R,paper,gruen)
 B(-150,6.01,196.5,60,11.89,56,0x827b69,2)
 B(-160.14,12.02,181,7.82,.21,19,stein,22)
 for(const z of [176,180,184]){
  B(-160.5,13.5,z,.12,2.81,.12,gruen,6)
  W(-160.5,14.47,z,-157.98,14.83,z,.141,gruen)
 }
 B(-159.37,14.88,180,3.36,.148,10.7,kupfer,6)
 B(-159.37,14.78,180,.22,.07,8.42,licht,12)
 B(-159.37,13.41,174.64,2.95,2.55,.081,0x89a4aa,8)
 k.sign('3   ENDHALT',-159.37,14.39,174.54,2.49,.33,P,paper,gruen)
 for(const s of [-1,1]){
  const punkt=t=>[-174.21+(9+s*.556)*Math.cos(t),12.034,187+(9+s*.556)*Math.sin(t)]
  W(-165.21+s*.556,12.034,162,...punkt(0),.093,steel,'beam')
  for(let i=0;i<10;i++)W(...punkt(i*R/10),...punkt((i+1)*R/10),.093,steel,'beam')
  W(...punkt(R),-181.54,12.034,196+s*.556,.093,steel,'beam')
 }
 for(const [x,z] of [[-187,196],[-172.5,168],[-129,182],[-138,197]])stadt(k,x,11.9,z,10.54,14.66,13.7,0x938b78,[0,1,2,3],true)
 for(const [x,j] of [[-168,2],[-156,3],[-144,2],[-132,4]])giebel(k,x,11.91,212,12,12,P,j,j%2?0xbba37c:0xa29e89,true)
}

export function altstadt(k,m,c,bewegt,stadt){
 matte(k,m,stadt)
 laubengasse(k,m,bewegt)
 uhr(k)
 brunnen(k,bewegt)
 passage(k,stadt)
 handwerk(k,m)
 endhalt(k,stadt)
}

function uhr(k){
 const {box:B,cyl:C,wire:W}=k
 for(const i of [-1,1]){
  B(-49,15.68,162+i*4.41,11,7.56,2.18,stein,2)
  B(-49,12.65,162+i*4.41,11.4,1.3,2.56,0x796d5a,2)
 }
 front(k,-49,16.32,162,-R).bogen(6.75,3.09,11.18)
 B(-49,29.52,162,11,20.1,11,0xb39262,2)
 for(const y of [20.05,27.19,38.93])B(-49,y,162,11.72,.51,11.72,hell,17)
 for(const i of [-1,0,1])B(-54.56,24,162+i*2.31,.16,2.77,.96,schiefer)
 B(-49,39.71,162,12.6,.62,12.6,schiefer,6)
 k.shaft(-49,45.41,162,15.7,11.69,15.7,schiefer,6)
 C(-49,51.66,162,2.74,3.31,2.74,holz,19)
 k.shaft(-49,55.59,162,4.66,5.06,4.66,kupfer,6)
 k.ell(-49,58.2,162,.97,.97,.97,messing)
 // Dasselbe Werk auf der Markt- und der Hofseite. Der Stundenzeiger
 // steht um 09.40 Uhr bereits zwei Drittel des Wegs zur Zehn.
 for(const a of [-R,P]){
  const {ort,B}=front(k,-49,33,162,a)
  for(const [d,t,v,f] of [[9.36,.22,5.61,schiefer],[8.83,.14,5.77,messing],[8.55,.13,5.91,0xffebb6]])
   C(...ort(0,0,v),d,t,d,f,12,R,a)
  for(let i=0;i<12;i++){
   const t=i*P/6
   B(3.72*Math.sin(t),3.72*Math.cos(t),6.014,i%3?.152:.25,i%3?.56:.83,.086,charcoal,0,-t)
  }
  for(const [min,l,w] of [[40,3.41,.164],[48+1/3,2.43,.31]]){
   const t=min*P/30
   W(...ort(0,0,6.087),...ort(l*Math.sin(t),l*Math.cos(t),6.087),w,black,'beam')
  }
  C(...ort(0,0,6.16),.53,.15,.53,schiefer,0,R,a)
 }
}

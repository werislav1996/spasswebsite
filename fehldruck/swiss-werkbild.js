// Flache Werkstatteinbauten an geschlossenen Wandstücken, Tischgeräte an
// den realen Werkbänken und Bühnenzügen über der Kopfhöhe. Alles aus pressKit.
import {black,charcoal,slate,steel,paper,white,ox} from './world-ink.js'
const R=Math.PI/2,blau=0x235875,gruen=0x21544f,messing=0xc28f55,holz=0x95613e,
 bernstein=0xffce83,kalt=0xcdedf7,orange=0xd18736,teer=0x302e2c
function platz(k,x,y,z,a){
 const c=Math.cos(a),s=Math.sin(a)
 const punkt=(u,h,v)=>[x+c*u+s*v,y+h,z+c*v-s*u]
 const B=(u,h,v,w,l,d,f,m=0,r=0)=>k.box(...punkt(u,h,v),w,l,d,f,m,0,a,r)
 const C=(u,h,v,w,l,d,f,r=0)=>k.cyl(...punkt(u,h,v),w,l,d,f,6,r,a)
 const W=(u,h,v,U,H,V,b,f)=>k.wire(...punkt(u,h,v),...punkt(U,H,V),b,f)
 const S=(t,u,h,v,w,l,f,b)=>k.sign(t,...punkt(u,h,v),w,l,a,f,b)
 const bild=(uv,u,h,v,w,l)=>k.poster(uv,...punkt(u,h,v),w,l,a)
 const licht=(u,v,w,d,f)=>k.flat(...punkt(u,.019,v),w,d,f,13,a)
 return {B,C,W,S,bild,licht}
}
function tafel(k){
 return k.stamp('Werkbild · Prüfskizze',1.72,(c,w,h)=>{
  c.fillStyle='#24506a';c.fillRect(0,0,w,h)
  c.lineWidth=.65;c.strokeStyle='#537890'
  for(let i=0;i<w;i+=13){c.beginPath();c.moveTo(i,0);c.lineTo(i,h);c.stroke()}
  for(let i=0;i<h;i+=13){c.beginPath();c.moveTo(0,i);c.lineTo(w,i);c.stroke()}
  c.lineWidth=1.7;c.strokeStyle='#d6e9df'
  for(const x of [.29,.76]){
   for(const r of [.09,.21,.295]){c.beginPath();c.arc(x*w,h*.54,h*r,0,Math.PI*2);c.stroke()}
   for(let i=0;i<9;i++){
    const t=i*Math.PI*2/9;c.strokeRect(x*w+Math.cos(t)*h*.25-1,h*.54+Math.sin(t)*h*.25-1,3,3)
   }
  }
  c.strokeRect(w*.09,h*.15,w*.84,h*.76)
  c.fillStyle='#f3e5bb';c.font='bold 12px monospace';c.fillText('B / 24    REV. 03',w*.1,15)
 },145)
}
function blatt(k,art){
 return k.stamp('Werkbild · '+art,.72,(c,w,h)=>{
  c.fillStyle='#eee8d4';c.fillRect(0,0,w,h)
  c.fillStyle=art===0?'#962a31':'#263e42';c.fillRect(5,6,w-10,h*.177)
  c.fillStyle='white';c.font='bold 14px Georgia';c.fillText(art===0?'MORGENROT':'BERNER BLATT',9,25,w-18)
  c.fillStyle='#212e2c';c.fillRect(6,39,w*.56,h*.27)
  c.fillStyle='#c89f73';c.fillRect(19,45,10,21);c.fillRect(34,45,10,21)
  c.fillStyle='#8d302c';c.fillRect(7,h*.545,w-15,4)
  c.fillStyle='#615841'
  for(let j=0;j<3;j++)for(let i=0;i<11;i++)c.fillRect(7+j*(w-9)/3,h*.61+i*4,w*.245-(i+j)%3,1.8)
  for(let i=0;i<10;i++)c.fillRect(w*.67,39+i*4,w*.26,1.8)
 },143)
}
function werkbrett(k,p,text,farb){
 const {B,C,S,W,bild,licht}=p
 B(0,1.77,.121,4.43,1.85,.071,farb,6)
 B(0,2.96,.139,4.43,.44,.089,charcoal,6)
 S(text,0,2.966,.191,3.98,.334,paper,charcoal)
 for(const i of [-1,1]){
  B(i*2.255,1.65,.149,.092,3.22,.116,steel,6)
  for(const h of [1.13,2.51])B(i*2.26,h,.215,.15,.093,.03,orange,6)
 }
 bild(tafel(k),1.017,1.84,.172,1.96,1.14)
 for(let i=0;i<7;i++){
  const u=-1.95+i*.273,v=1.82+.069*i
  B(u,v,.212,.072,.51-i*.021,.06,steel,6,Math.cos(i)*.092)
  C(u,v+.273-i*.012,.213,.14,.052,.14,steel,R)
  C(u,v+.273-i*.012,.248,.075,.029,.075,teer,R)
  B(u,v-.21,.226,.084,.157,.034,i%3?orange:ox)
 }
 B(-1.03,1.135,.197,1.98,.095,.142,steel)
 for(let i=0;i<9;i++)B(-1.85+i*.206,1.248,.197,.175,.146,.139,i%3?blau:orange,6)
 W(-1.92,3.28,.11,1.92,3.28,.11,.055,slate)
 B(0,2.69,.237,3.78,.084,.311,charcoal,6)
 B(0,2.627,.312,3.43,.034,.146,kalt,12)
 licht(0,1.53,4.32,3.89,0xd2ebee)
}
function wartung(k,p,breite){
 const {B,C,W,licht}=p
 const h=4.37
 for(const i of [-1,1]){
  B(0,h+i*.194,.46,breite,.151,.67,slate,6)
  for(const d of [-1,1])W(-breite/2,h+1.37+i*.206,.43+.23*d,breite/2,h+1.37+i*.206,.43+.23*d,.13,i<0?orange:steel)
 }
 for(let i=0;i<breite-1;i+=2.12){
  const x=i-breite/2+.4
  B(x,h+.8,.695,.078,1.41,.081,steel)
  W(x,h-1.09,.13,x,h-.2,.68,.111,slate)
  if(i<breite-2.96)W(x,h+.99,.695,x+2.12,h+.99,.695,.069,steel)
 }
 // Die Luftrollen hängen am Träger, die Schläuche enden über der Bühne.
 for(const i of [-1,1]){
  const x=breite*.26*i
  B(x,h-.473,.53,.22,.53,.18,slate)
  C(x,h-.94,.58,.75,.59,.75,teer,R)
  C(x,h-.94,.888,.826,.1,.826,orange,R)
  C(x,h-.94,.958,.29,.12,.29,slate,R)
  W(x+.305,h-.93,.738,x+.305,2.7,.738,.063,black)
  B(x+.305,2.605,.738,.107,.22,.112,orange)
  B(x,h-.39,1.059,1.36,.086,.36,kalt,12)
  licht(x,2.5,4.91,5.45,0xffdc98)
 }
}
function inventar(k,m){
 for(const b of m.props){
  if(!['werkbank','steuer','kulisse','buehne','pult','presse','tresen','mischpult'].includes(b.type))continue
  const {B,C,W,bild}=platz(k,b.x,b.y-b.h*.5,b.z,b.angle||0)
  if(b.type==='werkbank'){
   // Schraubstock, Bügel der Gelenkleuchte und ölverschmierte Prüflehre.
   B(.073,.873,.064,.33,.137,.247,gruen,6)
   for(const i of [-1,1])B(.07+i*.119,.954,.064,.078,.129,.23,steel,6)
   W(.074,.869,.051,.074,.87,.341,.034,black)
   W(.074,.793,.341,.074,.977,.341,.029,steel)
   W(-1.053,.81,-.24,-1.045,1.57,-.24,.061,charcoal)
   W(-1.043,1.57,-.24,-.578,1.424,.043,.062,steel)
   C(-.579,1.383,.047,.311,.145,.31,gruen)
   B(-.579,1.296,.047,.225,.022,.218,bernstein,12)
   B(.772,.808,.234,.632,.009,.221,0xe6d5ab,14,-.028)
   B(.732,.82,.223,.391,.015,.039,steel)
  }else if(b.type==='kulisse'||b.type==='buehne'){
   const z=-Math.min(b.w,b.d)*.5,w=Math.max(b.w,b.d)
   for(const i of [-1,1]){
    B(i*w*.413,b.h/2,z+.007,.096,b.h,.078,holz,19)
    W(i*w*.413,.19,z+.012,0,b.h*.85,z+.012,.06,messing)
    C(i*w*.377,.176,z+.173,.272,.101,.272,charcoal,R)
   }
   if(b.type==='buehne')B(.046,1.322,.381,.41,.016,.34,paper,14,.09)
  }else if(b.type==='presse'){
   // Farbwerke auf dem Maschinenrahmen. Über der Einhausung verlaufen
   // die Rohre zu den vier getrennten Farbbehältern.
   for(const [i,f] of [0x3ea6b9,0xaf3352,0xe5ad43,black].entries()){
    const x=-1.685+i*1.11
    C(x,2.57,-.088,.539,.341,.539,f)
    C(x,2.756,-.088,.568,.067,.568,steel)
    W(x,2.78,-.088,x,3.081,-.088,.092,steel)
    W(x,3.081,-.088,x,3.081,.68,.092,steel)
    W(x,3.081,.68,x,2.42,.68,.081,f)
   }
  }else if(b.type==='tresen'){
   B(.14,b.h+.184,-.228,.821,.378,.033,gruen)
   for(let j=0;j<2;j++)bild(blatt(k,j),j*.284,b.h+.189,-.199,.229,.307)
  }else{
   const klein=b.type==='mischpult',u=klein?.541:Math.max(b.w,b.d)*.418
   const t=klein?.77:.795,z=klein?-.192:.092
   for(let j=0;j<3;j++)B(u,t+.011+j*.021,z,.208,.021,klein?.26:.32,j===2?paper:0xb9b09b,14,.014*j)
   B(u,t+.069,z+.033,.162,.013,.041,ox)
   W(-u*.86,t,-.29,-u*.86,1.42,-.29,.032,black)
   B(-u*.86,1.449,-.29,.136,.099,.096,0xff7231,12)
  }
 }
}
function hangar(k,m){
 // Über den beiden Pulten hängen Farbkeile und Korrekturbogen.
 const druck=m.nodes.Druckvorstufe
 const wand=platz(k,druck.x,druck.y,druck.z-druck.d*.5,0)
 for(const i of [-1,1]){
  const x=i*3.39
  wand.B(x,2.786,.162,4.05,.119,.23,gruen,6)
  for(let j=0;j<6;j++){
   const u=x+(j-2.5)*.512
   wand.bild(blatt(k,j%2),u,2.29,.235,.412,.722)
   wand.B(u,2.679,.242,.047,.157,.041,messing)
  }
  wand.licht(x,1.42,3.91,3.37,0xf5d480)
 }

 werkbrett(k,platz(k,-51,0,-34.17,-R),'RAD   /   FAHRWERK',blau)
 werkbrett(k,platz(k,-51,0,-20.26,-R),'KRAFTSTOFF',gruen)
 werkbrett(k,platz(k,-70,0,-37.5,0),'TRIEBWERK',blau)
 for(const [x,z,a,w] of [[-51,-34.13,-R,5.79],[-51,-19.81,-R,5.8],[-70,-37.5,0,17.9],
  [-101.51,-41.56,-R,14.6],[-101.51,-12.29,-R,15.9],[104,12.5,Math.PI,36.5]])wartung(k,platz(k,x,0,z,a),w)
 // Schienen der Lastaufnahme und das leere Joch der Werkbucht.
 for(const i of [-1,1]){
  const z=-27+i*5.63
  k.box(-67,5.65,z,31.86,.189,.24,orange,6)
  k.wire(-60,6.91,z,-60,5.65,z,.112,steel)
  k.wire(-74,6.91,z,-74,5.65,z,.112,steel)
  for(let j=0;j<13;j++)k.box(-80+j*2.02,.032,z,.96,.013,.118,orange,11)
 }
 k.box(-58.51,5.36,-27,.286,.414,11.96,blau,6)
 for(const i of [-1,1])k.wire(-58.51,5.15,-27+i*1.94,-58.51,3.99,-27+i*.52,.052,charcoal)
 k.box(-58.51,3.92,-27,.29,.145,1.59,orange,6)
 for(const r of ['Druckvorstufe','Reprografie','Verbindungsgang','Prüfplatz','Fernstation']){
  const q=m.nodes[r]
  for(let i=-1;i<=1;i+=2){
   const x=q.x+i*q.w*.264,z=q.z+.152,h=q.y+q.h-.74
   for(const j of [-1,1])k.wire(x+j*.82,h,z,x+j*.82,h+.708,z,.029,slate)
   k.box(x,h,z,2.37,.118,.448,gruen,6)
   k.box(x,h-.075,z,2.25,.044,.342,kalt,12)
   k.flat(x,q.y+.016,z,4,4.34,0xc9eeff,13)
  }
 }
}
function montage(k){
 for(const [x,w,t] of [[24.91,13.7,'HYDRAULIK'],[44.35,16.76,'ACHSEN'],[57.34,5.69,'LASTTEST'],[67.62,7.19,'MESSUNG']]){
  const p=platz(k,x,6,15,0)
  wartung(k,p,w)
  if(x>50){
   const {B,C,S}=p
   B(0,1.63,.145,2.58,2.37,.15,blau,6)
   S(t,0,2.58,.24,2.3,.316,paper,blau)
   for(const u of [-.69,0,.69]){
    C(u,1.977,.253,.524,.074,.524,paper,R)
    B(u,1.941,.305,.029,.222,.013,ox,0,u-.37)
    for(let j=0;j<4;j++)B(u,1.52-j*.167,.25,.453,.073,.051,j===3?orange:steel)
   }
  }else werkbrett(k,p,t,gruen)
  const {B,W}=p
  for(const i of [-1,1]){
   const u=i*(w*.5-.22)
   B(u,3.64,.087,.21,7.28,.17,gruen,6)
   W(u,6.027,.21,u,8.79,2.28,.161,steel)
  }
 }
 // Die Kranbahn führt einen beleuchteten Verteiler mit Stromschleppen.
 for(const i of [-1,1]){
  const z=24+i*.41
  k.wire(31,12.36,z,31,10.57,z,.087,charcoal)
 }
 for(let j=0;j<5;j++){
  const x=33+j*1.17
  k.wire(x,13.29,30.68,x+.58,12.21,30.68,.064,black)
  k.wire(x+.58,12.21,30.68,x+1.17,13.29,30.68,.064,black)
 }
 for(const x of [21.4,36,49.83]){
  for(const z of [26.9,30.5]){
   k.flat(x,6.024,z,1.12,.152,0xf5d49a,11)
   k.flat(x,6.023,z,.146,.91,0xf5d49a,11)
  }
  k.flat(x,6.021,28.62,7.29,6.13,0xe1e8ed,13)
 }
}
function schaufenster(k,p,name,f){
 const {B,W,S,bild,licht}=p
 B(0,1.35,.116,5.79,2.65,.069,0x233c36,19)
 B(0,1.42,.168,5.49,1.89,.045,0x4a6156)
 S(name,0,2.807,.182,5.31,.465,0xffe3ab,f)
 for(const i of [-1,0,1]){
  const x=i*1.74
  B(x,.736,.222,1.68,.093,.117,messing)
  B(x,2.25,.257,1.28,.045,.15,bernstein,12)
  for(let j=-1;j<=1;j++){
   const u=x+j*.495
   if(i===1){
    const h=.42+.69*Math.abs(Math.cos(j*7.19))
    B(u,.785+h*.5,.222,.391,h,.086,j===0?ox:holz,19)
    for(let a=0;a<5;a++)B(u,.91+a*.106,.275,.31,.028,.018,paper)
   }else bild(blatt(k,+(j===i)),u,1.37+.138*Math.cos(j+i),.217,.451,.634)
  }
 }
 for(const u of [-2.72,-.87,.87,2.72])B(u,1.409,.254,.099,2.039,.081,0x866542,6)
 for(let i=0;i<19;i++){
  const x=(i-9)*.306
  B(x,3.137,.613,.307,.073,1.149,i%2?paper:f,14)
  B(x,3,1.159,.306,.245,.04,i%2?paper:f)
 }
 for(const j of [-1,1])W(j*2.62,3.146,1.136,j*2.62,3.881,.11,.047,teer)
 licht(0,1.035,6.39,3.01,0xffb762)
}
function bern(k,m,bewegt){
 schaufenster(k,platz(k,-81,12,72.86,-R),'ZEITUNGEN    ·    BUCH',0x803327)
 schaufenster(k,platz(k,-99,12,85.57,R),'DRUCK    /    PAPIER',gruen)
 schaufenster(k,platz(k,-84.53,12,93,Math.PI),'CAFÉ   DE   LA   POSTE',0x654532)
 for(const z of [71.6,80,89.53])for(const x of [-94.43,-85.57]){
  k.wire(x,16.17,z,x,15.25,z,.039,teer)
  k.cyl(x,15.116,z,.765,.277,.765,gruen,6)
  k.ell(x,14.99,z,.612,.262,.612,bernstein,12)
  k.flat(x,12.02,z,5,5,0xf5bd73,13)
 }
 // Laufende Zeitungsauslage und hängende Bogenproben in der Setzerei.
 for(const i of [-1,1]){
  const z=80+5.07*i
  k.wire(-218,15.44,z,-193.2,15.44,z,.058,slate)
  for(let j=0;j<8;j++){
   const x=-208.12+j*.656
   k.poster(blatt(k,j%2),x,14.993,z,.521,.771,i===1?Math.PI:0,.015*Math.sin(j))
   k.box(x,15.398,z,.078,.135,.058,messing)
  }
  for(let j=0;j<6;j++){
   const x=-216.88+j*4.32
   k.wire(x,15.43,z,x,16.148,z,.039,steel)
  }
 }
 const r=m.nodes.Bühne
 for(const d of [-1,1]){
  const x=r.x+d*7.91
  for(const z of [10.39,17.74]){
   k.wire(x,21.14,z,x,17.64,z,.066,charcoal)
   k.box(x,17.59,z,1.39,.267,.828,black,6)
   for(const i of [-1,1])k.cyl(x+i*.369,17.385,z,.45,.184,.45,d===1?bernstein:kalt,12)
   k.flat(x,12.024,z,4.6,4.27,0xf3b370,13)
  }
 }
 // Ein gemeinsamer Aufnahmehinweis gilt für die Kameras neben dem Rang.
 const rot=k.begin(20.51,15.46,19.05)
 k.sign('AUFNAHME',20.51,15.46,19.05,2.04,.326,Math.PI,white,ox)
 k.end()
 bewegt.push(s=>rot.visible=s.sw.signal<1)
 for(const z of [23.35,36.4,49.37]){
  k.box(200.15,26.31,z,2.66,.163,4.1,charcoal)
  k.box(200.14,26.186,z,2.54,.046,4,kalt,12)
  k.wire(199.3,26.39,z,199.3,27.61,z,.12,slate)
  k.wire(201.3,26.39,z,201.3,27.61,z,.12,slate)
 }
 for(let j=0;j<4;j++)k.box(199.174,21.619+j*.212,48.14,.681,.195,1.631,j===3?paper:0xc6ac90,14)
}
export function werkbild(k,m,bewegt){
 if(m.n<10)return
 inventar(k,m)
 if(m.n===10)hangar(k,m)
 else if(m.n===11)montage(k)
 else if(m.n===12)bern(k,m,bewegt)
}

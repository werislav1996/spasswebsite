// Das Tal ist eine einzige statische Fläche im selben Tiefenpuffer wie der Hof.
// Die schmale Fernkulisse braucht weder Schattenkarten noch eine zweite Kamera.
import {wegAchse} from './swiss-roehren.js'

const fels=0x354251,gras=0x344a39,holz=0x604437,beton=0x686e70
const rand=0xabc6ce,warm=0xf9b573
const rgb=c=>[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255]
const nord=x=>-212+15*Math.sin(x*.007)-13*Math.sin(x*.019)
const aare=x=>271+8*Math.sin(.009*x)+6*Math.cos(.022*x)
const sued=x=>316+13*Math.sin(.006*x)+9*Math.cos(.015*x)

// Gemeinsame Kanten für die Dreiecke verhindern Spalten an den Rinnen.
// Die Farbe ist pro Fläche konstant, der Dunst folgt dem Abstand zum Auge.
function relief(k,c){
 const punkte=[],farben=[]
 function dreieck(a,b,d,t,f=1){
  punkte.push(...a,...b,...d)
  const [r,g,b1]=rgb(t)
  for(let i=0;i<3;i++)farben.push(r*f,g*f,b1*f)
 }
 function band(a,b,d,e,t,f=1){
  dreieck(a,b,d,t,f)
  dreieck(a,d,e,t,f*.975)
 }
 function zeichnen(){
  const T=globalThis.THREE
  if(!T)return // Vermessung mit dem reinen pressKit-Protokoll, ohne WebGL
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(punkte,3))
  g.setAttribute('ton',new T.Float32BufferAttribute(farben,3))
  // haut() ergänzt bei swiss10 die Deklaration für infrarot. Das Uniform
  // gehört wie bei allen Instanzen zum Kit und wechselt beim Aufstehen zurück.
  const mat=new T.ShaderMaterial({
   side:T.DoubleSide,uniforms:k.uniforms,
   vertexShader:`
    attribute vec3 ton;
    varying vec3 farbe,ort;
    void main(){
     farbe=ton;ort=position;
     gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
    }`,
   fragmentShader:`
    varying vec3 farbe,ort;
    void main(){
     float d=distance(cameraPosition,ort);
     vec3 c=farbe;
     if(infrarot>.5){
      c=vec3(.113+.46*dot(c,vec3(.27,.59,.14)));
     }else{
      float f=smoothstep(62.,${c.weite.toFixed(1)},d);
      c=mix(c,vec3(${rgb(c.fog).map(v=>v.toFixed(4)).join(',')}),f);
     }
     gl_FragColor=vec4(c,1.);
    }`
  })
  const tal=k.begin()
  tal.name='Schattenried · Haslital'
  tal.add(new T.Mesh(g,mat))
  k.end()
 }
 return {dreieck,band,zeichnen}
}

// Zwei verschieden profilierte Talflanken. Die dunkle Talachse bleibt offen.
function haenge(k,{band,dreieck}){
 const r=k.random
 for(const seite of [-1,1]){
  let davor
  const steil=seite<0
  for(let j=0;j<=84;j++){
   const x=-1030+24*j+6*r(),fuss=steil?nord(x):sued(x)
   const riss=steil&&j%11===4
   const gipfel=steil?196+58*Math.sin(.011*x)+28*Math.cos(.024*x):142+45*Math.cos(.015*x)+39*Math.sin(.005*x)
   const h=gipfel+26*r()-(riss?21:0)
   const reihe=steil?
    [[0,-2],[9,9],[22,35],[35,.44*h],[52,.5*h],[80,.86*h],[96,.92*h],[121,h]]:
    [[0,-2],[13,8],[45,14],[71,43],[94,48],[129,.64*h],[171,.91*h],[195,h]]
   const spalte=reihe.map(([z,y],i)=>[x+i*1.26+5*r(),y+(i?4*r():0),fuss+seite*(z+6*r()+(riss?i*2:0))])
   if(davor)for(let i=0;i<spalte.length-1;i++){
    const schnee=i===6&&h>151||i===5&&h>191&&r()>.71
    const ton=schnee?0x8996a4:steil?(i===3?0x56616a:i<2?0x2c3d3d:fels):i<5?(i%2?0x354b43:0x253836):fels
    const licht=(riss?.76:.9)+.21*r()
    dreieck(davor[i],spalte[i],spalte[i+1],ton,licht)
    dreieck(davor[i],spalte[i+1],davor[i+1],ton,licht*(.8+.24*r()))
   }
   davor=spalte
  }
 }
 // Flache Querriegel im Dunst verbergen das Ende der Bodenplatte auch im IR.
 for(const s of [-1,1]){
  const x=s<0?-490:650
  band([x,-.47,-345],[x,-.47,470],[s*1580,-.47,470],[s*1580,-.47,-345],gras)
  for(let j=0;j<12;j++){
   const z=-245+j*49,y=7+r()*8
   band([x,-.45,z],[x,-.45,z+49],[x+220*s,y,z+49],[x+220*s,y,z],0x324638)
  }
 }
}

// Einfache geschlossene Baumkronen in derselben Charge wie der Hang.
// Die Form wird nur in der Ferne verwendet, die Äste am Start sind separat.
function forst(k,{dreieck}){
 const r=k.random
 function tanne(x,y,z,h){
  const w=h*(.14+.12*r()),spitze=[x+.51*r(),y+h,z]
  const ring=[[x-w,y,z],[x,y,z+w],[x+w,y,z],[x,y,z-w]]
  for(let i=0;i<4;i++)dreieck(ring[i],ring[(i+1)%4],spitze,i<2?0x1f3833:0x253b37,.76+.33*r())
 }
 for(let i=0;i<184;i++){
  const x=-520+i*5.9+3*r()
  if(Math.abs(x-142)>13&&(x<243||x>311))tanne(x,-.82,nord(x)+9+16*r(),8+r()*12)
  if(i%17>3)tanne(x,4,sued(x)+15+10*r(),13+r()*15)
  if(i%11>2)tanne(x,32,sued(x)+69+7*r(),15+r()*23)
 }
 for(let i=0;i<61;i++){
  const x=330+1.7*i
  if(i%19>4)tanne(x,-.68,92+r()*12,6+r()*12)
  if(i<49)tanne(x,-.68,-48+r()*16,7+r()*9)
 }
 for(let i=0;i<36;i++){
  const x=-268-4*Math.sin(i*.18)-r()*6
  tanne(x,-.65,-166+i*6,7+8*r())
 }
 for(let i=0;i<85;i++){
  if(i%23<4)continue
  const x=-443+i*10+2*r()
  tanne(x,-.63,aare(x)+12+r()*5,6+r()*8)
 }
}

// Die Felder werden nach dem Verlauf der Aare geschnitten. Die hellen
// Splitter auf dem Wasser liegen nur unter einer Lücke im Waldsaum.
function wiesen(k,{band}){
 const r=k.random
 for(let x=-672;x<660;x+=24){
  const u=x+24,a=aare(x),b=aare(u)
  band([x,-.36,a-8],[x,-.36,a+8],[u,-.36,b+8],[u,-.36,b-8],0x254652,.89+.12*r())
  for(const s of [-1,1]){
   band([x,-.36,a+s*8],[u,-.36,b+s*8],[u,.4,b+s*10],[x,.4,a+s*10],0x434944)
   band([x,.4,a+s*10],[u,.4,b+s*10],[u,-.56,b+s*12],[x,-.56,a+s*12],0x354232)
  }
  if(x>=-96&&x<0)for(let j=0;j<5;j++){
   const f=r(),X=x+f*19,Z=a+f*(b-a)+r()*10-6,l=r()*4+.6
   band([X,-.33,Z],[X+l,-.33,Z+.24],[X+l,-.33,Z+.46],[X,-.33,Z+.12],0x7f9eb3,.69+.31*r())
  }
 }
 for(const [x0,x1,z0,z1] of [[-570,16,132,201],[-583,-281,-163,124],[39,317,-176,-57],[192,631,150,202],[324,623,206,243]]){
  let a=x0,b=x0
  while(a<x1){
   const u=a+54+r()*63,v=u+r()*31-14
   band([a,-.35,z0],[b,-.35,z1],[v-2.4,-.35,z1],[u-2,-.35,z0],r()<.5?0x3d543e:0x41523a,.78+.24*r())
   a=u;b=v
  }
 }
}

function hofgruppe(k,x,y,z,w){
 const {box:B}=k
 B(x,y+1.86,z,w,6.32,8.2,holz,19)
 for(const s of [-1,1])B(x,y+5.85,z+2.13*s,w+1.12,.38,5.02,0x303942,6,s*.42)
 B(x,y+4.97,z,w,.91,6.1,holz,19)
 for(const t of [-.32,0,.32])B(x+w*t,y+3.13,z-4.16,1.45,1.18,.14,t?warm:0x24363e,t?12:0)
 B(x,y+1,z-4.21,w*.33,3.73,.24,0x342d2b,19)
}

function siedlung(k){
 const g=k.begin()
 g.name='Schattenried · Höfe'
 for(const x of [-264,-241,45,72,89,279,301,398])hofgruppe(k,x,10.9,sued(x)+23,10+k.random()*6)
 for(const [x,z,w] of [[-319,-28,14],[-377,149,10],[14,-149,17],[248,-126,12],[365,169,18]])hofgruppe(k,x,-.41,z,w)
 k.end()
}

// Die Piste verläuft neben der Betriebsstrasse. Die Schwellenbalken und
// die einzelne Mittellinie bleiben auch im monochromen Überblick lesbar.
function piste(k,{band}){
 const {box:B}=k,z=224
 const g=k.begin()
 g.name='Schattenried · Piste'
 B(-208,-.44,z,1048,.39,33,0x474e53,4)
 for(let i=0;i<35;i++)B(-707+29*i,-.217,z,12,.042,.49,rand)
 for(const s of [-1,1]){
  B(-208,-.206,z+s*15.14,1048,.049,.34,rand)
  for(let i=0;i<48;i++)B(-726+i*22,-.12,z+s*16.04,.53,.2,.34,i>44?warm:0xa2c0d2,12)
  for(let i=0;i<5;i++)B(298,-.196,z+s*(2.91+2.43*i),23,.055,1.56,rand)
  B(208,-.196,z+s*8.36,28,.055,3.1,rand)
 }
 // Flacher Rücken vor dem entfernteren Ende der Piste.
 band([-486,-.6,193],[-455,2.65,201],[-447,1.45,204],[-490,-.58,207],gras)
 band([-455,2.65,201],[-398,-.6,183],[-412,-.6,207],[-447,1.45,204],0x435440)
 k.end()
}

// Das verschlossene Tor am Fuss der Felswand ist kein Missionszugang.
function felstor(k,{band}){
 const {box:B}=k,x=142,z=nord(x)+11
 for(const s of [-1,1]){
  B(x+3.72*s,3.5,z,7.4,7.8,1,0x384b50,6)
  B(x+3.72*s,4.7,z+.57,7.3,.22,.21,0xae8b5d)
  B(x+8.12*s,3.56,z,1.38,8.4,4.18,beton,17)
  band([x+s*8,-1,z+2],[x+s*23,-1,z+6],[x+s*15,15,z-8],[x+s*8,8,z+1],fels)
  band([x+s*23,-1,z+6],[x+s*40,16,z-42],[x+s*12,34,z-40],[x+s*15,15,z-8],0x3d4d52)
 }
 B(x,8,z,18.6,1.34,4.33,beton,17)
 band([x-10,8.4,z+1],[x+10,8.4,z+1],[x+15,15,z-8],[x-15,15,z-8],0x47535d)
 band([x-15,15,z-8],[x+15,15,z-8],[x+12,34,z-40],[x-12,34,z-40],fels)
 B(x,-.44,z+9.4,17.52,.47,19,0x484e50,4)
}

// Die vorhandenen Tunnelwände sind bereits massiv. Wir legen die dunkle
// Auskleidung unmittelbar auf die Innenseiten und fassen die Rohre von
// aussen ein. v ist quer, u läuft entlang der tatsächlichen Fahrzeugachse.
function portal(k,{band},weg){
 const {a,x,z,L,w}=wegAchse(weg)
 const richtung=Math.atan2(x,z),b=w*.5
 const ort=(v,u,y)=>[a.x+(x*u+z*v)/L,y,a.z+(z*u-x*v)/L]
 const teil=(v,u,y,W,H,D,farbe,art=0)=>k.box(...ort(v,u,y),W,H,D,farbe,art,0,richtung)
 const dunkel=0x19232c
 for(const s of [-1,1]){
  teil(s*(b+.95),1.1,2.16,1.92,5.58,4.55,beton,17)
  teil(s*(b-.116),L*.5,2.4,.027,4.82,L,dunkel)
  teil(s*(b+.58),-1.21,1.38,.77,2.76,.22,0xc4a568,11)
  teil(s*(b+.58),-1.36,2.97,.41,.29,.14,warm,12)
  teil(s*b,L+8,2.43,.3,5.06,16.03,dunkel)
  for(let u=4;u<L;u+=9)teil(s*(b-.147),u,.61,.059,.23,.73,rand,12)
 }
 teil(0,1.1,5.91,w+4.1,1.6,4.55,beton,17)
 teil(0,L*.5,4.677,w,.032,L,dunkel)
 teil(0,L+8,4.81,w,.3,16.1,dunkel)
 teil(0,L+8,-.131,w,.19,16.1,0x252d31,4)
 teil(0,L+16,2.31,w,5,.21,0x10151a)
 // Offene Front zwischen den beiden Laibungen. Dahinter wachsen die
 // Felsrücken der beiden Abfahrten zu einem gemeinsamen Ausläufer zusammen.
 let vorher
 for(const [u,h,breite] of [[1.9,8,b+2],[12,23,b+5],[41,48,b+9],[L+5,68,b+14],[L+58,51,b+21],[L+103,1,b+40]]){
  const reihe=[ort(-breite*2.46,u-5,-1),ort(-breite,u,h*.82),ort(0,u+1,h),ort(breite,u,h*.78),ort(breite*2.24,u-4,-1)]
  if(vorher)for(let i=0;i<4;i++)band(vorher[i],reihe[i],reihe[i+1],vorher[i+1],i%2?0x43535b:0x34444d,.86+.21*k.random())
  else for(const s of [-1,1]){
   const e=s<0?0:4
   band(reihe[e],ort(s*breite,-.82,-.6),ort(s*breite,1,6.53),reihe[e-s],fels)
  }
  vorher=reihe
 }
}

// Ein gemeinsamer Felssporn läuft aus der Nordwand in den Talboden.
// Über den Öffnungen beginnt seine Vorderkante erst über der Tunneldecke.
function sporn(k,{band}){
 let vorher
 for(const [z,x,y,h] of [[-247,310,-1,126],[-171,324,-1,146],[-114,367,-1,157],
  [-85,333,-1,116],[-44,360,-1,133],[-23,391,-1,105],[-11,411,7,121],
  [17,414,7,104],[29,390,-1,98],[44,409,-1,96],[51,427,7,73],
  [69,427,7,81],[78,413,-1,57],[88,400,-1,46],[112,456,-1,21],[120,521,-1,1]]){
  const reihe=[[x,y,z],[x+21+k.random()*19,h*.37,z],[x+50,h*.47,z+3],[x+58,h*.56,z+2],
   [x+92,h*.92,z-1],[x+106,h,z],[x+178,h*.6,z],[x+224,-1,z]]
  if(vorher)for(let j=0;j<7;j++){
   band(vorher[j],reihe[j],reihe[j+1],vorher[j+1],j===2?0x57636c:j===0?0x314441:fels,.81+.33*k.random())
  }
  vorher=reihe
 }
}

function abfahrt(k,m,netz){
 const {box:B}=k
 for(const e of m.ways)if(e.kind==='tunnel')portal(k,netz,e)
 // Auslaufkeil und Richtungstafel stehen neben dem Weg. Die roten
 // Reflektoren blenden keine erfundenen Rücklichter eines Geleits ein.
 sporn(k,netz)
 const a=m.nodes.Ausweichspur
 // Die beiden kurzen Wegweiser teilen sich sonst an der Spitze dieselbe
 // Sichtlinie. Eine gemeinsame vorgelagerte Tafel zeigt beide Richtungen.
 B(a.x-2.32,5.12,a.z,.26,1.73,8.94,0x363e42)
 k.sign('↖  SÜD     THUN  ↑',a.x-2.47,5.12,a.z,8.67,1.53,-Math.PI/2,0xf2f5ed,0x245448)
 for(const s of [-1,1])B(a.x-.44,5.23,a.z+s*2.5,.11,.11,3.91,beton,0,0,-Math.PI/2)

 for(let i=0;i<6;i++)B(a.x+28+3.21*i,.015,a.z-5.88,.46,.035,1.45,0xc8bc8b,0,0,.45)
 const {x,z}=m.nodes.Fahrzeugausgang
 B(x+32,2.13,z+7.06,.15,5.4,.15,0x939da1,6)
 B(x+32,4.16,z+7.06,.18,1.27,5.33,0x34454a)
 k.sign('↖   THUN',x+31.89,4.16,z+7.06,5.07,1.12,-Math.PI/2,0xf0f4ee,0x245448)
 B(x+49,.69,z+6.82,55,.32,.17,0x89949a,6)
 for(let j=0;j<=11;j++){
  B(x+21.5+5*j,.076,z+6.82,.13,1.34,.17,0x55626c)
  B(x+21.43+5*j,.82,z+6.81,.15,.165,.25,0xd85b45,12)
 }
}

export function haslital(k,m,c){
 const netz=relief(k,c)
 haenge(k,netz)
 forst(k,netz)
 wiesen(k,netz)
 siedlung(k)
 piste(k,netz)
 felstor(k,netz)
 abfahrt(k,m,netz)
 netz.zeichnen()
}

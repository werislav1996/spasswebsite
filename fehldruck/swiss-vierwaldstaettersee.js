import {posten,ersatz,luftposten,verstaerkungen} from './swiss-dienstplan.js'
import {vorOrt} from './swiss-fahrzeugrahmen.js'
// Vierwaldstättersee, 05.10 Uhr. +x folgt dem verdichteten Seeweg,
// +z ist auf den geraden Stücken Steuerbord. Alle Grate sind ortsfest.
import {profil,ufer,feuer,seespiegel,rechts,links} from './swiss-seeprofil.js'
import {hafenbild} from './swiss-seehaefen.js'
import {werft} from './swiss-werft-06.js'

const T=globalThis.THREE,pi=Math.PI
const mix=(a,b,t)=>a+(b-a)*t
const rgb=n=>[(n>>16)/255,(n>>8&255)/255,(n&255)/255]
const zwischen=(x,a,b)=>Math.min(1,Math.max(0,(x-a)/(b-a)))
function zufall(){
 let n=61005
 return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
}
const glatt=(x,z)=>Math.sin(.031*x+.023*z)+.61*Math.sin(.089*x-.064*z)+.34*Math.cos(.123*x+.143*z)
function hang(x,s){
 const [z,h,g]=profil(x,s),steil=zwischen(h,52,117)
 const kamm=glatt(x,z),f=s>0&&x>1690&&x<3220
 const nord=s<0&&x<1640
 const a=mix(112,42,steil),ruecken=h*(1+.064*kamm),grat=g*(1+.054*glatt(x,2*z))
 // Eine eingeschnittene Betriebsstrasse überquert den Sattel hinter dem
 // Kollisionskörper des Kaps. Das Vorfeld bleibt bis zum Hangfuss eben.
 const tal=s<0?0:zwischen(x,852,918)*(1-zwischen(x,2529,2605))
 const ausbau=s>0&&x>2470&&x<2848
 const feld=x>=1050&&x<=1270||x>=2050&&x<=2530
 const punkt=(d,y)=>{
  const t=z+d
  const tief=d<0?y:feld||x>1220&&x<2050?-1.05:Math.min(y,.18+.07*Math.sin(.11*x))
  // Am schmalen Uferdamm braucht es ein eigenes Bankett, bevor
  // der bewachsene Hang wieder in Richtung der Höhenlinie ansteigt.
  const fuss=mix(t,d<=0?t:d<3?z+2.1:445+(d-3)*.75,tal)
  const u=!ausbau||d<3?fuss:d<25?z+31+d*.31:Math.max(z+41+(d-25)*.33,fuss)
  const k=d<=3?0:zwischen(d,16,120)
  const Y=mix(y,mix(tief,y,k),tal)
  // Der alte hohe Vorbeiflug benutzt den Sattel oberhalb des Kais.
  const sattel=s>0&&x>2220&&x<2550&&u>468&&u<561
  const hoehe=sattel?Math.min(Y,60):Y
  return [x,ausbau&&u>=z-1?mix(-.57,hoehe,zwischen(u-z,40,68)):hoehe,s*u]
 }
 return [punkt(-.6,-2.1),punkt(0,.08),punkt(2.1,.54+.17*kamm),
  punkt(mix(15,4,steil),1.54+steil*h*.18),
  punkt(a*.39,ruecken*mix(.12,.44,steil)),
  punkt(a*.54,ruecken*mix(.28,.68,steil)),
  punkt(a*.82,ruecken*mix(.72,.8,steil)),punkt(a,ruecken),
  punkt(a+36,ruecken*(.96+.08*kamm)),
  punkt(a+113,f?Math.min(39,.61*h):nord?h*1.08:.68*grat),
  punkt(f?Math.max(a+149,575-z):nord?355:a+189,f?36+6*kamm:nord?61+kamm*8:.89*grat),
  punkt(f?Math.max(a+288,735-z):nord?532:a+306,grat),
  punkt(f?Math.max(a+401,867-z):nord?670:a+467,grat*.66)]
}
// Aus demselben Dreiecksnetz kommen die Blattfarben, die Standorte der
// Fichten und die Höhenproben für beide Flugbahnen.
export function relief(m){
 const rand=zufall(),punkte=[],farben=[],wald=[]
 function flaeche(a,b,c,farbe,licht=1){
  punkte.push(...a,...b,...c)
  const ton=rgb(farbe).map(v=>v*licht)
  farben.push(...ton,...ton,...ton)
 }
 function viereck(a,b,c,d,f,l=1){
  flaeche(a,b,c,f,l);flaeche(a,c,d,f,l*(.94+.10*rand()))
 }
 for(const s of [-1,1]){
  const liste=s===1?rechts:links
  let alt
  for(let i=1;i<liste.length;i++){
   const von=liste[i-1][0],bis=liste[i][0],n=Math.ceil((bis-von)/12)
   for(let j=i===1?0:1;j<=n;j++){
    const x=mix(von,bis,j/n),reihe=hang(x,s)
    if(alt)for(let t=0;t<reihe.length-1;t++){
     const a=alt[t],b=reihe[t],c=reihe[t+1],d=alt[t+1]
     const steil=(c[1]-b[1])/Math.abs(c[2]-b[2]),fels=steil>.96
     const wiese=!fels&&glatt(x,c[2])>-.3&&t>2&&t<10
     const siedlung=(s<0&&(x>841&&x<1200||x>2470&&x<2540)||s>0&&(x<136||x>1830&&x<2165))
     const ton=s>0&&t===2&&x>=908&&x<=2530?0x65785a:t<2?0x8b9189:fels?[0x53616b,0x69747b,0x778187,0x43575b][t%4]:
      t>9?0x546b76:wiese?0x718360:0x375952
     const licht=.88+.1*rand()+.055*glatt(x,b[2])+.09*(s<0)+.06*(c[1]>b[1])
     viereck(a,b,c,d,ton,licht)
     if(t<2||t>9||fels&&t!==4||siedlung&&t<=4||x>2640&&x<3130&&t<5)continue
     const zahl=Math.min(8,Math.abs(c[2]-b[2])*.31)*(wiese?.23:fels?.16:1)
     for(let k=0;k<zahl;k++){
      const u=rand(),v=rand()
      const [X,Y,Z]=a.map((l,i)=>u>v?l+(b[i]-l)*u+(c[i]-b[i])*v:l+(d[i]-l)*v+(c[i]-d[i])*u)
      if(glatt(X,Z)+rand()*.83<-.44)continue
      const baum=[X,Y-.48,Z,4.4+rand()*8.1]
      if(!(s>0&&X>910&&X<2540&&Z<452)&&!(s>0&&X>=2540&&X<=2720&&Z<ufer(X,1)+26))wald.push(baum)
     }
    }
    alt=reihe
   }
  }
 }
 // Die erste Reihe im breiten Tal verbindet die Kaikante mit dem Wald.
 // Die Wiese liegt unter den Betondecks. Gleiche Wasserlinie wie im Shader.
 for(let x=922;x<2528;x+=4){
  const a=ufer(x,1)+1,b=ufer(x+4,1)+1
  for(let l=0;l<10;l++){
   const randpunkt=(X,Z,j)=>[X,-.16-.047*glatt(X,Z+j*19),mix(Z,446,j/10)]
   const ton=glatt(x,mix(a,446,l/10))>0?0x778458:0x5b724e
   viereck(randpunkt(x,a,l),randpunkt(x+4,b,l),randpunkt(x+4,b,l+1),randpunkt(x,a,l+1),ton,.94+.035*glatt(x,l*26))
  }
 }
 // Niederwald und Wiesen liegen zwischen den Betriebsflächen. Der
 // Sicherheitsstreifen neben der Strasse und beide Rotorkreise bleiben frei.
 const gruen=zufall()
 for(const [links,rechts,anfang,ende] of [[945,1031,194,417],[1053,1204,307,418],
  [1212,1252,346,409],[1295,1320,254,373],[1668,1849,383,405],
  [1845,2025,381,405],[2346,2495,337,425]]){
  for(let j=0;j<(rechts-links)*(ende-anfang)/41;j++){
   const x=links+gruen()*(rechts-links),z=anfang+gruen()*(ende-anfang)
   if(glatt(x,z)<-.28||z<ufer(x,1)+6)continue
   wald.push([x,-1.11,z,4.2+gruen()*6.6])
  }
 }
 // Ferne, gezackte Silhouetten mit eigenem Höhenverlauf. Die Furchen
 // liegen vor den Gipfeln, die Rückseite fällt vom See weg ab.
 function grat(s,z,spitzen,schnee){
  let alt
  for(let j=1;j<spitzen.length;j++){
   const [a,h]=spitzen[j-1],[b,g]=spitzen[j],n=Math.ceil((b-a)/29)
   for(let i=j===1?0:1;i<=n;i++){
    const x=mix(a,b,i/n),y=mix(h,g,i/n)+rand()*15
    const falte=glatt(x,97),t=z+falte*43
    const v=[[x,-5,s*(z-305)],[x+falte*17,y*.36,s*(t-222)],[x+falte*6,y*(.72+.057*falte),s*(t-97)],[x,y,s*t]]
    if(alt)for(let u=0;u<3;u++){
     const f=schnee&&u===2&&y>354+25*falte?0xc5cdd0:u===2?0x707e8a:0x52687a
     viereck(alt[u],v[u],v[u+1],alt[u+1],f,.94+falte*.094+rand()*.11)
    }
    alt=v
   }
  }
 }
 grat(1,895,[[-1150,267],[-738,246],[-518,340],[-453,395],[-409,353],[-324,451],[-302,401],[-219,437],[-181,354],[-141,393],[-49,287],[69,245],[244,259],[509,154],[852,306],[1132,333],[1390,281],[1688,196],[1851,271],[2035,317],[2126,275],[2229,364],[2395,330],[2549,479],[2712,337],[2855,381],[3077,214],[3500,316],[4400,270]],true)
 grat(-1,941,[[-950,295],[350,224],[633,343],[910,309],[1165,359],[1499,235],[1670,274],[1908,212],[1995,304],[2070,243],[2180,392],[2209,311],[2265,354],[2325,235],[2541,384],[2711,325],[2894,413],[3050,243],[3740,460],[4400,263]],false)
 // Talabschluss und Bristen. Der sanfte Talboden liegt hinter dem Werk.
 for(const [x,s] of [[-126,-1],[3078,1]]){
  let alt
  for(let i=-30;i<=30;i++){
   const z=i*24,u=Math.abs(i),h=s>0?Math.max(18,415-30*Math.abs(i-3))+rand()*29:102+glatt(z,130)*44
   const v=[[x,-.24,z],[x+120*s,2+u*.72,z],[x+465*s,18+u+rand()*36,z],[x+810*s,h,z]]
   if(alt)for(let j=0;j<3;j++)viereck(alt[j],v[j],v[j+1],alt[j+1],j===2?0x627481:j?0x42635a:0x657465,.9+.16*rand())
   alt=v
  }
 }
 // Gebrochene Kalkwand. Die feinen Stufen im Trefferprofil haben weniger
 // als 80 cm Versatz zur interpolierten Kante. Auf der Westseite ist eine
 // dunkle Rippe sichtbar, auf der Ostseite die hellere Abbruchfläche.
 let letzte
 for(let i=1;i<m.kap.length;i++){
  const [a,z,h]=m.kap[i-1],[b,Z,H]=m.kap[i]
  const n=Math.ceil((b-a)/2.8)
  for(let j=i===1?0:1;j<=n;j++){
   const x=mix(a,b,j/n),v=mix(z,Z,j/n),y=mix(h,H,j/n)
   const spalte=[]
   for(let l=0;l<=22;l++){
    const t=l/22
    const r=(l===22||!l)?0:rand()*.69
    const Y=mix(-1,y,t)+Math.sin(pi*t)*(Math.sin(x*.101+t)*3.4+rand()*1.58)
    spalte.push([x,Y,v-r])
   }
   spalte.push([x,y,168],[x,-1,168])
   if(letzte){
    const dx=x-letzte[0][0],dz=v-letzte[0][2],sonne=dz/Math.hypot(dx,dz)
    for(let l=0;l<24;l++){
     const a=letzte[l],b=spalte[l],c=spalte[l+1],d=letzte[l+1]
     const stufe=l===22||l===17||l===5
     const klippe=l===22&&Math.abs(a[1]-b[1])>dx*.88
     const farbe=klippe?0x68777a:stufe?0x334f44:l<2?0x44575d:l<8?0x56646c:l<11?0x798286:l<14?0x5c6a6e:0x717979
     const licht=.87+.29*sonne+.067*glatt(x,l)+.13*rand()
     if(klippe){
      // Der Überflug zeigt die vormals nur aus der Ferne sichtbare
      // Westflanke. Querfugen enden exakt auf der alten Profilkante.
      const rippe=(q,r,t)=>{
       const [X,Y,Z]=q.map((n,i)=>mix(n,r[i],t))
       return [X+.44*Math.sin(t*pi)*glatt(Y,Z),Y,Z]
      }
      const n=Math.ceil((168-Math.min(a[2],b[2]))/7)
      for(let j=0;j<n;j++){
       const A=rippe(a,d,j/n),B=rippe(b,c,j/n)
       const C=rippe(b,c,(j+1)/n),D=rippe(a,d,(j+1)/n)
       const ton=glatt(B[1],B[2])>.84?0x5b6964:farbe
       const hell=.86+.09*glatt(C[1],C[2])+.04*Math.sin(.3*A[1])
       flaeche(A,B,C,ton,hell);flaeche(A,C,D,ton,hell*.95)
      }
     }else{
      flaeche(a,b,c,farbe,licht);flaeche(a,c,d,farbe,licht*(.80+.31*rand()))
     }
     if(l===22)for(let r=0;r<8;r++){
      const baum=[x,y-1,v+rand()*(166-v),4+rand()*10]
      if(!klippe)wald.push(baum)
     }
     if(stufe&&l!==22&&rand()<.53){
      const p=[b[0],b[1]-.31,b[2]-1.23],q=[a[0],a[1]-.31,a[2]-1.23]
      viereck(a,b,p,q,0x526048)
      viereck(q,p,[b[0],b[1]-1.82,b[2]+.45],[a[0],a[1]-1.82,a[2]+.45],0x344345)
      wald.push([x,b[1]-.72,v-.95,2.3+rand()*3.2])
     }
    }
   }
   letzte=spalte
  }
 }
 for(let j=1;j<m.sattel.length;j++){
  const v=m.sattel[j-1],r=m.sattel[j]
  for(let i=1;i<v.length;i++){
   const a=v[i-1],b=v[i],c=r[i],d=r[i-1]
   const fels=Math.max(Math.abs(b[1]-c[1]),Math.abs(a[1]-b[1]))>10
   const licht=.87+.17*rand()+.21*glatt(a[0],a[2])
   viereck(a,b,c,d,fels?0x67777c:0x456453,licht)
   if(fels||c[1]<1)continue
   for(let h=0;h<6;h++){
    const u=rand(),w=rand()
    const [X,Y,Z]=a.map((q,i)=>u>w?q+(b[i]-q)*(u-w)+(c[i]-q)*w:q+(d[i]-q)*(w-u)+(c[i]-q)*u)
    wald.push([X,Y-.5,Z,3+rand()*9])
   }
  }
 }
 for(const b of m.solids.filter(b=>b.kind==='sflug'&&!b.kap&&!b.seehafen&&!b.sattel)){
  // Die vier Bruchflächen bleiben bündig zum Trefferkörper. Versetzte
  // Schichtfugen und vorspringende Gesimse brechen die langen Kanten auf.
  const {x,y,z,w,d,h}=b,H=y+h/2
  for(let k=0;k<4;k++){
   const seite=k%2,sign=k<2?1:-1,L=seite?d:w
   let alt
   for(let i=0,n=Math.ceil(L/5);i<=n;i++){
    const u=(i/n-.5)*L
    const reihe=[]
    for(let j=0;j<=12;j++){
     const f=j===0||j===12?0:Math.sin(u*.074)*.47+Math.sin(u*.154+j)*.18+rand()*.15
     const Y=(j/12)*(H+1)-1+f,r=i===0||i===n?0:rand()*.42
     reihe.push(seite?[x+sign*(w/2+r),Y,z+u]:[x+u,Y,z+sign*(d/2+r)])
    }
    if(alt)for(let j=0;j<12;j++){
     const licht=(.9+.16*rand()+.066*glatt(u,j))*(seite?1.08:.91)
     viereck(alt[j],reihe[j],reihe[j+1],alt[j+1],[0x465861,0x64737a,0x52646a,0x788286,0x737e81,0x425956][j%6],licht)
    }
    alt=reihe
   }
  }
  viereck([x-w/2,H,z-d/2],[x+w/2,H,z-d/2],[x+w/2,H,z+d/2],[x-w/2,H,z+d/2],0x37574c)
  for(let i=0;i<104;i++)wald.push([x+(rand()-.5)*(w-2),H-.37,z+(rand()-.5)*(d-2),3+rand()*9])
 }
 return {punkte,farben,wald}
}

// Das Geländerelief und der Bestand benutzen eine gemeinsame Nebelfarbe.
// Nur die kleinen Lichtreflexe sind detailabhängig.
function material(c){
 return new T.ShaderMaterial({
  uniforms:{horizont:{value:new T.Vector3(...rgb(c.fog))}},side:T.DoubleSide,
  vertexShader:`
   attribute vec3 ton;
   varying vec3 ort,grund;
   void main(){
    vec4 p=vec4(position,1.);
    grund=ton;
    #ifdef USE_INSTANCING
     p=instanceMatrix*p;
     grund*=.89+.16*fract(p.x*.0012+instanceMatrix[3].z*.22);
    #endif
    ort=p.xyz;
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,
  fragmentShader:`
   uniform vec3 horizont;
   varying vec3 ort,grund;
   void main(){
    float d=distance(ort,cameraPosition);
    vec3 farbe=grund;
    #ifndef USE_INSTANCING
     float u=ort.x*.73+ort.z*.53;
     float schicht=ort.y+.091*u+1.1*sin(u*.044)+.23*sin(u*.4);
     float band=sin(schicht*1.7)*.033+sin(schicht*5.4)*.016;
     float waagrecht=abs(normalize(cross(dFdx(ort),dFdy(ort))).y);
     float abrieb=fract(sin(dot(floor(ort*3.),vec3(15.5,43.7,9.78)))*8873.);
     farbe+=((band-.044*step(.89,fract(.324*schicht)))*(1.-waagrecht)
            +.032*(abrieb-.5))*(1.-smoothstep(70.,390.,d));
     float wiese=step(920.,ort.x)*step(ort.x,2530.)*step(150.,ort.z)*step(.96,waagrecht);
     farbe=mix(farbe,vec3(.15,.25,.26),.38*(1.-wiese)*(1.-smoothstep(.1,2.5,ort.y)));
    #endif
    float luft=smoothstep(50.,1700.,d);
    farbe=mix(farbe,vec3(.54,.645,.709),.42*smoothstep(45.,996.,d));
    farbe=mix(farbe,horizont,luft);
    gl_FragColor=vec4(farbe,1.);
   }`
 })
}
function gebirge(root,m,c){
 const {punkte,farben,wald}=relief(m)
 const geo=(p,f)=>{
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('ton',new T.Float32BufferAttribute(f,3))
  return g
 }
 const fels=new T.Mesh(geo(punkte,farben),material(c))
 fels.name='Seebecken und Schichtkämme'
 root.add(fels)
 // Drei gestaffelte Kronen, ein einziger Instanzsatz. Die Bäume werden
 // nie zur Kamera gedreht. Die unterste Spitze sitzt im Hang.
 const pos=[],ton=[],tr=new T.Object3D()
 for(const [y,h,r,farbe] of [[-.08,.39,.042,0x493e33],[.1,.57,.248,0x224439],[.31,.53,.193,0x2d5043],[.51,.49,.142,0x395b4b]]){
  const punkt=a=>[r*Math.cos(a),y,r*Math.sin(a)]
  for(let i=0;i<5;i++){
   const a=i*2*pi/5,f=rgb(farbe).map(k=>k*(.87+.22*Math.cos(a+1.8)))
   pos.push(...punkt(a),...punkt(a+2*pi/5),0,y+h,0)
   ton.push(...f,...f,...f.map(k=>k*1.16))
  }
 }
 const nadeln=new T.InstancedMesh(geo(pos,ton),material(c),wald.length)
 nadeln.name='Fichten entlang der Höhenlinien'
 wald.forEach(([x,y,z,h],i)=>{
  tr.position.set(x,y,z);tr.scale.setScalar(h);tr.rotation.y=x
  tr.updateMatrix();nadeln.setMatrixAt(i,tr.matrix)
 })
 root.add(nadeln)
}
function wasser(root,k,c,bewegt,m){
 // Eine durchgehende Fläche mit der alten Wasserlinie. Die Profiltextur
 // speichert Entfernung und Höhe der zwei Ufer in Weltmetern, keine Fotos.
 const daten=new Uint8Array(1024*4)
 for(let i=0;i<1024;i++)for(const s of [-1,1]){
  const x=i*4-512,[z,h]=profil(x,s),a=i*4+(s+1)
  const b=s>0&&m.kap.findIndex(p=>p[0]>=x)
  if(b>0){
   const [u,v,y]=m.kap[b-1],[U,V,Y]=m.kap[b],t=(x-u)/(U-u)
   daten[a]=Math.round(mix(v,V,t)/2);daten[a+1]=mix(y,Y,t)
  }else{
   daten[a]=Math.round(z/2);daten[a+1]=h
  }
 }
 // Auch im flachen Anflug bleibt der Strassenkörper über dem See.
 const damm=m.uferachsen.map(({a,b})=>new T.Vector4(a.x,a.z,b.x-a.x,b.z-a.z))
 const kurve=new T.DataTexture(daten,1024,1)
 kurve.minFilter=kurve.magFilter=T.LinearFilter;kurve.needsUpdate=true
 // Auch die Fähre und die Reserveboote belegen je eine eigene Spur.
 const anzahl=[...posten[6].flat(),...ersatz[6],...luftposten[6],...verstaerkungen[6]]
  .filter(p=>['boat','ferry'].includes(p.fahrzeug?.kind)).length
 const wind=new T.Vector4(),spuren=Array.from({length:anzahl},()=>new T.Vector4())
 const mat=new T.ShaderMaterial({
  uniforms:{zeit:k.uniforms.tick,detail:k.uniforms.details,wind:{value:wind},spuren:{value:spuren},damm:{value:damm},
   horizont:{value:new T.Vector3(...rgb(c.fog))},kurve:{value:kurve}},
  vertexShader:`
   varying vec3 ort;
   void main(){
    ort=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(ort,1.);
   }`,
  fragmentShader:`
   varying vec3 ort;
   uniform vec4 wind,spuren[${anzahl}],damm[${damm.length}];
   uniform vec3 horizont;
   uniform float zeit,detail;
   uniform sampler2D kurve;
   vec2 ufer(float x,float s){
    vec4 werte=texture2D(kurve,vec2((x+514.)/4096.,.5));
    return (s>0.?werte.zw:werte.xy)*vec2(510.,255.);
   }
   float rauschen(vec2 p){
    vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));
    a+=dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
   }
   float reflex(vec2 p,vec3 blick,float w,float s,float weite){
    float Nenner=max(.16,abs(blick.z));
    vec2 b=ufer(p.x+blick.x/Nenner*max(0.,weite)+w*4.,s);
    float hoehe=-blick.y*max(0.,b.x-s*p.y)/Nenner;
    return smoothstep(-9.,12.,b.y-hoehe+w*18.);
   }
   void main(){
    vec2 p=ort.xz;
    // Grundriss der zusammenhängenden Decks bis zur Kaistirn. Bei flachem
    // Anflug reichen wenige Zentimeter Tiefenabstand am Horizont nicht aus.
    if(p.x>=1050.&&p.x<=1270.&&p.y>=174.&&p.y<=284.)discard;
    if(p.x>=2050.&&p.x<=2320.&&p.y>=278.&&p.y<=435.)discard;
    if(p.x>=1288.&&p.x<=2050.&&p.y>=413.&&p.y<=432.)discard;
    if(p.x>920.&&p.x<2530.&&p.y>ufer(p.x,1.).x+1.)discard;
    if(p.x>2312.&&p.x<2843.&&p.y>27.&&p.y<320.){
     for(int i=0;i<${damm.length};i++){
      vec2 r=p-damm[i].xy,v=damm[i].zw;
      r-=v*clamp(dot(r,v)/dot(v,v),0.,1.);
      if(dot(r,r)<${(m.uferachsen[0].w*.5-.08)**2})discard;
     }
    }
    if(p.x>=2767.&&p.x<=2850.&&p.y>52.&&p.y<118.)discard;
    if(p.x>=2823.3&&p.x<=2847.&&p.y>41.&&p.y<=56.)discard;
    if(p.x>2768.5){
     if(p.x<2782.5&&p.y>23.&&p.y<41.)discard;
     if(p.x>=2782.5&&p.x<2850.&&p.y> -14.5&&p.y<41.)discard;
     if(p.x>=2850.&&p.x<3079.&&p.y> -70.&&p.y<136.)discard;
    }else if(p.x<9.5){
     if(p.x> -127.&&p.x< -35.&&p.y> -67.&&p.y<52.)discard;
     if(p.x>= -35.&&p.x< -9.&&abs(p.y)<17.5)discard;
     if(p.x>= -9.&&abs(p.y)<10.5)discard;
    }
    vec3 blick=ort-cameraPosition;
    float d=length(blick);
    blick/=max(.001,d);
    float t=zeit*.64;
    vec2 q=p+vec2(.37*sin(p.y*.63+t),.51*sin(p.x*.47-t));
    float gross=sin(q.y*1.42+q.x*.32+t)+.41*sin(q.x*.81-q.y*.73+t*.79);
    float klein=sin(q.x*2.37+q.y*5.45-t*2.8+gross)+.6*sin(q.y*9.-q.x*.81+t*2.3);
    // Phasen je Pixel begrenzen. Einzelne Wellen bleiben im Nahbereich
    // und die Schaumspuren folgen weiterhin Rotor und Booten.
    float pixel=length(fwidth(q));
    float fein=(1.-smoothstep(30.,176.,d))*(1.-smoothstep(.17,.55,pixel));
    float w=gross*.48*(1.-smoothstep(.85,3.1,pixel))+klein*.31*fein;
    // Der lange, schmale Hafeneinschnitt liegt im Windschatten.
    float becken=smoothstep(2655.,2755.,p.x)*(1.-smoothstep(36.,81.,abs(p.y-24.)));
    w*=mix(1.,.34,becken);
    vec2 raster=q*vec2(2.,6.),ecke=floor(raster),u=smoothstep(0.,1.,fract(raster));
    float korn=mix(mix(rauschen(ecke),rauschen(ecke+vec2(1.,0.)),u.x),
                   mix(rauschen(ecke+vec2(0.,1.)),rauschen(ecke+vec2(1.)),u.x),u.y);
    float rand=mix(korn,.5,smoothstep(.45,1.6,length(fwidth(raster))));
    // Schatten und Ufersaum hängen vom jeweils näheren Ufer ab.
    // Nur für die Spiegelung zählt die Blickrichtung.
    vec2 links=ufer(p.x,-1.),rechts=ufer(p.x,1.);
    vec2 a=links.x+p.y<rechts.x-p.y?links:rechts;
    float breite=max(0.,min(links.x+p.y,rechts.x-p.y));
    float spiegel=mix(reflex(p,blick,w,-1.,links.x+p.y),reflex(p,blick,w,1.,rechts.x-p.y),
                      smoothstep(-.12,.12,blick.z));
    float stein=smoothstep(42.,110.,a.y);
    float schatten=stein*(1.-smoothstep(6.,max(7.,a.y*1.46),breite));
    float fresnel=pow(1.-abs(blick.y),3.);
    vec3 see=mix(vec3(.076,.246,.302),vec3(.25,.456,.497),.34+.34*fresnel+.09*w);
    see=mix(see,vec3(.46,.595,.65),fresnel*(.51-.36*spiegel));
    see=mix(see,vec3(.085,.192,.231),schatten*.55+spiegel*.14);
    float licht=pow(max(0.,dot(normalize(vec3(-.65,.29,.84)),vec3(blick.x,-blick.y,blick.z))),34.);
    see+=vec3(.54,.324,.16)*licht*(.3+.66*smoothstep(.39,1.,w+rand*.23));
    see+=vec3(.36,.41,.4)*smoothstep(.87,1.22,w)*fein*detail;
    // Gebrochene Reflexion der drehenden Laterne auf dem Wellengang.
    vec2 zumTurm=vec2(${feuer.x.toFixed(2)},${feuer.z.toFixed(2)})-p;
    if(dot(zumTurm,zumTurm)<3600.){
     vec2 strahl=vec2(sin(zeit*.91),cos(zeit*.91));
     float quer=abs(dot(zumTurm,vec2(strahl.y,-strahl.x))+w*2.);
     float spur=(1.-smoothstep(.7,5.,quer))*(1.-smoothstep(6.,60.,length(zumTurm)));
     see+=vec3(.97,.57,.22)*spur*smoothstep(.21,.96,w+rand*.48);
    }
    float randwelle=1.-smoothstep(.18,2.3,abs(breite-.52*w));
    float gischt=randwelle*step(.01,breite)*(.22+.45*rand);
    if(wind.w>.0){
     float r=distance(p,wind.xy);
     gischt+=wind.w*smoothstep(1.,4.,r)*(1.-smoothstep(5.,11.,r))
      *smoothstep(.29,1.1,sin(r*4.-zeit*9.+1.5*klein)+rand*.52);
    }
    for(int i=0;i<${anzahl};i++){
     vec4 v=spuren[i];
     vec2 ortBoot=p-v.xy;
     float laenge=dot(ortBoot,vec2(-sin(v.z),cos(v.z)));
     float quer=abs(dot(ortBoot,vec2(cos(v.z),sin(v.z))));
     float a=abs(quer-1.3-laenge*.23+w*.37);
     gischt+=v.w*smoothstep(1.,4.,laenge)*(1.-smoothstep(4.,15.,laenge))
        *(1.-smoothstep(.12,.94,a))*(.36+.51*rand);
    }
    see=mix(see,vec3(.76,.87,.86),min(.84,gischt));
    gl_FragColor=vec4(mix(see,horizont,smoothstep(190.,1540.,d)),1.);
   }`
 })
 mat.addEventListener('dispose',()=>kurve.dispose())
 const see=new T.Mesh(new T.PlaneGeometry(7440,5190,96,64),mat)
 see.rotation.x=-pi/2;see.position.set(1630,seespiegel,40);see.name='Vierwaldstättersee'
 root.add(see)
 let vorher=-1
 bewegt.push(s=>{
  const v=s.sw.ride.flotte.find(v=>v.id==='heli')
  wind.set(v.x,v.z,0,(v.lafette?.rotor||0)*(1-zwischen(v.y,5,17)))
  let j=0
  for(const boot of s.sw.konvoi){
   if(boot.kind!=='boat'&&boot.kind!=='ferry')continue
   const spur=spuren[j++],dt=s.t-vorher
   if(!vorOrt(boot)){spur.set(0,0,0,0);continue}
   // Nachlauf an der letzten Heckposition. Bei Sprüngen zwischen Ständen
   // gibt es keine Verbindung zur Position vor dem Laden.
   const alt=dt>=0&&dt<.4?Math.max(0,spur.w-dt*.73):0
   spur.set(boot.x,boot.z,boot.yaw,Math.max(alt,Math.min(1,boot.speed*.078)))
  }
  for(;j<spuren.length;j++)spuren[j].set(0,0,0,0)
  vorher=s.t
 })
}

function siedlungen(k,stadt,m){
 const {box:B,cyl:C,wire:W}=k,rand=zufall()
 const schiefer=0x35444b,holz=0x755644,rahmen=0x57666b,licht=0xffcc84
 function turm(x,y,z,h){
  B(x,y+h/2,z,6.4,h,6.4,0xcdb997,17)
  for(const a of [-1,1]){
   for(const u of [-1,0,1])B(x+u*1.18,y+h-3.2,z+3.22*a,.66,2.85,.14,schiefer)
   C(x,y+h-7,z+3.23*a,3.33,.15,3.33,schiefer,0,pi/2)
   C(x,y+h-7,z+3.34*a,2.88,.12,2.88,0xeac78b,12,pi/2)
   B(x,y+h-6.52,z+3.43*a,.12,1.15,.05,schiefer)
   B(x-.43,y+h-7,z+3.43*a,.93,.13,.05,schiefer)
  }
  B(x,y+h,z,7.4,1,7.4,schiefer)
  for(let i=0;i<12;i++)B(x,y+h+.64+i*1.07,z,7.1-i*.56,1.11,7.1-i*.56,0x3b5557,6)
  C(x,y+h+13.6,z,.14,2.7,.14,licht)
  B(x,y+h+14.2,z,1.1,.12,.12,licht)
 }
 function steg(x,s,l){
  const z=ufer(x,s),mitte=z-s*l/2
  B(x,.71,mitte,3.8,.46,l+5,holz,19)
  B(x,.67,z-s*l,19,.57,3.89,holz,19)
  for(let j=-3;j<=3;j++){
   const X=x+2.8*j,Z=z-s*(l+1.8)
   C(X,.65,Z,.42,2.9,.42,schiefer);C(X,1.97,Z,.45,.22,.45,0xe8debd)
   if(Math.abs(j)===3){
    C(X,2.72,Z,.12,4.61,.12,rahmen)
    C(X,5.1,Z,.42,.55,.42,licht,12)
   }
  }
  for(let i=0;i<l;i+=4)for(const a of [-1,1])C(x+1.52*a,.47,z-s*i,.35,1.68,.35,schiefer)
 }
 // Die Kaifront folgt der Wasserlinie, die zweite Häuserreihe steigt
 // entlang der Hänge an. Einzelne erleuchtete Fenster setzen die Frühschicht.
 function dorf(von,bis,s,stadtmitte=false){
  for(let x=von;x<bis;x+=12){
   const z=ufer(x,s),dz=ufer(x+12,s)-z
   B(x+6,.29,z+dz/2,Math.hypot(12,dz)+.32,1.61,2.6,0x757774,17,0,-Math.atan2(dz,12))
  }
  for(let j=0;j<(stadtmitte?3:2);j++)for(let x=von+7+rand()*9;x<bis-4;){
   const d=11+j*19+rand()*5,z=ufer(x,s)+s*d,w=7.1+rand()*6.47
   const h=(stadtmitte?9:4.1)+(stadtmitte?8:5)*rand()
   const A=hang(x,s),i=A.findIndex(a=>s*(a[2]-z)>=0)
   const a=A[i-1],b=A[i],y=mix(a[1],b[1],zwischen(z,a[2],b[2]))
   const farbe=[0xd3b588,0xc5b5a6,0xb89c80,0x995e46,0xc1aea2][Math.floor(rand()*5)]
   if(stadtmitte&&!j)stadt(k,x,y-1,z,w,h+1,10.2,farbe,[0,1],true)
   else{
    B(x,y+h*.5-1,z,w,h+2,8.6,farbe,17)
    for(const v of [-1,1])B(x,y+h+.86,z+v*2.37,w+1,.39,5.36,v<0?0x804936:0x623c36,6,v*.36)
    for(let n=-1;n<=1;n++)for(let f=1.64;f<h-.4;f+=3.1)
     B(x+n*w*.28,y+f,z-4.34*s,1.44,1.46,.16,rand()<.119?licht:0x263f4d,12)
   }
   x+=w+(stadtmitte?.88:2.77+rand()*8)
  }
 }
 dorf(-197,72,1,true);turm(-46,2,76,26);steg(18,1,22)
 dorf(854,973,-1);dorf(1061,1150,-1);steg(918,-1,19);steg(1101,-1,16)
 turm(959,5,-186,19)
 dorf(1870,1995,1);turm(1991,.2,366,21);steg(2004,1,26)
 dorf(2092,2170,-1);dorf(2490,2529,-1)
 // Leichte Pfahlbauten vor dem ersten Seitenarm.
 for(const x of [284,307,332,354,773,791]){
  const z=ufer(x,1)-8
  for(const a of [-1,1]){
   B(x+a*4.4,2.15,z,.36,5,12,holz,19)
   B(x+a*2.5,5.27,z,5.66,.37,13,schiefer,6,0,0,-a*.35)
   for(const t of [-7,-2,4,9])C(x+a*4.83,.6,z+t,.47,2.44,.47,holz)
  }
  B(x,2.2,z+6,9,4.4,.31,holz,19)
  B(x,4.4,z-5.97,8.9,.48,.37,licht,12)
 }
 // Offene Axengalerie an der Gegenwand, dann die Bahn am Talboden.
 for(let x=2309;x<2369;x+=6){
  const z=ufer(x,-1)
  for(const y of [10.8,16.6])B(x,y,z,6.16,.86,12,0x878b87,17)
  B(x,13.6,z+5.33,.63,5.84,.87,rahmen)
  B(x,13.6,z-4,6.18,5.82,1,0x202e36)
  B(x,16.08,z+2,1.48,.15,.3,licht,12)
  B(x,11.94,z+5.69,6.3,.61,.29,0xccbca3)
 }
 // Spritzwassersaum am Fels und wenige bewachsene Bänder im Kalk.
 for(let i=1;i<m.kap.length;i++){
  const [x,z]=m.kap[i-1],[X,Z]=m.kap[i]
  for(let j=0;j<11;j++){
   const t=rand()
   k.ell(mix(x,X,t),.11,mix(z,Z,t)-.018,1+rand()*2,.12+rand()*.21,.76+rand()*1.61,0xb4ced1)
  }
 }
 for(const [x,z] of [[382,76],[419,98],[572,131],[753,97],[1041,157],[2262,253],[2605,79],[2660,60]]){
  C(x,.86,z,.42,2.36,.42,holz);C(x,1.88,z,.44,.39,.44,0xe7dcc0)
  W(x,1.47,z,x,2.61,z,.099,rahmen)
  C(x,2.57,z,.26,.23,.26,0xf3ac62,12)
 }
 // Kiesfächer im Delta. Die mittlere Einfahrt bleibt für R2 und boot3 offen.
 for(const [x,z,r,t] of [[2641,-54,45,19],[2712,85,65,19],[2754,61,23,8],[2687,-38,26,9]]){
  k.ell(x,-.66,z,r,2.61,t,0xaba799,17)
  k.ell(x+2,-.39,z,r*.75,2.45,t*.68,0x637456,23)
  for(let j=0;j<92;j++){
   const a=rand()*2*pi,X=x+.39*r*Math.cos(a),Z=z+.4*t*Math.sin(a),h=.73+rand()*1.54
   B(X,h*.48,Z,.095,h,.087,j%4?0x77814c:0xbea365,0,.144,0,rand()*.28)
   if(j%4===0)C(X,h,Z,.13,.49,.13,0x956f3c)
  }
 }
}

export function vierwaldstaettersee(k,m,c,bewegt,stadt){
 c.fog=0xe1bcab;c.sky=0x527a96;c.sun=0xffda99
 const root=k.begin()
 root.name='Vierwaldstättersee · 05.10'
 k.end()
 gebirge(root,m,c)
 wasser(root,k,c,bewegt,m)
 siedlungen(k,stadt,m)
 hafenbild(k,m,c)
 werft(k,m,bewegt)
}

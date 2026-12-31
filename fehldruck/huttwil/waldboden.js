// Wiese und Wald aus der Bodenbedeckung. Das Licht zwischen den Stämmen,
// die Mahd, der Jungwuchs und die einzelnen Wildblumen sind generiert.
import {jungwuchs,rosette,stock} from './wegsaum.js'

// Die Farbflächen beziehen sich auf Weltmeter. Eine Druckkante darf
// weder an einer Kachelgrenze noch beim Wechsel des Massstabs wandern.
// Die gleiche Schraffur wie auf der übrigen Vegetation bleibt bestehen.
export const waldtinte=`
  vec2 p=world.xz;
  float nah=1.-smoothstep(18.,120.,distance(cameraPosition,world));
  float moos=belag(p*.117)+.42*belag(p*.86);
  c=mix(vec3(.309,.254,.174),vec3(.337,.428,.204),smoothstep(.487,.804,moos));
  c=mix(c,vec3(.224,.345,.184),smoothstep(.89,1.28,moos));
  if(nah>0.){
    vec2 q=mat2(.857,.515,-.515,.857)*p*vec2(5.,8.);
    q.x+=.46*floor(q.y);
    float t=hash(floor(q));
    vec2 a=fract(q)-.5;
    a.y+=a.x*(t-.5)*1.73;
    float blatt=1.-smoothstep(.195,.431,abs(a.x)+abs(a.y)*1.3);
    float streu=blatt*step(.74,t)*(1.-smoothstep(.69,1.,moos));
    c+=nah*(vec3(.232,.139,.043)*streu+.071*(belag(p*2.42)-.5));
  }
  mode=23.;
`
// Die Verteilung der hohen Halme hat dieselbe Phase wie die dunkleren
// Partien im gedruckten Wiesengrund. Kurze Stoppeln und schmale
// Halmschatten gehen in der Distanz in die Mähbahnen der Parzelle über.
export const wiesentinte=`
  vec2 q=world.xz;
  float insel=.5+.26*sin(dot(q,vec2(.291,-.382)))+.24*cos(dot(q,vec2(.155,.366)));
  float nah=1.-smoothstep(9.,43.,distance(cameraPosition,world));
  c*=1.063-.148*smoothstep(.17,.84,insel);
  if(nah>0.){
    vec2 p=mat2(.83,.56,-.56,.83)*q*vec2(6.,9.);
    p.x+=.38*floor(p.y);
    float t=hash(floor(p));
    vec2 d=fract(p)-.5;
    d.x+=d.y*(t-.24);
    float h=1.-smoothstep(.039,.192,abs(d.x)+.15*abs(d.y));
    c+=nah*(.094*(belag(q*1.19)-.5)+.19*(t-.45)*h);
  }
  mode=38.;
`
const tau=Math.PI*2
const wiese=[0x617f35,0x738833,0x8c9745,0x9da545,0xa6ae56,0xb2ab63]
const saum=[0x284935,0x355938,0x45672e,0x657631,0x779043]
const blueten=[0xfff7e3,0xf5c62d,0x8278cc,0xcd4932,0xd493b3]
function zufall(i,j){
 let state=Math.imul(i+11839,29499307)^Math.imul(j-53,15729913)
 return ()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
}

// Das Feld schliesst unterschiedlich hoch gemähte Inseln ein.
// Bei tiefen Blättern kommt der grösste Teil aus dem Horst selbst.
function gras(face,x,y,z,h,rand,holz){
 const farben=holz?saum:wiese,farbe=farben[Math.floor(rand()*farben.length)]
 const winkel=rand()*tau
 for(let b=0;b<3;b++){
   const a=winkel+b*2.399,c=Math.cos(a),s=Math.sin(a)
   const r=.015+h*.068,k=h*(.57+.5*rand())
   const X=x+c*.062,Z=z+s*.062
   const p=[X+c*r,y-.033,Z+s*r],q=[X-s*r,y-.028,Z+c*r],w=[X+s*r,y-.028,Z-c*r]
   const tip=[X+k*(c*.38+.18),y+k,Z+k*(s*.38-.06)]
   face(p,q,tip,farbe);face(q,w,tip,farbe);face(w,p,tip,farbe);face(p,w,q,farbe)
 }
}

// Blütenkopf mit gefaltetem Rand und farbigem Blütenboden, auf einem
// geneigten Stängel. Die orangefarbenen und violetten Arten haben
// breitere Kelche, die hellen Korbblütler mehr schmale Zungen.
function blume(face,x,y,z,h,typ,rand){
 const farbe=blueten[typ],kern=typ===3?0x3a2c25:typ===1?0xd18121:0xe9b72e
 const n=typ===3?4:typ===2?5:7,rot=tau*rand()
 const r=(typ===3?.067:typ===1?.043:.057)*(.81+.47*rand())
 const X=x+h*.16,Z=z-h*.09,top=[X,y+h,Z],herz=[X,y+h+.024,Z]
 const a=[x-.009,y-.024,z-.004],b=[x+.009,y-.024,z-.004],c=[x,y-.024,z+.008]
 face(a,b,top,0x47632d);face(b,c,top,0x435928);face(c,a,top,0x45652e)
 function randpunkt(i,f){
   const a=rot+i*tau/n,s=Math.sin(a),t=Math.cos(a)
   return [X+r*t*f,y+h+.014+.017*s*f+(typ===3?.036*f:0),Z+r*s*f]
 }
 for(let i=0;i<n;i++){
   const p=randpunkt(i,.31),q=randpunkt(i+1,.31),u=randpunkt(i+.24,1),v=randpunkt(i+.82,1)
   face(p,herz,q,kern);face(p,u,v,farbe);face(p,v,q,farbe)
   face(u,top,v,farbe);face(p,top,u,farbe);face(v,top,q,farbe)
 }
}

// Heidelbeer- und Haselbüsche aus mehreren Astansätzen und leicht
// gedrehten Blattgruppen. Unten Lücken zwischen den Zweigen lassen.
function strauch(face,x,y,z,h,rand){
 const start=rand()*tau,base=[x,y-.056,z]
 const n=3+Math.floor(rand()*3)
 for(let j=0;j<n;j++){
   const a=start+j*2.399,c=Math.cos(a),s=Math.sin(a)
   const r=h*(.149+rand()*.145),k=h*(j===0?.81:.33+.41*rand())
   const X=x+h*c*(j?.30:.06),Z=z+h*s*(j?.30:.06)
   const unten=[X,y+k-r*.78,Z],oben=[X+r*.17,y+k+r*.94,Z-r*.23]
   const light=saum[1+Math.floor(rand()*4)],dark=saum[Math.floor(rand()*3)]
   const A=[x+.023*s,y-.035,z-.023*c],B=[x-.023*s,y-.035,z+.023*c]
   const ende=[X,y+k,Z]
   face(A,B,ende,0x63472f,19);face(B,base,ende,0x503a29,19);face(base,A,ende,0x604528,19)
   const ring=[]
   for(let m=0;m<6;m++){
     const a=start+tau*m/6,R=r*(.8+rand()*.37)
     ring.push([X+Math.cos(a)*R,y+k+r*(rand()-.5)*.62,Z+Math.sin(a)*R])
   }
   for(let i=0;i<6;i++){
     const p=ring[i],q=ring[(i+1)%6]
     face(p,oben,q,i%3?light:saum[3]);face(q,unten,p,dark)
   }
 }
}

// Ein Paar schräger Schösslinge mit wechselständigen Blattgruppen.
// Die Blattunterseiten liegen hinter der Mittelrippe. Die äusseren
// Spitzen folgen dem Luftzug, die Ruten sind am Waldboden verankert.
function ausschlag(face,x,y,z,h,rand){
 const rot=tau*rand()
 const druck=(p,q,r,c)=>face(p,q,r,c,32,y,128)
 for(let j=0;j<2;j++){
   const a=rot+2.21*j,s=Math.sin(a),c=Math.cos(a)
   const H=h*(j?.56+.37*rand():1)
   const punkt=(u,v,w)=>[x+H*(u*c-w*s),y+H*v,z+H*(u*s+w*c)]
   const A=punkt(-.023,-.087,0),B=punkt(.016,-.087,.018),C=punkt(.016,-.087,-.018)
   const ende=punkt(.222,.893,0)
   druck(A,B,ende,0x536331);druck(B,C,ende,0x5b5126)
   druck(C,A,ende,0x594925);druck(B,A,C,0x534934)
   for(let i=0;i<4;i++){
     const t=.206+.214*i,d=(i%2?-1:1)*(.24+.14*rand())
     const u=.222*t,v=-.087+.98*t
     const ansatz=punkt(u,v,0),spitze=punkt(u+.156,v+.067+.085*rand(),d)
     const links=punkt(u-.081,v+.104,d*.48),rechts=punkt(u+.172,v+.098,d*.43)
     const grat=punkt(u+.037,v+.207,d*.57)
     const ton=saum[i===3?4:1+Math.floor(rand()*3)]
     druck(ansatz,links,grat,ton);druck(links,spitze,grat,ton)
     druck(rechts,ansatz,grat,saum[i+1]);druck(spitze,rechts,grat,saum[i+1])
     druck(links,ansatz,rechts,saum[0]);druck(links,rechts,spitze,saum[1])
   }
 }
}

// Ein Stammstück mit Borke und zwei helleren Bruchflächen. Die drei
// Querschnitte folgen dem Boden auch bei seitlicher Hangneigung.
function totholz(face,height,x,z,r,rand){
 const farbe=rand()<.42?0x654732:0x5c4837,a=rand()*tau,c=Math.cos(a),s=Math.sin(a)
 const R=.069+.079*rand()
 let prev
 for(const d of [-1,0,1]){
   const X=x+c*d*r,Z=z+s*d*r,y=height(X,Z)+R*.57,mitte=[X,y,Z],ring=[]
   for(let i=0;i<6;i++){
     const t=i*tau/6,w=R*(1-d*.14),u=w*Math.cos(t),b=d*.065*rand()
     ring.push([X-u*s+c*b,y+w*Math.sin(t),Z+u*c+s*b])
   }
   for(let i=0;i<6;i++){
     const j=(i+1)%6
     if(d)face(ring[i],mitte,ring[j],i===1?0xa08352:0xab9061,19)
     if(!prev)continue
     const col=i===1&&rand()<.72?0x5a652f:farbe
     face(prev[i],prev[j],ring[i],col,19);face(ring[i],prev[j],ring[j],col,19)
   }
   prev=ring
 }
}

export function naturboden({ways,ground,height,footEdge,trees},size,frei){
 // Ein eigenes Raster für die Stammfüsse. Kein Stumpf mitten durch
 // einen stehenden Baum, keine Suche über alle Kronen je Kachel.
 const key=(x,z)=>Math.floor(x/5)*2048+Math.floor(z/5),stamm=new Map()
 for(const gruppe of [trees,ways.land?.crowns])for(const [u,v] of gruppe??[]){
   const x=u/4,z=v/4,id=key(x,z)
   if(!stamm.has(id))stamm.set(id,[])
   stamm.get(id).push([x,z])
 }
 function baum(x,z,r){
   const id=key(x,z)
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
     const p=stamm.get(id+i*2048+j)
     if(p?.some(([a,b])=>(x-a)**2+(z-b)**2<(r+.4)**2))return true
   }
   return false
 }
 const ok=(x,z,r)=>!footEdge(x,z,r)&&!ground.occupied(x,z,Math.min(.99,r))&&frei(x,z,r)
 // Auch die äussersten Blattspitzen bleiben auf dem jeweiligen
 // Naturbelag. Eine Fusswegkante allein schützt keine Fahrbahn.
 function fleck(x,z,r,art){
   if(ways.cover(x,z)!==art||!ok(x,z,r))return false
   return ways.cover(x-r,z-r)===art&&ways.cover(x-r,z+r)===art&&
     ways.cover(x+r,z-r)===art&&ways.cover(x+r,z+r)===art
 }
 return function pflanzen(face,i,j){
   const rand=zufall(i,j)
   // Eigener Zufallsstrom für die Lichtungen. Das Ergänzen des
   // Waldrands verschiebt weder bestehende Pflanzen noch Totholz.
   const randholz=zufall(i+572,j-906)
   let triebe=0
   // Kurze und hohe Inseln treten gehäuft auf. Je Kachel dieselbe
   // Auswahl beim Hin- und Rückweg, auch nach einem Ortswechsel.
   for(let t=0;t<121;t++){
     const x=(i+(t%11+rand())/11)*size,z=(j+(Math.floor(t/11)+rand())/11)*size
     const art=ways.cover(x,z)
     if(art!=='forest'&&art!=='field')continue
     const holz=art==='forest'
     const mosaik=.5+.26*Math.sin(.291*x-.382*z)+.24*Math.cos(.155*x+.366*z)
     if(!holz){
       if(rand()<.17)continue
       const h=.105+.39*mosaik**1.37,typ=Math.floor(rand()*blueten.length)
       const bunt=rand()<.23+.17*mosaik
       for(let n=0;n<7;n++){
         const X=x+2.4*(rand()-.5),Z=z+2.4*(rand()-.5),H=h*(.62+.6*rand())
         if(!fleck(X,Z,.107+H*.68,art))continue
         const y=height(X,Z)
         gras(face,X,y,Z,H,rand,false)
         if(bunt&&rand()<.53)blume(face,X,y,Z,H+.059+rand()*.145,typ,rand)
       }
       continue
     }
     const r=rand(),wuchs=rand()**2
     // Lücken im Baumsaum, Waldwege und Übergänge zu offenem Gelände.
     // Wo Licht in den Wald fällt, wachsen Gruppen aus Schösslingen,
     // Farnen und jungen Nadelbäumen. Höchstens 2300 weitere Dreiecke.
     if(triebe<41&&randholz()<.36+.39*mosaik){
       const d=3.2+4.6*randholz(),a=randholz()*tau
       for(let k=0;k<4;k++){
         const b=a+k*tau/4,u=Math.cos(b),v=Math.sin(b)
         if(ways.cover(x+d*u,z+d*v)==='forest')continue
         const zahl=2+Math.floor(4*randholz())
         for(let s=0;s<zahl&&triebe<41;s++){
           const quer=3.4*(randholz()-.5),vor=2.15*randholz()
           const X=x+vor*u-quer*v,Z=z+vor*v+quer*u
           const h=.42+randholz()*(.37+.61*mosaik),typ=randholz()
           const R=.064+h*(typ<.24?.55:.72)
           if(!fleck(X,Z,R,art)||baum(X,Z,R*.61))continue
           const y=height(X,Z)
           if(typ<.24)jungwuchs(face,X,y,Z,h*1.38,randholz)
           else if(typ<.43)rosette(face,X,y,Z,h*.68,true,randholz)
           else ausschlag(face,X,y,Z,h,randholz)
           triebe++
         }
         break
       }
     }
     const platz=breite=>{
       if(!ok(x,z,breite)||baum(x,z,breite))return false
       for(let d=0;d<8;d++)if(ways.cover(x+Math.cos(d*tau/8)*breite,z+Math.sin(d*tau/8)*breite)!==art)return false
       return true
     }
     if(r<.031){
       const R=.15+.23*rand()
       if(platz(R*1.72))stock(face,height,x,z,R,rand)
     }else if(r<.057){
       const R=.52+.87*rand()
       if(platz(R+.19))totholz(face,height,x,z,R,rand)
     }else if(r<.14+mosaik*.23){
       const h=.57+1.58*wuchs
       if(platz(h*.67))strauch(face,x,height(x,z),z,h,rand)
     }else if(r<.37+mosaik*.135){
       const h=.53+1.57*wuchs
       if(platz(h*.38))jungwuchs(face,x,height(x,z),z,h,rand)
     }else if(r<.61){
       const h=.27+.34*rand()
       if(platz(h*.92))rosette(face,x,height(x,z),z,h,true,rand)
     }
     for(let n=0;n<(mosaik>.57?5:2);n++){
       const X=x+1.87*(rand()-.5),Z=z+1.87*(rand()-.5),h=.097+.27*rand()
       if(!fleck(X,Z,.096+.68*h,art))continue
       gras(face,X,height(X,Z),Z,h,rand,true)
     }
   }
 }
}

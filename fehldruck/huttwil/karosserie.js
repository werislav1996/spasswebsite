// Eine gemeinsame Druckfarbe je Fläche, wie bei den Hausmodellen.
// Die Querschnitte, die Ausschnitte der Radläufe und die Scheiben folgen
// dem jeweiligen Typ. Innenausstattung nur innerhalb der Nahstufe.
import {dachlast,ladegut} from './autozubehoer.js'
import {fahrzeuge} from './fuhrpark.js'
const schwarz=0x1c1f23,graphit=0x33373a,gummi=0x25272a,chrom=0xc4c9c6,stahl=0x808587
const rot=0xab2522,licht=0xf0eacd,orange=0xe28c2c
const pi=Math.PI
const mix=(a,b,t)=>a+(b-a)*t
const seiten=[-1,1]
function flaechen(T){
 const pos=[],farbe=[]
 // Im vierten Lackkanal bleibt oberhalb der Materialnummern Platz
 // für einen Höhenverlauf. Er folgt der geneigten Fahrzeugsohle.
 let x,z,c,s,y,gx,gz,staub
 function stand(car){
   x=car.x;z=car.z;c=Math.cos(car.a);s=Math.sin(car.a);y=car.point(0,0,0)[1]
   gx=c*car.gx+s*car.gz;gz=c*car.gz-s*car.gx;staub=car.staub
 }
 function spritz(p){
   const h=p[1]-y-(p[0]-x)*gx-(p[2]-z)*gz
   return 64+Math.round(Math.max(0,1-h/.94)*staub*190)
 }
 function tri(a,b,c,rgb,modus=0){
   pos.push(...a,...b,...c)
   const r=rgb>>16&255,g=rgb>>8&255,z=rgb&255
   if(modus===56)farbe.push(r,g,z,spritz(a),r,g,z,spritz(b),r,g,z,spritz(c))
   else for(let i=0;i<3;i++)farbe.push(r,g,z,modus)
 }
 function vier(a,b,c,d,rgb,modus){
   tri(a,b,d,rgb,modus)
   tri(b,c,d,rgb,modus)
 }
 function mesh(material){
   if(!pos.length)return
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('lack',new T.BufferAttribute(new Uint8Array(farbe),4,true))
   g.computeVertexNormals()
   g.computeBoundingSphere()
   return new T.Mesh(g,material)
 }
 return {tri,vier,mesh,stand}
}

function auto(car,level,blech,glas){
 const {typ,farbe:col,dach,point:p}=car
 const {l,w,h,g,r,stand,back,front,rb,rf,stirn,kasten,hoch,klassisch,id}=typ
 const nah=level===3,fern=level===1
 const {vier:q,tri}=blech
 blech.stand(car)
 const offen=id===28,pritsche=typ.pritsche
 const lack=fern?54:56
 const L=l/2,B=w/2,A=stand/2
 const scheibe=[0x3a5664,0x4f626b,0x424e55,0x405955][car.glas]
 const fuge=klassisch?chrom:graphit
 const flanke=hoch||kasten||id===17||klassisch
 const schuerze=flanke?graphit:col
 const sockel=hoch?.215:kasten?.207:.155
 const haut=(a,b,c,d,farbe,modus=54)=>q(p(...a),p(...b),p(...c),p(...d),farbe,modus)
 // Geschlossene Volumen. Auch kleine Anbauteile haben eigene Stirnseiten.
 function box(u,y,v,xs,ys,zs,c,m=0,neigung=0){
   const x=xs/2,Y=ys/2,z=zs/2
   const e=(i,j,k)=>p(u+i*x+j*Y*neigung,y+j*Y,v+k*z)
   const a=e(-1,-1,-1),b=e(1,-1,-1),d=e(-1,-1,1),f=e(1,-1,1)
   const A=e(-1,1,-1),C=e(1,1,-1),D=e(-1,1,1),F=e(1,1,1)
   q(a,b,f,d,c,m);q(A,D,F,C,c,m);q(a,A,C,b,c,m);q(d,f,F,D,c,m)
   q(a,d,D,A,c,m);q(b,C,F,f,c,m)
 }
 // Die Motorhaube und der Kofferraum laufen zu den Enden hin flacher
 // und schmaler aus. Die Gürtellinie schliesst an die Scheiben an.
 const nose=stirn===5?.154:klassisch?.052:hoch?.085:.109
 function versatz(x){
   const d=Math.max(0,Math.abs(x)-L+.31)/.31
   return d*d*(klassisch?.083:.143)
 }
 const oben=x=>g-(x>front?nose*(x-front)/(L-front):x<back?(kasten||pritsche?.017:.048)*(back-x)/(back+L):0)
 const wange=x=>B-versatz(x)
 const gel=x=>wange(x)-.049
 const schnitt=(x,d,t)=>{
   const y=oben(x),b=wange(x)
   return [p(x,t,d*(b-.014)),p(x,Math.max(t+.002,y-.107),d*b),
     p(x,y-.032,d*(b-.017)),p(x,y,d*gel(x))]
 }
 const lippe=r+.055+Math.max(0,...car.feder)
 // Eigene Koordinaten je Achse, damit die Räder auf einer schräg
 // abfallenden Zufahrt auch bei etwas unterschiedlicher Federung aufliegen.
 const ecke=Math.min(.289,L-A-lippe-.032)
 const schnitte=[[-L,sockel],[-L+ecke*.45,sockel],[-L+ecke,sockel]]
 for(const f of seiten){
   const u=f*A
   if(fern)schnitte.push([u,sockel])
   else{
     const n=nah?10:5
     schnitte.push([u-lippe-.024,sockel])
     for(let j=0;j<=n;j++){
       const a=j*pi/n
       schnitte.push([u-lippe*Math.cos(a),r+lippe*Math.sin(a)])
     }
     schnitte.push([u+lippe+.024,sockel])
   }
 }
 schnitte.push([L-ecke,sockel],[L-ecke*.45,sockel],[L,sockel])
 for(const x of [back,front,0]){
   if(schnitte.some(([u])=>Math.abs(x-u)<.001))continue
   const d=Math.abs(Math.abs(x)-A)
   schnitte.push([x,!fern&&d<lippe?r+Math.sqrt(lippe*lippe-d*d):sockel])
 }
 schnitte.sort(([a],[b])=>a-b)
 let letzte
 for(const [x,y] of schnitte){
   const jetzt=seiten.map(d=>schnitt(x,d,y))
   if(letzte){
     const [vor,X,H]=letzte
     for(const i of [0,1]){
       const a=vor[i],b=jetzt[i],d=i===1?1:-1
       for(let j=0;j<3;j++)q(a[j],b[j],b[j+1],a[j+1],col,j===0?lack:54)
       // Die nach innen gezogene Verglasung trifft auf einen umlaufenden
       // Sims, auch wenn sich das Blech zum Heck hin stark verjüngt.
       if(X>=back-.001&&x<=front+.001){
         q(a[3],b[3],p(x,g,d*(B-.203)),p(X,g,d*(B-.203)),col,54)
       }
       if(!fern&&(y>sockel+.02||H>sockel+.02)){
         // Nach innen umgebördelte Radkästen und plastischer Kotflügel.
         q(a[0],b[0],p(x,y,d*(B-.25)),p(X,H,d*(B-.25)),graphit)
         const radkante=(x,t,o)=>p(x,t+o,d*(wange(x)-.01))
         q(radkante(X,H,.004),radkante(x,y,.004),radkante(x,y,.033),radkante(X,H,.033),hoch?schwarz:col,54)
       }
     }
     if(x<=back+.001||X>=front-.001){
       const m=(u,v)=>p(u,oben(u)+.021,v*gel(u)*.67)
       const a=vor[0][3],b=jetzt[0][3],c=jetzt[1][3],d=vor[1][3]
       q(a,b,m(x,-1),m(X,-1),col,54);q(m(X,-1),m(x,-1),m(x,1),m(X,1),col,54)
       q(m(X,1),m(x,1),c,d,col,54)
     }
   }
   letzte=[jetzt,x,y]
 }
 // Innere Blechwanne, Schweller und Abschluss unter den Sitzen.
 // Der Boden läuft unter die Radkästen, die obere Wanne endet an
 // den Scheiben. Sie darf die abfallende Motorhaube nicht durchstossen.
 box(0,sockel+.069,0,l-.16,.137,w-.406,schwarz)
 const mitte=(front+back)*.5
 box(mitte,(g+sockel)/2,0,front-back,g-sockel,w-.406,schwarz)
 for(const f of seiten){
   const x=f*L,links=schnitt(x,-1,sockel),rechts=schnitt(x,1,sockel)
   for(let i=0;i<3;i++)q(links[i],rechts[i],rechts[i+1],links[i+1],col,i===0?lack:54)
   q(links[3],rechts[3],p(x,oben(x)+.021,.67*gel(x)),p(x,oben(x)+.021,-.67*gel(x)),col,54)
 }
 for(const d of seiten){
   box(0,sockel+.046,d*(B-.037),stand-2*lippe-.025,.099,.069,schuerze,lack)
   if(nah){
     box(0,sockel+.119,d*(B-.014),stand-2*lippe-.077,.024,.038,hoch?stahl:graphit)
     if(klassisch||id===8||id===16)box(0,.566,d*B,l-.712,.044,.029,klassisch?chrom:graphit)
   }
 }

 // Dachhaube mit seitlicher Verjüngung, Brüstung und eigener Dachkante.
 const top=B-typ.e,low=h-.094
 const rand=(i,u,d)=>{
   const x=mix(back,front,i),x1=mix(rb,rf,i)
   return [mix(x,x1,u),mix(g,low,u),d*mix(mix(gel(back),gel(front),i),top,u)]
 }
 const rahmen=(i,j,u,v,d,c,glass=false,versatz=0)=>{
   const e=(a,t)=>{
     const [x,y,z]=rand(a,t,d)
     return p(x,y,z+d*versatz)
   }
   const panel=glass&&nah?glas:blech
   panel.vier(e(i,u),e(j,u),e(j,v),e(i,v),c,glass?(nah?55:34):54)
 }
 const pfosten=(x,u,d,b,farbe)=>{
   const [X,H,Z]=rand(x,0,d),[U,T,V]=rand(u,1,d)
   const a=p(X-b,H,Z+d*.014),z=p(X+b,H,Z+d*.014)
   const c=p(U+b,T,V+d*.014),m=p(U-b,T,V+d*.014)
   q(a,z,c,m,farbe,54)
   q(a,m,p(U-b,T,V-d*.041),p(X-b,H,Z-d*.041),graphit)
   q(z,c,p(U+b,T,V-d*.041),p(X+b,H,Z-d*.041),graphit)
 }
 const doppel=pritsche||offen||[4,22,23,26,27,35].includes(id),hinter=typ.kasten?.658:doppel?.281:.493
 for(const d of seiten){
   const teil=kasten?hinter:0
   if(kasten){
     rahmen(0,hinter,0,1,d,col)
     if(!fern){
       rahmen(.055,hinter-.066,.161,.811,d,car.akzent===0?0xe2ded1:car.akzent===2?0x495a62:col,false,.012)
       rahmen(.055,hinter-.066,.139,.169,d,car.akzent%2?0x9a4234:0x3e6c73,false,.016)
       rahmen(.075,.214,.32,.684,d,car.akzent%2?0xb8643d:0x4a676c,false,.017)
       for(let i=0;i<3;i++)rahmen(.247,i===0?.491:.436,.607-i*.113,.661-i*.113,d,graphit,false,.017)
     }
   }
   if(offen){
     // Offener Zweisitzer. Die A-Säulen halten den Scheibenrahmen.
     pfosten(.994,.987,d,.039,graphit)
     box(mitte,g+.009,d*(B-.103),front-back,.047,.128,graphit)
   }else{
     rahmen(teil,1,0,1,d,scheibe,true)
     rahmen(teil,1,0,.058,d,fuge,false,.012)
     rahmen(teil,1,.929,1,d,dach,false,.012)
     pfosten(.015,.035,d,klassisch?.044:kasten?.054:.078,col)
     pfosten(.994,.983,d,.044,col)
     pfosten(hinter,hinter+(doppel?.024:-.043),d,klassisch?.026:.049,kasten?col:schwarz)
     if(id===33||id===29){
       for(const u of [.17,.33,.667])pfosten(u,u,d,.032,dach)
       rahmen(.022,.974,.003,.071,d,dach,false,.022)
       if(id===29)rahmen(.045,.303,.092,.921,d,0xbcb7a0,false,.019)
     }
   }
   if(!fern){
     if([7,8,9,10,11,12,13,14,17].includes(id))pfosten(.202,.18,d,.052,col)
     if([1,2,4,5,6,22,24].includes(id))rahmen(.022,.112,.061,.94,d,graphit,false,.008)
     const f=mix(back,front,hinter)
     for(const t of doppel||kasten?[f]:[f,Math.max(back+.2,-A+.21)]){
       box(t+.138,g-.119,d*(B+.002),.144,.036,.033,klassisch?chrom:car.akzent===2?col:graphit,54)
     }
     if(nah){
       for(const t of [f,front-.03]){
         const tief=Math.abs(Math.abs(t)-A)<lippe?r+lippe+.009:sockel+.112
         if(g>tief)haut([t,tief,d*B],[t+.014,tief,d*B],[t+.014,g-.032,d*(B-.013)],[t,g-.032,d*(B-.013)],graphit,0)
       }
       const m=front-.273
       box(m,g+.071,d*(B-.01),.106,.054,.207,graphit)
       box(m-.02,g+.132,d*(B+.057),.139,.117,.172,car.akzent===1?graphit:col,54)
       box(m-.096,g+.13,d*(B+.057),.016,.092,.144,0x83979c,34)
     }
   }
 }
 // Lüftungsschlitze, Windschutz- und Heckscheibe mit getrennten Säulen.
 for(const f of seiten){
   if(offen&&f===-1)continue
   const x=f===1?front:back,U=f===1?rf:rb
   const e=(t,d)=>p(mix(x,U,t)+f*.004,mix(g,low,t),mix(gel(x),top,t)*d)
   const scheibenfeld=(a,b,c,d,paint,glass=false)=>
     (glass&&nah?glas:blech).vier(e(a,c),e(a,d),e(b,d),e(b,c),paint,glass?(nah?55:34):54)
   const feld=f===-1&&kasten
   scheibenfeld(.063,.94,-1,1,feld?col:scheibe,!feld)
   scheibenfeld(0,.063,-1,1,feld?col:schwarz)
   scheibenfeld(.94,1,-1,1,dach)
   if(feld&&!fern)box(x-.046,(g+low)*.5,0,.024,low-g,.019,graphit,0,(U-x)/(low-g))
   if(!fern&&!feld){
     if(nah&&f===1)for(const d of [-.48,.38]){
       const a=e(.096,d-.302),b=e(.153,d+.275)
       const offset=f*.019
       const tip=(t,z)=>p(mix(x,U,t)+offset,mix(g,low,t),mix(gel(x),top,t)*z)
       q(a,tip(.123,d-.302),tip(.186,d+.275),b,schwarz)
     }
   }
 }
 const R=rf-rb,zentr=(rb+rf)/2
 if(offen){
   box(rf,low,0,.089,.058,top*2+.061,graphit)
   box(back+.126,g+.05,0,.253,.101,w-.203,graphit)
   for(const d of seiten){
     const v=d*B*.462
     for(const j of seiten)box(back+.178,g+.177,v+j*.163,.052,.329,.049,chrom)
     box(back+.178,g+.344,v,.054,.048,.373,chrom)
     box(back+.369,g-.011,v,.23,.139,.476,0x6d4831)
   }
 }else for(const d of seiten){
   const x=d===-1?rb:rf
   q(p(x,low,-top),p(x,low,top),p(x-d*.061,h-.017,top-.088),p(x-d*.061,h-.017,-top+.088),dach,54)
   q(p(rb,low,d*top),p(rf,low,d*top),p(rf-.061,h-.017,d*(top-.088)),p(rb+.061,h-.017,d*(top-.088)),dach,54)
   q(p(rb+.061,h-.017,d*(top-.088)),p(rf-.061,h-.017,d*(top-.088)),p(rf-.061,h,0),p(rb+.061,h,0),dach,54)
 }
 if(!fern){
   dachlast({car,box,haut,nah})
   if(id===35&&car.nr%3===0){
     // Zwei schmale cremefarbene Zierstreifen auf dem Blech.
     for(const s of seiten){
       const t=s*.14,j=s*.225
       haut([front,g+.026,t],[L,oben(L)+.026,t],[L,oben(L)+.026,j],[front,g+.026,j],0xeae4c9)
     }
   }
   if(car.reling||car.aufsatz==='Leiter')for(const d of seiten){
     box(zentr,h+.039,d*(top-.101),R-.21,.047,.058,stahl)
     for(const f of seiten)box(zentr+f*(R/2-.221),h+.002,d*(top-.101),.192,.06,.066,schwarz)
   }
   if(car.aufsatz==='Dachbox'){
     for(const t of [-.427,.427])box(zentr+t,h+.087,0,.069,.054,2*top-.087,graphit)
     box(zentr,h+.15,0,1.794,.096,.778,graphit)
     box(zentr-.044,h+.237,0,1.69,.115,.757,0x969998,54)
     box(zentr-.087,h+.316,0,1.474,.062,.649,0xacaeab,54)
   }else if(car.aufsatz==='Leiter'){
     for(const t of [-.944,.944])box(zentr+t,h+.073,0,.081,.074,2*top,schwarz)
     for(const d of seiten)box(zentr,h+.178,d*.243,3.063,.136,.059,stahl)
     for(let j=-5;j<=5;j++)box(zentr+.262*j,h+.164,0,.055,.042,.46,chrom)
   }else if(car.akzent===1&&!kasten&&!offen&&id!==29&&id!==33)box(zentr+.077,h+.003,0,R*.59,.018,top*1.28,graphit,34)
   if(pritsche){
     const lade=(back-L)*.5
     box(lade,g+.035,0,L+back-.102,.046,w-.169,graphit)
     for(const d of seiten)box(lade,g+.157,d*(B-.127),L+back-.064,.272,.115,col,54)
     box(-L+.087,g+.157,0,.117,.272,w-.23,col,54)
     ladegut({car,box,nah})
   }
   if(id===27){
     box(-L+.046,g+.139,.28,.096,.574,.547,graphit)
   }
   if([2,5,13,14,21,22,24].includes(id))box(rb+.009,low+.027,0,.248,.057,2*top+.02,dach,54)
 }
 // Seiteneinsicht bis zum Armaturenbrett. Leere Sitze, Kopfstützen
 // und Lenkrad sitzen hinter der Verglasung, auch beim Blick von hinten.
 if(nah){
   const stoff=[0x535353,0x383d42,0x79604a,0x696562,0x454f55][car.sitz]
   const fahrer=front-(front-rf)*.67-.48
   box(mitte,g-.072,0,front-back-.08,.094,w-.176,0x25272c)
   for(const t of [fahrer,fahrer-.81]){
     if(t<back+.195||(kasten||offen||pritsche)&&t<fahrer)continue
     for(const d of seiten){
       const v=d*B*.462
       box(t,g+.039,v,.13,(low-g)*.662,.474,stoff,0,-.15)
       box(t-.04,g+(low-g)*.455,v,.14,(low-g)*.234,.259,stoff)
       box(t+.04,g+.154,v+.159*d,.025,.177,.025,stahl)
     }
   }
   box(front-.199,g+.016,0,.368,.083,w-.241,graphit)
   box(front-.32,g+.061,-B*.46,.211,.099,.356,schwarz)
   box(front-.46,g+.076,-B*.46,.131,.089,.078,schwarz)
   const lenker=(a,R)=>p(front-.498-.041*Math.sin(a),g+.089+R*Math.sin(a),-B*.46+R*Math.cos(a))
   for(let j=0;j<12;j++){
     const t=j*pi/6
     q(lenker(t,.159),lenker(t,.132),lenker(t+pi/6,.132),lenker(t+pi/6,.159),schwarz)
   }
   if(!offen)box((front-rf)*.11+rf,low-.076,0,.039,.074,.203,schwarz)
   else box(front-.157,g+.107,0,.056,.069,.179,schwarz)
 }
 // Verschiedene Frontmasken, geteilte Heckleuchten, Rückstrahler,
 // Schürzen und Plattenträger. Die Lichtfarbe ist auch bei Tag matt.
 for(const f of seiten){
   const x=f*L,y=g*.622,vorne=f===1
   const rand=oben(x)-.139
   const leuchte=vorne?licht:rot
   const klassik=stirn===3||stirn===4
   const band=stirn===5||stirn===1&&!vorne
   box(x-.051*f,sockel+.089,0,.137,.174,w-.251,schuerze,lack)
   if(!fern){
     box(x+f*.007,sockel+.035,0,.041,.071,w-.451,schwarz)
     box(x+f*.012,y,0,.03,.139,vorne?.337:.543,graphit)
     if(vorne){
       if(stirn!==5){
         const breite=stirn===2||stirn===6?.807:klassik?.61:.727
         box(x+.004,rand-.018,0,.022,.171,breite,schwarz)
         if(nah){
           if(stirn===6||stirn===3){
             for(let i=-3;i<=3;i++)box(x+.018,rand-.02,i*breite*.129,.015,.124,.026,stahl)
           }else for(let i=-1;i<=1;i++)box(x+.018,rand+.046*i,0,.016,.013,breite-.028,car.blende%2?stahl:graphit)
         }
       }
       box(x+.026,sockel+.134,0,.019,.092,w*.498,schwarz)
     }else{
       box(x-.007,rand-.019,0,.031,.038,.165,fuge)
       if(kasten||id===17)box(x-.004,.634,0,.022,.49,.018,graphit)
     }
   }
   if(band)box(x+.018*f,rand+.034,0,.025,vorne?.029:.044,w-.434,leuchte)
   for(const d of seiten){
     const v=d*(B-.343)
     if(klassik&&!fern){
       const n=nah?12:6
       for(const offset of stirn===3?[-.082,.082]:[0]){
         const radius=stirn===3?.074:.104
         const l=(t,R,H)=>p(x+f*H,rand+Math.sin(t)*R,v+offset+Math.cos(t)*R)
         for(let j=1;j<=n;j++){
           const a=j*2*pi/n,b=(j-1)*2*pi/n
           q(l(a,radius+.019,.003),l(a,radius,.023),l(b,radius,.023),l(b,radius+.019,.003),chrom)
           tri(l(a,radius,.023),l(b,radius,.023),p(x+.034*f,rand,v+offset),leuchte)
         }
       }
     }else{
       const hochkant=!vorne&&[9,10,15,16,17,18,25].includes(id)
       const H=hochkant?.265:band?.082:stirn===2?.172:.121
       const W=hochkant?.161:band?.358:.293
       const t=hochkant?d*(B-.258):v
       box(x+.01*f,rand,t,.038,H+.031,W+.032,graphit)
       box(x+.028*f,rand,t,.027,H,W,leuchte)
       if(nah){
         box(x+.046*f,rand-.009,d*(Math.abs(t)+W*.33),.012,H*.77,W*.19,vorne?orange:licht)
         box(x+.042*f,rand+H*.29,t,.014,.022,W*.87,vorne?0xfff7e4:0xf04a35)
         if(stirn===1||stirn===6)box(x+.036*f,rand-.075,d*(B-.454),.019,.122,.039,leuchte)
       }
     }
     if(nah){
       box(x+.017*f,sockel+.136,d*(B-.268),.027,.064,.148,graphit)
       box(x+.034*f,sockel+.136,d*(B-.268),.016,.038,.105,vorne?stahl:rot)
     }
   }
 }
 // Felgen als konzentrische, gestufte Ringe. Für die Nahansicht gibt
 // es offene Speichen, Stahlräder oder geschlossene Radkappen.
 function radbau(R,kreis){
   const n=fern?8:nah?20:12,art=car.felge
   const metall=art===6?graphit:art===7?0x99805b:chrom
   const kante=R*(art<2?.579:art<5?.615:.668)
   const reihe=(a,b,t,v,c)=>{
     let e=kreis(0,a,t),g=kreis(0,b,v)
     for(let j=1;j<=n;j++){
       const u=2*pi*j/n,P=kreis(u,a,t),Q=kreis(u,b,v)
       if(b>0)q(e,g,Q,P,c)
       else tri(e,kreis(0,0,v),P,c)
       e=P;g=Q
     }
   }
   reihe(R,R,-.187,0,gummi)
   reihe(R,kante,0,.017,schwarz)
   if(!nah){
     reihe(kante,0,.017,.025,metall)
     return
   }
   reihe(kante,kante*.888,.017,.026,metall)
   reihe(kante*.888,0,.024,.024,art<2?stahl:graphit)
   reihe(kante*.27,0,.052,.054,metall)
   const naben=[4,8,5,7,10,5,6,8][art]
   for(let j=0;j<naben;j++){
     const a=pi*2*j/naben,b=a+.07*(art%3-1)
     const w=art<2?.24:art===5?.139:.082
     q(kreis(a-.291,kante*.235,.046),kreis(b-w,kante*.909,.036),
       kreis(b+w,kante*.909,.036),kreis(a+.291,kante*.235,.046),metall)
   }
   reihe(kante*.118,0,.055,.055,graphit)
 }
 for(const f of seiten)for(const d of seiten){
   const i=(f===1?2:0)+(d===1?1:0)
   const x=f*A,v=d*(B-.005),y=r+car.feder[i]-.003
   const kreis=(t,R,j)=>p(x+R*Math.cos(t),y+R*Math.sin(t),v+j*d)
   radbau(r,kreis)
   if(!fern){
     const k=(a,R)=>p(x+R*Math.cos(a),r+R*Math.sin(a),d*(B-.199))
     for(let i=0;i<8;i++)tri(k(i*pi/8,lippe+.026),k((i+1)*pi/8,lippe+.026),p(x,sockel,d*(B-.199)),schwarz)
   }
 }
 if(id===27&&!fern){
   const kreis=(t,R,j)=>p(-L-.068-j,g+.187+R*Math.sin(t),.28+R*Math.cos(t))
   radbau(r,kreis)
 }
}

export function fahrzeuggruppe(T,material,autos,level){
 const blech=flaechen(T),glas=flaechen(T)
 for(const car of autos)auto(car,level,blech,glas)
 const group=new T.Group()
 const lack=blech.mesh(material(0xffffff,54)),fenster=glas.mesh(material(0xffffff,55))
 lack.name='Karosserie'
 lack.layers.enable(2)
 group.add(lack)
 if(fenster){
   fenster.name='Autoscheiben'
   group.add(fenster)
 }
 return group
}

// Kachelweise zwei Zeichenaufrufe für alle Typen zusammen. Die Türfugen,
// Speichen, Scheiben und der Innenraum entstehen erst in Gehdistanz.
export function zeichneAutos({THREE,root,ground,material}){
 const tiles=new Map()
 for(const car of fahrzeuge(ground)){
   const x=32*Math.floor(car.x/32)+16,z=32*Math.floor(car.z/32)+16,key=x*8192+z
   if(!tiles.has(key))tiles.set(key,{x,z,autos:[],stufe:0})
   tiles.get(key).autos.push(car)
 }
 let a=Infinity,b=Infinity
 function wechseln(tile,neu){
   if(tile.group){
     root.remove(tile.group)
     for(const mesh of tile.group.children)mesh.geometry.dispose()
     tile.group=null
   }
   tile.stufe=neu
   if(!neu)return
   tile.group=fahrzeuggruppe(THREE,material,tile.autos,neu)
   root.add(tile.group)
 }
 return (x,z,luft)=>{
   if(!luft&&(x-a)**2+(z-b)**2<16)return
   a=luft?Infinity:x;b=z
   for(const tile of tiles.values()){
     const d=Math.hypot(Math.max(0,Math.abs(x-tile.x)-16),Math.max(0,Math.abs(z-tile.z)-16))
     const s=tile.stufe
     const neu=luft&&!luft.boden?
       d>(s?410:300)?0:(d<84&&luft.stufe===2)||d<luft.vorlauf?2:s||1:
       d>(s?288:270)?0:d<(s===3?49:39)?3:d<(s>=2?108:93)?2:1
     if(neu===s)continue
     if(luft&&neu)luft.merken(d,()=>wechseln(tile,neu))
     else wechseln(tile,neu)
   }
 }
}

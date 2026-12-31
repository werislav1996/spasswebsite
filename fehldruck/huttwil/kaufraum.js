// Zwei freie Spielfassungen nach Huttwiler Ortsbildern. Keine vermessenen Verkaufspläne.
// https://unter-emmentaler.ch/news-details/der-neue-coop-ist-moderner-und-groesser.html
// https://unter-emmentaler.ch/news-details/heilsarmee-brocki-ein-ort-fuer-entdeckungen.html
// https://www.brocki.ch/de/filialen/huttwil/
const schwarz=0x28292c, papier=0xfff3d8, stahl=0xaeb8b4, orange=0xf7792b, rot=0xc43530
const tanne=0x365349, holz=0xb27b4a, nuss=0x70432d, honig=0xdeac6b, senf=0xe4b04a
const viertel=Math.PI/2, beide=[-1,1]

// Die Vorderseite zeigt bei Winkel null zum Eingang. Möbel, Schild und
// Kollisionsfläche halten bei allen Drehungen denselben lokalen Bezug.
function stand(r,x,d,a=0){
 const c=Math.cos(a),s=Math.sin(a)
 const X=(u,v)=>x+c*u-s*v,D=(u,v)=>d+s*u+c*v
 const form=name=>(u,y,v,w,h,t,f,m=0,b=0,rx=0,rz=0)=>r[name](X(u,v),y,D(u,v),w,h,t,f,m,a+b,rx,rz)
 const box=form('box')
 const block=(w,t)=>r.block(x,d,w,t,a)
 function schild(text,u,y,v,w,h,fg=papier,bg=schwarz){
   r.sign(text,X(u,v),y,D(u,v),w,h,fg,bg,a)
 }
 const draht=(u,y,v,U,Y,V,w,f)=>r.wire(X(u,v),y,D(u,v),X(U,V),Y,D(U,V),w,f)
 return {box,draht,ring:form('halo'),cyl:form('cyl'),ell:form('ell'),schild,block}
}

function kassenplatz({box,cyl},x,y,d){
 box(x,y+.022,d,.315,.044,.25,schwarz)
 cyl(x,y+.204,d,.074,.37,.074,stahl)
 box(x,y+.394,d,.512,.323,.075,schwarz)
 box(x,y+.395,d-.04,.462,.269,.012,0xb9d5cf)
 for(let i=0;i<3;i++)box(x-.063+i*.021,y+.48-i*.049,d-.049,.254+i*.042,.019,.008,0x43606a)
 box(x+.125,y+.311,d-.049,.153,.054,.008,tanne)
 box(x+.359,y+.098,d-.012,.151,.196,.21,schwarz)
 box(x+.359,y+.205,d-.015,.089,.034,.013,papier)
}

function schirm(r,x,d,y,h){
 r.cyl(x,(h+y)/2,d,.019,h-y,.019,schwarz)
 r.cyl(x,y,d,.143,.152,.143,schwarz)
 r.ell(x,y-.128,d,.429,.241,.429,0x323337)
 r.cyl(x,y-.207,d,.45,.116,.45,schwarz)
 r.cyl(x,y-.27,d,.385,.026,.385,0xffedba,12)
}

// Grüne Stapelharassen, angeschriebene Holzsteigen und nach Farben sortiertes Obst.
const ernte=[
 [0xd6582e,0xed8744,'3.95'],[0x7f9835,0xb7be54,'2.80'],[0xd4932d,0xe8c443,'4.20'],
 [0x9b2725,0xd74430,'2.95'],[0x405e30,0x6f984d,'3.60'],[0xf18821,0xf7b542,'4.95']
]
function markt(r,x,d,start){
 const {box,block}=stand(r,x,d)
 block(2.52,1.56)
 box(0,.072,0,2.43,.144,1.46,schwarz)
 box(0,.409,0,2.46,.566,1.485,tanne,6)
 box(0,.695,0,2.52,.083,1.56,nuss,19)
 for(const seite of beide){
   const front=stand(r,x,d,seite===1?0:Math.PI)
   for(let i=0;i<3;i++){
     const u=(i-1)*.828,n=(start+i+(seite===1?0:3))%6
     const [dunkel,hell,preis]=ernte[n]
     front.box(u,.801,-.377,.805,.161,.728,honig,19)
     front.box(u,.907,-.377,.788,.095,.697,dunkel)
     front.box(u,.94,-.736,.798,.128,.033,holz)
     front.schild(preis,u,.823,-.789,.315,.153,schwarz,senf)
     front.box(u,.43,-.746,.358,.06,.018,0x223732)
     for(let j=0;j<12;j++){
       const z=j*.74+n
       front.ell(u+(j%4-1.5)*.189,.96+.025*Math.sin(z),-.593+Math.floor(j/4)*.21,
         .185,.164+.034*Math.cos(3*z),.21,Math.sin(4*z)>0?hell:dunkel)
     }
     if(n===0)front.ell(u-.08,1.066,-.37,.18,.162,.185,hell)
   }
 }
 for(let i=0;i<4;i++)box((i-1.5)*.828,.905,0,.034,.332,1.517,holz,19)
 box(0,.932,0,2.507,.388,.043,honig,19)
}

// Farbgruppen, Füllhöhe, Lücken und Etiketten wechseln je nach Regal.
// Auf der Rückseite liegt eine zweite Warenreihe, kein gedoppeltes Schild.
const sorten=[
 [0xd0452c,0xb3282f,0xe9ae47,0x417550,0x277275],
 [0x587598,0x2b4a73,0x993b26,0xf2c973,0x8c5834],
 [0x53828c,0xe2d7b5,0x648aba,0xc34633,0x95b3a7],
 [0xca7654,0xa7422c,0x6f965d,0x88422d,0xce8532]
]
function waren(f,w,reihe,sorte,tiefe){
 const n=18,schritt=(w-.116)/n
 const y=.228+reihe*.348,farben=sorten[sorte%sorten.length]
 f.box(0,y-.031,-tiefe/2,w,.062,tiefe,stahl)
 f.box(0,y-.018,-tiefe,w,.054,.031,schwarz)
 for(let j=0;j<n;j+=2){
   const u=(j-(n-2)*.5)*schritt,k=Math.floor(j/4)+reihe*3+sorte
   const farbe=farben[k%farben.length],h=.202+.026*(k%5)
   const v=-tiefe+.051+((j+3*reihe+sorte)%13===0?.116:0)
   const einzeln=(k+j)%3!==0
   if(einzeln){
     for(const i of beide)f.box(u+i*schritt*.5,y+h/2,v+.122,schritt-.015,h,.244,farbe)
   }else f.box(u,y+h/2,v+.122,schritt*2-.016,h,.244,farbe,6)
   if(k%2===0)f.box(u,y+h*.69,v,schritt*1.877,.046,.009,papier)
   else if(!einzeln)f.box(u,y+h*.41,v,.392,.095,.009,senf)
   if(j%6===2)f.box(u,y-.018,-tiefe-.018,.114,.043,.014,k%2?papier:senf)
 }
}
function regal(r,x,d,w,sorte){
 const f=stand(r,x,d,viertel)
 f.block(w+.362,1.044)
 f.box(0,.085,0,w-.055,.17,.958,schwarz)
 f.box(0,.926,0,w,1.557,.084,0x555b58,6)
 for(const seite of beide){
   const front=stand(r,x,d,seite*viertel)
   for(let j=0;j<5;j++)waren(front,w,j,sorte+(seite>0?0:1),.504)
   const ende=stand(r,x,d+seite*(w*.5),seite===1?Math.PI:0)
   ende.box(0,.937,0,1.025,1.59,.083,holz,19)
   ende.box(0,1.509,-.059,1.018,.056,.05,orange)
   const werbung=(sorte+(seite>0?2:0))%4
   ende.schild(['AKTION','NEU','BIO','REGIONAL'][werbung],0,1.295,-.081,.997,.302,papier,[rot,schwarz,tanne,tanne][werbung])
   for(let j=0;j<3;j++){
     ende.box(0,.449+j*.236,-.093,.846,.187,.102,schwarz)
     for(let i=0;i<4;i++)ende.box((i-1.5)*.19,.47+j*.236,-.151,.165,.17,.064,sorten[j][i])
   }
 }
 f.box(0,1.74,0,w+.09,.068,1.039,0x555b58)
}

function tafel(r,x,d,text,w,y,bg=schwarz,fg=papier){
 for(const i of beide)r.wire(x+i*w*.37,y,d,x+i*w*.37,r.h,d,.021,schwarz)
 for(const a of [0,Math.PI])stand(r,x,d,a).schild(text,0,y,-.042,w,.529,fg,bg)
 r.box(x,y-.277,d,w+.03,.052,.096,orange)
}

function kasse(r,x,n){
 const f=stand(r,x,4.26)
 f.block(1.37,3.39)
 f.box(0,.091,.05,1.179,.182,3.16,schwarz)
 f.box(0,.498,.02,1.263,.685,3.257,0x635f59)
 f.box(0,.575,-1.616,1.188,.498,.035,holz,19)
 f.box(0,.884,0,1.37,.091,3.39,stahl)
 f.box(0,.795,0,1.34,.087,3.35,orange)
 f.box(-.113,.943,.791,.91,.029,1.639,schwarz)
 f.box(.566,.966,.791,.103,.096,1.749,0x545657)
 f.box(-.193,.939,-.287,.423,.021,.331,0x6e948b)
 f.box(-.193,.951,-.287,.388,.009,.017,rot,12)
 for(const i of beide){
   f.box(i*.642,.993,-.97,.083,.135,1.399,stahl)
   f.box(i*.46,.974,1.044,.039,.055,.219,orange)
 }
 f.box(0,.998,-1.655,1.357,.139,.078,schwarz)
 f.schild('coop',0,.589,-1.662,.675,.237,orange)
 kassenplatz(f,.107,.928,-.522)
 f.cyl(-.51,1.649,-.552,.069,1.444,.069,schwarz)
 f.box(-.51,2.437,-.552,.428,.5,.411,orange)
 for(const a of [0,Math.PI])stand(r,x-.51,3.708,a).schild(String(n),0,2.437,-.236,.385,.426,papier,orange)
}

function wagen(r,x){
 const f=stand(r,x,1.451)
 f.block(.677,1.15)
 for(const s of beide){
   const u=s*.277
   for(const v of beide){
     f.cyl(u,.094,v*.391,.165,.064,.165,schwarz,0,0,0,viertel)
     f.draht(u,.104,v*.391,u,.246,v*.391,.037,stahl)
   }
   f.box(0,.826,s*.439,.594,.031,.035,stahl)
   f.box(0,.211,s*.423,.563,.043,.052,stahl)
   for(let j=-2;j<=2;j++)f.box(.102*j,.659,s*.439,.015,.362,.014,stahl)
   f.draht(u,.215,.439,u,.217,-.459,.05,stahl)
   f.draht(u,.212,-.437,u,.986,-.537,.046,stahl)
   f.draht(u,.216,-.442,u,.562,.437,.052,stahl)
   for(let j=0;j<7;j++)f.box(u,.661,(j-3)*.145,.018,.368,.017,stahl)
   for(const y of [.475,.645,.827])f.box(u,y,0,.034,.036,.89,stahl)
 }
 f.box(0,.473,0,.549,.039,.88,stahl)
 f.box(0,.988,-.532,.643,.069,.062,orange)
 f.box(0,.708,-.371,.415,.263,.041,orange)
}

function koerbe(r,x,d){
 const f=stand(r,x,d)
 f.block(1.51,.646)
 f.box(0,.091,0,1.51,.182,.646,schwarz)
 for(const j of beide){
   const u=j*.364,n=j>0?9:6,h=.318+.062*n
   f.box(u,h/2+.09,0,.609,h-.18,.48,0xc55025)
   for(let i=0;i<n;i++)f.box(u,.343+i*.062,0,.653,.039,.503,orange)
   f.box(u,h,0,.565,.022,.407,schwarz)
   for(const k of beide)f.box(u,h+.019,.156*k,.608,.024,.038,stahl)
 }
}

// Durch die Kühlmöbel kann man die belegten Tablare sehen. Die
// senkrechten Griffe und das deutlich zurückgesetzte Gut erzeugen Tiefe.
function frische(r,x,d,a,w,n,titel){
 const f=stand(r,x,d,a),farben=sorten[n%4]
 f.block(w,1.249)
 f.box(0,.176,0,w,.352,1.14,schwarz,6)
 f.box(0,1.24,.361,w,2.157,.423,0x47484b)
 for(let i=0;i<4;i++){
   const y=.343+i*.433
   f.box(0,y,-.168,w,.057,.828,stahl)
   for(let j=0;j<5;j++){
     const u=w*(j-2)*.187,k=(j+i*3+n)%5,h=.199+.036*k
     f.box(u,y+.029+h/2,-.241,w*.178,h,.602,farben[k])
     if(i===1||i===2)f.box(u,y+.123,-.543,w*.121,.084,.011,papier)
   }
 }
 for(let j=-2;j<=2;j++){
   const u=j*(w-.055)/4
   f.box(u,1.236,-.532,.047,1.872,.101,schwarz)
   if(j<2)f.box(u+.092,1.187,-.612,.033,.643,.072,stahl)
 }
 f.box(0,1.241,-.56,w-.022,1.79,.021,0xa3c7ce,8)
 f.box(0,2.148,0,w,.213,1.202,schwarz)
 f.box(0,2.054,-.51,w-.07,.056,.088,0xfffad9,12)
 f.box(0,2.604,.299,w,.756,.628,n%2?honig:holz,19)
 f.schild(titel,0,2.641,-.056,Math.min(w-.228,.295*titel.length+.28),.416)
}

function truhe(r,x,d,a,n){
 const f=stand(r,x,d,a)
 f.block(4.13,1.761)
 f.box(0,.13,0,3.97,.26,1.622,schwarz)
 f.box(0,.517,0,4.071,.553,1.69,n%2?0x477381:0x5b8487)
 f.box(0,.773,0,4.101,.11,1.716,papier)
 for(const i of beide){
   f.box(0,.913,.823*i,4.13,.196,.104,stahl)
   f.box(2.009*i,.913,0,.112,.196,1.724,stahl)
   for(let j=0;j<6;j++)f.box((j-2.5)*.641,.889,.395*i,.621,.121,.676,sorten[n%4][(j+2*i+3)%5])
 }
 f.box(0,.971,0,3.976,.02,1.607,0xa2bbc1,8)
 for(let j=-1;j<=1;j++)f.box(1.028*j,.987,0,.051,.057,1.589,schwarz)
 f.box(0,1,0,4.075,.06,.048,schwarz)
}

// Hölzerne Brotregale mit einzelnen Laiben, Tablarkanten und
// aufgesetzten Tafeln wie am Schaufenster zur Bahnhofstrasse.
function backstube(r){
 const f=stand(r,-9.061,4.806,viertel)
 f.block(6.476,1.601)
 f.box(0,1.417,.549,6.469,2.834,.448,nuss,19)
 f.box(0,.304,0,6.476,.608,1.461,holz,19)
 for(let i=0;i<3;i++){
   const u=(i-1)*2.119
   f.schild(['BROT','GIPFELI','TO GO'][i],u,2.4,-.563,1.859,.385)
   for(let j=0;j<3;j++){
     const h=.661+j*.479,v=.126*j
     f.box(u,h,v-.195,2.109,.1,1.143,honig,19)
     f.box(u,h+.023,v-.774,2.114,.155,.054,0x90542e)
     f.box(u,h+.024,v-.801,.489,.084,.017,papier)
     for(let k=0;k<5;k++){
       const x=u+.393*(k-2)
       if(i===2){
         f.box(x,h+.165,v-.478,.327,.223,.506,k%2?tanne:schwarz)
         f.box(x,h+.172,v-.734,.238,.092,.015,papier)
       }else if(i===1){
         for(let l=0;l<2;l++){
           const z=v-.529+l*.285
           f.ell(x,h+.117,z,.223,.149,.189,honig)
           for(const s of beide)f.ell(x+.101*s,h+.089,z-.052,.119,.097,.201,0xe5a341,0,s*.665)
         }
       }else{
         f.ell(x,h+.131,v-.348,.331,.193,.658,k%3?0xdd9441:0xe6b75e,0,.088*(k-2))
         for(const z of [-.43,-.265])f.ell(x,h+.213,v+z,.204,.032,.06,papier,0,.36)
       }
     }
   }
   schirm(r,-7.37,4.806+u,3.096,r.h)
 }
 for(let j=0;j<4;j++)f.box((j-1.5)*2.119,1.394,-.075,.066,1.641,1.169,nuss,19)
 f.box(0,2.446,.003,6.474,.639,1.091,schwarz)
 f.box(0,2.132,-.522,6.47,.036,.126,0xffe399,12)
}

function lichtband(r,x,d,l,y){
 r.box(x,y,d,.279,.109,l,0x635f5a)
 for(const i of beide)r.wire(x,y,d+l*.41*i,x,r.h,d+l*.41*i,.027,schwarz)
 for(const i of beide)r.box(x+i*.064,y-.059,d,.078,.036,l-.15,0xfff8d9,12)
}

export function coop(r){
 // Ausgehend vom Durchgang in der vorhandenen Glasfront bleibt x=0
 // bis zur Rückwand frei. Querwege trennen Markt, Regale und Kühlung.
 for(let i=0;i<7;i++){
   const x=-7.75+i*4.25
   const ende=i===2?31.83:39.96
   r.box(x,r.h-.083,ende*.5,.135,.166,ende-.03,stahl)
   for(let j=0;j<(i===2?4:5);j++)lichtband(r,x,4+j*8,6.758,r.h-.401)
 }
 for(let j=0;j<4;j++){
   r.box(5,r.h-.066,7.698+j*8,29.975,.127,.191,stahl)
   for(const x of [-2,10])r.box(x,r.h-.057,7.058+j*8,.777,.114,.832,0x686e70,6)
 }
 // Die inneren Felder neben der Schiebetür greifen den strassenseitigen
 // Glasrahmen auf. Durch die geöffnete Tür bleibt der Blick ins Freie.
 for(const side of beide){
   const n=side<0?3:5
   const x=side*(1.239+n*1.327)
   r.box(x,1.694,.289,n*2.654,2.789,.056,schwarz)
   for(let j=0;j<n;j++){
     const u=side*(2.566+j*2.654)
     r.box(u,1.694,.325,2.558,2.673,.033,j%2?0xb9d1cd:0xc9dcd4)
     r.box(u,1.694,.352,2.545,2.654,.016,0xc9e0dd,8)
   }
   for(const y of [.923,2.596])r.box(x,y,.371,n*2.654,.066,.05,schwarz)
   r.box(x,3.465,.328,n*2.654,.754,.135,holz,19)
 }
 r.box(17.246,1.971,.331,5.483,3.374,.144,holz,19)
 r.sign('coop',17.256,2.127,.441,3.32,1.015,orange,schwarz,Math.PI)
 r.sign('BIS BALD IN HUTTWIL',-5.241,1.722,.421,4.295,.458,papier,tanne,Math.PI)
 backstube(r)
 frische(r,19.198,4.517,-viertel,5.127,1,'SANDWICHES')
 for(const x of [-5.864,-5.024,-4.184])wagen(r,x)
 koerbe(r,-2.758,1.472)
 koerbe(r,2.741,1.052)
 for(let i=0;i<4;i++)kasse(r,4.211+3.831*i,i+1)
 tafel(r,8.629,4.591,'KASSEN',2.684,3.185)
 tafel(r,15.594,4.59,'coop',2.305,3.189,schwarz,orange)
 tafel(r,-4.515,4.477,'OBST & GEMÜSE',4.124,3.082,tanne)
 for(const [i,x,d] of [[0,-4.45,5.76],[3,-4.72,10.47],[1,-4.117,15.521],[4,4.127,10.217],[2,8.945,10.217]]){
   markt(r,x,d,i)
   for(const s of beide)schirm(r,x+s*.71,d,2.837,r.h)
 }
 tafel(r,6.567,9.13,'AUS DER REGION',4.177,2.959,tanne)
 tafel(r,14.22,9.162,'AKTION',2.541,2.949,rot)
 truhe(r,14.29,10.47,0,3)
 for(const [i,titel] of ['KAFFEE','TEIGWAREN','REIS','MÜESLI','CHIPS','BISKUIT','SCHOGGI','TEE'].entries()){
   const x=4.195+i%4*3.944,d=i<4?18.388:28.46
   regal(r,x,d,6.821,i%4)
   tafel(r,x,d-3.504,titel,Math.max(1.866,titel.length*.315),2.774)
 }
 for(const [i,titel] of ['SALATE','FRISCH','GEMÜSE','FISCH','FLEISCH','CHARCUTERIE','KÄSE'].entries()){
   frische(r,-9.198,10.966+i*4.191,viertel,4.185,i,titel)
   frische(r,19.198,10.966+i*4.191,-viertel,4.185,i+1,
     ['SÄFTE','WASSER','GETRÄNKE','EISTEE','RAHM','DESSERT','GLACE'][i])
 }
 for(const x of [-9.446,19.446]){
   r.block(x,39.082,1.014,1.734)
   r.box(x,2.103,39.082,1.014,4.206,1.734,holz,19)
   r.box(x,.123,39.082,1.036,.246,1.757,schwarz)
 }
 for(const [i,titel] of ['REGIONAL','KÄSE','BUTTER','MILCH','JOGHURT','QUARK'].entries())
   frische(r,-6.582+i*4.633,39.209,0,4.627,i+2,titel)
 for(let i=0;i<3;i++){
   truhe(r,-4.412,21.394+i*6.774,viertel,i)
   truhe(r,4.127+i*5.639,35.473,0,i+1)
 }
 tafel(r,-4.412,19.277,'FRISCHE',2.498,2.947)
 tafel(r,9.816,34.677,'TIEFKÜHLKOST',4.321,2.953)
}

// Alte Mosterei. Die ausgestellten Dinge haben eigene Silhouetten
// und Masse. Auch aus den Quergassen sieht man ihre Rückseiten.
const blau=0x32759a, creme=0xead5ae, petrol=0x366565, messing=0xd9a960
const farben=[rot,senf,tanne,creme,petrol,0x8e423e,0x5493ac,0x353644,0xe37d49,0x906042]

function keramik(f,u,y,v,i,hoehe){
 const c=farben[i%farben.length],w=hoehe*(i%2?.596:.846)
 f.cyl(u,y+.09*hoehe,v,w*.648,.18*hoehe,w*.648,c)
 f.ell(u,y+.389*hoehe,v,w,.649*hoehe,w,c)
 f.cyl(u,y+.74*hoehe,v,w*.536,.458*hoehe,w*.536,c)
 f.cyl(u,y+.945*hoehe,v,w*.67,.092*hoehe,w*.67,creme)
 f.cyl(u,y+.992*hoehe,v,w*.429,.018*hoehe,w*.429,schwarz)
}

function blumen(f,u,y,v){
 keramik(f,u,y,v,4,.378)
 for(let i=0;i<5;i++){
   const a=i*2.514,X=u+.156*Math.cos(a),V=v+.12*Math.sin(a),h=y+.85-.056*(i%3)
   f.draht(u,y+.324,v,X,h,V,.011,tanne)
   f.ell(X,h,V,.142,.146,.063,senf,0,.231*i)
   f.ell(X,h,V-.026,.074,.076,.042,nuss)
 }
}

function kommode(f,w=1.95){
 f.block(w,.852)
 for(const s of beide)for(const z of beide)
   f.box(s*(w/2-.1),.084,.304*z,.117,.168,.11,nuss,19)
 f.box(0,.594,0,w-.079,.879,.749,nuss,19)
 f.box(0,1.023,0,w,.103,.836,holz,19)
 f.box(0,.163,0,w-.022,.077,.797,holz,19)
 for(let i=0;i<3;i++){
   const h=.326+.253*i
   f.box(0,h,-.393,w-.176,.23,.072,holz,19)
   f.box(0,h,-.433,w-.274,.164,.018,0xa46a3c)
   for(const side of beide)f.ell(side*w*.285,h,-.469,.117,.062,.078,messing)
 }
}

function radio(r){
 const f=stand(r,-3.58,3.602,.19)
 kommode(f)
 f.box(-.28,1.352,-.031,.997,.557,.428,0x743f29,19)
 f.box(-.28,1.365,-.253,.921,.448,.057,messing)
 f.box(-.28,1.437,-.288,.888,.276,.024,0xdcc6a1,6)
 for(let i=-7;i<=7;i++)f.box(-.28+i*.057,1.437,-.303,.011,.263,.008,0x9b7447)
 f.box(-.28,1.218,-.298,.526,.112,.022,schwarz)
 for(let j=-7;j<=7;j++)f.box(-.28+j*.032,1.226,-.314,.009,j%3?.034:.063,.014,papier)
 f.box(-.173,1.211,-.32,.019,.082,.011,rot)
 for(const u of [-.647,.087]){
   f.ell(u,1.222,-.342,.142,.142,.096,schwarz)
   f.ell(u,1.222,-.386,.091,.092,.028,creme)
 }
 blumen(f,.552,1.075,.056)
 f.schild('Fr. 45.–',.352,.925,-.471,.345,.149,schwarz,papier)
}

function truheAlt(f,u,y,v,w,c){
 f.box(u,y+.197,v,w,.394,.599,c,19)
 f.box(u,y+.327,v,w+.025,.042,.625,schwarz)
 for(const i of beide){
   f.box(u+w*.32*i,y+.203,v,.055,.406,.631,nuss)
   f.box(u+w*.32*i,y+.318,v-.322,.088,.105,.026,messing)
 }
 f.box(u,y+.219,v-.32,.214,.044,.063,schwarz)
}

function polster(r,x,d,a,c,b=2){
 const f=stand(r,x,d,a),w=b*.761+.42
 f.block(w,1.062)
 for(const u of beide)for(const v of beide)
   f.box(u*(w*.5-.138),.099,.388*v,.091,.198,.091,nuss)
 f.box(0,.267,0,w,.251,.976,c)
 f.box(0,.61,.37,w,.711,.234,c)
 for(const s of beide){
   f.box(s*(w/2-.109),.542,-.045,.22,.317,.92,c)
   f.ell(s*(w/2-.109),.678,-.044,.238,.181,.924,c)
 }
 for(let i=0;i<b;i++){
   const u=(i-(b-1)/2)*.761
   f.box(u,.443,-.146,.743,.176,.739,c)
   f.box(u,.796,.187,.747,.592,.233,c,0,0,.131)
   f.ell(u,.807,.052,.053,.051,.027,creme)
 }
 f.box(.5-w/2,.754,-.119,.409,.44,.23,c===blau?0x619fbb:senf,0,.049,.248,.17)
}

function teppich(r,x,d,w,t,c){
 r.box(x,.01,d,w,.02,t,c)
 for(const i of beide){
   r.box(x+(w/2-.212)*i,.023,d,.044,.009,t-.433,creme)
   r.box(x,.023,d+(t/2-.22)*i,w-.38,.01,.061,creme)
   for(let j=0;j<11;j++)
     r.box(x+(.079*w)*(j-5),.024,d+i*(t/2-.452),.167,.016,.167,honig,0,.785)
 }
}

function beine(f,w,h,t,farbe){
 for(const s of beide)for(const v of beide)f.box(s*(w*.5-.118),h*.5,(t*.5-.124)*v,.094,h,.094,farbe,19)
 f.box(0,h,0,w,.099,t,farbe,19)
}

function leuchte(r,x,d,fuss,c){
 const f=stand(r,x,d)
 f.block(.585,.585)
 f.cyl(0,.052,0,.479,.104,.479,nuss)
 f.cyl(0,fuss/2,0,.063,fuss,.063,messing)
 f.ell(0,fuss-.155,0,.213,.361,.213,nuss)
 f.cyl(0,fuss+.176,0,.561,.411,.561,c)
 for(const i of [fuss-.036,fuss+.387])f.cyl(0,i,0,.577,.032,.577,messing)
 f.cyl(0,fuss-.063,0,.5,.021,.5,0xffdfac,12)
 f.ell(0,fuss+.418,0,.086,.11,.086,messing)
}

// Ein farbiger Holzschnitt in mehreren Ebenen vor der Wand.
function bild(r,x,d,a,y,breite,i){
 const f=stand(r,x,d,a),q=breite
 f.box(0,y,0,q,.729*q,.094,nuss,19)
 f.box(0,y,-.051,.94*q,.671*q,.026,messing)
 f.box(0,y,-.07,.918*q,.648*q,.019,papier)
 f.box(0,y,-.083,.817*q,.557*q,.017,i%2?0x9dc1c6:0xffce8a)
 f.ell((i%2?.217:-.207)*q,y+.151*q,-.096,.157*q,.157*q,.021,i%2?papier:0xd35036)
 for(let j=0;j<3;j++){
   const u=(j-1)*.214*q
   f.ell(u,y-(.101+.057*Math.sin(i+2*j))*q,-.108-j*.008,.362*q,.213*q,.018,j===0?0x426471:j===1?0x77928d:tanne)
 }
 f.box(0,y-.203*q,-.157,.817*q,.154*q,.041,i%2?0x4b8595:tanne)
 for(let j=0;j<3;j++)f.box((j-1)*.22*q,y-(.175+.037*(j%2))*q,-.181,.186*q,.011*q,.009,honig)
 f.box(.167*q,y-.109*q,-.181,.112*q,.081*q,.029,papier)
 f.box(.167*q,y-.058*q,-.181,.149*q,.025*q,.044,rot)
 f.box(.156*q,y-.124*q,-.198,.023*q,.053*q,.018,nuss)
}

function schrank(r,x,d,a,farbe,uhr=false){
 const f=stand(r,x,d,a),w=uhr?.768:1.876
 f.block(w,.83)
 f.box(0,.087,0,w-.074,.174,.751,nuss,19)
 f.box(0,1.176,0,w-.151,2.064,.69,farbe,19)
 f.box(0,2.201,0,w,.176,.816,nuss,19)
 f.box(0,2.331,0,w-.118,.094,.756,farbe,19)
 if(uhr){
   f.box(0,1.005,-.366,.485,1.361,.063,schwarz)
   f.box(0,1.052,-.401,.021,1.229,.031,messing)
   f.ell(0,.601,-.437,.282,.282,.065,messing)
   f.box(0,1.001,-.471,.465,1.326,.01,stahl,8)
   f.ell(0,1.884,-.388,.528,.528,.107,papier)
   f.ring(0,1.884,-.415,.563,.563,.528,messing)
   for(let i=0;i<12;i++){
     const b=i*Math.PI/6
     f.box(.197*Math.sin(b),1.884+.197*Math.cos(b),-.443,.016,.043,.015,schwarz,0,0,0,-b)
   }
   f.draht(0,1.884,-.464,-.128,1.952,-.464,.022,schwarz)
   f.draht(0,1.884,-.464,.092,2.047,-.464,.017,schwarz)
 }else{
   for(const s of beide){
     f.box(s*.411,1.166,-.369,.801,1.887,.079,nuss,19)
     for(const y of [.697,1.635])f.box(s*.411,y,-.406,.717,.838,.052,farbe,19)
     f.ell(.096*s,1.163,-.443,.067,.085,.078,messing)
   }
 }
}

function buecher(r,x,d,a,n){
 const f=stand(r,x,d,a)
 f.block(2.045,.521)
 f.box(0,1.027,.204,1.973,2.054,.097,nuss,19)
 for(const i of beide)f.box(i*.991,1.032,0,.063,2.064,.505,holz,19)
 for(let j=0;j<6;j++){
   const y=.092+j*.385
   f.box(0,y,0,2.043,.063,.517,holz,19)
   if(j===5)break
   for(let k=0;k<16;k++){
     const u=(k-7.5)*.115,h=.223+.086*(.5+.5*Math.sin(5.3*k+2*j+n)),v=-.026+Math.sin(3.44*k+j)*.03
     if((k+9*j+n)%32===0)continue
     f.box(u,y+.032+h/2,v,.11,h,.303,farben[(k+3*j+n)%10])
     if(k%4!==0)f.box(u,y+.053+h*.6,v-.156,.074,k%2?.028:.056,.012,k%3?creme:schwarz)
   }
 }
}

function geschirr(r,x,d,a,n){
 const f=stand(r,x,d,a)
 f.block(2.249,.642)
 for(const i of beide)for(const j of beide)f.box(i*1.068,.921,.271*j,.059,1.842,.059,schwarz)
 for(let j=0;j<4;j++){
   const y=.155+j*.536
   f.box(0,y,0,2.243,.061,.642,holz,19)
   for(let k=0;k<6;k++){
     const u=(k-2.5)*.344,i=(j*119+k+17*n)%10,v=-.09+.098*(i%2)
     if(i>4)keramik(f,u,y+.031,v,i,.259+.033*(i%5))
     else if(i<3){
       for(let l=0;l<i+3;l++)f.cyl(u,y+.056+l*.057,v,.301,.05,.301,l%3?creme:petrol)
     }else{
       f.cyl(u,y+.128,v,.19,.192,.19,farben[i+2])
       f.cyl(u,y+.228,v,.178,.019,.178,papier)
       f.ring(u+.107,y+.14,v,.122,.134,.247,creme)
     }
   }
 }
}

function textilien(r,x,d,a,n){
 const f=stand(r,x,d,a)
 f.block(3.068,.889)
 for(const s of beide){
   f.box(s*1.482,.147,0,.068,.101,.816,stahl)
   for(const v of beide)f.ell(s*1.482,.079,.359*v,.102,.154,.142,schwarz)
   f.cyl(s*1.482,.967,0,.062,1.711,.062,stahl)
 }
 f.draht(-1.517,1.783,0,1.517,1.783,0,.068,stahl)
 for(let j=0;j<16;j++){
   const u=(j-7.5)*.169,h=.641+.337*(.5+.5*Math.sin(n+1.36*j)),i=(j*7+n)%10,c=farben[i]
   f.draht(u,1.794,0,u,1.619,0,.021,stahl)
   for(const s of beide){
     f.draht(u,1.651,0,u,1.503,.294*s,.026,holz)
     f.box(u,1.33,s*.287,.111,.407,.163,c,0,0,s*.329)
   }
   f.box(u,1.543-h/2,0,.131,h,.518,c)
   if(i%3===0)f.box(u,1.573-h,0,.134,.068,.529,creme)
 }
}

function esstisch(r,x,d){
 const f=stand(r,x,d)
 f.block(3.267,1.529)
 beine(f,3.267,.762,1.529,honig)
 blumen(f,0,.812,0)
 for(const s of beide)for(let j=-1;j<=1;j++){
   const stuhl=stand(r,x+j*1.175,d+s*1.095,s>0?0:Math.PI)
   stuhl.block(.594,.601)
   beine(stuhl,.594,.445,.591,nuss)
   stuhl.box(0,.49,-.034,.531,.085,.493,rot)
   for(const t of beide)stuhl.box(t*.233,.756,.227,.062,.705,.059,nuss)
   stuhl.box(0,.936,.216,.581,.295,.068,holz,19)
   f.cyl(j*1.175,.831,.457*s,.392,.04,.392,creme)
   f.cyl(j*1.175,.851,.457*s,.325,.019,.325,petrol)
   f.cyl(j*1.175,.867,.457*s,.296,.024,.296,papier)
   f.cyl(j*1.175+.268,.908,.331*s,.103,.192,.103,0xc6dad6,8)
 }
}

function stereo(r,x,d,a){
 const f=stand(r,x,d,a)
 kommode(f,2.4)
 for(const s of beide){
   f.box(s*.887,1.565,0,.456,.976,.524,schwarz)
   f.box(s*.887,1.562,-.266,.405,.936,.031,0x594035)
   for(const [y,w] of [[1.351,.352],[1.796,.241]]){
     f.ell(s*.887,y,-.29,w,w,.112,schwarz)
     f.ring(s*.887,y,-.312,w,w,.273,stahl)
     f.ell(s*.887,y,-.343,w*.435,w*.435,.053,0x4d5861)
   }
 }
 f.box(0,1.219,0,1.185,.293,.622,schwarz)
 f.box(0,1.222,-.319,1.126,.238,.033,stahl)
 for(let j=-4;j<=4;j++)f.ell(.112*j,1.198,-.347,.058,.057,.058,schwarz)
 f.cyl(-.181,1.388,0,.534,.043,.534,schwarz)
 f.cyl(-.181,1.413,0,.187,.015,.187,rot)
 f.draht(.301,1.435,.17,.053,1.435,-.156,.026,papier)
 f.box(.292,1.4,.165,.197,.068,.143,stahl)
}

function antik(r,x,d,a,n){
 const f=stand(r,x,d,a)
 f.block(2.646,1.277)
 beine(f,2.646,.828,1.277,nuss)
 truheAlt(f,-.579,.878,.148,1.146,n%2?0x99593a:petrol)
 truheAlt(f,-.473,1.282,.149,.88,n%2?tanne:holz)
 for(let i=0;i<3;i++){
   const h=.33+.145*i
   keramik(f,.399+.337*i,.878,.223*(i%2?1:-1),n+3*i,h)
 }
}

function salon(r,x,d,c){
 teppich(r,x,d,5.32,3.81,c===blau?0x9a493a:0x2f5555)
 polster(r,x,d+1.143,0,c,3)
 polster(r,x-1.918,d-.706,1.055,c,1)
 polster(r,x+1.901,d-.556,-1.317,c,1)
 leuchte(r,x-2.403,d+1.348,1.416,creme)
 const tisch=stand(r,x,d-.609)
 tisch.block(1.715,.965)
 beine(tisch,1.715,.444,.965,c===blau?holz:nuss)
 blumen(tisch,.319,.494,-.032)
 for(let j=0;j<3;j++){
   const a=.181*j,u=-.433+j*.023
   tisch.box(u,.529+.064*j,0,.397,.071,.315,farben[j+1],0,a)
   tisch.box(u,.526+.064*j,0,.406,.04,.302,papier,0,a)
 }
}

// Drei Fundstücke auf den hinteren Kommoden, aus der Nähe mit
// Tasten, Spulen und Skala lesbar.
function fundstueck(f,i){
 if(i===0){
   f.box(0,1.144,0,.994,.146,.518,nuss,19)
   f.box(.287,1.451,0,.206,.512,.181,schwarz)
   f.box(.006,1.702,0,.734,.136,.171,schwarz)
   f.box(-.289,1.638,0,.166,.255,.199,schwarz)
   f.box(-.288,1.354,0,.019,.287,.021,stahl)
   f.box(-.297,1.221,0,.241,.022,.157,stahl)
   f.ring(.469,1.615,0,.296,.296,.485,schwarz,0,viertel)
   f.draht(.298,1.615,0,.478,1.615,0,.057,messing)
   f.box(.039,1.671,-.089,.325,.057,.018,messing)
   for(let j=0;j<4;j++){
     const u=-.926+.109*j
     f.cyl(u,1.163,0,.092,.178,.092,farben[j])
     for(const y of [1.084,1.252])f.cyl(u,y,0,.106,.019,.106,honig)
   }
 }else if(i===1){
   f.box(0,1.519,0,1.436,.883,.574,nuss,19)
   f.box(-.145,1.516,-.303,1.062,.784,.101,schwarz)
   f.box(-.145,1.517,-.357,.992,.712,.021,0x658285)
   f.ell(-.145,1.518,-.357,.978,.692,.074,0x809696)
   f.box(.563,1.746,-.298,.191,.294,.035,holz,6)
   for(const y of [1.287,1.469]){
     f.ell(.557,y,-.315,.149,.149,.111,schwarz)
     f.box(.557,y,-.373,.028,.118,.027,creme,0,0,0,.34)
   }
   for(const s of beide)f.draht(0,1.959,0,.424*s,2.301,0,.017,schwarz)
 }else{
   f.box(0,1.143,0,.783,.137,.58,petrol)
   f.box(0,1.291,.145,.739,.298,.274,petrol)
   f.cyl(0,1.447,.129,.122,.848,.122,schwarz,0,0,0,viertel)
   f.box(0,1.623,.154,.515,.337,.013,papier)
   for(let j=0;j<4;j++)f.box(-.031,1.716-j*.042,.141,.365-j*.027,.009,.013,schwarz)
   for(let j=0;j<3;j++)for(let k=0;k<10;k++)
     f.cyl((k-4.5)*.062,1.223+j*.018,-.195+j*.065,.052,.059,.052,creme)
   f.box(0,1.227,-.259,.303,.032,.047,schwarz)
 }
 f.schild(['NÄHMASCHINE','TV','SCHREIBMASCHINE'][i],0,.891,-.468,i===1?.29:1.093,.146,schwarz,papier)
}

function waesche(r){
 const f=stand(r,9.449,11.614)
 f.block(2.846,1.132)
 beine(f,2.846,.813,1.132,honig)
 for(let j=0;j<5;j++){
   const u=(j-2)*.536
   for(let k=0;k<3+(j%3);k++){
     const c=farben[(3*j+k)%10],h=.918+k*.098
     f.box(u,h,-.102,.513,.101,.551,c)
     f.cyl(u,h,-.375,.099,.513,.099,c,0,0,0,viertel)
     f.box(u-.113,h,-.107,.069,.108,.615,creme)
   }
 }
}

function kasseAlt(r){
 const f=stand(r,4.545,3.33,0)
 f.block(4.267,1.068)
 f.box(0,.479,0,4.165,.958,1.023,nuss,19)
 for(let i=0;i<21;i++)f.box(.193*(i-10),.499,-.507,.177,.914,.044,i%3?holz:0xbb8552,19)
 f.box(0,.994,0,4.267,.124,1.068,honig,19)
 f.schild('brocki.ch',0,.567,-.559,1.969,.475,papier,rot)
 kassenplatz(f,-.681,1.056,0)
 f.box(.631,1.337,.114,.05,.56,.057,nuss)
 f.schild('KASSE',.631,1.631,.057,.954,.283,papier,rot)
 blumen(f,1.659,1.056,.077)
}

function mosterei(r){
 // Durchlaufende Binder, Querbalken, Neonlicht und gelbe Bodenlinien.
 for(let i=0;i<6;i++){
   const x=-8.5+i*4
   if(i===3){
     r.box(x,r.h-.129,2.707,.163,.258,5.373,holz,19)
     r.box(x,r.h-.129,20.375,.163,.258,19.21,holz,19)
   }else r.box(x,r.h-.129,15,.163,.258,29.948,holz,19)
 }
 for(let j=0;j<8;j++){
   const d=1.944+3.694*j
   if(j===1||j===2){
     r.box(-3.733,r.h-.184,d,12.487,.368,.244,nuss,19)
     r.box(9.42,r.h-.184,d,7.10,.368,.244,nuss,19)
   }else r.box(1.5,r.h-.184,d,22.953,.368,.244,nuss,19)
   for(let i=0;i<5;i++){
     const x=-6.503+4*i
     if(j!==7&&!(i===3&&(j===1||j===2)))lichtband(r,x,d+1.83,2.413,r.h-.409)
   }
 }
 for(const x of [-2.187,7.563])for(const d of [5.638,13.026,20.414,27.802]){
   r.block(x,d,.288,.297)
   r.box(x,1.44,d,.288,2.88,.297,holz,19)
   r.box(x,.149,d,.316,.298,.328,0x645f59)
   r.box(x,r.h-.449,d,.763,.169,.351,nuss,19)
   for(const s of beide)r.wire(x+s*.061,2.168,d,x+s*.826,2.889,d,.112,holz,'box',19)
 }
 for(const i of beide){
   r.box(i*1.566,.009,14.274,.077,.018,26.577,0xeebe32)
   for(const d of [5.63,13.021,20.405,27.965])
     r.box(i*5.149,.007,d,7.126,.014,.074,0xeebe32)
 }
}

export function brocki(r){
 mosterei(r)
 kasseAlt(r)
 radio(r)
 // Der erste Blick fällt auf Kommode und Radio, dahinter Polster,
 // Konfektion und Hausrat. Ein freier Umgang trennt die Möbelgruppen.
 const bank=stand(r,-6.843,3.474,-.187)
 bank.block(1.703,.76)
 truheAlt(bank,.104,0,0,1.41,tanne)
 truheAlt(bank,-.07,.404,.01,1.306,holz)
 truheAlt(bank,.019,.808,0,1.193,nuss)
 salon(r,-5.344,9.129,blau)
 textilien(r,9.329,8.858,viertel,3)
 waesche(r)
 antik(r,9.313,3.528,.06,1)
 geschirr(r,-4.557,14.091,.03,4)
 stereo(r,-7.515,13.988,0)
 esstisch(r,-5.373,17.858)
 antik(r,4.698,14.156,0,6)
 salon(r,6.333,17.88,0x9f513c)
 textilien(r,9.715,13.681,0,7)
 stereo(r,4.777,22.391,-.14)
 esstisch(r,9.463,23.639)
 antik(r,-6.433,22.371,.097,3)
 textilien(r,-3.187,23.723,viertel,8)
 geschirr(r,4.431,26.369,.103,2)
 antik(r,-5.445,26.219,0,7)
 // An den Längswänden einstige Wohnstuben und Bücher.
 for(const [x,a] of [[-9.447,viertel],[12.447,-viertel]]){
   schrank(r,x,2.312,a,holz)
   schrank(r,x,3.735,a,nuss,true)
   buecher(r,x,5.205,a,x<0?4:7)
   bild(r,x+(x<0?-.413:.413),8.917,a,1.589,2.755,x<0?1:2)
   schrank(r,x,11.841,a,nuss)
   geschirr(r,x,14.254,a,x<0?9:3)
   bild(r,x+(x<0?-.413:.413),17.898,a,1.604,2.799,x<0?4:5)
   buecher(r,x,21.129,a,x<0?0:9)
   schrank(r,x,23.293,a,holz)
   schrank(r,x,25.385,a,nuss)
   buecher(r,x,27.595,a,x<0?6:8)
 }
 for(let i=0;i<3;i++){
   const x=-2.94+3.441*i
   if(i!==1)bild(r,x,29.856,0,2.246,1.571,i)
   else stand(r,x,29.997).schild('brocki.ch',0,2.693,-.063,2.495,.463,papier,rot)
   const f=stand(r,x,29.277)
   kommode(f,2.485)
   fundstueck(f,i)
 }
 for(const x of [-8.786,-5.946,6.471,8.581,10.693])schrank(r,x,29.383,0,x<0?holz:nuss)
 for(const [x,d,text] of [[9.544,5.632,'MODE'],[-5.531,5.632,'MÖBEL'],[-5.498,13.04,'HAUSRAT'],[5.022,20.413,'FUNDSTÜCKE']]){
   for(const u of beide)r.wire(x+u*.828,2.564,d,x+u*.828,2.976,d,.023,schwarz)
   for(const a of [0,Math.PI])stand(r,x,d,a).schild(text,0,2.461,-.042,2.183,.355,papier,rot)
 }
}

// Unter dem niedrigen Dach der alten Mosterei bleibt die Ausstellung
// auf das Mittelschiff beschränkt. Eine betagte Modellbahn steht auf Böcken.
function modellbahn(r,x,d){
 const f=stand(r,x,d)
 f.block(4.78,2.208)
 beine(f,4.774,.928,2.208,nuss)
 f.box(0,.996,0,4.704,.046,2.135,0x7e904f)
 f.schild('MODELLBAHN   ·   H0',0,.924,-1.128,1.402,.181,papier,rot)
 for(const s of beide){
   for(const k of beide){
     const v=.807+.056*k
     f.draht(-1.357,1.048,s*v,1.357,1.048,s*v,.021,stahl)
     for(let j=0;j<16;j++){
       const a=j*Math.PI/16
       f.draht(s*(1.357+v*Math.sin(a)),1.048,v*Math.cos(a),
         s*(1.357+v*Math.sin(a+Math.PI/16)),1.048,v*Math.cos(a+Math.PI/16),.021,stahl)
     }
   }
   for(let j=-9;j<=9;j++)f.box(j*.143,1.031,.807*s,.039,.029,.207,nuss)
   for(let j=0;j<17;j++)f.box(s*(1.357+.807*Math.sin(j*Math.PI/16)),1.031,.807*Math.cos(j*Math.PI/16),
     .042,.029,.209,nuss,0,-j*s*Math.PI/16)
 }
 for(let i=0;i<4;i++){
   const u=-.994+i*.636
   f.box(u,1.132,-.807,.604,.064,.189,schwarz)
   for(const s of beide)for(const j of beide)f.ell(u+.203*s,1.103,-.807+.089*j,.092,.092,.04,schwarz)
   if(i){
     f.box(u,1.242,-.807,.589,.164,.186,i===2?petrol:rot)
     f.box(u,1.344,-.807,.609,.052,.209,creme)
     for(let j=-2;j<=2;j++)f.box(u+j*.102,1.261,-.807,.074,.074,.193,schwarz)
   }else{
     f.box(u+.163,1.259,-.807,.217,.204,.203,tanne)
     f.box(u+.163,1.375,-.807,.234,.038,.227,schwarz)
     f.cyl(u-.119,1.228,-.807,.157,.387,.157,schwarz,0,0,0,viertel)
     f.cyl(u-.221,1.353,-.807,.064,.145,.064,schwarz)
     f.box(u+.163,1.287,-.807,.119,.083,.21,creme)
   }
 }
 f.box(0,1.044,.014,2.188,.059,.962,stahl)
 f.box(0,1.344,.154,1.207,.546,.596,creme)
 for(const s of beide){
   f.box(0,1.712,.154+s*.172,1.377,.074,.441,0x8b402c,0,0,.563*s)
   f.box(s*.412,1.328,-.149,.185,.236,.042,petrol)
   f.box(0,1.286,.154+s*.306,.213,.411,.042,nuss)
 }
 f.schild('HUTTWIL',0,1.563,-.181,.718,.119,papier,0x29446c)
 for(let i=0;i<10;i++){
   const u=(1.141+.15*(i%5))*(i<5?-1:1),v=(i%3-1)*.246,h=.337+.077*(i%4)
   f.cyl(u,1.167,v,.053,.309,.053,nuss)
   f.ell(u,1.194+.36*h,v,.192,h,.186,i%2?tanne:0x51724a)
 }
}

export function brockiOben(r){
 for(const x of [-6.65,-2.39,1.437,7.298])lichtband(r,x,6.945,6.814,2.739)
 for(const x of [-7.095,-4.766])buecher(r,x,3.19,Math.PI,x<-5?1:3)
 for(let i=0;i<3;i++)bild(r,-2.327+i*1.59,2.936,Math.PI,1.749,1.355,i)
 schrank(r,-7.937,5.048,viertel,holz,true)
 geschirr(r,-8.039,7.171,viertel,2)
 leuchte(r,-7.941,9.042,1.579,0xecc582)
 schrank(r,-6.858,10.364,0,holz)
 schrank(r,-5.343,10.364,0,petrol,true)
 polster(r,-6.199,6.672,viertel,petrol,1)
 teppich(r,-5.901,6.731,2.385,3.632,0x913d31)
 modellbahn(r,-2.384,6.641)
 stereo(r,-2.962,10.34,0)
 geschirr(r,.681,10.473,0,1)
 textilien(r,8.453,8.399,-viertel,3)
 schrank(r,8.444,5.523,-viertel,nuss)
 bild(r,6.311,2.947,Math.PI,1.658,2.128,0)
 r.sign('SAMMLERSTÜCKE',3.179,1.741,2.946,2.633,.353,papier,rot,Math.PI)
}

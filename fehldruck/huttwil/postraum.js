// Postzäntrum, Bahnhofstrasse 5. Die Läden und Motive stammen aus
// Ortsaufnahmen, die Verbindungen und Raumgrössen sind frei entworfen.
// x läuft vom Eingang aus nach rechts, d nach hinten ins Haus.
const wein=0x752e3d,rot=0x9f3240,dunkel=0x4d2831,anthrazit=0x333437,stahl=0xa8aaa1
const papier=0xfff5dd,licht=0xffefc1,gelb=0xffcf23,glas=0x94c5cd,eiche=0xb58050,nuss=0x674230
const beide=[-1,1],seite=Math.PI/2

// Lokale Ladenachse u, Abstand v von der Rückwand zum Betrachter.
function front(r,x,d,a=0){
 const c=Math.cos(a),s=Math.sin(a)
 const X=(u,v)=>x+c*u+s*v,D=(u,v)=>d+s*u-c*v
 const form=f=>(u,y,v,w,h,t,col,m=0,b=0,rx=0,rz=0)=>
   r[f](X(u,v),y,D(u,v),w,h,t,col,m,a+b,rx,rz)
 const block=(u,v,w,t)=>r.block(X(u,v),D(u,v),w,t,a)
 const sign=(text,u,y,v,w,h,fg,bg)=>r.sign(text,X(u,v),y,D(u,v),w,h,fg,bg,a)
 const wire=(u,y,v,U,Y,V,t,col)=>r.wire(X(u,v),y,D(u,v),X(U,V),Y,D(U,V),t,col)
 return {box:form('box'),cyl:form('cyl'),ell:form('ell'),block,sign,wire}
}

// Helle Fächer mit weinroten Stegen, gelber Einwurf, beleuchtete Vitrine,
// Metallverkleidung und Schreibablage nach der Aufnahme des Vorraums.
// https://immomax.ch/de/listing/schaufenster-beim-postgebaude-in-huttwil-43dc5d4a4d
function vorraum(r){
 const {box,block,sign,ell}=front(r,4.49,3.74,-seite)
 box(-3.08,1.99,-.12,2.63,3.98,.25,papier)
 block(-3.08,-.12,2.63,.25)
 box(-.86,1.14,.1,5.35,2.28,.194,dunkel)
 block(-.86,.13,5.35,.26)
 for(let i=0;i<10;i++){
   const u=-3.27+.428*i
   for(let j=0;j<12;j++){
     if(i===9&&j>=5&&j<=8)continue
     const y=.177+.172*j+(j>5?.047:0)
     box(u,y,.225,.414,.165,.057,(i+j)%4?0xdfca96:0xe4d19e)
     box(u+.117,y,.26,.023,.024,.014,anthrazit)
     if((i+j)%3)box(u-.087,y,.26,.101,.038,.014,papier)
   }
 }
 box(.58,1.326,.28,.391,.674,.163,gelb)
 box(.58,1.484,.369,.29,.068,.028,nuss)
 box(.58,1.526,.391,.323,.034,.083,gelb)
 sign('DIE POST',.58,1.224,.375,.29,.091,anthrazit,gelb)
 box(1.296,.624,.222,.966,1.142,.07,0xe7d8ae)
 box(1.296,1.725,.213,.94,1.031,.03,0xd6b381)
 box(1.296,2.199,.284,.923,.044,.173,licht,12)
 for(let k=0;k<2;k++){
   const y=1.223+k*.469
   box(1.296,y,.296,.921,.039,.19,stahl)
   for(let j=0;j<5;j++){
     const x=.96+j*.165
     const h=.135+.036*((k+j*3)%4)
     box(x,y+.02+h/2,.294,.117,h,.123,[wein,eiche,0x62816a,papier][(k+j)%4])
     ell(x,y+.046+h,.295,.09,.082,.082,licht)
   }
 }
 box(1.296,1.718,.398,.938,1.014,.019,glas,8)
 box(2.56,.18,.045,1.42,.36,.085,stahl,6)
 box(2.55,1.289,.077,.946,1.043,.2,stahl,6)
 box(2.55,1.27,.173,.819,.827,.091,anthrazit)
 box(2.51,1.312,.23,.516,.361,.048,0x49819a,34)
 box(2.55,1.596,.227,.738,.029,.042,0xadffe2,12)
 sign('PostFinance',2.55,1.854,.209,.865,.171,anthrazit,gelb)
 box(2.55,.643,.236,1.137,.075,.506,anthrazit)
 block(2.55,.245,1.137,.488)
}

// Durchgänge bleiben vom Boden bis zum Sturz vollständig frei. Auf der
// Gegenseite ist dieselbe Öffnung sichtbar, auch an der Ladenrückseite.
function schaufenster(f,w,name,fg,bg,tor=2.52){
 const {box,block,sign}=f
 const halb=(w-tor)/2
 box(0,3.315,0,w,1.47,.175,papier)
 box(0,3.012,.061,w,.752,.162,bg)
 box(0,3.425,.067,w,.065,.229,wein)
 box(0,2.61,.062,w,.088,.285,dunkel)
 box(0,2.562,.133,w-.133,.033,.085,licht,12)
 if(name)sign(name,0,3.015,.153,Math.min(w-.56,name.length*.303),.454,fg,bg)
 for(const z of beide){
   const u=z*(w+tor)/4
   block(u,0,halb,.214)
   box(u,.132,0,halb,.264,.174,wein)
   box(u,1.422,0,halb-.043,2.325,.032,glas,8)
   box(u,1.023,0,halb-.039,.046,.052,papier)
   for(const j of [0,.5,1])
     box(z*(tor/2+.048+(halb-.096)*j),1.412,0,.095,2.36,.117,wein)
   box(z*(tor/2+.073),1.29,.078,.044,2.58,.079,stahl)
 }
}

function trennwand(r,x,d,w,t){
 r.box(x,2.025,d,w,4.05,t,0xe7dac3)
 r.box(x,.096,d,w+.032,.192,t+.032,wein)
 r.block(x,d,w+.032,t+.032)
}

function gruen(r,x,d){
 r.block(x,d,.61,.61)
 r.cyl(x,.31,d,.59,.62,.59,0xb55d41)
 r.cyl(x,.573,d,.66,.122,.66,0xcb714c)
 r.cyl(x,.633,d,.585,.03,.585,nuss)
 for(let j=0;j<8;j++){
   const a=j*2.4,h=.733+.145*(j%4),q=.13+.05*(j%3)
   const X=x+Math.sin(a)*q,D=d-Math.cos(a)*q
   r.wire(x,.604,d,X,.67+h*.58,D,.024,0x4e5c35)
   r.ell(X,.672+h*.633,D,.237,h*.795,.154,[0x486343,0x708044,0x456953][j%3],32,a,.51)
 }
}

function pendel(r,x,d,y){
 r.cyl(x,(r.h+y)/2,d,.021,r.h-y,.021,anthrazit)
 r.cyl(x,y+.063,d,.142,.194,.142,anthrazit)
 r.cyl(x,y-.088,d,.41,.21,.41,dunkel)
 r.cyl(x,y-.192,d,.434,.037,.434,0xe1a64d)
 r.cyl(x,y-.22,d,.38,.036,.38,licht,12)
}

// Unterschiedliche Kartongrössen mit Klebeband und Adressetikett.
function paket({box},u,y,v,j){
 const w=.335+.04*(j%4),h=.186+.058*(j%3),t=.302
 box(u,y+h/2,v,w,h,t,[0xca9556,0xb7824c,0xd7b27a,0xe3c697][j%4])
 box(u,y+h/2+.002,v,.055,h+.007,t+.007,0xf6d897)
 box(u-w*.266,y+h*.465,v+t/2+.008,.114,.081,.011,papier)
}

function terminal({box,cyl},x,y,v){
 box(x,y+.018,v,.283,.036,.205,anthrazit)
 cyl(x,y+.173,v,.05,.304,.05,stahl)
 box(x,y+.323,v,.474,.275,.066,anthrazit)
 box(x,y+.323,v+.034,.411,.221,.012,0x3c6072,34)
 box(x,y+.387,v+.044,.336,.02,.012,0xe4ba38)
 box(x,y+.292,v+.044,.212,.027,.012,papier)
}

function poststelle(r){
 const f=front(r,4.18,20.11),{box,sign,block,cyl}=f
 schaufenster(front(r,4.18,11.54),9.43,'DIE POST',anthrazit,gelb,3.11)
 schaufenster(front(r,-.53,15.865,-seite),8.65,'BRIEFE  ·  PAKETE',anthrazit,gelb)
 trennwand(r,4.18,20.25,9.51,.23)
 box(0,1.917,.04,8.933,3.824,.079,0xdecfba)
 box(0,3.179,.122,8.93,1.231,.103,gelb)
 sign('4950  HUTTWIL',0,3.518,.192,4.127,.44,anthrazit,gelb)
 for(let i=-1;i<=1;i++){
   const x=2.49*i
   box(x,1.25,.115,2.468,2.5,.093,0x5b4d3f)
   block(x,.337,2.468,.674)
   for(let j=0;j<5;j++){
     const y=.133+j*.474
     box(x,y,.359,2.466,.047,.492,stahl)
     for(let k=0;k<4;k++){
       const n=k*3+j*5+i+3
       if(n%5)paket(f,x+(k-1.5)*.55,y+.026,.367,n)
     }
   }
   for(const z of beide)box(x+z*1.197,1.17,.37,.056,2.34,.485,stahl)
   // Leuchtwürfel, Postwaagen, Belege und Nummerntafeln.
   for(const s of beide)cyl(x+s*.173,3.261,2.832,.017,1.578,.017,anthrazit)
   box(x,2.264,2.832,.561,.49,.41,gelb)
   sign(String(i+2),x,2.264,3.052,.332,.382,anthrazit,gelb)
   box(x,.477,2.824,2.452,.959,.966,0xdacbaf)
   box(x,.49,3.325,2.413,.709,.04,gelb)
   box(x,.081,3.343,2.431,.102,.037,anthrazit)
   box(x,.99,2.832,2.479,.089,1.154,0x655349)
   terminal(f,x+.775,1.035,2.715)
   box(x-.521,1.067,2.894,.702,.061,.462,anthrazit)
   box(x-.521,1.122,2.89,.68,.054,.448,stahl)
   if(i!==0)paket(f,x-.532,1.15,2.902,5+i)
   box(x+.258,1.053,3.122,.218,.037,.246,papier)
   box(x+.272,1.081,3.124,.021,.022,.178,0x4f677e,0,.249)
 }
 block(0,2.832,7.473,1.154)
 for(const x of [1.674,6.7]){
   for(const s of beide)r.cyl(x+s*1.446,3.887,14.188,.024,.312,.024,anthrazit)
   r.box(x,3.744,14.188,3.55,.093,.65,stahl)
   r.box(x,3.68,14.188,3.42,.043,.549,0xfff2d0,12)
 }
 // Schreibpult im Vorfeld mit Briefumschlägen und Formularschütten.
 const p=front(r,8.926,8.57,-seite)
 p.box(0,1.035,.458,4.786,.102,.878,nuss,19)
 p.block(0,.459,4.786,.889)
 for(const x of [-2,0,2])p.box(x,.494,.447,.123,.988,.771,wein)
 p.box(0,1.796,.032,4.555,1.38,.211,gelb)
 p.box(0,1.249,.188,4.328,.061,.338,stahl)
 p.sign('VERSAND',0,2.268,.161,1.72,.287,anthrazit,gelb)
 for(let i=0;i<10;i++){
   const x=(i-4.5)*.429
   p.box(x,1.489,.26,.362,.411,.107,i%2?papier:0xf0c889)
   p.box(x,1.666,.31,.327,.038,.018,wein)
   p.box(x,1.369,.339,.407,.214,.059,stahl)
   if(i%3===1)p.box(x,1.102,.606,.318,.028,.247,papier,0,i*.16)
 }
 gruen(r,5.245,6.24)
 const wand=front(r,4.716,6.908,seite)
 wand.box(0,1.692,.105,1.699,1.979,.177,wein)
 wand.box(0,1.692,.211,1.622,1.88,.059,papier)
 wand.sign('POSTZÄNTRUM',0,2.449,.254,1.476,.23,papier,wein)
 const namen=['DIE POST','Schär','Flückiger','Tiefenbacher','BEKB']
 namen.forEach((n,j)=>{
   wand.sign(n,0,2.086-.273*j,.261,1.23,.174,j?wein:anthrazit,j?papier:gelb)
   wand.box(0,1.961-.273*j,.249,1.398,.015,.027,stahl)
 })
 wand.block(0,.13,1.699,.26)
}

// Glaskästen für Patisserie und Spezialitäten. Hinter den Vitrinen
// bleibt ein Streifen zum Umlaufen, mindestens ein Ende ist offen.
function theke(f,backen){
 const {box,block,cyl,ell}=f
 const farbe=backen?0xddaa59:0x953532
 block(0,3.076,5.313,1.173)
 box(0,.312,3.037,5.213,.624,1.047,backen?eiche:wein,19)
 box(0,.084,3.57,5.223,.151,.041,anthrazit)
 box(0,.604,3.077,5.304,.077,1.149,stahl)
 box(0,.423,3.576,5.219,.176,.046,farbe)
 if(backen)for(let i=-19;i<=19;i+=2)box(.135*i,.424,3.603,.071,.167,.017,papier)
 box(-.397,1.31,3.05,4.433,.052,1.056,glas,8)
 box(-.397,.968,3.603,4.433,.683,.041,glas,8)
 box(-.397,1.31,3.59,4.451,.052,.088,stahl)
 box(-.397,1.276,3.52,4.327,.034,.033,licht,12)
 for(const i of [-1,0,1]){
   const x=-.397+2.217*i
   box(x,.973,3.574,.042,.704,.068,stahl)
   if(i)box(x,.972,3.054,.031,.683,.989,glas,8)
 }
 box(2.226,.823,3.037,.733,.364,1.047,farbe)
 box(2.226,1.026,3.047,.794,.072,1.106,nuss)
 terminal(f,2.213,1.062,2.953)
 for(let i=0;i<8;i++){
   const u=-2.286+i*.54
   box(u,.683,3.093,.513,.077,.8,backen?nuss:stahl)
   box(u,.724,3.458,.182,.104,.039,papier)
   box(u,.729,3.482,.119,.022,.013,anthrazit)
   for(let j=0;j<3;j++){
     const v=2.834+.222*j,k=(i+j)%3
     if(backen){
       if(i<3){
         for(let m=0;m<3;m++)ell(u,.766+.054*m,v,.334-m*.061,.112,.197,papier)
       }else if(i<6){
         cyl(u,.781,v,.252,.12,.198,0xd49458)
         cyl(u,.854,v,.259,.034,.196,papier)
         ell(u,.9,v,.089,.09,.093,k?rot:0xe6ba43)
       }else{
         ell(u,.796,v,.279,.151,.154,0xd29445)
         for(const s of beide)ell(u+s*.146,.767,v+.042,.112,.09,.146,0xe1a656)
       }
     }else{
       ell(u,.77,v,.372,.09,.184,[0xa04038,0xc26142,0xdb8f61][k])
       ell(u-.032,.822,v,.303,.052,.133,[0xd89776,0xf0d3b2,0xb44533][k])
       ell(u+.166,.822,v,.089,.079,.097,0x849344,32)
     }
   }
 }
}

function backstube(r,d){
 // Sortimente und Gelb nach dem Schär-Hauptgeschäft an der Spitalstrasse.
 // https://www.schaer-beck.ch/kontakt
 const f=front(r,-14.9,d,seite),{box,block,sign,ell}=f
 schaufenster(front(r,-4.55,d,seite),7.41,'Schär',nuss,0xf8c560)
 theke(f,true)
 box(0,1.392,-.013,6.259,2.784,.178,nuss,19)
 block(0,.334,6.26,.668)
 box(0,.398,.348,6.262,.773,.616,eiche,19)
 sign('BÄCKEREI   ·   KONDITOREI',0,2.536,.115,4.184,.278,nuss,0xf4ce86)
 for(let j=0;j<3;j++){
   const y=.816+j*.489
   box(0,y,.366,6.144,.069,.593,eiche,19)
   box(0,y-.056,.576,6,.035,.063,licht,12)
   for(let i=-7;i<=7;i++){
     const u=i*.381,b=(i+j+9)%4
     if(j===2){
       ell(u,y+.244,.406,.185,.443,.212,b%2?0xdfaa5c:0xb9743f,0,0,.323)
     }else{
       ell(u,y+.144,.394,.318,.215,.307,[0xa36333,0xcd803c,0xd5a567,0x996040][b])
       for(const z of beide)box(u+z*.052,y+.237,.427,.025,.018,.108,0xf5c795,0,.4)
     }
   }
 }
 for(const x of [-2,0,2])pendel(r,-11.89,d+x,2.591)
 // Fenstersims mit goldenen Schachteln und grossen weissen Meringues.
 for(const s of beide){
   const x=s*2.48
   box(x,.348,9.62,2.063,.695,.741,nuss,19)
   box(x,.709,9.62,2.12,.058,.782,eiche)
   block(x,9.62,2.12,.782)
   for(let i=-2;i<=2;i++){
     const u=x+i*.384
     if(s<0)for(let j=0;j<4;j++)ell(u,.793+j*.067,9.644,.357-j*.059,.151,.317,papier)
     else{
       box(u,.914,9.556,.314,.348,.339,0xe5af40)
       box(u,.914,9.552,.057,.355,.352,wein)
       box(u,1.091,9.556,.322,.067,.349,0xf3c46c)
     }
   }
   sign(s<0?'RIESEN MERINGUES':'HUTTWILER SÜSSES',x,.496,10.011,1.623,.185,papier,nuss)
 }
}

// Flückiger, weisse Rauten, Hängeware, kühle Stahlauslage.
// https://www.flueckigermetzg.ch/rundgänge/laden
function metzgerei(r,d){
 const f=front(r,-14.9,d,seite),{box,block,sign,ell,wire}=f
 schaufenster(front(r,-4.55,d,seite),7.392,'Flückiger',papier,0xa32a37)
 theke(f,false)
 box(0,1.697,-.018,6.199,2.46,.173,0xe0cead)
 block(0,.43,6.083,.86)
 for(let j=0;j<6;j++){
   for(let i=0;i<14;i++)
     box((i-6.5)*.409+(j%2?.095:-.095),.845+j*.323,.079,.274,.274,.022,
       (i+j)%2?0xf9efd7:0xf6e2be,0,0,0,Math.PI*.25)
 }
 sign('EMMENTALER SPEZIALITÄTEN',0,2.76,.126,4.716,.27,papier,rot)
 box(0,.48,.414,6.056,.942,.764,eiche,19)
 box(0,.972,.439,6.116,.07,.824,stahl)
 box(0,2.381,.497,5.862,.072,.092,stahl)
 for(const z of beide)box(z*2.886,2.381,.257,.069,.086,.517,anthrazit)
 for(let j=0;j<15;j++){
   const x=(j-7)*.368
   wire(x,2.378,.504,x,2.204,.504,.018,anthrazit)
   for(const z of beide){
     const u=x+z*.078,h=.338+(j%4)*.051
     wire(x,2.204,.504,u,2.13,.504,.013,nuss)
     ell(u,2.135-h/2,.504,.129,h,.135,j%3?0x8d422e:0x68292c)
   }
 }
 for(const x of [-2.16,-.17,1.83])pendel(r,-11.82,d+x,2.81)
 // Zweite, offene Ladenfront zum Quergang.
 schaufenster(front(r,-9.7,20.427,Math.PI),10.397,'METZGEREI',papier,0x982932,2.619)
}

// Die Schuhanprobe bleibt zwischen Wandregalen und Schaufenster erreichbar.
// https://www.tiefenbacher.ch/filiale-huttwil
function schuhhaus(r){
 const f=front(r,-10.18,29.91),{box,sign,block,ell}=f
 schaufenster(front(r,-10.18,24.42),9.478,'Tiefenbacher',wein,papier)
 const schuh=(u,y,v,i,kinder=false)=>{
   const farbe=[wein,0x864228,0x426173,0xe5c785,0x485049][i%5],q=kinder?.784:1
   const typ=i%4,sohle=typ===0||typ===3?anthrazit:papier
   box(u,y+.016,v,.319*q,.032,.139*q,sohle)
   if(typ===1){
     ell(u,y+.056,v,.321*q,.091,.149*q,farbe)
     ell(u+.041*q,y+.083,v,.159*q,.062,.097*q,nuss)
     ell(u-.079*q,y+.099,v,.07,.046,.087,0xeabc6c)
   }else{
     ell(u,y+.069,v,.327*q,.11,.156*q,farbe)
     const hoch=typ===0&&!kinder,h=hoch?.265:typ===3?.144:.097
     box(u+.075*q,y+.084+h*.5,v,.137*q,h,.132*q,farbe)
     box(u+.075*q,y+.083+h,v,.148*q,.024,.143*q,hoch?nuss:sohle)
     for(const s of beide)box(u-.019+s*.022,y+.124,v,.02,.023,.118*q,papier)
   }
 }
 for(const i of [-1,0,1]){
   const x=i*2.755
   block(x,.319,2.728,.638)
   box(x,1.468,.07,2.692,2.925,.123,i?0xd3aa74:0x9d6649,19)
   box(x,.319,.332,2.663,.635,.576,nuss)
   for(let j=0;j<4;j++){
     const y=.752+.464*j
     box(x,y,.367,2.643,.044,.502,papier)
     for(let k=-2;k<=2;k++)schuh(x+k*.492,y+.025,.421,5+k+3*j+2*i,i===1)
   }
   sign(['DAMEN','HERREN','KINDER'][i+1],x,2.636,.156,1.511,.214,papier,wein)
 }
 for(const s of beide){
   const u=s*2.83
   box(u,.275,4.847,2.457,.55,.794,nuss,19)
   block(u,4.847,2.491,.843)
   box(u,.577,4.847,2.491,.063,.843,eiche)
   for(let j=-2;j<3;j++){
     const v=u+.446*j,h=.179*((j+3)%3)
     if(h)box(v,.609+h*.5,4.855,.367,h,.278,papier)
     schuh(v,.611+h,4.855,4+j+s)
   }
 }
 box(0,.256,2.639,2.21,.458,.607,wein)
 box(0,.109,2.639,1.972,.215,.476,dunkel)
 block(0,2.639,2.21,.607)
 for(const j of [-1,0,1])pendel(r,-10.18+2.75*j,27.36,2.96)
 // Schmale rahmengefasste Anprobespiegel mit Sockel.
 for(const s of beide){
   const g=front(r,s<0?-14.959:-5.524,27.315,-s*seite)
   g.box(0,1.258,.063,1.67,2.481,.195,nuss,19)
   g.box(0,1.268,.174,1.474,2.223,.035,0x99afb0)
   g.box(0,1.268,.211,1.465,2.219,.027,glas,8)
   g.box(0,2.385,.184,1.491,.033,.112,licht,12)
   g.block(0,.12,1.67,.24)
 }
}

// Huttwiler BEKB nach dem Umbau. Holzregal, offene Stehbar, zwei
// Ringpendel und ein Medientisch nach den Fotos der Wiedereröffnung.
// https://unter-emmentaler.ch/news-details/die-neue-bekb-ist-offiziell-eroeffnet.html
function lounge(r){
 const f=front(r,0,29.926),{box,block,sign,cyl,ell}=f
 for(const z of beide){
   const g=front(r,z<0?-5.331:5.377,27.173,-z*seite)
   g.box(0,1.738,.022,5.335,3.48,.116,0x643439)
   for(let i=-10;i<=10;i++)
     g.box(i*.235,1.738,.103,.088,3.469,.115,0xb47f57,19)
   g.box(0,3.432,.165,5.323,.039,.188,licht,12)
   g.block(0,.091,5.335,.187)
 }
 schaufenster(front(r,0,24.42),10.75,'BEKB',papier,wein,3.569)
 box(0,1.718,.061,10.637,3.436,.116,0x453937)
 box(0,1.836,.186,3.815,1.694,.151,anthrazit)
 sign('BEKB',0,1.858,.273,3.442,1.425,papier,rot)
 for(const s of beide){
   const x=s*3.62
   block(x,.292,3.538,.571)
   for(let j=-3;j<=3;j++){
     const u=x+j*.502
     box(u-.246,1.487,.324,.044,2.956,.492,eiche,19)
     for(let i=0;i<5;i++){
       const t=.198+i*.535
       box(u,t,.328,.502,.045,.459,eiche,19)
       if((i+j)%3){
         const h=.193+.04*((i+j+3)%4)
         box(u,t+h/2+.029,.292,.162,h,.21,[0xcc9b62,papier,rot,stahl][(i+3-j)%4])
         box(u,t+h*.746,.403,.089,.028,.012,nuss)
       }
     }
   }
   box(x+1.748,1.487,.324,.045,2.956,.492,eiche)
   box(x,2.889,.341,3.544,.047,.53,eiche)
 }
 // Die beiden Enden des Tisches stehen auf anthrazitfarbenen Bügeln.
 box(0,1.035,2.161,4.14,.121,1.107,0xd7a86d,19)
 box(.106,1.101,2.161,1.883,.039,.861,anthrazit)
 box(.106,1.127,2.161,1.763,.021,.781,0x86a8b9)
 block(0,2.161,4.14,1.107)
 for(const s of beide){
   const u=0+s*1.75
   for(const z of beide)box(u,.489,2.161+.421*z,.079,.982,.067,anthrazit)
   box(u,.04,2.161,.08,.08,.875,anthrazit)
   const x=1.108*s
   for(const z of beide)r.cyl(x+.661*z,3.361,27.775,.017,1.378,.017,stahl)
   r.halo(x,2.685,27.775,1.51,1.51,.667,anthrazit,0,0,seite)
   r.halo(x,2.633,27.775,1.474,1.474,.492,licht,12,0,seite)
 }
 for(const x of [-3.77,3.77]){
   block(x,2.521,1.005,2.566)
   cyl(x,.737,2.521,.93,.075,.93,0xe1b67d)
   cyl(x,.367,2.521,.134,.719,.134,stahl)
   cyl(x,.038,2.521,.534,.07,.534,anthrazit)
   for(const s of beide){
     const v=2.521+.898*s
     cyl(x,.227,v,.464,.45,.464,wein)
     ell(x,.447,v,.597,.099,.597,rot)
     box(x,.671,v+.239*s,.523,.478,.133,wein)
   }
   pendel(r,x,27.405,2.392)
 }
 gruen(r,4.846,25.06)
}

// Der Vorraum erhält einen flachen Lamellenhimmel mit Einbaustrahlern.
// Im Querarm führen rote Gurte und Lichtbänder entlang der Ladenfronten.
function lamellen(r,x,d,w,t,n){
 const q=t/n
 r.box(x,3.841,d,w,.39,t,0x392f2b)
 for(let i=0;i<n;i++)
   r.box(x,3.593,d+(i+.5-n/2)*q,w-.028,.129,q-.017,0x625548,19)
 for(const z of beide){
   r.box(x+z*(w/2-.085),3.506,d,.151,.138,t,wein)
   r.box(x+z*(w/2-.179),3.518,d,.041,.052,t-.081,licht,12)
 }
 const reihen=Math.ceil(t/2.89),spalten=Math.ceil(w/3.1)
 for(let j=0;j<reihen;j++)for(let i=0;i<spalten;i++){
   const u=x+w*((i+.5)/spalten-.5),v=d+t*((j+.5)/reihen-.5)
   r.cyl(u,3.51,v,.32,.064,.32,anthrazit)
   r.cyl(u,3.471,v,.264,.027,.264,licht,12)
 }
}

function bank(r,x,d,a){
 const {box,block}=front(r,x,d,a)
 block(0,.448,2.522,.674)
 for(const s of beide){
   box(s*.972,.223,.43,.086,.45,.552,dunkel)
   box(s*.972,.654,.165,.064,.576,.064,dunkel)
   box(s*.972,.553,.429,.053,.255,.057,dunkel)
   box(s*.972,.68,.419,.08,.076,.55,nuss)
 }
 for(let i=0;i<4;i++)box(0,.461,.297+i*.132,2.484,.066,.116,eiche,19)
 for(let i=0;i<3;i++)box(0,.608+i*.134,.211,2.484,.113,.064,eiche,19)
}

// Lokales Motiv als kleine, mehrschichtige Silhouette mit Kuppelturm.
function stadtbild(r,x,d,a){
 const {box,ell,sign,wire}=front(r,x,d,a)
 box(0,1.773,.108,3.675,1.733,.176,wein)
 box(0,1.773,.206,3.561,1.628,.036,0x88a7a3)
 ell(.888,2.157,.249,.631,.631,.039,0xf5cb68)
 for(let j=-4;j<=4;j++){
   const u=j*.381,y=1.547+.115*((j+4)%3)
   box(u,(1.118+y)/2,.254,.371,y-1.118,.064,j%2?0xddb478:0xf3ddaa)
   box(u,y-.022,.265,.259,.259,.066,0xe1be80,0,0,0,Math.PI/4)
   for(const s of beide){
     wire(u,y+.173,.312,u+s*.204,y-.03,.312,.041,nuss)
     box(u+s*.086,y-.139,.306,.061,.107,.022,wein)
   }
 }
 box(-.673,1.716,.342,.296,.989,.061,papier)
 ell(-.673,2.18,.354,.425,.331,.093,0x425657)
 wire(-.673,2.293,.36,-.673,2.497,.36,.026,anthrazit)
 sign('HUTTWIL',0,1.147,.389,3.504,.36,papier,wein)
}

function passage(r){
 lamellen(r,0,2.876,8.96,5.244,35)
 lamellen(r,-2.53,13.005,3.809,14.98,82)
 lamellen(r,-2.997,22.452,23.91,3.849,22)
 lamellen(r,1.975,8.447,5.126,5.875,32)
 // Wegweiser an der Gabelung und Richtung Bahnhofstrasse.
 for(const z of beide)r.cyl(1.613*z,3.325,5.112,.038,.62,.038,stahl)
 r.box(0,2.865,5.107,4.081,.536,.159,dunkel)
 r.sign('POSTZÄNTRUM',0,2.865,5.02,3.346,.372,papier,wein)
 r.sign('BAHNHOFSTRASSE',0,2.865,5.198,3.346,.32,papier,wein,Math.PI)
 bank(r,-4.414,2.87,seite)
 stadtbild(r,-4.426,2.87,seite)
 gruen(r,-3.743,4.756)
 gruen(r,-3.743,.942)
 // Ruhiger Sitzplatz gegenüber dem Buchregal der BEKB.
 bank(r,5.68,20.378,Math.PI)
 stadtbild(r,5.68,20.375,Math.PI)
 gruen(r,7.281,21.021)
 gruen(r,3.616,21.021)
}

// Sichtbare Wandfelder bekommen immer auch einen Sockel und eine Krone.
// Freistehende Aufsteller stehen neben der Lauflinie, nicht im Durchgang.
function wandband(f,w,holz){
 const {box,block}=f
 box(0,.485,.065,w,.968,.093,holz,19)
 box(0,.982,.108,w,.064,.163,nuss)
 box(0,3.391,.134,w,.345,.262,holz,19)
 box(0,3.205,.105,w-.102,.041,.088,licht,12)
 block(0,.067,w,.135)
}

function tafel(r,x,d,a,titel,zeilen,farbe){
 const {box,block,sign}=front(r,x,d,a)
 for(const s of beide){
   box(s*.407,.623,.022,.052,1.284,.068,eiche,19,0,-.148)
   box(s*.407,.617,-.164,.052,1.25,.058,eiche,19,0,.142)
 }
 box(0,.739,.033,.844,1.004,.074,nuss,19)
 box(0,.739,.081,.76,.912,.032,0x374445)
 sign(titel,0,1.058,.112,.699,.188,licht,farbe)
 zeilen.forEach((l,i)=>sign(l,0,.854-i*.177,.112,.615,.114,papier,0x374445))
 block(0,-.078,.87,.489)
}

function postkarten(r){
 const f=front(r,8.907,14.301,-seite),{box,sign,block,ell}=f
 box(0,1.275,.043,4.428,2.546,.283,0xbeb8a7)
 sign('KARTEN   ·   BRIEFPAPIER',0,2.332,.205,3.55,.23,anthrazit,gelb)
 block(0,.226,4.428,.452)
 box(0,.315,.246,4.456,.627,.455,anthrazit)
 for(let j=0;j<4;j++){
   const y=.662+j*.383
   box(0,y,.325,4.35,.069,.304,stahl)
   for(let i=-7;i<=7;i++){
     const u=.274*i,q=(8+i+j)%5
     if(q===2&&i%3)continue
     box(u,y+.173,.297,.203,.271,.056,[0xbb674b,0xb5c7c9,0x6b9172,0xe3c070,papier][q])
     ell(u-.025,y+.201,.327,.097,.097,.015,j%2?wein:gelb)
     box(u+.017,y+.085,.327,.148,.015,.012,anthrazit)
   }
 }
 // Die Zeiger sitzen vor einem dickwandigen Gehäuse.
 const u=-1.09
 f.cyl(u,2.991,.001,.426,.198,.426,stahl,0,0,seite)
 f.cyl(u,2.991,.255,.058,.074,.058,anthrazit,0,0,seite)
 for(const [v,w,t,c] of [[.136,.743,.142,anthrazit],[.215,.662,.053,papier]])
   f.cyl(u,2.991,v,w,t,w,c,0,0,seite)
 for(let j=0;j<12;j++){
   const a=Math.PI*j/6
   box(u+.279*Math.sin(a),2.991+.279*Math.cos(a),.252,.023,.069,.014,anthrazit,0,0,0,-a)
 }
 f.wire(u,2.991,.268,u-.149,3.063,.268,.035,anthrazit)
 f.wire(u,2.991,.268,u+.177,3.143,.268,.026,wein)
}

// Nussbaumblende über den Tresen. Kaffeemühle, Tassen und Getränkebord
// bei der Bäckerei, auf der anderen Seite Honig und Vorratsgläser.
function nebenregal(r,beck){
 const f=front(r,-8.443,beck?12.858:13.088,beck?0:Math.PI)
 const {box,cyl,ell,block,sign}=f
 wandband(f,7.493,beck?eiche:wein)
 box(0,.511,.415,4.723,1.022,.653,nuss,19)
 box(0,1.041,.434,4.83,.078,.738,stahl)
 block(0,.418,4.83,.802)
 box(0,1.947,.214,4.721,1.734,.144,beck?0xf6dca1:0xece3cb)
 for(const i of [-1,0,1]){
   const x=1.489*i
   box(x,.532,.772,1.406,.762,.072,eiche,19)
   box(x,.782,.825,.296,.034,.049,stahl)
   box(x,2.531,.395,1.405,.348,.25,beck?0xf3bb48:wein)
   const namen=beck?['KAFFEE','TEE','SCHOGGI']:['HONIG','SENF','GEWÜRZE']
   sign(namen[i+1],x,2.534,.535,1.088,.199,beck?nuss:papier,beck?0xf3bb48:wein)
   if(beck&&i===-1){
     box(x,1.408,.437,1.197,.65,.284,anthrazit)
     box(x,1.684,.568,1.267,.277,.517,stahl)
     box(x,1.117,.671,1.284,.074,.332,stahl)
     for(const z of beide){
       cyl(x+.312*z,1.97,.467,.319,.308,.332,nuss)
       cyl(x+.312*z,2.128,.467,.335,.046,.35,anthrazit)
       cyl(x+.312*z,1.483,.661,.128,.183,.128,anthrazit)
       cyl(x+.312*z,1.242,.69,.172,.183,.168,papier)
       cyl(x+.312*z,1.335,.69,.142,.021,.14,nuss)
     }
     continue
   }
   for(let j=0;j<3;j++){
     const y=1.119+j*.404
     box(x,y,.49,1.446,.055,.417,nuss,19)
     for(let k=-2;k<=2;k++){
       const u=x+.249*k,h=.156+((k+2+j)%3)*.05
       cyl(u,y+.027+h*.5,.496,.154,h,.156,beck?papier:[0xd6893e,0xcea154,0xc36d4e][i+1])
       cyl(u,y+.05+h,.496,.166,.046,.169,beck?0x95452a:0xaa9047)
       ell(u,y+.104,.572,.082,.069,.015,beck?0xd18d43:papier)
     }
   }
 }
}

function stehtisch(r,x,d){
 r.cyl(x,.052,d,.51,.103,.51,anthrazit)
 r.cyl(x,.557,d,.114,1.018,.114,stahl)
 r.cyl(x,1.076,d,.913,.075,.913,nuss)
 r.cyl(x,1.117,d,.88,.024,.88,eiche)
 r.cyl(x+.21,1.139,d,.221,.022,.221,papier)
 r.cyl(x+.21,1.203,d,.143,.132,.143,papier)
 r.cyl(x+.21,1.27,d,.123,.019,.123,nuss)
 r.box(x-.16,1.159,d-.069,.253,.051,.315,papier,0,.205)
 r.box(x-.16,1.19,d-.069,.212,.015,.279,0xbeba99,0,.205)
 r.block(x,d,.913,.913)
}

function ladendetails(r){
 postkarten(r)
 nebenregal(r,true)
 nebenregal(r,false)
 const a=front(r,-9.744,5.554,Math.PI)
 wandband(a,10.334,eiche)
 stadtbild(r,-8.619,5.658,Math.PI)
 stehtisch(r,-9.723,6.37)
 stehtisch(r,-7.451,6.37)
 gruen(r,-5.802,6.147)
 tafel(r,-3.875,7.126,.288,'Schär',['Feierabendbrot','Meringues','Gipfeli'],nuss)
 tafel(r,-5.161,14.803,1.278,'Flückiger',['Hauswürste','Trockenfleisch','Schinken'],wein)
 for(const d of [9.237,16.709]){
   r.box(-11.882,3.778,d,2.929,.515,7.14,d===9.237?nuss:wein,19)
   for(const z of beide)r.box(-11.882+z*1.308,3.505,d,.093,.047,6.91,licht,12)
   for(const i of [-1,0,1]){
     r.box(-7.14,3.943,d+i*1.985,2.459,.221,.261,stahl)
     r.box(-7.14,3.794,d+i*1.985,2.344,.087,.203,licht,12)
   }
 }
 // Endwände des Querarms. Anschlagbrett der Läden und Ablage.
 const p=front(r,-14.931,22.441,seite)
 p.box(0,1.757,.139,3.338,1.713,.425,wein)
 p.box(0,1.757,.355,3.238,1.609,.037,0xc8a579)
 p.sign('IM POSTZÄNTRUM',0,2.299,.4,2.355,.297,papier,wein)
 for(let j=-3;j<=3;j++){
   const x=j*.426
   p.box(x,1.551,.391,.364,.739,.025,[gelb,papier,0xe6aab3,0x96c1cf][(j+4)%4])
   p.box(x,1.745,.411,.245,.143,.018,wein)
   for(let k=0;k<4;k++)p.box(x,1.312+k*.083,.411,.263-.026*(k%2),.022,.013,nuss)
 }
 p.box(0,1.769,.439,3.25,1.574,.022,glas,8)
 for(const z of beide)p.box(1.614*z,1.769,.409,.051,1.616,.109,stahl)
 p.block(0,.23,3.339,.46)
 bank(r,8.955,22.729,-seite)
 // Schmale, eingelegte Steinbänder bezeichnen die beiden Gassen.
 for(const z of beide){
   r.box(-2.544+z*1.485,.007,12.972,.11,.015,14.822,0x906e56,60)
   r.box(-3,.007,22.442+z*1.419,23.822,.015,.11,0x906e56,60)
 }
}

export function post(r){
 ladendetails(r)
 vorraum(r)
 poststelle(r)
 trennwand(r,-9.749,12.977,10.413,.153)
 trennwand(r,-5.431,27.212,.149,5.458)
 backstube(r,9.237)
 metzgerei(r,16.709)
 schuhhaus(r)
 lounge(r)
 passage(r)
}

// Im Obergeschoss läuft das Parkett vom Treppenpodest bis in die Büros.
// Die untere Hälfte der Trennwände ist geschlossen, darüber Sprossenglas.
function atelierwand(r,x,d,w,a=0){
 const {box,block}=front(r,x,d,a)
 block(0,0,w,.15)
 box(0,.439,0,w,.878,.129,0xd9b995,19)
 box(0,1.864,0,w,2.022,.047,glas,8)
 const n=Math.ceil(w/1.46)
 for(let i=0;i<=n;i++)box((w-.084)*(i/n-.5),r.h/2,0,.083,r.h,.15,wein)
 for(const y of [.08,.884,2.57])box(0,y,0,w,.094,.154,wein)
 box(0,3.001,0,w,.478,.148,papier)
}

function kaffeefenster(r,x,d,a,w){
 const {box}=front(r,x,d,a)
 box(0,1.821,.035,w,1.982,.067,0xbddadc)
 box(0,1.06,.074,w,.428,.036,0x91a99d)
 for(let i=0;i<6;i++){
   const u=w*(i-2.5)/6,h=.324+(i%3)*.091
   box(u,.85+h/2,.105,w/6,h,.049,i%2?0xe1c297:0xe6d8b9)
   box(u,.85+h,.134,w/6,.103,.017,i%2?0x985a49:0x8b735e)
   box(0,2.607-i*.05,.146,w,.022,.074,0xede2bf)
 }
 for(const u of [-.49,0,.49])box(u*w,1.81,.144,.088,2.077,.106,papier)
 for(const y of [.812,2.296,2.786])box(0,y,.165,w+.045,.081,.093,papier)
 box(0,.755,.164,w+.108,.085,.315,nuss,19)
}

function polsterstuhl(r,x,d,a,c){
 const {box,wire}=front(r,x,d,a)
 for(const s of beide){
   for(const k of beide)wire(s*.227,.01,k*.23,s*.181,.45,k*.183,.047,nuss)
   wire(s*.175,.441,-.179,s*.175,.9,-.245,.041,nuss)
 }
 box(0,.458,0,.521,.121,.466,c)
 box(0,.789,-.229,.53,.271,.087,c,0,0,-.103)
}

function kaffeetisch(r,x,d,i){
 const c=[wein,0x31595b,0xb96b38][i%3]
 r.block(x,d,2.29,1.047)
 r.cyl(x,.054,d,.609,.108,.609,anthrazit)
 r.cyl(x,.388,d,.123,.687,.123,anthrazit)
 r.cyl(x,.746,d,1.012,.076,1.012,nuss)
 r.cyl(x,.791,d,.983,.024,.983,eiche)
 for(const s of beide){
   polsterstuhl(r,x+s*.838,d+.036*s*(i%3),-s*seite+.12*(i%2),c)
   r.cyl(x+s*.273,.819,d,.189,.03,.189,papier)
   r.cyl(x+s*.273,.888,d,.111,.113,.111,papier)
   r.cyl(x+s*.273,.946,d,.094,.009,.094,nuss)
 }
 r.ell(x,.895,d-.18,.147,.19,.147,0x477476)
 r.cyl(x,1.005,d-.18,.068,.118,.068,0x477476)
 for(let j=-1;j<=1;j++){
   r.wire(x,.99,d-.18,x+.083*j,1.2-.034*j,d-.18,.014,0x586f37)
   r.ell(x+.083*j,1.2-.034*j,d-.18,.091,.089,.086,j===0?gelb:rot)
 }
 pendel(r,x,d,2.513)
}

function kaffeebar(r){
 const {box,sign,cyl,block,wire,ell}=front(r,-2.172,25.61)
 block(0,0,7.36,1.16)
 box(0,.493,0,7.29,.978,1.092,wein)
 for(let j=-30;j<=30;j++)box(j*.119,.537,.561,.083,.801,.065,0xa55742,19)
 box(0,1.028,0,7.362,.107,1.163,0xf4dbc1)
 box(0,.078,0,7.29,.144,1.131,nuss)
 sign('KAFFEE   ·   KUCHEN',0,.57,.617,2.903,.308,papier,wein)
 // Siebträgermaschine mit zwei Brühgruppen, Manometern und Tassenbord.
 box(-2.156,1.137,-.006,1.392,.108,.728,anthrazit)
 box(-2.156,1.453,-.268,1.362,.631,.181,stahl,6)
 box(-2.156,1.76,0,1.409,.279,.718,wein)
 for(const s of beide){
   const x=-2.156+s*.323
   cyl(x,1.551,0,.179,.153,.179,stahl)
   wire(x,1.518,0,x-.079,1.518,.243,.062,anthrazit)
   ell(x,1.758,.361,.191,.191,.045,papier)
   wire(x,1.758,.389,x+s*.045,1.816,.389,.016,rot)
   cyl(x,1.266,.013,.147,.151,.147,papier)
 }
 for(let j=0;j<7;j++)cyl(-2.704+j*.18,1.968,0,.135,.14,.135,papier)
 // Tischvitrine, Blechkuchen und Gipfeli auf zwei Ebenen.
 for(const x of [1.061,3.182]){
   for(const v of [-.327,.337])box(x,1.511,v,.039,.844,.036,stahl)
   box(x,1.511,0,.026,.803,.659,glas,8)
 }
 box(2.12,1.504,.335,2.12,.799,.022,glas,8)
 for(const y of [1.14,1.544,1.941]){
   box(2.12,y,0,2.147,.048,.711,stahl)
   if(y>1.8)break
   for(let j=0;j<5;j++){
     const x=1.317+j*.401
     cyl(x,y+.046,0,.336,.031,.336,papier)
     if(y<1.4)for(let k=-1;k<=1;k++)ell(x+k*.087,y+.118,.072-.064*Math.abs(k),.157,.105,.127,0xdb8d3e)
     else{
       cyl(x,y+.135,0,.284,.131,.284,j%2?nuss:0xdaab66)
       cyl(x,y+.21,0,.292,.032,.292,papier)
       for(const s of beide)ell(x+s*.065,y+.244,0,.061,.058,.064,rot)
     }
   }
 }
 for(let j=-2;j<=2;j++)pendel(r,-2.172+j*1.51,25.61,2.602)
 const f=front(r,-2.172,29.94)
 f.block(0,.381,7.356,.752)
 f.box(0,.558,.347,7.312,1.098,.661,eiche,19)
 f.box(0,1.094,.38,7.367,.073,.76,nuss,19)
 f.box(0,2.031,.064,7.36,1.882,.093,wein)
 f.sign('CAFÉ  ZÄNTRUM',0,2.192,.148,3.247,.452,papier,wein)
 for(const s of beide)for(let j=0;j<3;j++){
   const y=1.257+j*.568
   f.box(2.702*s,y,.273,1.711,.061,.356,nuss)
   for(let k=0;k<7;k++)f.cyl(2.702*s+(k-3)*.229,y+.176,.299,.175,.286,.174,[papier,0xc9965a,0x548787][(k+j)%3])
 }
}

function buerotisch(r,x,d,i){
 r.block(x,d,3.932,1.899)
 for(const s of beide){
   const u=x+s*.987
   r.box(u,.75,d,1.962,.072,.956,eiche,19)
   for(const k of beide){
     r.box(u+k*.826,.373,d,.077,.742,.755,anthrazit)
     r.box(u+k*.331,1.231,d+.106,.612,.389,.054,anthrazit)
     r.box(u+k*.331,1.231,d+.073,.572,.342,.018,k<0?0x60858b:0x465660)
     r.box(u+k*.331,.981,d+.133,.091,.372,.051,stahl)
     r.box(u+k*.331,.803,d+.133,.302,.034,.181,anthrazit)
   }
   r.box(u,.813,d-.264,.469,.039,.165,anthrazit)
   r.ell(u+.39,.818,d-.241,.081,.065,.126,papier)
   for(let k=0;k<3;k++)r.box(u-.711,.81+k*.058,d-.179,.25,.057,.339,k===1?wein:papier,0,.04*k)
   polsterstuhl(r,u,d-.956,Math.PI+.128*s,i?wein:anthrazit)
 }
}

export function postOben(r){
 for(let j=0;j<6;j++)kaffeefenster(r,-14.786,7.71+3.953*j,seite,3.49)
 for(let j=0;j<5;j++)kaffeefenster(r,-12.234+4.651*j,5.628,Math.PI,4.056)
 for(let j=0;j<4;j++)kaffeefenster(r,8.984,8.17+4.521*j,-seite,3.766)
 for(const [x,w] of [[-11.397,6.79],[-2.375,6.64],[6.4,5.17]])atelierwand(r,x,15.486,w)
 atelierwand(r,-2.76,10.542,9.878,seite)
 for(const x of [-11.217,-5.987])for(const d of [8.75,12.694])buerotisch(r,x,d,d<9)
 for(const x of [-11.217,-5.987,1.46,5.127])for(const d of [8.75,12.694]){
   r.box(x,3.171,d,3.604,.144,.399,anthrazit)
   r.box(x,3.086,d,3.537,.035,.329,licht,12)
 }
 // Besprechungstisch mit Kabelkanal, Schreibblöcken und Polsterstühlen.
 r.block(3.232,10.418,6.406,3.414)
 r.box(3.232,.762,10.418,6.404,.105,1.882,nuss,19)
 r.box(3.232,.825,10.418,5.608,.038,.198,anthrazit)
 for(const s of beide){
   r.box(3.232+s*2.22,.364,10.418,.196,.728,1.687,anthrazit)
   for(let i=0;i<5;i++){
     const x=.772+i*1.231
     polsterstuhl(r,x,10.418+s*1.362,s===1?0:Math.PI,0x34565c)
     r.box(x,.835,10.418+s*.588,.316,.043,.429,papier,0,.075*s)
     r.box(x+.201,.83,10.418+s*.571,.022,.034,.205,wein)
   }
 }
 for(const [x,t] of [[-6.844,'ATELIER'],[2.372,'SITZUNG']]){
   r.box(x,2.839,15.486,2.934,.796,.161,papier)
   r.sign(t,x,2.684,15.601,2.217,.293,papier,wein,Math.PI)
 }
 stadtbild(r,5.43,27.164,-seite)
 bank(r,5.399,27.123,-seite)
 for(const [x,d] of [[-14.164,14.814],[-3.423,6.284],[-1.98,14.69],[8.307,6.381],[8.357,16.22],
   [4.769,23.814],[-7.447,29.208],[-14.126,16.192],[-14.122,29.208],[1.927,29.412]])gruen(r,x,d)
 for(let j=0;j<3;j++)for(const x of [-12.423,-8.566])kaffeetisch(r,x,18.655+j*4.529,j+(x>-10?1:0))
 for(const [i,x] of [-4.439,-.173,4.529].entries())kaffeetisch(r,x,18.655,i)
 for(const x of [-4.46,-.48])stehtisch(r,x,22.115)
 kaffeebar(r)
 tafel(r,2.49,24.429,.918,'HEUTE',['Gipfeli','Nussstange','Most'],wein)
}

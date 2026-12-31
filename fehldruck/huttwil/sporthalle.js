// Campus Perspektiven. Eis, Träger, Tribünen und Videowürfel nach
// Hallenfotos von neo1 und MobaTime. Die Wege sind fürs Spiel gesetzt.
const weiss=0xf8f7e9,anthrazit=0x202831,stahl=0x475460,alu=0xb6c1c6,
 rot=0xc72b39,gelb=0xf9ae27,blau=0x355a97,holz=0xc88a56
const pi=Math.PI,cx=-4,cd=35

function feld(r){
 const {box,cyl}=r
 // Die Stirnseiten folgen genau den Sehnen der gerundeten Bande.
 // Alle Streifen liegen bündig auf dem Hallenboden.
 box(cx,.009,cd,14,.018,60,0xd9ecf1,62)
 for(let k=0;k<8;k++){
   const a=k*pi/16,b=a+pi/16
   const x=8*Math.sin(a),w=(8*Math.sin(b)-x)/10
   for(let i=0;i<10;i++){
     const t=44+16*(Math.cos(a)+(Math.cos(b)-Math.cos(a))*(i+.5)/10)
     for(const s of [-1,1])box(cx+s*(7+x+(i+.5)*w),.009,cd,w,.018,t,0xd9ecf1,62)
   }
 }
 function strich(x,d,w,t,f){
   box(x,.021,d,w,.009,t,f,62)
 }
 function bogen(x,d,R,f,n=40,a=0,b=2*pi){
   for(let i=0;i<n;i++){
     const u=(b-a)/n,v=a+u*(i+.5)
     box(x+R*Math.sin(v),.024,d-R*Math.cos(v),2*R*Math.tan(u*.5)+.008,.012,.065,f,62,v)
   }
 }
 // Bullykreise, Zonen, Torraum und unterbrochene Mittellinie
 for(let i=-25;i<=25;i++)if(Math.abs(i)>7)strich(cx+i*.58,cd,.39,.29,rot)
 bogen(cx,cd,4.5,blau,56)
 cyl(cx,.025,cd,.45,.016,.45,blau,62)
 for(const s of [-1,1]){
   strich(cx,cd+s*7.5,30,.3,blau)
   const d=cd+s*26
   strich(cx,d,27.8,.061,rot)
   // Halbkreis, zum Spielfeld hin offen
   const a=s<0?pi/2:-pi/2
   bogen(cx,d,1.82,rot,26,a,a+pi)
   for(let i=-18;i<=18;i++){
     const t=Math.sqrt(1.82**2-(i*.097)**2)
     box(cx+i*.097,.019,d-s*t*.5,.097,.006,t,0x95cada,62)
   }
   tor(r,d,s)
   for(const h of [-1,1]){
     const x=cx+h*7,z=cd+s*20
     bogen(x,z,4.5,rot)
     for(const u of [-1,1]){
       strich(x,z+u*.87,1.26,.06,rot)
       for(const p of [-1,1]){
         strich(x+u*.32,z+p*.6,.056,.51,rot)
         strich(x+u*4.59,z+p*.84,.59,.073,rot)
       }
     }
     for(const y of [z,cd+s*6])cyl(x,.023,y,.55,.01,.55,rot,62)
   }
 }
}
function tor(r,d,s){
 const {wire,block}=r
 function strebe(x,y,z,X,Y,Z,b=.063,f=rot){
   wire(cx+x,.025+y,d+s*z,cx+X,.025+Y,d+s*Z,b,f)
 }
 block(cx,d+s*.625,1.91,1.31)
 strebe(-.92,1.22,0,.92,1.22,0)
 strebe(-.92,.054,1.23,.92,.054,1.23)
 strebe(-.92,1.22,.69,.92,1.22,.69)
 for(const h of [-.92,.92]){
   strebe(h,0,0,h,1.22,0)
   strebe(h,1.22,0,h,1.22,.69)
   strebe(h,.054,0,h,.054,1.23)
   strebe(h,.054,1.23,h,1.22,.69,.05,weiss)
   for(let i=1;i<9;i++)strebe(h,.054,1.23*i/9,h,1.22,.69*i/9,.014,weiss)
 }
 for(let j=1;j<11;j++){
   const v=j/11,y=.054+v*1.166,z=1.23-v*.54
   for(const h of [-.92,.92])strebe(h,y,0,h,y,z,.014,weiss)
   strebe(-.92,y,z,.92,y,z,.014,weiss)
 }
 for(let i=-8;i<=8;i++){
   const x=i*.104
   strebe(x,1.22,0,x,1.22,.69,.014,weiss)
   strebe(x,.054,1.23,x,1.22,.69,.014,weiss)
 }
}
function bande(r){
 const {box,sign,block}=r
 const druck=[['HUTTWIL',weiss,rot],['EMMENTAL',anthrazit,weiss],
   ['SPORT  +  KULTUR',weiss,blau],['Oberaargau',0x0a6648,weiss],
   ['HOCKEY',weiss,anthrazit],['VELO',rot,weiss],['CAMPUS',anthrazit,gelb]]
 let nr=0
 // Die Normale jedes Feldes zeigt zum Eis. Grafik und Kollision
 // verwenden auch in den Kurven dieselbe Drehung und Länge.
 function segment(x,d,b,a){
   const i=Math.sin(a),j=Math.cos(a)
   block(x,d,b+.025,.175,a)
   box(x,.56,d,b+.018,1.105,.164,weiss,0,a)
   box(x,.113,d,b+.02,.181,.19,gelb,0,a)
   box(x,1.116,d,b+.025,.066,.205,rot,0,a)
   const n=Math.ceil(b/1.97),w=b/n
   for(let k=0;k<n;k++){
     const u=w*(k+.5)-b*.5
     box(x+u*j,2.017,d+u*i,w-.025,1.748,.036,0x88acbd,8,a)
     box(x+(u-w*.5)*j,2.025,d+(u-w*.5)*i,.036,1.806,.061,alu,0,a)
   }
   box(x,2.899,d,b+.01,.042,.051,alu,0,a)
   const [text,fg,bg]=druck[(nr++*3)%druck.length]
   if(b>1.8)sign(text,x+i*.103,.65,d-j*.103,b-.108,.692,fg,bg,a)
   if(b>2.3)sign(nr%3?'HOCKEY  HUTTWIL':'CAMPUS  PERSPEKTIVEN',
      x-i*.106,.639,d+j*.106,b-.097,.59,nr%3?weiss:anthrazit,nr%3?anthrazit:weiss,a+pi)
 }
 function gerade(L,R,b,a,quer){
   const n=Math.ceil((R-L)/3.75),w=(R-L)/n
   for(let k=0;k<n;k++){
     const p=L+(k+.5)*w
     segment(quer?p:b,quer?b:p,w,a)
   }
 }
 for(const s of [-1,1]){
   const d=cd+s*30,x=cx+s*15,a=s===1?0:pi
   const mitte=cx-4*s
   gerade(cx-7,mitte-1.48,d,a,true)
   gerade(mitte+1.48,cx+7,d,a,true)
   const punkt=cd+s*7
   gerade(13,punkt-1.28,x,-s*pi/2,false)
   gerade(punkt+1.28,57,x,-s*pi/2,false)
   for(const f of [-1,1])for(let i=0;i<8;i++){
     const u=(i+.5)*pi/16,R=8*Math.cos(pi/32)
     segment(cx+f*(7+R*Math.sin(u)),cd+s*(22+R*Math.cos(u)),
       16*Math.sin(pi/32),a-f*s*u)
   }
   for(const h of [-1,1]){
     for(const [u,v] of [[mitte+h*1.48,d],[x,punkt+h*1.28]]){
       box(u,1.44,v,.11,2.89,.11,stahl)
       box(u,1.066,v,.12,.361,.12,gelb)
     }
   }
 }
}

// Gezogene Stahlrohre, Dachbinder, Lichtleisten und Lüftungsrohre.
function tragwerk(r){
 const {box,wire,h,l,t,sign}=r
 for(let d=7;d<t;d+=7){
   for(const y of [10.39,11.78])box(cx,y,d,51.9,.182,.19,stahl)
   for(let k=0;k<24;k++){
     const x=l+.06+k*2.16
     wire(x,k%2?10.39:11.78,d,x+2.16,k%2?11.78:10.39,d,.116,stahl,'box')
   }
   for(const x of [-16,-9,1,8]){
     box(x,10.24,d,.42,.274,.235,stahl)
     box(x,10.092,d,1.928,.161,.83,alu)
     for(const u of [-1,1])box(x,10,d+.189*u,1.81,.08,.339,0xfffdeb,12)
   }
 }
 for(const s of [-1,1]){
   const x=cx+s*18
   wire(x,9.75,.255,x,9.75,69.89,.818,alu)
   for(let z=3.5;z<70;z+=7)wire(x,9.75,z,x,9.75,z+.12,.865,stahl)
 }
 for(let j=-6;j<=6;j++)box(cx+j*4,11.72,cd,.145,.233,t-.52,stahl)
 for(const s of [-1,1]){
   const d=s<0?.27:t-.01,a=s<0?pi:0
   // Durchgehendes Oberlicht mit Sonnenschutzlamellen
   box(cx,9.12,d-s*.093,51.7,4.62,.173,0xc6dee5,12)
   for(let j=0;j<18;j++)box(cx,6.84+j*.262,d-s*.209,51.82,.061,.11,stahl)
   for(let j=0;j<=18;j++)box(cx+(j-9)*2.86,9.12,d-s*.277,.111,4.731,.21,stahl)
   for(let j=0;j<6;j++)box(cx,5.56+j*.181,d-s*.111,51.96,.138,.16,holz,19)
   for(const y of [5.417,6.652,11.5])box(cx,y,d-s*.172,51.99,.144,.32,anthrazit)
   for(let k=-3;k<=3;k++){
     const x=cx+k*7.3
     box(x,2.7,d-s*.091,.33,5.4,.158,0x737e88)
     const label=['SPORT','BILDUNG','KULTUR','CAMPUS  PERSPEKTIVEN','HUTTWIL','EISSPORT','OBERAARGAU']
     sign(label[k+3],x,6.035,d-s*.29,k?4.61:7.1,.917,k%2?anthrazit:weiss,k%2?weiss:rot,a)
   }
   const x=s<0?l:r.r
   box(x-s*.059,8.61,cd,.117,3.5,69.24,0x324456)
   for(let k=1;k<20;k++){
     box(x-s*.103,9.03,k*3.5,.178,4.59,.139,stahl)
     if(k%2===0)box(x-s*.221,10.71,k*3.5,.391,h-9.47,.58,stahl)
   }
   for(const y of [6.923,9.41,10.292])box(x-s*.117,y,cd,.182,.131,69.44,alu)
 }
}
function anzeige(r){
 const {box,wire,sign}=r
 // Vierfache Aufhängung und schmaler Wartungsrahmen
 for(const i of [-1,1])for(const j of [-1,1]){
   const x=cx+2.12*i,d=cd+2.12*j
   wire(x,9.8,d,cx+i*3.94,11.71,d,.059,anthrazit)
   wire(x,9.8,d,x,10.38,cd,.044,stahl)
 }
 box(cx,7.94,cd,4.89,3.82,4.89,anthrazit)
 for(const y of [6.033,9.853])box(cx,y,cd,5.21,.136,5.21,stahl)
 box(cx,5.94,cd,4.87,.119,4.87,anthrazit)
 for(let k=0;k<4;k++){
   const a=k*pi*.5,i=Math.sin(a),j=Math.cos(a)
   const pos=(u,y,v)=>[cx+u*j+v*i,y,cd+u*i-v*j]
   const farbe=0xfbc23c
   box(...pos(0,7.93,2.456),4.94,3.68,.107,0x13121e,0,a)
   sign('HOCKEY',...pos(0,9.154,2.54),4.64,1.061,weiss,rot,a)
   sign('HUTTWIL',...pos(0,8.245,2.54),4.64,.756,weiss,rot,a)
   for(const s of [-1,1]){
     box(...pos(2.42*s,7.918,2.508),.094,3.7,.063,rot,0,a)
     sign(s<0?'HEIM':'GAST',...pos(1.645*s,7.22,2.52),1.11,.31,weiss,0x13121e,a)
     sign('0',...pos(1.645*s,6.594,2.52),.61,.747,0xff4945,0x13121e,a)
   }
   sign('1.  DRITTEL',...pos(0,6.602,2.52),1.71,.31,farbe,0x13121e,a)
   // Siebensegmentuhr, der Puck liegt noch bereit
   for(const u of [-.743,-.308,.308,.743]){
     for(const j of [-1,1]){
       box(...pos(u,7.269+j*.274,2.531),.319,.056,.028,farbe,12,a)
       for(const f of [-1,1])if(u>-.7||j===f)
         box(...pos(u+.157*f,7.269+j*.137,2.531),.052,.209,.028,farbe,12,a)
     }
     if(u<-.7)box(...pos(u,7.269,2.531),.319,.056,.028,farbe,12,a)
   }
   for(const s of [-1,1])box(...pos(0,7.269+s*.122,2.531),.062,.062,.028,farbe,12,a)
 }
}

function tribuene(r,s){
 const {box,wire,block,sign}=r
 const sitze=s<0,x=sitze?-22.54:16.2,a=-s*pi/2
 const tiefe=sitze?7.42:5.78,stufe=(tiefe-.4)/9
 // Die betonierte Front und das ansteigende Holzpodest bilden einen
 // gemeinsamen Sockel bis zur Aussenwand. Der Umgang davor bleibt frei.
 box(x+s*tiefe*.5,1.09,cd,tiefe,2.18,54,0x959390)
 block(x+s*tiefe*.5,cd,tiefe+.04,54)
 for(const y of [.172,1.997,2.199])box(x-s*.033,y,cd,.109,.132,54,stahl)
 for(let i=0;i<9;i++){
   const u=x+s*(.4+(i+.5)*stufe),y=2.18+(i+1)*.425
   box(u,(2.179+y)*.5,cd,stufe,y-2.179,53.91,i%3===0?0xdb9d69:holz,19)
   box(u-s*(stufe*.5-.009),y,cd,.046,.049,53.93,0xefbb82)
   if(sitze){
     for(let k=0;k<6;k++){
       const d=12.5+k*9
       box(u,y+.165,d,.247,.321,7.61,stahl)
       for(let j=0;j<14;j++){
         const z=d+(j-6.5)*.55,f=i===3||i===4?0xbb3539:k%2?0x263c55:0x304e63
         box(u,y+.337,z,.485,.076,.516,f)
         box(u+s*.243,y+.568,z,.07,.465,.516,f,0,0,0,-s*.109)
       }
     }
   }
   for(let g=0;g<7;g++)box(u-s*stufe*.73,y-.109,8.4+g*8.87,stufe*.49,.219,.766,alu)
 }
 for(let k=0;k<6;k++){
   const d=12.5+9*k
   // Holzpaneele an der Front und Stehplatzgeländer
   for(let j=-3;j<=3;j++)box(x-s*.016,1.016,d+1.21*j,.041,1.69,1.187,holz,19)
   for(const v of [-4.38,0,4.38])box(x,2.67,d+v,.063,1.111,.064,alu)
   box(x,3.173,d,.078,.073,8.84,alu)
   box(x,2.668,d,.044,.995,8.76,0xbcd4da,8)
   sign((sitze?'OST  ':'WEST  ')+(k+1),x-s*.102,1.32,d,1.624,.426,weiss,anthrazit,a)
   if(!sitze)for(const i of [2,5,8]){
     const u=x+s*(.4+(i+.5)*stufe),y=2.18+(i+1)*.425
     wire(u,y+1,d-3.89,u,y+1,d+3.89,.063,alu)
     for(const p of [-3.83,0,3.83])wire(u,y,d+p,u,y+1,d+p,.06,alu)
   }
 }
 for(const d of [8.052,61.948]){
   wire(x,3.147,d,x+tiefe*s,7.12,d,.073,alu)
   for(let k=1;k<=9;k++){
     wire(x+s*(.4+(k-.5)*stufe),2.18+k*.425,d,x+s*(.4+(k-.5)*stufe),3.147+k*.436,d,.055,alu)
   }
 }
}

// Zwei gegenläufige Treppen erschliessen den erhöhten Umgang West.
// Die Geländer ragen nur seitlich in den Lauf, der Antritt bleibt offen.
function galerie(r){
 const {box,wire,block,lauf,sign}=r
 const links=13.8,rechts=16.2,h=2.18
 lauf(links,8,rechts,62,h,h)
 box(15,h*.5,cd,2.4,h,54,0x939597)
 for(const y of [.13,2.04,3.25])box(links,y,cd,.082,.08,54,stahl)
 for(let k=0;k<27;k++){
   const d=9+2*k
   box(links,h+.491,d,.044,.973,1.966,0xbcd4dc,8)
   box(links,h+.53,d-1,.081,1.138,.082,alu)
   box(links+.096,h+.003,d,.087,.008,1.97,gelb)
 }
 block(links,cd,.101,63)
 for(const s of [-1,1]){
   const z=cd+s*27,end=z+s*4.5
   if(s<0)lauf(links,end,rechts,z,0,h,13)
   else lauf(links,z,rechts,end,h,0,13)
   for(let k=0;k<13;k++){
     const y=(k+1)*h/13,d=end-s*(k+.5)*4.5/13
     box(15,y*.5,d,2.398,y,4.5/13,0x9da2a2)
     box(15,y-.006,d+s*.139,2.32,.021,.074,k===0||k===12?gelb:0xdfdccc)
     if(k%2===0)for(const x of [links,rechts])box(x,y+.506,d,.065,1.11,.074,stahl)
   }
   block(rechts,z+2.25*s,.103,4.5)
   for(const x of [links,rechts])for(const y of [.64,1.12]){
     wire(x,y,end,x,h+y,z,.076,alu)
   }
   sign('WESTTRIBÜNE',15,2.72,z+s*4.958,2.47,.357,weiss,rot,s<0?0:pi)
   sign('ABGANG',15,2.72,z+s*4.887,2.47,.357,weiss,anthrazit,s<0?pi:0)
   // Orientierung am Antritt, mit seitlichen Pfosten
   for(const x of [links,rechts]){
     box(x,1.43,z+s*4.93,.041,2.86,.05,anthrazit)
     block(x,z+s*4.93,.079,.087)
   }
 }
}

// Hinter dem Bandentor stehen die beiden Spielerbänke mit
// Trinkflaschen, Handtüchern und einem eigenen Stockhalter.
function spielerbank(r,d,heim){
 const {box,block,cyl,wire,sign}=r
 const x=-21.172,f=heim?rot:blau
 block(x,d,.78,8.25)
 for(const u of [-4,-2,0,2,4]){
   box(x-.28,1.06,d+u,.083,2.12,.076,stahl)
   box(x+.232,.231,d+u,.078,.482,.069,stahl)
   box(x,.23,d+u,.525,.074,.076,stahl)
 }
 for(let j=-1;j<=1;j++)box(x+.177*j,.453,d,.165,.058,8.08,holz,19)
 for(const y of [.734,.96])box(x-.224,y,d,.07,.196,8.08,holz,19)
 box(x-.276,1.442,d,.038,1.231,8.01,0xbcd6df,8)
 box(x+.027,2.102,d,.804,.136,8.231,f)
 sign(heim?'HUTTWIL':'GÄSTE',x+.446,2.039,d,1.53,.22,weiss,f,pi/2)
 for(let j=0;j<4;j++){
   const z=d+(j-1.5)*.176
   if(heim&&j===2)continue
   cyl(x,.6,z,.084,.223,.084,j%2?weiss:f)
   cyl(x,.711,z,.081,.047,.081,anthrazit)
   cyl(x,.741,z,.031,.038,.031,gelb)
 }
 for(const u of [1,1.34])box(x,.508,d+u,.364,.042,.32,u===1?weiss:f)
 for(let j=0;j<4;j++)cyl(x,.497+j*.028,d+2.67,.078,.028,.078,anthrazit)
 box(x,.574,d-3.22,.285,.18,1.31,stahl)
 for(let j=0;j<5;j++){
   const z=d-3.693+.225*j,b=j===1?f:anthrazit
   wire(x,.625,z,x+.092,1.826,z+.11,.038,b,'box')
   wire(x+.092,1.826,z+.11,x+.115,1.868,z+.131,.04,j%2?alu:f,'box')
   wire(x+.115,1.868,z+.131,x+.146,1.997,z+.416,.071,anthrazit,'box')
 }
}

// Eisaufbereitung. Schneebehälter, offener Sitzplatz, Wassertank,
// nachlaufendes Schabwerk und rotierender Seitenbesen aus Einzelteilen.
function eismaschine(r,x,d){
 const {box,wire,cyl,block,sign,halo}=r
 block(x,d,4.46,2.16)
 for(const p of [-1,1]){
   box(x,.007,d+p*1.29,5.22,.014,.079,gelb)
   box(x+p*2.57,.007,d,.081,.014,2.58,gelb)
 }
 box(x-.345,.389,d,3.522,.261,1.651,anthrazit)
 box(x-.601,.944,d,2.968,1.079,1.851,weiss)
 box(x-.684,1.563,d,2.832,.22,1.908,blau)
 box(x-.667,1.724,d,2.713,.126,1.805,weiss)
 box(x-.743,1.801,d,2.367,.063,1.513,alu)
 box(x-2.087,.981,d,.151,.926,1.748,blau)
 box(x-2.104,.421,d,.216,.153,1.923,anthrazit)
 sign('HUTTWIL',x-2.183,1.129,d,1.56,.326,weiss,blau,-pi/2)
 for(const side of [-1,1]){
   const z=d+side*.944
   box(x-.645,.857,z,2.904,.168,.042,rot)
   box(x-.678,1.392,z,2.843,.079,.059,blau)
   sign('EISDIENST',x-.62,1.17,z+side*.052,1.903,.324,blau,weiss,side===1?pi:0)
   for(const u of [-1.376,1.018]){
     const X=x+u
     wire(X,.336,z-.136,X,.336,z+.136,.673,anthrazit)
     wire(X,.336,z+side*.129,X,.336,z+side*.152,.415,alu)
     wire(X,.336,z+side*.152,X,.336,z+side*.178,.193,stahl)
     for(let i=0;i<5;i++){
       const a=i*.4*pi
       box(X+.123*Math.sin(a),.336+.123*Math.cos(a),z+side*.164,.031,.031,.024,anthrazit)
     }
   }
   box(x-2.184,.737,d+side*.651,.059,.171,.25,0xffe9aa,12)
   wire(x+1.3,.411,d+.77*side,x+1.85,.199,d+.87*side,.082,stahl)
   box(x+1.204,.746,d+.853*side,.596,.122,.283,alu)
 }
 box(x+1.063,.694,d,.887,.499,1.436,blau)
 box(x+1.207,1.036,d+.383,.639,.485,.716,weiss)
 box(x+1.168,1.139,d-.399,.467,.151,.529,anthrazit)
 box(x+1.422,1.392,d-.399,.134,.515,.553,anthrazit,0,0,0,-.12)
 wire(x+.816,1.003,d-.409,x+.92,1.438,d-.409,.043,stahl)
 halo(x+.92,1.438,d-.409,.337,.337,.245,anthrazit,0,pi/2,-1.33)
 wire(x+.92,1.438,d-.555,x+.92,1.438,d-.263,.023,anthrazit)
 cyl(x+.089,1.92,d+.731,.122,.311,.122,anthrazit)
 cyl(x+.089,2.112,d+.731,.145,.118,.145,gelb,12)
 box(x+1.873,.191,d,.668,.211,2.127,alu)
 box(x+2.155,.082,d,.131,.083,2.084,anthrazit)
 for(const s of [-1,1])wire(x+1.31,1.166,d+.41*s,x+1.85,.216,d+.564*s,.049,stahl)
 cyl(x-1.971,.094,d-.898,.472,.149,.472,anthrazit)
 cyl(x-1.971,.183,d-.898,.462,.06,.462,rot)
 wire(x-1.965,.221,d-.907,x-1.91,.384,d-.635,.071,stahl)
}

function verleih(r){
 const {box,wire,sign,block}=r
 const x=-11.3
 block(x,1.283,8.63,2.027)
 box(x,1.63,.381,8.609,3.247,.162,anthrazit)
 for(const u of [-4.256,4.256]){
   box(x+u,1.628,1.247,.123,3.246,1.908,holz,19)
 }
 for(let j=0;j<4;j++){
   const y=.799+j*.494
   box(x,y,.668,8.477,.055,.549,holz,19)
   for(let k=0;k<14;k++){
     if(k===8||j===0||k===5&&j===2)continue
     const u=x+(k-6.5)*.589,z=.747,b=j===1?blau:j===2?weiss:rot
     // Kufe, Halterung, Schnürschuh und textile Zunge
     box(u,y+.053,z,.334,.023,.021,alu)
     for(const s of [-1,1])box(u+s*.103,y+.096,z,.058,.071,.046,weiss)
     box(u,y+.178,z,.326,.106,.144,b)
     box(u-.079,y+.275,z,.173,.196,.16,b)
     box(u+.031,y+.287,z,.064,.153,.12,anthrazit,0,0,0,.276)
     for(let m=0;m<3;m++)box(u+.035-m*.011,y+.241+.041*m,z,.077,.013,.156,weiss)
     if(j===1)sign(String(33+k),u,.742,.952,.215,.126,weiss,anthrazit,pi)
   }
 }
 box(x,.497,1.946,8.427,.994,.47,stahl)
 for(let k=0;k<36;k++)box(x+(k-17.5)*.23,.51,2.174,.207,.927,.095,k%2?holz:0xd69c67,19)
 box(x,1.012,1.944,8.645,.091,.711,anthrazit)
 box(x,1.071,1.944,8.657,.039,.72,holz,19)
 box(x,3.171,1.319,8.717,.271,2.067,blau)
 sign('SCHLITTSCHUHVERMIETUNG',x,3.003,2.362,7.998,.531,weiss,blau,pi)
 for(const u of [-2,2])box(x+u,2.992,1.362,3.097,.091,.135,0xfff3c3,12)
 sign('KASSE',x+2.9,.593,2.249,1.298,.301,weiss,anthrazit,pi)
 box(x+2.9,1.135,1.958,.546,.086,.387,anthrazit)
 box(x+2.9,1.323,1.984,.491,.289,.092,stahl)
 box(x+2.9,1.323,2.037,.438,.231,.017,0x78bcc0,12)
 for(let i=0;i<3;i++){
   box(x-2.52,1.139+.091*i,1.98,.603,.093,.341,i===1?rot:weiss)
   wire(x-2.679,1.125+.091*i,2.158,x-2.32,1.125+.091*i,2.158,.014,alu)
 }
}

function aufdruck(r){
 const {flatSign,box}=r
 // Drei versetzte Farbfelder und der Schriftzug im Mittelkreis.
 box(cx-.457,.022,cd+1.409,1.755,.011,1.382,0xf4d14f,62,-.192)
 box(cx-.209,.025,cd+.987,1.581,.011,1.264,0xe0a476,62,.33)
 box(cx+.372,.028,cd+1.176,1.731,.011,1.161,0x78b05d,62,.157)
 flatSign('C A M P U S',cx,.034,cd-.903,6.191,.862,0x27404f)
 flatSign('P E R S P E K T I V E N',cx,.034,cd-1.628,5.49,.484,0x27404f)
 for(const s of [-1,1]){
   flatSign('HUTTWIL',cx,.033,cd+s*16.22,5.463,1.136,0x972938,null,s*pi/2)
   flatSign('OBERAARGAU',cx+s*9.34,.033,cd,6.481,1.076,0x3c637d,null,s*pi/2)
 }
}

// Garderobenecke und Materialausgabe auf der Umlaufebene
function garderobe(r){
 const {box,sign,block,wire}=r
 const x=-23.1
 block(x,.593,9.061,.652)
 box(x,1.063,.607,9.046,2.126,.608,anthrazit)
 for(let k=0;k<20;k++){
   const u=x+.449*(k-9.5),f=k===3||k===12?rot:k%4===0?0x8097a5:0x46627e
   box(u,1.084,.927,.421,1.955,.057,f)
   for(let j=0;j<4;j++)box(u,1.786+.049*j,.967,.311,.021,.025,anthrazit)
   box(u-.139,1.124,.968,.089,.171,.037,alu)
   wire(u-.139,1.182,.998,u-.139,1.182,1.043,.067,anthrazit)
   sign(String(k+11),u,1.604,.976,.189,.123,weiss,anthrazit,pi)
 }
 for(const p of [-1,1]){
   const u=x+p*2.645
   block(u,3.17,3.804,.666)
   for(const h of [-1,1]){
     for(const s of [-1,1])box(u+h*1.514,.215,3.177+s*.196,.067,.43,.069,stahl)
     box(u+h*1.514,.371,3.171,.091,.082,.634,stahl)
   }
   for(let k=-1;k<=1;k++)box(u,.439,3.171+k*.202,3.804,.069,.192,holz,19)
   box(u-p*1.37,.619,3.171,.756,.291,.494,p<0?blau:rot)
   for(const a of [-1,1])box(u-p*1.37+a*.23,.624,3.171,.061,.302,.51,anthrazit)
   wire(u-p*1.59,.768,3.17,u-p*1.15,.816,3.17,.042,anthrazit)
 }
 sign('GARDEROBE',x,2.62,.481,4.444,.633,weiss,anthrazit,pi)
}

function material(r){
 const {box,wire,cyl,sign,block,t}=r
 // Sektionaltor mit Lichtfenstern, seitlichen Laufschienen und Leuchte
 const x=-7.65
 box(x,1.863,t-.082,5.874,3.726,.141,anthrazit)
 for(let j=0;j<9;j++){
   const y=.209+j*.406
   box(x,y,t-.166,5.647,.386,.061,j===4?stahl:alu)
   if(j===4)for(let k=-2;k<=2;k++){
     box(x+k*1.069,y,t-.209,.917,.319,.046,anthrazit)
     box(x+k*1.069,y,t-.233,.847,.264,.019,0x7d97a8)
   }
 }
 sign('EISDIENST',x,4.012,t-.167,2.381,.443,weiss,blau)
 for(const s of [-1,1]){
   box(x+2.941*s,1.908,t-.208,.145,3.818,.111,stahl)
   for(let k=0;k<7;k++)box(x+2.941*s,.081+k*.149,t-.27,.144,.145,.039,k%2?gelb:anthrazit)
   box(x+2.421*s,4.068,t-.233,1.219,.181,.349,stahl)
   box(x+2.421*s,3.971,t-.252,1.143,.042,.281,weiss,12)
 }
 // Zwei Gerätewagen mit Übungshütchen und einem Satz Kufenhilfen
 for(const p of [-1,1]){
   const u=x+11.4*p,d=67.93
   block(u,d,2.592,1.111)
   box(u,.237,d,2.527,.105,1.062,stahl)
   for(const h of [-1,1]){
     for(const s of [-1,1]){
       wire(u+h*1.11,.104,d+s*.439,u+h*1.11,.104,d+s*.531,.208,anthrazit)
       box(u+1.201*h,.63,d+s*.468,.053,.917,.051,alu)
     }
     box(u+1.201*h,1.081,d,.057,.056,.986,alu)
     box(u,.4,d+h*.468,2.391,.143,.048,stahl)
   }
   if(p<0){
     for(let j=-2;j<=2;j++)for(const s of [-1,1]){
       const v=u+j*.418,z=d+s*.221
       box(v,.338,z,.353,.111,.355,0xf26229)
       for(let i=0;i<7;i++){
         const b=.307-.034*i
         cyl(v,.431+i*.081,z,b,.086,b,i===3?weiss:0xf26229)
       }
     }
   }else for(let j=-4;j<=4;j++){
     const v=u+.231*j
     for(const s of [-1,1]){
       wire(v-.097,.307,d+.328*s,v+.091,.307,d+.328*s,.047,stahl)
       wire(v,.307,d+s*.328,v,1.14,d+s*.21,.048,j%2?blau:rot)
     }
     wire(v,1.14,d-.21,v,1.14,d+.21,.05,anthrazit)
   }
 }
}

export function campus(r){
 feld(r)
 aufdruck(r)
 bande(r)
 tragwerk(r)
 anzeige(r)
 tribuene(r,-1)
 tribuene(r,1)
 galerie(r)
 spielerbank(r,21,true)
 spielerbank(r,35,false)
 eismaschine(r,7.66,3.58)
 verleih(r)
 garderobe(r)
 material(r)
}

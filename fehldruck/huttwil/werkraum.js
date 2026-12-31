import {deckenplatte} from './treppenhaus.js'

// Schürch und Lanz. Die Hallenschiffe folgen den Gebäudeumrissen.
// Maschinen, Musterstücke und die Aufteilung sind eigenständige Spielmodelle.
const anthrazit=0x303539,stahl=0x616f74,alu=0xb4c0bf,schwarz=0x20252a,
  gelb=0xf1b629,rot=0xbe4634,mint=0x477b70,creme=0xfff3d9,licht=0xfff9d9,
  tannin=0x724931,kiefer=0xe1b77d,eiche=0xae713e,blau=0x22538b,grau=0x97a4a6
const beide=[-1,1],pi=Math.PI,q=pi/2
const holz=[0x9a613c,0xdeaf6c,0xcd9262,0xb57f44,0xeac493,0xe5b382]
const stamm=[0x523428,0x835031,0x624632,0x946646]

// Hängende Arbeitsplatzleuchte, einschliesslich Träger und Aufhängung.
function leiste(r,x,y,d,l,dach){
 for(const s of beide){
   r.box(x,(y+dach)*.5,d+s*l*.41,.031,dach-y,.031,stahl)
   r.box(x+s*.073,y-.065,d,.095,.049,l-.179,licht,12)
 }
 r.box(x,y,d,.311,.111,l,anthrazit)
}

function band(r,x,d,a,w,y,h,farbe,n){
 const c=Math.cos(a),s=Math.sin(a)
 const box=(u,Y,v,b,H,t,f)=>r.box(x+c*u-s*v,Y,d+s*u+c*v,b,H,t,f,0,a)
 box(0,y,.001,w,h,.062,farbe)
 for(let i=0;i<n;i++){
   const u=(i+.5-n/2)*w/n
   box(u,y,-.034,w/n-.062,h-.107,.042,i%4===2?0xb2caca:0xa1bec2)
   box(u,y+h*.23,-.064,w/n-.02,.044,.038,farbe)
   if(i%3===0)box(u,y-.184*h,-.065,w/n-.133,.055,.023,0x829997)
 }
 box(0,y-h/2,-.077,w+.047,.097,.238,farbe)
}

// Vierendeelträger der grossen Halle, Holzfachwerk in der Sägerei.
function binder(r,l,b,d,y,tiefe,farbe,holzbau){
 const n=Math.ceil((b-l)/1.5),w=(b-l)/n
 for(const h of [y,y-tiefe])r.box((b+l)/2,h,d,b-l,.155,.175,farbe,holzbau?19:6)
 for(let j=0;j<n;j++){
   const u=l+w*j
   r.wire(u,y-(j%2)*tiefe,d,u+w,y-((j+1)%2)*tiefe,d,.084,farbe,'box')
   if(j%2===0)r.box(u,y-tiefe/2,d,.089,tiefe,.106,farbe)
 }
}

function tisch(r,x,d,w,t,c,rolle=false){
 const {box,block}=r
 block(x,d,w,t)
 for(const s of beide){
   for(const a of beide){
     box(x+s*(w/2-.113),.415,d+a*(t/2-.134),.096,.83,.096,c)
     box(x+s*(w/2-.113),.038,d+a*(t/2-.134),.19,.076,.192,anthrazit)
   }
   box(x,.699,d+s*(t/2-.134),w-.02,.188,.124,c)
 }
 if(!rolle)box(x,.865,d,w,.105,t,eiche,19)
 else{
   const n=Math.floor(w/.387)
   for(let j=0;j<n;j++)r.cyl(x-w*.5+(j+.5)*w/n,.821,d,.195,t-.037,.195,alu,6,0,q)
 }
}

function arbeit(r,x,d,n,farbe){
 const {box,cyl}=r
 tisch(r,x,d,3.78,1.365,farbe)
 box(x,1.64,d+.564,3.717,1.494,.113,farbe)
 for(let j=0;j<7;j++){
   const u=x-1.438+j*.485
   box(u,1.208,d+.341,.417,.174,.313,j%2?alu:gelb)
   for(let k=0;k<3;k++)box(u-.121+k*.12,1.298,d+.371,.056,.216,.079,stahl)
   const v=u+.023*(j%3)
   const len=.19+.072*((j+n)%4)
   box(v,1.97-len/2,d+.457,.041,len,.057,alu)
   box(v,2.051,d+.453,.071,.188,.099,j%3?anthrazit:rot)
   if(j%2===n%2)box(v,1.967-len,d+.453,.171,.084,.112,stahl)
 }
 box(x,2.417,d+.375,3.85,.099,.58,farbe)
 box(x,2.349,d+.23,3.41,.041,.146,licht,12)
 box(x-.875,1.004,d-.378,.466,.172,.329,stahl)
 for(const s of beide)box(x-.875+.183*s,1.139,d-.378,.117,.17,.29,alu)
 cyl(x-.847,1.022,d-.431,.055,.863,.055,anthrazit,0,0,0,q)
 for(let j=0;j<4;j++)box(x+1.199,.947+j*.058,d-.262,.645,.053,.353,j%2?creme:grau,0,-.11+j*.089)
}

function bohli(r,x,d,w,t,lagen,art){
 const {box,block}=r
 const n=Math.max(3,Math.round(t/.264))
 block(x,d,w,t)
 for(let j=0;j<lagen;j++){
   const y=.312*j
   for(let i=-1;i<2;i++)box(x+i*(w/2-.364),y+.051,d,.171,.102,t,tannin,19)
   for(let i=0;i<n;i++){
     const c=holz[(art+i+j*7)%holz.length]
     const versatz=.051*Math.sin(i*4+j+art)
     box(x+versatz,y+.205,d+(i+.5-n/2)*t/n,w-.109,.204,t/n-.009,c,19)
   }
 }
 const h=.312*lagen
 for(const s of beide){
   const u=x+s*w*.35
   for(const k of beide)box(u,h/2,d+k*t*.5,.054,h,.019,0x274844)
   box(u,h+.006,d,.054,.012,t,0x274844)
 }
 r.sign('CH  '+(101+art),x-w*.173,h-.123,d-t*.5-.055,.429,.149,schwarz,creme)
}

function rundholz(r,x,d,lang,zahl){
 const {box,cyl,block}=r
 const t=zahl*.569+.074
 block(x,d,lang+.13,t)
 for(const s of beide){
   box(x+s*lang*.369,.094,d,.24,.188,t,tannin)
   for(const v of beide)box(x+s*lang*.369,.868,d+v*t*.5,.099,1.736,.123,stahl)
 }
 for(let j=0;j<3;j++)for(let i=0;i<zahl-j;i++){
   const v=d+(i-(zahl-j-1)*.5)*.569,y=.45+j*.484
   const l=lang-.198*((i+j)%3),u=x+.09*Math.sin(i+j)
   cyl(u,y,v,.558,l,.558,stamm[(i+j)%4],19,0,0,q)
   for(const s of beide){
     const a=u+s*l*.5
     cyl(a,y,v,.49,.021,.49,kiefer,0,0,0,q)
     for(let k=1;k<4;k++)
       r.halo(a+s*.014,y,v+.018,.116*k,.116*k,.068,eiche,0,q)
   }
 }
}

// Einspannwagen mit eingespanntem Stamm, Rollenbahn, Gatter und
// Abnahme für die aufgetrennten Bohlen. Rechts bleibt ein Quergang.
function gatter(r){
 const {box,cyl,wire,block,sign}=r
 tisch(r,1.77,8.187,8.87,2.114,mint,true)
 block(1.077,8.187,2.37,3.267)
 const x=1.077,d=8.187
 for(const s of beide){
   const v=d+s*1.275
   box(x,.177,v,2.364,.354,.676,anthrazit)
   box(x,1.875,v,1.348,3.513,.483,mint)
   for(const k of beide){
     box(x+k*.693,1.826,v,.126,3.35,.554,0x659383)
     cyl(x+k*.536,1.83,v+s*.248,.094,3.172,.094,alu)
   }
   box(x,2.17,v+s*.282,.722,1.472,.149,0x365e58)
   for(let i=0;i<8;i++)box(x,1.909+i*.106,v+s*.361,.588,.044,.037,anthrazit)
   cyl(x,1.077,v+s*.31,.866,.204,.866,gelb,0,0,q)
   cyl(x,1.077,v+s*.446,.558,.127,.558,anthrazit,0,0,q)
   cyl(x,1.077,v+s*.544,.195,.143,.195,alu,0,0,q)
 }
 box(x,3.593,d,1.782,.453,3.135,mint)
 box(x,3.851,d,1.937,.082,3.24,gelb)
 sign('SCHÜRCH',x,3.584,d-1.609,1.312,.245,creme,mint)
 for(const s of beide){
   box(x+s*.582,2.854,d,.169,.211,2.153,stahl)
   for(let i=-4;i<=4;i++)box(x+s*.572,1.856,d+.124*i,.152,1.914,.017,alu)
 }
 cyl(3.985,1.355,d,.844,4.364,.844,0x6c4736,19,0,0,q)
 cyl(6.18,1.355,d,.759,.033,.759,0xd6a560,0,0,q)
 for(let j=0;j<5;j++)box(-1.409,.989+.125*j,d,2.385,.115,.777,holz[j+1],19)
 for(let j=0;j<4;j++)for(const s of beide){
   const u=2.546+j*.976,v=d+s*.494
   box(u,1.22,v,.153,.609,.1,gelb)
   box(u,1.506,v-s*.109,.117,.094,.252,gelb)
 }
 box(1.869,1.22,6.877,.632,.92,.325,grau)
 for(let i=0;i<3;i++)cyl(1.67+.186*i,1.386,6.682,.097,.103,.097,[rot,gelb,mint][i],0,0,q)
 wire(x,3.87,d,x,6.16,d,.663,alu)
 wire(x,6.16,d,-4.062,6.16,d,.663,alu)
 for(let j=0;j<3;j++)cyl(x-2.16*j,6.16,d,.728,.065,.728,stahl,0,0,q)
}

function trockenkammer(r,x,d,s,n){
 const {box,sign,block}=r
 block(x,d,2.849,4.816)
 box(x,2.09,d,2.799,4.18,4.791,0x676259)
 for(let i=-6;i<=6;i++)box(x+s*1.364,2.002,d+i*.353,.092,3.816,.337,i%3?grau:0x8d9a99,6)
 for(const k of beide)box(x+s*1.449,2.107,d+2.327*k,.193,4.262,.114,tannin)
 box(x+s*1.471,3.963,d,.211,.233,4.817,stahl)
 box(x+s*1.494,1.743,d-1.894,.175,.719,.403,anthrazit)
 box(x+s*1.589,1.915,d-1.894,.022,.206,.323,0x77b2aa)
 sign('TROCKNUNG   /   0'+n,x+s*1.465,2.619,d,2.43,.335,creme,0x485847,s*q)
 for(const k of beide)box(x+s*1.456,1.025,d+k*.929,.138,.144,.641,gelb)
}

function schienenwagen(r,x,d,s){
 const {box,cyl,block,wire}=r
 block(x,d,2.051,3.767)
 for(const a of beide){
   for(const b of beide){
     cyl(x+.926*a,.273,d+1.459*b,.518,.178,.518,schwarz,0,0,0,q)
     cyl(x+1.022*a,.273,d+1.459*b,.268,.034,.268,alu,0,0,0,q)
   }
   box(x+.816*a,.413,d,.196,.238,3.699,mint)
   for(const b of beide)box(x+.915*a,1.174,d+1.479*b,.101,1.639,.099,gelb)
 }
 box(x,.553,d,2.01,.136,3.748,mint)
 for(let j=0;j<6;j++)for(let i=-2;i<=2;i++)
   box(x+i*.335,.674+j*.114,d+(j%2?.078:0),.327,.105,3.503,holz[(i+j+2+s)%6],19)
 for(const a of beide)wire(x+.945*a,1.926,d-1.504,x+.945*a,1.926,d+1.504,.057,gelb)
}

export function schuerch(r){
 const {box,sign,block}=r
 // Die Musterstube sitzt über dem seitlichen Werkplatz. Offen bleibt
 // der hohe Raum über der Säge bis unter den Fachwerkträger.
 deckenplatte(box,-11.98,-4.26,.43,19.09,3.565,.119,0x785535,r.stock[0].stiege,19)
 // Der Treppenlauf mündet unmittelbar in die Musterstube.
 for(let j=0;j<4;j++){
   const d=2.03+j*5.185
   binder(r,-4.109,7.036,d,7.116,.59,tannin,true)
   if(j<3)for(const x of [-2.68,2.895,6.337])leiste(r,x,5.61,d+2.575,4.41,7.23)
 }
 for(let i=0;i<8;i++)box(-11.72+2.609*i,7.183,9.673,.169,.205,19.094,eiche,19)
 for(const d of [3.478,8.89,14.638]){
   box(-4.319,1.763,d,.222,3.52,.235,tannin,19)
   block(-4.319,d,.226,.239)
   leiste(r,-6.39,3.19,d,3.327,3.49)
 }
 for(const d of [3.14,8.511,14.125]){
   band(r,-4.097,d,q,4.839,5.327,1.81,tannin,5)
   box(-4.061,3.709,d,.223,.354,5.544,tannin,19)
 }
 sign('↑   HOLZMUSTER',-4.04,4.149,10.804,3.182,.403,creme,tannin,q)
 arbeit(r,-6.268,17.885,1,mint)
 arbeit(r,-8.224,1.651,2,mint)
 bohli(r,-8.914,5.437,4.672,1.673,5,2)
 bohli(r,-8.894,8.634,4.729,1.237,4,0)
 band(r,-11.881,6.517,q,10.492,2.274,1.622,tannin,9)
 gatter(r)
 rundholz(r,1.08,16.623,8.321,6)
 for(const u of [-1.915,4.076])band(r,u,19.158,0,5.507,4.472,2.822,tannin,7)
 band(r,6.969,3.37,-q,4.471,3.817,2.293,tannin,4)
 rundholz(r,13.893,8.25,11.164,5)
 for(let j=0;j<13;j++){
   const d=7.284+j*5.35
   binder(r,j<4?7.069:7.352,22.025,d,5.1,.632,tannin,true)
   if(j===12)continue
   for(const x of [10.086,14.67,19.65])leiste(r,x,4.168,d+2.627,4.481,5.216)
   if(j<4||j>=8)band(r,22.006,d+2.55,-q,4.865,2.887,1.875,tannin,4)
   if(j>=4)band(r,7.408,d+2.54,q,4.799,3.133,1.476,tannin,4)
 }
 for(const s of beide){
   const x=14.704+s*1.997
   for(let j=0;j<11;j++)box(x,.006,15.41+5.069*j,.064,.012,4.488,gelb)
   box(14.704+s*.816,.009,38.276,.072,.018,45.719,stahl)
 }
 for(let j=0;j<4;j++){
   trockenkammer(r,8.831,29.201+j*5.37,1,j+1)
   trockenkammer(r,20.598,29.201+j*5.37,-1,j+5)
 }
 for(const [d,i] of [[23.63,0],[42.37,3],[57.415,1]])schienenwagen(r,14.698,d,i)
 for(const s of beide){
   const x=14.69+s*4.808
   for(const [j,d] of [17.13,20.894,24.127,51.774,55.27,58.887,62.018,65.4,68.847].entries())
     bohli(r,x,d,4.213,1.804+(j%3)*.183,4+((j+2)*(s+2))%5,j+(s+1))
 }
 for(const [d,text] of [[15.252,'RUNDHOLZ'],[25.961,'TROCKNUNG'],[48.04,'SCHNITTHOLZ']]){
   box(14.69,3.92,d,3.766,.133,.345,tannin)
   for(const s of beide)box(14.69+s*1.27,4.53,d,.05,1.182,.057,stahl)
   sign(text,14.69,3.658,d-.077,3.446,.405,creme,0x3b554a)
 }
 band(r,14.767,72.925,0,12.923,3.229,1.886,tannin,11)
 sign('SCHÜRCH    HOLZ',14.74,1.986,72.926,5.122,.602,creme,tannin)
}

// Lanz, Friedhofweg 40. Hohe Kesselbauhalle links, Metallbau rechts,
// dazwischen der niedrigere Bürotrakt mit Empfang und Musterzone.
// https://www.lanz-metallbau.ch/ueber-uns/geschichte
function empfang(r){
 const {box,block,sign,cyl,wire}=r
 for(const x of [-16.52,-11.684,-6.809,-.112,4.819])for(const d of [3.463,10.814])
   leiste(r,x,3.042,d,5.869,3.225)
 for(const u of [1.174,3.643,6.112,8.581,11.05,13.519,23.395])
   band(r,u-18.62,.332,pi,2.338,1.919,1.541,blau,2)
 band(r,7.531,7.259,-q,12.843,1.919,1.541,blau,9)
 // Gefaltete, zweifarbige Stahlbleche um den Tresen.
 const x=4.049
 block(x,5.09,4.436,1.233)
 box(x,.493,5.09,4.218,.986,1.098,blau)
 box(x,.957,5.09,4.443,.113,1.229,creme)
 box(x,.898,5.041,4.323,.072,1.199,alu)
 box(x,.507,4.526,3.869,.665,.051,0x225ca5)
 sign('LANZ',x,.529,4.458,1.719,.411,creme,blau)
 box(x-.65,1.356,5.136,1.024,.548,.073,anthrazit)
 box(x-.65,1.23,5.071,.135,.474,.115,stahl)
 box(x-.65,1.035,5.069,.492,.045,.319,stahl)
 for(let j=0;j<6;j++){
   box(x+.525,1.025+j*.041,4.928,.312,.039,.398,j%2?blau:creme,0,.074*j)
   cyl(x+1.699,1.293,5.071+.047*j,.047,.553,.047,j%2?alu:stahl)
 }
 cyl(x+1.699,1.137,5.186,.316,.253,.316,blau)
 for(let i=0;i<4;i++){
   const u=2.258+i*1.496
   box(u,1.674,9.502,.085,3.102,.109,anthrazit)
   if(i<3)box(u+.748,1.657,9.507,1.451,3.033,.035,0x9cc5d9,8)
 }
 block(4.508,9.502,4.571,.114)
 box(4.505,.085,9.501,4.588,.165,.113,stahl)
 box(4.497,2.515,9.482,4.55,.961,.136,blau)
 sign('METALLBAU',4.486,2.523,9.358,3.379,.464,creme,blau)
 // Brüstungen, Geländer mit Seilzügen und Türmuster auf Sockeln.
 for(let j=0;j<3;j++){
   const u=-7.891-j*4.147
   box(u,.093,3.081,3.159,.186,1.722,0xb0b9c2)
   block(u,3.081,3.159,1.722)
   const f=[blau,stahl,0x756551][j]
   for(const s of beide){
     const a=u+1.319*s
     box(a,.811,2.631,.064,1.277,.064,f)
     box(a,.811,3.565,.064,1.277,.064,f)
     wire(a,1.479,2.631,a,1.479,3.571,.086,alu)
     for(let i=0;i<4;i++)wire(a,.502+.237*i,2.631,a,.502+.237*i,3.551,.036,alu)
   }
   wire(u-1.33,1.479,2.631,u+1.33,1.479,2.631,.086,j===0?eiche:alu)
   if(j===0)for(let i=-8;i<=8;i++)box(u+.145*i,.831,2.63,.035,1.191,.033,f)
   if(j===1)for(let i=0;i<9;i++)wire(u-1.31,.33+i*.131,2.631,u+1.31,.33+i*.131,2.631,.026,alu)
   if(j===2)box(u,.833,2.631,2.539,1.056,.031,0x8aabba,8)
   sign(['STAHL','EDELSTAHL','GLAS'][j],u,.094,2.167,1.083,.119,creme,blau)
 }
 for(let j=0;j<3;j++){
   const a=-8.188-j*4.121,y=2.559
   block(a,10.858,3.238,1.024)
   box(a,.082,10.86,3.234,.164,1.019,anthrazit)
   for(let i=-1;i<=1;i++)box(a+i*1.473,1.342,10.86,.119,y,.152,blau)
   box(a,y,10.86,3.056,.137,.154,blau)
   for(const s of beide){
     box(a+.736*s,1.309,10.862,1.369,2.289,.062,j===0?0x7994ad:0x93a3a6,j===1?6:8)
     box(a+.171*s,1.23,10.736,.047,.79,.079,alu)
   }
   box(a,.484+j*.245,10.859,3.011,.095,.105,blau)
 }
 for(const [u,d,t] of [[-14.92,6.96,'Kesselbau'],[.24,11.758,'Werkstatt']]){
   box(u,2.669,d,2.316,.339,.111,blau)
   sign(t,u,2.678,d-.102,2.136,.236,creme,blau)
   for(const s of beide)box(u+.832*s,2.98,d,.021,.496,.021,stahl)
 }
}

function kessel(r,x,d,h,f,n){
 const {cyl,box,ell,wire,block}=r
 block(x,d,4.047,4.354)
 for(let i=0;i<4;i++){
   const a=.785+i*q,u=x+Math.sin(a)*1.62,v=d+Math.cos(a)*1.62
   box(u,.519,v,.275,1.039,.272,stahl)
   box(u,.061,v,.463,.112,.462,anthrazit)
   for(const s of beide)cyl(u+s*.169,.129,v,.066,.068,.066,alu)
 }
 const m=h+.823
 cyl(x,.822+h*.5,d,3.775,h,3.775,f,6)
 for(const y of [.824,m])ell(x,y,d,3.771,.96,3.771,f)
 for(let j=0;j<5;j++)cyl(x,.829+h*j*.25,d,3.821,.082,3.821,j%4?alu:stahl)
 for(let j=0;j<3;j++){
   const u=x-1.025+j*1.026
   cyl(u,m+.424,d,.346,.593,.346,alu)
   cyl(u,m+.767,d,.511,.112,.511,stahl)
   for(let i=0;i<6;i++)cyl(u+.202*Math.sin(i*pi/3),m+.85,d+.202*Math.cos(i*pi/3),.048,.122,.048,alu)
 }
 cyl(x,1.868,d-1.975,1.046,.441,1.046,stahl,0,0,q)
 cyl(x,1.868,d-2.226,.847,.076,.847,alu,0,0,q)
 for(let j=0;j<12;j++){
   const a=j*pi/6
   cyl(x+Math.sin(a)*.475,1.868+Math.cos(a)*.475,d-2.248,.096,.174,.096,anthrazit,0,0,q)
 }
 r.sign('A. LANZ   /   '+n,x,1.864,d-2.309,.695,.164,creme,blau)
 for(const a of [-1,1]){
   wire(x+1.399*a,1.012,d-1.27,x+1.399*a,1.012,d-1.937,.181,stahl)
   cyl(x+1.399*a,1.619,d-1.937,.116,1.301,.116,alu)
   cyl(x+1.399*a,1.393,d-1.937,.252,.211,.252,blau)
   r.halo(x+1.399*a,1.391,d-2.155,.489,.489,.241,rot)
   for(let j=0;j<3;j++)wire(x+1.399*a,1.391,d-2.155,x+1.399*a+.239*Math.cos(j*2*pi/3),1.391+.239*Math.sin(j*2*pi/3),d-2.155,.043,rot)
   cyl(x+1.399*a,2.396,d-1.937,.338,.156,.338,anthrazit,0,0,q)
   cyl(x+1.399*a,2.396,d-2.025,.285,.027,.285,creme,0,0,q)
   wire(x+1.399*a,2.396,d-2.044,x+1.399*a+.081,2.477,d-2.044,.019,anthrazit)
 }
}

function kranbahn(r,d){
 const {box,wire,cyl,sign}=r
 for(const s of beide){
   box(-30.752,7.577,d+.858*s,23.187,.779,.317,gelb)
   for(const y of [7.177,7.977])box(-30.752,y,d+s*.858,23.215,.081,.473,0xc87d25)
   for(let j=-5;j<=5;j++)box(-30.752+j*2.045,7.582,d+s*.858,.11,.738,.392,0xb37c31)
 }
 for(let j=-4;j<=4;j++)box(-30.752+2.514*j,7.683,d,.132,.535,1.776,gelb)
 const u=-28.117
 box(u,7.061,d,2.859,.371,2.256,anthrazit)
 cyl(u,6.929,d,.512,1.762,.512,rot,0,0,0,q)
 for(const s of beide)for(const j of beide)wire(u+s*.679,6.937,d+j*.17,u+s*.355,4.53,d+j*.085,.034,schwarz)
 box(u,4.444,d,.867,.594,.375,gelb)
 for(let j=-1;j<=1;j++)box(u+.224*j,4.444,d,.11,.585,.393,anthrazit,0,0,0,.31)
 r.halo(u,3.938,d,.602,.618,.441,anthrazit)
 sign('A. LANZ    •    HUTTWIL',-35.21,7.583,d-1.119,5.694,.528,schwarz,gelb)
}

function kesselbau(r){
 const {box,block,cyl,sign}=r
 for(let j=0;j<7;j++){
   const d=1.935+j*6.863
   binder(r,-42.488,-18.91,d,9.542,.944,stahl,false)
   for(const x of [-42.206,-19.209]){
     box(x,4.424,d,.266,8.848,.386,blau)
     box(x,.403,d,.53,.806,.615,grau)
     block(x,d,.555,.615)
   }
   if(j===6)break
   band(r,-42.443,d+3.383,q,6.388,5.554,3.45,stahl,7)
   for(const x of [-39.303,-33.655,-28.171,-22.465]){
     leiste(r,x,8.276,d+3.36,4.786,9.614)
     box(x,9.623,d+3.41,2.678,.183,4.922,stahl)
     box(x,9.511,d+3.41,2.554,.052,4.778,0xb0c8ce)
     for(const k of [-1,0,1])box(x,9.453,d+3.41+1.37*k,2.598,.064,.045,alu)
   }
 }
 for(const x of [-42.086,-19.357])box(x,6.914,22.55,.503,.334,44.99,stahl)
 kranbahn(r,19.447)
 for(let j=0;j<2;j++)for(let i=0;i<3;i++)
   kessel(r,-38.245+j*14.184,8.146+i*13.752,3.013+.76*((i+2*j)%4),[0xabb5b5,0x849497,0xb4afa7][(i+j)%3],158+j*3+i)
 for(let j=0;j<2;j++){
   const d=9.142+21.466*j
   block(-31.173,d,3.575,8.003)
   for(const s of beide){
     box(-31.173,.388,d+s*2.386,3.578,.776,.534,0x34526d)
     for(const a of beide)cyl(-31.173+a*.894,.833,d+s*2.386,.474,.63,.474,anthrazit,0,0,q)
   }
   cyl(-31.173,2.185,d,3.016,7.798,3.016,0xa6afb0,6,0,q)
   for(let i=-2;i<=2;i++)cyl(-31.173,2.185,d+i*1.846,3.071,.098,3.071,stahl,0,0,q)
   cyl(-31.173,3.856,d-1.166,.782,.557,.782,alu)
   cyl(-31.173,4.131,d-1.166,.983,.117,.983,stahl)
   for(const s of beide){
     cyl(-31.173,2.185,d+s*3.928,3.084,.067,3.084,anthrazit,0,0,q)
     cyl(-31.173,2.185,d+s*3.975,2.937,.05,2.937,alu,0,0,q)
     cyl(-31.173,2.185,d+s*4.127,1.049,.319,1.049,blau,0,0,q)
   }
 }
 for(let i=0;i<3;i++)arbeit(r,-38.14+7.317*i,43.83,i,blau)
 for(const u of [-36.529,-24.691])band(r,u,44.96,0,11.422,5.34,3.911,stahl,10)
 sign('KESSELBAU',-30.572,3.017,44.979,4.597,.645,creme,blau)
 for(let j=0;j<15;j++)for(const x of [-33.949,-28.371])
   box(x,.005,1.515+j*2.923,.099,.01,2.554,gelb)
}

// Paternoster mit beladenen Gondeln und mehreren Profilquerschnitten.
function profilregal(r,x,d){
 const {box,block,cyl,sign}=r
 block(x,d,8.593,2.462)
 box(x,2.21,d+.98,8.327,4.43,.446,anthrazit)
 for(const s of beide){
   const a=x+s*3.913
   box(a,2.199,d,.763,4.39,2.308,blau)
   box(a,2.237,d-1.153,.502,3.918,.032,0x7295af)
   for(let j=0;j<6;j++)cyl(a,.441+j*.683,d-1.224,.353,.105,.353,stahl,0,0,q)
 }
 box(x,4.129,d,8.476,.571,2.423,blau)
 sign('PROFILLAGER',x,4.106,d-1.269,3.968,.365,creme,blau)
 for(let j=0;j<6;j++){
   const y=.179+j*.618
   box(x,y,d,7.367,.134,2.137,grau)
   for(let k=0;k<3;k++){
     const v=d-.785+.538*k,c=[alu,stahl,0x93a7a7][(k+j)%3]
     if(j%2===0)cyl(x,y+.232,v,.285,6.771,.285,c,0,0,0,q)
     else box(x,y+.229,v,6.76,.288,.301,c)
   }
   for(let i=-2;i<=2;i++){
     box(x+i*1.464,y+.197,d-1.077,.085,.329,.121,gelb)
     box(x+i*1.464,y+.059,d-.87,.094,.085,.414,gelb)
   }
   sign('0'+(j+1),x-2.528,y,d-1.143,.289,.118,creme,blau)
 }
}

function maschine(r,x,d,n){
 const {box,block,cyl,sign}=r
 const c=[blau,mint,0x4d687b][n]
 block(x,d,5.508,2.641)
 box(x,.324,d,5.381,.647,2.371,anthrazit)
 box(x,1.526,d+.642,5.286,2.105,1.075,c)
 box(x,.931,d-.459,5.297,.552,1.441,grau)
 box(x,2.696,d+.156,5.402,.319,2.12,c)
 for(const s of beide){
   box(x+s*2.291,1.622,d-.177,.687,2.127,1.665,c)
   for(let j=0;j<6;j++)box(x+s*2.291,.864+j*.089,d-1.023,.408,.042,.032,anthrazit)
 }
 box(x,1.279,d-.543,3.951,.115,.833,alu)
 for(const s of beide){
   box(x+s*.811,2.456,d-.421,.152,.298,.142,alu)
   box(x+s*.811,2.188,d-.421,.271,.252,.291,anthrazit)
   cyl(x+s*.811,1.893,d-.421,.096,.372,.096,alu)
 }
 for(let j=0;j<6;j++)box(x,1.383+j*.076,d-.537,2.909,.069,.543,j%2?stahl:grau)
 box(x,2.31,d-.734,3.971,.304,.166,gelb)
 for(let j=-6;j<=6;j++)box(x+j*.288,2.31,d-.826,.125,.296,.027,anthrazit,0,0,0,-.386)
 box(x,1.92,d-.903,3.863,1.239,.041,0x7a919a,8)
 box(x+2.16,1.874,d-1.122,.715,.978,.319,creme)
 box(x+2.16,2.009,d-1.288,.548,.374,.027,anthrazit)
 for(let j=0;j<4;j++)cyl(x+1.964+.129*j,1.644,d-1.316,.084,.087,.084,[rot,mint,stahl,gelb][j],0,0,q)
 sign(['BLECH','BEARBEITUNG','PROFILE'][n],x,2.695,d-.958,2.483,.208,creme,c)
}

function rahmentisch(r,x,d,n){
 const {box}=r
 tisch(r,x,d,5.377,2.147,stahl)
 box(x,.951,d,5.381,.072,2.162,0x778890)
 for(let j=-1;j<=1;j++){
   const u=x+j*1.537,f=j===0?blau:alu
   for(const s of beide){
     box(u+s*.663,1.052,d,.067,.132,1.806,f)
     box(u,1.052,d+s*.866,1.271,.132,.073,f)
     box(u+.456*s,1.068,d-.984,.081,.191,.306,rot)
   }
   if(n)for(let i=-3;i<=3;i++)box(u+i*.15,1.052,d,.043,.051,1.681,f)
   else box(u,1.053,d,1.219,.032,1.658,0x80a8b9,8)
 }
}

function metallbau(r){
 const {box,sign,block}=r
 for(let j=0;j<5;j++){
   const d=17.431+j*6.062
   for(const u of [-16.896,-10.923,-5.376,1.322])leiste(r,u,4.806,d,5.408,5.183)
   box(-7.553,5.109,d-2.562,22.522,.205,.205,stahl)
 }
 for(const x of [-13.47,-5.78]){
   rahmentisch(r,x,17.587,x<-10)
   rahmentisch(r,x,36.151,x>-10)
 }
 for(const [i,d] of [22.343,27.57,32.144].entries()){
   maschine(r,-14.14,d,i)
   arbeit(r,-6.325,d,i,blau)
 }
 profilregal(r,-11.861,42.896)
 for(let i=0;i<3;i++){
   const x=6.163+3.361*i
   for(let j=0;j<3;j++)leiste(r,x,4.722,28.245+j*6.805,5.719,5.074)
 }
 // Vor der Verladung stehen fertige Türen, Fensterelemente und
 // verzinkte Geländer in Stahlgestellen mit hölzernen Abstandhaltern.
 for(let i=0;i<4;i++){
   const x=i%2?11.937:5.676,d=i<2?30.087:39.53
   block(x,d,3.77,2.486)
   box(x,.144,d,3.754,.288,2.493,stahl)
   for(const s of beide)box(x+1.803*s,1.434,d,.133,2.823,.185,blau)
   for(let j=0;j<5;j++){
     const v=d+(j-2)*.388
     for(const s of beide){
       box(x+s*1.528,1.494,v,.148,2.428,.119,j%2?alu:stahl)
       box(x,1.494+s*1.156,v,3.116,.139,.132,j%2?alu:stahl)
     }
     if(i%2)for(let k=-5;k<=5;k++)box(x+.244*k,1.515,v,.039,2.221,.049,alu)
     else{
       box(x,1.504,v,2.902,2.226,.043,0x7190a7,8)
       box(x,1.504,v,.092,2.281,.106,stahl)
     }
   }
 }
 for(let j=0;j<3;j++)band(r,15.02,28.621+j*6.357,-q,5.924,3.24,2.018,stahl,6)
 for(const u of [-2.83,8.57])band(r,u,45.011,0,10.433,3.582,2.07,stahl,8)
 sign('VERSAND',8.59,2.208,44.951,4.213,.497,creme,blau)
 for(let j=0;j<10;j++)for(const s of beide)box(.803+1.299*s,.007,15.961+2.871*j,.072,.014,2.562,gelb)
 for(const u of [-16.927,2.483]){
   box(u,4.113,15.24,2.905,.677,.243,blau)
   sign(u<0?'SCHLOSSEREI':'MONTAGE',u,4.09,15.074,2.753,.387,creme,blau)
   for(const s of beide)box(u+1.231*s,4.79,15.24,.051,.742,.057,stahl)
 }
}

export function lanz(r){
 empfang(r)
 kesselbau(r)
 metallbau(r)
}

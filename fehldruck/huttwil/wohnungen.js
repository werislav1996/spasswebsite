// Flos, Huttwil. Freie Beispielwohnungen auf den zwei Wohngeschossen.
// Materialvorlage sind die Innenaufnahmen des Projektblatts von HRS.
// https://a.storyblok.com/f/314427/ee0577fb9b/huttwil-uberbauung-flos-de-2021.pdf
// Die Raumfolge ist fürs Spiel gestaltet, die Wohnungen sind unbewohnt.
const putz=0xf5f0e5,gips=0xe1ddd4,weiss=0xfffcf5,holz=0xd5af79,nuss=0x8c5c41,
 grau=0xb3b7b3,alu=0x939a9d,tinte=0x353a3c,licht=0xffefc7,glas=0x8fbcc5,
 rosa=0xc69a92,blau=0x3e7187,rot=0xa64635,laub=0x547545,mint=0x9ecbc2,
 gelb=0xeab64e,salbei=0x8b9f80,leinen=0xd5c6ac,beide=[-1,1],pi=Math.PI
const bezug=[blau,rot,salbei,0xcc8e66,0x546464,0x9e756f]

// Lokale Innenwand. u verläuft entlang der Wand, positive v in den Raum.
function wand(r,x,d,a=0){
 const c=Math.cos(a),s=Math.sin(a)
 const X=(u,v)=>x+c*u+s*v,D=(u,v)=>d+s*u-c*v
 const form=art=>(u,y,v,b,h,t,f,m=0,beta=0,rx=0,rz=0)=>
   r[art](X(u,v),y,D(u,v),b,h,t,f,m,a+beta,rx,rz)
 const block=(u,v,b,t)=>r.block(X(u,v),D(u,v),b,t,a)
 return {box:form('box'),cyl:form('cyl'),ell:form('ell'),block}
}
function trennung(r,x,d,b,t){
 r.box(x,r.h*.5,d,b,r.h,t,putz)
 r.box(x,.073,d,b+(b<t?.034:0),.143,t+(b<t?0:.034),nuss,19)
 r.block(x,d,b,t)
}

function einlass(r,x,v,t,d,seite,nr){
 const h=r.h,b=1.364,a=seite*pi/2
 const l=d-b*.5,z=d+b*.5
 trennung(r,x,(v+l)/2,.168,l-v)
 trennung(r,x,(t+z)/2,.168,t-z)
 r.box(x,(2.213+h)/2,d,.166,h-2.213,b,putz)
 r.box(x,2.215,d,.231,.086,b+.077,nuss,19)
 for(const i of beide)r.box(x,1.119,d+i*(b*.5-.028),.219,2.236,.073,nuss,19)
 // Geöffneter Flügel liegt an der Raumseite, die Klingel am Gang.
 const f=wand(r,x,d,a)
 f.box(1.339*seite,1.096,-.149,1.256,2.171,.069,holz,19)
 f.box(1.841*seite,1.014,-.228,.184,.038,.101,tinte)
 f.block(1.339*seite,-.162,1.256,.115)
 f.box(.902,1.287,.111,.127,.218,.067,alu)
 f.box(.902,1.308,.153,.064,.065,.022,weiss)
 r.sign(nr,x+.115*seite,1.684,d+1.024*seite,.461,.238,weiss,tinte,a)
}

function fenster(r,x,d,b,a,gardine){
 const f=wand(r,x,d,a),n=Math.ceil(b/1.354),w=b/n
 f.box(0,1.304,.079,b,2.485,.156,tinte)
 for(let i=0;i<n;i++){
   const u=w*(i+.5-n/2)
   f.box(u,1.313,.157,w-.061,2.331,.043,0xcae5e2,12)
   f.box(u,.517,.184,w-.064,.731,.019,0x9ca9a0)
   f.box(u,1.312,.215,w-.079,2.322,.028,glas,8)
   f.box(u-.063,1.294,.247,.122,2.149,.016,weiss,12,0,0,.186)
 }
 f.box(0,.126,.129,b+.057,.116,.262,alu)
 f.box(0,2.548,.189,b+.147,.076,.346,putz)
 if(gardine){
   for(const s of beide){
     for(let i=0;i<5;i++){
       f.box(s*(b*.5-.076*i),1.347,.286+.036*(i%2),.093,2.313,.058,i%2?putz:leinen)
     }
   }
 }
 f.block(0,.173,b+.086,.332)
}
function parkett(r,l,x,a,b){
 const n=Math.ceil((x-l)/.365),w=(x-l)/n
 for(let i=0;i<n;i++){
   const c=[0xe3c197,0xd8b386,0xe3be90,0xe0be99,0xe6c497][(i*3+r.nr)%5]
   r.box(l+(i+.5)*w,.012,(a+b)/2,w-.002,.022,b-a,c,19)
 }
}
function decke(r,x,d,haengt=false){
 if(haengt){
   r.cyl(x,(r.h+2.197)/2,d,.017,r.h-2.197,.017,tinte)
   r.ell(x,2.078,d,.456,.309,.456,tinte)
   r.cyl(x,1.995,d,.403,.041,.403,licht,12)
 }else{
   r.cyl(x,r.h-.058,d,.461,.113,.461,alu)
   r.cyl(x,r.h-.122,d,.419,.029,.419,licht,12)
 }
}
function pflanze(r,x,y,d,h){
 r.cyl(x,y+h*.173,d,.384*h,.346*h,.384*h,nuss)
 for(let k=0;k<6;k++){
   const a=k*2.399
   r.ell(x+h*.146*Math.sin(a),y+h*.614,d-h*.146*Math.cos(a),h*.196,h*.689,h*.084,
     k%2?laub:salbei,0,a,-.402-.131*(k%3))
 }
}
function bild(r,x,d,a,c){
 const f=wand(r,x,d,a)
 f.box(0,1.65,.045,1.614,1.041,.074,nuss)
 f.box(0,1.65,.094,1.574,1.002,.031,weiss)
 f.box(0,1.65,.125,1.348,.813,.031,c)
 f.ell(-.22,1.819,.157,.293,.293,.022,licht)
 f.ell(.13,1.528,.186,.972,.35,.043,salbei)
 f.ell(-.139,1.424,.207,1.055,.311,.026,laub)
 f.box(0,1.319,.236,1.346,.157,.023,blau)
}

// Einbauküchen mit hellgrauen Fronten, Chromstahl, versenktem Kochfeld
// und Waschmaschine unter dem Tumbler.
function kueche(r,x,d,a,n,waschen){
 const f=wand(r,x,d,a),b=n*.582
 f.box(0,.438,.307,b,.832,.601,grau)
 f.box(0,.904,.342,b+.037,.081,.684,alu)
 for(let i=0;i<n;i++){
   const u=.582*(i+.5-n/2)
   f.box(u,.477,.624,.565,.738,.042,i===1?tinte:grau)
   f.box(u,.748,.658,.342,.022,.039,tinte)
   f.box(u,1.843,.189,.568,.778,.363,grau)
   if(i!==1&&i!==n-2)f.box(u,1.516,.38,.224,.02,.029,tinte)
   if(i===1){
     f.box(u,.955,.33,.561,.023,.49,tinte)
     for(const s of beide)f.cyl(u+s*.127,.971,.315,.192,.012,.192,stahlgrau)
     f.box(u,.421,.657,.46,.361,.023,0x50595e)
     f.box(u,1.47,.273,.607,.096,.539,alu)
   }else if(i===n-2){
     f.box(u,.956,.327,.505,.024,.382,stahlgrau)
     f.cyl(u,1.077,.109,.034,.278,.034,tinte)
     f.box(u,1.204,.214,.034,.033,.218,tinte)
   }
 }
 f.box(0,1.444,.344,b-.167,.027,.049,licht,12)
 f.block(0,.343,b+.026,.683)
 if(waschen){
   const u=(b+.674)/2
   f.box(u,1.12,.327,.656,2.219,.655,grau)
   for(const h of [.503,1.395]){
     f.box(u,h,.674,.602,.867,.057,weiss)
     f.cyl(u,h-.076,.715,.454,.05,.454,alu,0,0,pi/2)
     f.cyl(u,h-.076,.749,.352,.022,.352,tinte,0,0,pi/2)
     f.cyl(u+.165,h+.333,.718,.081,.043,.081,tinte,0,0,pi/2)
   }
   f.block(u,.376,.651,.752)
 }
}
const stahlgrau=0x626d73
function bad(r,a){
 const v=a+.108
 r.box(-3.54,.042,a+2.019,2.277,.036,3.828,0xa6b5ac,60)
 const f=wand(r,-3.535,v,pi)
 f.box(0,1.229,.063,2.302,2.446,.089,mint)
 for(let i=-3;i<=3;i++)f.box(i*.287,1.229,.114,.014,2.442,.018,milch)
 for(let i=1;i<=8;i++)f.box(0,i*.278,.114,2.302,.013,.018,milch)
 f.box(.574,.322,.649,.956,.533,1.109,weiss)
 f.box(.574,.598,.654,.789,.029,.891,0xc7d9d8)
 f.box(.091,1.416,.546,.032,1.759,.865,glas,8)
 f.box(.091,1.416,.991,.039,1.774,.039,alu)
 f.cyl(.582,1.421,.174,.041,1.436,.041,alu)
 f.cyl(.582,2.087,.294,.229,.057,.229,alu)
 f.box(.584,1.066,.212,.321,.055,.087,alu)
 f.box(-.586,.821,.14,.226,.149,.048,weiss)
 f.box(-.586,.826,.171,.129,.072,.025,alu)
 f.box(-.586,.327,.223,.307,.29,.241,weiss)
 f.ell(-.586,.37,.416,.487,.292,.694,weiss)
 f.ell(-.586,.517,.431,.415,.034,.599,milch)
 f.block(0,.653,2.221,1.258)
 const g=wand(r,-2.304,a+2.428,-pi/2)
 g.box(0,.507,.258,.933,.705,.516,weiss)
 g.ell(0,.864,.292,.759,.151,.47,weiss)
 g.cyl(0,1.029,.133,.04,.228,.04,alu)
 g.box(0,1.579,.064,.969,.908,.118,grau)
 g.box(0,1.579,.138,.891,.826,.036,0xabc5c9)
 g.box(0,2.081,.143,.973,.057,.161,licht,12)
 g.block(0,.269,.943,.519)
 decke(r,-3.716,a+2.47)
}
const milch=0xd3ded8


function schlafplatz(r,x,d,breit,c){
 const b=breit?1.872:1.331
 r.box(x,.287,d,b,.433,2.15,nuss,19)
 r.box(x,.554,d,b-.074,.224,2.113,weiss)
 r.box(x,.529,d-1.09,b,.98,.098,c)
 for(const s of beide)r.box(x+s*b*.237,.727,d-.754,b*.434,.166,.511,weiss,0,s*.051,-.166)
 r.box(x,.697,d+.265,b-.049,.152,1.492,weiss)
 r.box(x,.79,d+.615,b+.034,.074,.491,c)
 r.block(x,d-.05,b,2.213)
 const p=x+b/2+.292
 r.box(p,.282,d-.753,.477,.491,.559,holz,19)
 r.cyl(p,.694,d-.741,.039,.361,.039,alu)
 r.cyl(p,.938,d-.741,.301,.287,.301,licht,12)
 r.block(p,d-.753,.491,.56)
}

function esstisch(r,x,d,c,kompakt){
 const b=kompakt?.692:1.104,t=kompakt?.8:1.277
 r.cyl(x,.411,d,.172,.782,.172,tinte)
 r.cyl(x,.067,d,.564,.096,.564,grau)
 r.box(x,.821,d,b,.074,t,holz,19)
 for(const s of beide){
   const u=x+(b*.5+.228)*s
   r.box(u,.464,d,.447,.065,.463,c)
   r.box(u+s*.226,.723,d,.059,.541,.465,c)
   for(const i of beide)r.box(u,.232,d+i*.193,.334,.442,.043,nuss,19)
   r.cyl(x+s*.338*b,.879,d,.249,.031,.249,weiss)
 }
 r.cyl(x,.974,d-.095,.122,.221,.122,c)
 r.ell(x,1.107,d-.095,.168,.174,.168,laub)
 r.block(x,d,b+.973,t)
 decke(r,x,d,true)
}

function sofa(r,x,d,c){
 const f=wand(r,x,d,pi/2)
 f.box(0,.332,0,2.18,.494,.871,c)
 f.box(0,.67,-.359,2.184,.559,.252,c)
 for(const i of beide){
   f.box(i*.484,.569,.039,.936,.169,.726,c)
   f.box(i*1.009,.564,.025,.179,.301,.864,c)
   f.box(i*.584,.762,-.146,.393,.407,.154,i<0?milch:leinen,0,.091*i,-.14,.122*i)
 }
 f.block(0,0,2.19,.911)
 f.cyl(0,.42,1.335,.819,.072,.819,nuss)
 f.cyl(0,.214,1.335,.138,.412,.138,tinte)
 f.box(.029,.486,1.27,.384,.044,.257,rot,0,.13)
 f.box(0,.523,1.315,.294,.034,.206,weiss,0,.076)
 f.block(0,1.335,.819,.819)
 f.box(0,.038,.914,2.943,.021,2.49,leinen)
 for(const i of beide)f.box(i*1.319,.054,.914,.083,.014,2.48,c)
}

function garderobe(r,x,d,a,b){
 const f=wand(r,x,d,a),n=Math.ceil(b/.53)
 f.box(0,1.256,.283,b,2.497,.55,grau)
 for(let i=0;i<n;i++){
   const u=b*((i+.5)/n-.5)
   f.box(u,1.283,.582,b/n-.015,2.363,.061,milch)
   f.box(u-.108,1.097,.638,.033,.446,.039,alu)
 }
 f.block(0,.327,b,.643)
}
function spiegeln(r,a,b){
 const z=d=>a+b-d,form=art=>(x,y,d,w,h,t,c,m=0,k=0,rx=0,rz=0)=>
   r[art](x,y,z(d),w,h,t,c,m,-k,-rx,rz)
 return {...r,box:form('box'),cyl:form('cyl'),ell:form('ell'),
   sign:(s,x,y,d,w,h,fg,bg,k=0)=>r.sign(s,x,y,z(d),w,h,fg,bg,pi-k),
   block:(x,d,w,t,k=0)=>r.block(x,z(d),w,t,-k)}
}

function wohnung(r,a,b,i,nr){
 const c=bezug[i%6]
 einlass(r,-2.2,a+.075,b-.075,a+5.58,1,nr)
 parkett(r,-9.585,-2.284,a+.077,b-.077)
 // Schlafraum und Bad mit je eigenem Türsturz. Die grosse
 // Schiebetür vor dem Bett bleibt zum Wohnraum hin offen.
 const d=a+4.051
 trennung(r,-4.838,a+2.019,.152,3.876)
 trennung(r,-5.073,d,1.649,.151)
 trennung(r,-2.631,d,.689,.151)
 r.box(-3.609,2.434,d,1.313,.511,.149,putz)
 for(const x of [-4.243,-2.982])r.box(x,1.09,d,.061,2.179,.189,mint)
 r.box(-7.735,2.477,d,3.691,.426,.141,putz)
 r.box(-8.494,1.22,d,2.097,2.181,.042,glas,8)
 for(const x of [-9.516,-8.493,-7.482])r.box(x,1.157,d,.057,2.249,.08,alu)
 for(const y of [.079,2.224])r.box(-8.493,y,d,2.112,.063,.085,tinte)
 r.block(-8.49,d,2.124,.088)
 fenster(r,-9.594,a+1.99,2.723,pi/2,true)
 fenster(r,-9.594,b-2.926,4.091,pi/2,true)
 schlafplatz(r,-7.473,a+1.276,true,c)
 garderobe(r,-4.942,a+1.909,-pi/2,2.801)
 decke(r,-7.191,a+2.934)
 bad(r,a)
 kueche(r,-5.514,b-.107,0,6,true)
 esstisch(r,-4.271,b-2.875,c,false)
 sofa(r,-8.396,b-3.315,c)
 decke(r,-7.726,b-3.126)
 pflanze(r,-8.782,.026,b-.82,.986)
 bild(r,-2.302,b-1.815,-pi/2,c)
}

function studio(r,a,b,i,nr){
 const c=bezug[i%6]
 einlass(r,.44,a+.077,b-.077,a+2.983,-1,nr)
 parkett(r,.528,4.494,a+.076,b-.076)
 kueche(r,2.721,a+.108,pi,5,false)
 garderobe(r,.544,a+1.064,pi/2,1.864)
 esstisch(r,2.718,a+2.416,c,true)
 fenster(r,4.489,a+3.309,3.859,-pi/2,true)
 fenster(r,4.49,b-2.059,2.125,-pi/2,false)
 // Die private Badnische im Studio ist geschlossen.
 const f=wand(r,1.281,b-1.756)
 f.box(0,r.h/2,.001,1.434,r.h,.127,putz)
 f.box(.669,r.h/2,-.819,.106,r.h,1.599,putz)
 f.box(0,1.109,.089,1.094,2.184,.049,holz,19)
 f.box(.414,1.087,.134,.15,.035,.072,tinte)
 f.block(0,-.749,1.444,1.827)
 schlafplatz(spiegeln(r,a,b),2.954,a+1.264,false,leinen)
 bild(r,.544,a+5.919,pi/2,c)
 decke(r,2.343,b-2.17)
 pflanze(r,3.911,.031,a+4.628,.817)
}

function gemeinschaft(r){
 // Die letzte Ecke des Flurs weitet sich zu einer kleinen Leseecke.
 const f=wand(r,-6.119,38.944)
 f.box(0,1.096,.186,5.963,2.158,.287,nuss,19)
 for(let j=0;j<5;j++){
   const h=.207+j*.389
   f.box(0,h,.369,5.92,.053,.276,holz,19)
   // Stehende Bände, Sammelschuber und liegende Stapel.
   for(let k=0;k<12;k++){
     const u=(k-5.5)*.485,m=(k*(k+3)+j*7+k*j+r.nr)%13
     const farbe=i=>[leinen,rot,grau,blau,gelb,putz,salbei,tinte,nuss][(i+m*3+k)%9]
     if(m%5===0){
       for(let i=0;i<3;i++)f.box(u-.016*i,h+.061+i*.069,.414,.344,.067,.191,farbe(i),0,i*.051)
     }else{
       const b=.187+.019*(m%4),y=.177+(m%6)*.023
       f.box(u-.119,h+.026+y/2,.403,b,y,.193,farbe(0))
       f.box(u+.079,h+.17,.39,.083,.287,.179,farbe(2))
       f.box(u+.163,h+.142,.392,.071,.229,.153,farbe(3))
     }
   }
 }
 f.block(0,.297,5.969,.572)
 f.box(0,2.272,.361,5.982,.071,.112,licht,12)
 fenster(r,-9.592,35.113,4.91,pi/2,true)
 parkett(r,-9.576,-2.302,31.854,38.93)
 sofa(r,-8.242,35.114,r.nr===1?rosa:blau)
 esstisch(r,-4.623,35.134,leinen,false)
 bild(r,-6.376,31.791,pi,blau)
 decke(r,-7.34,35.803)
 pflanze(r,-8.741,.051,32.716,.981)
}

export function wohnungen(r){
 const zwei=r.nr===2,links=zwei?[.4,11.036,21.389,31.696]:[.4,10.694,21.017,31.696]
 const rechts=zwei?[.4,10.77,19.932,29.127]:[.4,9.694,19.117,29.127]
 for(let i=0;i<3;i++){
   const j=i+(zwei?3:0),a=links[i],b=links[i+1],v=rechts[i],t=rechts[i+1]
   trennung(r,-5.895,b,7.391,.146)
   trennung(r,2.43,t,4.116,.146)
   wohnung(j%2?spiegeln(r,a,b):r,a,b,j,r.nr+['A','C','E'][i])
   studio(j%2?r:spiegeln(r,v,t),v,t,j+1,r.nr+['B','D','F'][i])
 }
 for(let d=2.204;d<32;d+=3.786)decke(r,-.793,d)
 for(let i=0;i<3;i++)bild(r,-2.099,links[i]+1.726,pi/2,bezug[i+(zwei?3:0)])
 for(const d of [31.807,35.854])decke(r,3.079,d)
 fenster(r,3.111,38.946,2.344,0,false)
 fenster(r,4.489,33.189,4.836,-pi/2,true)
 fenster(r,-.812,.414,2.02,pi,false)
 const f=wand(r,2.412,29.211,pi)
 f.box(0,1.314,.056,4.109,2.59,.079,rosa)
 r.sign('FLOS    /    '+r.nr+'. OG',2.472,1.791,29.334,2.181,.382,weiss,tinte,pi)
 pflanze(r,3.902,.016,30.121,.943)
 gemeinschaft(r)
}

// SCHÜRCH & CO AG, Luzernstrasse 24. Schauräume und Meisterbüro
// sind ein Spielentwurf zum Säge- und Hobelwerk. https://www.schuerch-holz.ch/
const pi=Math.PI,quer=pi/2,beide=[-1,1]
const fuss=0x252d2b,stahl=0x8c9391,gruen=0x284c3c,moos=0x647949,glas=0x91b4be
const rahmen=0x71442e,braun=0x965d3a,holz=0xc48e59,kiefer=0xe4bd81,creme=0xffefd5
const messing=0xcf9945,rot=0xb64d2b,lampe=0xfff7d5
const muster=[
 ['FICHTE',0xefcc91,0xc19056],['TANNE',0xead7ad,0xad875e],
 ['LÄRCHE',0xd99858,0x9e5936],['FÖHRE',0xeec287,0xa46646],
 ['AHORN',0xefd5ac,0xc99d69],['BUCHE',0xd49767,0xa46544],
 ['ESCHE',0xe1ba7c,0x9e6b48],['EICHE',0xc18d54,0x7b4828],
 ['KIRSCHE',0xb26e49,0x763e28],['NUSSBAUM',0x8e5a3a,0x502f26]
]

function stand(r,x,d,a=0){
 const c=Math.cos(a),s=Math.sin(a)
 const X=(u,v)=>x+u*c-v*s,D=(u,v)=>d+u*s+v*c
 const teil=f=>(u,y,v,w,h,t,b,m=0,j=0,rx=0,rz=0)=>r[f](X(u,v),y,D(u,v),w,h,t,b,m,a+j,rx,rz)
 const draht=(u,y,v,U,Y,V,w,b,t)=>r.wire(X(u,v),y,D(u,v),X(U,V),Y,D(U,V),w,b,t)
 const sperre=(w,t)=>r.block(x,d,w,t,a)
 const schild=(text,u,y,v,w,h,f,b)=>r.sign(text,X(u,v),y,D(u,v),w,h,f,b,a)
 return {box:teil('box'),cyl:teil('cyl'),ell:teil('ell'),draht,sperre,schild}
}

function schauwand(r,x,d,arten,titel){
 const f=stand(r,x,d,quer),w=arten.length*.881+.172
 f.sperre(w,.513)
 f.box(0,.208,0,w,.416,.503,rahmen,19)
 f.box(0,1.427,.162,w,2.229,.12,gruen)
 for(const s of beide)f.box(s*(w*.5-.042),1.343,0,.084,2.682,.426,rahmen,19)
 f.box(0,2.592,0,w,.155,.514,rahmen)
 f.box(0,2.498,-.161,w-.25,.043,.123,lampe,12)
 f.schild(titel,0,2.286,.065,1.779,.206,creme,gruen)
 for(const [i,[name,ton,kante]] of arten.entries()){
   const u=(i-(arten.length-1)/2)*.881
   f.schild(name,u,.247,-.288,.735,.136,creme,fuss)
   const anzahl=3+i%3
   for(let j=0;j<anzahl;j++){
     const X=u+(j-(anzahl-1)/2)*.782/anzahl
     const h=1.64-.058*((j+2*i)%3)
     f.box(X,.416+h*.5,-.02,.782/anzahl-.012,h,.209,ton,19)
     f.box(X+.191/anzahl,.416+h*.5,-.129,.014,h-.044,.013,kante)
     if((j+i)%2===0){
       const y=.721+.252*((i+2*j)%5)
       f.ell(X-.023,y,-.138,.073,.131,.021,kante)
       f.ell(X-.023,y,-.147,.028,.069,.017,rahmen)
     }
   }
 }
}

// Zwischen den Holzsprossen sind in der Tiefe die Träger, Leuchten
// und gestapelten Bohlen der Halle angedeutet.
function innenfenster(r,d,b,j){
 const f=stand(r,r.r-.027,d,-quer)
 f.box(0,1.537,0,b,1.814,.052,0xc1d4d1)
 f.box(0,2.178,-.043,b,.147,.033,gruen)
 f.box(0,.952,-.044,b,.631,.032,0x849393)
 for(const s of beide){
   f.box(s*b*.246,2.039,-.062,b*.33,.047,.044,lampe,12)
   f.draht(s*b*.444,1.617,-.065,s*b*.207,2.178,-.065,.069,gruen,'box')
   for(let k=0;k<5-j%2;k++){
     const u=s*b*.244,y=.806+.137*k
     f.box(u,y,-.079,b*.388,.098,.047,(k+j)%2?holz:kiefer,19)
     for(const v of beide)f.box(u+v*.128*b,y+.065,-.067,.076,.037,.042,rahmen)
   }
 }
 f.box(0,1.537,-.127,b,1.786,.019,glas,8)
 for(const t of [-.49,-.3,-.1,.1,.3,.49])f.box(b*t,1.537,-.145,.093,1.809,.115,rahmen,19)
 for(const y of [.666,1.953,2.41])f.box(0,y,-.154,b+.073,.093,.127,rahmen,19)
 f.box(0,.591,-.131,b+.179,.089,.264,holz,19)
}

// Querschnitt, Splintholz, Jahresringe und versetztes Mark.
function querschnitt(f,u,y,v,b,art){
 const [name,ton,rand]=muster[art]
 f.cyl(u,y,v,b,.146,b,rahmen,0,0,quer)
 for(let j=0;j<15;j++){
   const w=b*(.913-j*.058)
   f.cyl(u+j*.0025,y+j*.002,v-.078-.006*j,w,.016,w,j%2?rand:ton,0,0,quer)
 }
 for(let j=0;j<4;j++){
   const a=art*1.1+j*1.57
   const p=u+.446*b*Math.sin(a),q=y+.446*b*Math.cos(a)
   f.draht(p,q,v-.131,p-.114*Math.sin(a),q-.114*Math.cos(a),v-.152,.019,rahmen)
   f.draht(p-.114*Math.sin(a),q-.114*Math.cos(a),v-.152,
     p-.161*Math.sin(a+.163),q-.161*Math.cos(a+.163),v-.154,.012,rahmen)
 }
 f.schild(name,u,.544,v-.167,.992,.159,creme,gruen)
}

function stirnholz(r){
 const f=stand(r,-8.099,.617,pi)
 f.sperre(6.218,.346)
 f.box(0,1.324,.103,6.213,2.448,.134,rahmen,19)
 for(let j=0;j<32;j++)f.box((j-15.5)*.191,1.306,.036,.174,2.409,.052,j%3?braun:holz,19)
 for(let i=0;i<3;i++)querschnitt(f,(i-1)*1.884,1.437,-.051,1.286+.107*(i%2),[2,7,5][i])
 f.schild('SCHÜRCH   &   CO   AG',0,2.356,-.056,3.625,.313,creme,gruen)
 for(const s of beide)f.schild('HUTTWIL',s*2.394,2.356,-.058,.874,.165,creme,gruen)
}

function gesellenstueck(r){
 const f=stand(r,-8.079,4.296)
 f.sperre(3.492,2.542)
 for(const k of beide){
   f.box(.996*k,.409,0,.127,.822,1.037,fuss)
   f.box(.996*k,.084,0,.579,.142,1.011,fuss)
   for(let j=-1;j<=1;j++){
     const u=j*1.027
     f.box(u,.482,k*.916,.712,.092,.506,holz,19)
     for(const s of beide){
       f.box(u+s*.271,.229,k*.916,.073,.458,.402,rahmen,19)
       f.box(u+s*.267,.726,k*1.116,.055,.557,.067,gruen)
     }
     f.box(u,.876,k*1.153,.751,.259,.091,gruen,0,0,k*.117)
   }
 }
 for(const s of beide){
   f.box(0,.853,.313*s,3.461,.112,.598,holz,19)
   for(let k=0;k<14;k++){
     const u=(k-6.5)*.246,v=s*(.619+.023*Math.cos(k*1.617))
     f.box(u,.848,v,.252,.102,.099,braun,19,.087*Math.sin(k))
   }
 }
 f.box(0,.854,0,3.433,.082,.043,gruen)
 for(let j=0;j<3;j++){
   const u=(j-1)*1.062
   for(const s of beide){
     const k=(j+2*s+3)%10
     f.box(u,.947,.321*s,.685,.075,.29,muster[k][1],19,.092*s)
     f.box(u,.997,.307*s,.633,.038,.276,muster[(k+3)%10][1],19,.177*s)
   }
 }
 r.box(-8.079,2.406,4.296,2.941,.117,.186,gruen)
 r.box(-8.079,2.338,4.296,2.783,.025,.163,lampe,12)
 for(const s of beide)r.wire(-8.079+s*1.254,2.406,4.296,-8.079+s*1.254,r.h,4.296,.022,fuss)
}

function profiltisch(r){
 const f=stand(r,-7.529,8.836,quer)
 f.sperre(3.297,1.252)
 f.box(0,.108,0,3.18,.216,1.136,fuss)
 f.box(0,.578,0,3.223,.782,1.218,gruen)
 f.box(0,.986,0,3.297,.082,1.252,kiefer,19)
 for(const s of beide)for(let j=-2;j<=2;j++){
   const u=j*.631,k=j+2+(s>0?5:0),[name,ton,kante]=muster[k]
   f.box(u,.586,s*.615,.612,.679,.062,ton,19)
   f.box(u,.727,s*.664,.193,.035,.049,rahmen)
   f.box(u+.033,1.13,s*.311,.443,.209,.394,ton,19)
   for(let i=0;i<3;i++)f.box(u+(i-1)*.113,1.262,s*.313,.078,.066+.022*((i+j+2)%3),.396,kante,19)
   f.box(u-.204,1.134,s*.313,.046,.078,.315,kante)
   r.sign(name,-7.529-.669*s,.397,8.836+u,.496,.102,creme,gruen,-s*quer)
 }
}

function plaene(r){
 const f=stand(r,-6.426,18.566)
 f.sperre(3.266,.89)
 f.box(0,.642,0,3.232,1.284,.829,rahmen,19)
 for(const s of beide){
   for(let j=0;j<8;j++){
     const u=s*.796,y=.164+j*.141
     f.box(u,y,-.414,1.537,.124,.064,holz,19)
     for(const k of beide)f.box(u+.499*k,y,-.465,.189,.038,.058,fuss)
     f.box(u,y,-.453,.366,.077,.017,creme)
   }
   f.box(1.134*s,1.856,.138,.798,1.065,.086,gruen)
   f.box(1.134*s,1.864,.084,.726,.959,.037,creme)
   for(let i=-3;i<=3;i++){
     f.box(1.134*s+.084*i,1.862,.058,.013,.808,.015,stahl)
     f.box(1.134*s,1.862+.092*i,.058,.642,.013,.014,stahl)
   }
 }
 f.box(0,1.292,0,3.258,.071,.877,kiefer,19)
 f.box(0,1.954,.354,3.232,1.256,.161,braun,19)
 for(let i=-2;i<=2;i++)f.box(i*.673,2.331,.279,.039,.694,.086,rahmen,19)
 for(let i=-2;i<=2;i++)f.cyl(i*.181,1.779,.113,.178,.923+.117*((i+2)%3),.178,creme)
 f.schild('PLANARCHIV',0,2.639,.188,1.937,.216,creme,gruen)
}

function meister(r){
 const f=stand(r,-6.317,15.189)
 f.sperre(2.663,1.173)
 f.box(0,.812,0,2.652,.113,1.171,holz,19)
 for(const s of beide)f.box(1.169*s,.403,0,.125,.806,.968,fuss)
 f.box(.721,.406,.047,.639,.742,.842,rahmen)
 for(let i=0;i<3;i++){
   f.box(.716,.191+i*.214,.486,.597,.183,.051,holz,19)
   f.box(.716,.191+i*.214,.528,.234,.046,.057,rahmen)
 }
 f.box(.707,.937,-.089,.333,.117,.178,fuss)
 f.box(.707,1.117,-.089,.085,.327,.059,stahl)
 f.box(.707,1.367,-.089,.866,.518,.081,fuss)
 f.box(.707,1.367,-.037,.809,.446,.029,0x456874)
 for(let j=0;j<8;j++)f.box(.471,1.266+j*.026,-.014,.068+.021*j,.013,.019,lampe)
 f.box(.72,.901,.289,.596,.046,.146,fuss)
 f.box(-.391,.887,-.008,1.241,.034,.804,creme)
 for(let j=0;j<7;j++)f.box(-.311,.918,(j-3)*.093,.782,.031,.037,j%2?braun:kiefer,19)
 f.box(-.271,.945,.264,.864,.022,.041,messing,0,-.205)
 for(let i=0;i<3;i++)f.cyl(-1.124+.071*i,.936,.016,.079,.914,.079,creme,0,0,quer)
 f.cyl(.176,.982,-.389,.154,.244,.154,gruen)
 for(let j=-2;j<=2;j++)f.draht(.176,.992,-.389,.176+j*.049,1.245-.027*(2+j),-.418,.019,j%2?rot:messing)
 r.block(-6.677,16.637,.803,.773)
 r.cyl(-6.677,.298,16.637,.127,.509,.127,stahl)
 r.box(-6.677,.555,16.637,.673,.151,.67,gruen)
 r.box(-6.677,.872,16.931,.682,.619,.123,gruen,0,0,.092)
 for(let i=0;i<5;i++){
   const a=i*pi*.4,x=-6.677+.361*Math.sin(a),d=16.637+.361*Math.cos(a)
   r.wire(-6.677,.178,16.637,x,.117,d,.058,fuss)
   r.ell(x,.074,d,.106,.138,.118,fuss)
 }
}

function zimmerpflanze(r,x,d,h){
 r.block(x,d,.529,.538)
 r.box(x,.246,d,.497,.492,.501,gruen)
 for(let i=-2;i<=2;i++)for(const s of beide){
   r.box(x+.091*i,.284,d+.257*s,.065,.409,.038,holz,19)
   r.box(x+.258*s,.284,d+.093*i,.039,.409,.063,holz,19)
 }
 r.box(x,.507,d,.542,.06,.54,rahmen,19)
 for(let j=0;j<8;j++){
   const a=j*2.4
   for(let k=1;k<=2;k++){
     const t=(h+.113*(j%3))*(.414*k),u=x+.123*k*Math.sin(a),v=d+.123*k*Math.cos(a)
     r.wire(x,.514,d,u,t,v,.02,moos)
     r.ell(u,t+.142,v,.164,.396,.062,k===2?gruen:moos,0,a,.572)
   }
 }
}

// Die Lochwand trägt einen Fuchsschwanz, drei Winkel und Stechbeitel.
function werkzeug(r){
 const f=stand(r,-8.516,17.422,quer)
 f.box(0,1.519,-.049,2.183,1.662,.082,rahmen,19)
 f.box(0,1.519,-.103,2.087,1.566,.041,kiefer,19)
 for(let i=-6;i<=6;i++)for(let j=-4;j<=4;j++)
   f.ell(.143*i,1.517+j*.157,-.13,.023,.023,.016,braun)
 f.box(-.214,2.061,-.163,1.115,.18,.035,stahl)
 for(let i=0;i<21;i++)f.box(-.712+.05*i,1.961,-.163,.033,.033,.03,stahl,0,0,0,pi/4)
 f.box(.499,2.053,-.169,.331,.286,.043,braun,19)
 f.box(.524,2.054,-.193,.156,.113,.013,rahmen)
 for(const s of beide)f.box(s*.872,1.517,-.159,.021,1.406,.031,messing)
 for(let k=0;k<3;k++){
   const u=-.728+.164*k
   f.box(u,1.271,-.159,.068,.541,.047,stahl)
   f.cyl(u,1.657,-.162,.083,.263,.087,braun,19)
   f.cyl(u,1.531,-.162,.088,.052,.092,messing)
   f.box(.156+k*.096,1.127+k*.082,-.152,.583,.044,.035,gruen)
   f.box(-.134+k*.096,1.406+k*.084,-.164,.062,.596,.057,gruen)
 }
 f.box(-.534,1.478,-.209,.618,.038,.032,messing)
 f.box(.281,.974,-.213,1.075,.069,.134,holz,19)
}

export function holzmuster(r){
 stirnholz(r)
 schauwand(r,-11.636,3.712,muster.slice(0,4),'NADELHOLZ')
 schauwand(r,-11.636,9.211,muster.slice(4),'LAUBHOLZ')
 // Höhe, Breite und Teilung folgen dem Fensterband in werkraum.js.
 for(const [j,d] of [3.14,8.511,14.125].entries())innenfenster(r,d,4.839,j)
 gesellenstueck(r)
 profiltisch(r)
 meister(r)
 plaene(r)
 werkzeug(r)
 zimmerpflanze(r,-11.426,1.117,1.548)
 zimmerpflanze(r,-4.823,1.106,1.349)
 zimmerpflanze(r,-4.836,12.76,1.042)
 zimmerpflanze(r,-11.389,5.966,1.084)
 for(const d of [1.452,6.16,10.942,13.865,17.497]){
   const w=d>12?4.094:7.608,x=d>12?-6.366:-8.12
   r.box(x,2.917,d,w,.192,.177,rahmen,19)
   for(const s of beide){
     r.box(x+s*w*.241,2.782,d,w*.399,.117,.178,fuss)
     r.box(x+s*w*.241,2.714,d,w*.377,.039,.156,lampe,12)
   }
 }
 for(const d of [2.542,4.841,7.322,9.392,11.644]){
   r.box(-11.315,2.895,d,.602,.174,.109,stahl)
   r.cyl(-11.03,2.731,d,.169,.278,.169,fuss)
   r.cyl(-11.03,2.568,d,.135,.053,.135,lampe,12)
 }
 r.sign('MEISTERBÜRO',-8.438,1.874,14.936,1.644,.205,creme,gruen,quer)
}

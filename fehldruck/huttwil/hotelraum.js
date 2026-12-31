// Hotel guter Hirte, Marktgasse 5. Trotte, Säli, Hirten-Saal und die drei
// Zimmerarten nach den Bildern des Hauses. Raumfolge und Wege frei gestaltet.
// https://www.guter-hirte.ch/ und https://www.guter-hirte.ch/hotel/
const rahm=0xfff6e1,licht=0xffedbd,putz=0xf6e8d2,tinte=0x292825,glas=0x99b7ba,
 nuss=0x65402c,holz=0xa26b3a,fichte=0xc58f5b,steg=0x724a31,rot=0x9e342f,
 blau=0x36495d,weiss=0xfffdf0,salbei=0x486442,gruen=0x235449,gold=0xd2a653,
 stahl=0x9ca4a6,stoff=0xdbcaa8,pi=Math.PI,quer=pi*.5,beide=[-1,1]

// u entlang der betrachteten Wand, v von der Wand aus in das Zimmer.
function platz(r,x,d,a=0){
 const c=Math.cos(a),s=Math.sin(a)
 const X=(u,v)=>x+c*u+s*v,D=(u,v)=>d+s*u-c*v
 const form=f=>(u,y,v,w,h,t,col,m=0,b=0,rx=0,rz=0)=>
   r[f](X(u,v),y,D(u,v),w,h,t,col,m,a+b,rx,rz)
 const block=(u,v,w,t)=>r.block(X(u,v),D(u,v),w,t,a)
 const sign=(text,u,y,v,w,h,fg=rahm,bg=gruen)=>r.sign(text,X(u,v),y,D(u,v),w,h,fg,bg,a)
 const wire=(u,y,v,U,Y,V,t,col)=>r.wire(X(u,v),y,D(u,v),X(U,V),Y,D(U,V),t,col)
 return {box:form('box'),cyl:form('cyl'),ell:form('ell'),wire,block,sign}
}
function trennwand(r,x,d,w,t){
 const quer=w>t
 r.box(x,r.h*.5,d,w,r.h,t,putz)
 r.box(x,.075,d,w+(quer?0:.023),.149,t+(quer?.023:0),nuss,19)
 r.block(x,d,w,t)
}
// Jeder Durchgang besitzt Laibung, Anschlag und einen geschlossenen Sturz.
function tuer(r,l,b,d,x,w,seite,nr){
 const a=x-w*.5,z=x+w*.5
 trennwand(r,(l+a)/2,d,a-l,.136)
 trennwand(r,(b+z)/2,d,b-z,.136)
 r.box(x,(2.178+r.h)/2,d,w,r.h-2.178,.135,putz)
 r.box(x,2.177,d,w+.083,.113,.207,nuss,19)
 for(const s of beide){
   r.box(x+s*(w-.06)/2,1.086,d,.089,2.172,.196,steg,19)
   r.box(x+s*(w-.098)/2,1.065,d,.033,2.13,.223,holz,19)
 }
 const f=platz(r,x,d,seite)
 f.sign(nr,w*.5+.279,1.623,.113,.418,.185,licht,nuss)
 f.box(w*.5+.267,1.107,.086,.104,.162,.043,stahl)
 f.box(w*.5+.267,1.116,.117,.082,.054,.021,rahm)
}
function lichtpunkt(r,x,d){
 r.cyl(x,r.h-.045,d,.35,.083,.35,nuss)
 r.cyl(x,r.h-.113,d,.301,.061,.301,licht,12)
}
function kugel(r,x,d,h){
 r.cyl(x,(r.h+h)/2,d,.022,r.h-h,.022,nuss)
 r.cyl(x,h+.062,d,.121,.154,.121,gold)
 r.ell(x,h-.106,d,.398,.302,.398,licht,12)
 r.ell(x,h-.09,d,.302,.372,.302,weiss,12)
}
function landschaft(f,u,y,w,j){
 f.box(u,y,.065,w,.671*w,.074,nuss,19)
 f.box(u,y,.113,w*.944,w*.614,.029,stoff)
 f.box(u,y,.139,w*.809,w*.498,.026,[0xb4d1d0,0xe7ba86,0xc5c2ae][j%3])
 f.ell(u+(j%2?.207:-.207)*w,y+.133*w,.16,w*.131,w*.131,.029,licht)
 f.ell(u-w*.101,y-w*.083,.168,w*.61,w*.18,.039,0x819079)
 f.ell(u+w*.127,y-w*.131,.186,w*.542,w*.198,.03,0x54684c)
 f.box(u,y-w*.208,.206,w*.803,w*.088,.021,0xa7b45f)
 f.box(u+.027*w,y-.055*w,.208,w*.163,w*.116,.025,rahm)
 f.box(u-.013*w,y+.032*w,.226,w*.043,w*.14,.036,rahm)
 f.box(u-.013*w,y+.109*w,.249,w*.069,w*.048,.024,rot,0,0,0,pi/4)
}
function aussicht(f,w,y,h,farbe,breit=false){
 const oben=y+h*.5
 f.box(0,y,.068,w+.118,h+.15,.119,steg,19)
 f.box(0,y,.142,w,h,.039,0xe2f0e6,12)
 f.box(0,y-h*.324,.171,w,.335*h,.027,0xabc4b6)
 for(const s of beide){
   f.box(s*w*.258,y-h*.366,.198,.42*w,h*.24,.027,s<0?0xd6bb94:0xe4cfaa)
   f.box(s*w*.258,y-h*.24,.211,.476*w,.056,.032,s<0?0x8c4937:0x995f42)
   f.box(s*w*.168,y-h*.336,.219,.059,.101,.023,0x677472)
 }
 f.box(0,y,.243,w,h,.022,glas,8)
 for(const i of breit?[-1.5,-.5,.5,1.5]:[0])f.box(i*w*.25,y,.271,.056,h,.069,fichte,19)
 f.box(0,oben-.227,.269,w,.067,.082,holz)
 f.box(0,y-h*.5,.215,w+.207,.069,.371,holz,19)
 f.box(0,oben+.098,.282,w+.367,.082,.127,steg)
 for(const s of beide)for(let j=0;j<4;j++){
   const u=s*(w*.5+.093-j*.069),v=.29+.025*(j%2)
   f.box(u,y-.117,v,.079,h+.407,.045,j%2?farbe:stoff)
   if(farbe===rot)for(let k=0;k<6;k++)f.box(u,oben-.18-k*.322,v+.03,.08,.038,.022,nuss)
 }
}
function bluete(f,u,y,v,farbe){
 f.cyl(u,y+.062,v,.107,.123,.107,rahm)
 for(let k=0;k<3;k++){
   const a=k*2.11,p=u+.048*Math.cos(a),z=v+.048*Math.sin(a),h=y+.216+.034*(k%2)
   f.wire(u,y+.108,v,p,h,z,.013,salbei)
   f.ell(p,h,z,.087,.074,.084,farbe)
   f.ell(p,h+.031,z,.042,.034,.05,gold)
 }
}
function stuhl(f,u,v,richtung,farbe){
 const z=v+richtung*.211
 for(const i of beide)for(const s of beide)f.box(u+i*.186,.234,v+s*.181,.039,.454,.044,nuss)
 f.box(u,.456,v,.445,.087,.474,farbe)
 for(const i of beide)f.box(u+i*.191,.677,z,.043,.599,.063,nuss)
 f.box(u,.831,z,.432,.249,.071,nuss,19)
 f.ell(u,.94,z,.424,.136,.072,nuss)
}
function gedeck(f,u,v,s,feier){
 f.cyl(u,.816,v,.274,.023,.274,weiss)
 f.cyl(u,.829,v,.212,.011,.212,rahm)
 f.box(u-.186*s,.813,v,.024,.014,.217,stahl)
 f.box(u+.186*s,.813,v,.017,.016,.232,stahl)
 f.cyl(u-.203*s,.91,v-.202*s,.076,.192,.076,glas,8)
 if(feier){
   for(let j=-1;j<=1;j++)f.box(u+j*.043,.899,v,.062,.128,.163,rot,0,.168*s,0,-j*.617)
 }else f.box(u,.842,v,.123,.021,.198,gruen,0,.064*s)
}
function gasttisch(r,x,d,n,feier=false){
 const f=platz(r,x,d),w=n*.836
 f.block(0,0,w,2.181)
 for(const s of beide)for(const k of beide)f.box(s*(w*.5-.124),.37,k*.368,.096,.74,.089,nuss)
 f.box(0,.745,0,w,.091,1.047,feier?weiss:holz,19)
 if(feier){
   for(const s of beide){
     f.box(s*w*.5,.586,0,.036,.395,1.064,rahm)
     f.box(0,.633,s*.521,w,.301,.034,weiss)
   }
 }else for(const s of beide)f.box(0,.794,s*.316,w-.116,.008,.376,0xdac09c)
 for(let i=0;i<n;i++){
   const u=(i+.5-n*.5)*.836
   for(const s of beide){
     stuhl(f,u,.79*s,s,feier?0x93835f:0x927355)
     gedeck(f,u,.302*s,s,feier)
   }
   if(i%3===0)bluete(f,u+.174,.798,.015,feier?0xf0bd2a:0xc8493a)
   if(feier&&i%3===1){
     f.cyl(u,.817,0,.146,.04,.146,gold)
     f.cyl(u,.966,0,.026,.31,.026,gold)
     f.cyl(u,1.26,0,.052,.372,.052,rot)
   }
 }
 if(!feier)kugel(r,x,d,2.231)
}
function taefel(f,w,h){
 f.box(0,h*.5,.035,w,h,.064,fichte,19)
 const n=Math.ceil(w/.178)
 for(let i=1;i<n;i++)f.box(w*(i/n-.5),h*.5,.073,.014,h-.013,.017,holz)
 f.box(0,h,.073,w,.104,.113,steg,19)
}
// Holzrahmen mit Spiegeln und die hellen Kugelpendel der Trotte.
function trotte(r){
 const b=Math.hypot(21.75,7.8)/6
 for(let i=1;i<6;i++){
   const x=b*(i+.5)-2.51-(i===5?.105:0)
   const f=platz(r,x,.272,pi)
   taefel(f,b-(i===5?.311:.109),.798)
   aussicht(f,b-(i===5?.749:.554),1.668,1.542,0xccbca5,true)
 }
 for(const [x,n] of [[3.884,2],[8.2,3],[12.752,2],[17.473,3]])gasttisch(r,x,2.259,n)
 for(const [x,n] of [[9.695,2],[13.622,3],[17.701,2]])gasttisch(r,x,6.677,n)
 for(let j=0;j<4;j++){
   const f=platz(r,20.364,1.473+j*1.994,-quer)
   taefel(f,1.989,1.128)
   f.box(0,1.839,.045,1.938,1.376,.087,holz,19)
   f.box(0,1.828,.106,1.765,1.213,.047,0x9eb5b7)
   f.box(0,1.828,.154,1.723,1.162,.045,glas,8)
   f.box(-.601,1.633,.176,.069,.697,.014,weiss,12,0,0,-.324)
 }
 for(const x of [2.034,6.271,10.541,14.741,19.038])r.box(x,r.h-.128,4.653,.215,.247,8.672,steg,19)
 r.box(11.107,r.h-.267,4.356,18.417,.174,.273,nuss,19)
}
function empfang(r){
 const f=platz(r,4.807,6.52)
 f.block(0,0,4.97,1.034)
 f.box(0,.534,0,4.863,1.067,.942,nuss,19)
 for(let i=-3;i<=3;i++){
   f.box(i*.681,.526,.479,.634,.872,.049,holz,19)
   f.box(i*.681,.526,.51,.536,.757,.038,steg,19)
 }
 f.box(0,1.083,0,4.958,.081,1.038,0xd1b692)
 f.sign('GUTER HIRTE',0,.598,.552,2.124,.325,licht,gruen)
 f.cyl(-.825,1.154,.246,.192,.061,.192,nuss)
 f.ell(-.825,1.213,.246,.173,.112,.173,gold)
 f.cyl(-.825,1.282,.246,.03,.034,.03,tinte)
 for(let i=0;i<3;i++)f.box(.353,1.156+i*.046,-.12,.432,.047,.296,i===1?stoff:gruen,0,i*.084)
 f.box(1.613,1.157,-.207,.435,.062,.249,tinte)
 f.box(1.613,1.313,-.212,.095,.301,.059,tinte)
 f.box(1.613,1.506,-.202,.596,.374,.056,tinte)
 bluete(f,-2.065,1.125,.003,rahm)
 for(let i=0;i<2;i++){
   const x=3.128+3.31*i
   kugel(r,x,6.53,2.518)
 }
 const h=platz(r,4.785,8.906)
 taefel(h,5.654,1.182)
 h.box(0,1.774,.103,2.677,1.217,.129,nuss,19)
 h.sign('RÉCEPTION',0,2.567,.139,2.098,.295,gruen,licht)
 for(let j=0;j<2;j++)for(let k=0;k<8;k++){
   const u=(k-3.5)*.322,y=2.066-j*.587
   h.box(u,y,.18,.302,.544,.046,holz,19)
   h.box(u,y+.164,.219,.069,.073,.06,gold)
   if((k+3*j)%5!==1){
     h.wire(u,y+.193,.254,u,y-.033,.253,.019,tinte)
     h.ell(u,y-.077,.256,.083,.153,.045,gold)
   }
 }
 landschaft(h,2.117,1.947,1.238,0)
 landschaft(h,-2.117,1.947,1.238,1)
 taefel(platz(r,-2.313,3.203,quer),5.547,1.086)
 landschaft(platz(r,-2.234,3.034,quer),0,1.869,1.953,2)
 lichtpunkt(r,-.237,2.233)
}

// Lange Tafeln mit weissen Tüchern, roten Servietten und Sonnenblumen.
// Die Rahmen enthalten selbst gezeichnete Landschaften ohne Figuren.
function saeli(r){
 trennwand(r,8,14.918,.149,11.659)
 for(const x of [10.754,14.089,17.423]){
   const f=platz(r,x,20.743)
   taefel(f,3.326,.799)
   aussicht(f,2.391,1.799,1.774,rot)
 }
 for(const x of [8.803,11.406,14.142,16.782,19.537]){
   r.box(x,3.109,14.922,.198,.352,11.619,steg,19)
   for(const s of beide){
     r.box(x,2.887,14.936+s*5.331,.241,.091,.942,nuss)
     r.box(x,2.793,14.936+s*5.414,.237,.133,.721,holz,19)
   }
 }
 for(const x of [8.17,20.368]){
   const f=platz(r,x,15.09,x<10?quer:-quer)
   taefel(f,11.172,.946)
   for(let i=-1;i<=1;i++)landschaft(f,3.253*i,1.894,i?1.927:2.774,i+1)
   for(const u of [-1.636,1.636]){
     f.box(u,1.897,.096,.176,.443,.12,gold)
     for(const z of beide){
       f.wire(u,1.805,.143,u+.143*z,2.003,.315,.032,gold)
       f.cyl(u+.143*z,2.089,.318,.175,.167,.175,licht,12)
       f.cyl(u+.143*z,2.152,.318,.184,.04,.184,rot)
     }
   }
 }
 for(const d of [11.819,15.017,18.243]){
   gasttisch(r,14.147,d,8,true)
   for(const x of [10.081,15.46,18.187])lichtpunkt(r,x,d)
 }
}
function kueche(r){
 const f=platz(r,2.801,20.707)
 f.block(0,.458,9.621,.884)
 f.box(0,.464,.442,9.58,.925,.836,stahl,6)
 f.box(0,.93,.454,9.621,.091,.897,0xbbc1bd)
 for(let j=-5;j<=5;j++){
   const u=.86*j
   f.box(u,.454,.876,.833,.743,.072,0x787d7f)
   f.box(u,.744,.933,.537,.035,.057,tinte)
   if(j>=1&&j<=3){
     for(const s of beide)f.cyl(u+s*.174,.994,.511,.293,.036,.293,tinte)
     f.cyl(u-.174,1.137,.511,.299,.258,.299,stahl)
     f.cyl(u-.174,1.284,.511,.328,.046,.328,tinte)
   }else{
     f.box(u,1.926,.223,.837,.851,.458,0xc7c9c1)
     f.box(u-.29,1.675,.483,.046,.231,.057,tinte)
   }
 }
 f.box(1.739,2.367,.52,2.701,.242,1.022,stahl)
 f.box(1.739,2.226,.639,2.46,.053,.259,licht,12)
 f.box(1.739,2.873,.421,1.245,.846,.746,stahl)
 f.box(-.903,.985,.469,.796,.023,.587,0x646a6c)
 f.cyl(-.893,1.136,.145,.052,.364,.052,tinte)
 f.box(-.893,1.32,.317,.046,.056,.392,tinte)
 const insel=platz(r,3.016,16.266)
 insel.block(0,0,5.926,1.411)
 insel.box(0,.511,0,5.781,.986,1.314,holz,19)
 insel.box(0,1.036,0,5.928,.098,1.396,rahm)
 insel.sign('FRÜHSTÜCK',0,.634,.681,2.064,.358)
 for(let i=0;i<6;i++)for(let j=0;j<4;j++)
   insel.cyl(2.647-.264*(i%3),1.103+j*.034,(i<3?-.196:.142),.232,.032,.232,weiss)
 for(let k=0;k<3;k++){
   const u=k*1.219-1.67
   insel.box(u,1.125,.093,1.027,.07,.751,nuss,19)
   for(let j=0;j<6;j++)insel.ell(u+(j%3-1)*.285,1.23,j<3?-.077:.25,.219,.159,.224,[0xb5663d,0xd7a052,0xbb3335][k])
 }
 for(const x of [-.811,3.273,6.563])for(const d of [12.366,17.774])lichtpunkt(r,x,d)
 for(let i=0;i<3;i++){
   const h=platz(r,-2.298,13.514+i*1.937,quer)
   h.block(0,.528,1.765,1.037)
   h.box(0,1.193,.474,1.74,2.378,.984,stahl)
   for(const s of beide){
     h.box(s*.424,1.211,.976,.828,2.277,.073,0x8f9b9f)
     h.box(s*.126,1.179,1.033,.037,.515,.07,tinte)
   }
 }
 trennwand(r,4.536,12.193,3.149,.156)
 r.sign('MORGENESSEN',4.536,1.92,12.075,2.364,.327)
 const g=platz(r,4.508,12.286,pi)
 g.block(0,.314,2.736,.62)
 g.box(0,.524,.302,2.723,1.047,.61,fichte)
 g.box(0,1.413,.262,.932,.739,.461,tinte)
 g.box(0,1.426,.517,.893,.514,.071,stahl)
 for(let j=0;j<5;j++)g.cyl((j-2)*.154,1.845,.282,.108,.113,.108,weiss)
}
export function hirte(r){
 trennwand(r,4.779,8.988,5.641,.154)
 trennwand(r,13.652,8.988,5.728,.154)
 trennwand(r,19.521,8.988,1.711,.154)
 for(const [x,w,name] of [[1.469,.973,'BUFFET'],[9.198,3.184,'SÄLI'],[17.586,2.165,'SÄLI']]){
   r.box(x,2.853,8.988,w,.873,.161,putz)
   r.box(x,2.419,8.988,w,.155,.249,nuss)
   r.sign(name,x,2.846,8.861,w*.68,.241)
 }
 for(const [x,d] of [[-1.824,1.071],[11.347,8.492],[15.824,8.491],[19.849,8.103]]){
   r.block(x,d,.515,.511)
   r.cyl(x,.281,d,.505,.563,.505,0x9f553d)
   r.cyl(x,.542,d,.53,.078,.53,0xc78363)
   for(let i=0;i<8;i++){
     const a=i*2.4,h=.674+.127*(i%4)
     r.ell(x+Math.cos(a)*.172,.54+h*.39,d+Math.sin(a)*.173,.184,h,.103,i%2?0x68804c:salbei,0,a,.314)
   }
 }
 trotte(r)
 empfang(r)
 saeli(r)
 kueche(r)
}

// Im Saal stehen die mit blauen Stoffstühlen bestückten Seminartische
// quer zur Leinwand. Die Leuchten hängen in zwei Ringen unter der Holzdecke.
function saal(r){
 const v=13.214,t=r.t,w=r.r-r.l
 r.box(9.033,.015,(v+t)/2,w-.021,.028,t-v,holz,63)
 r.box(9.033,r.h-.063,(v+t)/2,w-.016,.123,t-v,fichte,19)
 for(let i=0;i<10;i++){
   const x=-1.051+i*2.222
   r.box(x,r.h-.136,(v+t)/2,.069,.079,t-v,steg,19)
   const f=platz(r,x,t-.008)
   f.box(0,1.238,.06,2.189,2.463,.116,fichte,19)
   f.box(0,1.529,.135,2.081,1.994,.069,0xf1e8ce,12)
   for(let j=-5;j<=5;j++)f.box(.175*j,1.502,.185,.059,2.001,.044,0xe4d9c2)
 }
 for(const x of [2.281,7.658,13.025]){
   for(let j=0;j<11;j++){
     const a=j*2*pi/11,u=x+Math.cos(a)*.62,z=16.828+Math.sin(a)*.62
     r.wire(x,r.h-.123,16.828,u,2.388,z,.014,gold)
     r.cyl(u,2.337,z,.168,.214,.168,licht,12)
     r.cyl(u,2.272,z,.176,.026,.176,gold)
   }
 }
 for(let j=0;j<4;j++)for(const d of [15.124,18.83]){
   const f=platz(r,1.938+j*4.032,d,-quer)
   f.block(0,.384,2.426,1.651)
   f.box(0,.769,0,2.433,.078,.819,holz,19)
   for(const s of beide)f.box(s*1.048,.375,0,.067,.749,.709,stahl)
   for(const u of [-.82,0,.82]){
     stuhl(f,u,.731,1,blau)
     f.box(u,.875,.939,.391,.371,.064,blau)
     f.box(u,.814,.052,.518,.012,.406,rahm)
     f.cyl(u+.312,.926,-.148,.076,.241,.076,gruen)
     f.cyl(u+.312,1.073,-.148,.038,.076,.038,gruen)
   }
 }
 const s=platz(r,20.357,16.764,-quer)
 s.block(0,.699,6.897,1.392)
 s.box(0,1.289,.096,6.82,2.576,.17,tinte)
 s.box(0,1.675,.261,3.077,1.749,.141,weiss)
 s.box(0,1.695,.34,2.898,1.588,.028,putz)
 s.sign('HIRTENSAAL',0,1.747,.413,2.303,.375,gruen,putz)
 for(const a of beide){
   s.box(2.168*a,1.095,.473,.493,2.127,.558,rot)
   for(let j=-1;j<=1;j++)s.box(2.168*a+j*.154,1.178,.79,.126,2.333,.147,0x85292a)
   s.box(2.909*a,1.598,.415,.501,.931,.599,0x414043)
   s.ell(2.909*a,1.521,.73,.361,.361,.071,tinte)
 }
 s.box(1.695,.592,.96,.486,1.142,.503,nuss)
 s.box(1.695,1.194,.949,.838,.103,.652,holz)
 s.wire(1.695,1.218,1.105,1.719,1.491,.748,.024,tinte)
}

// In allen Schlafzimmern sitzen die Bettoberkanten, Nachtkästchen und
// Kissen auf derselben Achse. Tagesdecke und Läufer wechseln von Zimmer zu Zimmer.
function bett(f,v,j,himmel=false){
 const c=himmel?blau:j%3?holz:fichte
 f.block(1.206,v,2.228,1.994)
 for(const s of beide)f.block(.437,v+s*1.294,.722,.586)
 f.box(.141,.584,v,.129,.924,3.21,c,19)
 f.box(2.236,.385,v,.098,.606,1.942,c,19)
 for(const s of beide){
   const d=v+s*.469
   f.box(1.189,.322,d,2.013,.308,.921,c,19)
   f.box(1.175,.532,d,2.01,.149,.925,stoff)
   f.box(1.291,.638,d,1.731,.115,.912,weiss)
   f.box(.432,.806,d,.419,.223,.737,rahm,0,0,0,-.281)
   f.box(2.294,.391,d,.023,.375,.752,himmel?blau:steg,19)
   f.box(2.314,.391,d,.021,.309,.691,c,19)
   if(j%2===1)f.box(1.906,.715,d,.342,.039,.934,j%4===1?0xd5bc9b:0xa7ae97)
   const z=v+s*1.279
   f.box(.429,.318,z,.462,.589,.587,himmel?stoff:holz,19)
   f.box(.679,.433,z,.061,.186,.518,nuss)
   f.box(.677,.237,z,.058,.142,.514,c)
   f.box(.467,.624,z,.561,.059,.619,c,19)
   f.cyl(.437,.673,z,.176,.042,.176,tinte)
   f.cyl(.437,.841,z,.031,.311,.031,himmel?gold:tinte)
   f.ell(.437,1.068,z,.304,.295,.304,licht,12)
   f.cyl(.437,1.025,z,.317,.135,.317,licht,12)
   if((j+s)%3===0)bluete(f,.579,.667,z+.171,rahm)
 }
 if(himmel){
   for(const s of beide)for(const x of [.242,2.25]){
     f.box(x,1.126,v+s*.944,.081,2.137,.084,holz,19)
     f.ell(x,2.233,v+s*.944,.134,.153,.136,nuss)
     for(let i=0;i<6;i++){
       const k=i%2?0xddc7af:0xf2e2c8
       f.box(x-.049+i*.029,1.447,v+s*(.937-i*.044),.049,1.296,.091,k,0,0,-s*.065)
       f.box(x-.049+i*.029,.561,v+s*(.957-i*.036),.052,.642,.081,k,0,0,s*.083)
     }
     f.box(x,.949,v+.866*s,.192,.072,.344,nuss)
   }
   for(const s of beide){
     f.box(1.246,2.041,v+s*.936,2.077,.063,.072,nuss)
     f.box(s<0?.24:2.25,2.041,v,.072,.063,1.891,nuss)
     for(let i=-10;i<=10;i++){
       const k=i%2?0xd8c1a8:0xeee0c6
       f.box(1.246+i*.092,1.954,v+s*.951,.094,.318,.063,k)
       f.box((s<0?.236:2.257)+.012*(i%2),1.954,v+i*.089,.058,.318,.089,k)
     }
   }
 }
}
function schreibplatz(f,j){
 f.block(0,.537,1.559,1.078)
 f.box(0,.753,.357,1.541,.064,.686,holz,19)
 f.box(-.534,.386,.328,.405,.713,.588,holz,19)
 f.box(.659,.377,.326,.103,.725,.642,nuss,19)
 f.box(-.536,.599,.647,.369,.177,.044,fichte,19)
 f.box(-.536,.589,.681,.121,.038,.036,gold)
 f.box(0,1.37,.059,1.498,.955,.094,nuss)
 f.box(0,1.37,.127,1.367,.823,.044,j%3?0xaeb9b7:0x354449)
 if(j%3){
   f.box(-.426,1.389,.165,.062,.688,.019,0xdddcc3,12,0,0,.287)
   bluete(f,-.489,.791,.426,rahm)
 }else f.sign('HUTTWIL',0,1.361,.176,.777,.136,rahm,gruen)
 f.box(.107,.797,.414,.245,.018,.319,gruen,0,.131)
 f.box(.144,.812,.396,.205,.011,.287,stoff,0,.136)
 stuhl(f,.1,.815,1,0x996741)
}
// Die Bäder öffnen zur Zimmerseite hin. Glasscheibe und Waschtisch
// liegen innerhalb des Möblierungsbands an der Wand zum Gang.
function bad(f,w){
 const u=w-.849
 f.block(u,.563,1.439,.922)
 f.box(u,.993,.136,1.483,1.98,.065,0xb6c6c0,60)
 f.box(u,.375,.517,1.414,.655,.808,rahm)
 f.box(u,.717,.493,1.281,.042,.714,0xd3ded7)
 f.box(u+.413,1.313,.889,.526,1.26,.042,glas,8)
 f.cyl(u+.442,1.365,.275,.033,1.286,.034,stahl)
 f.cyl(u+.436,1.997,.398,.146,.04,.167,stahl)
 f.box(w-.104,1.136,1.111,.075,2.138,2.001,0xcdd7cb)
 f.block(w-.327,1.522,.566,.984)
 f.box(w-.359,.449,1.539,.506,.788,.862,rahm)
 f.ell(w-.416,.849,1.536,.543,.143,.771,weiss)
 f.cyl(w-.277,.956,1.536,.046,.246,.045,stahl)
 f.box(w-.172,1.519,1.538,.047,.878,.726,0xa4b5b7)
 f.box(w-.219,1.992,1.548,.196,.063,.756,licht,12)
 f.block(w-1.613,.592,.127,1.044)
 f.box(w-1.613,1.048,.592,.127,2.096,1.044,putz)
 f.box(w-1.613,2.146,.592,.159,.106,1.044,nuss)
}
function stein(f,w,h){
 const n=Math.ceil(w/.521),b=w/n
 for(let j=0;j<10;j++)for(let i=0;i<=n;i++){
   const a=Math.max(-w*.5,b*(i-n*.5-(j%2)*.5)),z=Math.min(w*.5,b*(i+1-n*.5-(j%2)*.5))
   if(z-a<.05)continue
   f.box((a+z)/2,(j+.5)*h/10,.054,z-a-.006,h/10-.009,.088+((j*13+i)%3)*.011,
     [0xb5ab98,0xa99d8f,0xb8b1a1,0xbeb399,0x958e7f][(i*9+j*3+i*j)%5])
 }
}

function doppel(r,l,b,d,t,j,familie=false){
 const a=d<t?pi:0,x=a?b:l,w=b-l,tiefe=Math.abs(t-d),breit=tiefe<4.7
 const u=breit?w-2.68:w-2.87
 const f=platz(r,x,d,a)
 tuer(r,l+.074,b-.074,d,a?x-u:x+u,1.206,a?0:pi,String(r.nr*100+j))
 bad(f,w)
 const v=breit?tiefe*.5:tiefe-(familie?1.956:1.964)
 bett(f,v,j)
 const kopf=platz(r,x+Math.cos(a)*.072,d-Math.cos(a)*v,a+quer)
 if(familie)stein(kopf,3.707,r.h-.011)
 else for(const s of beide)landschaft(kopf,s*.585,1.658,.76,j+(s>0?1:0))
 const p=breit?tiefe-1.023:familie?(r.nr===3?2.852:2.957):v+.783
 schreibplatz(platz(r,x+Math.cos(a)*(w-.092),d-Math.cos(a)*p,a-quer),j)
 if(!breit){
   f.block(.382,.804,.601,1.43)
   f.box(.371,1.085,.817,.567,2.156,1.402,holz,19)
   for(const s of beide){
     f.box(.678,1.081,.827+s*.344,.062,2.042,.656,j%2?fichte:holz,19)
     f.box(.73,1.068,.827+s*.097,.041,.304,.036,gold)
   }
 }
 const m=(l+b)/2
 if(breit){
   // Neun schmale Fensterachsen stimmen mit der Marktgassenfront überein.
   const raster=Math.hypot(21.75,7.8)/9
   for(let i=0;i<9;i++){
     const X=(i+.5)*raster-2.51
     if(X-l>.72&&b-X>.72)aussicht(platz(r,X,t+.014,pi),1.125,1.374,1.735,j%2?stoff:0xc49d89)
   }
 }else{
   aussicht(platz(r,m,t-.079),1.936,1.513,1.564,stoff)
   if(familie)sofa(platz(r,l+.096,t-(r.nr===3?1.067:1.422),quer),rot)
 }
 lichtpunkt(r,m,(d+t)/2)
}
function sofa(f,c){
 f.block(0,.438,1.954,.887)
 f.box(0,.319,.449,1.871,.416,.785,c)
 f.box(0,.673,.133,1.846,.501,.219,c)
 for(const s of beide){
   f.box(s*.417,.527,.503,.808,.125,.609,c)
   f.box(s*.894,.517,.419,.178,.46,.786,c)
   f.ell(s*.898,.729,.419,.195,.096,.781,c)
 }
}
function leseraum(r){
 const f=platz(r,-2.239,2.229,quer)
 taefel(f,3.672,.994)
 landschaft(f,0,1.729,1.858,2)
 sofa(f,gruen)
 for(const x of [-1.226,1.341])aussicht(platz(r,x,.303,pi),1.121,1.379,1.717,stoff)
 const g=platz(r,.262,2.34)
 g.block(0,0,1.122,.724)
 g.box(0,.521,0,1.121,.084,.717,nuss)
 g.box(0,.248,0,.518,.497,.301,holz)
 for(let j=0;j<4;j++)g.box(.046-j*.034,.589+j*.055,0,.319,.055,.405,j%2?rot:stoff,0,j*.155)
 schreibplatz(platz(r,2.791,2.099,-quer),6)
 kugel(r,.291,2.318,2.339)
}

function etage(r){
 const erste=r.nr===1
 const teile=[-2.32,2.87,8.026,13.189,20.38]
 const d=4.239,v=6.193
 for(let i=0;i<4;i++){
   if(i>0)trennwand(r,teile[i],(d+r.v)/2,.142,d-r.v)
   if(erste&&i===0)leseraum(r)
   else doppel(r,teile[i],teile[i+1],d,r.v,erste?i:i+1)
 }
 const n=erste?4:3,rand=3.317,w=(r.r-rand)/n,t=erste?12.689:r.t
 for(let i=0;i<n;i++){
   const l=rand+i*w
   trennwand(r,l,(v+t)/2,.144,t-v-(erste?.139:.004))
   doppel(r,l,l+w,v,t,erste?4+i:5+i,!erste)
 }
 if(erste){
   trennwand(r,(rand+r.r)*.5,t,r.r-rand,.143)
   r.sign('HIRTENSAAL',1.539,2.296,t-.023,2.716,.279,licht,gruen)
   r.box(1.539,2.323,t+.042,3.448,.438,.074,nuss)
   for(const x of [.192,2.906])r.wire(x,2.446,t+.051,x,r.h,t+.051,.034,nuss)
   for(let i=0;i<4;i++)landschaft(platz(r,5.339+4.166*i,t+.081,pi),0,1.516,1.762,i)
   saal(r)
 }else{
   const h=platz(r,-.633,r.t-.111)
   landschaft(h,0,1.735,1.783,2)
   sofa(h,rot)
   lichtpunkt(r,-.41,12.825)
 }
 for(let x=1.657;x<20;x+=3.498)lichtpunkt(r,x,5.238)
}

// Die Hirtensuite erhält den gedeckten roten Teppich, das Himmelbett mit
// blauer Polsterung, eine Bruchsteinwand und die Streifendecke der Aufnahme.
function suite(r,l,d){
 const w=r.r-l,t=r.t-d,f=platz(r,r.r,d,pi)
 tuer(r,l+.074,r.r-.074,d,l+3.758,1.373,0,'302')
 f.box(w/2,.012,t/2,w-.158,.023,t-.169,0xa0534e)
 bad(f,w)
 bett(f,2.891,0,true)
 stein(platz(r,r.r-.026,d+t/2,-quer),t-.177,r.h-.022)
 for(let i=0;i<22;i++)f.box(w*.5,r.h-.049,.179+i*(t-.342)/21,w-.168,.091,.214,i%2?holz:steg,19)
 const p=platz(r,l+3.887,r.t-.021)
 aussicht(p,2.202,1.472,1.849,blau)
 p.block(0,.971,2.347,1.224)
 p.cyl(0,.061,.942,.576,.066,.576,nuss)
 p.cyl(0,.443,.942,.075,.763,.075,gold)
 p.cyl(0,.839,.942,1.071,.064,1.071,stoff)
 p.cyl(0,.877,.942,1.051,.028,1.051,0xc2c7b8)
 bluete(p,0,.892,.965,weiss)
 for(const s of beide){
   const x=l+3.887+s*.868
   const g=platz(r,x,r.t-.966,s*quer)
   stuhl(g,0,0,-1,blau)
   g.ell(0,.893,-.221,.482,.422,.131,blau)
 }
 const g=platz(r,l+.083,9.087,quer)
 sofa(g,0x7e664d)
 landschaft(g,0,1.658,1.246,1)
 schreibplatz(platz(r,r.r-3.28,d+.089,pi),6)
 r.box(17.925,2.407,8.572,.068,.181,.068,nuss)
 r.box(17.925,2.283,8.572,1.404,.069,.105,tinte)
 for(const s of beide)r.cyl(17.925+s*.522,2.195,8.572,.118,.171,.118,licht,12)
}
function dach(r){
 const v=5.904,l=1.085,t=9.274,b=11.846
 for(let i=0;i<3;i++){
   const x=[1.11,8.344,15.557][i]
   const f=platz(r,x,2.563,pi)
   taefel(f,6.499,.912)
   aussicht(f,1.837,1.477,1.401,stoff)
 }
 // An den Dachschrägen schliessen die Balkenköpfe oberhalb der Laufhöhe.
 for(let i=0;i<12;i++){
   const x=-1.388+i*1.889
   r.box(x,2.312,3.046,.141,.123,1.013,nuss,19,0,.365)
   r.box(x,2.464,4.612,.146,.134,2.451,steg,19)
 }
 for(let i=0;i<4;i++)r.box(9.023,2.222+i*.091,2.7+i*.242,22.636,.102,.288,holz,19,0,.366)
 trennwand(r,t,(v+r.t)/2,.141,r.t-v-.004)
 trennwand(r,b,(v+r.t)/2,.141,r.t-v-.004)
 doppel(r,l,t,v,r.t,1,true)
 for(let i=0;i<5;i++){
   const x=1.905+i*1.602
   r.box(x,2.457,8.405,.146,.142,5.09,nuss,19)
   r.box(x,2.319,11.06,.131,.16,1.061,nuss,19,0,-.359)
 }
 for(let i=0;i<3;i++)r.box(5.157,2.201+i*.107,11.464-i*.302,8.021,.066,.349,fichte,19,0,-.364)
 suite(r,b,v)
 const f=platz(r,(t+b)/2,r.t-.019)
 taefel(f,b-t-.166,1.085)
 sofa(f,gruen)
 landschaft(f,0,1.643,1.37,0)
 for(const s of beide){
   const g=platz(r,s<0?t+.098:b-.098,8.101,s<0?quer:-quer)
   g.block(0,.264,2.975,.487)
   g.box(0,1.036,.227,2.957,2.042,.434,holz,19)
   for(let j=0;j<5;j++){
     g.box(0,.143+j*.437,.338,2.994,.055,.353,nuss,19)
     for(let i=0;i<7;i++){
       const u=(i-3)*.404
       if((i+j)%3===0){
         for(let k=0;k<3;k++)g.box(u,.244+j*.437+k*.105,.367,.359,.102,.293,k===1?stoff:weiss)
       }else g.box(u,.329+j*.437,.371,.37,.312,.268,[stoff,0x80644b,0xa97349][i%3])
     }
   }
 }
 for(const x of [2.075,6.174,10.235,14.638,18.588])lichtpunkt(r,x,4.481)
 lichtpunkt(r,10.562,8.35)
}
export function hotelzimmer(r){
 if(r.nr===3)dach(r)
 else etage(r)
}

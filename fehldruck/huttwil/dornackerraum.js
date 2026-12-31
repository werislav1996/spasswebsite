// Turnhalle Dornacker. Zwei übereinanderliegende Hallen, Geräteräume und
// klare Fenster oben nach «Was lange währt, wird endlich gut», 5.12.2016.
// Holzdecke, Boden, Zielkreise und Parcours nach dem Saisonbericht 24/25
// MidnightSports Huttwil. Anordnung und Einrichtung sind Spielentwürfe.
const salbei=0x265b62,mint=0x99c3b8,stahl=0x4a5358,zink=0xadb7b9,petrol=0x234557
const tanne=0xdda669,eiche=0xb77a45,nuss=0x795036,birke=0xf0c389,papier=0xfff7df
const blau=0x225bc6,nacht=0x16377c,gelb=0xffc531,rot=0xcd3d31,gruen=0x327752
const weiss=0xfefdf2,schwarz=0x222631,pi=Math.PI,q=pi/2,seiten=[-1,1]
const cx=-21.72,cd=10.62

function feld(r){
 const {box,cyl}=r
 const linie=(x,d,w,t,f,y=.024,a=0)=>box(cx+x,y,cd+d,w,.006,t,f,0,a)
 function kreis(x,d,rad,f,n=48,von=0,bis=2*pi){
   const winkel=(bis-von)/n
   for(let j=0;j<n;j++){
     const a=von+(j+.5)*winkel
     linie(x+Math.sin(a)*rad,d-Math.cos(a)*rad,2*rad*Math.tan(winkel/2)+.003,.049,f,.026,a)
   }
 }
 // Der Kunststoffbelag unten schliesst an den gefliesten Geräteraum an.
 if(!r.nr)box(cx,.006,cd,25.42,.016,12.109,0xdd8a43)
 // Volleyball mit neun Metern Netzbreite und drei Metern Angriffszone.
 linie(0,0,.05,9.04,weiss,.03)
 for(const s of seiten){
   linie(0,s*4.5,18,.05,weiss,.03)
   for(const a of [3,9])linie(s*a,0,.05,9.04,weiss,.03)
   for(const z of seiten)for(let j=0;j<3;j++)linie(s*3,z*(4.706+j*.286),.05,.146,weiss,.03)
 }
 // Die blauen Basketballzonen sind auf das kleine Hallenfeld verkürzt.
 const f=0x204d87
 kreis(0,0,1.74,f)
 linie(0,0,.054,10.68,f)
 cyl(cx,.024,cd,.24,.006,.24,f)
 for(const s of seiten){
   linie(0,s*5.34,22.4,.056,f)
   linie(s*11.2,0,.056,10.68,f)
   linie(s*6.23,0,.055,3.52,f)
   for(const a of seiten){
     linie(8.715*s,1.76*a,4.97,.055,f)
     for(const x of [7.37,8.31,9.25])linie(s*x,a*1.904,.061,.27,f)
   }
   kreis(6.23*s,0,1.76,f,24,s>0?pi:0,s>0?2*pi:pi)
   kreis(11.2*s,0,4.94,gelb,40,s>0?pi:0,s>0?2*pi:pi)
 }
}

function decke(r){
 const {box,h}=r
 for(let j=0;j<75;j++){
   const d=4.585+j*.162
   box(-20.02,h-.037,d,28.78,.072,.148,j%9===4?0xeaad73:j%3?0xd69658:0xc78b57,19)
 }
 for(let i=0;i<8;i++){
   const x=-33.6+3.73*i
   box(x,h-.177,cd,.177,.223,12.13,0xede4ce)
   if(i===7)break
   for(const d of [6.69,10.62,14.55]){
     // Zwei getrennte Streifen sitzen etwas oberhalb des Blendenrands.
     box(x+1.856,h-.143,d,2.27,.143,.565,zink)
     box(x+1.856,h-.219,d,2.081,.039,.464,stahl)
     for(const s of seiten)box(x+1.856,h-.246,d+.114*s,2.04,.036,.197,0xfffee8,12)
   }
 }
 for(const d of [7.76,13.48]){
   box(cx,h-.321,d,24.82,.114,.12,stahl)
   for(let x=-33.6;x<-11;x+=3.73)box(x,h-.29,d,.254,.128,.263,zink)
 }
}

function fensterband(r){
 const {box,ell,h}=r,t=r.nr?r.t:16.71
 const oben=r.nr===1,unten=oben?1.12:2.51,hoch=h-unten-.46,y=unten+hoch/2
 const len=24.95
 box(cx,y,t-.045,len,hoch,.097,oben?0xc5e0e6:0xc3d3cf,12)
 if(oben){
   // Tief gestaffeltes Landschaftsrelief hinter dem Fensterband.
   box(cx,unten+.43,t-.102,len,.86,.038,0xb0c18d)
   for(let i=0;i<12;i++){
     const x=cx+(i-5.5)*2.04
     ell(x,unten+.56,t-.122,2.442,1.31+.561*(i%3),.048,0x89a296)
     for(const s of seiten){
       box(x+s*.37,unten+.57,t-.151,.06,.991,.043,nuss)
       ell(x+s*.37,unten+1.045,t-.158,.815,.79+.523*(i%4),.054,i%2?0x578071:0x748657)
     }
   }
   box(cx,y,t-.206,len,hoch,.018,0xc5eef3,8)
 }else{
   for(let j=1;j<9;j++)box(cx,unten+hoch*j/9,t-.111,len,.025,.04,0xeff0dc)
   for(let i=1;i<80;i++)box(cx+(i-40)*len/80,y,t-.112,.023,hoch,.042,papier)
 }
 const v=t-(oben?.235:.152)
 for(let j=0;j<=10;j++){
   const x=cx+len*(j/10-.5)
   box(x,y,v,.117,hoch+.12,.156,petrol)
   if(j<10)box(x+len/20,y,v,.055,hoch,.128,zink)
 }
 for(const a of [0,.738,1])box(cx,unten+hoch*a,v,len+.153,.097,.176,petrol)
 box(cx,unten-.121,v,25.21,.179,.36,birke,19)
 for(let j=0;j<4;j++)box(cx,.218+j*.205,t-.079,25.14,.196,.147,j%2?eiche:tanne,19)
}

function korb(r,s){
 const {box,wire,halo}=r
 const X=cx+12.634*s,x=X-1.17*s
 for(const u of seiten){
   const d=cd+u*.507
   box(X,3.537,d,.178,1.835,.145,stahl)
   wire(X,4.435,d,x,3.112,d,.077,salbei,'box')
   for(const y of [3.154,3.94])wire(X,y,d,x,y,d,.078,salbei,'box')
 }
 // Brett mit Markierungsrechteck, Ring, Halterung und konischem Geflecht.
 box(x,3.49,cd,.102,1.123,1.805,weiss)
 for(const [w,h] of [[1.741,1.061],[.622,.477]])for(const i of seiten){
   const y=w>1?3.49:3.293
   box(x-s*.059,y,cd+i*w/2,.024,h,.04,schwarz)
   box(x-s*.059,y+i*h/2,cd,.024,.04,w,schwarz)
 }
 box(x,2.927,cd,.147,.107,1.822,salbei)
 const m=x-.446*s
 box(x-.149*s,3.042,cd,.224,.078,.167,rot)
 halo(m,3.05,cd,.518,.518,.292,0xf35126,0,0,q)
 const punkt=(j,i)=>{
   const a=(j+.5*i)*pi/6,rad=.221-.017*i
   return [m+Math.cos(a)*rad,3.037-i*.098,cd+Math.sin(a)*rad]
 }
 for(let i=0;i<4;i++)for(let j=0;j<12;j++){
   for(const a of [j,j-1])wire(...punkt(j,i),...punkt(a,i+1),.011,papier)
   if(i===3)wire(...punkt(j,i+1),...punkt(j+1,i+1),.012,papier)
 }
}

function sprossen(r){
 const {box,wire,block}=r
 const x=r.l+.219
 for(const s of seiten){
   const m=cd+3.86*s
   for(let i=-2;i<=2;i++){
     const d=m+.842*i
     box(x,1.68,d,.143,3.271,.086,tanne,19)
     for(const y of [.37,2.85])box(x-.121,y,d,.214,.121,.123,stahl)
     if(i<2){
       for(let j=0;j<14;j++)wire(x,.22+.209*j,d,x,.22+.209*j,d+.836,.042,birke)
       wire(x+.131,3.24,d-.022,x+.131,3.24,d+.859,.054,birke)
     }
     box(x+.051,3.21,d,.265,.186,.085,eiche,19)
   }
   block(x-.074,m,.316,3.45)
   const z=cd+s*1.373
   for(let j=0;j<3;j++)r.halo(x-.079,1.527,z,1.121-.367*j,1.121-.367*j,.149,rot,0,q)
 }
 box(x-.13,1.127,cd,.143,2.095,1.449,salbei)
 for(let k=-3;k<=3;k++)box(x-.047,1.127,cd+.202*k,.035,1.912,.198,mint)
}

function anzeige(r){
 const {box,sign,wire,halo,cyl}=r
 const x=-21.7,d=4.796,y=r.h-1.278
 box(x,y,d,3.61,1.442,.283,petrol)
 box(x,y,d+.145,3.46,1.293,.046,schwarz)
 for(const s of seiten){
   const u=x+s*1.222
   sign(s>0?'HEIM':'GAST',u,y+.291,d+.203,.777,.238,papier,schwarz,pi)
   sign('00',u,y-.168,d+.206,.71,.498,0xff4c32,schwarz,pi)
 }
 sign('HUTTWIL',x,y+.382,d+.211,1.259,.24,weiss,schwarz,pi)
 sign('00:00',x,y-.088,d+.211,1.413,.474,gelb,schwarz,pi)
 // Analoge Hallenuhr mit Stundenindizes und drei Zeigern.
 const u=-13.61
 cyl(u,y,d,.925,.181,.925,petrol,0,0,q)
 cyl(u,y,d+.09,.829,.027,.829,papier,0,0,q)
 halo(u,y,d+.106,.868,.868,.198,zink)
 for(let i=0;i<12;i++){
   const a=i*pi/6
   wire(u+Math.sin(a)*.309,y+Math.cos(a)*.309,d+.114,u+Math.sin(a)*.374,y+Math.cos(a)*.374,d+.114,.024,schwarz,'box')
 }
 for(const [a,b,f] of [[-1.06,.211,schwarz],[.854,.301,schwarz],[2.78,.325,rot]])
   wire(u,y,d+.131,u+b*Math.sin(a),y+b*Math.cos(a),d+.131,.031,f,'box')
}

function ringe(r){
 for(const x of [-28.58,-26.2,-23.82]){
   const d=13.48
   for(const u of seiten){
     const a=x+u*.293
     r.box(a,r.h-.386,d,.176,.22,.188,zink)
     const hoch=r.nr?3.694:2.361
     r.wire(a,hoch+.093,d,a,r.h-.451,d,.027,papier)
     r.box(a,hoch+.192,d,.051,.197,.041,petrol)
     r.halo(a,hoch,d,.229,.229,.181,birke,0,q)
   }
 }
}

function halle(r){
 feld(r)
 decke(r)
 fensterband(r)
 sprossen(r)
 anzeige(r)
 ringe(r)
 for(const s of seiten)korb(r,s)
}

// Die Abteilungen der beiden Geräteräume sind unterschiedlich bestückt.
// Bügel, Böden und kleine Rollen bleiben separate Körper.
function wagen(r,x,d,w,f,art){
 const {box,wire,ell,cyl,halo,sign,block}=r
 block(x,d,w,.972)
 box(x,.141,d,w,.085,.889,stahl)
 for(const s of seiten)for(const u of seiten){
   const a=x+s*(w/2-.059),b=d+.408*u
   cyl(a,.646,b,.043,1.011,.043,zink)
   cyl(a,.073,b,.139,.064,.139,schwarz,0,0,q)
 }
 for(const h of [.228,.954]){
   for(const s of seiten){
     box(x,h,d+s*.412,w,.049,.035,zink)
     box(x+s*(w/2-.06),h,d,.039,.049,.839,zink)
   }
 }
 if(art==='BÄLLE'){
   for(let i=0;i<3;i++)for(let j=-2;j<=2;j++)for(let k=-1;k<=1;k++){
     const a=x+j*.253+(i%2)*.045,y=.312+i*.234,b=d+k*.258
     const feld=(j+k+i+8)%4
     ell(a,y,b,.251,.251,.251,[0xf48b34,papier,gelb,blau][feld])
     if(i===2||k===1)halo(a,y,b,.258,.258,.12,feld===1?blau:schwarz,0,q*.49)
   }
   for(let i=-6;i<=6;i++)wire(x+i*.102,.21,d+.414,x+i*.102,.933,d+.414,.009,zink)
   for(let j=1;j<=6;j++)wire(x-w*.48,.219+.107*j,d+.417,x+w*.48,.219+.107*j,d+.417,.009,zink)
 }else{
   for(let i=0;i<13;i++){
     const u=x+(i-6)*.083
     halo(u,.648,d,.844,.844,.18,[gelb,rot,blau,gruen][i%4],0,q)
   }
   wire(x-w*.489,.978,d,x+w*.489,.978,d,.045,zink)
 }
 sign(art,x,.706,d+.494,.673,.144,weiss,f,pi)
}

function kasten(r,x,d,n){
 const {box,block}=r
 block(x,d,1.537,.853)
 for(let i=0;i<n;i++){
   const h=.137+i*.178
   box(x,h,d,1.493,.17,.81-.067*i,i%2?tanne:birke,19)
   for(const s of seiten)for(const u of seiten)
     box(x+s*.427,h,d+u*(.407-.0335*i),.196,.067,.016,nuss)
 }
 for(const s of seiten)for(const u of seiten)box(x+s*.61,.051,d+.333*u,.126,.102,.083,stahl)
 const y=.27+(n-1)*.178
 box(x,y,d,1.53,.119,.851-.067*(n-1),0x865039)
 box(x,y+.071,d,1.47,.048,.799-.067*(n-1),0xa36b43)
}

function matte(r,x,d,w,t,y=0,h=.161,f=blau){
 const {box}=r
 const m=y+.02+h*.5
 box(x,m,d,w,h,t,f)
 box(x,m+h*.47,d,w-.045,.036,t-.042,0x4784de)
 for(const s of seiten){
   box(x,m-h*.422,d+s*t*.499,w,.033,.023,nacht)
   for(const a of seiten){
     const u=x+w*.335*a
     box(u,m,d+s*(t*.5+.044),.21,.032,.022,nacht)
     for(const b of seiten)box(u+b*.095,m,d+s*(t*.5+.021),.021,.032,.05,nacht)
   }
 }
}

function trampolin(r,x,d){
 const {wire,box}=r
 r.block(x,d,1.224,1.291)
 for(const s of seiten){
   const u=x+s*.468
   for(const a of seiten){
     wire(u,.061,d+.486*a,u,.399,d-.387*a,.045,zink)
     wire(u-.058,.053,d+.486*a,u+.058,.053,d+.486*a,.076,stahl)
   }
   wire(u,.049,d-.496,u,.049,d+.496,.04,stahl)
   box(x+s*.502,.422,d,.205,.124,1.224,blau)
   box(x,.422,d+s*.514,.786,.124,.196,blau)
   for(let j=-5;j<=5;j++){
     wire(x+j*.06,.394,d+s*.307,x+j*.061,.404,d+s*.42,.022,zink)
     wire(x+s*.299,.394,d+j*.06,x+s*.419,.404,d+j*.061,.022,zink)
   }
 }
 box(x,.383,d,.623,.047,.627,papier)
 for(const a of [-.785,.785])box(x,.413,d,.456,.019,.042,rot,0,a)
}

function parcours(r){
 const {box,wire,cyl,block}=r
 // Station mit Trampolin und dicker Landematte, Reck und tiefe Kästen.
 block(-26.853,8.79,3.19,2.105)
 matte(r,-26.853,8.79,3.14,2.067,0,.453,nacht)
 trampolin(r,-23.854,8.79)
 for(const s of seiten){
   const d=8.79+1.269*s
   cyl(-25.088,1.172,d,.075,2.323,.075,zink)
   cyl(-25.088,.497,d,.137,.956,.137,rot)
   cyl(-25.088,2.122,d,.118,.146,.118,stahl)
   block(-25.088,d,.206,.246)
 }
 wire(-25.088,2.121,7.491,-25.088,2.121,10.089,.041,stahl)
 kasten(r,-16.643,12.44,5)
 kasten(r,-14.28,8.725,3)
 for(let i=0;i<3;i++){
   const x=-28.58+2.38*i
   block(x,13.48,1.369,2.151)
   matte(r,x,13.48,1.34,2.124)
 }
 // Kleine Anlaufbahn aus zusammengeklappten Weichböden.
 block(-17.89,6.32,4.27,1.368)
 for(const s of seiten)matte(r,-17.89+1.06*s,6.32,2.1,1.35,0,.115)
 r.ell(-30.77,.427,11.337,.81,.81,.81,0x8d989e)
 block(-30.77,11.337,.714,.714)
 box(-30.77,.036,11.337,.701,.049,.701,stahl)
}

function volleyball(r){
 const {wire,cyl,box,block}=r
 // Die Seitenwege neben dem Netz bleiben auf beiden Seiten frei.
 block(cx,cd,.12,10)
 for(const s of seiten){
   const d=cd+4.976*s
   cyl(cx,1.338,d,.083,2.652,.083,zink)
   cyl(cx,.963,d,.211,1.905,.211,blau)
   cyl(cx,1.811,d,.215,.063,.215,papier)
   for(let i=0;i<7;i++)cyl(cx,2.451+i*.104,cd+4.5*s,.029,.109,.029,i%2?papier:rot)
   box(cx,1.927,cd+s*4.48,.027,.96,.048,weiss)
 }
 for(let i=0;i<=9;i++)wire(cx,1.448+i*.108,cd-4.975,cx,1.448+i*.108,cd+4.975,.015,schwarz)
 for(let j=-42;j<=42;j++)wire(cx,1.445,cd+j*.11,cx,2.428,cd+j*.11,.014,schwarz)
 for(const y of [1.441,2.415])box(cx,y,cd,.025,y<2?.038:.069,9.275,weiss)
}

function wand(r,x1,d1,x2,d2,h){
 const w=x2-x1||.147,t=d2-d1||.147,x=(x1+x2)/2,d=(d1+d2)/2
 r.box(x,h/2,d,w,h,t,0xf0e4c8)
 r.box(x,.158,d,w+.04,.301,t+.04,salbei)
 r.block(x,d,w+.032,t+.032)
}

function geraete(r){
 // An die Wand geschobenes Klettergerüst mit farbigen Bandschlaufen.
 for(let j=0;j<6;j++){
   const x=-33.83+j*1.031
   r.cyl(x,1.974,4.703,.105,3.781,.105,birke)
   for(const y of [.395,3.589])r.box(x,y,4.624,.193,.178,.167,stahl)
   if(j===5)continue
   for(let i=0;i<7;i++){
     const y=.477+.528*i
     r.wire(x,y,4.702,x+1.031,y,4.702,.052,eiche)
     if((i+j)%3===2){
       const u=x+.269+(i%3)*.177,f=[gruen,rot,blau,gelb][(i*2+j)%4]
       for(const s of seiten)r.wire(u+s*.023,y+.033,4.735,u+s*.071,y-.227,4.736,.027,f,'box')
       r.wire(u-.071,y-.227,4.736,u+.071,y-.227,4.736,.028,f,'box')
     }
   }
 }
 // Drei breite Öffnungen erlauben den Zugang aus der unteren Halle.
 for(const [a,b] of [[-24.38,-23.36],[-19.38,-17.89],[-14.24,-12.69],[-9.88,-5.65]])
   wand(r,a,4.54,b,4.54,3.74)
 for(const [a,b,label] of [[-23.36,-19.38,'MATTEN'],[-17.89,-14.24,'KLEINGERÄTE'],[-12.69,-9.88,'SPRUNG']]){
   const x=(a+b)/2,w=b-a
   r.box(x,3.141,4.54,w,1.203,.143,birke,19)
   for(const s of seiten)r.box(x+s*w*.5,1.267,4.54,.131,2.548,.216,salbei)
   r.box(x,2.57,4.54,w,.125,.217,stahl)
   r.sign(label,x,2.98,4.691,1.71,.269,papier,salbei,pi)
   for(let i=0;i<15;i++)r.box(x,3.307,4.109-.213*i,w-.147,.053,.203,0xdfddd0)
   r.box(x,3.199,2.29,w-.335,.053,.172,weiss,12)
 }
 // Sortierte Turngeräte, Kisten und Wagen.
 for(let k=0;k<2;k++){
   const x=-22.274+k*3.313
   r.block(x,1.381,2.884,1.692)
   for(let i=0;i<5-k;i++)matte(r,x,1.381,2.82,1.661,i*.189,.169,i%2?blau:nacht)
 }
 wagen(r,-16.413,1.137,1.525,petrol,'BÄLLE')
 wagen(r,-14.518,1.137,1.468,petrol,'REIFEN')
 kasten(r,-12.395,1.057,5)
 kasten(r,-10.419,1.049,4)
 const x=-7.762
 r.block(x,.98,3.371,1.267)
 for(const u of [-1.623,0,1.623])for(const d of [.498,1.414])r.box(x+u,1.35,d,.073,2.7,.073,stahl)
 for(let j=0;j<4;j++){
   r.box(x,.235+j*.777,.974,3.33,.071,1.119,zink)
   if(j===3)break
   for(let k=0;k<4;k++){
     const a=x+.796*(k-1.5),y=.527+j*.777
     r.box(a,y,.974,.731,.51,.952,[salbei,rot,gruen][j],6)
     r.box(a,y+.216,.974,.747,.065,.981,petrol)
     r.sign(['BÄNDER','SEILE','KEULEN','RINGE'][k],a,y,1.478,.416,.099,schwarz,papier,pi)
   }
 }
 wand(r,-5.65,.255,-5.65,4.54,3.74)
}

function bank(r,x,d,w){
 const {box,block}=r
 block(x,d,w,.474)
 for(const s of seiten){
   const u=x+s*(w*.5-.189)
   box(u,.211,d,.102,.342,.387,tanne,19)
   box(u,.072,d,.231,.111,.47,nuss)
   box(x,.409,d+s*.112,w,.069,.209,birke,19)
 }
 box(x,.281,d,w-.365,.117,.106,eiche,19)
}

function eingang(r){
 const {box,sign,wire,block}=r
 // Öffnung neben dem Aufgang mit seitlichen Prallwänden.
 const a=6.137,b=8.621,x=-9.014
 wand(r,x,4.566,x,a,r.h)
 wand(r,x,b,x,9.43,r.h)
 box(x,(r.h+2.477)*.5,(a+b)/2,.154,r.h-2.477,b-a,birke,19)
 for(const d of [a,b])box(x,1.234,d,.251,2.47,.121,salbei)
 box(x,2.489,(a+b)*.5,.255,.126,b-a,salbei)
 sign(r.nr?'HALLE  OBEN':'HALLE  UNTEN',x+.139,2.914,7.373,1.813,.268,weiss,salbei,q)
 sign('AUSGANG',x-.141,2.77,7.373,1.126,.227,weiss,gruen,-q)
 if(!r.nr)return
 // Obere Materialbucht gegenüber der Treppe.
 wagen(r,-6.8,5.245,1.546,petrol,'BÄLLE')
 block(-8.309,5.245,1.17,1.051)
 for(let i=0;i<5;i++)matte(r,-8.309,5.245,1.151,1.015,.183*i)
 sign('MATERIAL',-7.385,2.104,4.7,1.68,.224,papier,salbei,pi)
 const wandtiefe=4.664
 box(-21.701,1.219,wandtiefe,24.961,2.174,.104,0xd79556,19)
 for(let j=0;j<9;j++){
   const u=-32.938+j*2.778
   box(u,1.258,wandtiefe+.062,2.749,2.117,.078,j%2?birke:tanne,19)
   box(u-.981,1.127,wandtiefe+.126,.25,.088,.048,nuss)
 }
 for(const y of [2.367,2.689])box(-21.7,y,wandtiefe+.054,25.188,.068,.162,nuss,19)
 for(let j=0;j<4;j++){
   const u=-31.898+j*5.441
   for(let i=0;i<3;i++)r.halo(u,1.742,4.81,1.32-i*.417,1.32-i*.417,.146,rot)
 }
 for(const u of [-12.12,-17.41,-26.11,-31.27]){
   bank(r,u,5.098,4.327)
   for(let j=0;j<3;j++){
     const x=u+1.52-j*.213
     r.cyl(x,.556,5.1,.104,.226,.104,[salbei,papier,gelb][j])
     r.cyl(x,.688,5.1,.068,.055,.068,petrol)
   }
 }
 // Manuelle Aufrollvorrichtung und Faltleine.
 box(-5.758,1.517,7.227,.141,1.161,.872,salbei)
 for(let i=0;i<3;i++){
   const d=6.976+i*.242
   wire(-5.826,1.898,d,-5.968,1.898,d,.037,zink)
   r.halo(-5.929,1.39,d,.184,1.018,.217,[gelb,rot,papier][i],0,q)
 }
}

function pokale(r){
 const {box,block,cyl,halo,sign,wire}=r
 // Verkleidetes Vereinsfenster mit gestuften Pokalen und Medaillen.
 const x=-5.27,d=2.205
 block(x,d,.749,3.393)
 box(x-.278,1.297,d,.113,2.539,3.338,petrol)
 for(const h of [.36,.988,1.622,2.252]){
   box(x,h,d,.681,.064,3.351,nuss)
   box(x+.26,h-.048,d,.059,.038,3.23,0xffedb2,12)
 }
 for(const s of seiten)box(x,1.286,d+1.642*s,.682,2.503,.071,eiche,19)
 box(x,.19,d,.625,.363,3.269,salbei)
 for(let j=0;j<3;j++)for(let i=-3;i<=3;i++){
   const z=d+i*.436,h=.401+j*.631,k=.746+.046*((i+3+j*2)%6)
   const f=[0xe9b343,0xc3cccc,0xb7815c][(i+j+3)%3]
   if(j===0&&Math.abs(i)<3){
     for(const s of seiten)
       wire(x,h+.558,z+.137*s,x,h+.174,z,.047,s<0?rot:papier,'box')
     cyl(x+.018,h+.157,z,.185,.039,.185,f,0,q,q)
     halo(x+.042,h+.157,z,.157,.157,.065,nuss,0,q)
     continue
   }
   box(x,h+.033,z,.219,.07,.245,schwarz)
   box(x+.112,h+.033,z,.012,.048,.177,f)
   cyl(x,h+.174*k,z,.054,.236*k,.054,f)
   for(let a=0;a<5;a++){
     const dia=.094+.041*a
     cyl(x,h+(.264+.044*a)*k,z,dia,.045*k,dia,f)
   }
   for(const s of seiten)halo(x,h+.352*k,z+.11*s,.128,.178*k,.117,f,0,q)
 }
 box(x+.329,1.315,d,.018,1.87,3.213,0xcbdbe1,8)
 for(const a of [-.522,.522])box(x+.339,1.302,d+a,.038,1.861,.033,zink)
 box(x,2.39,d,.651,.334,3.351,eiche,19)
 sign('TURNVEREIN   HUTTWIL',x+.343,2.393,d,2.613,.214,papier,salbei,q)
}

function vorraum(r){
 const {box,sign,block,wire}=r
 // Garderobenbänke, verschiedenfarbige Spinde und Hakenleisten.
 for(let i=0;i<11;i++){
   const x=-5.12+i*.639
   const f=[0x28565c,0x438890,0x589b9c,0x367480][i%4]
   box(x,1.04,18.489,.631,2.071,.679,stahl)
   box(x,1.088,18.13,.606,1.912,.052,f)
   for(let j=0;j<4;j++)box(x,1.698+j*.061,18.094,.346,.022,.037,petrol)
   box(x+.21,1.103,18.085,.11,.321,.067,zink)
   box(x+.21,1.116,18.039,.053,.229,.082,petrol)
   sign(String(i+11),x,1.404,18.054,.174,.114,papier,f)
   block(x,18.447,.636,.793)
 }
 for(const z of [12.08,15.95]){
   const x=-5.441
   box(x,1.839,z,.231,.149,3.743,tanne,19)
   box(x,.442,z,.538,.093,3.743,birke,19)
   for(const s of seiten)box(x,.215,z+1.672*s,.443,.431,.116,eiche,19)
   for(let j=-4;j<=4;j++){
     const d=z+.394*j
     wire(x+.067,1.811,d,x+.209,1.738,d,.032,stahl)
     wire(x+.209,1.738,d,x+.231,1.841,d,.032,stahl)
   }
   block(x,z,.558,3.74)
 }
 for(const d of [11.879,15.956])bank(r,-1.644,d,3.745)
 for(let j=0;j<4;j++){
   const d=2.363+j*1.919,f=[petrol,rot,gruen,salbei][j],x=2.027
   box(x,1.619,d,.111,1.727,1.514,nuss)
   box(x-.064,1.619,d,.028,1.644,1.417,papier)
   const titel=['TURNEN','BASKETBALL','MIDNIGHT SPORTS','VOLLEYBALL'][j]
   sign(titel,x-.099,2.209,d,1.27,.228,papier,f,-q)
   r.halo(x-.116,1.546,d,.862,.862,.113,f,0,q)
   r.halo(x-.119,1.546,d,.493,.493,.114,f,0,q)
   for(const s of seiten)box(x-.117,1.566,d+.469*s,.018,.821,.047,f)
   sign('HUTTWIL',x-.097,1.032,d,.79,.147,f,papier,-q)
 }
 for(let j=0;j<6;j++)for(const x of [-3.99,.379]){
   const d=1.584+j*3.127
   box(x,3.661,d,.529,.159,1.963,stahl)
   box(x,3.576,d,.482,.064,1.863,weiss,12)
 }
 for(let i=0;i<3;i++){
   box(-1.739,3.661,5.267+i*.163,7.444,.161,.079,eiche,19)
 }
 const d=5.436
 for(const x of [-3.449,-.667])wire(x,3.701,d,x,2.94,d,.036,stahl)
 box(-2.057,2.772,d,3.279,.528,.089,salbei)
 box(-2.057,2.544,d-.048,3.27,.048,.025,gelb)
 sign('‹   HALLEN   1  +  2',-2.057,2.794,d-.061,2.739,.279,weiss,salbei)
 sign('AUSGANG   ↑',-2.057,2.794,d+.064,2.577,.259,papier,gruen,pi)
 sign('GARDEROBEN',-1.915,2.51,18.721,2.651,.317,papier,salbei)
 pokale(r)
}

export function dornacker(r){
 halle(r)
 eingang(r)
 vorraum(r)
 geraete(r)
 parcours(r)
}

export function sportEtage(r){
 halle(r)
 eingang(r)
 volleyball(r)
}

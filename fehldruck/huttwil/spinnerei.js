// Silostrasse 12. Vorbau, Spannweiten und Hallenlänge aus der Gebäudehülle.
// Die Streichgarnmaschinen, Becken und Regale sind eigene Spielmodelle.
// https://www.wollspinnereihuttwil.ch/ und Fotos vom Betriebsbesuch 2015.
const ecru=0xeee2c4,wolle=0xf4eedb,schiefer=0x313b40,schwarz=0x1b2526,stahl=0x798284
const alu=0xb4bfc0,glanz=0xe7efeb,mint=0x8cae95,dunkel=0x30545b,gold=0xeeb241
const orange=0xca5c2a,rot=0xb8322e,holz=0xbd9364,licht=0xfffceb,glas=0xbed5d6
const seiten=[-1,1],pi=Math.PI,q=pi*.5
const muster=[0x77344a,0xb94644,0xcf674b,0xe68649,0xe0bb57,0x97aa63,0x57916e,0x348789,
 0x446b9a,0x374363,0x705785,0x99677b,0xd6a38e,0xe0ccc7,0xe6d8b7,0x948372,0x434b52]

function nordecke(r){
 const {box,wire,cyl,halo,block}=r
 // Flache Kuppeln mit ringförmiger Laibung und vier Rippen je Joch.
 for(let j=0;j<9;j++){
   const x=-63.1+13.92*j
   for(const d of [7.37,21.02,34.67,48.32]){
     box(x,2.845,d,.334,5.69,.334,0xcac6ae)
     box(x,.696,d,.351,1.392,.353,dunkel)
     box(x,1.385,d,.362,.135,.365,gold)
     block(x,d,.374,.374)
     box(x,5.355,d,1.514,.412,1.464,0xcac7b6)
     box(x,5.592,d,2.578,.272,2.578,0xe4dec8)
   }
   if(j===8)continue
   for(const d of [14.195,27.845,41.495]){
     const a=x+6.96
     cyl(a,5.688,d,5.563,.128,5.563,alu)
     cyl(a,5.604,d,5.137,.068,5.137,0xf9fff6,12)
     halo(a,5.556,d,5.544,5.544,1.884,glanz,0,0,q)
     for(const s of seiten){
       for(const b of seiten){
         wire(x+(s+1)*6.96,5.184,d+6.825*b,a+s*3.565,5.546,d+3.33*b,.152,0xede8d6,'box')
         wire(a+s*3.565,5.546,d+3.33*b,a+s*1.914,5.638,d+1.85*b,.116,0xede8d6,'box')
       }
       box(a,5.531,d+s*6.825,13.929,.335,.211,0xddd8cb)
       const u=a+s*3.65
       for(const b of seiten)box(u,5.117,d+b*1.273,.029,1.174,.032,stahl)
       box(u,4.494,d,.336,.173,3.682,schiefer)
       for(const k of seiten)box(u+k*.067,4.407,d,.087,.065,3.594,licht,12)
     }
   }
 }
 for(let i=0;i<28;i++){
   const x=-64.056+i*4.146
   for(const d of [6.355,48.897]){
     if(d<10&&Math.abs(x)<7)continue
     box(x,3.142,d,3.833,2.294,.101,stahl)
     box(x,3.138,d,3.653,2.118,.114,glas,12)
     box(x,2.617,d,3.655,.989,.135,0x9fbbb5)
     for(let j=-1;j<2;j++)box(x+j*.926,3.14,d,.047,2.209,.184,dunkel)
     box(x,3.384,d,3.722,.055,.183,dunkel)
     box(x,1.963,d,3.995,.139,.377,alu)
   }
 }
 for(const x of [-66.183,49.868]){
   for(let i=0;i<5;i++){
     const d=10.712+i*8.272
     box(x,2.131,d,.149,4.23,6.083,schiefer)
     box(x,2.031,d,.158,4.053,5.873,0x879191,6)
     for(let j=0;j<5;j++)box(x,2.534,d+1.102*(j-2),.174,.48,.959,0x485d61)
     box(x,4.273,d,.441,.352,6.338,dunkel)
   }
 }
 for(const x of [-5.096,5.1]){
   box(x,.013,27.674,.112,.026,41.931,gold)
   for(const d of [8.68,22.873,36.76]){
     box(x*.66,.012,d,.381,.024,1.73,ecru)
     for(const s of seiten)box(x*.66+s*.239,.011,d+.58,.221,.019,.913,ecru,0,s*.684)
   }
 }
 for(const d of [10.051,24.063,37.741]){
   for(const x of [-35.368,27.427]){
     const w=x>0?43.65:58.71
     for(const s of seiten)box(x,.012,d+s*1.633,w,.024,.087,gold)
   }
 }
}

function tafel(r,x,d,naam,f){
 r.box(x,3.753,d,6.956,.88,.14,f)
 for(const s of seiten){
   r.wire(x+2.7*s,4.13,d,x+2.7*s,5.71,d,.024,stahl)
   r.sign(naam,x,3.74,d+s*.093,6.319,.527,licht,f,s>0?pi:0)
 }
 r.box(x,3.314,d,6.952,.085,.201,gold)
}

// Die Spindelbank hat beidseitige Fadenführer und einzelne Hülsen.
// Oben sitzen die Vorgarnrollen quer zur Laufrichtung des Fadens.
function spindeln(r,x,d,n,bunte){
 const {block,box,cyl,wire}=r,w=n*.454
 block(x,d,w+1.614,2.319)
 box(x,.244,d,w+.872,.42,2.123,schiefer)
 box(x,.538,d,w+.754,.232,2.291,mint)
 box(x,1.433,d,w+.396,1.87,.713,0x5b776c)
 box(x,2.922,d,w+.612,.119,1.951,mint)
 for(const s of seiten){
   const u=x+s*(w*.5+.441)
   box(u,1.566,d,.698,3.068,2.107,mint)
   box(u+s*.333,1.507,d,.092,2.711,1.871,0x799885)
   box(u+s*.39,1.695,d-.238,.059,.691,.624,schiefer)
   for(let i=0;i<3;i++)box(u+s*.426,1.914,d-.423+.176*i,.028,.077,.081,[gold,rot,0x6ecd84][i],12)
   for(let i=0;i<7;i++)box(u+s*.397,.594+.066*i,d,.056,.029,.942,schwarz)
   box(x,1.672,d+.678*s,w+.365,.149,.318,alu)
   box(x,1.971,d+.802*s,w+.355,.138,.15,schiefer)
   wire(x-w*.5,2.483,d+s*.621,x+w*.5,2.483,d+s*.621,.153,stahl)
   for(let i=0;i<n;i++){
     const a=x+(.5+i-n*.5)*.454,z=d+s*.877
     const farbe=bunte?muster[(bunte+Math.floor(i/5))%muster.length]:(i%5?ecru:wolle)
     const h=.647+(i*7%5)*.055
     cyl(a,1.047,z,.107,1.032,.107,bunte?gold:rot)
     cyl(a,.604+h/2,z,.308,h,.308,farbe,68)
     cyl(a,.582+h,z,.243,.089,.243,farbe,68)
     cyl(a,.674,z,.348,.042,.348,alu)
     wire(a,1.504,z,a,2.008,d+s*.87,.012,wolle)
     wire(a,1.988,d+s*.887,a,2.362,d+s*.933,.028,farbe)
     box(a,2.012,d+s*.888,.072,.118,.083,glanz)
     cyl(a,2.483,d+s*.621,.667,.442,.667,bunte?farbe:0xe2ca91,68,0,0,q)
   }
 }
}

function garnwagen(r,x,d,j){
 const {box,cyl,wire,block}=r
 block(x,d,3.607,1.268)
 for(const s of seiten){
   const u=x+1.704*s
   box(u,1.247,d,.096,2.201,1.179,schiefer)
   for(const z of [-.44,.44])cyl(u,.156,d+z,.281,.148,.281,schwarz,0,0,q)
   wire(u,2.339,d,u-s*.58,2.697,d,.067,stahl)
 }
 wire(x-1.155,2.688,d,x+1.155,2.688,d,.073,stahl)
 for(let k=0;k<4;k++){
   const y=.564+.501*k
   box(x,y-.24,d,3.486,.076,1.112,schiefer)
   for(let i=0;i<10;i++){
     const a=x+(i-4.5)*.317
     cyl(a,y,d,.464,.302,.464,j===0?0xe9d491:muster[(i+j+3*k)%17],68,0,0,q)
   }
 }
}

function becken(r,x,d,i){
 const {box,cyl,halo,block,wire,sign}=r
 block(x,d,4.2,4.711)
 for(const s of seiten){
   box(x+s*1.011,.328,d,.278,.652,2.374,schiefer)
   wire(x+s*1.568,1.218,d,x+s*1.966,1.218,d,.184,alu)
   wire(x+s*1.966,.376,d,x+s*1.966,4.875,d,.156,alu)
   for(const y of [1.176,2.131,3.422])cyl(x+s*1.966,y,d,.24,.112,.24,stahl)
 }
 cyl(x,1.31,d,3.76,1.77,3.76,alu)
 cyl(x,2.276,d,3.516,.334,3.516,glanz)
 cyl(x,2.413,d,3.194,.123,3.194,dunkel)
 cyl(x,2.482,d,2.985,.136,2.985,stahl)
 cyl(x,2.59,d,1.567,.101,1.567,alu)
 cyl(x,2.735,d,.546,.31,.546,dunkel)
 for(const y of [.564,1.963,2.214])cyl(x,y,d,3.832,.083,3.832,stahl)
 box(x,1.355,d-1.864,1.07,.806,.202,schiefer)
 sign('F '+String(i).padStart(2,'0'),x,1.565,d-1.991,.928,.221,licht,dunkel)
 for(let j=0;j<5;j++)cyl(x-.363+j*.18,1.156,d-1.994,.098,.085,.098,j===2?rot:gold,0,0,q)
 for(const s of seiten){
   wire(x+s*1.222,1.174,d-1.156,x+s*1.222,1.174,d-1.983,.077,stahl)
   halo(x+s*1.222,1.174,d-2.03,.404,.404,.394,rot)
 }
 wire(x,2.735,d,x,4.185,d,.209,alu)
 wire(x,4.185,d,x,4.185,d+1.484,.209,alu)
}

function waesche(r,x,d){
 const {box,block,wire,cyl,ell}=r
 block(x,d,12.434,4.225)
 box(x,.736,d,12.322,1.445,4.117,mint)
 box(x,1.453,d,11.974,.072,3.941,schiefer)
 for(let j=-2;j<=2;j++){
   const a=x+2.407*j
   box(a,1.528,d,2.228,.086,3.737,0xb3ced0)
   for(const s of seiten)wire(a,1.43,d+s*1.8,a,2.394,d+s*1.8,.114,stahl,'box')
   wire(a,2.361,d-1.801,a,2.361,d+1.801,.113,stahl)
   cyl(a,1.71,d,.621,3.192,.621,alu,0,0,q)
   for(let i=0;i<9;i++)ell(a+.424+.553*(i%2),1.619+.028*(i%3),d+(i-4)*.404,.881,.471,.583,i%3?ecru:wolle)
 }
 for(const s of seiten){
   box(x+s*5.973,2.135,d,.28,1.534,3.909,dunkel)
   box(x,2.862,d+1.915*s,12.327,.112,.169,stahl)
   for(const dreh of [-3,0,3])box(x+dreh,.721,d+s*2.056,2.874,1.11,.096,0x689185)
 }
}

function ballen(r,x,d,i){
 const {box,block}=r
 block(x,d,3.427,3.182)
 for(const j of [-1,0,1])box(x+1.415*j,.103,d,.178,.195,3.164,holz,19)
 box(x,.232,d,3.427,.084,3.126,holz,19)
 for(let k=0;k<1+i%3;k++)for(const s of seiten){
   const z=d+s*.761,y=.931+1.298*k
   box(x,y,z,3.288,1.275,1.447,i%2?0xcabea8:0xebdfc2,68)
   for(let j=-1;j<=1;j++)box(x+1.101*j,y,z,.052,1.295,1.466,dunkel)
   if(s===-1)r.sign('CH   /   '+(351+i),x+.518,y,z-.746,.624,.251,schiefer,wolle)
 }
}

function musterwand(r,x,d,n,seite=0){
 const {box,cyl}=r
 const w=n*.283
 box(x,1.395,d,w+.16,2.241,.128,dunkel)
 for(let j=0;j<5;j++){
   const y=.568+.404*j
   for(let i=0;i<n;i++){
     const u=x+.283*(i+.5-n/2),f=muster[(j+Math.floor(i*17/n)+seite)%17]
     cyl(u,y,d-.188,.233,.286,.233,f,68)
     cyl(u,y+.157,d-.188,.086,.055,.086,ecru)
   }
   box(x,y-.17,d-.133,w+.183,.044,.38,holz,19)
 }
}

export function spinnerei(r){
 const {box,block,sign,wire}=r
 nordecke(r)
 // Die äussere Achse des Vorbaus läuft als markierter Quergang weiter.
 box(0,2.812,6.28,10.491,.421,.243,dunkel)
 sign('WOLLSPINNEREI    /    HUTTWIL',0,2.819,6.134,5.031,.297,licht,dunkel)
 for(const x of [-3.896,-.442])box(x,2.907,2.75,.26,.106,3.278,licht,12)
 block(-3.497,3.87,2.836,.926)
 box(-3.497,.551,3.87,2.836,1.102,.926,dunkel)
 box(-3.497,1.122,3.87,2.929,.084,.967,holz,19)
 sign('GARN   /   FARBE',-3.497,.683,3.365,2.332,.243,ecru,dunkel)
 for(let j=0;j<9;j++)r.cyl(-4.534+j*.249,1.303,3.867,.206,.274,.206,muster[j],68)
 musterwand(r,-3.552,6.089,10)
 block(-3.552,5.967,3.041,.425)
 for(const [x,d,name,f] of [[-14.38,12.718,'03   SPINNEREI',dunkel],[13.618,12.718,'01   WOLLWÄSCHE',dunkel],
   [13.647,26.709,'02   FÄRBEREI',orange],[-14.375,26.709,'04   ZWIRNEREI',dunkel],
   [-46.252,12.717,'GARNLAGER',dunkel],[-14.345,40.386,'05   SPULEREI',orange],[13.648,40.384,'ROHWOLLE',dunkel]])
   tafel(r,x,d,name,f)
 for(const [j,d] of [15.667,29.219,42.931].entries()){
   spindeln(r,-15.085,d,25,j===0?0:j*3)
   spindeln(r,-28.413,d,22,j===0?0:7+j)
   garnwagen(r,-16.264,d+3.39,j===0?0:4*j)
   garnwagen(r,-25.486,d+3.39,3+j)
   garnwagen(r,-38.898,d-1.361,j)
   garnwagen(r,-38.898,d+1.558,j+1)
 }
 waesche(r,14.305,15.674)
 waesche(r,31.538,15.674)
 for(const [i,x] of [11.182,18.448,25.37,32.624,40.319].entries()){
   becken(r,x,29.446,i+1)
   becken(r,x,34.844,i+6)
 }
 for(const d of [29.446,34.844])
   wire(8.623,4.876,d,42.891,4.876,d,.162,alu)
 for(let i=0;i<4;i++)for(let j=0;j<2;j++){
   ballen(r,12.283+i*8.976,41.434+j*4.761,i+2*j)
   ballen(r,-59.22+i*4.736,14.582+j*3.768,i+3*j)
 }
 // Zeilen mit verschiedenfarbigen Garnpartien im Hochregal.
 for(const d of [27.636,32.865,41.38,45.917]){
   block(-51.019,d,17.727,1.726)
   for(let i=0;i<=6;i++)for(const s of seiten)box(-59.859+2.947*i,2.136,d+s*.803,.099,4.272,.099,dunkel)
   for(let j=0;j<3;j++){
     const y=.321+j*1.312
     box(-51.019,y,d,17.725,.149,1.732,orange)
     for(let i=0;i<6;i++){
       const x=-58.375+2.947*i
       if((j+i+Math.floor(d))%7===0)continue
       box(x,y+.141,d,2.573,.127,1.537,holz,19)
       if((i+j)%2===0)box(x,y+.697,d,2.477,.968,1.44,0xbf9b6d)
       else for(let k=0;k<5;k++)r.cyl(x+(k-2)*.485,y+.68,d,.461,.921,.461,muster[(i+2*j+k)%17],68)
     }
   }
 }
}

export function farbatelier(r){
 const {box,sign,block,cyl}=r
 const z=9.719
 musterwand(r,-1.704,z,22)
 block(-1.704,z-.137,6.456,.484)
 sign('FARBMUSTER    /    STREICHGARN',-1.682,2.602,z-.117,4.564,.203,licht,dunkel)
 // Hinter der Treppe stehen Sortierkästen und eine Haspel mit Strang.
 block(3.492,9.279,2.926,.986)
 box(3.492,.468,9.279,2.926,.924,.94,holz,19)
 box(3.492,.951,9.279,2.986,.086,.986,wolle)
 for(let j=0;j<4;j++)for(let i=0;i<7;i++){
   const x=2.305+i*.397
   box(x,1.209+j*.312,9.659,.368,.298,.218,muster[(j*2+i)%17])
   box(x,1.218+j*.312,9.539,.122,.067,.027,wolle)
 }
 block(3.798,7.46,1.752,.712)
 box(3.798,.068,7.46,1.752,.131,.712,schiefer)
 for(const a of seiten){
   const x=3.798+a*.782
   box(x,.704,7.46,.096,1.344,.138,holz)
   for(let j=0;j<6;j++){
     const d=7.46+.541*Math.cos(j*pi/3),y=1.335+.541*Math.sin(j*pi/3)
     r.wire(x,1.335,7.46,x,y,d,.055,holz,'box')
     if(a>0)r.wire(x-1.564,y,d,x,y,d,.051,holz)
   }
 }
 for(let i=0;i<8;i++)cyl(3.273+i*.15,1.335,7.46,1.082,.14,1.082,muster[5+Math.floor(i/2)],68,0,0,q)
 // Tageslichtfenster und eine Leiste mit gefärbten Strähnen.
 for(const x of [-3.966,-1.56,.808,3.278]){
   box(x,1.467,.35,2.116,1.82,.101,stahl)
   box(x,1.471,.416,1.99,1.711,.057,glas,12)
   box(x,1.464,.478,.035,1.742,.065,ecru)
   box(x,1.819,.461,2.029,.048,.083,ecru)
 }
 for(let j=0;j<18;j++){
   const d=.636+.29*j
   const t=.938+.078*(j%4)
   box(-5.081,1.423,d,.148,2.568,.283,ecru)
   r.ell(-5.012,2.029-t/2,d,.144,t,.248,muster[j%17],68)
   box(-4.966,1.907,d,.094,.171,.251,wolle)
 }
 r.wire(-5.029,2.014,.566,-5.029,2.014,5.816,.064,stahl)
 block(-2.234,3.832,3.403,1.569)
 for(const s of seiten)for(const j of seiten)
   box(-2.234+s*1.531,.388,3.832+j*.63,.078,.776,.078,dunkel)
 box(-2.234,.806,3.832,3.397,.084,1.565,wolle)
 for(let i=0;i<12;i++){
   const x=-3.667+i*.187
   box(x,.855,3.61,.178,.019,.847,muster[i])
   box(x,.87,3.808,.181,.024,.088,wolle)
   cyl(x,.985,4.33,.164,.271,.164,muster[i],68)
 }
 for(let i=0;i<6;i++)box(-.987,.852+i*.029,3.491,.547,.029,.783,muster[i+7],0,.064*i)
 for(const x of [-3.341,-1.112]){
   box(x,2.524,3.357,.19,.436,.156,stahl)
   box(x,2.364,3.357,1.566,.133,.393,dunkel)
   box(x,2.287,3.357,1.476,.058,.354,licht,12)
 }
}

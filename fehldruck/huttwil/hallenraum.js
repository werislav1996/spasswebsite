// Zwei Spielszenen in den bestehenden Gebäudehüllen. Anregungen für das
// Tragwerk: Neue Holzbau AG, Logistikzentrum Woodwork Huttwil. Für die
// Hängebahn: Aufnahmen der Huttwiler FLYER-Montage (Bike Europe, 2023).
// Ausstellung, Arbeitsplätze und die Wege dazwischen sind frei angeordnet.
import {black,charcoal,slate,steel,light,paper,white,red} from '../druckbogen.js'

const green=0x486043,oak=0xc99054,pine=0xefce98,walnut=0x875435,brass=0xeaa638,
 blue=0x275792,sky=0x4698d4,ink=0x303945,tin=0xbac4c7,pi=Math.PI

// Reifen, Felge, Speichen, Bremsscheibe und Nabe in der Laufradebene.
function wheel(r,x,y,d,mtb=false){
 r.halo(x,y,d,.716,.716,mtb?.65:.471,black)
 r.halo(x,y,d,.569,.569,.284,tin)
 r.wire(x,y,d-.085,x,y,d+.085,.076,slate)
 r.halo(x,y,d-.068,.167,.167,.112,steel)
 for(let i=0;i<8;i++){
   const a=i*pi/8,u=.276*Math.cos(a),v=.276*Math.sin(a)
   r.wire(x-u,y-v,d,x+u,y+v,d,.009,light)
 }
 r.box(x+.157,y+.157,d,.051,.048,.021,brass)
}

export function bike(r,x,y,d,paint,mtb,complete){
 const pt=(u,h,v=0)=>[x+u,y+h,d+v]
 const rod=(a,b,w,c)=>r.wire(...pt(...a),...pt(...b),w,c)
 const motor=[-.071,.328],seat=[-.224,.819],head=[.39,.749],rear=[-.55,.358],front=[.55,.358]
 if(complete){
   for(const [u,h] of [rear,front])wheel(r,x+u,y+h,d,mtb)
   r.ell(...pt(-.25,.963),.27,.073,.163,charcoal)
   rod(seat,[-.25,.945],.037,steel)
   for(const side of [-1,1]){
     const foot=[-.064+side*.081,.328+side*.133,side*.123]
     rod(motor,foot,.03,slate)
     r.box(...pt(...foot),.115,.036,.108,black)
     rod([-.071,.328+side*.092,-.097],[-.55,.358+side*.046,-.097],.014,charcoal)
   }
   r.halo(...pt(-.071,.328,-.099),.217,.217,.144,tin)
 }
 rod(motor,seat,.068,paint)
 rod(motor,head,.12,paint)
 rod([.02,.375,-.05],[.317,.653,-.05],.046,ink)
 rod(mtb?seat:[-.124,.488],[.381,mtb?.78:.722],.049,paint)
 rod([.4,.706],[.345,.902],.071,paint)
 rod([.345,.892],[.315,.984],.039,black)
 r.ell(...pt(...motor),.259,.219,.173,charcoal)
 r.ell(...pt(-.071,.328,-.084),.125,.123,.043,steel)
 for(const side of [-1,1]){
   const v=side*.079
   rod([-.55,.358,v],seat,.03,paint)
   rod([-.55,.358,v],motor,.032,paint)
   rod(head,[.48,.535,v],.042,steel)
   rod([.461,.579,v],[...front,v],.056,ink)
   rod([.315,.984],[.27,1.037,v*3],.032,black)
   rod([.27,1.037,v*3],[.244,1.041,v*4.3],.039,charcoal)
   if(!mtb)rod([-.55,.358,v],[-.7,.76,v],.021,ink)
 }
 r.box(...pt(.321,1.018),.074,.041,.104,sky)
 if(!mtb){
   rod([-.224,.806],[-.477,.745],.024,ink)
   r.box(...pt(-.543,.76),.46,.036,.193,ink)
   r.box(...pt(-.779,.759),.039,.061,.073,red,12)
   r.ell(...pt(.456,.802),.086,.074,.074,white,12)
 }
}

// Ein orangefarbener Aufnahmebügel greift von hinten am Sitzrohr an.
// Verschiedene Stadien der Montage hängen auf derselben Laufschiene.
function carrier(r,x,d,y,paint,mtb,complete){
 const z=d+.27
 r.box(x-.206,2.84,z,.43,.244,.254,blue)
 r.box(x-.206,2.70,z,.14,.12,.125,tin)
 r.box(x-.206,2.076+y*.5,z,.101,1.228-y,.104,blue)
 r.box(x-.206,y+1.153,z,.081,.683,.086,sky)
 r.box(x-.206,y+.8,d+.138,.09,.104,.34,brass)
 r.box(x-.206,y+.8,d,.093,.095,.153,black)
 bike(r,x,y,d,paint,mtb,complete)
 r.block(x,d,1.824,.70)
}

function carton(r,x,y,d,w,h,t){
 r.box(x,y+h/2,d,w,h,t,0xc29460)
 r.box(x,y+h*.5,d,.068,h+.004,t+.007,0xd8b588)
 r.box(x-w*.275,y+h*.61,d-t*.5-.004,.194,.099,.01,paper)
 r.box(x-w*.28,y+h*.63,d-t*.5-.011,.133,.021,.006,slate)
}

// Blaue Behälter aus Boden, gerippter Vorderkante und Griffmulde.
function bin(r,x,y,d,c){
 r.box(x,y+.129,d,.563,.258,.402,c)
 r.box(x,y+.244,d,.58,.032,.424,sky)
 r.box(x,y+.264,d,.507,.014,.364,ink)
 r.box(x,y+.134,d-.209,.246,.104,.023,paper)
 r.box(x,y+.16,d-.222,.146,.018,.008,slate)
}

// Teilewagen mit Rollen, Griffstange, Kartons und Kommissionierkisten.
function trolley(r,x,d,i){
 for(const u of [-.607,.607])for(const v of [-.245,.245]){
   r.wire(x+u,.075,d+v-.034,x+u,.075,d+v+.034,.15,black)
   r.box(x+u,.66,d+v,.048,1.12,.047,blue)
 }
 r.box(x+.607,1.23,d,.059,.068,.542,ink)
 for(const y of [.18,.798]){
   r.box(x,y,d,1.272,.065,.52,blue)
   if(i&&y>.4)carton(r,x,y+.033,d,.97,.432,.458)
   else for(const side of [-1,1])bin(r,x+.302*side,y+.033,d,i?sky:blue)
 }
 r.block(x,d,1.35,.59)
}

function bench(r,x,d,i){
 for(const side of [-1,1]){
   r.box(x+side*1.24,.89,d+.35,.075,1.78,.081,slate)
   r.box(x+side*1.24,.45,d-.35,.075,.90,.081,slate)
   r.box(x+side*1.24,.208,d,.078,.077,.75,slate)
 }
 r.box(x,.22,d,2.496,.054,.719,steel)
 r.box(x,.89,d,2.65,.092,.864,pine,19)
 r.box(x,1.371,d+.35,2.46,.865,.057,0xa5b1b5,6)
 r.box(x,1.798,d+.242,2.623,.074,.354,slate)
 r.box(x,1.75,d+.242,2.48,.024,.194,white,12)
 for(let j=0;j<4;j++){
   const u=x-.922+j*.617
   if(j===i)carton(r,u,.247,d,.515,.433,.517)
   else bin(r,u,.247,d,j%2?blue:sky)
 }
 // Maulschlüssel, Steckschlüssel-Griffe und ein Prüfmonitor.
 for(let j=0;j<6;j++){
   const u=x-1.047+j*.153,w=.081-j*.005,t=.357-j*.027
   r.halo(u,1.62,d+.291,w,w,.25,slate)
   r.box(u,1.611-t/2,d+.291,.035,t,.026,slate)
   r.box(u,1.608-t,d+.291,.058,.075,.029,tin)
 }
 for(let j=0;j<4;j++){
   const u=x+.012+j*.103
   r.cyl(u,1.532,d+.271,.056,.154,.056,j%2?red:blue)
   r.cyl(u,1.38,d+.271,.021,.204,.021,light)
 }
 r.box(x+.799,1.418,d+.254,.667,.407,.085,ink)
 r.box(x+.799,1.418,d+.206,.606,.347,.017,0x5d879d,12)
 for(let j=0;j<4;j++)r.box(x+.701,1.519-.062*j,d+.192,.327-.049*j,.022,.012,paper,12)
 r.box(x+.785,.951,d-.14,.621,.037,.207,charcoal)
 r.box(x+.785,.974,d-.141,.564,.015,.167,steel,6)
 bin(r,x-.876,.936,d-.033,blue)
 r.cyl(x-.398,1.051,d-.047,.112,.231,.112,i%2?red:sky)
 r.cyl(x-.398,1.191,d-.047,.061,.062,.061,black)
 r.block(x,d,2.64,.862)
}

// Ein Oberlichtband mit Laibung, Teilungen und warmweisser Streuscheibe.
function skylight(r,x,w){
 const {t,h}=r
 r.box(x,h-.06,t/2,w,.116,t-.8,slate)
 r.box(x,h-.127,t/2,w-.21,.025,t-1.04,0xfaf7e9,12)
 for(let z=2;z<t;z+=2.46)r.box(x,h-.157,z,w-.05,.056,.064,steel)
}

function lights(r,x,y){
 const n=Math.ceil(r.t/5),b=(r.t-1)/n
 r.box(x,y+.071,r.t/2,.196,.116,r.t-1,steel)
 for(let j=0;j<n;j++){
   const d=.5+(j+.5)*b
   r.box(x,y,d,.183,.05,b-.186,white,12)
   r.cyl(x,(r.h+y)/2,d,.025,r.h-y,.025,slate)
 }
}

function parts(r,x,d,i){
 for(const u of [-1.552,1.552])for(const v of [-.59,.59]){
   r.box(x+u,1.893,d+v,.091,3.786,.107,blue)
   r.box(x+u,.235,d+v,.129,.47,.138,brass)
 }
 for(const side of [-1,1]){
   const u=x+side*1.552
   r.wire(u,.28,d-.58,u,3.61,d+.58,.057,blue,'box')
   r.wire(u,3.61,d-.58,u,.28,d+.58,.057,blue,'box')
 }
 for(let j=0;j<4;j++){
   const y=.231+.854*j
   r.box(x,y,d,3.123,.087,1.167,tin)
   for(const side of [-1,1])r.box(x,y,d+.584*side,3.111,.09,.056,blue)
   if(j==1&&i%2){
     for(let k=-2;k<=2;k++)bin(r,x+.602*k,y+.044,d-.343,k%2?sky:blue)
   }else for(let k=-1;k<=1;k++)if(j!==2||k!==i%3-1){
     carton(r,x+k*.99,y+.044,d,.912,.485+.084*((k+i+j)%3),1.016)
   }
 }
 r.block(x,d,3.204,1.275)
}

function rims(r,x,d){
 for(const u of [-1.17,1.17]){
   r.box(x+u,1.074,d,.084,2.148,.092,blue)
   r.box(x+u,.045,d,.087,.09,.892,blue)
 }
 for(const y of [.241,1.21]){
   for(const v of [-.226,.226])r.box(x,y,d+v,2.392,.071,.062,tin)
   for(let j=-5;j<=5;j++){
     if(j===-3&&y>1)continue
     const u=x+j*.201
     r.halo(u,y+.297,d,.704,.704,.54,black,0,pi/2)
     r.halo(u,y+.297,d,.576,.576,.227,j%4?steel:brass,0,pi/2)
   }
 }
 r.box(x,2.125,d,2.415,.091,.316,blue)
 r.block(x,d,2.412,.906)
}

function assembly(r,i,d){
 // Freier Mittelgang, unregelmässig belegte Stationen beiderseits.
 const paints=[0x1eb7ae,0x424958,0xe36237,0x25466b,0xabcb4f,0xbf593d,0x559bce,0x252f3b,
   0x9cbdca,0x38514e,0xe1a449,0x7d242f]
 for(const s of [-1,1]){
   const x=s*(i===1?7.348:5.837),span=7.33
   r.box(x,.012,d+.905,span+.34,.023,3.717,0x777c80,4)
   for(const side of [-1,1]){
     const end=x+side*(span/2-.161)
     r.box(end,2.986,d+.27,.156,.253,.294,brass)
     r.box(end,(3.02+r.h)/2,d+.27,.079,r.h-3.02,.095,slate)
     r.wire(end,3.08,d+.27,end,r.h,d-1.06,.044,steel)
     r.box(end,.028,d+.896,.052,.012,3.678,light)
   }
   for(const y of [2.89,3.075])r.box(x,y,d+.27,span,.046,.219,tin)
   r.box(x,2.98,d+.27,span,.166,.085,steel)
   const idx=i*4+(s>0?2:0)
   for(let j=0;j<2;j++){
     const k=idx+j
     carrier(r,x+(j===0?-1.896:1.528),d,.594+.073*(k%3),paints[k],k%3!==1,k!==3&&k!==6&&k!==9)
   }
   const u=x-s*.81
   bench(r,u,d+2.265,i+1)
   trolley(r,x+s*2.217,d+2.195,i%2)
   r.sign((s<0?'A':'B')+' 0'+(i+1),x,2.571,d+.27,.954,.474,paper,blue)
   for(const u of [-.324,.324])r.box(x+u,2.855,d+.27,.028,.206,.032,slate)
 }
}

export function flyer(r){
 const {l,r:right,h,t}=r
 // Breitspannende Träger, Fensterbänder und
 // Doppelreihe der weissen Lichtleisten über den Montageinseln.
 for(const x of [-10.8,10.8])skylight(r,x,2.361)
 skylight({...r,t:26.65},0,2.361)
 for(const x of [-15.2,-8,-3.54,3.54,8,15.2])lights(r,x,4.308)
 for(let i=0;i<7;i++){
   const d=1.883+5.548*i
   // Die zwei letzten Querträger ruhen auf den Treppenhauswänden.
   for(const [x,w] of i<5?[[0,right-l]]:[[-9.9,16.2],[9.9,16.2]]){
     r.box(x,h-.574,d,w,.708,.155,0xd5d9d6)
     for(const y of [h-.947,h-.22])r.box(x,y,d,w,.093,.469,tin)
   }
   for(const s of [-1,1]){
     const x=s*(right-.195)
     r.box(x,h*.5,d,.36,h,.371,0xb7bec0)
     r.box(x,.68,d,.41,1.36,.43,blue)
     r.block(x,d,.411,.43)
     if(i<6){
       r.box(x+s*.117,4.372,d+2.774,.133,2.166,5.274,slate)
       for(let a=0;a<4;a++)r.box(x+s*.04,4.367,d+.838+a*1.287,.047,2.016,1.214,0xd5e2dd,12)
       r.box(x-s*.02,4.682,d+2.774,.061,.056,5.217,steel)
     }
   }
 }
 for(const s of [-1,1]){
   const x=s*17.75
   r.box(x,2.842,t/2,.092,.218,t-.22,blue)
   r.box(x,3.099,t/2,.096,.045,t-.22,sky)
   for(let i=0;i<7;i++)r.box(x,2.816,1.043+i*5.77,.254,.796,.126,tin)
   // Die gelben Linien enden vor den Querwegen.
   for(const u of [1.708,11.89])for(const d of [5.928,14.522,23.116]){
     r.box(s*u,.012,d,.087,.021,6.472,brass)
     for(const v of [-3.192,3.192])r.box(s*(u+(u<5?.26:-.26)),.012,d+v,.481,.021,.089,brass)
   }
   for(let i=0;i<4;i++)parts(r,s*14.606,4.677+7.713*i,i+(s>0?1:0))
   for(let i=0;i<3;i++){
     if(i===1)rims(r,s*14.676,8.524+7.713*i)
     else trolley(r,s*14.672,8.524+7.713*i,s<0)
   }
   rims(r,s*4.648,30.189)
   wheelbench(r,s*12.947,30.246)
   bench(r,s*8.71,30.37,0)
   for(let j=0;j<3;j++)parts(r,s*(4.323+5.099*j),t-1.198,j)
   r.sign('FLYER',s*17.659,2.835,9.825,3.311,.744,white,ink,-s*pi/2)
   r.sign(s<0?'LAUFRÄDER':'WERKSTATT',s*7.708,4.575,t-.201,5.011,.656,ink,paper)
 }
 for(let i=0;i<3;i++)assembly(r,i,4.55+8.594*i)
 // Frontale Kennung am Ende des Hauptgangs.
 r.box(0,4.707,t-.081,right-l-.44,1.758,.162,ink)
 r.sign('FLYER',0,4.707,t-.201,5.543,1.272,paper,ink)
 r.box(0,1.719,t-.113,3.683,3.438,.144,tin,6)
 for(const u of [-1.846,1.846])r.box(u,1.732,t-.182,.134,3.464,.159,steel)
 r.block(0,t-.133,3.84,.266)
 fixtures(r)
}

// Verleimte V-Binder mit beiderseitigen Laschen an den Auflagern.
function truss(r,d){
 const {l,r:right,h}=r
 const center=(l+right)/2,w=right-l-.48,b=w/9
 r.box(center,h-.344,d,w,.252,.24,pine,19)
 r.box(center,h-1.592,d,w,.228,.204,oak,19)
 for(let i=0;i<9;i++){
   const x=center+b*(i-4)
   for(const s of [-1,1]){
     r.wire(x,h-1.565,d,x+s*b/2,h-.343,d,.175,0xd8a570,'box',19)
     r.box(x,h-1.492,d+.113*s,.362,.238,.022,0x885936)
     for(const u of [-.094,.094])r.box(x+u,h-1.5,d+.136*s,.045,.045,.029,tin)
   }
 }
 for(const x of [l+.356,-29.76,-15.9,right-.356]){
   if(d<4&&x>right-.5){
     // Der Binder liegt auf dem Sturz über dem seitlichen Foyer.
     r.box(x,3.348,2.512,.429,.335,4.406,oak,19)
     r.box(x,1.608,4.795,.355,3.216,.367,oak,19)
     r.block(x,4.795,.355,.367)
     continue
   }
   r.box(x,h/2,d,.344,h,.353,0xbe8653,19)
   r.box(x,.284,d,.389,.568,.419,steel)
   r.box(x,.046,d,.535,.092,.551,slate)
   r.box(x,h-1.73,d,.691,.182,.412,pine,19)
   r.block(x,d,.408,.431)
 }
}

function plant(r,x,d){
 r.cyl(x,.289,d,.565,.578,.565,0x975338)
 r.cyl(x,.56,d,.618,.104,.618,0xc2774d)
 r.cyl(x,.614,d,.556,.018,.556,0x583c2e)
 for(let i=0;i<8;i++){
   const a=2.399*i,h=1.086+i*.121,u=Math.cos(a),v=Math.sin(a)
   r.wire(x,.597,d,x+.242*u,h,d+.242*v,.027,green)
   r.ell(x+.337*u,h+.129,d+.337*v,.18,.426,.081,i%3?0x718647:0x38553c,23,-a,0,-.69)
 }
 r.block(x,d,.621,.621)
}

function swatches(r,x,y,d){
 const palette=[pine,oak,walnut,0x9ca577,0x4e6552,0xa35338,0xd2c9ad]
 for(let i=0;i<7;i++){
   const a=.24*i
   r.box(x+.204*Math.cos(a),y+.013+.011*i,d+.204*Math.sin(a),.503,.02,.138,palette[i],19,a)
 }
 r.cyl(x,y+.067,d,.038,.127,.038,tin)
}

function reception(r){
 // Die Holzlamellen am Kopf des Foyers verbergen die Rückseiten der
 // Muster. Theke, Bildschirm und Fächer stehen dem Seiteneingang zu.
 const x=-9.878,d=2.926
 r.box(x-2.068,1.414,d,.204,2.828,4.471,green)
 r.box(x-2.067,.101,d,.42,.202,4.577,walnut,19)
 for(let j=-16;j<=16;j++){
   r.box(x-1.933,1.496,d+j*.133,.091,2.627,.089,j%3?pine:oak,19)
   if(j%2===0)r.box(x-2.221,1.416,d+j*.133,.107,2.407,.211,j%4?oak:walnut,19)
 }
 r.box(x-1.841,1.994,d,.104,1.025,3.727,green)
 r.sign('WOODWORK',x-1.776,2.084,d,3.341,.621,white,green,pi/2)
 r.sign('A U S S T E L L U N G',x-1.776,1.636,d,2.561,.235,pine,green,pi/2)
 r.block(x-2.059,d,.461,4.581)
 r.box(x,.466,d,.825,.862,3.441,green)
 r.box(x,.107,d,.855,.142,3.483,walnut,19)
 r.box(x,.934,d,.983,.081,3.543,pine,19)
 for(let i=0;i<26;i++)r.box(x+.426,.53,d-1.658+.132*i,.055,.711,.081,i%4?oak:pine,19)
 r.box(x+.42,1.073,d+.593,.062,.326,2.26,green)
 r.box(x+.348,1.251,d+.593,.281,.061,2.318,oak,19)
 r.box(x-.01,1.164,d+.416,.074,.408,.089,ink)
 r.box(x-.019,1.362,d+.416,.077,.401,.643,charcoal)
 r.box(x-.069,1.363,d+.416,.026,.352,.592,0x8db1ad)
 r.box(x-.3,.994,d+.415,.205,.039,.543,slate)
 swatches(r,x-.032,.981,d-1.113)
 for(let j=0;j<4;j++)r.box(x-.069,.991+.026*j,d+1.314,.401,.025,.268,j%2?green:paper,0,j*.078)
 r.block(x,d,.987,3.543)
 plant(r,-10.017,5.344)
}

// Die Wände sind mit Mustern für Täfer und Akustik ausgekleidet.
// Fugen zwischen den einzelnen Leisten bleiben aus der Nähe offen.
function samples(r,x,d,index){
 const swatches=[0x8b5032,0xd39359,0xc5a379,0xf1cf9a,0xb6b291,0xdab990,0x805d4d]
 const name=['TÄFER','AKUSTIK','FASSADEN','PROFILE'][index]
 r.box(x,.119,d,4.579,.208,.863,walnut,19)
 r.box(x,1.267,d,4.318,2.129,.134,0x302720)
 for(let j=0;j<4;j++){
   const u=x+(j-1.5)*1.063,c=swatches[(j+index*2)%swatches.length]
   r.box(u,1.273,d+.103,1.001,2.037,.073,c,19)
   if((j+index)%3===1){
     for(let k=-5;k<=5;k++)r.box(u,1.264+k*.178,d-.107,.983,.156,.074,c,19)
   }else {
     const n=index===1?10:6
     for(let k=0;k<n;k++)r.box(u+(k+.5)/n-.5,1.274,d-.108,.876/n,1.98,.066,c,19)
   }
   r.box(u,.277,d-.273,1.019,.097,.201,0xd79e63,19)
   r.box(u,.29,d-.388,.327,.081,.038,paper)
 }
 r.box(x,2.341,d,4.441,.085,.333,pine,19)
 r.box(x,2.28,d-.159,4.258,.045,.061,white,12)
 r.sign(name,x,2.497,d-.15,1.968,.384,paper,green)
 r.block(x,d,4.581,.86)
}

function meeting(r,x,d){
 r.box(x,.808,d,3.744,.102,1.213,pine,19)
 for(const u of [-1.383,1.383]){
   for(const v of [-.489,.489])r.box(x+u,.388,d+v,.11,.775,.113,charcoal)
   r.box(x+u,.101,d,.108,.085,1.072,charcoal)
   r.box(x+u,.752,d,.111,.095,1.067,charcoal)
 }
 for(const v of [-.879,.879]){
   for(let i=-1;i<2;i++){
     const u=x+i*1.121+(i===1?.085:0),z=d+v
     for(const s of [-1,1]){
       r.box(u+s*.228,.265,z-.193,.049,.451,.042,slate)
       r.box(u+s*.228,.265,z+.193,.049,.451,.042,slate)
       r.box(u+s*.228,.056,z,.052,.045,.442,slate)
     }
     r.box(u,.49,z,.526,.078,.479,i?green:0x8c5937)
     r.box(u,.721,z+v*.235,.516,.428,.051,oak,19)
   }
   r.block(x,d+v,2.995,.517)
 }
 r.block(x,d,3.749,1.217)
 swatches(r,x-1.121,.863,d-.222)
 r.box(x+.17,.881,d+.036,.863,.039,.594,paper,0,-.12)
 for(let i=0;i<6;i++)r.box(x+1.141+i*.086,.903,d,.072,.082,.624,i%2?oak:walnut,19)
 for(const u of [-1.293,0,1.293]){
   r.cyl(x+u,(r.h+2.379)/2,d,.019,r.h-2.379,.019,charcoal)
   r.cyl(x+u,2.378,d,.429,.207,.429,green)
   r.cyl(x+u,2.266,d,.384,.042,.384,0xffebbc,12)
 }
}

function studio(r){
 const mid=(r.r+r.l)/2
 // Die Diele endet bündig mit dem Rahmen zur Werkhalle.
 for(let j=0;j<41;j++)r.box(mid,.012,.408+j*.278,r.r-r.l-.024,.024,.276,j%3?0xd6b382:0xdfc193,19)
 reception(r)
 meeting(r,-7.921,8.591)
 for(let i=0;i<4;i++)samples(r,-17.872-7.183*i,5.357,i)
 meeting(r,-25.083,8.551)
 plant(r,-35.721,5.425)
 plant(r,-34.795,1.136)
 for(let i=0;i<4;i++){
   const x=-17.731-7.076*i
   r.box(x,1.759,.339,6.981,3.481,.155,green)
   for(let j=-5;j<=5;j++){
     const u=x+.58*j,h=2.475+.148*((j+5+i)%5)
     r.box(u,h/2+.139,.478,.493,h,.113,[pine,oak,walnut,0xa69070][(j+i+5)%4],19)
     r.box(u,.379,.591,.186,.211,.128,brass)
   }
   r.block(x,.455,6.986,.399)
 }
 // Oberlichteinsätze und ein hoher Sockel trennen die Ausstellung
 // von der lauten Werkhalle. Drei offene Durchgänge bleiben frei.
 for(const x of [-6.667,-17.698,-29.121,-40.201]){
   r.box(x,.49,11.656,7.311,.98,.281,green)
   r.box(x,2.109,11.656,7.217,2.253,.089,0xb4d2d8,8)
   for(let j=-3;j<=3;j++)r.box(x+1.191*j,1.63,11.656,.121,3.26,.314,oak,19)
   for(const y of [.985,2.417,3.242])r.box(x,y,11.656,7.312,.101,.319,pine,19)
   r.block(x,11.656,7.321,.326)
 }
 r.box(mid,3.447,11.656,r.r-r.l,.359,.327,walnut,19)
 for(const [x,label] of [[-12.183,'HOBELWERK'],[-23.443,'WERKSTATT'],[-34.746,'HOLZLAGER']]){
   r.sign(label,x,3.111,11.493,2.745,.454,paper,green)
   r.sign('AUSSTELLUNG',x,3.111,11.814,2.932,.454,paper,green,pi)
 }
}

function timber(r,x,y,d,w,t,rows,variant,bearers=[-.288*w,.288*w]){
 // Auf Kragarmen sitzen die Stapelhölzer direkt über den Stahlträgern.
 for(const u of bearers)r.box(x+u,y+.046,d,.158,.092,t+.02,0xa3754c,19)
 for(let i=0;i<rows;i++){
   const c=[pine,0xd4a979,0xd69555,0xb88355][(i+variant)%4]
   const len=w-.054*((i+variant)%3)
   r.box(x,y+.133+i*.083,d,len,.079,t,c,19)
   for(const side of [-1,1])for(let j=-1;j<=1;j++){
     r.box(x+side*len/2,y+.134+i*.083,d+j*t*.248,.012,.078,.018,walnut)
   }
 }
 for(const u of [-.324,.324])r.box(x+u*w,y+.095+rows*.0415,d,.053,rows*.083+.01,t+.021,green)
 r.box(x+w*.201,y+.152+rows*.043,d-t*.5-.008,.264,.128,.015,paper)
 for(const u of [-.038,.032])r.box(x+w*.201+u,y+.177+rows*.043,d-t*.5-.024,.054,.036,.019,slate)
}

function stock(r,x,d,i){
 // Schwere Kragarme tragen einzeln gebundene Pakete. Einige Fächer
 // bleiben leer, damit die Ware den Blick nicht vollständig verstellt.
 const arms=[-2.572,0,2.572]
 for(const u of arms){
   r.box(x+u,1.722,d+.56,.17,3.444,.174,blue)
   r.box(x+u,.069,d,.214,.138,1.504,blue)
   for(let k=0;k<3;k++){
     const y=.291+1.074*k
     r.box(x+u,y,d-.123,.138,.098,1.325,brass)
     r.box(x+u,y+.09,d-.768,.138,.13,.086,brass)
   }
 }
 for(const u of [-1.286,1.286]){
   r.wire(x+u-1.286,.129,d+.582,x+u+1.286,3.382,d+.582,.06,blue,'box')
   r.wire(x+u+1.286,.129,d+.582,x+u-1.286,3.382,d+.582,.06,blue,'box')
 }
 for(let k=0;k<3;k++){
   if((i===1||i===3)&&k===2)continue
   timber(r,x,.34+1.074*k,d-.134,6.67-(i+k)%3*.463,.976,4+(i+k)%5,i+k,arms)
 }
 r.block(x,d,6.716,1.553)
}

// Aus- und Einlauftisch mit Transportwalzen beiderseits des Hobels.
function planer(r,x,d,i){
 const c=i?0x467262:0x7f9a73
 for(const s of [-1,1]){
   const u=x+2.539*s
   for(const v of [-.598,.598]){
     r.box(u,.878,d+v,2.436,.147,.115,c)
     for(const a of [-.931,.931]){
       r.box(u+a,.452,d+v,.119,.838,.129,slate)
       r.box(u+a,.054,d+v,.182,.108,.182,charcoal)
     }
   }
   for(let j=-5;j<=5;j++){
     const t=u+j*.223
     r.wire(t,.959,d-.538,t,.959,d+.538,.134,tin)
     r.wire(t,.959,d-.68,t,.959,d-.637,.062,brass)
   }
   r.box(u,.993,d+.51,2.433,.122,.057,steel)
 }
 r.box(x,.491,d,2.732,.948,1.793,c)
 r.box(x,.117,d,2.794,.183,1.832,slate)
 r.box(x,.986,d,2.807,.079,1.782,tin)
 r.box(x,1.236,d+.711,2.684,.587,.304,slate)
 r.box(x,1.637,d,2.708,.813,1.703,0xe4dfd5)
 r.box(x,1.245,d,2.791,.163,1.747,brass)
 r.box(x-.347,1.684,d-.855,1.654,.535,.055,charcoal)
 r.box(x-.347,1.684,d-.892,1.556,.45,.038,0x3e5f64)
 r.box(x+.897,1.647,d-.927,.47,.554,.193,slate)
 r.box(x+.897,1.737,d-1.03,.379,.273,.031,0x8ab5bb,12)
 for(let j=0;j<3;j++)r.ell(x+.754+j*.142,1.46,d-1.041,.075,.065,.102,[red,brass,green][j])
 for(let j=0;j<6;j++)r.box(x-.494+j*.149,.654,d-.905,.091,.289,.031,slate)
 // Rechteckige Absaughaube, Rohrbögen und durchgängige Hauptleitung.
 for(const u of [-.653,.683]){
   r.box(x+u,2.123,d,.641,.169,.724,c)
   r.cyl(x+u,2.307,d,.436,.268,.436,steel)
   r.cyl(x+u,2.827,d,.318,.912,.318,tin)
   r.cyl(x+u,3.128,d,.358,.088,.358,slate)
   r.wire(x+u,3.21,d,x+u+.353,3.476,d,.311,tin)
 }
 const end=i?r.l+.237:r.r-.237
 r.box(end+(i?-.119:.119),3.474,d,.248,.564,.571,slate)
 r.wire(x-1.35,3.474,d,x+1.354,3.474,d,.403,steel)
 r.wire(x,3.474,d,end,3.474,d,.391,steel)
 for(let j=1;j<=4;j++)r.wire(x+(end-x)*j/5-.044,3.474,d,x+(end-x)*j/5+.044,3.474,d,.43,slate)
 // Das Brett liegt auf Rollen und Maschinentisch in derselben Höhe.
 r.box(x+(i?-1.027:1.016),1.061,d,4.989,.069,.477,oak,19)
 r.block(x,d,7.523,1.373)
 r.block(x,d-.081,2.831,1.981)
}

function worktop(r,x,d,i){
 r.box(x,.869,d,3.749,.149,1.163,0xd6ad73,19)
 for(const u of [-1.433,1.433]){
   for(const v of [-.453,.453])r.box(x+u,.411,d+v,.139,.819,.136,oak,19)
   r.box(x+u,.264,d,.147,.144,1.032,walnut,19)
 }
 r.box(x,.277,d,2.917,.114,.854,oak,19)
 for(let j=0;j<4;j++)r.box(x,.378+j*.092,d,2.40-.113*j,.091,.554,j%2?pine:oak,19)
 // Vorderzange, Spindel, Holzhammer, Leisten, Winkel und Bleistift.
 r.box(x-.954,.787,d-.656,.661,.224,.165,walnut,19)
 r.wire(x-.929,.775,d-.704,x-.929,.775,d-.854,.115,slate)
 r.wire(x-.794,.982,d-.816,x-1.074,.535,d-.816,.032,pine)
 r.box(x-.827,.972,d+.042,.691,.056,.052,oak,19,.31)
 r.box(x-.526,.999,d+.147,.131,.109,.293,walnut,19,.31)
 for(let j=0;j<5;j++)r.box(x+.85,.985,d+.406-j*.126,1.66-j*.127,.081,.104,i%2?walnut:pine,19)
 r.box(x-.117,.961,d-.225,.526,.035,.044,steel)
 r.box(x+.131,.958,d-.37,.053,.029,.286,slate)
 r.box(x-.593,.955,d-.407,.174,.018,.018,red,0,-.12)
 r.block(x,d,3.762,1.161)
 r.block(x-.954,d-.701,.679,.273)
}

function joinery(r){
 for(const side of [-1,1]){
   const x=-23.4+side*19.866
   for(const z of [18.704,25.704,32.704]){
     r.box(x+side*.622,2.189,z,.216,1.841,5.328,walnut,19)
     for(let j=-2;j<=2;j++)r.box(x+side*.487,2.189,z+j*1.031,.058,1.696,.955,0xd0ded8,12)
     r.box(x+side*.436,2.367,z,.064,.074,5.289,tin)
     r.box(x+side*.448,1.315,z,.202,.078,5.343,oak,19)
     r.block(x+side*.497,z,.298,5.302)
   }
 }
 for(let i=0;i<4;i++){
   const d=15.205+7*i
   stock(r,-36.782,d,i)
   if(i%2===0)stock(r,-25.345,d,2+i)
   else {
     timber(r,-25.345,0,d,5.781,1.182,8,i)
     r.block(-25.345,d,5.781,1.218)
   }
 }
 planer(r,-10.365,17.821,0)
 planer(r,-18.42,26.171,1)
 for(const [i,x,d] of [[0,-18.97,18.2],[1,-8.93,25.38],[2,-18.91,34.023],[3,-8.693,34.323]])worktop(r,x,d,i)
 for(const [x,w] of [[-17.98,4.611],[-8.896,5.142]]){
   r.box(x,1.669,r.t-.093,w,3.338,.124,steel,6)
   for(const s of [-1,1])r.box(x+s*w*.5,1.671,r.t-.159,.185,3.342,.143,green)
   r.box(x,3.367,r.t-.157,w+.213,.186,.153,green)
   r.block(x,r.t-.118,w+.184,.24)
 }
 for(const x of [-32.552,-30.645,-21.513,-6.06]){
   for(let j=0;j<3;j++)r.box(x,.008,18.64+j*7.576,.063,.015,5.649,brass)
 }
 r.sign('WOODWORK',-13.496,3.853,r.t-.051,6.075,.762,paper,green)
 r.sign('HOLZLAGER',-31.363,3.854,r.t-.051,5.721,.768,paper,green)
}

export function woodwork(r){
 for(const x of [-37.26,-23.308,-9.45])skylight(r,x,2.43)
 for(let i=0;i<6;i++)truss(r,1.204+7*i)
 for(const x of [-41.1,-32.722,-27.434,-18.856,-12.755,-5.922])lights(r,x,r.h-1.816)
 studio(r)
 gallery(r)
 joinery(r)
 service(r)
}

// Gestaffelte Profilleisten mit unterschiedlich tiefen Schattenfugen.
// Die flache, wandgebundene Galerie lässt den Blick zum Empfang frei.
function gallery(r){
 const x=-6.506
 r.box(x,1.847,.323,5.684,2.528,.129,green)
 for(let j=0;j<44;j++){
   const u=x+(j-21.5)*.121,h=.818+.478*Math.sin(j*.19)+.127*Math.cos(j*.358)
   const c=[pine,oak,0xd3a578,0x965c39][j%4]
   r.box(u,.759+h*.5,.447,.092,h,.104,c,19)
   r.box(u,2.081+h*.5,.447,.092,1.776-h,.104,j%3?pine:0xca9b66,19)
 }
 for(const y of [.689,3.047])r.box(x,y,.459,5.711,.095,.217,0xad7246,19)
 r.box(x,2.956,.511,5.303,.063,.072,0xffedc9,12)
 r.block(x,.391,5.714,.31)
 // Fächer mit stirnseitigen Leistenmustern und offenen Griffleisten.
 for(const [j,label] of ['FICHTE','LÄRCHE','EICHE'].entries()){
   const d=[3.218,6.268,9.979][j]
   r.box(-43.615,1.36,d,.723,2.641,2.715,green)
   for(let k=0;k<4;k++){
     r.box(-43.214,.214+k*.248,d,.094,.221,2.578,oak,19)
     r.box(-43.148,.261+k*.248,d,.066,.032,.421,slate)
   }
   for(let k=0;k<15;k++){
     const u=d+(k-7)*.163,h=.738+.15*((k+3*j)%4)
     r.box(-43.198,1.099+h*.5,u,.092,h,.126,[pine,0xca9461,walnut][j],19)
   }
   r.sign(label,-43.197,2.431,d,1.868,.286,paper,green,pi/2)
   r.block(-43.554,d,.845,2.718)
 }
}

function flatbed(r,x,d,i){
 // Transportwagen mit lenkbaren Rollen und seitlichem Steigbügel.
 for(const u of [-1.423,1.423]){
   for(const v of [-.466,.466]){
     r.wire(x+u,.127,d+v-.045,x+u,.127,d+v+.045,.254,black)
     r.box(x+u,.268,d+v,.122,.225,.128,tin)
   }
 }
 r.box(x,.375,d,3.606,.123,1.092,0xbf4a2b)
 for(const v of [-.451,.451])r.box(x+1.69,.831,d+v,.103,1.026,.105,0xbf4a2b)
 r.box(x+1.69,1.331,d,.107,.104,1.008,ink)
 timber(r,x-.084,.437,d,3.205,.96,i?4:6,i)
 r.block(x,d,3.606,1.089)
}

function service(r){
 // Geschlossener Absaugschrank mit zwei Sammelbehältern.
 const x=-13.587,d=r.t-.657
 r.box(x,1.573,d+.412,3.111,3.113,.366,green)
 r.box(x,1.451,d,2.975,.372,1.071,slate)
 for(const side of [-1,1]){
   const u=x+side*.803
   r.cyl(u,.664,d,.891,1.217,.891,tin)
   r.cyl(u,2.283,d,.809,1.307,.809,0xd0c3a2)
   for(const y of [.133,1.194,1.764,2.841])r.cyl(u,y,d,.938,.089,.938,steel)
 }
 r.box(x,2.981,d,2.976,.158,1.038,green)
 r.block(x,d+.026,3.111,1.144)
 // Schutzhaube, Bedientaster und Monitor an der Rückseite der Maschine.
 for(const [u,v] of [[-10.365,17.821],[-18.42,26.171]]){
   for(let i=0;i<10;i++)r.box(u-.454+i*.124,1.659,v+.864,.056,.26,.042,slate)
   r.box(u,1.264,v+.822,2.501,.062,.192,brass)
   r.box(u,.433,v+.907,1.876,.529,.048,green)
   r.box(u,.666,v+.941,.444,.039,.033,ink)
 }
 flatbed(r,-26.436,32.623,1)
 flatbed(r,-36.112,18.923,0)
}

function wheelbench(r,x,d){
 // Zentrierständer mit beidseitig eingespannten Naben.
 r.box(x,.453,d,1.724,.897,.71,blue)
 for(let i=0;i<4;i++){
   r.box(x,.145+i*.203,d-.361,1.621,.183,.036,0x3264a2)
   r.box(x,.207+i*.203,d-.407,1.171,.03,.057,light)
 }
 r.box(x,.93,d,1.85,.072,.846,oak,19)
 for(const u of [-.474,.474]){
   r.box(x+u,1.016,d,.341,.092,.429,slate)
   for(const v of [-.127,.127]){
     r.wire(x+u,1.034,d+v,x+u,1.493,d+v,.038,tin)
     r.box(x+u,1.493,d+v,.154,.074,.076,0xc9402e)
   }
   wheel(r,x+u,1.493,d,u>0)
 }
 r.block(x,d,1.851,.848)
}

function fixtures(r){
 // Montagelehren an der Eingangswand. Die Spannstellen sind mit
 // durchgehenden Konsolen befestigt, die unteren Fächer stehen am Boden.
 for(const side of [-1,1]){
   const x=5.007*side
   r.box(x,1.487,.324,4.323,2.421,.114,0x9fa9ac,6)
   r.box(x,2.57,.409,4.392,1.015,.131,ink)
   r.sign(side<0?'MONTAGE':'FLYER',x,2.57,.509,3.424,.698,paper,ink,pi)
   r.box(x,2.024,.538,4.415,.073,.406,steel)
   r.box(x,1.975,.651,4.166,.041,.128,white,12)
   for(const u of [-1.542,-.515,.515,1.542]){
     r.box(x+u,.334,.629,1.009,.668,.706,blue)
     for(const y of [.199,.49]){
       r.box(x+u,y,.988,.954,.259,.046,0x3d74ae)
       r.box(x+u,y+.058,1.031,.471,.024,.053,tin)
     }
     if(side>0){
       r.wire(x+u,1.318,.359,x+u,1.318,.727,.078,slate)
       wheel(r,x+u,1.318,.581,u<0)
     }
   }
   r.box(x,.694,.678,4.175,.062,.827,oak,19)
   r.block(x,.681,4.329,.836)
   if(side<0)for(const u of [-1.061,1.061]){
     for(const v of [-.221,.356])r.wire(x+u+v,1.557,.317,x+u+v,1.557,.772,.041,tin)
     bike(r,x+u,.763,.676,u<0?0xc45436:0x15898a,true,false)
   }
   for(let i=0;i<3;i++){
     const u=side*(8.853+3.371*i)
     r.box(u,1.623,.353,3.269,2.753,.155,slate)
     for(let j=-1;j<=1;j++)r.box(u+1.053*j,1.602,.481,.983,2.584,.163,j%2?tin:0xcdd3cd)
     for(const j of [-1,0,1]){
       const dx=u+1.053*j
       r.box(dx-.34,1.413,.611,.067,.288,.082,ink)
       for(let k=0;k<4;k++)r.box(dx,2.579-.082*k,.574,.413,.031,.024,slate)
     }
     r.block(u,.48,3.273,.401)
   }
 }
 // Lichtband mit Querriegel über dem Anbau.
 r.box(0,4.895,.35,34.875,1.684,.18,slate)
 for(let i=-10;i<=10;i++)r.box(i*1.647,4.885,.459,1.572,1.54,.059,0xdce5e1,12)
 r.box(0,5.192,.506,34.878,.063,.069,tin)
}

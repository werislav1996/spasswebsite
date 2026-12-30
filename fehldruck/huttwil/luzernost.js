// Östliche Luzernstrasse ab der Bahnquerung. AV, Gebäudeadressen und
// SWISSIMAGE 2024 für Lage und Richtung. Strassenansichten November 2022
// (Wohnhäuser, Werkhöfe) und Juni 2023 (Kurve bei Fredy’s). Einzelmasse,
// rückwärtige Öffnungen und Ausstattung der Gewerberäume sind angenähert.
import {surface} from './werkhallen.js'
import {paneMode} from './windowstyles.js'
import {site} from './platzmodell.js'

export const luzernOstViews=[
 {address:'Luzernstrasse 71',name:'Anytech',wall:[1099.14,-257.15,1111.03,-260.34],photo:true,
  view:[1124,-252.4,.163],pano:[47.1145161,7.861888,300]}
]
const hell=0xe9e4d1,gruen=0x225542,rot=0x8b3333,holz=0x78543f,metall=0x737c80,
 stein=0xb3aea1,anthrazit=0x383e40,laub=0x496634
// EGID, Hausnummer, Index der Strassenseite im vereinfachten Gebäudering,
// Fassadenton und Bezugshöhe des Erdgeschosses über dem Spielursprung.
const zeile=new Map([
 [1441203,[39,3,0xe5d6ae,10.34]],[1441134,[40,17,0xe6d39c,10.60]],
 [1441204,[41,7,0xe4e1d7,10.99]],[502116838,['40b',3,0xaba492,10.83]],
 [1441135,[44,3,0xe5d8b4,12.01]],[1441205,[47,1,0xe4d6bd,13.07]],
 [502116835,['48a',5,0xa69784,12.54]],[9017426,[48,3,0xe4d7b9,12.94]],
 [1441206,[49,1,0xe7dcc4,13.38]],[502116834,['50a',3,0x845b3e,13.18]],
 [1441136,[50,3,0xb3855d,13.42]],[502116833,['50b',5,0x8e7356,13.61]],
 [190215341,['52a',3,0x695242,13.76]],[1441137,[52,6,0xc6bdab,14.64]],
 [1441207,[55,1,0xe2c99f,15.92]],[1441208,[57,3,0xdedfd8,16.24]],
 [1441209,[59,1,0xe4b39d,17.68]],[1440960,[61,1,0xe6cf93,17.69]],
 [1440961,[63,3,0xeee6d5,18.83]],[502116828,['67a',3,0x958d76,20.2]],
 [1440962,[67,1,0xd6bd8c,21.51]],[190620695,['71a',6,0xbdbeb7,21.9]],
 [502116825,['71b',1,0x42494f,22.5]],[9017430,[71,6,0xc7cac4,23.1]],
 [1440963,[73,3,0xe0dac7,27.2]],[9010561,[77,1,0xe3dbc4,28.62]],
 [190001365,[84,4,0xb5bdbf,26.71]],[160015094,[86,11,0xb8bcb8,29.69]]
])
export const luzernOstTon=id=>zeile.get(id)?.[2]

// Antrittsseite, Podestbreite, schmalerer Treppenlauf, Tiefe und Auftritt.
// Das Trottoir bleibt am Fuss jedes Laufs durchgehend frei.
const podeste=[
 [755.71,-145.67,-2.954,0,10.32,5.5,8.5,.73,1,.26,10.59,.13],
 [791.99,-152.43,-2.957,6,9.16,6.07,9.04,1.19,3,.318,12.01,.14],
 [791.99,-152.43,-2.957,.03,3.28,.37,2.79,.81,2,.273,12.01,.12],
 [813.83,-171.1,.196,.03,3.43,.1,3.36,.53,3,.30,13.07,.149],
 [875.05,-168.01,-2.952,.1,12.16,4.6,7.64,1.17,4,.29,14.64,.146],
 [893.19,-188.46,.21,3.47,11.84,6.17,9.5,1.16,3,.29,15.92,.142]
]
export function luzernOstStufen(add){
 for(const [x,z,a,l,r,L,R,d,n,b,y,dh] of podeste){
   const c=Math.cos(a),s=Math.sin(a),pt=(u,v)=>[x+c*u+s*v,z+c*v-s*u]
   for(let i=0;i<=n;i++){
     const min=i?L:l,max=i?R:r,t=i?d+(i-1)*b:.005,v=d+i*b
     add([...pt(min,t),...pt(max,t),...pt(max,v),...pt(min,v)],'stone',()=>y-i*dh)
   }
 }
}

export function luzernOstGrund(){
 const areas=[]
 function put(surface,...r){areas.push({type:surface==='garden'?'garden':'yard',surface,rings:[r]})}
 put('gravel',729.8,-155.34,741.5,-157.51,741.65,-156.15,730.2,-154.02)
 put('slabs',730,-141,755.9,-146,755.6,-147.4,730,-142.56)
 put('drive',756.4,-147.71,778.94,-152,781.23,-140.9,760.8,-137.88,757.3,-139.41)
 put('garden',756.51,-147.56,762.3,-148.63,762.44,-147.93,756.89,-146.86)
 put('garden',770.24,-150.63,777.75,-152.04,777.88,-151.22,770.39,-149.86)
 put('slabs',781.58,-153.31,792.34,-155.12,792.94,-152.29,782.01,-150.39)
 put('garden',793.26,-155.21,802.08,-156.82,803.49,-149.53,794.47,-147.68)
 put('drive',844.08,-175.3,847.13,-187.03,884.84,-193.92,887.19,-183.12)
 put('garden',845.3,-175.56,850.4,-176.55,850.23,-177.40,845.2,-176.51)
 put('garden',855.17,-177.35,869.52,-180.09,869.33,-181.08,855.04,-178.23)
 put('garden',837.65,-163.66,847.6,-165.48,847.29,-162.88,838.15,-161.25)
 put('drive',847.51,-165.48,861.78,-168.32,862.28,-164.68,848.02,-162.52)
 put('slabs',913.48,-192.50,927.59,-195.61,928.39,-190.91,914.37,-188.31)
 put('drive',927.7,-196.14,941.54,-199.24,942.35,-193.88,928.5,-191.13)
 put('garden',969.64,-203.70,986.85,-210.52,1003.35,-217.81,1006.04,-209.89,973.08,-201.57)
 put('drive',1017.6,-226.82,1043.26,-237.31,1047.2,-226.76,1023.26,-216.58)
 put('garden',1047.4,-226.87,1043.63,-237.69,1058.28,-243.91,1062.74,-233.41)
 put('drive',1110.15,-265.89,1124.23,-269.73,1128.6,-261.62,1114.15,-255.39)
 return areas
}

function stab(w,u,y,v,t,h,d,r,col){
 w.k.wire(...w.p(u,y,v),...w.p(t,h,d),r,col,'box')
}
function fenster(w,u,y,b=1.3,h=1.43,farbe=gruen,zu=false,v=.102){
 const laden=Math.min(.52,b*.45),freiraum=farbe&&!zu?laden+.07:.08
 const halb=b/2+freiraum
 if(u<halb||u>w.len-halb)return
 const max=w.f.clear(u,halb)-.147
 h=Math.min(h,max-y)
 if(h<.54)return
 const {box}=w,mitte=y+h/2
 box(u,mitte,v,b+.14,h+.15,.154,0x776c5c)
 box(u,mitte,v+.093,b,h,.048,0x3d5359,paneMode(w.f.x*317+u*1397+y*113,1))
 box(u,y-.069,v+.105,b+.253,.102,.214,0xc1bca9)
 if(!farbe)return
 const breite=zu?b/2:laden
 for(const s of [-1,1])box(u+s*(zu?b/4:b/2+.033+breite/2),mitte,v+.149,breite-.015,h+.076,.069,farbe,35)
}
function blumen(w,u,y,v,b){
 w.box(u,y,v,b,.183,.276,0x8d5135,19)
 for(let i=0;i<4;i++){
   const t=u+b*(i-1.5)*.225
   w.k.ell(...w.p(t,y+.135,v),b*.34,.198,.327,laub,32)
   w.k.ell(...w.p(t,y+.208,v+.064),.152,.121,.174,i===2?0xecaca7:0xbd3a2f)
 }
}
function balkon(w,u,y,b,d,c){
 if(w.f.clear(u,b/2)<y+1.36)return
 w.box(u,y-.096,d*.5,b,.194,d+.055,0xaaa99c)
 for(const s of [-1,1]){
   w.box(u+s*(b/2-.033),y+.49,d/2,.061,.95,d,c)
   w.box(u+s*(b/2-.033),y+.98,d/2,.09,.062,d,metall)
 }
 for(let i=0;i<=3;i++){
   w.box(u+(i/3-.5)*(b-.05),y+.482,d,.061,1.035,.081,metall)
   if(i<3)w.box(u+((i+.5)/3-.5)*(b-.05),y+.483,d,b/3-.05,.902,.05,c)
 }
 w.box(u,y+.99,d,b,.065,.085,metall)
}
function sockel(w,y,h,farbe){
 w.box(w.len/2,y+h/2-.33,.031,w.len-.032,h+.66,.08,farbe,37)
}
function rahmen(w,u,v,y,b,h,c){
 for(const t of [-1,1])stab(w,u-b*.5,y+t*h*.5,v,u+b*.5,y-t*h*.5,v,.066,c)
}
// Nr. 44. Geschlossener zweigeschossiger Holzvorbau mit feinen Kreuzen,
// heller Brüstung und gebogenen Zierriegeln über den beiden Fenstern.
function erker(w,y){
 const {box,k,p,len}=w,u=len/2,ton=0xe5d8af
 const v=1.274,b=2.702
 box(u,y-.19,.63,b,.66,v,stein,37)
 for(let i=0;i<2;i++){
   const a=y+i*3.02
   for(const t of [-1,1]){
     const x=u+t*(b/2-.055)
     box(x,a+1.47,.65,.133,2.96,1.36,ton,19)
     box(x,a+1.483,v+.054,.145,2.981,.131,ton)
     rahmen(w,u+t*.947,v+.093,a+2.531,.674,.671,ton)
     box(u+t*.583,a+1.566,v+.071,.103,2.988,.121,ton)
     box(u+t*3.28,a+2.876,.103,2.51,.085,.148,i?ton:0xb4a68f)
   }
   box(u,a+.383,.62,b,.758,1.316,ton,19)
   box(u,a+1.52,v,b-.192,1.696,.095,0x3f515a,paneMode(i*8119+44,0))
   box(u,a+1.52,v+.093,.055,1.696,.051,hell)
   box(u,a+1.9,v+.093,b-.12,.053,.055,hell)
   box(u,a+2.547,v-.02,b-.19,.774,.108,anthrazit)
   for(let j=0;j<=12;j++){
     const t=j*Math.PI/12,r=(j+1)*Math.PI/12
     if(j<12)stab(w,u+.554*Math.cos(t),a+2.127+.708*Math.sin(t),v+.106,
       u+.554*Math.cos(r),a+2.127+.708*Math.sin(r),v+.106,.071,ton)
     if(i)box(u+(j-6)*.193,a+.372,v+.048,.059,.437,.051,0xad9d78)
   }
   box(u,a+2.961,.629,b+.19,.184,1.582,ton,19)
   box(u,a+.703,v+.056,b+.155,.085,.233,ton)
   for(const t of [-1,1])fenster(w,u+t*3.088,a+.781,1.304,1.519,t>0?gruen:0x7d734e)
 }
 // Kleines vorspringendes Satteldach mit massiver Unterseite.
 const peak=y+7.98,base=y+5.999
 for(const t of [-1,1]){
   const r=Math.atan2(peak-base,1.545)
   k.box(...p(u+t*.7725,(peak+base)/2,.951),2.64,.171,1.681,0x754236,31,0,
     -Math.atan2(w.f.dz,w.f.dx),-r*t)
   stab(w,u,peak-.095,1.792,u+t*1.548,base-.095,1.792,.132,ton)
   stab(w,u+t*.55,base,1.501,u+t*.55,peak-.854,1.501,.094,ton)
   rahmen(w,u+t*.911,1.49,base+.292,.584,.492,ton)
 }
 box(u,base-.035,.909,3.134,.144,1.8,ton)
 for(const t of [-1,1]){
   box(u+1.7+t*.313,y+.528,1.563,.059,1.192,.063,anthrazit)
   box(u+1.7+t*.313,y+1.008,1.563,.59,.373,.25,anthrazit)
   box(u+1.7+t*.313,y+1.091,1.7,.404,.032,.031,metall)
 }
 w.ground.block([...w.at(u-1.36,0),...w.at(u+1.36,0),...w.at(u+1.36,1.342),...w.at(u-1.36,1.342)])
}

// Stahlwangen, Podest und Staketen an den beiden seitlichen Aufgängen.
// Die hohen Freitreppen führen nur zu den von aussen sichtbaren Türen.
function freitreppe(w,u,y,v,richtung,breite,anzahl){
 const ende=u+richtung*anzahl*.268
 const oben=y+3.028,run=anzahl*.268
 const d=3.028/anzahl
 const {box}=w
 for(let i=0;i<anzahl;i++){
   box(u+richtung*(i+.5)*.268,y+d*(i+1)-.045,v,.278,.093,breite,stein,37)
 }
 for(const s of [-1,1]){
   const p=v+s*(breite/2-.043)
   stab(w,u,y-.033,p,ende,oben-.084,p,.15,metall)
   stab(w,u,y+1.017,p,ende,oben+.949,p,.048,metall)
   for(let i=0;i<=anzahl;i+=2)
     box(u+richtung*i*.268,y+.46+i*d,p,.041,1.101,.041,metall)
 }
 const a=ende+richtung*.608
 box(a,oben-.1,v,1.283,.197,breite+.09,stein)
 box(a,oben+.966,v+breite/2-.043,1.236,.061,.068,metall)
 for(const s of [-1,1])box(a+s*.581,oben+.46,v+breite/2-.043,.059,1.076,.054,metall)
 box(a+richtung*.522,y+1.427,v+breite/2-.081,.141,3.145,.137,metall)
 const l=Math.min(a+richtung*.592,u),r=l+run+1.2
 w.ground.block([...w.at(l,v-breite*.46),...w.at(r,v-breite*.46),...w.at(r,v+breite*.46),...w.at(l,v+breite*.46)])
}
function gruppen(w,u,y,n=2){
 const {box}=w
 for(let i=0;i<n;i++){
   const x=u+(i-(n-1)/2)*.357
   box(x,y,.151,.346,.271,.215,anthrazit)
   box(x,y+.057,.261,.238,.028,.018,hell)
 }
}
function laube(w,y){
 const {box}=w
 box(1.79,y+1.09,.065,3.423,2.989,.147,0xb2a491)
 w.gate(1.79,2.617,0,0x62433b)
 balkon(w,1.752,y+3.655,3.455,.23,0xdddcd4)
 w.door(7.74,.956,hell)
 for(const d of [4.998,10.328])fenster(w,d,y+.683,1.046,1.311,0)
 for(const h of [3.06,5.663]){
   box(7.711,y+h-.168,.065,8.402,.128,.143,holz)
   for(const d of [4.811,7.732,10.41])fenster(w,d,y+h+.41,1.397,1.525)
 }
 fenster(w,7.64,y+8.037,.807,1.119,gruen,true)
}
function balkonhaus(w,y){
 const {box}=w
 sockel(w,y,2.556,0xbcc3c1)
 w.door(1.73,1.361,metall)
 w.door(8.143,1.676,metall)
 for(const d of [4.54,11.2]){
   fenster(w,d,y+.95,2.18,1.134,0)
   blumen(w,d,y+.979,.33,1.605)
 }
 gruppen(w,9.753,y+1.56,3)
 for(const h of [2.79,5.463]){
   for(const d of [1.685,4.667,11.398])fenster(w,d,y+h+.702,1.438,1.453,0x326032)
   fenster(w,8.157,y+h+.094,1.485,2.189,0x326032)
   balkon(w,8.157,y+h,3.226,1.394,0xd1b45c)
 }
 for(let i=0;i<23;i++)box(6.934,y+2.6+i*.224,.036,13.81,.021,.074,0x9c9f98)
 freitreppe(w,10.274,y,.931,1,1.243,16)
}
function wohnhaus(w,n,y){
 const {len,box}=w,m=len*.5
 switch(n){
 case 39:
   sockel(w,y,2.64,0xc7bca5)
   for(const u of [1.321,3.951,6.7])fenster(w,u,y+.708,1.25,1.271,0x4e6149,u>6)
   w.panes(9.659,3.011,y+.593,1.683,3,0x51616a)
   for(const u of [1.33,3.662,6.08,8.423,10.781])fenster(w,u,y+3.339,1.174,1.549,0xa26151)
   for(const u of [3.658,6.08,8.424])fenster(w,u,y+6.24,1.081,1.358,0x4a5749,true)
   fenster(w,m,y+8.851,.859,.976,holz)
   break
 case 40:
   w.door(7.744,1.139,holz)
   gruppen(w,6.441,y+1.28,3)
   for(const u of [2.021,4.708,7.762,10.726,13.81,16.816,19.77,22.811]){
     if(u===4.708||u>8)fenster(w,u,y+.805,1.343,1.624,u>8?rot:0)
     fenster(w,u,y+3.744,1.254,1.525,rot,u===13.81||u===22.811)
     if(u>8)box(u,y-.052,.145,.87,.249,.169,anthrazit,35)
   }
   break
 case 41:
   for(let i=0;i<3;i++)for(const u of [1.673,5.02,8.328]){
     if(i===0&&u===5.02)w.door(u,1.34,metall)
     else if(i===1&&u===1.673)fenster(w,u,y+2.83,1.646,2.25,0)
     else fenster(w,u,y+.65+i*2.73,1.746,1.647,0)
   }
   balkon(w,2.922,y+2.8,5.247,1.093,0xb8bec0)
   break
 case 44:erker(w,y);break
 case 47:
   sockel(w,y,2.686,0xb6a087)
   w.door(2.727,1.074,0xaea99c)
   for(const j of [1.156,1.439])gruppen(w,1.155,y+j,4)
   for(const d of [5.338,7.87,10.736])fenster(w,d,y+.726,1.179,1.52,gruen,d>10)
   for(const d of [2.56,5.336,7.871,10.734]){
     fenster(w,d,y+3.584,1.144,1.574,gruen,d===7.871)
     fenster(w,d,y+6.479,1.024,1.218,gruen,d===2.56)
   }
   blumen(w,5.34,y+.72,.335,.543)
   box(m,y+5.683,.081,len-.11,.124,.166,holz)
   break
 case 48:
   for(const u of [1.796,4.047,6.322]){
     fenster(w,u,y+.89,1.124,1.334,gruen)
     fenster(w,u,y+3.58,1.141,1.404,gruen)
   }
   break
 case 49:
   w.door(4.699,1.213,holz)
   for(const u of [1.805,4.694,7.522]){
     if(u!==4.694)fenster(w,u,y+.792,1.51,1.466,gruen)
     fenster(w,u,y+3.632,1.548,1.426,gruen,u===1.805)
   }
   break
 case 50:
   for(let i=0;i<31;i++)box(m,y+.13+i*.186,.048,len-.07,.02,.065,0x755239)
   for(const d of [2.06,7.922])fenster(w,d,y+.713,1.846,1.185,gruen)
   fenster(w,2.088,y+3.764,1.684,1.343,0x516939)
   fenster(w,7.973,y+3.764,1.26,1.343,0x516939,true)
   fenster(w,4.451,y+4.077,1.042,.913,0)
   fenster(w,6.276,y+3.119,.975,2.02,0)
   fenster(w,m,y+6.265,1.308,1.137,0)
   freitreppe(w,11.185,y,.659,-1,1.101,16)
   break
 case 52:
   sockel(w,y,2.478,0xb3ad99)
   w.door(6.076,1.055,holz)
   gruppen(w,7.119,y+1.107,1)
   for(const u of [2.445,6.08,9.813]){
     fenster(w,u,y+3.56,1.582,1.581,0x677b70,u===2.445)
     if(u!==6.08)fenster(w,u,y+.802,1.861,1.427,0x677b70)
   }
   fenster(w,6.08,y+5.81,1.041,1.069,0x677b70)
   break
 case 55:laube(w,y);break
 case 57:balkonhaus(w,y);break
 case 59:
   for(const u of [2.273,6.994])for(let i=0;i<2;i++)
     fenster(w,u,y+.798+i*2.821,1.762,1.472,0xe4dfd4)
   fenster(w,m,y+6.11,1.08,1.479,hell)
   break
 case 61:
   w.door(2.305,1.402,holz)
   w.panes(5.444,2.351,y+.822,1.133,3)
   // Die eigentliche Giebelwand liegt im Wandnetz 1.70 m hinter
   // der tiefen Terrasse. Das Sockeldach trägt deren Brüstung.
   for(const d of [1.742,5.871]){
     const v=-1.628+d*.01
     box(d,21.447,v,1.876,1.841,.179,holz)
     box(d,21.447,v+.097,1.725,1.729,.051,0x40525a,paneMode(181+d*311))
     for(const t of [-1,1])box(d+t*1.182,21.447,v+.096,.49,1.847,.113,gruen,35)
     box(d,23.632,v,1.684,1.093,.171,holz)
     box(d,23.632,v+.094,1.581,.988,.061,0x43535e,paneMode(67+d*113))
   }
   box(m,20.79,-.044,len,.925,.147,0xc8c6b9)
   box(m,21.282,-.044,len,.081,.177,metall)
   for(const u of [.063,m,len-.063])box(u,20.76,-.044,.09,1.053,.185,metall)
   for(const u of [.06,len-.056])box(u,20.79,-.832,.093,.954,1.684,0xc8c6b9)
   break
 case 63:
   for(const u of [3.068,7.786]){
     fenster(w,u,y+.753,2.06,1.345,rot,u>5)
     fenster(w,u,y+3.483,2.062,1.363,rot)
     fenster(w,m+(u>5?1.194:-1.194),y+5.832,1.086,1.013,rot)
   }
   break
 case 67:
   for(const u of [2.362,5.521,8.749]){
     fenster(w,u,y+.58,1.297,1.416,gruen)
     fenster(w,u,y+3.445,1.411,1.328,gruen)
   }
   fenster(w,m,y+5.95,1.138,1.09,gruen)
   break
 case 73:
   for(const u of [1.429,3.814])fenster(w,u,y+2.226,1.154,1.233,0x41584a)
   break
 case 77:
   w.door(m,1.323,holz)
   for(const u of [1.706,4.64,10.93,13.81])fenster(w,u,y+.722,1.452,1.427,holz)
   break
 }
}

// Mehrgeschossige Schaufront am Werkstattzugang 71. Gläser gehen
// geschossweise über die Zargen, schmale Stege verbinden die Halter.
function glas(w,start,h,b,anzahl,grenze){
 const {box}=w,mitte=start+b/2
 const top=grenze??Math.min(w.f.clear(mitte,b*.499)-.24,h+6.71)
 if(top<h+1)return
 const feld=b/anzahl
 box(mitte,(top+h)*.5,.082,b,top-h,.192,0x324a50)
 for(let i=0;i<anzahl;i++){
   const u=start+(i+.5)*feld
   const t=(top-h)/3
   for(let j=0;j<3;j++){
     box(u,h+(j+.5)*t,.206,feld-.037,t-.038,.061,
       j===0?0x446068:j===1?0x5b767c:0x6b8482,34)
     box(u,h+(j+.5)*t,.259,.037,t,.066,0x7c8e8c,6)
     for(const s of [-1,1])box(u+s*(feld*.5-.071),h+j*t+.076,.263,.081,.083,.077,hell,6)
   }
 }
 for(const v of [h,h+.95,h+(top-h)/3,h+(top-h)*2/3,top])
   box(mitte,v,.259,b+.061,.06,.107,metall,6)
}
function gewerbe(w,n,y,seite){
 const {box,len,k}=w,m=len/2
 if(n==='40b'||n==='48a'||n==='50a'||n==='50b'||n==='52a'||n==='67a'){
   if(n==='52a'){
     box(m,y+1.322,.08,len-.032,3.121,.163,0x604939,19)
     w.panes(m,2.114,y+.977,.712,3,0x63615a,.274)
     box(m,y+1.717,.314,2.307,.584,.123,0x8d7c60,35)
     return
   }
   const anzahl=n==='67a'?4:Math.max(1,Math.floor(len/2.84)),b=len/anzahl
   for(let i=0;i<anzahl;i++){
     const u=(i+.5)*b,low=w.base(u)
     const h=Math.min(n==='67a'?3.925:2.328,w.f.clear(u,b*.5-.135)-low-.084)
     if(h<1.44)continue
     box(u,low+h/2-.028,.074,b-.175,h+.04,.158,i===3?0xc6c6bc:n==='40b'?0x493b38:0x775e49,19)
     box(u,low+h/2,.187,.036,h,.064,anthrazit)
     if(n==='67a')w.panes(u,b-.269,low+h*.604,.764,4,0x39474a,.157)
     else if(n!=='40b')for(const s of [-1,1])
       box(u+s*.52,low+h*.742,.186,.409,.243,.066,0x414442,3)
   }
 }else if(n==='71a'){
   glas(w,.148,22.085,8.79,6)
   w.gate(11.883,4.548,0,0xb9bfbc)
   w.door(15.16,1.228,metall)
   for(let i=0;i<39;i++){
     const u=9.11+.188*i
     box(u,y+5.028,.076,.051,2.319,.13,0x929e9f,6)
   }
 }else if(n==='71b'){
   box(m,29.2,.052,len-.025,14.18,.127,0x323a40,6)
   for(let j=0;j<10;j++)box(m,22.719+1.33*j,.177,1.786,1.286,.139,0x5d747c,34)
   for(const u of [m-.923,m,m+.923])box(u,29.136,.284,.071,13.571,.08,metall,6)
   for(const s of [-1,1])for(let j=0;j<10;j++)
     box(m+s*1.942,22.45+j*1.399,.12,1.936,.036,.1,metall)
 }else if(n===71){
   // Das bereits vermessene, auskragende Dach schwebte zuvor
   // zwei Meter über dem niedrigen Gebäudeteil. Die Glashaut sitzt
   // darunter vor der Wand, die Öffnung der Werkstatt bleibt zurück.
   const v=2.138,unten=24.829,oben=32.345
   const flucht={box:(u,h,t,...rest)=>box(u,h,t+v,...rest)}
   glas(flucht,.074,unten,len-.148,8,oben)
   for(const u of [.13,len-.13]){
     const h=w.base(u,v)-.23
     box(u,(unten+h)/2,v/2,.244,unten-h,v+.264,0x979990,37)
     for(let j=0;j<3;j++){
       const feld=(oben-unten)/3
       // Oben reicht das tiefe Bestandsdach in den hinteren Teil der
       // Seitenwand. Dort schliesst ein Blechfeld statt einer Scheibe an.
       const t=j===2?1.24:0
       if(t)box(u,unten+(j+.5)*feld,t/2,.122,feld-.086,t,metall,6)
       box(u,unten+(j+.5)*feld,(v+.26+t)/2,.117,feld-.086,v+.26-t,0x496670,34)
       box(u,unten+j*feld,(v+.26)/2,.143,.086,v+.26,metall)
     }
     for(const t of [.23,1.24,2.35])box(u,(oben+unten)*.5,t,.173,oben-unten,.098,metall)
   }
   box(m,oben+.008,v*.574,len+.218,.211,v+1.197,anthrazit,6)
   box(m,unten-.077,v*.56,len,.211,v+.311,metall,6)
   w.panes(3.15,5.912,22.561,1.133,3)
   for(let i=0;i<7;i++){
     const x=7.48+i*.712,low=w.base(x,v)-.42
     box(x,(unten+low)/2,v*.56,.714,unten-low,v+.247,0x939589,37)
   }
   w.ground.block([...w.at(.019,0),...w.at(len-.019,0),...w.at(len-.019,v+.22),...w.at(.019,v+.22)])
   box(len-.296,25.891,v+.291,.764,1.934,.161,0x1d7745)
   k.sign('Tank-Bar',...w.p(len-.295,26.044,v+.391),.697,.297,-Math.atan2(w.f.dz,w.f.dx),hell,0x1d7745)
   const r=seite(7)
   r.door(4.36,1.529,anthrazit)
   r.sign('EMPFANG',4.36,r.base(4.36)+2.677,1.95,.375)
   r.box(1.232,r.base(1.232)+1.435,.08,1.895,2.052,.214,hell)
   k.sign('anytech',...r.p(1.232,r.base(1.232)+2.197,.205),1.726,.339,-Math.atan2(r.f.dz,r.f.dx),0x295c8b,hell)
   r.box(1.232,r.base(1.232)+1.49,.212,1.717,.88,.061,0x747f80,3)
   r.box(1.232,r.base(1.232)+.935,.209,1.72,.116,.065,0xbf773d)
   const g=seite(8),u=g.len/2
   // Vierteiliges Werkstatttor mit Glasbändern unter dem Giebel.
   g.box(u,27.298,.088,13.341,4.683,.178,0x657075)
   for(let i=0;i<4;i++){
     const d=u+(i-1.5)*3.255
     g.box(d,27.317,.197,3.214,4.482,.132,0x9fa9aa,6)
     g.panes(d,2.968,26.774,2.042,i===2?1:3,0x45575c,.309)
   }
   g.box(u,31.127,.134,3.554,1.025,.204,0xdce0d7)
   g.k.sign('anytech',...g.p(u,31.127,.255),3.22,.874,-Math.atan2(g.f.dz,g.f.dx),0x254d7f,0xdce0d7)
   const seitlich=seite(5)
   for(let i=0;i<10;i++){
     const d=1.75+i*2.987
     seitlich.panes(d,2.791,26.949,2.622,2)
   }
 }else if(n===84){
   // Weisse Halle mit horizontaler Gliederung in Dunkelblau.
   for(const h of [2.45,5.476,7.887])
     box(m,y+h,.065,len,.68,.16,0x334a6b)
   for(let j=0;j<=4;j++)box(.067+j*.249*len,y+4.25,.139,.167,8.71,.164,0x3b455a)
   w.gate(5.417,5.158)
   w.panes(17.367,10.256,y+.851,1.378,8,0x3d4a5c,.196)
   const g=seite(0)
   for(const h of [2.45,5.476,7.887])g.box(g.len/2,y+h,.065,g.len,.68,.16,0x334a6b)
   g.gate(13.539,6.285)
   g.door(7.355,1.61)
   g.panes(28.65,16.863,y+1,1.467,10,0x3d4a5c,.196)
 }else if(n===86){
   for(const u of [5.24,13.572])w.gate(u,5.748)
   w.door(20.717,1.57)
   w.canopy(20.717,y+2.926,3.322,1.652)
   w.panes(m,len-1.442,y+5.439,2.135,14)
   const g=seite(10)
   for(let i=0;i<6;i++){
     const u=(i+.5)*g.len/6
     if(i<2)g.gate(u,6.814)
     else g.panes(u,9.939,31.573,1.611,5)
   }
 }
}
export function luzernOstHaus(model,id,faces){
 const data=zeile.get(id)
 if(!data)return false
 const [n,j,,y]=data
 // Nur gemessene Strassenseiten übersteuern. Für Hof und Rückseite
 // bleibt das vom jeweiligen Dachprofil gekürzte Fensterraster erhalten.
 function seite(i){
   const f=faces[i]
   f.pitch=0
   f.floor=0
   return surface(model,id,f)
 }
 const w=seite(j)
 if(typeof n==='string'||n===71||n>=84)gewerbe(w,n,y,seite)
 else wohnhaus(w,n,y)
 if(n===77){
   const g=seite(0)
   for(const u of [1.92,5.068,8.192])fenster(g,u,y+2.57,1.692,1.559,holz)
   balkon(g,5.12,y+2.172,8.107,1.29,0x6c5642)
 }
 return true
}

// Einfassungen folgen dem Gehweg längs und quer zum Gefälle. Der kurze
// Versatz an den Einfahrten bleibt offen, auch für die Kollisionsprüfung.
function einfriedung(model,x,z,X,Z,typ,h,c){
 const a=Math.atan2(z-Z,X-x),b=Math.hypot(X-x,Z-z)
 const {box,k,pt,rise,block}=site(model,x,z,a)
 const hecke=typ==='hecke',brett=typ==='zaun'
 const n=Math.ceil(b/(hecke?.836:brett?.158:1.21)),d=b/n
 if(typ==='gitter'||brett){
   for(const t of [.16,h-.108])
     k.wire(...pt(0,rise(0,0)+t,0),...pt(b,rise(b,0)+t,0),.056,c,'box')
 }
 for(let i=0;i<n;i++){
   const u=(i+.5)*d,y=rise(u,0)
   if(hecke){
     const hoch=h*(1+Math.cos(i*1.151+x)*.083)
     box(u,y+hoch*.414,0,d+.013,hoch*.895,.564,c,32)
     for(let j=-1;j<=1;j++)k.ell(...pt(u+j*d*.296,y+hoch*.806,.11*j),.638,hoch*.472,.617,
       (j+i)%3?c:0x687335,32)
   }else if(brett)box(u,y+h*.445,0,.094,h+.076,.062,c,19)
   else if(typ==='gitter')box(u,y+h*.455,0,.067,h+.145,.071,c)
   else{
     box(u,y+h*.409,0,d+.018,h+.143,.282,c,37)
     box(u,y+h-.044,0,d+.047,.103,.337,0xbcb9a6)
   }
 }
 block(b/2,0,b,hecke?.54:brett?.074:.177)
}
function koniferen(model,x,z,X,Z,n){
 const {k,pt,rise,block}=site(model,x,z,Math.atan2(z-Z,X-x))
 const b=Math.hypot(X-x,Z-z)
 for(let i=0;i<n;i++){
   const u=b*i/(n-1),y=rise(u,0),h=.864+Math.sin(i*3.8)*.104
   k.ell(...pt(u,y+.39*h,0),.617,h*.848,.623,0x304f31,32)
   k.ell(...pt(u,y+.702*h,0),.426,h*.636,.41,0x426336,32)
 }
 block(b/2,0,b+.51,.505)
}
function garten61(model){
 // Lücke am Fussweg, roter Hydrant in der Rundung und dunkle Staketen.
 const {box,k,pt,rise}=site(model,970.03,-201.75,.18)
 k.cyl(...pt(0,.441,0),.164,1.009,.164,0xae3831)
 k.cyl(...pt(0,.13,0),.261,.134,.261,0x8d302b)
 k.ell(...pt(0,.954,0),.212,.186,.219,0xba4431)
 box(-.119,.936,0,.238,.151,.154,0xba4431)
 model.ground.post(970.03,-201.75,.118)
 for(let i=0;i<5;i++){
   const x=7+i*.73
   k.ell(...pt(x,rise(x,-.49)+.669,-.49),1.238,1.477,1.36,i%2?0x838034:laub,32)
 }
}
// Am Hang überdeckt das geglättete Gelände Teile der Garagentore,
// des Zugangs der Nr. 55 und der Freitreppe. Die Garagenzufahrten
// folgen der Strasse, der Vorplatz dazwischen den beiden Haustüren.
export function hanggaragen(edits,height){
 const c=Math.cos(.21),s=Math.sin(.21)
 const blend=v=>Math.max(0,Math.min(1,v))
 for(let a=893;a<=944;a++)for(let b=-203;b<=-183;b++){
   const u=(a-893.19)*c-(b+188.46)*s,v=(a-893.19)*s+(b+188.46)*c
   if(u<3||u>49.7||v>4.04)continue
   const back=u<35?-1.12:.24
   const weight=blend(v-back+1)*blend((4.04-v)/1.28)*blend(49.7-u)
   if(weight<=0)continue
   const road=14.74+.0301*u
   // Der Absatz vor der Nr. 55 liegt 42 cm über der untersten Stufe.
   const y=u<12.36?Math.max(road,15.74-.25*v):
     u<19?road+.19-.049*v:u<36?16.185-.118*v:road+.258-.062*v
   const target=u<12.36?Math.min(height(a,b),y):y
   edits.set(a*8192+b,{a,b,weight,target})
 }
}

// Die beiden tief in den Hang gebauten Garagen zwischen 55 und 59
// fehlen im Gebäudenetz. Die Dachterrasse schliesst an der obersten
// Stufe von Nr. 57 an. An ihrer Vorderkante sitzen Blumenkästen.
function garagen(model){
 for(const [x,z,a,n,b,d,h] of [[905.98,-191.11,.21,1,4.013,4.364,18.785],
   [929.19,-194.74,.227,3,3.734,5.223,19.268]]){
   const {box,block,pt,k,rise}=site(model,x,z,a)
   const y=h-model.height(x,z),w=n*b
   box(w/2,y/2-.405,-d/2,w,y+.813,d,0xb4afa1,37)
   box(w/2,y-.102,-d/2,w+.183,.202,d+.379,stein)
   for(let i=0;i<n;i++){
     const u=(i+.5)*b,low=rise(u,.039)-.097,height=y-low-.301
     box(u,low+height/2,.07,b-.323,height,.16,anthrazit)
     box(u,low+height/2,.167,b-.464,height-.095,.088,holz,19)
     for(let j=1;j<7;j++)box(u,low+height*j/7,.223,b-.451,.026,.037,0x584735)
   }
   if(n===1){
     k.box(...pt(w/2,y+.412,-d/2),w+.57,.169,d+.655,0x686969,6,.185,a)
     for(const t of [0,w])box(t,y+.415,-d,.063,.879,.066,metall)
   }else{
     for(const [l,r] of [[.11,3.32],[3.32,w]]){
       const m=(l+r)/2
       box(m,y+.942,.054,r-l,.061,.072,metall)
       for(let j=0;j<=6;j++)box(l+(r-l)*j/6,y+.463,.053,.05,.938,.048,metall)
       box(m,y+.18,.052,r-l,.047,.058,metall)
     }
     for(const u of [.837,4.417,6.576,8.741,10.351]){
       box(u,y+.777,.144,.792,.25,.338,0xbba38c)
       for(const s of [-1,1]){
         k.ell(...pt(u+s*.197,y+.963,.128),.534,.237,.426,laub,32)
         k.ell(...pt(u+s*.147,y+1.027,.282),.215,.167,.227,0xcf5650)
       }
     }
   }
   block(w/2,-d/2,w,d)
 }
}
function hof84(model){
 // Farbige Getränkekisten auf Paletten im Hof vor der gesicherten Halle.
 for(const [x,z,a,n] of [[1451.61,-340.98,-.478,8],[1460.42,-338.72,1.092,5],
   [1455.88,-353.96,.866,6],[1464.34,-359.25,-.457,6]]){
   const {box,rise,block}=site(model,x,z,a)
   for(let i=0;i<n;i++){
     const t=i*1.227,y=rise(t,0),b=2+((i*3+n)%5)
     box(t,y+.024,0,1.206,.229,.892,0x937654,19)
     for(let j=0;j<b;j++)box(t,y+.278+j*.301,0,1.153,.289,.83,
       [0x993c36,0x3c5466,0x926b3b,0x415545][(i+n)%4],19)
   }
   block((n-1)*.6135,0,n*1.226,.846)
 }
}
export function luzernOst(model){
 for(const row of [
   [729.8,-154.32,740.64,-156.29,'mauer',.33,0x716d61],
   [763.78,-161.43,804.62,-169.31,'mauer',.61,0x9b9b90],
   [765.74,-162.01,782.62,-165.27,'gitter',1.13,metall],
   [792.97,-154.79,801.56,-156.43,'zaun',.883,0xdeddd0],
   [793.04,-154.81,793.91,-149.83,'zaun',.856,0xdeddd0],
   [794.02,-154,799.64,-155.22,'hecke',1.571,laub],
   [837.94,-163.31,839.96,-163.73,'hecke',1.184,0x405632],
   [841.51,-164.11,847.33,-165.12,'hecke',1.299,0x415534],
   [845.23,-175.94,850.11,-176.831,'hecke',.417,0x59682d],
   [855.43,-177.772,869.1,-180.4,'hecke',.445,0x59682d],
   [875.16,-181.251,886.21,-183.362,'hecke',.438,0x536730],
   [914.91,-188.826,927.15,-191.218,'hecke',.354,0x8a923e],
   [914.95,-188.446,927.21,-190.833,'gitter',.577,metall],
   [948.72,-195.361,959.82,-197.751,'hecke',1.207,0x716134],
   [959.94,-197.75,956.17,-215.783,'hecke',1.427,0x816f39],
   [969.13,-202.564,971.41,-201.16,'zaun',.654,0x605545],
   [971.41,-201.16,986.39,-204.467,'zaun',.663,0x605545],
   [986.71,-204.69,992.85,-206.428,'hecke',1.196,0x6a7139],
   [996.03,-207.38,1006.56,-211.253,'hecke',1.275,0x586538],
   [986.75,-204.34,992.74,-205.927,'zaun',.636,holz],
   [995.99,-206.99,1006.13,-210.566,'zaun',.62,holz],
   [1048.51,-227.88,1062.27,-233.412,'mauer',.536,0x989883],
   [1048.32,-228.91,1061.94,-234.324,'hecke',1.773,laub],
   [1062.99,-233.939,1059.43,-242.11,'mauer',1.33,0xb0a992],
   [1349.70,-284.01,1358.04,-289.18,'gitter',1.13,metall],
   [1358.21,-289.37,1371.86,-297.93,'mauer',.707,0xb6ad93],
   [1447.12,-341.08,1466.15,-371.62,'gitter',1.923,metall],
   [1467.84,-327.37,1475.27,-343.12,'hecke',1.957,0x2e5436]
 ])einfriedung(model,...row)
 koniferen(model,756.91,-147.298,762.08,-148.21,5)
 koniferen(model,770.62,-150.174,777.15,-151.457,7)
 garagen(model)
 garten61(model)
 hof84(model)
}

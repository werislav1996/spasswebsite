// Gebrauchsspuren, Leitungen und Markierungen. Alle tragenden Pfeiler
// und die erhöhten Nutzflächen werden in swiss-strassenraum angelegt.
import {baum,felsen} from './swiss-kulisse-orte.js'
import {black,charcoal,slate,steel,paper,white,red,ox} from './world-ink.js'
const P=Math.PI,R=P/2,gelb=0xefbd48,warm=0xffda91,holz=0x795138
function zuerich(k,m){
 const {box:B,cyl:C,wire:W,sign:S}=k
 // Entwässerung am Randstein. An den Querungen liegen die Tastplatten
 // tiefer, so dass der niedrige Bord auch aus Spielhöhe erkennbar bleibt.
 for(const [l,r,tief] of [[-91.8,-27],[-27,-23,1],[-23,30],[30,34,1],[34,79.5]]){
  for(const s of [-1,1]){
   const a=s===1?l:Math.max(l,-47),b=s===1?r:Math.min(r,54.5)
   const z=s===1?180.54:170.38,y=tief?4.038:s===1?4.074:4.113
   B((a+b)/2,(4+y)/2,z,b-a,y-3.982,.227,tief?0xa4a197:0xb3ada3,17)
   if(tief)for(let j=-4;j<=4;j++)B((a+b)/2+j*.395,y+.019,z+s*.553,.284,.018,.751,0xc6bfa6,7)
   else for(let x=a+2.06;x<b;x+=2.16)B(x,y+.013,z,.025,.011,.212,slate)
  }
 }
 for(const x of [-71.1,-51.3,-35.2,-18.2,-4.9,12.1,26.5,46.8,65.4]){
  const z=x<0?180.12:170.72
  B(x,4.019,z,.912,.031,.413,black)
  for(let j=-4;j<=4;j++)B(x+j*.093,4.039,z,.055,.025,.393,steel,6)
 }
 for(const [x,z] of [[-56,174.11],[-23,178.61],[19.2,173],[53.8,178.42]]){
  C(x,4.019,z,.869,.037,.869,charcoal)
  C(x,4.038,z,.721,.025,.721,slate,7)
 }
 for(let i=0;i<9;i++)B(-25,4.045,170.73+i*1.036,3.296,.039,.464,gelb)
 for(const [x,z,w,d,a] of [[-64,173.4,5.4,1.8,.17],[-17,172.8,2.57,1.52,-.19],[13.7,178.49,6.4,.98,.069],[52,173,3.8,1.19,.13]]){
  B(x,4.009,z,w,.016,d,0x464d50,4,0,a)
  k.flat(x,4.028,z,w*.84,d*.67,0x607d86,13,a)
 }
 for(const b of m.strassenraum)if(b.type==='auto'){
  for(const s of [-1,1]){
   B(b.x+s*2.781,4.092,b.z,.106,.02,2.086,0x6a99bc)
   B(b.x+s*2.35,4.092,b.z-.962,.911,.019,.102,0x6a99bc)
  }
 }
 // Eingangsschilder, Fahrdraht am Bogen und stirnseitige Prellböcke.
 for(const [x,z,nummer] of [[-38,159.28,'36'],[-18,158.78,'32'],[-21,185.71,'29']]){
  B(x,6.2,z,.52,.381,.069,0x214e76)
  S(nummer,x,6.2,z+(z>180?-.041:.041),.362,.271,z>180?P:0,white,0x214e76)
 }
 S('LIMMATSTRASSE',-44.56,6.44,159.41,2.27,.288,0,white,0x214c76)
 for(const s of [-1,1]){
  let x=-8+s*62.5,z=176.52
  for(let i=1;i<=6;i++){
   const a=i*2*P/27,X=-8+s*(62.5+16*Math.sin(a)),Z=160.52+16*Math.cos(a)
   W(x,9.2,z,X,9.2,Z,.041,charcoal)
   x=X;z=Z
  }
  for(const j of [-1,1]){
   B(x+j*.62,4.42,z,.147,.861,.253,slate,6)
   W(x+j*.62,4.821,z,x+j*.62,4.022,z-1.22,.139,slate)
  }
  B(x,4.772,z,2.235,.253,.264,ox)
  B(x,4.772,z+.142,1.028,.19,.028,paper)
 }
 // Kleine Vorgärten grenzen an die bestehenden Wege durch den Hof.
 for(const [x,z,w,d] of [[-29.8,87.7,13.68,7.81],[-7.6,69.9,6.27,8.84],[-33.1,70.3,7.4,5.11],[30.4,60.3,10.1,6.34]]){
  B(x,.011,z,w,.019,d,0x596742,23)
  for(const s of [-1,1])B(x,.037,z+s*d/2,w,.072,.168,0x90826c,17)
 }
 for(const [x,z] of [[-32.41,86.23],[-35.56,86.23],[-33.91,89.31]]){
  B(x,.156,z,.912,.245,.942,0x8e5234,19)
  B(x,.289,z,.818,.031,.811,0xc98d48,19)
 }
}
function kloten(k){
 const {box:B,cyl:C,wire:W,sign:S}=k
 for(const [x,z,w,d] of [[120,78,18,10],[218,96,16,6],[233,119,12,6],[239.5,53,25,13]]){
  for(const s of [-1,1]){
   B(x,.025,z+s*d/2,w,.046,.154,gelb)
   B(x+s*w/2,.025,z,.16,.043,d,gelb)
  }
  for(let i=-1;i<=1;i++)B(x+i*w/4,.022,z,.137,.038,d,paper)
 }
 for(const x of [110,139,213,242])for(const z of [69.62,104.2]){
  C(x,.037,z,.38,.072,.38,charcoal)
  C(x,.082,z,.253,.071,.253,0x4997cb,12)
 }
 for(let j=0;j<7;j++)B(207+j*2.31,.029,118.71,1.16,.029,1.92,0xe0ddd1)
 B(239.09,5.68,44.937,26.51,.2,4.096,slate,6)
 B(239.09,5.28,46.91,25.8,.789,.157,0x315c76)
 S('BODENDIENST    /    BUS  02',239.09,5.289,47.013,6.9,.513,0,paper,null)
 for(let i=0;i<4;i++)B(230+i*6.13,5.511,45.6,3.98,.073,.25,warm,12)
}
function achse(k,e){
 const {a,b,w}=e,X=b.x-a.x,Z=b.z-a.z,Y=b.y-a.y,L=Math.hypot(X,Z),yaw=Math.atan2(X,Z),pitch=-Math.atan2(Y,L)
 const ort=(t,u,h)=>[a.x+(t*X+u*Z)/L,a.y+h+Y*t/L,a.z+(t*Z-u*X)/L]
 const B=(t,u,h,d,breite,hoehe,c,s=0)=>k.box(...ort(t,u,h),breite,hoehe,d,c,s,pitch,yaw)
 return {L,ort,B,w,yaw}
}
function autobahn(k,m){
 const {box:B,sign:S,wire:W}=k
 for(const e of m.ways){
  if(e.kind!=='road')continue
  const {L,ort,B:streifen,w,yaw}=achse(k,e)
  const start=e.a.name
  if(['Vorsortierung','Landstrasse','Uferkehre','Seemauer','Dorfplatz','Obstgarten'].includes(start)){
   for(const i of [-1,1]){
    const u=i*(w*.5+.755)
    streifen(L*.5,u,-.188,L-8,1.52,.321,0x776f5b,17)
    streifen(L*.5,u+i*.398,-.043,L-8,.235,.061,slate,7)
   }
  }
  if(['Vorsortierung','Galerie','Milchhof'].includes(start)){
   const s=start==='Galerie'?-1:1
   for(let j=0;j<(start==='Milchhof'?14:23);j++){
    const t=41+j*4.01,u=s*(w*.5+1.06),h=2.56+.18*Math.floor(j/6)
    streifen(t,u,h/2-.043,3.994,.26,h,j%4?0x527068:0x627978,6)
    streifen(t-1.94,u,h/2,.124,.401,h+.16,steel,6)
    streifen(t,u,h+.19,4.017,.228,.392,0x486573,8)
   }
  }
  if(['Westkurve','Ausfahrt','Leuchttafel','Landstrasse','Feldkurve'].includes(start)){
   const t=L*.42,u=-(w*.5+.467)
   streifen(t,u,.71,.116,.112,1.42,charcoal)
   streifen(t,u,1.59,.116,1.227,.573,0x285e48)
   S('A2   '+Math.round(e.a.x/100),...ort(t-.074,u,1.583),1.096,.311,yaw+P,white,0x285e48)
  }
 }
 // In der Bucht knickt die Leitplanke nach aussen. Der Notruf wird von
 // einem geschützten Podest aus erreicht, die Einfahrt bleibt hindernisfrei.
 B(74,.572,15.167,50,.295,.116,steel,6)
 for(let j=0;j<7;j++)B(49.63+j*8.12,.334,15.167,.157,.667,.178,slate,6)
 for(const x of [54,94])for(let j=0;j<4;j++)B(x+j*1.079,.037,12.82,.157,.03,3.81,paper,0,0,-.422)
 for(let i=0;i<3;i++)W(64+i*1.18,.057,11,64+i*1.18,.057,14.73,.06,gelb)
}
function villa(k,m){
 const {box:B,cyl:C,wire:W}=k
 for(const name of ['Rosengarten','Rosenbeet','Liegewiese','Pergola','Poolrand']){
  const r=m.nodes[name],stein=name==='Poolrand'||name==='Pergola'
  B(r.x,r.y+.006,r.z,r.w,.011,r.d,stein?0xc3b095:0x587445,stein?3:23)
 }
 for(const s of [-1,1])B(-48+s*3.02,4.029,-4,.18,.047,13.91,0x958369,17)
 for(const x of [-53.5,-42.5]){
  B(x,4.091,-5.5,1.13,.182,4.9,0x727565,17)
  B(x,6.588,-5.5,.165,.178,5.21,holz,19)
  for(const j of [-1,0,1])C(x,6.431,-5.5+j*1.56,.174,.23,.179,warm,12)
 }
 for(let j=0;j<7;j++)B(-48,4.021,-10.15+j*1.932,4.81,.034,1.46,0x96958b,17)
 for(const x of [-11.75,-10.25]){
  C(x,.632,95.66,.066,1.264,.066,steel)
  W(x,1.242,95.66,x,1.242,96.95,.081,steel)
  W(x,1.242,96.95,x,-1.37,96.95,.081,steel)
 }
 for(let j=0;j<5;j++)W(-11.77,.31-j*.296,96.95,-10.23,.31-j*.296,96.95,.086,steel)
 for(const x of [-36.5,-23.5])for(const z of [59.7,70.12])k.flat(x,.067,z,6.4,5.13,0x637c3e,13)
}
function reuss(k){
 const {box:B,cyl:C,wire:W}=k
 for(const [x,z,w] of [[-100,-109.42,42],[7,-53.68,32.7],[-51,-36.23,18.4],[7,-31,32.3]]){
  B(x,4.016,z,w,.031,.46,0x786b62,17)
  for(let i=1;i<w;i+=1.67)B(x-w/2+i,4.038,z,.041,.026,.46,charcoal)
 }
 for(const [x,z] of [[-115,-96],[14.2,-38.7],[-44.77,-46.26]]){
  for(let j=0;j<24;j++){
   const a=j*P/12
   B(x+2.45*Math.sin(a),4.023,z+2.45*Math.cos(a),.631,.029,.273,0x766f61,17,0,a)
  }
  C(x,4.022,z,.87,.042,.87,slate,7)
 }

}
function werft(k){
 const {box:B,cyl:C,wire:W}=k
 for(const [x,z] of [[2776,40.55],[2789,40.55],[2796,40.55]]){
  for(let j=0;j<6;j++)C(x,.119+j*.038,z,.762,.044,.762,0xa88653,19)
  W(x,.327,z,x-.571,.102,z+1.61,.051,0xab9465)
  W(x-.571,.102,z+1.61,x-1.433,-.219,z+3.72,.051,0xab9465)
 }
 for(const x of [2774,2782,2790]){
  B(x,.027,39.11,5.267,.046,.246,gelb,11)
  B(x,.014,36.78,5.267,.028,.129,slate,7)
 }
 for(const z of [76,89.7]){
  B(3054,.031,z,48,.058,.102,steel,6)
  for(let j=0;j<23;j++)B(3031+j*2.07,.02,z,.257,.023,.832,slate,6)
 }
 for(const x of [3043.4,3062])for(let j=0;j<8;j++)B(x+j*.811,.025,94,.31,.034,3.12,gelb,0,0,.54)
}
function schoe(k){
 const {box:B,cyl:C,wire:W}=k
 // Diagonal gekreuzte Seile am Verbau über der Strassengalerie.
 for(const [x,z,l] of [[-198,-105.63,18],[-170,-105.64,16],[-142,-105.63,9]]){
  B(x,16.53,z-.7,l*1.64,10.83,1.18,0x686964,17)
  for(let i=-l;i<=l;i++){
   const X=x+i*.78
   if(i%4===0){
    C(X,16.61,z,.143,10.64,.141,slate,6)
    for(const y of [12.5,16.66,21.36])B(X,y,z+.119,.37,.311,.077,steel,6)
   }
   if(i<=l-5)for(const s of [-1,1])W(X,16.9+4.9*s,z+.067,X+3.91,16.9-4.9*s,z+.067,.037,steel)
  }
 }
 for(const x of [-209,-188,-164,-153]){
  B(x,12.033,-103.82,9.72,.056,.41,slate,7)
  for(let j=-4;j<5;j++)B(x+j,12.069,-103.82,.069,.022,.415,charcoal)
 }
 for(const z of [-59.71,-70.29]){
  B(-135,12.017,z,17.6,.027,.153,gelb)
  for(let j=0;j<5;j++)B(-142.1+j*.79,12.029,z+(z>-65?-.83:.83),.212,.029,1.461,gelb,0,0,-.386)
 }
}
function bergtor(k){
 const {box:B,cyl:C,wire:W,sign:S}=k
 // Felsschulter, überdeckte Weiterfahrt und Ausblick über den Pass.
 for(const [x,z,w,h,d] of [[258,-8,48,56,36],[244,73,53,63,48],[307,28,41,43,48],[351,-53,91,103,112],[387,90,92,122,108]])felsen(k,x,-11,z,w,h,d,true)
 for(const [x,z,s] of [[253,43,1.06],[259,46,.77],[271,48,1.61],[258,12,1.29],[267,9,1.53],[271,-4,2.1]])baum(k,x,10.12,z,s,true)
 B(270,5.13,27,40,13.69,48,0x605f5d,17)
 B(267,11.931,27,34,.127,15.93,0x535459,4)
 for(const s of [-1,1]){
  B(278,15.382,27+s*7.381,16.56,7.324,3.86,0x6c7571,17)
  for(let j=0;j<4;j++)B(252+j*4.68,12.03,27+s*4.71,2.837,.036,.192,paper)
 }
 B(275,18.907,27,14.62,1.36,18.53,0x6e706a,17)
 B(281,15.264,27,2,6.92,11.97,0x2d383a,6)
 B(246,17.735,27,1.21,1.34,19.57,0x516261,6)
 S('SONNRAIN     /     WERK  B',245.361,17.72,27,6.81,.75,-R,paper,0x253e3a)
 for(const x of [245.54,246.49])C(x,18.54,27,.234,18.62,.234,steel,6,R)
 for(const z of [18.1,35.9]){
  W(246,15.59,z,246,17.29,z+(z<27?2.3:-2.3),.252,0x626866,'beam')
  B(245.486,16.294,z,.276,.37,.477,red,12)
  B(238,12.022,z,14,.041,.275,slate,7)
 }
 for(let i=0;i<7;i++)B(245.23,12.027,22.16+i*1.61,1.294,.023,.23,gelb)
}
function dorf(k,m){
 const {box:B,wire:W}=k
 // Ausgeräumte Postautospur mit flachen Schneeresten und zwei Fahrspuren.
 for(const e of m.ways){
  if(!/Buskehre|Posthalt/.test(e.a.name+e.b.name)||e.kind==='indoor')continue
  const {L,B:spur,w,ort,yaw}=achse(k,e)
  if(!L)continue
  spur(L/2,0,.014,L,Math.min(w-.6,4.78),.021,0x9da6ab,4)
  for(const s of [-1,1]){
   spur(L/2,s*.873,.031,L,.248,.017,0x84888a,4)
   for(let i=0;i<Math.floor(L/2.78);i++){
    const t=i*2.78+1.3
    k.ell(...ort(t,s*(Math.min(w,5.38)/2-.126),.03),.88,.35+.102*Math.cos(t*3),3.91,0xdde9f2,21,0,yaw)
   }
  }
 }
 for(const z of [47.01,73.14]){
  for(const x of [-183,-168,-147.5])for(let j=0;j<3;j++)k.ell(x+j*1.237,.109,z,.76+j,1.01-.237*j,1.38,0xdbebf4,21)
 }
 for(let i=0;i<18;i++){
  const x=-163+Math.sin(i*1.91)*.246,z=48.11+i*1.19
  B(x,.041,z,.191,.017,.436,0xa3b7c7,21,0,.178*Math.sin(i))
 }
 for(const x of [-132.7,-123.29]){
  B(x,1.552,81.86,.154,3.11,.176,holz,19)
  W(x,2.003,81.86,x,3,80.13,.12,holz,'beam')
 }
 B(-128,3.17,80.73,10.5,.206,3.04,holz,19,-.081)
 B(-128,3.33,80.73,10.61,.152,3.17,0xe5edf2,21,-.081)
}
function rollfeld(k){
 const {box:B,cyl:C}=k
 for(let j=0;j<12;j++){
  for(const z of [45.02,75.1]){
   C(-92.31+j*4.51,.064,z,.278,.119,.278,charcoal)
   C(-92.31+j*4.51,.145,z,.156,.097,.156,0x629add,12)
  }
  B(-92+j*4.45,.033,61.71,2.761,.034,.191,gelb)
 }
 for(const z of [50,68])B(-67,.021,z,53,.026,.168,gelb)
 for(const x of [-148,-110]){
  B(x,.022,105,.452,.037,26.09,slate,7)
  for(let i=-6;i<=6;i++)B(x,.051,105+i*1.871,.439,.029,.077,black)
 }
 for(const z of [93,115.98])B(-128.7,.027,z,33.4,.033,.145,gelb)
}
function werk(k){
 const {box:B,cyl:C,wire:W,sign:S}=k
 // Schienen liegen bündig im Asphalt. Am Vorfeld läuft ein versetzter
 // Warnstreifen bis zum Wartefeld am Gegentor.
 for(const x of [514.76,520.42]){
  B(x,6.011,-43,2.84,.018,52.71,0x615c57,17)
  for(const s of [-1,1]){
   B(x+s*.79,6.028,-43,.203,.025,52.69,charcoal,6)
   B(x+s*.718,6.047,-43,.083,.023,52.69,0x979c9d,6)
  }
  for(let j=0;j<49;j++)B(x,6.026,-68.84+j*1.07,2.36,.023,.144,0x514539,19)
 }
 for(const x of [509.54,525.41])for(let j=0;j<11;j++)B(x,6.045,-65.5+j*4.41,.19,.042,2.72,gelb)
 for(const [x,z,w,d] of [[343,-69,20,7],[576,-272,34,6],[889,-247,28,7],[770,229,12,9],[1205,-15,17,6]]){
  for(const s of [-1,1]){
   B(x+s*w/2,6.021,z,.16,.04,d,paper)
   B(x,6.021,z+s*d/2,w,.04,.15,gelb)
  }
  for(let j=0;j<Math.floor(w/2.4);j++)B(x-w/2+1.47+2.4*j,6.022,z,.16,.04,d*.86,0xcb9c49,0,0,-.28)
 }
 for(let j=0;j<10;j++){
  B(150+5.3*j,6.025,12.23,.27,.045,4.8,paper)
  B(150+5.3*j,6.024,28.17,.28,.045,j%2?1.17:2.9,gelb)
 }
 for(let j=0;j<8;j++){
  B(991+j*8,6.018,110,.22,.03,5.4,paper)
  B(991+j*8,6.02,131.6,4,.032,.19,gelb)
 }
 // Rohrbrücke über der geraden Hofdurchfahrt. Lichte Höhe über 6 m.
 for(const x of [842.32,845.68]){
  B(x,14.427,113,.266,.613,55.49,slate,6)
  for(const [i,f] of [0xbb7c36,0x466067,0x964d34].entries())C(x+(i-1)*.371,14.913,113,.298,55.28,.298,f,6,R)
  for(const z of [86,140])W(x,14.16,z,844,11.713,z,.186,steel,'beam')
 }
 for(let j=0;j<=12;j++){
  const z=86+4.5*j
  B(844,14.66,z,4.74,.21,.244,steel,6)
  if(j<12)for(const s of [-1,1])W(844+s*1.692,14.42,z,844+s*1.692,15.102,z+4.5,.126,slate,'beam')
 }
 B(841.977,14.23,113,.14,1.61,14.13,0x315161)
 S('WERKHOF   /   TOR  04',841.889,14.291,113,11.69,1.033,-R,paper,null)
 for(const [x,z,w,d] of [[817,136.4,22.1,7.61],[853,136.5,17.8,6.16],[862,90,18.92,7.83],[997,134.71,21,8.3],[1109,-138.21,16.5,9.14]]){
  for(const s of [-1,1]){
   B(x,6.031,z+s*d/2,w,.047,.134,gelb)
   B(x+s*w/2,6.031,z,.136,.047,d,gelb)
  }
  for(let j=0;j<Math.floor(w/3);j++)B(x-w/2+1.33+j*2.91,6.035,z,.188,.041,d*.91,gelb,0,0,.36)
 }
 for(const z of [125.31,127.33]){
  B(839,6.019,z,76,.028,.152,paper)
  for(let j=0;j<11;j++)B(802+j*6.9,6.037,z+.379,.241,.043,.722,gelb)
 }
 for(let j=0;j<7;j++)B(830+j*1.32,6.031,116.03,.643,.039,16.16,paper)
}
function altstadt(k){
 const {box:B,wire:W,sign:S}=k
 for(const x of [-94.11,-85.89]){
  B(x,12.046,110.99,.44,.034,35.71,0x786655,17)
  for(let j=0;j<20;j++)B(x,12.069,94.04+j*1.762,.421,.023,.043,slate)
 }
 for(const z of [103.21,112.79]){
  W(-101.11,18.82,z,-90,17.559,z,.046,charcoal)
  W(-90,17.559,z,-77.88,18.82,z,.046,charcoal)
  B(-90,17.302,z,.414,.641,.437,warm,12)
  B(-90,17.669,z,.647,.158,.617,0x284340)
  B(-90,16.973,z,.51,.129,.494,0x284340)
  k.flat(-90,12.061,z,7.1,6.71,warm,13)
 }
 for(const s of [-1,1]){
  B(-90+s*5.813,15.641,122.427,2.7,.596,.171,0x2a504f,6)
  S(s<0?'GASSE  ZUM  MARKT':'LAUBEN  /  OST',-90+s*5.813,15.646,122.326,2.48,.31,P,paper,0x2a504f)
 }
 for(const z of [138.74,144.87])B(-89.8,12.022,z,49.1,.031,.25,0x7c705f,17)
}
const orte=[null,zuerich,kloten,autobahn,villa,reuss,werft,schoe,bergtor,dorf,rollfeld,werk,altstadt]
export function ortsspuren(k,m){orte[m.n](k,m)}

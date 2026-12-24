// Blickachsen hinter den Fahr- und Spielflächen. Nord-, Süd-, Ost- und
// Westfronten werden von der jeweiligen Ladekante aus nach hinten gebaut.
import {charcoal,slate,steel,light,paper,white,red,petrol} from './world-ink.js'
import {baum,huette} from './swiss-kulisse-orte.js'
const P=Math.PI,R=P/2,gelb=0xf2b743,warm=0xffdc9a,holz=0x795136
function rampe(k,x,y,z,a,w,d,h,farbe,tor=3){
 const c=Math.cos(a),s=Math.sin(a)
 const B=(u,v,t,b,l,g,f,m=0,r=0)=>k.box(x+c*u+s*t,y+v,z-s*u+c*t,b,l,g,f,m,0,a,r)
 B(0,-3.22,-d/2,w,6.43,d,0x6c706d,17)
 B(0,h/2,-d/2,w,h,d,farbe,6)
 B(0,h+.23,-d/2,w+.72,.47,d+1.11,0x485358,6)
 B(0,.512,.092,w,1.01,.199,slate,17)
 B(0,h*.741,.142,w-.86,1.536,.16,0x30485a,12)
 B(0,h*.741+.823,.158,w,.141,.29,steel)
 const l=w/tor
 for(let j=0;j<tor;j++){
  const u=(j+.5-tor/2)*l,L=Math.min(l-1.51,6.22)
  B(u,2.114,.22,L,4.21,.31,0x434e55,6)
  B(u,4.33,.42,L+.74,.361,.82,slate,6)
  B(u,4.141,.775,L*.59,.089,.132,warm,12)
  for(let i=-1;i<=1;i++)B(u+i*L*.282,2.943,.39,L*.227,.539,.08,(j+i)%4?0x68838b:0xd9b47c,12)
  for(const sign of [-1,1]){
   B(u+sign*(L*.5-.313),.742,.469,.303,1.48,.299,gelb,11)
   B(u+sign*l*.462,h*.511,.26,.248,h,.51,steel,6)
   B(u+sign*l*.234,h*.741,.26,.139,1.59,.341,light)
  }
  if(j===0||j===tor-1)B(u,h+1.186,-d*.6,L,.973,3.37,slate,6)
 }
 for(const i of [-1,1]){
  B(w*i*.5,h*.74,-d*.5,.21,1.721,d-.34,0x395263,12)
  for(let j=1;j<5;j++)B((w*.5+.08)*i,h*.5,-d*j*.2,.257,h,.294,slate)
 }
}
function zaun(k,x,y,z,X,Z,h,c){
 const {box:B,wire:W}=k,dx=X-x,dz=Z-z,L=Math.hypot(dx,dz),n=Math.ceil(L/3.78)
 for(let i=0;i<=n;i++){
  const a=x+i*dx/n,b=z+i*dz/n
  B(a,y+h/2,b,.111,h+.19,.117,c,6)
  if(i>0){
   W(a,y+.15,b,a-dx/n,y+h-.04,b-dz/n,.042,c)
   W(a,y+h-.04,b,a-dx/n,y+.15,b-dz/n,.042,c)
  }
 }
 for(const v of [.18,h])W(x,y+v,z,X,y+v,Z,.091,c,'beam')
}
function quartier(k){
 const {box:B,cyl:C,wire:W,sign:S}=k
 // Die Gasse ist eine Garagenzufahrt. Ihr Westende schliesst das
 // mit Riffelblech verkleidete Rolltor einer alten Velowerkstatt.
 B(-147.194,1.976,128,.293,3.748,6.41,0x345454,6)
 for(let j=0;j<12;j++)B(-147.022,.393+.273*j,128,.067,.049,6.118,steel)
 for(let j=-2;j<=2;j++)B(-146.969,2.74,128+j*1.17,.09,.537,.928,0x214053,12)
 B(-146.981,3.981,128,.344,.786,7.162,0x2b4643)
 S('VELO   /   SERVICE',-146.792,3.976,128,5.381,.48,R,paper,0x2b4643)
 B(-146.17,4.541,128,2.41,.163,8.03,petrol,6)
 B(-146.081,4.42,128,.23,.073,4.265,warm,12)
 for(const z of [122.54,133.46])B(-121.61,.066,z,44.12,.132,.206,0xaaa49a,17)
 for(let j=0;j<5;j++)B(-135.3+j*7.86,.024,128,3.415,.033,.128,paper)
 for(const x of [-141.64,-105.71])for(const s of [-1,1])B(x,.025,128+s*2.45,.211,.031,3.91,gelb)
 for(const x of [-122.12,-115.99])B(x,.024,124.031,.121,.042,2.44,light)
 for(const x of [-140,-107])for(const z of [123.07,133.08])B(x,.033,z,1.017,.048,.462,slate,7)
 for(const x of [-139,-111.3]){
  W(x,7.41,121,x,6.838,128,.048,charcoal)
  W(x,6.838,128,x,7.71,135,.048,charcoal)
  B(x,6.739,128,1.16,.176,.466,slate)
  B(x,6.628,128,.958,.056,.364,warm,12)
  k.flat(x,.034,128,6.71,6.28,warm,13)
 }
 rampe(k,189.37,4,121.78,0,24.18,14.28,9.031,0x596961,3)
 for(const z of [156.68,164.77]){
  B(170.247,6.149,z,.408,4.296,6.17,0x445055,6)
  B(170.87,8.371,z,1.787,.228,7.14,slate,6)
  B(170.924,8.215,z,.24,.076,4.56,warm,12)
  for(let j=-2;j<=2;j++)B(170.471,6.872,z+j*1.162,.061,.695,.971,0x79929d,12)
 }
 // Anlieferung in zwei Etappen. Eine Papierschleuse an der Lieferbucht,
 // dahinter die nummerierten Rolltore der rückwärtigen Expedition.
 for(const [x,z] of [[198.31,150.5],[198.31,161.72],[325.18,295.12],[325.18,306.41]]){
  B(x,6.29,z,.32,4.59,7.42,0x4a5858,6)
  for(let j=-2;j<=2;j++)B(x-.191,7.07,z+j*1.314,.075,.751,1.16,0x263943,12)
  B(x-.66,8.595,z,1.623,.245,8.027,0x344846)
  B(x-.79,8.438,z,.352,.089,4.32,warm,12)
  for(const s of [-1,1])B(x-6.57,4.028,z+s*3.33,11.71,.046,.154,gelb)
  for(let j=-2;j<=2;j++)B(x-1.93,4.029,z+j*1.37,1.34,.048,.363,gelb,0,0,.466)
 }
 B(303,4.024,316.08,42,.031,.28,slate,7)
 for(let j=0;j<3;j++)B(296+j*7.2,4.029,311.7,.16,.035,8.71,paper)
}
function kloten(k){
 const {box:B,sign:S}=k
 // Gepäckhof, Freilager und die Rückseite der Busremise.
 rampe(k,239,0,41.37,0,38.6,19,9.6,0x848e92,4)
 rampe(k,338,0,183.3,0,39,23,12.3,0x647482,5)
 rampe(k,362.1,0,197,-R,26,18,7.55,0x83969a,2)
 rampe(k,351.6,0,211.07,P,39.1,15.61,11.54,0x787368,3)
 rampe(k,207.6,0,161,R,29.3,17,8.3,0x89959a,3)
 rampe(k,258.4,0,95,-R,35,12,11.1,0x8e9a9e,4)
 for(const x of [211.7,234.14])for(const s of [-1,1])B(x,.026,156.8+s*3.068,7.16,.039,.163,gelb)
 for(const z of [189.23,204.23])B(342,.028,z,27.49,.04,.17,gelb)
 for(let j=0;j<5;j++)B(330.6,.028,193.24+j*1.69,3.9,.04,.649,paper)
 B(343,6.12,183.48,7.196,1.03,.26,0x2e5468)
 S('SCHLEPPER  /  4',343,6.123,183.629,6.31,.616,0,paper,null)
 // Betonsockel und Absturzsicherung am Rand des Parkdecks.
 for(const z of [-112.8,-79.18]){
  for(const [l,r] of z< -100?[[-291,-245]]:[[-291,-271.1],[-264.9,-245]]){
   B((l+r)/2,12.31,z,r-l,.921,.514,0x85898a,17)
   zaun(k,l,12.64,z,r,z,.721,steel)
  }
 }
 B(-291.33,12.41,-96,.513,.928,34.12,0x727a7e,17)
 zaun(k,-291.33,12.74,-112.5,-291.33,-79.5,.721,steel)
 rampe(k,-307,0,-102,R,63,26,13.7,0x68747e,6)
 rampe(k,-169,6,-103,-R,23,14,9.17,0x61727e,2)
}
function land(k){
 const {box:B,cyl:C,wire:W}=k
 // Die Leitplanke endet vor dem Forstweg. Dahinter liegt das Forstdepot.
 for(const [x,z,size] of [[4709,43,1.37],[4714,36,1.04],[4725,37,1.52],[4720,39,1.19],[4701,82,1.11],[4722,78,.84],[4727,83,1.32],[4733,81,1.03],[4738,91,1.61],[4752,47,1.3],[4758,53,.77],[4754,68,1.65],[4748,76,1.4],[4743,38,1.07]])baum(k,x,3.56,z,size*1.17)
 huette(k,4734.5,3.62,38.86)
 zaun(k,4743.69,4,46,4743.69,74,1.16,holz)
 for(const z of [44.9,75.15])for(let i=0;i<3;i++)for(let j=0;j<4-i;j++)C(4719.8,4.2+i*.42,z+(j+i*.5)*.52,.477,7.15,.473,holz,19,0,0,R)
 for(const x of [4726,4733.4])B(x,4.038,60,.197,.062,19.7,paper)
 for(let i=0;i<6;i++)W(4739,4.079,53.2+i*2.64,4741.6,4.079,54.28+i*2.64,.13,gelb,'beam')
 rampe(k,2978,0,3,R,39.7,24,8.2,0x596960,3)
 rampe(k,3012,0,28.4,P,24,17,8.09,0x897d6e,2)
 for(let i=0;i<3;i++)B(3000,.033,-8.56+i*1.134,10.81,.038,.45,gelb)
}
function reuss(k,front){
 const {box:B,cyl:C,wire:W}=k
 // Ein Querschnitt durch die engen Diensthöfe, mit Bäckertor, ehemaligem
 // Kornspeicher und den angehobenen Rückfronten zum Wasser.
 for(const [x,z,w,n,a,f] of [[-114,-27.8,15.8,2,P,0x9a7256],[-102.4,-27.55,7.35,3,P,0xd0b184],[-56.12,-33.22,10.4,3,P,0xba8b68],[-46,-32.12,9.63,2,P,0xbda177],[-39.3,-33.25,8.04,3,P,0xb68b5c],[-26.41,-33.22,14.42,2,P,0xc1a477]])front(k,x,3.932,z,w,n,a,f,'','hof')
 for(const [x,z,w,n,f] of [[-97,18,14,3,0xa98562],[-82,16,14,2,0xb8a88c],[-65,14.28,18.8,3,0x977059],[-48,13.84,14,2,0xd0a678],[-35,14,11,3,0x997056]])front(k,x,3.94,z,w,n,0,f,'','hof')
 B(-67,1.64,9,85,4.47,19.57,0x807364,2)
 for(const x of [-75.5,-59.7,-45.9,-28.2]){
  C(x,2.21,17.5,.721,4.52,.74,0x806c57,2)
  C(x,6.04,17.5,.127,4.46,.127,charcoal)
  C(x,8.213,17.5,.513,.713,.516,warm,12)
 }
 for(const [x,z,w] of [[12,-3.535,36],[15,33.31,31],[-64.9,35.44,35.4]]){
  // Offene Enden an der Marktstiege, der Kaistiege und der Abschleppspur.
  for(const v of [.27,1.018])for(const [l,r] of z<0?[[-5,2.78],[11.22,30.1]]:[[x-w/2,x+w/2]])W(l,4+v,z,r,4+v,z,.078,0x304846)
  for(let j=0;j<=Math.floor(w/1.19);j++){
   const X=x-w/2+j*1.19
   if(z<0&&X>2.78&&X<11.22)continue
   C(X,4.54,z,.088,1.07,.088,0x304846)
  }
 }
 rampe(k,143,4,104,0,27,13,8.82,0x50706a,2)
}
function hafen(k){
 rampe(k,2793,0,58.7,P,45.7,21,9.88,0x667267,4)
 // Der Damm führt direkt an der Rückwand dieser Halle entlang.
 for(let j=0;j<8;j++){
  const x=2773.2+j*5.66
  k.box(x,4.97,79.83,.31,9.97,.29,steel,6)
  k.box(x+1.7,7.14,79.77,2.99,1.73,.18,0x37515d,6)
  k.box(x+1.7,8.04,79.91,3.2,.21,.41,light,6)
  if(j%3)continue
  k.box(x,4.89,80.06,.18,9.58,.23,light,6)
  k.box(x+.21,3.24,79.77,.23,6.39,.036,0x815949,17)
 }
 for(const x of [2783.6,2793,2802.4]){
  k.box(x,10.55,66.71,6.3,.34,2.27,steel,6)
  k.box(x,10.78,66.71,6.09,.16,1.99,0x97bcba,6)
  for(let j=-2;j<=2;j++)k.box(x+j*1.19,10.88,66.71,.11,.099,2.12,slate,6)
 }
 k.box(2793,9.92,80.17,46.48,.36,.34,slate,6)
 k.box(2798.6,10.39,75.5,5.57,.072,4.66,0x65716c,6)
 // Hinter der Slipbucht bleibt der letzte Sinkflug bis zum Landefeld frei.
 rampe(k,2751.7,0,-44.1,0,56,24.3,12.49,0x74878c,5)
 rampe(k,2839,0,-16.1,0,36,17.66,8.72,0x7c7363,3)
 rampe(k,3083.7,0,83.74,-R,38.4,23,9.2,0x5b747b,3)
 rampe(k,3023,0,114.82,P,62,20,13.9,0x726453,5)
 for(const [x,z,w] of [[2793,59.2,51],[2751.7,-23.4,63],[2839,-16.1,39],[3023,115,71]]){
  k.box(x,-.603,z,w,.988,6.32,0x63645d,17)
  for(const s of [-1,1])k.cyl(x+s*(w/2-1),.252,z,.46,1.41,.46,holz,19)
 }
 for(const z of [-5.61,5.61])for(let j=0;j<7;j++)k.box(2823.4+6.4*j,.025,z,4.13,.032,.143,gelb)
}
function berg(k){
 // Bohlen an der Abbruchkante der Bergungsbucht. Mitten zwischen den
 // beiden Schrammborden bleibt der Treppenantritt frei.
 zaun(k,-143.93,12,-59.36,-126.03,-59.36,1.115,steel)
 zaun(k,-125.8,12,-59.36,-125.8,-70.21,1.115,steel)
 for(const [x,z,s] of [[-214,81,1.37],[-204,84,1.11],[-226,65,.94],[-189,75,1.44],[319,-126,1.23],[321,-142,.77]])baum(k,x,x<0?5.39:64.24,z,s)
 rampe(k,-211,6,81.62,P,21,9,7.81,0x7b7465,2)
 for(const [x,y,z,w] of [[124,36,24.62,18],[154,42,69.29,22],[221,48,68.31,19.91]]){
  k.box(x,y-.603,z,w,1.16,.428,0x736958,2)
  zaun(k,x-w/2,y,z,x+w/2,z,.86,steel)
 }
}
function schleuse(k){
 const {box:B,cyl:C,sign:S}=k
 for(const z of [-28,-24,-20]){
  B(6,14.641,z,21.46,.27,.412,0x43525a,6)
  B(6,14.429,z,6.43,.114,.373,0xc8ddd5,12)
 }
 for(const [i,c] of [0xd89b3c,0x4e6668,0x6a806b].entries()){
  C(14.56+i*.6,14.18,-24,.254,11.43,.255,c,6,R)
  for(const z of [-28.38,-24.2,-20])C(14.56+i*.6,14.18,z,.341,.107,.342,steel,6,R)
 }
 for(let i=0;i<8;i++)B(-1.18+i*.827,10.031,-18.93,.434,.052,.321,gelb,11)
 B(2.34,13.391,-18.33,6.41,.191,.298,steel,6)
 B(10.88,12.29,-18.348,4.8,.83,.118,0x2d4a4b)
 S('MASCHINENSAAL',10.88,12.29,-18.422,4.29,.461,P,paper,null)
 for(const x of [11.76,12.57,13.58,14.45])B(x,11.112,-18.43,.518,1.16,.23,0x3b464d,6)
}
function alpen(k){
 const {box:B,cyl:C,wire:W}=k
 // Wendeplatte des Skibusses und die Holzseite der Hotelgärtnerei.
 huette(k,-153,-.19,-33,true)
 huette(k,-176,-.36,-18,true)
 huette(k,-151,-.19,-14,true)
 huette(k,-172,-.37,128,true)
 huette(k,-157,-.37,127,true)
 for(const s of [-1,1]){
  for(let i=0;i<6;i++)B(-163,.028,113+s*(2.43+i*.331),10.12,.027,.114,0x8fa3ae,4)
  for(let j=0;j<8;j++)B(-165.15+j*.524,.022+s*.002,-7.89,.21,.032,.628,0x89aab9,21)
 }
 zaun(k,-172.24,0,-10.87,-155.85,-10.87,1.19,holz)
 for(const x of [-169,-160.03])for(let i=0;i<3;i++)C(x,1.398+i*.412,-10.92,.658,.371,.667,i===1?white:red,6)
 for(const z of [23.81,46.21]){
  for(const x of [535,546.64,554.2])B(x,144.55,z,.172,1.1,.164,holz,19)
  for(const y of [144.38,144.879])W(534.93,y,z,554.11,y,z,.115,holz,'beam')
 }
}
function flugplatz(k){
 // Die früheren Endfassaden liegen jetzt hinter den Frachtbuchten.
 // Das ganze südliche Pistenband und der Ausrollbereich bleiben frei.
 rampe(k,-221,0,164,R,44.2,19,7.78,0x526668,4)
 rampe(k,-221,0,119,R,27.9,17.4,10.46,0x495352,3)
 rampe(k,-221,0,54,R,66,23,12.2,0x627678,5)
 rampe(k,277,0,165,-R,54.13,18,10.42,0x536459,4)
 zaun(k,150.9,0,192.73,177.53,192.73,2.121,steel)
 for(const z of [178.3,191.7])for(let j=0;j<12;j++)k.box(108.04+j*4.08,.031,z,1.7,.036,.163,gelb)
 for(const [x,z] of [[-187,91],[-204,110],[-218,138],[81,199],[259,176]])for(let j=0;j<4;j++)baum(k,x+j*3.12,-.36,z+5.19*Math.sin(j*3.18),1+Math.cos(j*1.571)*.267)
}
function industrie(k){
 const {box:B,wire:W,cyl:C}=k
 // Eine Schmalseite pro Werkstatt, mit Toren zum Fahrhof. Dazwischen
 // liegen Trassen für die Waschstrasse, Fernwärme und Wagenübergabe.
 for(const p of [
  [166,2,0,61,23,11.2,0x766e5a,4],[133,65,P,41,21,9.8,0x526067,3],
  [319,-77,R,50,26,13.4,0x684939,4],[402,-18,-R,26,24,11.62,0x6a6050,4],
  [486,-86,R,43,23,14,0x905a49,6],[543,-118,-R,47,23,8.8,0x495556,4],
  [565,-290,0,83,31,12.1,0x3d5167,7],[914,-268,0,103,43,14.84,0x745f49,9],
  [870,-187,P,62,21,9.91,0x5c737a,4],[1048,-102,P,59,27,16.31,0x94664b,5],
  [1121,-167,0,73,23,11.4,0x446067,6],[1217,-95,-R,65,21,8.67,0x785748,5],
  [410,226,-R,27,33,13.9,0x5e756e,4],[368,237,P,75,22,11.47,0x89765c,6],
  [740,214,R,49,27,12.4,0x755845,4],[817,220,-R,58,28,10.04,0x536879,3],
  [1002,154,P,81,26,10.42,0x465957,7],[1345,-12,0,43,25,8.6,0x81593f,3]
 ])rampe(k,p[0],6,...p.slice(1))
 for(const [x,z,w] of [[164,38,35],[360,209,23],[771,223,22],[839,143,57],[1093,-139,34],[1341,4,14]]){
  for(const side of [-1,1])B(x,6.021,z+side*2.31,w,.03,.164,gelb)
  for(let j=0;j<Math.floor(w/3.5);j++)B(x-w/2+1.79+j*3.47,6.023,z,.25,.032,4.18,paper,0,0,.39)
 }
 for(const [x,z,d] of [[355,188,43],[383,189,46],[785,218,46],[776,217,46]]){
  B(x,6.033,z,.61,.053,d,slate,7)
  for(let j=0;j<d;j+=2.9)B(x,6.071,z-d/2+j,.61,.022,.091,charcoal)
 }
 // Rohrtrasse nördlich der Waschspur. Auch die Zufahrt vom Prüfstand
 // und der Abzweig zum Innenhof bleiben in der Mitte frei.
 for(const x of [340.9,401.16]){
  W(x,12,171,x+(x<370?3.57:-3.57),15.1,171,.217,steel,'beam')
 }
 B(371.03,15.37,171,61.41,.643,.91,0x4f787b,6)
 for(const z of [170.57,171.43])C(371.03,15.91,z,.352,61.82,.353,steel,6,0,0,R)
 for(const x of [475,559,1070,1101])for(let j=0;j<3;j++)C(x+9*j,5.712,-197,8.4,22.74,8.4,j%2?0x495764:0x8a867b,6)
}
function bern(k,front){
 const {box:B,cyl:C,wire:W}=k
 // Durchfahrt zur Setzerei und Glockengasse bleiben in den Sichtachsen.
 for(const [x,z,w,n,a,f] of [[-6,98.27,10.72,2,P,0xbe9b79],[5.7,98.27,12.42,3,P,0x9d775a],[17.23,98.16,10.31,3,P,0x9c9379],[24.19,87.73,13.67,2,-R,0xbe976a],[24.46,71.56,16.8,3,-R,0xa18b68],[-13.61,66.03,16.9,3,R,0xc4a679],[-14,93.35,13.6,2,R,0x947658],[119,104.27,21.6,3,P,0x957554],[97.66,100.29,20.4,2,P,0xa97c58],[-214,125.53,21.2,3,0,0xc6ad82]])front(k,x,11.91,z,w,n,a,f,'','hof')
 for(const z of [69.46,91.56]){
  W(-12.86,20.11,z,5,18.154,z,.06,slate)
  W(5,18.154,z,24.41,19.66,z,.06,slate)
  C(5,17.879,z,.517,.481,.52,warm,12)
  C(5,18.18,z,.927,.121,.942,0x30514d)
 }
 for(const x of [-7.56,16.5])B(x,12.029,80,.41,.044,31.6,0x7b6e5e,17)
 for(let j=0;j<9;j++)B(98.06+j*2.26,12.026,92.45,1.26,.039,.188,paper)
}
export function ortskanten(k,m,front){
 const ort=[null,quartier,kloten,land,null,reuss,hafen,berg,schleuse,alpen,flugplatz,industrie,bern][m.n]
 ort?.(k,front)
}

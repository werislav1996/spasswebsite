import {stoff} from './wind.js'
// Die Dachränder in swissBUILDINGS3D bestimmen Achse und Höhe. u läuft
// von links nach rechts, v vom Haus zur Strasse. Höhen beziehen sich
// auf dieselben 640 m ü. M. wie das Terrain. Beträge sind Kulisse.
import {site} from './platzmodell.js'
import {axis} from './plaetze.js'
import {surface} from './werkhallen.js'
import {vehicle} from './platzleben.js'
import {black,steel,white,charcoal,slate,light} from '../druckbogen.js'

const pi=Math.PI,alu=0xa5a9a6,ivory=0xe1dfd3,ruby=0xb83332,ochre=0xedaf24
const orange=0xf07e27,pine=0x1d633d,lime=0xe5cb34,blue=0x2b588f,glass=0x304654
const rupli=[-138.11,-176.50,pi],graedel=[-446.4,-135.74,pi+.748]
const pronto=[470.11,-132.73,pi-.1409],fredy=[1374.72,-278.74,pi+.566]
const agrola=[-1212.55,295.94,.593]
function patch(anchor,surface,l,r,back,front,type='yard'){
 const p=axis(...anchor)
 return {type,surface,rings:[[...p(l,back),...p(r,back),...p(r,front),...p(l,front)]]}
}
export function tankGround(){
 return [
   patch(rupli,'drive',-5.89,8.96,-7.33,.46),
   patch(rupli,'parkfeld',-5.05,6.22,-6.72,.24),
   // Bei Grädel lag zwischen der Ausstellungswand und der Trottoirkante
   // eine durchgehende Gartenfläche. Die helle Betonplatte endet am Rost.
   {type:'yard',surface:'drive',rings:[[-465.3,-122.5,-456.8,-126.2,-447.9,-132.57,
     -432.18,-150.98,-430.1,-151.7,-431.1,-142.53,-420.68,-139.58,
     -421.36,-126.19,-434.81,-114.7,-457.0,-115.3,-462.11,-110.46]]},
   patch(graedel,'altbelag',-.21,9.22,-6.34,-.21),
   patch(pronto,'drive',-15.1,14.1,-17.35,4.85),
   patch(pronto,'altbelag',-10.38,10.37,-15.81,.68),
   patch(pronto,'insel',-8.6,8.63,1.22,3.44,'garden'),
   patch(fredy,'drive',-10.25,10.25,-11.22,1.38),
   patch(fredy,'gravel',-9.28,9.06,.71,1.81),
   patch(agrola,'altbelag',2.1,15.97,-21.89,-.07)
 ]
}

// Die Abläufe liegen auf dem gleichen Höhenraster wie die Fahrflächen.
export function tankPaint({stroke,dashed,gelb}){
 // Der Abbiegebereich vor Fredy ist beidseitig gestrichelt. Die beiden
 // Radstreifen ändern davor mit der Kurve auch den Abstand zur Mitte.
 const f=axis(...fredy)
 for(const [points,d,g,col] of [
   [[[-40,13.89],[-10,14.28],[11,14.26],[26,15.13],[44,16.4]],3,3,gelb],
   [[[-40,7.34],[-17,5.1],[-4,4.55],[12,4.65],[32,5.84],[44,6.7]],3,3,gelb],
   [[[-39,13.3],[-22,11.93],[-7,11.14],[11,11.17],[22,11.48],[44,13.13]],1,1],
   [[[-39,10.45],[-22,8.61],[-5,7.53],[12,7.6],[25,8.04],[44,9.9]],1,1]
 ])for(let i=1;i<points.length;i++)dashed(f(...points[i-1]),f(...points[i]),d,g,col,.116)
 for(const [anchor,l,r,v] of [[rupli,-5.9,8.92,.26],[graedel,-.16,9.3,-.2],
   [pronto,-10.35,10.39,.66],[pronto,-10.35,10.39,-15.78],[agrola,2,15.96,-.16]]){
   const at=axis(...anchor)
   stroke(at(l,v),at(r,v),.128,0x434344)
   for(let i=l+.2;i<r;i+=.235)stroke(at(i,v-.062),at(i,v+.063),.036,0x898981)
 }
 const p=axis(...pronto)
 for(const u of [-10.36,-3.49,3.46,10.36])stroke(p(u,-15.81),p(u,.66),.039,0x686660)
 for(const v of [-10.28,-4.84])stroke(p(-10.36,v),p(10.36,v),.039,0x686660)
}

// Schaufenster bis knapp unter den Dachabschluss, blendfreie Seitentür
// und verschlossene Technikschränke anstelle des Wohnfensterrasters.
export function tankHue(id){
 if(id===160012328||id===190106475||id===1441436||id===1441529||id===502116819||id===9010559)return ivory
}
export function tankHouse(model,id,faces){
 if(id===502116819||id===9010559){
   touring(model,id,faces)
   for(const f of faces){f.pitch=0;f.floor=0}
   return true
 }
 if(id!==160012328&&id!==190106475&&id!==1441436)return false
 const walls=faces.map(f=>surface(model,id,f))
 if(id===160012328){
   const w=walls.find(t=>t.f.dx<-.95&&t.len>19)
   w.panes(6.44,4.42,5.68,2.09,3,glass)
   w.panes(10.64,3.85,5.64,2.15,3,glass)
   w.door(13.88,2.48,alu)
   w.panes(17.67,4.84,5.68,2.09,4,glass)
   w.box(10.39,8.31,.137,20.89,.745,.307,alu,6)
   w.box(10.39,8.47,.305,20.91,.079,.042,ruby)
   w.box(10.39,8.381,.305,20.91,.089,.042,orange)
   w.box(13.88,7.98,.34,2.97,.47,.134,ivory)
   w.k.sign('pronto',...w.p(13.88,7.98,.417),2.53,.4,-Math.atan2(w.f.dz,w.f.dx),black,ivory)
   // Einzelne Regale hinter der dunklen unteren Scheibenhälfte.
   for(const [start,n] of [[4.49,12],[8.98,10],[15.51,13]])for(let j=0;j<3;j++){
     w.box(start+(n-1)*.174,5.85+j*.278,.177,n*.348,.038,.092,alu)
     for(let i=0;i<n;i++)w.box(start+i*.348,5.964+j*.278,.188,.269,.189-.032*((i+j)%3),.049,
       [0x90653d,0xb69855,0x8a3d32,0x586f69,0x95866a][(i*3+j+Math.floor(i/4))%5])
   }
   walls.find(t=>t.f.dx>.97).gate(6.4,2.7)
 }else if(id===190106475){
   const w=walls.find(t=>t.f.dx<-.78&&t.len>6)
   for(const u of [2.09,6.48]){
     w.box(u,30.02,.059,3.64,2.32,.175,alu)
     for(const side of [-1,1]){
       w.box(u+side*.899,30.02,.166,1.754,2.216,.076,ivory)
       w.box(u+side*.099,29.918,.22,.06,.264,.061,slate)
     }
   }
   w.box(4.35,30.16,.201,.06,2.78,.06,ruby)
   w.box(4.63,31.487,.2,.61,.058,.066,ruby)
   w.box(4.4,31.49,.077,8.84,.238,.19,slate)
 }else{
   // Die kurze abgeschrägte Ecke des Opel-Schauraums ist keine Garagentür.
   for(const w of walls){
     const {x,z}=w.f
     if(w.len<2.9)continue
     const u=w.len/2,y=w.base(u)
     if(Math.abs(x+455.59)<.1&&Math.abs(z+124.65)<.1){
       // Seiteneingang Bernstrasse 7a in der Westwand des Schauraums.
       w.door(4.704,1.47,alu)
       w.panes(1.856,3.44,y+.26,3.07,2,glass)
       w.panes(7.575,3.19,y+.26,3.07,2,glass)
     }else if(x< -435&&z< -120&&w.f.dx<-.64){
       w.panes(u,w.len-.24,y+.26,3.07,Math.ceil(w.len/2.6),glass)
       w.box(u,y+3.66,.083,w.len,.427,.215,alu)
     }else if(x< -450&&w.len>8&&w.f.dz<0){
       w.panes(u,w.len-.26,y+.31,2.94,4,glass)
     }else if(x> -435&&z< -120&&w.f.dx<-.55){
       if(w.len>6.5)w.gate(u,w.len-.63)
       else w.panes(u,w.len-.22,y+.42,2.43,2,glass)
     }else if(w.len>4.65){
       w.panes(u,w.len-.96,y+1.3,1.3,Math.ceil(w.len/2.42))
       if(w.len>7.6&&w.f.clear(u,u-.5)>y+5)w.panes(u,w.len-.92,y+3.5,1.21,Math.ceil(w.len/2.42))
     }
   }
 }
 for(const f of faces){f.pitch=0;f.floor=0}
 return true
}

// Dachunterseite und Leuchten bleiben waagrecht. Der Sockel jeder
// Stütze steht dagegen auf dem örtlichen Gelände bzw. der Zapfinsel.
function ceiling(s,level,x,v,width,depth,lights){
 const h=level-s.pt(0,0,0)[1]-.36
 s.box(x,h+.142,v,width,.305,depth,ivory,6)
 for(const [i,j] of lights){
   s.box(i,h-.062,j,.477,.12,.714,steel,6)
   s.box(i,h-.128,j,.382,.048,.635,white,12)
 }
 return h
}
function post(s,u,v,top,w,d,col,foot=s.rise(u,v)-.092){
 s.box(u,(top+foot)/2,v,w,top-foot,d,col)
}
function board(s,t,u,h,v,w,d,fg,bg){
 s.box(u,h,v,w,d,.108,bg)
 s.k.sign(t,...s.pt(u,h,v+.061),w*.985,d*.936,s.a,fg,bg)
}
function island(model,s,u,v,width,depth,rot=0){
 const sub=site(model,...s.xy(u,v),s.a+rot),{box,k,pt,block,rise,xy}=sub
 const l=width/2-depth/2
 const y=Math.max(rise(-l,0),rise(l,0),rise(0,0))+.119
 box(0,y-.176,0,width-depth,.312,depth,slate,37)
 box(0,y-.018,0,width-depth,.044,depth,light,37)
 for(const i of [-l,l]){
   k.cyl(...pt(i,y-.176,0),depth,.312,depth,slate,37)
   k.cyl(...pt(i,y-.018,0),depth,.044,depth,light,37)
   model.ground.post(...xy(i,0),depth/2)
 }
 block(0,0,width-depth,depth)
 return {...sub,y}
}
function terminal({y,box},u,col){
 box(u,y+.948,0,.571,1.90,.462,col,6)
 box(u,y+1.925,0,.66,.105,.6,slate)
 for(const side of [-1,1]){
   box(u,y+1.44,.232*side,.455,.474,.053,black)
   box(u,y+1.48,.26*side,.355,.247,.026,0x7e9d99)
   box(u,y+1.03,.251*side,.211,.151,.061,slate)
   box(u+.165,y+1.03,.251*side,.091,.078,.058,0xdaca63)
 }
}
// Blechgehäuse, separater Zähler, flexible Schläuche und Zapfpistolen.
// Nach dem Spiegeln hängen die Schläuche auf der Aussenseite der Insel.
function dispenser(s,u,side,brand,col,ink,n,wide){
 const {box,k,y,rod,pt}=s
 const width=wide?1.16:.754
 box(u,y+.489,0,width,.967,.565,steel,6)
 box(u,y+1.38,0,width-.091,.794,.469,col,6)
 box(u,y+1.81,0,width+.062,.124,.637,col)
 for(const q of [-1,1]){
   box(u,y+.494,.292*q,width-.028,.878,.044,col)
   k.sign(brand,...pt(u,y+.49,.32*q),width*.935,.289,s.a+(q<0?pi:0),ink,col)
   box(u,y+1.406,.232*q,width-.147,.48,.088,black)
   box(u,y+1.477,.281*q,width-.231,.184,.022,0x97aaa3)
   box(u,y+1.293,.281*q,width-.227,.08,.021,0x819486)
   box(u,y+.138,.318*q,width-.043,.068,.034,ink)
 }
 const out=u+side*(width/2+.08)
 for(let i=0;i<n;i++){
   const z=(i-(n-1)*.5)*.197
   const line=[[out-.136*side,1.63],[out+.03*side,1.605],[out+.11*side,1.19],
     [out+.182*side,.54],[out+.14*side,.219],[out+.04*side,.141],
     [out-.067*side,.19],[out-.095*side,.41],[out-.039*side,.97]]
   if(!wide)line.splice(1,2,[out-.029*side,2.15],[out+.107*side,2.265],[out+.211*side,2.18])
   for(let j=1;j<line.length;j++){
     const [a,b]=line[j-1],[c,d]=line[j]
     rod([a,y+b,z],[c,y+d,z],.038,black)
   }
   box(out-.023*side,y+1.082,z,.106,.304,.086,[0x366548,charcoal,0xb45441][i],0,0,-.289*side)
   rod([out,y+1.17,z],[out-.169*side,y+1.33,z],.039,alu)
 }
}
function hydrant(model,s,u,v){
 const {k,pt,box}=site(model,...s.xy(u,v),s.a)
 k.cyl(...pt(0,.36,0),.124,.89,.124,blue)
 k.cyl(...pt(0,.785,0),.211,.159,.211,blue)
 k.cyl(...pt(0,.901,0),.185,.075,.185,white)
 for(const side of [-1,1])box(side*.116,.681,0,.151,.122,.117,steel)
 model.ground.post(...s.xy(u,v),.172)
}
function price(model,s,u,v,angle,brand,base,top,fg,bg,fuels,roof){
 const t=site(model,...s.xy(u,v),s.a+angle)
 const sz=(top-base)/3.77,w=1.36*sz
 if(base>.1){
   const foot=roof-t.pt(0,0,0)[1]-.055
   t.box(0,(foot+base)/2,0,.165,base-foot+.11,.179,slate)
 }
 t.box(0,(base+top)/2,0,w,top-base,.25,bg)
 for(const d of [-1,1]){
   const write=(str,x,h,width,height,ink,b)=>t.k.sign(str,...t.pt(x,h,d*.159),width,height,t.a+(d<0?pi:0),ink,b)
   write(brand,0,top-.427*sz,w*.936,.5*sz,fg,bg)
   for(const [i,[name,num]] of fuels.entries()){
     const y=top-(1.03+.516*i)*sz
     write(name,-d*w*.299,y,w*.328,.164*sz,fg,bg)
     write(num,d*w*.17,y,w*.553,.357*sz,0xea5c47,0x282626)
   }
   if(brand==='coop'){
     write('pronto',0,base+1.12*sz,w*.849,.343*sz,black,bg)
     write('AdBlue',0,base+.653*sz,w*.793,.301*sz,blue,bg)
   }
 }
 if(base<1.89)t.block(0,0,w,.29)
}
function garageRupli(model){
 const s=site(model,...rupli)
 const h=ceiling(s,8.05,0,-3.57,11.35,7.16,[[-2,-3.24],[.23,-3.24]])
 s.box(0,h+.038,0,11.37,.691,.214,white)
 board(s,'Renault SERVICE',-2.92,h+.048,.128,4.74,.491,black,white)
 board(s,'Garage Rupli',3.874,h+.048,.127,3.177,.36,black,white)
 for(const i of [-5.61,5.61])s.box(i,h+.057,-3.53,.171,.665,7.21,white)
 const p=island(model,s,0,-3.27,5.7,.942)
 for(const q of [-1,1]){
   const i=q*2.37
   post(s,i,-3.27,h,.243,.287,charcoal)
   p.box(i,p.y+.563,0,.263,1.128,.309,alu,6)
   dispenser(p,q*1.593,q,'Rüssel',ivory,0x9d5427,1,false)
 }
 terminal(p,0,ivory)
 p.box(-.667,p.y+.47,0,.415,.88,.4,charcoal)
 p.box(-.667,p.y+.946,0,.471,.092,.48,alu)
 board(s,'le GARAGE',-1.304,h-.679,-3.23,1.967,.398,ochre,0x292939)
 board(s,'GARAGE RUPLI',.724,h-.679,-3.23,2.377,.398,ivory,0x292939)
 for(const i of [-1.92,1.62])s.box(i,h-.25,-3.23,.032,.544,.042,slate)
 // Höherer Schriftträger quer zur Strasse über dem Flachdach.
 price(model,s,-4.42,-.67,pi/2,'Rüssel',5.11,7.33,0x9d4a26,ivory,[['95','1.75'],['Diesel','1.85']],8.05)
 hydrant(model,s,-9.55,-.21)
}

function centralgarage(model){
 const s=site(model,...graedel)
 // Schräges, in den Autosalon auslaufendes Dach. Der flache Teil endet
 // vor der schiefen Rückkante der rechten Schaufenster.
 const h=ceiling(s,3.44,5.09,-3.11,10.15,6.21,[[2.71,-2.31],[6.25,-2.31],[2.71,-5.11],[6.25,-5.11]])
 s.box(7.098,h+.026,0,14.22,.734,.197,alu,6)
 s.box(4.22,h+.072,.157,5.977,.732,.151,ochre)
 s.k.sign('OPEL',...s.pt(4.26,h+.075,.242),2.35,.549,s.a,white,ochre)
 board(s,'Grädel & Cie',11.02,h+.077,.157,4.568,.508,white,slate)
 const p=island(model,s,4.27,-3.31,5.14,.974)
 for(const q of [-1,1]){
   const u=4.27+q*2.014
   post(s,u,-3.31,h,.234,.234,ochre)
   for(let i=0;i<5;i++){
     const w=.334+.123*i
     s.k.cyl(...s.pt(u,h-.503+.116*i,-3.31),w,.134,w,ochre)
   }
   dispenser(p,q*1.206,q,'GRÄDEL-OIL',white,0x873e26,1,false)
 }
 terminal(p,0,alu)
 board(s,'GRÄDEL-OIL',4.27,h-1.313,-3.31,3.94,.62,0x283532,ivory)
 for(const u of [2.949,5.59])s.box(u,h-.54,-3.31,.055,1.085,.065,slate)
 price(model,s,6.28,-2.85,pi/2,'GRÄDEL-OIL',5.27,7.994,0x37382e,ivory,[['95','1.69'],['Diesel','1.67']],3.44)
 // Die Fahnen stehen auf der anderen Strassenseite, in der schmalen
 // Wiese vor der Fahrzeugreihe. Die Sockel folgen der Strassenkurve.
 for(const [i,[x,z]] of [[-472.77,-129.47],[-466.3,-133.05],[-460.72,-136.67],[-455.81,-140.21]].entries()){
   const t=site(model,x,z,.531)
   t.k.cyl(...t.pt(0,3.41,0),.082,6.927,.082,alu)
   t.box(.668,6.68,0,1.55,.051,.063,alu)
   t.box(.738,4.682,0,1.215,3.96,.046,i%2?ivory:ochre,stoff(1.98))
   for(const q of [-1,1])
     t.k.sign(i%2?'SUZUKI':'OPEL',...t.pt(.738,4.682,.035*q),3.158,.708,t.a+(q<0?pi:0),i%2?blue:black,i%2?ivory:ochre,pi/2,0,74,stoff(1.98,true))
   model.ground.post(x,z,.091)
 }
 vehicle(model,...s.xy(-.48,-3.73),s.a+.107,5,3)
 vehicle(model,...s.xy(10.61,-1.661),s.a,1,3)
}

function edge(s,u,v,w){
 const h=s.rise(u,v)
 // Kurze Scharen folgen auch bei fallenden Gehwegen der Kante.
 s.box(u,h-.041,v,w,.258,.128,light,37)
}
function coopPronto(model){
 const s=site(model,...pronto)
 const h=ceiling(s,10.85,0,-8.23,19.79,16.42,
   [[-7.89,-3.58],[0,-3.58],[7.89,-3.58],[-7.89,-11.67],[0,-11.67],[7.89,-11.67]])
 for(const [u,v,w,d] of [[0,0,19.92,.219],[-9.9,-8.23,.199,16.519],[9.9,-8.23,.199,16.519]]){
   s.box(u,h-.078,v,w,.779,d,alu,6)
   s.box(u,h-.171,v,w+.04,.144,d+.037,ruby)
   s.box(u,h-.321,v,w+.04,.144,d+.037,orange)
 }
 for(const d of [-1,1]){
   const a=s.a+d*pi/2
   s.k.sign('coop',...s.pt(d*9.74,h+.649,-3.99),3.496,.798,a,orange,ivory)
   s.box(d*9.681,h+.62,-3.99,.102,.881,3.496,ivory)
   for(const [j,v] of [-3.38,-11.39].entries()){
     const u=d*5.66
     const p=island(model,s,u,v,4.41,1.04)
     post(s,u-.313*d,v,h,.537,.576,ivory)
     dispenser(p,d*.706,d,'coop',ivory,orange,3,true)
     terminal(p,-1.097*d,alu)
     board(s,String((d<0?1:5)+j*2),u-.313*d,h-1.724,v+.277,.294,.345,charcoal,ivory)
     p.k.cyl(...p.pt(1.672*d,p.y+.16,0),.318,.326,.318,slate)
   }
 }
 // Hellgrauer AdBlue-Behälter und kurze Rammschutzplanken an der Ostseite.
 const tank=site(model,...s.xy(-12.013,-15.827),s.a-pi/2)
 tank.box(0,1.073,0,3.152,2.218,1.596,ivory)
 tank.box(0,2.162,0,3.24,.15,1.69,white)
 board(tank,'AdBlue',0,1.696,.818,2.378,.508,blue,ivory)
 tank.block(0,0,3.15,1.65)
 for(const u of [-1.57,1.57]){
   tank.box(u,.319,1.114,.131,.943,.132,steel,6)
   model.ground.post(...tank.xy(u,1.114),.11)
 }
 tank.box(0,.598,1.114,3.41,.176,.131,alu,6)
 // Trenninsel mit niedrigem Bodendecker, Hydrant und doppelseitiger Stele.
 price(model,s,-.608,2.471,.91,'coop',-.12,5.233,orange,ivory,[['95','1.86'],['98','1.96'],['Diesel','2.23']])
 hydrant(model,s,-2.42,2.29)
 for(const v of [1.245,3.412])for(let i=-8;i<=8;i++)edge(s,i,v,1.014)
 for(const u of [-8.52,8.52])s.box(u,s.rise(u,2.32)-.043,2.32,.133,.271,2.26,light,37)
 for(let i=0;i<36;i++){
   const u=-8.14+i*.46,v=2.36+.504*Math.sin(i*2.9)
   if(Math.abs(u+.608)<.91||Math.abs(u+2.42)<.38)continue
   const r=.64+.19*Math.cos(i*1.131)
   s.k.ell(...s.pt(u,s.rise(u,v)+.122,v),r*1.63,r*.706,r*1.25,[0x556934,0x738447,0x405c29,0x62772c][i%4],32)
 }
 vehicle(model,...s.xy(.16,-9.56),s.a+pi/2,7,3)
 // Personenwagen auf den abgesetzten Flächen neben dem Shop.
 for(const [i,x] of [455.1,452.44].entries())vehicle(model,x,-107.9,-1.72,137+i,i?0:3)
}
function fredys(model){
 const s=site(model,...fredy)
 const h=ceiling(s,33.43,0,-5.412,16.246,10.803,[[-3.89,-2.03],[3.89,-2.03],[-3.89,-8.34],[3.89,-8.34]])
 for(const [u,v,w,d] of [[0,0,16.39,.166],[-8.123,-5.415,.173,10.86],[8.123,-5.415,.173,10.86],[0,-10.81,16.31,.166]]){
   s.box(u,h+.017,v,w,.631,d,ruby)
   s.box(u,h-.111,v,w+.045,.087,d+.045,white)
 }
 for(const q of [-1,1]){
   const u=q*4.118
   const p=island(model,s,u,-4.967,6.23,1.022,pi/2)
   for(const v of [-2.572,-7.37])post(s,u,v,h,.587,.48,ivory)
   dispenser(p,.54,1,'FREDY',charcoal,ivory,3,true)
   terminal(p,-.642,ruby)
   const t=site(model,...s.xy(q*8.11,-1.34),s.a+q*pi/2)
   board(t,'FREDY’S',0,33.155-t.pt(0,0,0)[1],.117,2.605,.518,white,ruby)
 }
 price(model,s,-.28,-1.23,pi/2,'FREDY’S',4.773,7.308,ivory,ruby,[['95','1.74'],['98','1.89'],['Diesel','1.80']],33.43)
 // Schmale, regelmässig geschnittene Hecke. Die runden Flusssteine
 // gehen an beiden Enden bis zur Einfahrt weiter.
 for(let i=-9;i<9;i++){
   const u=i+.37
   edge(s,u,1.762,1.012)
   if(Math.abs(u)<6.08){
     const y=s.rise(u,1.105)
     s.box(u,y+.602,1.11,1.02,1.04+.053*Math.sin(i),.732,0x40582b,32)
     s.k.ell(...s.pt(u,y+1.067,1.118),1.258,.248,.744,0x4b622c,32)
     s.block(u,1.12,1,.75)
   }
   for(let j=0;j<4;j++){
     const dx=i+j*.245,v=1.489-.102*Math.cos(i+j),r=.239+.071*Math.cos(i*4+j)
     s.k.ell(...s.pt(dx,s.rise(dx,v)+.095,v),.335,r*.754,r,j%2?0x887f72:0x6f6e64,37)
   }
 }
}
function agrolaShop(model){
 const s=site(model,...agrola)
 vehicle(model,...s.xy(13.95,-16.1),s.a+pi/2,2,0)
 const h=ceiling(s,3.13,7.92,-11.16,15.881,22.28,[[4,-6.33],[12,-6.33],[4,-16.17],[12,-16.17]])
 for(const v of [-6.3,-16.2]){
   const p=island(model,s,9.61,v,5.087,1.489,pi/2)
   post(s,9.61,v,h,.477,.513,steel)
   for(const side of [-1,1]){
     dispenser(p,1.16*side,side,'AGROLA',pine,lime,3,true)
     p.box(1.16*side,p.y+1.847,0,1.32,.204,.694,lime)
     p.k.cyl(...p.pt(side*2.109,p.y+.309,0),.104,.617,.104,alu)
   }
 }
 for(const [u,v,a,w] of [[7.93,-.016,.593,15.91],[15.91,-11.08,.593+pi/2,22.24],[7.94,-22.29,.593+pi,15.94]]){
   const t=site(model,...s.xy(u,v),a)
   const y=3.012-t.pt(0,0,0)[1]
   t.box(0,y,0,w,.58,.22,lime)
   t.box(0,y-.309,0,w,.088,.238,pine)
   t.k.sign('AGROLA',...t.pt(0,y,.174),4.18,.48,a,pine,lime)
   for(let i=0;i<6;i++)t.box(2.43+.35*i,y,.121,.19,.486,.055,pine,0,0,-.38)
 }
}
export function tankstellen(model){
 garageRupli(model)
 centralgarage(model)
 coopPronto(model)
 fredys(model)
 agrolaShop(model)
}

// Die abgewinkelten Ausstellungshallen rahmen Fredys Vorplatz ein.
// Das Vordach über der Glasfront ruht auf kurzen, schrägen Konsolen.
function touring(model,id,faces){
 for(const f of faces){
   const w=surface(model,id,f)
   if(w.len<3.45)continue
   const u=w.len/2,y=w.base(u)
   if(f.dx<-.53||f.dz>.77){
     const shop=id===502116819||f.x<1412
     if(shop){
       const n=Math.ceil(w.len/2.487)
       w.panes(u,w.len-.25,y+.213,2.877,n,glass)
       const sill=Math.min(y+3.103,f.clear(u,u-.16)-.254)
       if(sill<y+2.54)continue
       w.box(u,sill,.46,w.len,.294,1.095,ivory)
       w.box(u,sill+.183,.98,w.len,.33,.141,ivory)
       for(let j=0;j<n;j++){
         const x=(j+.5)*w.len/n
         w.k.wire(...w.p(x,sill-.346,.16),...w.p(x,sill+.161,1.13),.087,steel)
       }
       if(w.len>12)w.k.sign(id===502116819?'Touring - Garage AG':'Service',
         ...w.p(u,sill+.18,1.062),Math.min(4.56,w.len*.57),.291,-Math.atan2(f.dz,f.dx),charcoal,ivory)
     }else{
       const n=Math.max(1,Math.floor(w.len/4.826))
       for(let i=0;i<n;i++)w.gate((i+.5)*w.len/n,w.len/n-.44,0,alu)
     }
   }else if(w.len>6){
     w.panes(u,w.len-.89,y+1.76,.93,Math.ceil(w.len/2.02))
   }
 }
}

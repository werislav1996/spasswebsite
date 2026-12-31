import {bahnNord} from './ribimatteNord.js'
import {ribizugang} from './ribizugang.js'
import {amWegrand} from './pfadbau.js'
import {umgebung} from './ausfallstrassen.js'
import {bernstrasse} from './bernstrasse.js'
import {schwarzenbach} from './schwarzenbach.js'
import {luzernstrasse} from './luzernstrasse.js'
import {luzernOst} from './luzernost.js'
import {bahnhofOst} from './bahnhofost.js'
import {bahnhofWest} from './bahnhofwest.js'
import {staedtli} from './staedtli.js'
import {tankstellen} from './tankstellen.js'
import {westLife} from './westplaetze.js'
import {mitteLife} from './mitteplaetze.js'
import {ostLife} from './ostplaetze.js'
import {friedhofLife} from './friedhofweg.js'
import {swimming} from './badi.js'
import {site} from './platzmodell.js'
import {plazaLife} from './platzleben.js'
import {playground} from './ribimatte.js'
import {westGardens} from './westgaerten.js'
import {schwende,tennis} from './schwende.js'
import {bio,pondGardens} from './werkhof.js'
import {oberdorf} from './oberdorf.js'
// Ergänzungen im Umkreis des Städtlis. Lage der Plätze und Abstellflächen
// nach der amtlichen Vermessung und SWISSIMAGE 2024 © swisstopo. Velos,
// Gepäck, Möbel und die Belegung der Parkfelder sind eigene Spielszenen.
import {black,charcoal,slate,steel,light,paper,red,ox} from '../druckbogen.js'
import {car} from './landmarks.js'

const pi=Math.PI,pine=0x2d5145,oak=0xb8864c,leather=0x70412b,ochre=0xe8ad3e

function velo(model,x,z,a,paint,load){
 const {k,pt,rise,box,rod,block}=site(model,x,z,a)
 const rear=-.54,front=.55,r=.343
 const axle=u=>r+rise(u,0)
 // Felgen in der senkrechten Radebene. Die Naben folgen dem Gefälle.
 for(const u of [rear,front]){
   const h=axle(u)
   k.halo(...pt(u,h,0),.686,.686,.48,black,0,0,a)
   k.halo(...pt(u,h,0),.565,.565,.29,light,0,0,a)
   k.cyl(...pt(u,h,0),.071,.146,.071,slate,0,pi/2,a)
   for(let i=0;i<9;i++){
     const t=pi*i/9,du=.278*Math.cos(t),dh=.278*Math.sin(t)
     rod([u-du,h-dh,0],[u+du,h+dh,0],.009,light)
   }
   box(u-.201,h+.131,0,.049,.06,.033,ochre)
 }
 const pedal=[-.082,.324,0],seat=[-.222,.845,0],stem=[.351,.857,0]
 rod(seat,pedal,.049,paint)
 rod(pedal,stem,.057,paint)
 rod(load===1?[-.151,.591,0]:seat,[.371,.796,0],.043,paint)
 rod([.39,.725,0],[.323,1.033,0],.042,steel)
 for(const side of [-1,1]){
   const d=.071*side
   rod([front,axle(front),d],[.393,.749,0],.031,paint)
   rod([rear,axle(rear),d],seat,.028,paint)
   rod([rear,axle(rear),d],pedal,.026,paint)
   rod([.29,1.059,d*3.2],[.36,1.046,0],.026,light)
   rod([.29,1.059,d*3.2],[.222,1.066,d*4.16],.043,black)
   rod(pedal,[-.082+side*.056,.324+side*.144,d*1.74],.023,steel)
   box(-.082+side*.056,.324+side*.144,d*2,.113,.033,.117,charcoal)
 }
 rod([.323,1.033,0],[.36,1.046,0],.029,steel)
 rod(seat,[-.24,.942,0],.032,steel)
 k.ell(...pt(-.232,.958,0),.264,.067,.156,leather,0,0,a)
 k.halo(...pt(-.082,.324,.094),.211,.211,.227,light,0,0,a)
 for(const d of [-1,1])rod([-.079,.324+.091*d,.095],[rear,axle(rear)+.044*d,.095],.016,slate)
 // Schloss um Hinterrad und Rahmen, Ständer, Licht und Gepäckträger.
 k.halo(...pt(-.373,.583,0),.22,.39,1.27,ochre,0,0,a,pi*.24)
 box(-.341,.62,.105,.103,.072,.047,charcoal)
 rod([-.176,.346,-.05],[-.288,rise(-.288,-.265),-.265],.024,slate)
 box(-.54,.736,0,.43,.032,.153,slate)
 rod([rear,axle(rear),-.07],[-.707,.729,-.058],.02,steel)
 box(-.756,.722,0,.043,.065,.074,red,12)
 k.cyl(...pt(.411,.781,0),.081,.079,.081,paper,12,0,a,pi/2)
 if(load===1){
   // Einkaufskorb aus Draht mit Papiertüte und zwei Broten.
   box(.548,.831,0,.259,.023,.35,slate)
   for(const s of [-1,1]){
     rod([.38,1.034,.204*s],[.716,1.034,.204*s],.018)
     rod([.548+.168*s,1.034,-.204],[.548+.168*s,1.034,.204],.018)
     for(let i=-2;i<=2;i++)
       rod([.548+.061*i,.832,.169*s],[.548+.078*i,1.032,.204*s],.011,slate)
   }
   box(.531,.947,0,.214,.219,.266,0xbf915d)
   for(const d of [-1,1])k.ell(...pt(.562,1.11,d*.052),.086,.274,.08,0xe5b469,0,.21*d,a,-.28)
 }else if(load===2){
   for(const d of [-1,1]){
     box(-.57,.551,d*.171,.338,.319,.145,leather)
     box(-.57,.675,d*.18,.359,.134,.161,0x995638)
     box(-.57,.62,d*.268,.057,.105,.022,ochre)
   }
   box(-.552,.807,0,.343,.111,.257,paper)
   box(-.552,.807,0,.047,.12,.265,ox)
 }
 block(0,0,1.79,.41)
}

function bench(model,x,z,a,paint,news=false){
 const {k,pt,box,rise,rod,block}=site(model,x,z,a)
 for(let j=0;j<5;j++)box(0,.448,.212-j*.106,2.06,.058,.091,paint,19)
 for(let j=0;j<3;j++)box(0,.633+.127*j,-.23-.031*j,2.06,.106,.053,paint,19,-.227)
 for(const s of [-.82,.82]){
   for(const v of [-.18,.18]){
     rod([s,.392,v*.7],[s,rise(s,v)-.026,v],.073)
     box(s,rise(s,v)+.021,v,.148,.061,.122,slate)
   }
   box(s,.384,0,.099,.068,.512,charcoal)
   rod([s,.379,-.2],[s,.934,-.332],.053)
   rod([s,.425,.17],[s,.687,.13],.042)
   box(s,.69,-.054,.082,.042,.442,charcoal)
 }
 if(news){
   box(.36,.49,.019,.331,.025,.242,paper)
   const stamp=k.stamp('Gefaltete Zeitung',1.38,(g,w,h)=>{
     g.fillStyle='#f5ead0';g.fillRect(0,0,w,h)
     g.fillStyle='#352d29';g.font='bold '+h*.154+'px Georgia';g.textAlign='center'
     g.fillText('Unter-Emmentaler',w/2,h*.194,w*.94)
     g.fillRect(w*.06,h*.242,w*.88,h*.019)
     for(let j=0;j<3;j++)for(let i=0;i<10;i++)
       g.fillRect((.065+j*.302)*w,(.316+i*.065)*h,w*(i===9?.162:.254),h*.023)
     g.fillStyle='#976549';g.fillRect(.363*w,.313*h,.266*w,.371*h)
   },112)
   k.poster(stamp,...pt(.36,.505,.019),.33,.24,a,0,-pi/2)
 }
 block(0,-.035,2.06,.57)
}

function litter({kit:k,height,ground},x,z,a){
 const y=height(x,z)
 k.cyl(x,y+.4,z,.411,.82,.411,pine,6)
 k.cyl(x,y+.815,z,.432,.068,.432,steel)
 k.cyl(x,y+.851,z,.339,.012,.339,black)
 k.cyl(x,y+1.039,z,.45,.051,.45,pine)
 for(const i of [-1,1])k.box(x+i*.183*Math.cos(a),y+.907,z-i*.183*Math.sin(a),.038,.25,.045,slate,0,0,a)
 ground.post(x,z,.212)
}

// Die kleinen Abstellplätze fehlen teils im vereinfachten Bodenbelag.
// Anstatt eine waagrechte Stufe zu bilden, folgen sie dem lokalen Gefälle.
function apron(model,x,z,a,w,d){
 const {THREE,height,root,material}=model,{xy}=site(model,x,z,a)
 const cols=Math.ceil(w*2),rows=Math.ceil(d*2),points=[],faces=[]
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const [u,v]=xy(w*(i/cols-.5),d*(j/rows-.5))
   points.push(u,height(u,v)+.019,v)
   const r=j*(cols+1)+i
   if(i&&j)faces.push(r,r-cols-1,r-cols-2,r-cols-2,r-1,r)
 }
 const g=new THREE.BufferGeometry()
 g.setAttribute('position',new THREE.Float32BufferAttribute(points,3))
 g.setIndex(faces)
 g.computeVertexNormals()
 const mesh=new THREE.Mesh(g,material(0x999487,5))
 mesh.name='Abstellfläche'
 root.add(mesh)
}

// Reihen neben den Plätzen im Oberdorf und an der Spitalstrasse.
// Sammelstellen laut Gemeinde Huttwil, die Behälterformen sind angenähert.
function glass(model,x,z,a){
 for(const [i,label,color] of [[-1,'WEISS',0xdddccc],[0,'GRÜN',0x32694e],[1,'BRAUN',0x80523c]]){
   const u=x+i*1.57*Math.cos(a),v=z-i*1.57*Math.sin(a)
   const {k,pt,box,block}=site(model,u,v,a)
   box(0,-.079,0,1.47,.253,1.34,0x958e80,37)
   box(0,.579,0,1.41,1.22,1.29,0x566962,6)
   box(0,1.197,0,1.46,.091,1.34,slate)
   box(0,1.362,0,1.34,.286,1.18,color)
   for(const side of [-1,1])k.cyl(...pt(.321*side,1.336,.6),.211,.032,.211,black,0,pi/2,a)
   k.halo(...pt(0,1.539,0),.173,.177,.233,steel,0,0,a)
   k.sign(label,...pt(0,.886,.652),.83,.239,a,paper,charcoal)
   block(0,0,1.44,1.32)
 }
}

// Terrassentisch und schmale Klappstühle mit gekreuzten Beinen.
function bistro(model,x,z,a,shade){
 const {k,pt,box,rod,rise,block}=site(model,x,z,a)
 k.cyl(...pt(0,.765,0),.817,.053,.817,paper)
 k.cyl(...pt(0,.38,0),.065,.766,.065,charcoal)
 k.cyl(...pt(0,.031,0),.388,.071,.388,charcoal)
 for(const t of [-1,1]){
   const u=.704*t,h=rise(u,0)
   for(const v of [-.173,.173])for(const s of [-1,1])
     rod([u+.18*s,h,v],[u-.18*s,h+.461,v],.033,pine)
   for(const v of [-.17,.17])rod([u+.177*t,h+.45,v],[u+.233*t,h+.903,v],.032,pine)
   box(u,h+.469,0,.41,.042,.386,oak,19)
   for(const j of [0,1])box(u+(.212+.018*j)*t,h+.722+j*.116,0,.039,.088,.412,oak,19)
   k.cyl(...pt(.214*t,.804,0),.17,.02,.17,light)
   k.cyl(...pt(.214*t,.855,0),.098,.08,.098,paper)
   k.cyl(...pt(.214*t,.898,0),.081,.008,.081,leather)
 }
 if(shade){
   k.cyl(...pt(0,1.618,0),.054,1.729,.054,oak)
   k.ell(...pt(0,2.329,0),2.706,.55,2.706,ox)
   for(let i=0;i<8;i++){
     const u=1.29*Math.cos(i*pi/4),v=1.29*Math.sin(i*pi/4)
     rod([0,1.857,0],[u,2.272,v],.022,light)
     rod([0,2.613,0],[u*.686,2.55,v*.686],.021,paper)
   }
   k.cyl(...pt(0,2.619,0),.091,.101,.091,ochre)
 }
 block(0,0,1.91,.64)
}

// Auf dem Hartplatz südlich der Halle liegen vier kleine Felder quer zur
// Längsachse. Belag und Linien folgen dem Höhenraster, auch an der Böschung.
function court(model){
 const {THREE,root,material,height}=model
 const a=.157,field=site(model,248.46,118.13,a)
 const clay=[],white=[],yellow=[]
 function strip(out,u,v,U,V,w=.075){
   const d=Math.hypot(U-u,V-v),n=Math.ceil(d/.56)
   const point=(i,s)=>{
     const t=i/n
     const [x,z]=field.xy(u+t*(U-u)+s*(V-v)*w/(2*d),v+t*(V-v)-s*(U-u)*w/(2*d))
     return [x,height(x,z)+(out===clay?.026:out===white?.054:.047),z]
   }
   let p=point(0,-1),q=point(0,1)
   for(let i=1;i<=n;i++){
     const r=point(i,-1),s=point(i,1)
     out.push(...p,...r,...q,...q,...r,...s)
     p=r;q=s
   }
 }
 for(let i=0;i<52;i++)strip(clay,-12.75+.5*i,-19.32,-12.75+.5*i,19.32,.5)
 for(const side of [-1,1]){
   strip(white,10*side,-17.2,10*side,17.2,.11)
   strip(white,-10,17.2*side,10,17.2*side,.11)
   for(const radius of [6,9])for(let j=0;j<44;j++){
     if(radius===9&&j%2)continue
     const pt=i=>[1.5+radius*Math.cos(i*pi/88),side*(17.2-radius*Math.sin(i*pi/88))]
     const [x,z]=pt(j),[X,Z]=pt(j+1)
     strip(white,x,z,X,Z)
     strip(white,-x,z,-X,Z)
   }
   for(const radius of [6,9])strip(white,-1.5,side*(17.2-radius),1.5,side*(17.2-radius))
   const [X,Z]=field.xy(0,side*17.2)
   const {k,pt,box,rod,block}=site(model,X,Z,side<0?a:a+pi)
   // Handballtor, dahinter der Galgen mit Korbbrett und hängendem Netz.
   for(const u of [-1.5,1.5]){
     box(u,1,0,.087,2.07,.087,paper)
     for(let j=0;j<5;j++)box(u,.105+j*.4,0,.094,.201,.094,ox)
     rod([u,2,0],[u,1.95,-.69],.054,light)
     rod([u,1.95,-.69],[u,.02,-.95],.051,light)
     rod([u,.046,-.95],[u,.046,0],.054,light)
   }
   box(0,2.02,0,3,.086,.086,paper)
   for(let i=-3;i<=3;i++)box(i*.4,2.02,0,.198,.092,.092,ox)
   for(let i=-9;i<=9;i++)rod([i/6,.05,-.95],[i/6,1.95,-.69],.013,light)
   for(let i=0;i<=10;i++)rod([-1.5,.05+.19*i,-.95+.026*i],[1.5,.05+.19*i,-.95+.026*i],.014,light)
   block(0,-.49,3.06,1.11)
   box(0,1.79,-1.32,.163,3.73,.163,pine)
   rod([0,2.38,-1.32],[0,3.49,.96],.114,pine)
   rod([0,3.54,-1.32],[0,3.54,1.19],.114,pine)
   box(0,3.426,1.18,1.815,1.071,.092,paper)
   for(const u of [-.301,.301])box(u,3.315,1.231,.048,.493,.017,ox)
   for(const h of [3.086,3.551])box(0,h,1.231,.638,.047,.017,ox)
   box(0,3.05,1.318,.145,.044,.196,red)
   k.halo(...pt(0,3.05,1.599),.516,.516,.35,red,0,pi/2,a)
   for(let j=0;j<10;j++){
     const t=j*pi/5
     rod([.22*Math.cos(t),3.05,1.599+.22*Math.sin(t)],
       [.149*Math.cos(t+.65),2.646,1.599+.149*Math.sin(t+.65)],.018,paper)
   }
   k.halo(...pt(0,2.648,1.599),.306,.306,.148,paper,0,pi/2,a)
   block(0,-1.32,.19,.19)
 }
 strip(white,-10,0,10,0,.112)
 for(const v of [-12.25,-4.08,4.08,12.25]){
   for(const d of [-3.05,-2.62,2.62,3.05])strip(yellow,-6.7,v+d,6.7,v+d)
   for(const u of [-6.7,-5.94,-1.96,1.96,5.94,6.7])strip(yellow,u,v-3.05,u,v+3.05)
   for(const side of [-1,1])strip(yellow,1.96*side,v,6.7*side,v)
 }
 for(const [verts,color] of [[clay,0xb2614c],[white,0xf6e8d4],[yellow,0xebb75c]]){
   const geometry=new THREE.BufferGeometry()
   geometry.setAttribute('position',new THREE.Float32BufferAttribute(verts,3))
   geometry.computeVertexNormals()
   const mesh=new THREE.Mesh(geometry,material(color,32))
   mesh.name='Hartplatz Oberdorf'
   root.add(mesh)
 }
}

// Rundholz am Gleisbogen zwischen Luzern- und Eriswilstrasse. Die Enden
// erhalten helle Stirnflächen und einzelne Farbpunkte der Holzsortierung.
function timber(model,x,z,a,rows){
 const {k,box,pt,rise,block}=site(model,x,z,a)
 const w=5.95
 // Zwei abgestufte Fundamente tragen das Lager auch am geneigten Hang.
 const corners=[rise(-3,-3),rise(3,-3),rise(-3,3),rise(3,3)]
 const lift=Math.max(0,Math.max(...corners)-.17)
 for(const v of [-1.87,1.87]){
   const bottom=Math.min(rise(-3,v),rise(3,v),rise(0,v),0)-.18
   box(0,(bottom+lift)/2,v,w+.145,lift-bottom,.38,0x817c70,37)
   box(0,lift+.021,v,w+.18,.249,.25,leather)
 }
 for(let j=0;j<rows;j++)for(let i=0;i<12-j;i++){
   const u=(i-5.5+.5*j)*.487,h=lift+.368+.412*j
   const d=5.1+.95*Math.abs(Math.sin(i*53+j)),r=.418+.075*Math.abs(Math.cos(i+j*7))
   const bark=[0x674937,0x876247,0x78624b,0x866e54,0x61503f][(i+j)%5]
   k.cyl(...pt(u,h,0),r,d,r,bark,19,pi/2,a)
   for(const t of [-1,1]){
     k.cyl(...pt(u,h,t*d/2),r*.86,.027,r*.86,oak,0,pi/2,a)
     if((i+j)%5===2)k.cyl(...pt(u,h,t*(d/2+.018)),.073,.015,.073,ox,0,pi/2,a)
   }
 }
 for(const u of [-3.02,3.02])for(const v of [-1.87,1.87]){
   const top=lift+rows*.37,base=rise(u,v)-.23
   box(u,(top+base)/2,v,.127,top-base,.183,slate)
 }
 block(0,0,6.12,5.97)
}

export function streetLife(model){
 model.plazas=plazaLife(model)
 playground(model)
 swimming(model)
 model.schwende=schwende(model)
 tennis(model)
 model.westGardens=westGardens(model)
 pondGardens(model)
 model.oberdorf=oberdorf(model)
 car(model.kit,model.height,model.ground,...bio(6.73,-12.54),1.004,0xe2e0cf,true)
 for(const u of [21.7,22.61,23.45])velo(model,...bio(u,-2.86),.982,u===21.7?pine:ox,1)
 const {kit,height,ground}=model
 for(const args of [
   [-187.4,-137.25,-.133,0x2c383b],[-85.85,-129.8,1.43,0x92352c],
   [217.2,23.15,.07,0xd6ccc1],[217.5,27.7,pi+.07,0x35444c],[215.7,3.3,.07,0x24405e],
   [87.2,-92.55,-.175,0xc6bfae],[156.55,-117.2,.124,0xf0ead7],
   [487.14,-115.39,-.175,0xe7e0d0,true]
 ])car(kit,height,ground,...args)

 // Beim Viehmarkt, entlang der Hofmatt und am Weg zum Schulareal.
 for(const args of [
   [156.52,-126.56,-.62,pine,true],[156.16,-121.77,-2.56,pine],
   [101.75,-93.77,-.18,oak],[191.02,-31.02,1.423,pine,true],
   [209.15,-49.8,-2.38,oak],[-153.6,-321.1,.125,pine],
   [-172.85,-349.13,-1.21,oak],[-205.84,-357.22,3.05,oak,true],[-214.03,-357.51,3.07,oak],
   [-197.18,-342.04,.731,oak],[-242,-362.87,.641,oak],[-642.4,-446.6,-.14,oak],
   [-665.5,-429.64,2.84,pine],[-608.15,-443.91,-.25,oak],[-36.82,-92.44,2.99,pine],
   [232.49,123.63,1.41,oak],[260.95,-32.55,2.64,pine]
 ])bench(model,...args)
 for(const args of [
   [158.61,-125.53,.81],[103.47,-93.45,.89],[-39.41,-92.6,.27],
   [-330.2,-151.96,.96],[-215.88,-356.11,.43],[-600.1,-434.86,.54],[-154.5,-318.2,1.97],[191.28,-32.62,1.42],
   [232.53,121.6,.38],[347.21,-116.49,1.9],[70.14,-224.67,.54]
 ])litter(model,...args)
 for(const args of [
   [150.36,-127.46,.25,ox,1],[150.28,-128.21,.21,pine,0],
   [104.72,-92.21,-1.242,0x375e77,2],[101.51,-145.32,-.68,ox,0],
   [-309.09,-135.87,-.143,slate,2],[-305.43,-149.87,-.16,ochre,1],[-142.64,-122.98,-.158,0x274758,2],
   [200.47,12.97,-1.53,ochre,0],[200.49,15.46,1.52,pine,1],
   [218.74,102.16,1.69,0x345c78,0],[219.48,102.21,1.62,ox,2],
   [-157.96,-293.25,-.21,0x253a51,0],[-158.08,-294.08,-.24,pine,1],
   [345.42,-116.61,-2.98,ox,1],
   [71.87,-223.93,-.425,0x49655a,1]
 ])velo(model,...args)
 apron(model,102.84,-92.61,-.173,6.14,3.49)
 apron(model,202.64,13.74,1.5,7.29,10.09)
 apron(model,-256.92,-327.33,2.831,5.26,3.23)
 glass(model,206.83,13.68,-1.501)
 glass(model,-257.12,-326.72,2.831)
 bistro(model,158.94,-124.25,.91,true)
 bistro(model,160.79,-125.99,.55,false)
 court(model)
 for(const pile of [
   [489.1,-93.7,-.122,3],[495.65,-92.97,-.121,5],[502.11,-92.1,-.161,4],
   [508.84,-90.73,-.262,4],[515.53,-88.47,-.379,5],[521.61,-85.16,-.61,3],
   [493.17,-107.6,-.072,5],[499.88,-106.92,-.144,4],[506.53,-105.57,-.311,4],
   [514.01,-103.29,1.12,5],[520.86,-100.04,-.455,3]
 ])timber(model,...pile)
 bahnhofWest(model)
 bahnhofOst(model,{bistro,bench})
 staedtli(model)
 const helpers={bistro,bench,velo,litter}
 ribizugang(model,{velo})
 bahnNord(model,helpers)
 bernstrasse(model,helpers)
 schwarzenbach(model)
 luzernstrasse(model,helpers)
 luzernOst(model,helpers)
 tankstellen(model)
 model.forecourts={west:westLife(model),mitte:mitteLife(model),ost:ostLife(model),
   friedhof:friedhofLife(model,{bench,velo,litter})}
 umgebung(model,helpers)
 amWegrand(model,bench)
}

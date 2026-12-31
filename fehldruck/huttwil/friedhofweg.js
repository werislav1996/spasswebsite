import {stoff} from './wind.js'
// Vom Schwimmbad über die Sägerei zum Friedhofweg. Geometrie in Metern
// aus AV, Gebäuderingen und SWISSIMAGE 2024. Strassenansichten 2013,
// 2022 und 2023 dienen der Gestaltung. Holzvorrat und Belegung variieren.
import {axis,faded} from './plaetze.js'
import {site} from './platzmodell.js'
import {lamp,parkingSign,vehicle} from './platzleben.js'
import {surface} from './werkhallen.js'

const metal=0x899397,ink=0x373839,stone=0xaaa49a,foliage=0x44642e,blue=0x215583
const {PI:pi}=Math
const rectangle=(at,u,v,w,d)=>[...at(u,v),...at(u+w,v),...at(u+w,v+d),...at(u,v+d)]
const island=[693.5,-91.21,705.98,-92.65,709.04,-91.64,711.59,-89.74,712.02,-88.98,
  703.72,-85.25,700.74,-84.94,697.4,-85.56,694.44,-87.95,693.52,-89.7]
const saw=axis(590.14,-4.66,-.846),store=axis(803.92,104.93,.319)
const west=axis(538.05,141.45,.874)
// An der Südseite laufen die Felder als Fächer um die Grüninsel.
// Jedes Paar enthält die Eckpunkte am Inselrand und an der Fahrgasse.
const bend=[
 [[693.14,-88.38],[689.75,-86.34]],[[694.49,-86.68],[691.43,-84.03]],
 [[695.91,-85.40],[693.45,-82.17]],[[697.57,-84.44],[696.05,-80.73]],
 [[699.65,-83.96],[698.98,-79.81]],[[701.64,-83.84],[701.99,-79.47]],
 [[703.67,-84.12],[705.28,-79.89]],[[705.36,-84.75],[707.38,-80.71]],
 [[707.19,-85.65],[709.42,-81.67]],[[709.29,-86.67],[711.39,-82.58]],
 [[711.2,-87.49],[713.51,-83.47]],[[713.27,-89.77],[715.49,-84.95]]
]
const fan=()=>[...bend.map(p=>p[0]),...bend.map(p=>p[1]).reverse()].flat()
const circle=(x,z,r)=>Array.from({length:24},(_,i)=>[x+r*Math.cos(i*pi/12),z+r*Math.sin(i*pi/12)]).flat()
export function friedhofGround(){
 const areas=[]
 function add(surface,r){areas.push({type:surface==='garden'?'garden':'yard',surface,rings:[r]})}
 // Badi. Vom Bahnübergang zur Schleife, hinter den Garagen zum Bad.
 add('drive',[682.2,-102.96,712.37,-104.64,713.07,-99.69,718.37,-100.26,724.9,-107.5,
  737.02,-111.3,729.31,-99.53,732.12,-85.18,724.33,-76.31,718.32,-73.94,
  712.63,-71.12,703.32,-69.42,685.08,-74.41,678.97,-80.12])
 add('parkfeld',fan())
 add('grit',[676.28,-98.6,682.55,-97.4,679.45,-82.54,674.33,-84.38])
 add('slabs',[672.5,-81.1,680.31,-79.1,694.43,-72.88,688.55,-65.44,676.5,-68.37,669.56,-74.03])
 add('garden',island)
 add('garden',[729.17,-96.9,732.18,-99.19,738.24,-99.18,736.12,-92.27,731.74,-88.45])
 add('blaubelag',[646.69,-107.67,669.19,-107.08,668.88,-92.82,646.36,-93.23])
 // Streifen vor dem Büro, dann die beiden Hofeinfahrten.
 add('drive',[490.2,-132.73,524.65,-128.78,531.54,-109.97,543.49,-109.57,532.14,-94.27,511.78,-112.92,493.06,-116.62])
 add('slabs',[514.82,-127.99,524.94,-126,522.13,-110.4,514.78,-112.33])
 add('garden',[494.48,-133.96,516.4,-129.38,513.56,-125.74,496.6,-128.83])
 add('grit',[559.03,-121.85,570.55,-122.07,562.25,-98.78,599.23,-80.32,597.22,-63.64,553.74,-93.65])
 add('gravel',[639.24,0,645.3,10.2,655.7,26.6,671.1,32.4,679.9,27.6,698.84,7.72,
  704.23,7.93,689.78,34.67,680.82,39.78,670.11,41.85,648.21,30.76,640.69,22.41,634.31,3.4])
 add('garden',rectangle(saw,-.32,-4.74,74,8.83))
 add('grit',rectangle(saw,.05,-3.82,72.45,5.87))
 // Kieswege und Zwischenstreifen des separaten Holzlagers am Eichenweg.
 add('gravel',[781.3,78.17,800.14,73.52,858.93,74.71,866.42,180.79,833.72,202.47,
  808.53,209.62,794.38,181.86,787.94,146.2,784.11,121.81])
 add('drive',rectangle(store,-7.36,-26.16,6.26,115.2))
 for(let i=0;i<6;i++)add('insel',rectangle(store,.77+i*7.2,2.42,5.85,83-i*.7))
 // Kapelle, Kiesachsen und die gestuften, geschwungenen Grabfelder.
 add('gravel',[564.94,64.31,567.93,67.97,592.17,42.8,589.42,39.89])
 add('grit',[594.19,97.86,599.68,103.18,615.34,109.81,633.95,122.71,668.52,108.24,
  680.1,92.66,665.3,77.42,646.96,109.2,625.48,76.4,618.83,70.44])
 add('garden',[621.1,83.64,632.5,87.5,636.05,94.1,636.86,98.35,626.7,95.17,622.7,91.5])
 add('garden',[616.5,97.38,620.81,96.65,626.66,101.7,630.41,112.46,628.62,113.1,618.3,103.06])
 add('garden',circle(632.1,101.2,3.5))
 add('garden',circle(654.19,100.25,12.3))
 for(let i=0;i<7;i++){
   const strip=[]
   for(const r of [3.15+i*1.42,3.64+i*1.42]){
     const half=[]
     for(let j=0;j<=18;j++){
       const a=1.09+j*.132
       half.push([654.19+r*Math.cos(a),100.25+r*Math.sin(a)])
     }
     strip.push(...(strip.length?half.reverse():half))
   }
   add('grit',strip.flat())
 }
 add('slabs',[536.5,56.92,542.04,50.55,558.02,67.87,554.96,71.62])
 add('drive',[529.29,144.12,577.45,86.84,587.77,98.5,591.22,108.3,551.63,146.39,600.36,179.26,597.89,181.51,554.61,159.03])
 add('slabs',[577.11,87.1,642.26,149.36,628.21,165.7,617.34,149.34,587.43,108.96,574.6,105.22])
 add('gravel',rectangle(west,-.24,-4.5,57.19,5.05))
 add('gravel',[608.11,181.85,639.42,147.05,644.9,152.63,618.14,189.07])
 add('drive',[693.16,117.84,700.5,115.56,708.49,104.23,716.56,101.24,720.42,103.7,717.4,106.69,713.75,105.63,709.39,108,708.47,116.33,699.3,124.81])
 add('slabs',[830.44,825.19,850.95,810.55,858.58,817.73,836.16,832.64])
 return areas
}

export function friedhofPaint({parking,stroke,path,arrow,weiss,gelb}){
 parking([687.98,-95.97],[706.45,-97.82],[688.45,-91.16],8,weiss)
 for(let i=0;i<bend.length-1;i++){
   const [a,b]=bend[i]
   stroke(a,b,.098,faded)
   stroke(a,bend[i+1][0],.1,faded)
   stroke(b,bend[i+1][1],.117,weiss)
 }
 arrow([683.59,-90.85],[685.74,-84.86])
 arrow([696.22,-75.72],[702.72,-75.24])
 path([[706.48,-97.53],[709.78,-96.85],[709.23,-94.41]],.099,faded)
 parking([519.3,-124.33],[517.86,-116.54],[524.14,-123.45],3,gelb,'front')
 parking(west(.2,.24),west(41.58,.24),west(.2,-4.53),17,faded,'front')
 stroke([545.21,151.91],[550.58,145.37],.106,gelb)
 stroke([580.53,171.6],[583.65,167.85],.114,gelb)
}

// Kurze Teilstücke tragen die Oberkante über die tatsächliche Neigung.
// Die Rückseite der Hecke bekommt denselben Verlauf wie die Kante.
function border(model,pts,h,w,hedge=false){
 for(let i=0;i+3<pts.length;i+=2){
   const x=pts[i],z=pts[i+1],dx=pts[i+2]-x,dz=pts[i+3]-z,a=-Math.atan2(dz,dx)
   const l=Math.hypot(dx,dz),n=Math.ceil(l/(hedge?2.75:1.46)),step=l/n,xy=axis(x,z,a)
   for(let j=0;j<n;j++){
     const {box,block,rise,k,pt}=site(model,...xy((j+.5)*step,0),a)
     const slope=Math.atan2(rise(step/2,0)-rise(-step/2,0),step)
     box(0,h/2-.108,0,step+.046,h+.19,w,hedge?(j%3?foliage:0x4e6a36):stone,hedge?32:37,0,slope)
     if(hedge)k.ell(...pt(.1,h-.125,0),step+.13,.32,w*1.08,0x59783c,32,0,a,slope)
     else box(0,h-.027,0,step+.034,.063,w+.024,0xc4bcb0,37,0,slope)
     block(0,0,step,w)
   }
 }
}

function bathParking(model,{bench,litter,velo}){
 border(model,[...island,island[0],island[1]],.127,.182)
 border(model,[716.5,-72.74,711,-70.85,704.8,-69.4,698.3,-70.8],1.17,.76,true)
 parkingSign(model,725.17,-93.09,1.04)
 lamp(model,710.15,-89.13,.32,true)
 bench(model,686.21,-74.16,2.68,0x5c6850)
 litter(model,684.58,-74.7,2.68)
 for(const j of [0,1,3,4,7]){
   velo(model,674.78+.76*j,-75.52+.45*j,1.01,[0x265896,0x34474b,0xc53a31][j%3],j%3)
 }
 // Sammelstelle mit eingezogenen Deckeln und unterschiedlich grossen Mulden.
 for(const [j,col] of [0x617064,0xd3c6a1,0x7d8987,0x656d53].entries()){
   const {box,block}=site(model,678.28-j*.33,-92.5+j*2.34,1.436)
   box(0,.67,0,2.16,1.38,1.42,col,6)
   box(0,1.42,0,2.13,.145,1.56,0x545b55)
   for(const side of [-1,1]){
     box(.5*side,1.51,0,.492,.052,.487,ink)
     box(.89*side,.69,.737,.083,1.27,.098,metal)
   }
   box(0,.82,.732,.61,.283,.062,0xf1dcb6)
   block(0,0,2.18,1.49)
 }
}

// Versetzte Bretterlagen, quer laufende Lagerhölzer und Blechhauben.
// Im hinteren Teil des Eichenwegs werden mehrere Lagen zusammengefasst.
function stack(model,xy,a,w,d,i,detail){
 const {ground,ways}=model
 const at=axis(...xy,a)
 if([-1,0,1].some(j=>[-1,0,1].some(t=>{
   const pt=at(j*w/2,t*d/2)
   return ground.occupied(...pt,.06)||['road','walk','water','rail'].includes(ways.cover(...pt))
 })))return false
 const {box,block,rise}=site(model,...xy,a)
 const h=1.31+(i*23%17)*.186,cover=i%7!==3
 const corner=[-1,1].flatMap(v=>[-1,1].map(u=>rise(u*w/2,d*v/2)))
 const base=Math.max(.02,...corner),n=detail?Math.round(h/.245):3
 const boards=[0xc8975d,0xab7546,0xdaaa72,0x925f3e,0xb98d5f,0xba8344]
 const foot=Math.min(...corner)-.17
 for(const v of [-1,1])box(0,(foot+base+.157)/2,d*v*.324,w+.046,base+.157-foot,.241,0x685945,19)
 for(let j=0;j<n;j++){
   const b=(j*31+i*3)%19,top=base+.157+h*(j+.5)/n
   box((b%3-1)*.037,top,(b%5-2)*.055,w-b*.009,h/n-.031,d-b*.022,boards[(i+j*5)%6],19)
   if(detail&&j%3===1)for(const t of [-1,1])
     box(0,top+h/n*.5,d*t*.312,w+.027,.048,.106,0x785238)
 }
 if(cover)box(0,base+h+.207,0,w+.264,.141,d+.492,[0x665a4c,metal,0x746959][i%3],6,0,.054)
 block(0,0,w,d)
 return true
}
function saegerei(model){
 // Die Aufschüttung fällt von der Eriswilstrasse zum Werk hin ab.
 let piles=0
 for(const [i,u] of [2,5.78,9.1,12.97,16.14,21.31,25,29.32,33.24,36.42,40.96,43.75,48.86,52.81,57.52,60.78,64.12,68.8,72.1].entries())
   piles+=stack(model,saw(u,-1.32),-.846,i%4?1.82:2.25,5.15+.22*(i%4),i+27,true)
 const line=axis(654.83,-11.35,-.56)
 for(const v of [-1.3,12.17,16.54]){
   for(let j=0;j<6;j++)piles+=stack(model,line(3.14+j*6.54,v),pi/2-.56,2.26,5.76,j+31+Math.round(v),true)
 }
 for(let u=0;u<6;u++){
   for(let i=0;i<22;i++){
     if((i*3+u*7)%17===0)continue
     const pt=store(3.73+u*7.2,5.17+i*3.78)
     if(pt[0]<864&&pt[1]<201)piles+=stack(model,pt,.319+pi/2,2.41,5.92,u*22+i,u===0||i<2)
   }
 }
 for(let i=0;i<9;i++)piles+=stack(model,store(-11.61,3.22+6.36*i),.319+pi/2,2.71,5.28,26+i,true)
 border(model,[495.09,-133.67,513.72,-129.69,516.1,-129.32],.34,.271)
 const shed=site(model,506.08,-129.48,pi-.203)
 for(const u of [-2.72,0,2.72])for(const v of [-.52,.52]){
   shed.box(u,1.27,v,.146,2.36,.146,0x63442e,19)
   shed.box(u,.16,v,.338,.67,.33,stone,37)
 }
 for(const s of [-1,1]){
   shed.box(0,2.56,s*.516,6.45,.189,1.19,0x724632,31,s*.373)
   for(let j=0;j<12;j++)shed.box(0,.55+.146*j,.602*s,5.71,.091,.079,0x795135,19)
 }
 shed.box(1.02,1.4,.662,2.43,1.13,.084,0xebdfc0)
 shed.k.sign('HOLZ',...shed.pt(1.02,1.4,.718),1.984,.76,pi-.203,0xb13926,0xebdfc0)
 shed.block(0,0,5.74,1.4)
 // Stabgeländer am abgesenkten Werk und die drei schmalen Fahnen.
 const rail=site(model,550.46,-122.31,-.069)
 for(let i=0;i<=7;i++){
   const u=i*1.944-6.82,start=rail.rise(u,0)
   rail.box(u,start+.492,0,.073,1.23,.073,metal)
   if(i<7)for(const t of [.493,1.096])rail.rod([u,start+t,0],[u+1.944,rail.rise(u+1.944,0)+t,0],.058,metal)
 }
 rail.block(0,0,13.81,.118)
 for(let j=0;j<3;j++){
   const [x,z]=rail.xy(2.16+j*1.53,1.13),{k,pt,box}=site(model,x,z,pi-.153)
   k.cyl(...pt(0,3.519,0),.092,7.253,.092,metal,6)
   box(.565,4.76,0,1.149,4.41,.083,0xe7e5db,stoff(2.205))
   box(.535,4.214,.006,.537,3.37,.095,blue,stoff(2.751))
   box(.853,5.54,0,.148,1.603,.1,0xe6b53e,stoff(1.425))
   model.ground.post(x,z,.094)
 }
 // Die geschwungene geschnitzte Holzfigur neben den Fahnen.
 const d=site(model,551.02,-121.41,2.604)
 const post=[[0,-.24,0],[.07,1.09,.014],[.18,1.97,.022],[.203,2.66,.037],
   [.105,3.216,.064],[-.194,3.574,.12],[-.54,3.619,.148]]
 for(let j=1;j<post.length;j++){
   const left=post[j-1],right=post[j]
   d.k.wire(...d.pt(...left),...d.pt(...right),.52-.028*j,0x513e2f,'tube',19)
   for(let t=.12;t<1;t+=.32){
     const [u,y,v]=left.map((a,i)=>a+t*(right[i]-a))
     d.k.ell(...d.pt(u,y,v),.651-j*.039,.249,.664-j*.036,0x76604a,19,0,d.a,.24*j)
   }
 }
 d.k.ell(...d.pt(-.613,3.573,.141),.836,.573,.561,0x604c3b,19,0,d.a,.18)
 d.box(-.981,3.441,.19,.713,.229,.39,0x544233,19,0,.293)
 d.box(-.947,3.18,.179,.652,.114,.34,0x705542,19,0,.49)
 for(const v of [-1,1]){
   d.k.ell(...d.pt(-.793,3.684,.162+v*.261),.108,.094,.063,0xd1af61)
   d.rod([-.579,3.77,.13+v*.15],[-.296,4.249,.13+v*.449],.083,0x524339)
   d.rod([-.477,3.76,.18+v*.15],[.164,3.962,.15+v*.34],.093,0x63503b)
 }
 d.block(0,0,.552,.564)
 return piles
}

// Die beiden Tore haben unterschiedliche Pfeiler und Flügel. Auf dem
// Hauptweg stehen sie offen, damit die Kiesachsen zu Fuss verbunden sind.
function gate(model,x,z,a,old){
 const {box,pt,k,rise,xy,block}=site(model,x,z,a)
 const half=old?1.49:1.86
 for(const side of [-1,1]){
   const c=side*(half+(old?.317:.14)),base=rise(c,0)-.19
   if(old){
     box(c,(base+2.22)/2,0,.609,2.22-base,.65,0xb7ad9b,37)
     for(let j=0;j<7;j++)box(c,.31*j,.001,.632,.045,.667,stone,37)
     for(const [j,w] of [.832,.93,.736].entries())box(c,2.16+j*.102,0,w,.106,w,0xd1c9b8,37)
     k.ell(...pt(c,2.602,0),.38,.38,.38,0xc7bdad,37)
   }else box(c,(base+1.28)/2,0,.25,1.28-base,.253,ink,6)
   block(c,0,old?.65:.249,old?.65:.249)
   const q=site(model,...xy(half*side,0),a+side*pi/2)
   const l=half-.07,h=old?2.03:1.106
   for(const t of [.13,h])q.box(side*l/2,t,0,l,.06,.075,ink)
   if(old)q.box(side*l/2,.277,0,l,.34,.063,ink)
   for(let i=0;i<=7;i++){
     const u=side*l*i/7,top=old?h+.067+.185*(i/7)**2:h
     q.box(u,(top+.13)/2,0,.035,top-.13,.037,ink)
     if(!old&&i%2)q.box(u,.68,0,.31,.042,.048,ink)
     if(old)q.k.ell(...q.pt(u,top+.026,0),.073,.081,.073,ink)
   }
   q.block(side*l/2,0,l,.08)
 }
}

function cemetery(model,{bench,litter}){
 // Der betonierte Rand seitlich der abfallenden Rampe vor Nr. 34.
 border(model,[539.74,52.46,527.72,66.72],.712,.237)
 border(model,[544.96,38.97,565.95,62.89],1.46,.656,true)
 border(model,[569.94,67.65,595.8,96.97],1.39,.703,true)
 border(model,[612.63,110.14,635.1,129.71,657.22,110.4],1.27,.59,true)
 border(model,[570.57,66.66,587.54,48.99],.821,.52,true)
 border(model,[580.32,77.27,599.81,58.54],.789,.48,true)
 border(model,[595.72,97.12,601.05,91.16],.989,.297)
 gate(model,567.93,65.21,-.842,true)
 gate(model,599.42,98.21,-.749,false)
 // Einzelne Reihen mit bewusst unterschiedlichen Stelen, ohne Namen.
 const plots=[[546.12,39.41,1.41,9,5],[578.9,13.69,.743,6,4],[637.59,69.68,1.12,7,4]]
 for(const [x,z,shift,n,rows] of plots){
   const at=axis(x,z,-.827)
   for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
     if((i*3+j*7)%13===5)continue
     const [a,b]=at(shift+i*1.379,-1.44-j*2.545)
     if(model.ground.occupied(a,b,.6)||['road','walk','parking','paved'].includes(model.ways.cover(a,b)))continue
     const {box,k,pt,block}=site(model,a,b,-.827),id=13*i+7*j
     const h=.41+(id%7)*.063,c=[0x827971,0xc0bcab,0x655f5a,0x989790][id%4]
     box(0,h/2-.02,-.714,.525+(id%5)*.063,h+.128,.174,c,37)
     box(0,.06,0,.872,.19,1.71,0x777161,37)
     box(0,.157,0,.762,.064,1.525,0x665442)
     k.ell(...pt(.1,.264,.26),.646,.318,.76,id%3?foliage:0x708147,32)
     if(id%3!==2)k.ell(...pt(-.18,.34,-.13),.3,.257,.4,id%2?0xc7736a:0xe9d3ad)
     block(0,0,.88,1.72)
   }
 }
 const {box,pt,k}=site(model,654.19,100.25,.271)
 k.cyl(...pt(0,.086,0),4.47,.485,4.47,stone,37)
 k.cyl(...pt(0,.322,0),3.99,.116,3.99,0x525e54,6)
 box(0,.835,0,.46,1.54,.55,0x756d61,37)
 model.ground.post(654.19,100.25,2.21)
 bench(model,584.5,53.62,-.745,0x7d5538)
 litter(model,593.74,95.22,-.817)
 lamp(model,578.35,77.77,-.764,false)
 lamp(model,622.27,118.61,-.748,false)
}

export function friedhofLife(model,tools){
 bathParking(model,tools)
 cemetery(model,tools)
 const piles=saegerei(model),cars=[]
 const park=(x,z,yaw,seed,kind)=>{
   if(vehicle(model,x,z,yaw,seed,kind))cars.push([x,z,yaw,kind])
 }
 for(const [i,[x,z,y,k]] of [
   [691.66,-93.61,1.46,0],[698.62,-94.16,1.483,1],[703.12,-94.66,4.62,3],
   [705.6,-82.42,1.914,3],[715.47,-87.86,1.998,1],[721.98,-90.84,-1.111,0],
   [719.29,-76.24,2.042,2],[694.25,-73.51,2.781,1],[718.83,-137.31,1.371,0],
   [716.49,-124.62,1.534,1],[520.65,-122.59,-.173,0],[520.07,-117.5,2.957,1],
   [545.21,41.07,-.861,1],[576.63,78.68,2.25,0],[625.26,124.89,-.715,3],
   [635.19,133.16,2.422,0],[545.68,59.96,.889,3],[573.14,117.17,-.671,1],
   [638.24,147.11,-.735,0],[634.02,143.41,2.355,1],[845.04,815.73,.563,3]
 ].entries())park(x,z,y,8*i+1,k)
 for(const i of [0,2,3,6,11,16])park(...west(1.442+2.44*i,-2.142),i%3?-.702:2.43,3*i+7,i===3?2:i%2)
 return {cars,piles}
}

const paint=new Map([
 [1441729,0xcaa76c],[502116851,0x787049],[502116850,0x786d51],
 [502116849,0x886644],[502116847,0x876749],[502116848,0x765941],[502116264,0x8c7155],
 [502116886,0x7b8e73],[502116887,0x757868],[1441716,0xb0b7b8],[502117035,0xa67157]
])
export function friedhofHue(id){return paint.get(id)}

// Hochgezogene Seiten der Blechhallen, Fensterbänder und Pfeiler
// werden an jedem Feld durch die lokale Traufe begrenzt.
function portal(s,u,w,col,logo=false){
 const {box,p,base,f,k}=s
 const b=Math.max(base(u-w/2),base(u),base(u+w/2)),t=Math.min(f.clear(u,w/2+.06)-.19,b+5.11)
 if(t-b<2.71)return
 box(u,(t+b)/2,.084,w+.185,t-b+.18,.177,ink)
 box(u,(t+b)/2,.155,w,t-b,.117,col,6)
 for(let j=1;j<=7;j++)box(u,b+(t-b)*j/8,.211,w,.051,.052,metal,6)
 box(u,b-.092,.193,w+.29,.237,.525,stone,37)
 if(logo){
   const yaw=-Math.atan2(f.dz,f.dx)
   k.sign('SCHÜRCH',...p(u,b+(t-b)*.68,.249),w*.865,1.05,yaw,0xefe4c8,col)
   k.sign('Sägerei',...p(u,b+(t-b)*.412,.253),w*.49,.48,yaw,0xe3d7b8,col)
 }else s.panes(u,w-.51,b+1.689,.58,4,0x475455,.244)
}

function office(walls){
 // Ockerfarbene Giebelwand und aussenliegender Treppenlauf.
 const w=walls[9],y=w.base(5.71)
 for(let j=0;j<2;j++)for(const u of [2.26,5.74,9.32]){
   const h=y+.782+2.697*j
   w.panes(u,1.365,h,1.398,2,0x475861)
   if(j)for(let i=0;i<7;i++)w.box(u,h+.156+i*.173,.173,1.292,.084,.085,0x7b7666)
 }
 for(const u of [.18,11.46])w.box(u,y+2.694,.085,.143,5.554,.169,0x635438)
 w.box(5.76,y+.11,.08,11.67,.664,.176,stone,37)
 const north=walls[8],b=north.base(6),run=4.34
 north.panes(2.12,2.74,b+.84,1.478,3)
 north.door(5.811,1.365,0x655436)
 north.panes(8.321,2.71,b+1.11,1.1,3)
 north.door(3.04,1.245,ink,2.68)
 north.box(2.92,b+2.574,.805,1.96,.234,1.675,stone,37)
 for(const u of [2.15,3.78])north.box(u,b+1.177,1.441,.146,2.651,.171,0x5d5b48)
 for(let j=0;j<15;j++){
   const u=3.9+run*(j+.5)/15,h=b+2.682*(1-j/15)
   north.box(u,h-.091,.974,run/15+.01,.213,1.333,0x897552,19)
   if(j%2===0)north.box(u,h+.467,1.601,.049,.913,.049,0x524936)
 }
 north.k.wire(...north.p(3.887,b+3.633,1.601),...north.p(8.26,b+1.028,1.601),.073,0x5f533e)
 north.ground.block(rectangle(north.at,1.91,.044,6.47,1.591))
 const side=walls[7]
 for(const u of [1.57,4.12,6.66]){
   side.panes(u,1.539,side.base(u)+.854,1.426,2)
   side.panes(u,1.25,side.base(u)+3.6,1.221,1)
 }
 walls[0].panes(3.92,6.91,walls[0].base(4)+.92,1.421,6)
 walls[0].canopy(4.06,y+2.68,8.04,3.13,[.19,7.98])
}

function mill(id,walls){
 for(const [index,s] of walls.entries()){
   const {base,box,f,len}=s
   if(len<4)continue
   const n=Math.ceil(len/4.57),step=len/n
   for(let i=0;i<n;i++){
     const u=step*(i+.5),low=base(u)-.34,top=f.clear(u,step/2-.08)-.182
     if(!Number.isFinite(top)||top<low+.5)continue
     box(u,(top+low)/2,.031,step-.027,top-low,.069,i%2?0x7b7052:paint.get(id),19)
     box(u-step/2+.087,(top+low)/2,.076,.157,top-low,.179,0x584c38,19)
     if(len>=21&&top>low+3.7&&i%5!==1)
       s.panes(u,step-.48,top-1.224,1.031,i%3?4:3,0x4f6168,.14)
     if(len>=21&&i%5===1&&step>3.24)s.gate(u,step-.43,0,0x635947)
   }
   if(id===502116851&&index===7){
     portal(s,4.41,7.13,0x44413a,true)
     portal(s,12.22,6.12,0x3f403b)
     s.door(17.61,1.359)
   }else if(id===502116851&&index===6){
     s.panes(15.98,4.82,base(15.98)+.49,3.064,5,0x505e5b,.137)
     s.panes(9.61,14.36,10.86,.981,7,0x45494c,.134)
     s.door(6.07,1.81)
   }else if(id===502116850&&index===3){
     s.sign('SCHÜRCH',4.24,9.77,5.69,1.057,0x554f3d)
     s.panes(4.13,5.99,11.319,.697,5)
   }else if(len>7&&len<18&&id!==502116851){
     if(index%2)portal(s,len/2,Math.min(5.47,len-1.39),0x69573c)
     else s.panes(len/2,len-1.59,base(len/2)+1.828,1.158,4)
   }
 }
}

function metalworks(walls){
 // Hauptzugang von Friedhofweg 40, hinter der tieferen Anlieferung.
 const office=walls[10],hall=walls[8]
 for(const [j,u] of [1.174,3.643,6.112,8.581,11.05,13.519,15.988,18.457,20.926,23.395].entries()){
   for(const y of [22.57,25.691]){
     if(j>=6&&j<=8)continue
     office.panes(u,2.338,y,1.541,2,0x5f747d)
     if(y>25&&j%3!==1)for(let i=0;i<6;i++)office.box(u,y+1.43-i*.176,.182,2.191,.147,.088,metal,6)
   }
   office.box(u-1.146,25.046,.169,.067,7.311,.11,blue)
 }
 office.box(18.64,26.477,.112,7.046,4.441,.202,blue)
 for(const u of [16.148,21.081])office.panes(u,1.71,22.531,1.477,2)
 office.sign('LANZ',18.64,26.725,5.54,1.163,blue)
 office.sign('METALLBAU',18.64,25.45,5.424,.638,blue)
 office.door(18.62,2.533,blue)
 office.canopy(18.62,24.066,6.897,1.297)
 const h=hall.base(12.12)
 hall.door(12.12,2.5,ink)
 hall.gate(7.651,5.08,0,0x586b76)
 hall.canopy(8.91,h+4.64,11.56,1.405)
 hall.panes(6.3,11.42,24.39,1.366,8)
 for(let i=0;i<5;i++){
   const u=14.59+i*2.078
   for(let j=0;j<16;j++)hall.box(u,24.025+j*.293,.086,2.032,.134,.187,0x909ca4,6)
   hall.box(u-.995,25.196,.146,.085,6.39,.084,blue)
 }
 for(const i of [0,2,3,11,15]){
   const s=walls[i],n=Math.floor(s.len/6.0)
   for(let j=0;j<n;j++){
     const u=s.len/n*(j+.5),w=s.len/n-.54
     if(j===1||j===3)s.gate(u,Math.min(5.265,w-.24),0,j===1?metal:0x67717b)
     else s.panes(u,w,s.base(u)+1.82,1.368,4)
     if(i===3)s.panes(u,w,28.623,1.508,5)
   }
 }
 // Vier Gruppen Oberlichter auf dem hohen, flachen Hallendach.
 for(let i=0;i<4;i++)for(let j=0;j<8;j++){
   const u=2.34+j*3.57,v=2.35+i*4.38
   walls[3].box(u,31.84,-v,1.962,.24,1.913,metal,6)
   walls[3].box(u,31.986,-v,1.705,.252,1.642,0xcaded9,3)
 }
}

export function friedhofHouse(model,id,faces){
 if(!paint.has(id))return false
 for(const f of faces){f.pitch=0;f.floor=0}
 const walls=faces.map(f=>surface(model,id,f))
 if(id===1441729)office(walls)
 else if(id===1441716)metalworks(walls)
 else if(id===502117035){
   const entry=walls[8]
   entry.door(3.311,2.418,0x574a3e)
   entry.canopy(3.318,23.748,5.612,1.034)
   walls[1].panes(4.287,5.61,23.14,.839,5)
   for(const s of walls){
     if(s.len<3)continue
     const m=s.len/2,t=s.f.clear(m,m-.07)
     if(!Number.isFinite(t))continue
     s.box(m,t-.544,.145,s.len+.16,.902,.411,0x434243,31)
     s.box(m,t-.981,.123,s.len+.11,.131,.385,0x785238,19)
     for(let j=0;j<12;j++)s.box(m,t-1.181-j*.196,.024,s.len-.014,.019,.056,0xcba28a)
   }
 }else if(id===502116886||id===502116887){
   for(const s of walls)if(s.f.dx>.92){
     const n=Math.max(1,Math.round(s.len/2.57)),w=s.len/n
     for(let i=0;i<n;i++){
       const u=w*(i+.5),h=s.base(u),top=s.f.clear(u,w/2-.061)-.075
       if(top<h+.35||!Number.isFinite(top))continue
       s.box(u,(top+h-.11)/2,.088,w-.086,top-h+.11,.155,id===502116886?0x809579:0x444a41,6)
       s.box(u,h+.612,.172,.274,.053,.061,ink)
     }
   }
 }else mill(id,walls)
 return true
}

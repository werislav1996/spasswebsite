import {site} from './platzmodell.js'
import {black,charcoal,slate,steel,light,paper,white} from '../druckbogen.js'

// Hausperron. Grenze befestigte Fläche / Bahn nach AV © Kanton Bern.
// Der Belag endet beim Anschluss an die Unterführung Ost. Die hintere
// Fuge knickt vor der Fahrgasse ab und läuft an der Buskante entlang.
const edge=[[-372.53,-248.52],[-368.2,-248.41],[-356.21,-248.19],
 [-299.95,-246.95],[-250.35,-245.76],[-220,-245.03]]
const back=[[-372.53,-245.7],[-346.57,-245.07],[-346.91,-243.18],
 [-325,-242.66],[-319.4,-242.25],[-302,-241.91],[-293,-241.98],
 [-284,-242.05],[-272,-241.74],[-260,-241.39],[-244,-241.03],[-220,-241.62]]
const offset=dz=>edge.map(([x,z])=>[x,z+dz])
const safety=offset(.83)
// Der gestreifte Zugang auf dem Vorplatz endet zwischen den beiden
// vorhandenen weissen Linien in markings.js. Am zweiten Abzweig zum
// Bus bleibt die Wartefläche vor der Bank vollständig frei.
const branches=[
 [[-343.74,-246.98],[-343.74,-241.46]],
 // Der Streifen mündet westlich der U-förmigen Mauer am Busplatz.
 [[-324.2,-246.55],[-324.2,-241.2]]
]

export function paintPerron(ctx,x,z,span){
 if(x> -220||z> -240||x+span< -373||z+span< -249)return
 ctx.save()
 ctx.lineCap='butt'
 ctx.lineJoin='round'
 function path(points){
   ctx.beginPath()
   ctx.moveTo(...points[0])
   for(let i=1;i<points.length;i++)ctx.lineTo(...points[i])
 }
 function stroke(points,w,ink){
   path(points)
   ctx.lineWidth=w
   ctx.strokeStyle=ink
   ctx.stroke()
 }
 path([...edge,...back.slice().reverse()])
 ctx.closePath()
 ctx.fillStyle='#595d5e'
 ctx.fill()
 stroke(back,.099,'#484a48')
 stroke(offset(.302),.086,'#37393a')
 stroke(offset(.145),.29,'#c7c4b4')
 stroke(offset(.04),.068,'#e5ddc7')
 // Einläufe an der rückwärtigen Rinne bleiben auf Höhe des Belags.
 for(const [u,v] of [[-335.8,-243.08],[-306.5,-242.19],[-282.1,-242.15],
   [-258.2,-241.54],[-235.1,-241.43]]){
   ctx.fillStyle='#777876'
   ctx.fillRect(u-.304,v-.161,.608,.322)
   ctx.fillStyle='#373b3a'
   for(let i=0;i<5;i++)ctx.fillRect(u-.256+i*.111,v-.125,.068,.25)
 }
 // Stossfugen der Randsteine. Eigene Anker pro Abschnitt, damit an
 // den Knicken und Kachelrändern keine halben Steine übrig bleiben.
 for(let i=1;i<edge.length;i++){
   const [x,z]=edge[i-1],[xx,zz]=edge[i],n=Math.round((xx-x)/2)
   for(let j=0;j<n;j++){
     const u=x+j*(xx-x)/n,v=z+j*(zz-z)/n
     stroke([[u,v],[u-.007,v+.3]],.042,'#656562')
   }
 }
 for(const line of [safety,...branches])stroke(line,.279,'#d5cfb9')
 ctx.restore()
}

// Pro Längsrippe an den Schnittpunkten mit dem Höhenraster und den
// NW–SO-Diagonalen teilen. Der untere Teil greift ins Gelände ein.
function ribs({kit,height},line){
 for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],dx=line[i][0]-x,dz=line[i][1]-z
   const l=Math.hypot(dx,dz),a=Math.atan2(-dz,dx)
   for(const v of [-.086,0,.086]){
     const X=x-v*dz/l,Z=z+v*dx/l,ts=[1]
     for(const [p,d] of [[X,dx],[Z,dz],[X-Z,dx-dz]]){
       for(let j=Math.floor(Math.min(p,p+d))+1;j<Math.max(p,p+d);j++)ts.push((j-p)/d)
     }
     let t=0,y=height(X,Z)
     for(const next of ts.sort((a,b)=>a-b)){
       if((next-t)*l<.001)continue
       const q=(next+t)/2,h=height(X+next*dx,Z+next*dz),w=(next-t)*l
       kit.box(X+q*dx,(y+h)/2-.002,Z+q*dz,Math.hypot(w,h-y),.024,.037,
         0xfaf4dc,0,0,a,Math.atan2(h-y,w))
       t=next
       y=h
     }
   }
 }
}

// Dachachse und sieben Stützen wie in landmarks.js. Stahlprofile,
// Glasfelder und Möblierung angenähert nach den Ansichten von :mlzd
// (Bahnhof Huttwil) und neo1 (Eröffnung des neuen Bahnhofs, 2016).
const yaw=-.0244,blue=0x173659,trim=0x63727a
const point=(u,v)=>[-343.8+Math.cos(yaw)*u+Math.sin(yaw)*v,
 -245+Math.cos(yaw)*v-Math.sin(yaw)*u]
const local=(model,u,v=0)=>site(model,...point(u,v),yaw)

function supports(model){
 for(let i=0;i<7;i++){
   const {k,box,pt,block}=local(model,(i+.5)*62.98/7)
   const top=2.0-pt(0,0,0)[1]
   box(0,top/2-.02,0,.385,top+.04,.501,0x939693,6)
   for(const side of [-1,1]){
     box(0,top/2,side*.248,.439,top,.043,trim,6)
     box(0,.063,side*.251,.498,.14,.093,slate)
     box(0,top-.084,side*.25,.51,.173,.134,charcoal)
     box(0,top-.019,side*1.305,.37,.049,2.59,trim)
   }
   block(0,0,.46,.55)
   if(i===2||i===6){
     // Die kurzen Stirntafeln sind am Pfeiler befestigt. Keine
     // Liniennummern oder Abfahrtszeiten aus einer alten Aufnahme.
     const side=i===2?-1:1
     box(.226*side,2.18,0,.092,.45,.574,blue)
     box(.274*side,2.366,0,.017,.062,.574,0x99bd52)
     k.sign('Bus',...pt(.278*side,2.151,0),.403,.184,yaw+side*Math.PI/2,white,blue)
   }
 }
}

// Die beiden Holzbänke stehen bereits in landmarks.js. Die Scheiben
// sitzen knapp hinter den Lehnen. Unter dem Glas bleibt eine Bodenfuge.
function windscreen(model,u,v){
 const {box,rise,block}=local(model,u,v)
 const post=(x,z)=>{
   const b=rise(x,z)
   box(x,(2.37+b)/2,z,.072,2.42-b,.072,trim)
   box(x,b+.06,z,.132,.191,.132,slate)
 }
 post(0,0)
 for(const side of [-1,1]){
   const x=1.524*side
   post(x,0)
   post(x,.815)
   box(x/2,1.263,0,1.47,2.166,.024,0x8cb4bc,8)
   box(x,1.263,.405,.024,2.166,.748,0x9ebdc0,8)
   for(const h of [.177,2.34]){
     box(x/2,h,0,1.53,.093,.085,trim)
     box(x,h,.41,.085,.093,.81,trim)
   }
   for(const h of [1.126,1.19]){
     box(x/2,h,0,1.475,.028,.029,0xc9d2bf)
     box(x,h,.41,.029,.028,.778,0xc9d2bf)
   }
   block(x,.41,.094,.897)
 }
 block(0,0,3.123,.095)
}

// Gemeinsame Rückwand für die beiden Vitrinen. Die Lichtkante greift
// über den Glasfalz. Auf den Blättern sind nur Spalten und Farbfelder.
function showcase(model){
 const {k,box,pt,rise,block}=local(model,26.814,.118)
 for(const side of [-1,1]){
   const x=side*.861,b=rise(x,0)
   box(x,(b+2.31)/2,0,.093,2.4-b,.139,slate)
   box(x,b+.045,0,.173,.143,.214,trim)
 }
 box(0,1.536,0,1.69,1.492,.128,trim)
 box(0,2.281,0,1.89,.107,.28,slate)
 box(0,.814,0,1.78,.095,.201,light)
 block(0,0,1.89,.206)
 for(const side of [-1,1]){
   const a=side>0?yaw:yaw+Math.PI
   box(0,2.227,.103*side,1.56,.033,.058,white,12)
   box(0,2.117,.073*side,1.622,.207,.048,blue)
   k.sign('Information',...pt(0,2.117,.101*side),1.078,.137,a,white,blue)
   const sheets=k.stamp('Perronaushang '+side,1.42,(ctx,w,h)=>{
     ctx.fillStyle='#cbd5cf'
     ctx.fillRect(0,0,w,h)
     for(let i=0;i<3;i++){
       const x=(i+.06)*w/3
       ctx.fillStyle=side<0&&i<2?'#eed06a':'#fff7e4'
       ctx.fillRect(x,.04*h,.292*w,.917*h)
       ctx.fillStyle=i===2?'#c44636':'#345061'
       ctx.fillRect(x+.014*w,.067*h,.264*w,.056*h)
       for(let j=0;j<2;j++)for(let r=0;r<24;r++){
         const y=h*(.16+r*.032)
         ctx.fillStyle=r%6?'#776e5b':'#28394b'
         ctx.fillRect(x+w*(.016+.139*j),y,w*(.084+.009*((r+2*i+j)%5)),h*(r%6?.009:.017))
       }
     }
   },178)
   k.poster(sheets,...pt(0,1.432,.069*side),1.59,1.112,a)
   box(0,1.432,.094*side,1.604,1.142,.019,0x91b4c6,8)
   box(.778*side,1.412,.118*side,.047,.155,.044,charcoal)
 }
}

// Automat in der roten Nische neben der ersten Bank. Isolierglas,
// zurückgesetzte Auslage und Rücknahmefach mit getrennten Tiefen.
function vending(model){
 const {k,box,pt,block}=local(model,10.688,.097)
 const red=0xac3833
 box(0,.065,0,1.081,.223,.672,charcoal)
 box(0,1.049,.091,1.157,1.88,.52,red)
 for(const x of [-.557,.557]){
   box(x,1.043,-.098,.058,1.9,.585,red)
   const side=Math.sign(x)
   box(.588*side,.341,-.025,.012,.27,.445,0x812e28)
   for(let j=0;j<6;j++)box(.594*side,.248+.036*j,-.025,.012,.019,.38,charcoal)
 }
 box(0,1.983,-.015,1.183,.115,.803,red)
 box(0,1.826,-.281,1.117,.198,.216,0xd25537)
 k.sign('Getränke',...pt(0,1.816,-.394),.828,.134,yaw+Math.PI,white,red)
 box(.113,1.159,-.178,.816,1.139,.051,black)
 box(-.416,1.041,-.272,.207,1.422,.225,slate)
 box(-.416,1.519,-.387,.169,.145,.025,black)
 box(-.416,1.523,-.405,.13,.092,.016,0x7fc2b1,12)
 box(-.416,1.283,-.392,.128,.034,.043,black)
 for(let i=0;i<3;i++)for(let j=0;j<4;j++)
   box(-.416+.047*(i-1),1.126-.052*j,-.393,.033,.028,.016,light)
 box(.11,.365,-.274,.85,.444,.218,red)
 box(.11,.375,-.388,.653,.213,.029,black)
 box(.11,.387,-.403,.598,.116,.017,slate)
 box(0,.167,-.273,1.068,.103,.205,slate)
 const bottles=[0xbd5341,0xd49942,0x75935d,0x5c99af,0xe5c568]
 for(let i=0;i<5;i++){
   const h=.583+.222*i
   box(.115,h,-.262,.81,.03,.204,steel)
   for(let j=0;j<7;j++){
     const x=-.219+j*.112,tint=bottles[(i+Math.floor(j/3))%5]
     k.cyl(...pt(x,h+.088,-.263),.079,.15,.079,tint)
     k.cyl(...pt(x,h+.172,-.263),.045,.034,.045,paper)
   }
 }
 box(.112,1.151,-.357,.832,1.139,.015,0x83bed2,8)
 block(0,0,1.17,.787)
}

// Gelber Kübel und blauer Zeitungskasten an zwei der Dachstützen.
function boxes(model){
 const yellow=0xd6a526
 const {box,block}=local(model,13.975)
 box(0,.316,0,.148,.743,.16,slate)
 box(0,.672,0,.374,.635,.445,yellow)
 box(0,1.036,0,.338,.126,.412,charcoal)
 box(0,1.136,0,.421,.092,.495,yellow)
 for(const v of [-.206,.206])box(0,1.025,v,.357,.107,.032,yellow)
 block(0,0,.418,.494)
 const stand=local(model,41.112)
 const ink=0x24538a
 stand.box(0,.252,0,.246,.595,.282,ink)
 stand.box(0,.036,0,.364,.097,.425,slate)
 stand.box(0,.906,0,.472,.861,.515,ink)
 stand.box(0,1.328,0,.505,.044,.54,0x386fa6)
 stand.box(0,1.14,-.265,.386,.258,.035,black)
 stand.box(0,1.09,-.282,.33,.12,.037,paper)
 stand.box(0,1.147,-.309,.401,.265,.019,0x86abbc,8)
 stand.box(0,.962,-.295,.393,.04,.107,light)
 for(const side of [-1,1]){
   const a=yaw+side*Math.PI/2
   stand.k.sign('20',...stand.pt(.241*side,1.008,0),.363,.298,a,paper,ink)
   stand.k.sign('Minuten',...stand.pt(.241*side,.785,0),.359,.072,a,paper,ink)
 }
 stand.block(0,-.024,.504,.59)
}

export function perronweg(model){
 ribs(model,safety)
 for(const line of branches)ribs(model,line)
 supports(model)
 windscreen(model,7.82,.314)
 windscreen(model,29.43,.185)
 showcase(model)
 vending(model)
 boxes(model)
}

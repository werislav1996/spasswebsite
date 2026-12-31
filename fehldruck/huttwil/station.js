import {stoff} from './wind.js'
import {display} from './displays.js'
// Bahnhof Huttwil, EGID 191613311. Die Eckpunkte der vier Wandfluchten kommen
// aus swissBUILDINGS3D, die Fensterachsen und Dachaufbauten aus SWISSIMAGE 2024
// ©swisstopo. Gerahmte Öffnungen nach den Aussenansichten von BLS und :mlzd.
// Schaufensterausstattung und die Schrift sind eigene FEHLDRUCK-Zeichnungen.
import {black,charcoal,slate,steel,white,paper} from '../druckbogen.js'

const frame=0x382e2a, aluminium=0x536069, lining=0x302a26
const officeGlass=[0x37505d,0x4a6871,0x3e5968,0x566667,0x44616f]
const corners=[[-372.82,-233.73],[-349.46,-229.42],[-346.57,-245.07],[-372.53,-245.7]]
const fronts=[
  // Achsen der Fenster und Lage der unteren und oberen Dachkante relativ zur Fassade.
  {axes:[14.18,17.24,20.31],eave:0,ridge:-4.02},
  {axes:[4.65,8.12,11.56],eave:0,ridge:-4.06},
  {axes:[5.76,8.98,12.2,15.42,18.64,21.86],eave:.077,ridge:-4.07},
  {axes:[4.08,7.99],eave:.166,ridge:-4.15}
]

function windows({box},side,index){
 const a=Math.atan2(side.ridge-side.eave,12.44-5.57)
 for(const [i,u] of side.axes.entries()){
   // Durchgehende Originalrahmen, dahinter unterschiedliche Storen und
   // einzelne Gegenstände auf der Innenbrüstung der Büros.
   const room=i+index*7,shade=[.35,0,.91,.16,0,.62,1.19,0,.53][room%9]
   // Die beiden Scheiben liegen in derselben Achse, die obere in der Dachneigung.
   box(u,3.997,.034,1.79,1.82,.11,lining)
   box(u,3.997,.097,1.51,1.57,.04,officeGlass[room%5],34)
   if(shade){
     box(u,4.78-shade/2,.128,1.498,shade,.015,0xb4ad97,6)
     box(u,4.78-shade,.134,1.498,.046,.033,aluminium)
   }
   if(room%3===1){
     for(const [j,colour] of [0x894237,0x3b5053,0xc5be9e,0x414545].entries()){
       const h=.235+(j*7+room)%5*.027
       box(u-.56+.091*j,3.277+h/2,.129,.085,h,.018,colour)
     }
   }
   box(u,3.997,.147,1.51,1.55,.012,0x87afc4,8)
   for(const j of [-1,1]){
     box(u+j*.817,4,.101,.108,1.77,.157,frame)
     box(u+j*.766,4,.135,.036,1.59,.053,slate)
   }
   box(u,3.16,.152,1.79,.105,.255,aluminium)
   box(u,3.26,.137,1.58,.044,.105,frame)
   box(u,4.877,.101,1.835,.083,.18,charcoal)
   const t=2.05
   function slope(d,offset,w,h,depth,c,style=0,along=0){
     box(u+along,5.57+(t+d)*Math.cos(a)-offset*Math.sin(a),
       side.eave+(t+d)*Math.sin(a)+offset*Math.cos(a),w,h,depth,c,style,a)
   }
   // Das Anschlussblech ist bis unter den Dachbelag geführt. Auf der
   // geneigten Fläche bleibt auch seitlich ein sichtbarer Fensterfalz.
   slope(0,-.033,1.974,2.112,.184,aluminium)
   slope(0,.015,1.86,2.01,.26,frame)
   for(const j of [-1,1])slope(0,.159,.087,1.803,.088,frame,0,j*.836)
   slope(0,.159,1.59,1.76,.039,[0x688494,0x5d7c8e,0x73909c,0x668897][room%4],34)
   if(room%4===1)slope(.63,.189,1.57,.48,.017,0xa49d90,6)
   slope(.955,.16,1.99,.114,.188,frame)
   slope(-.923,.16,1.81,.102,.097,aluminium)
 }
}

// Die Brüstung schliesst an die örtliche Höhe an, auch wenn das Terrain leicht fällt.
// Die Schwellen und Rahmen verdecken ihre Fuge. Der Zugang bleibt ebenerdig.
function glazing(f,lo,hi,n,doors,shop){
 const {box,base}=f
 const w=(hi-lo)/n
 for(let i=0;i<n;i++){
   const x=lo+(i+.5)*w
   const y=base(x),door=doors.includes(i)
   const glass=door?0x263e42:i%2?0x3b565d:0x39535c
   box(x,(2.13+y)/2,.056,w+.005,2.13-y,.13,glass,34)
   box(x,y+.012,.11,w,.22,.192,charcoal)
   box(x,y+.091,.143,w,.065,.11,aluminium)
   if(shop.includes(i)){
     // Schmalere Glasprofile am Bahnhof. Das Holzregal bleibt zwischen
     // dem inneren Falz und der Scheibe, auch im Blick über Eck.
     const rack={k:f.k,
       box:(u,y,v,b,h,d,...args)=>box(u,y,.125+.19*v,b,h,.19*d,...args),
       poster:(stamp,u,y,v,b,h)=>f.k.poster(stamp,...f.p(u,y,.125+.19*v),b,h,f.a)}
     display(rack,i%2?'produce':'food',x,w-.114,y+.143,1.42,i,0x9b7049)
   }
   box(x,(2.01+y)/2,.204,w-.046,1.87-y,.016,0x86c1d1,8)
   if(door){
     // Einlaufrost der Schiebetür. Quer zum Rahmen passt sich das
     // Metallprofil über kurze Abschnitte dem örtlichen Gefälle an.
     for(let j=0;j<4;j++){
       const u=x+(j-1.5)*w/4
       const baseY=base(u,.368)
       box(u,baseY-.018,.319,w/4,.09,.34,aluminium)
       for(let d=0;d<5;d++)box(u,baseY+.027,.31+d*.032,w/4,.009,.014,black)
     }
     box(x,y+2.58,.229,w,.147,.11,black)
     box(x,y+1.32,.236,.048,2.54,.073,charcoal)
     for(const sign of [-1,1])box(x+sign*.115,y+1.27,.29,.032,.69,.056,steel)
   }
   box(x,y+1.069,.224,w-.08,.032,.012,0xc6dbbb)
   box(x,y+1.133,.224,w-.08,.017,.012,0x82aa75)
 }
 for(let i=0;i<=n;i++){
   const x=lo+i*w,y=base(x)
   box(x,(2.1+y)/2,.18,.067,2.28-y,.137,black)
 }
 const x=(lo+hi)/2
 box(x,2.053,.162,hi-lo,.178,.207,charcoal)
}

function serviceDoor(f,x,w){
 const {box,base}=f
 const y=base(x)
 box(x,y+1.37,.083,w,2.86,.185,black)
 box(x,y+1.35,.183,w-.18,2.7,.035,frame)
 box(x+w*.33,y+1.14,.219,.045,.32,.068,steel)
 box(x,y+.035,.178,w,.1,.313,aluminium)
}

// Bahnhofplatz, Ansicht vom Juni 2023. Eigene Marktware und Werbedrucke,
// die Laufspur zu beiden Schiebetüren bleibt zwischen Auslage und Stützen.
function marktauslage({k,box,base,p,a},ground){
 const gruen=0x426938,hell=0x769944,dunkel=0x203e2d
 const block=(u,v,w,d)=>ground.block([[-1,-1],[1,-1],[1,1],[-1,1]].flatMap(([s,t])=>{
   const [x,,z]=p(u+s*w/2,0,v+t*d/2)
   return [x,z]
 }))
 // Gestapelte Harassen mit offenen Griffmulden und drei Sorten Obst.
 for(const [j,u] of [7.36,8.01,8.66,9.31].entries()){
   const y=base(u,.73),rows=[3,4,4,3][j]
   block(u,.73,.621,.613)
   for(let i=0;i<rows;i++){
     const h=y+i*.219
     box(u,h+.084,.73,.599,.186,.569,(i+j)%3?gruen:dunkel)
     box(u,h+.194,.73,.626,.046,.605,(i+j)%2?hell:gruen)
     box(u,h+.135,1.017,.164,.044,.022,dunkel)
     for(const t of [-1,1])box(u+t*.268,h+.082,1.019,.039,.189,.026,hell)
   }
   const h=y+rows*.219
   for(let i=0;i<5;i++)for(let t=0;t<5;t++){
     const rgb=[0xcb8e31,0x9bb63c,0xb44532,0xe8b954][j]
     const r=.097+.008*((i+3*t)%3)
     k.ell(...p(u+(i-2)*.109,h+.012+.036*Math.sin(t*3+i),.516+t*.106),r,r*.95,r,rgb,4)
   }
   box(u+.12,h-.114,1.044,.251,.132,.023,paper)
   box(u+.12,h-.083,1.058,.179,.024,.008,gruen)
   box(u+.146,h-.139,1.058,.071,.021,.008,black)
 }
 // Geschlossener Schirmkörper mit acht Speichen und kleinen Volants.
 const u=9.58,v=2.69,y=base(u,v)
 block(u,v,.511,.52)
 box(u,y+.061,v,.51,.157,.52,slate,3)
 k.cyl(...p(u,y+1.373,v),.053,2.76,.053,steel,6)
 k.shaft(...p(u,y+2.558,v),2.365,.322,2.365,white)
 k.cyl(...p(u,y+2.396,v),2.362,.036,2.362,paper)
 k.cyl(...p(u,y+2.708,v),.248,.044,.248,paper)
 k.cyl(...p(u,y+2.741,v),.132,.118,.132,slate)
 for(let i=0;i<16;i++){
   const t=i*Math.PI/8,s=Math.sin(t),c=Math.cos(t)
   k.box(...p(u+1.149*s,y+2.345,v+1.149*c),.462,.142,.03,i%2?paper:white,0,0,a+t)
   if(i%2)k.wire(...p(u,y+2.137,v),...p(u+1.109*s,y+2.384,v+1.109*c),.026,aluminium)
 }
 // Doppelseitig bedruckte Fahnen an zwei eigenen Sockeln.
 for(const [u,v,farbe,text,schrift] of [[2.03,2.96,0xbcdb3b,'BLS',0x304256],[6.08,2.89,paper,'FRISCHPUNKT',gruen]]){
   const y=base(u,v),a0=a-.69
   block(u,v,.406,.406)
   k.cyl(...p(u,y+.051,v),.433,.144,.433,slate)
   k.cyl(...p(u,y+1.737,v),.032,3.459,.032,aluminium)
   const [x,,z]=p(u,0,v)
   const face=(t,h,d)=>[x+Math.cos(a0)*t+Math.sin(a0)*d,y+h,z-Math.sin(a0)*t+Math.cos(a0)*d]
   for(let i=0;i<6;i++){
     const w=.542-.011*i*i
     k.box(...face(w/2,3.135+.058*i,0),w,.061,.024,farbe,0,0,a0)
   }
   k.box(...face(.272,2.042,0),.544,2.134,.024,farbe,stoff(1.067),0,a0)
   k.box(...face(.272,1.045,0),.545,.117,.025,schrift,stoff(2.064),0,a0)
   for(const f of [-1,1]){
     const angle=a0+(f===1?0:Math.PI)
     k.poster(k.stamp('Wimpel '+text,text==='BLS'?1.95:6,(c,W,H)=>{
       c.fillStyle=text==='BLS'?'#304256':'#365532'
       c.font='bold '+Math.round(H*.87)+'px sans-serif'
       c.textAlign='center';c.fillText(text,W/2,H*.79,W*.97)
     }),...face(.27,2.14,.013*f),text==='BLS'?.64:1.723,.283,angle,Math.PI*.5,0,stoff(.969,true))
   }
 }
}

function board(k,height,ground,x,z,a,front,zweit=false){
 const {box,p}=front(k,x,z,a)
 const y=height(x,z)
 ground.post(x,z,.37)
 for(const i of [-1,1]){
   box(i*.365,y+.612,0,.041,1.37,.122,aluminium)
   box(i*.323,y+.012,0,.133,.066,.458,slate)
   box(0,y+.722+i*.55,0,.771,.045,.123,aluminium)
 }
 box(0,y+.724,0,.725,1.091,.083,paper)
 // Eigene stilisierte Landschaftsgrafik auf dem Aufsteller.
 const print=k.stamp('Station – Berge',.94,(ctx,w,h)=>{
   ctx.fillStyle='#92c6d6';ctx.fillRect(0,0,w,h)
   for(const [i,col] of ['#faf0d6','#4594a4','#295266','#778c47'].entries()){
     ctx.fillStyle=col
     ctx.beginPath();ctx.moveTo(0,h)
     for(let j=0;j<=6;j++)ctx.lineTo(j*w/6,h*(.12+i*.19+.23*Math.abs(Math.sin(j*1.74+i))))
     ctx.lineTo(w,h);ctx.fill()
   }
 },133)
 for(const side of [-1,1]){
   const yaw=side>0?a:a+Math.PI
   box(0,y+1.131,side*.051,.66,.221,.023,0x568135)
   k.sign(zweit?'Reisen':'Ausflüge',...p(0,y+1.133,side*.068),.624,.15,yaw,paper,null)
   k.poster(print,...p(0,y+.637,side*.047),.665,.701,yaw)
 }
}

// Die Schriften sitzen auf geschlossenen Kassetten. Auf dem Mauerwerk
// liegt die Rückseite im Putz, über dem Eingang auf den Glasprofilen.
function fascia({box,sign},label,u,y,w,h,fg,bg,onGlass=false){
 const v=onGlass?.212:0
 box(u,y,v+.033,w+.112,h+.089,.092,aluminium)
 box(u,y,v+.083,w+.084,h+.062,.039,bg)
 box(u,y+h/2+.031,v+.067,w+.129,.036,.129,slate)
 sign(label,u,y,v+.11,w,h,fg,null)
}

export function reception(k,height,ground,front,dachformen){
 const [south,east,north,west]=fronts.map((side,i)=>{
   const [x,z]=corners[i],[nx,nz]=corners[(i+1)%4]
   const a=Math.atan2(z-nz,nx-x),len=Math.hypot(nx-x,nz-z)
   const wall=front(k,x,z,a),{p,box}=wall
   wall.k=k;wall.a=a
   wall.base=(u,v=.24)=>{const [x,,z]=p(u,0,v);return height(x,z)}
   windows(wall,side,i)
   box(len/2,5.483,side.eave+.014,len+.08,.14,.207,0x50392b)
   box(len/2,5.536,side.eave+.053,len+.08,.048,.179,0x997368)
   // Der Sockel wird in kurze, im Belag eingelassene Segmente geteilt.
   const n=Math.ceil(len/1.17),w=len/n
   for(let j=0;j<n;j++){
     const u=(j+.5)*w
     box(u,wall.base(u)-.033,.007,w+.005,.438,.114,0xb4ada0)
   }
   return wall
 })
 glazing(south,12.57,23.77,5,[],[])
 glazing(east,.011,15.92,7,[1,5],[3,4,6])
 glazing(north,.015,5.96,3,[1],[0,2])
 // Westlich reicht das schmale Fenster nur bis zum Sturz der Nebentür.
 const base=west.base(8.77)
 west.box(8.77,base+1.37,.087,1.69,2.86,.185,black)
 west.box(8.77,base+1.38,.179,1.53,2.61,.035,0x385158,34)
 west.box(8.77,base+1.24,.207,1.52,.07,.05,aluminium)
 west.box(8.77,base+.016,.12,1.59,.13,.285,steel)
 serviceDoor(south,10.48,1.34)
 serviceDoor(west,5.32,1.35)
 serviceDoor(west,10.43,1.59)
 serviceDoor(north,7.82,1.21)
 serviceDoor(north,15.4,1.36)
 fascia(south,'BLS',4.43,3.92,3.57,1.21,white,0x493b36)
 fascia(south,'FRISCHPUNKT',4.43,2.26,3.84,.661,0xb1d558,lining)
 south.box(4.43,.019,.009,1.561,2.413,.139,aluminium)
 south.box(4.43,.019,.073,1.49,2.33,.115,paper)
 south.sign('FRISCHPUNKT',4.43,.71,.142,1.46,.231,0x38633b,null)
 south.sign('BIO   ·   REGIONAL',4.43,.43,.142,1.27,.134,0x465839,null)
 for(let row=0;row<4;row++)for(let j=0;j<5;j++){
   const x=3.98+j*.224,y=.12-row*.244
   k.ell(...south.p(x,y,.154),.206,.199,.022,[0x5e863f,0xd8902b,0x914033][(row+j)%3])
 }
 fascia(south,'Reisezentrum  BLS',14.993,1.604,4.79,.504,white,0x2e4147,true)
 fascia(east,'Reisezentrum  BLS',2.72,1.604,4.79,.504,white,0x2e4147,true)
 fascia(east,'FRISCHPUNKT',11.9,1.604,3.28,.58,0xcfe87c,0x2e4147,true)
 // Aushang und die beiden gerahmten Fahrplantafeln neben den Türen.
 for(const u of [1.73,10.1]){
   const y=east.base(u)+1.64
   east.box(u,y,.239,.625,.824,.039,aluminium)
   east.box(u,y,.268,.564,.747,.028,paper)
   east.sign(u<3?'Reisezentrum':'Shop',u,y+.298,.291,.568,.124,white,0x225066)
   for(let i=0;i<7;i++){
     east.box(u,y+.147-i*.069,.293,.46,.017,.009,i%3?steel:charcoal)
   }
 }
 fascia(north,'Huttwil',18.354,1.48,4.12,.724,paper,0x153455)
 fascia(north,'FRISCHPUNKT',10.9,.48,3.24,.58,0xcfe87c,lining)
 // Die äussere Kante folgt dem vermessenen Vordach auf 642,42 m ü. M.
 // Die Längsseite erstreckt sich bis zum Hausperron.
 south.box(19.69,2.236,1.037,14.27,.39,.126,aluminium)
 south.box(12.57,2.236,.545,.126,.39,1.12,aluminium)
 south.box(18.17,2.236,.506,11.19,.299,1.017,0x847661,19)
 east.box(6.141,2.236,3.048,14.394,.39,.126,aluminium)
 east.box(7.43,2.236,1.512,16.91,.299,3.063,0x847661,19)
 north.box(11.63,2.239,2.84,28.67,.381,.14,aluminium)
 north.box(13.16,2.232,1.407,25.6,.292,2.849,0x847661,19)
 for(const [wall,centres] of [[east,[1.37,5.21,9.05,12.89]],[north,[1.1,8.53,19.7,25.3]]]){
   for(const u of centres){
     wall.box(u,2.073,1.37,1.563,.073,.147,aluminium)
     wall.box(u,2.024,1.37,1.49,.039,.09,white,12)
   }
 }
 // Parkplatzschild zwischen Tür und Kurzzeitparkfeldern.
 const [px,,pz]=south.p(11.82,0,1.679),py=height(px,pz)
 ground.post(px,pz,.049)
 k.cyl(px,py+1.427,pz,.073,2.892,.073,steel)
 south.box(11.82,py+2.46,1.695,.689,.918,.058,white)
 south.sign('P',11.82,py+2.543,1.733,.612,.686,white,0x1b5491)
 for(const u of [1.005,5.712]){
   const [x,,z]=east.p(u,0,.948)
   board(k,height,ground,x,z,u>2?1.94:1.07,front,u>2)
 }
 marktauslage(east,ground)
 // Stirnseitige Stahlstützen und Poller am Übergang zum Bahnhofplatz.
 for(const u of [1.24,8.24,13.01]){
   const [x,,z]=east.p(u,0,2.635),y=height(x,z)
   east.box(u,(y+2.15)/2,2.635,.134,2.31-y,.134,slate)
   ground.post(x,z,.084)
 }
 for(const [x,z] of [[-373.56,-228.92],[-372.28,-228.65],[-370.83,-228.41],
     [-369.41,-228.18],[-367.96,-227.89],[-365.74,-227.46],[-357.4,-227.16],
     [-343.92,-226.53],[-342.58,-228.09]]){
   const y=height(x,z)
   k.cyl(x,y+.298,z,.119,.686,.119,charcoal)
   k.cyl(x,y+.543,z,.129,.04,.129,steel)
   ground.post(x,z,.061)
 }
 // Dachabschluss, Lichtkuppel und Lüftung auf der begrünten Dachfläche.
 const top=[[-368.58,-237.06],[-352.73,-234.09],[-351.41,-241.14],[-368.49,-241.5]]
 for(let i=0;i<top.length;i++){
   const [x,z]=top[i],[u,v]=top[(i+1)%top.length]
   k.wire(x,12.536,z,u,12.536,v,.228,aluminium,'box')
   const [a,b]=corners[i]
   k.wire(a,5.57,b,x,12.456,z,.145,0x885840,'box')
 }
 k.cyl(-358.36,12.616,-236.42,1.61,.39,1.61,steel)
 k.ell(-358.36,12.793,-236.42,1.52,.419,1.52,paper)
 dachformen?.sperre(-358.36,13.01,-236.42,1.61,1.61)
 k.box(-360.94,12.812,-239.52,3.46,.795,1.43,0xd2cfc6,6,0,-.026)
 dachformen?.sperre(-360.94,13.26,-239.52,3.46,1.43,-.026)
 for(const x of [-361.92,-360.94,-359.96])k.cyl(x,13.222,-239.52,.762,.071,.762,charcoal)
}

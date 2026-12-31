import {stoff} from './wind.js'
// Bahnhofstrasse 26–44. Lage nach Vermessung und SWISSIMAGE 2024,
// Erscheinung der Vorplätze nach Street View, Juni 2023. Die Stufen,
// Auslagen und Farben sind nach den sichtbaren Proportionen geschätzt.
import {banner,flagStamp} from './fahnen.js'
import {paneMode} from './windowstyles.js'
import {site} from './platzmodell.js'
import {vehicle} from './platzleben.js'
import {bahnhofshops} from './bahnhofshops.js'

const metal=0x888e8e,iron=0x414345,cream=0xf0e9d6,coal=0x2b3032,green=0x365442
const wood=0x976341,leaves=[0x446036,0x556f38,0x738943,0x3e5c38],pi=Math.PI
const walls=new Map([[27,[-148.33,-173.71,-158.93,-174.34]],
 [40,[-283.41,-216.59,-273.77,-214.73]]])
for(const {address,wall} of bahnhofshops){
 const n=parseInt(address.split(' ')[1],10)
 if(n>=26)walls.set(n,wall)
}
function facade(n){
 const [x,z,X,Z]=walls.get(n),w=Math.hypot(X-x,Z-z),dx=(X-x)/w,dz=(Z-z)/w
 const at=(u,v)=>[x+dx*u-dz*v,z+dz*u+dx*v]
 const along=(a,b)=>(a-x)*dx+(b-z)*dz
 const out=(a,b)=>(b-z)*dx-(a-x)*dz
 const ring=(l,r,b,t)=>[...at(l,b),...at(l,t),...at(r,t),...at(r,b)]
 return {x,z,a:-Math.atan2(dz,dx),w,along,out,ring}
}
function shop(model,n){
 const {x,z,a,w}=facade(n)
 return {...site(model,x,z,a),w}
}

// Unter der Treppe zum ehemaligen Spielwarengeschäft läuft die
// Anlieferung zur Busseite. Die Rampe sitzt ausschliesslich im Podest.
// Die Auftritte teilen ihre Oberfläche mit der Kollisionsabfrage.
export function bahnhofStufen(add){
 function flight(n,top,slope,depth,steps,run,rise){
   const {w,ring,along,out}=facade(n)
   const level=(x,z)=>top+slope*along(x,z)
   add(ring(.02,w-.02,-.04,depth),'stone',level)
   const ramp=n===42
   for(let i=0;i<steps;i++){
     const v=depth+i*run
     const step=(x,z)=>level(x,z)-(i+1)*rise
     add(ring(.02,ramp?w-1.52:w-.02,v,v+run),'stone',step)
     if(ramp)add(ring(w-.61,w-.02,v,v+run),'stone',step)
   }
   if(ramp)add(ring(w-1.52,w-.61,depth,depth+steps*run),'stone',
     (x,z)=>level(x,z)-(out(x,z)-depth)*(steps+1)*rise/(steps*run))
 }
 flight(28,2.316,.0241,1.334,3,.277,.112)
 flight(38,.919,.004,2.266,3,.295,.146)
 flight(41,-.349,-.005,1.369,1,.283,.147)
 flight(42,.399,.0039,2.319,4,.345,.131)
}

export function westVorplatz(){
 const areas=[]
 function apron(n,start,end,depth,surface='slabs',back=-.08){
   areas.push({type:surface==='garden'?'garden':'yard',surface,rings:[facade(n).ring(start,end,back,depth)]})
 }
 apron(26,-.1,6.95,2.34)
 apron(27,-.14,10.66,5.84,'drive')
 apron(27,10.704,11.95,3.12,'garden',-4.44)
 apron(28,-.07,23.86,2.41)
 apron(29,-.14,20.31,3.2)
 apron(30,-1.71,5.24,2.15)
 apron(31,-.12,11.39,3.54)
 apron(32,-.13,10.31,1.98)
 apron(33,-.15,11.16,6.26)
 apron(34,-1.26,12.37,2.29)
 areas.push({type:'yard',surface:'slabs',rings:[[-220.71,-205.73,-223.65,-201.36,
   -221.68,-198.13,-217.27,-197.23,-216.63,-200.91,-218.75,-201.67]]})
 apron(36,.04,12.56,4.76,'drive')
 apron(37,-2.87,12.72,3.15)
 apron(39,-.64,24.05,3.47)
 apron(40,.08,9.75,4.98,'gravel')
 apron(40,1.53,8.63,4.33,'garden',1.16)
 apron(43,0,25.51,3.367)
 return areas
}

// Längsparkfelder auf der Südseite. Die beiden Gruppen enden jeweils
// vor der Einfahrt. Der Ausschnitt im hohen Trottoir nutzt dieselbe Achse.
const rows=[[-302.66,-205.87,16.02],[-277.28,-200.91,16.53]]
export function bahnhofMarken({parking}){
 for(const [x,z,w] of rows)parking([x,z],[x+w,z+w*.196],[x-.357,z+1.82],3)
}

// Jede Markise hat getrennte Tragarme, Fallrohr und einen kurzen Volant.
// Das Stoffmuster liegt auf dem Körper, so dass die Unterseite sichtbar bleibt.
function stripes(s,u,width,top,reach,drop,colour,pitch){
 const {k,pt,box,rod,a}=s
 const d=Math.hypot(reach,drop),tilt=Math.atan2(drop,reach)
 const n=Math.round(width/pitch/2)
 const cloth=k.stamp('Bahnhofstore '+colour+'/'+n,12,(g,W,H,css)=>{
   g.fillStyle=css(colour);g.fillRect(0,0,W,H)
   g.fillStyle='#fbf4df'
   for(let i=0;i<n;i++)g.fillRect(i*W/n,0,W/(2*n),H)
 },55)
 const mid=top-drop/2,v=.4+reach
 box(u,top+.048,.365,width+.074,.151,.27,metal)
 box(u,mid,v-reach/2,width,.058,d,colour,0,tilt)
 k.poster(cloth,...pt(u,mid+.038*Math.cos(tilt),v-reach/2+.038*Math.sin(tilt)),width,d,a,0,tilt-pi/2)
 box(u,top-drop-.057,v,width,.157,.052,colour)
 k.poster(cloth,...pt(u,top-drop-.057,v+.036),width,.157,a)
 const arms=Math.ceil(width/3.7)
 for(let i=0;i<=arms;i++){
   const m=u+(.5-i/arms)*(width-.126)
   rod([m,top-.384,.413],[m,top-drop-.036,v],.042,metal)
 }
}
function glassRoof({w,k,pt,box},l,r,h,d,n){
 const pitch=(r-l)/n
 for(let i=0;i<=n;i++){
   const u=l+pitch*i
   box(u,h,d*.5,.071,.113,d,iron)
   if(i<n)box(u+pitch/2,h+.078,d*.5,pitch-.035,.053,d-.04,0x85bcc9,8)
   if(i%2===0)k.wire(...pt(u,h+.456,.18),...pt(u,h+.075,d*.89),.027,metal)
 }
 for(const v of [.39,d-.02])box((r+l)/2,h,v,r-l+.08,.076,.092,iron)
}
function planter(s,u,v,w,colour,bloom){
 const {box,k,rise,pt,block}=s,y=rise(u,v)
 box(u,y+.224,v,w,.511,.619,colour,37)
 box(u,y+.481,v,w+.056,.079,.673,colour)
 const n=Math.ceil(w/.315)
 for(let i=0;i<n;i++){
   const x=u+(i+.5-n*.5)*(w/n)
   k.ell(...pt(x,y+.571,v),.463,.413-.092*(i%3),.499,leaves[i%4],32)
   k.ell(...pt(x+.062,y+.684,v+.125),.292,.196,.284,bloom)
 }
 block(u,v,w+.036,.625)
}
function board({pt,k,a,box,rise,block},u,v,title,frame=wood){
 const floor=rise(u,v)
 for(const side of [-1,1]){
   for(const edge of [-1,1])box(u+edge*.307,floor+.502,v+.105*side,.048,1.07,.052,frame,0,-side*.205)
   box(u,floor+.559,v+.098*side,.586,.845,.033,coal,0,-side*.205)
 }
 k.sign(title,...pt(u,floor+.775,v+.084),.545,.129,a,cream,null,0,-.205)
 for(let i=0;i<5;i++)box(u,floor+.636-i*.078,v+.114+.016*i,.442-(i%3)*.057,.017,.013,cream)
 block(u,v,.652,.425)
}

function shoes(s){
 const {w,box,pt,k,block,rod,rise}=s
 const top=rise(w/2,.55)+2.636
 stripes(s,w*.51,w*.891,top,1.662,.432,0x126553,.131)
 // Die Tische stehen oberhalb der Stufen, links der Schiebetüren.
 for(let i=0;i<5;i++){
   const u=3.11+i*1.368,v=.894,h=rise(u,v)+.784
   box(u,h,v,1.31,.078,.614,0xb9b9b2)
   for(const x of [-.533,.533]){
     for(const z of [-.22,.22])box(u+x,(h+rise(u+x,v+z))/2,v+z,.047,h-rise(u+x,v+z)+.026,.051,metal)
     box(u+x,h+.117,v,.036,.209,.595,metal)
   }
   for(let j=0;j<4;j++){
     const x=u+(j-1.5)*.297,c=[0xa44330,coal,0x315277,0x97604b,0xd6baa0][(i+j*2)%5]
     for(const side of [-.064,.064]){
       box(x+side,h+.077,v,.115,.057,.334,cream)
       k.ell(...pt(x+side,h+.127,v-.037),.126,.143,.294,c,0,.196,s.a)
     }
   }
   block(u,v,1.3,.607)
 }
 for(const u of [9.698,14.073]){
   const y=rise(u,1.21)
   for(const v of [1.164,2.076])rod([u,rise(u,v),v],[u,y+.783-(v-1.164)*.365,v],.044,metal)
   rod([u,y+.783,1.164],[u,y+.45,2.076],.053,metal)
   block(u,1.625,.05,.933)
 }
}

function insurance(model,s){
 const {box,k,a,pt,rise,rod,xy}=s
 // Der braune Windfang sitzt zwischen zwei Ladenabschnitten.
 const h=rise(9.91,.86)+2.47
 for(const u of [8.21,11.71]){
   const y=rise(u,1.949)
   box(u,(h+y)*.5,1.949,.133,h-y+.09,.139,wood)
   model.ground.post(...xy(u,1.949),.081)
 }
 box(9.96,h,1.09,3.89,.171,2.176,coal)
 box(9.96,h+.177,1.09,3.155,.189,1.754,iron,6)
 box(9.96,h+.338,.93,2.413,.171,1.4,coal,6)
 for(const u of [1.21,3.64,6.07]){
   const v=2.93,h=rise(u,v)
   k.cyl(...pt(u,h+3.19,v),.079,6.448,.079,metal)
   rod([u,h+6.34,v],[u+.949,h+6.34,v],.043,metal)
   box(u+.48,h+4.511,v,.859,3.583,.032,0xc83233)
   for(const side of [-1,1])k.sign('die Mobiliar',...pt(u+.48,h+4.52,v+side*.024),2.744,.434,
     a+(side<0?pi:0),cream,null,pi/2)
   model.ground.post(...xy(u,v),.073)
 }
 stripes(s,4.137,7.774,rise(4.1,.55)+2.548,.244,.147,0xa43432,.128)
}

function cafe(model,s){
 const {box,pt,block,k,rise}=s
 const h=rise(4,.55)+3.183
 glassRoof(s,.17,10.85,h,1.736,8)
 glassRoof(s,.48,5.39,h+.196,3.311,5)
 board(s,.964,1.284,'Café')
 board(s,7.65,1.563,'Menü',iron)
 planter(s,9.93,3.85,1.46,0x3869a5,0xd3403e)
 // Die äussere Ecke des Platzes bleibt für die Passage zur Buchhandlung frei.
 for(const u of [2.117,4.062]){
   const v=2.276,y=rise(u,v)
   k.cyl(...pt(u,y+.782,v),.713,.061,.713,0xd6c5aa)
   k.cyl(...pt(u,y+.387,v),.089,.762,.089,iron)
   k.cyl(...pt(u,y+.045,v),.416,.114,.416,iron)
   for(const side of [-1,1]){
     box(u+side*.558,y+.476,v,.424,.073,.432,wood,19)
     box(u+side*.744,y+.689,v,.069,.437,.418,wood,19)
     for(const edge of [-.154,.154])box(u+side*.577,y+.213,v+edge,.304,.489,.042,iron)
   }
   block(u,v,1.54,.505)
 }
}

function corner(model,s){
 const {k,pt,box,rod,xy}=s
 // Der Giebel über dem zurückgesetzten Ladengeschoss folgt einer
 // anderen Achse. Im Dach sitzt nur das breitere, mittlere Fenster.
 const g=site(model,-216.36,-212.64,-Math.atan2(11.23,-1.34))
 const base=model.height(-216.36,-212.64)
 for(const y of [6.321,9.17,12.292]){
   const attic=y>11,w=attic?1.348:1.17,h=y-base
   for(const u of attic?[6.852]:[1.493,4.3,7.17,9.91]){
     g.box(u,h,.06,w+.125,1.623,.153,0xc1ac89)
     g.box(u,h,.147,w,1.485,.061,cream)
     g.box(u,h,.184,w-.134,1.344,.042,0x3e545b,paneMode(Math.round(u*113+y*175)))
     g.box(u,h,.214,.057,1.376,.048,cream)
     g.box(u,h+.302,.222,w-.071,.049,.051,cream)
     for(const side of [-1,1])g.box(u+side*(w/2+.328),h,.049,.503,1.53,.109,0x525943,6)
     g.box(u,h-.796,.125,w+.236,.097,.264,0xd4c6ad)
   }
 }
 // Die niedrigen Poller laufen im Bogen um die Schultheissenstrasse.
 for(const [x,z] of [[-223.18,-201.8],[-222.55,-200.15],[-221.33,-198.54],
   [-219.64,-197.37],[-217.65,-196.86],[-215.5,-196.46],[-213.46,-196.08],[-211.35,-195.69]]){
   if(model.ways.cover(x,z)!=='walk'||model.ground.occupied(x,z,.16))continue
   const y=model.height(x,z)
   k.cyl(x,y+.29,z,.127,.652,.127,iron)
   k.cyl(x,y+.588,z,.131,.051,.131,metal)
   model.ground.post(x,z,.075)
 }
 const h=s.rise(1,.6)+3.187
 box(s.w/2,h,.621,s.w+.246,.152,1.264,0xe1ceae)
 box(-.919,h,.039,1.781,.152,2.441,0xe1ceae)
 for(const [i,colour] of [0x284888,0xb82526,0xe0ae35].entries()){
   const u=-1.15+i*.732
   rod([u,h+.044,.34],[u,h+1.37,1.95],.049,metal)
   box(u,h+.834,1.693,.035,.805,.793,colour)
   if(i===1){
     box(u,h+.859,1.693,.048,.512,.148,cream)
     box(u,h+.859,1.693,.049,.148,.512,cream)
   }
 }
 board(s,3.76,1.497,'Schär',0xbaaf96)
}

function terrace(s){
 const {w,rise,box,rod,block}=s
 const y=rise(w/2,.92)
 stripes(s,w/2,w-.26,y+2.588,1.947,.412,0xac463d,.133)
 // Zwei Mauerstücke lassen den Aufgang zwischen den Tischen frei.
 for(const [l,r] of [[.06,5.23],[8.16,w-.08]]){
   box((l+r)/2,y+.376,2.176,r-l,.854,.219,0xe8dfc8,37)
   box((l+r)/2,y+.81,2.176,r-l+.039,.096,.256,cream)
   block((l+r)/2,2.176,r-l,.228)
   const end=l<1?l+.111:r-.111
   box(end,y+.375,1.275,.226,.861,1.745,0xe8dfc8,37)
   block(end,1.276,.222,1.748)
 }
 for(const u of [1.699,3.713,9.392]){
   box(u,y+.733,1.281,.881,.077,.637,wood,19)
   box(u,y+.356,1.281,.113,.738,.116,iron)
   for(const side of [-1,1]){
     const x=u+side*.601
     box(x,y+.457,1.281,.373,.072,.385,iron)
     box(x+side*.169,y+.669,1.281,.057,.418,.395,iron)
     for(const z of [1.146,1.421])rod([x,y+.446,z],[x,y-.063,z],.054,iron)
   }
   block(u,1.281,1.581,.629)
 }
 for(const u of [5.236,8.157])rod([u,y+.772,2.116],[u,y+.398,3.108],.042,metal)
 board(s,3.816,3.014,'Menü',coal)
}

function pharmacy(s){
 const {w,box,pt,rod,rise,block}=s
 box(5.131,3.224,1.008,15.987,.156,2.15,0x495260)
 board(s,10.427,1.335,'DROPA',metal)
 // Über der Drogerie liegen drei Reihen breiter, dreiteiliger Fenster.
 // Die blauen Storen sitzen innerhalb der Leibungen. Der Eingangsbereich
 // ganz links gehört zum niedrigeren, seitlich angebauten Erdgeschoss.
 const base=pt(0,0,0)[1]
 for(let i=0;i<3;i++){
   const y=4.927+2.812*i-base
   for(let j=0;j<3;j++){
     const u=2.371+3.674*j
     box(u,y,.047,2.418,1.532,.118,0x937a60)
     box(u,y,.113,2.282,1.409,.054,iron)
     box(u,y,.146,2.18,1.306,.046,0x405569,paneMode(i*74+j*159))
     for(const side of [-1,1])box(u+.563*side,y,.186,.067,1.337,.057,iron)
     const h=[[1.168,1.142,.97],[1.268,.15,.105],[.16,.09,.25]][i][j]
     box(u,y+.686-h/2,.216,2.24,h,.046,0x37455f,6)
     box(u,y-.734,.139,2.354,.057,.28,metal)
   }
   box(w-1.014,y+.448,.054,.244,.232,.144,iron,6)
 }
 // Die beiden verzinkten Velobügel stehen neben dem letzten Fenster.
 for(const u of [11.741,12.177]){
   const y=rise(u,1.164)
   rod([u,y,.716],[u,y+.547,.925],.037,metal)
   rod([u,y+.547,.925],[u,y+.547,1.343],.037,metal)
   rod([u,y+.547,1.343],[u,y-.038,1.656],.037,metal)
 }
 block(11.959,1.17,.458,.931)
}

function bank(s){
 const {rise,pt,k,box,a,block}=s
 glassRoof(s,.072,23.745,3.331,2.158,11)
 // Der Automat befindet sich rechts der Schaufenster am leicht
 // versetzten, geschlossenen Wandabschnitt.
 const u=21.994,y=rise(u,.842)
 box(22.186,y+1.614,.238,3.51,3.394,.259,0x7f8385)
 box(22.186,y+4.438,.296,2.83,.447,.109,0x827f78)
 k.sign('RAIFFEISEN',...pt(22.186,y+4.438,.363),2.67,.382,a,0xdc4433,null)
 box(u,y+1.261,.422,1.054,1.811,.237,metal)
 box(u,y+1.114,.549,.872,1.343,.053,coal)
 box(u,y+1.391,.581,.571,.417,.021,0x738e94,12)
 box(u,y+1.025,.693,.685,.069,.347,iron)
 box(u,y+.715,.579,.463,.084,.052,metal)
 box(u,y+.715,.619,.379,.032,.041,coal)
 box(u-.993,y+1.087,.421,.452,.689,.122,0xb3a064,6)
 k.sign('Bancomat',...pt(u,y+2.004,.554),.86,.181,a,0xa72422,cream)
 block(22.186,.461,3.52,.621)
 // Postfächer des Wohnhauses und die zwei kleinen Pflanzkästen
 // beidseits der Tür. Der mittlere Durchgang bleibt frei.
 for(let i=0;i<3;i++)for(let j=0;j<4;j++){
   const x=6.615+i*.375,h=rise(x,.497)+.782+j*.23
   box(x,h,.493,.364,.223,.115,0x616360)
   box(x,h+.049,.56,.29,.027,.028,metal)
   box(x-.068,h-.054,.557,.159,.038,.023,cream)
 }
 block(6.989,.481,1.128,.143)
 for(const x of [14.748,18.651])planter(s,x,1.132,.617,iron,0xe6ba41)
 board(s,5.274,1.545,'Outlet',0x922b28)
}

function sideGarden(s){
 const {box,pt,block,k,rod,w,rise}=s
 const d=4.723
 const h=rise(w/2,d)+.463
 // Der schmale Vorgarten fällt mit dem Trottoir ab. Zwei Abschnitte
 // mit niedriger Mauer und dunklen Gitterstäben lassen die Pforte frei.
 for(const [l,r] of [[.13,3.79],[5.379,w-.142]]){
   const bottom=Math.min(rise(l,d),rise(r,d))-.164
   box((l+r)/2,(h+bottom)/2,d,r-l,h-bottom,.215,0x888177,37)
   for(const y of [h+.082,h+.793])rod([l,y,d],[r,y,d],.043,iron)
   const n=Math.ceil((r-l)/.18)
   for(let j=0;j<=n;j++){
     const u=l+(r-l)*j/n
     box(u,h+.397,d,.024,.829,.025,iron)
   }
   block((l+r)/2,d,r-l,.213)
   for(let j=0;j<6;j++){
     const x=l+.322+(r-l-.644)*j/5,y=rise(x,3.978)
     k.ell(...pt(x,y+.26,3.978),.844,.478,.584,leaves[j%4],32)
     k.ell(...pt(x,y+.497,3.954),.538,.277,.379,0x91789e)
   }
 }
 for(const x of [2.7,6.938]){
   const y=rise(x,3.14)
   rod([x,y-.037,3.14],[x,y+1.48,3.14],.066,wood)
   k.ell(...pt(x,y+1.326,3.14),1.358,.68,1.079,green,32)
   for(let j=-2;j<3;j++)k.ell(...pt(x+.239*j,y+1.44+.15*Math.cos(2*j),3.537-.074*j*j),.234,.198,.221,j%2?0xdb9994:cream)
   block(x,3.14,.103,.103)
 }
}

function steps(s){
 const {w,rise,box,rod,block}=s
 glassRoof(s,.054,w-.071,rise(w*.5,.67)+2.99,1.734,8)
 // Die Rampe nimmt die letzten 91 cm neben der Stützmauer ein.
 const u=w/2-1.678,y=rise(u,2.257)
 rod([u,y+.896,1.675],[u,y+.896,2.271],.048,iron)
 rod([u,y+.896,2.271],[u,y+.178,3.871],.048,iron)
 for(const [v,h] of [[1.675,.896],[3.871,.178]])rod([u,rise(u,v)-.049,v],[u,y+h,v],.056,iron)
 block(u,2.785,.073,2.204)
 for(const x of [.189,w-.189]){
   const top=rise(x,2.182)+.392
   const low=Math.min(rise(x,4.05),rise(x,4.68))-.169
   box(x,(low+top)/2,2.97,.272,top-low,2.719,0x968c7d,37)
   box(x,top+.044,2.97,.314,.092,2.729,0xc4b699,37)
   block(x,2.97,.284,2.719)
 }
}

// Pflanzen und Gartenbedarf auf Holzpaletten neben der Coop-Schiebetür.
// Die freien Zwischenräume der Paletten bleiben von beiden Seiten sichtbar.
function pallet({pt,k,rise,box,block},u,v,index){
 const h=rise(u,v)+.025
 for(const x of [-.627,0,.627])box(u+x,h+.127,v,.185,.331,.966,wood,19)
 for(const y of [h+.042,h+.293])box(u,y,v,1.61,.063,.973,0xbb8b59,19)
 if(index<3){
   for(let i=0;i<4;i++)for(let j=0;j<2;j++){
     const x=u+(i-1.5)*.38,z=v+(j-.5)*.414,n=i+index+j*2
     const y=h+.479+(i%2)*.054
     k.cyl(...pt(x,h+.436,z),.291,.236,.291,0x564a38)
     k.ell(...pt(x,y+.188,z),.397,.344,.407,leaves[n%4],32)
     k.ell(...pt(x,y+.299,z+.041),.289,.215,.298,[0xce5258,0xe8c459,0xaa7095,cream][n%4])
   }
 }else{
   for(let j=0;j<6;j++)for(let i=-1;i<=1;i++)
     box(u+i*.501+.027*Math.sin(i*12+j),h+.384+.122*j,v,.486,.119,.937,
       index===3?0xae8855:[0x65844b,0x4d6936,0x86a451][j%3],6,0,.027*Math.cos(j))
 }
 block(u,v,1.591,.953)
}
function market(model,s){
 const {k,a,pt,rise,xy,box,rod,block}=s
 for(const [i,[u,v]] of [[2.019,1.31],[3.8,1.299],[3.96,3.785],[19.84,1.242],[21.595,1.246],[23.39,1.238]].entries())
   pallet(s,u,v,i)
 // Ineinandergeschobene Wagen. Die Achsen liegen auf dem Pflaster,
 // das Griffrohr und der konische Warenkorb sitzen auf dem Gestell.
 for(let i=0;i<7;i++){
   const u=14.271+i*.478,v=1.586,y=rise(u,v)
   for(const side of [-1,1]){
     const z=v+.276*side
     k.cyl(...pt(u+.271,y+.086,z),.153,.052,.153,coal,0,pi/2,a)
     rod([u+.271,y+.105,z],[u+.423,y+1.043,z],.036,metal)
     rod([u-.42,y+.174,z],[u+.275,y+.174,z],.034,metal)
     rod([u-.437,y+.856,z],[u+.394,y+.93,z],.034,metal)
     rod([u-.437,y+.499,z],[u+.341,y+.423,z],.032,metal)
     for(let j=0;j<5;j++)rod([u-.437+j*.188,y+.499-j*.018,z],[u-.437+j*.195,y+.856+j*.016,z],.014,metal)
     if(i===0){
       k.cyl(...pt(u-.42,y+.086,z),.153,.052,.153,coal,0,pi/2,a)
       rod([u-.42,y+.174,z],[u-.287,y+.582,z],.038,metal)
     }
   }
   rod([u+.423,y+1.043,v-.32],[u+.423,y+1.043,v+.32],.064,0xb44d31)
   rod([u-.437,y+.856,v-.277],[u-.437,y+.856,v+.277],.031,metal)
 }
 block(15.701,1.586,3.793,.661)
 const x=6.849,v=6.701,y=rise(x,v)
 k.cyl(...pt(x,y+3.441,v),.108,6.937,.108,metal)
 box(x,y+6.87,v+.237,.294,.111,.727,iron)
 box(x,y+6.788,v+.329,.253,.068,.502,cream,12)
 model.ground.post(...xy(x,v),.073)
}

function station(model){
 const {height,kit:k}=model
 // Gusseisendeckel am Eck beim westlichen Eingang folgen dem Gefälle.
 for(const [x,z,r] of [[-371.914,-231.31,.47],[-371.55,-230.43,.515],[-369.43,-230.143,.67],
   [-367.761,-229.832,.519],[-374.553,-232.091,.629]]){
   const dx=(height(x+r/2,z)-height(x-r/2,z))/r,dz=(height(x,z+r/2)-height(x,z-r/2))/r
   if(Math.abs(dx)+Math.abs(dz)>.125)continue
   const y=height(x,z)
   k.cyl(x,y-.033,z,r,.089,r,iron,0,-Math.atan(dz),0,Math.atan(dx))
   k.cyl(x,y+.006,z,r-.086,.021,r-.086,0x786251,6,-Math.atan(dz),0,Math.atan(dx))
 }
}

// Leuchten und Ortswappen hängen an der gleichen, leicht
// durchhängenden Abspannung. Beide Motive bleiben beidseitig sichtbar.
function cable(model,x,z,X,Z,top){
 const w=Math.hypot(X-x,Z-z)
 const {k,a,pt,rod,box}=site(model,x,z,-Math.atan2(Z-z,X-x))
 const h=top-model.height(x,z)
 for(const u of [0,w])rod([u,h+.5,0],[w/2,h,0],.023,iron)
 k.cyl(...pt(w/2,h-.118,0),.496,.196,.496,iron)
 k.cyl(...pt(w/2,h-.228,0),.415,.056,.415,cream,12)
 for(const [u,emblem] of [[w*.31,banner(k,2)],[w*.69,flagStamp(k,true)]]){
   const edge=t=>h+.5*Math.abs(2*t/w-1)
   const y=edge(u)-.776
   box(u,y,0,1.36,1.36,.032,iron,stoff(.68))
   for(const side of [-1,1]){
     const t=u+.616*side
     rod([t,edge(t),0],[t,y+.676,0],.021,iron)
     k.poster(emblem,...pt(u,y,.023*side),1.364,1.364,a+(side<0?pi:0),0,0,stoff(.68,true))
   }
 }
}

export function bahnhofWest(model){
 cable(model,-305.68,-200.34,-301.8,-219.8,5.926)
 cable(model,-199.31,-180.79,-196.45,-197.21,7.53)
 const front=n=>shop(model,n)
 const low=front(27)
 planter(low,11.32,2.68,.693,0x948976,0x738a3d)
 for(let i=0;i<6;i++)low.k.ell(...low.pt(11.32,low.rise(11.32,1.8-i*.65)+.799,1.8-i*.65),1.224,1.636,1.138,leaves[i%4],32)
 low.block(11.32,.136,1.108,4.283)
 shoes(front(28))
 insurance(model,front(29))
 cafe(model,front(33))
 corner(model,front(34))
 const oxen=front(36)
 oxen.box(6.346,3.551,.209,4.934,.482,.131,0x594a43)
 oxen.k.sign('Gasthof zum Ochsen',...oxen.pt(6.346,3.548,.284),4.769,.41,oxen.a,0xf1d49b,null)
 pharmacy(front(37))
 terrace(front(38))
 bank(front(39))
 sideGarden(front(40))
 board(front(41),10.359,.847,'Menü')
 steps(front(42))
 market(model,front(43))
 station(model)
 // Drei parkierte Wagen. Die Aussparungen vor den Treppen halten
 // die Zugänge vom Trottoir zur Fahrbahn offen.
 for(const [i,[x,z,w]] of rows.entries()){
   for(const j of i?[0,2]:[2]){
     const u=w*(j+.5)/3
     vehicle(model,x+u-.178,z+.91+u*.196,pi-.193,5*i+2*j+1,3)
   }
 }
}

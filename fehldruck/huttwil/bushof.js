import {site} from './platzmodell.js'
import {black,charcoal,slate,steel,light,paper,white} from '../druckbogen.js'

// Nordrand der Fahrbahn aus der amtlichen Vermessung © Kanton Bern.
// Der Einlauf in die Schleife folgt der in landscape.js erweiterten
// Busspur. Kurzzeitfelder und Vortrittsmarken stammen aus markings.js.
const bay=[[-316.32,-239.66],[-298.21,-241.43],[-294.5,-241.63],
 [-290.8,-241.76],[-287.08,-241.81],[-283.37,-241.78],[-279.66,-241.67]]
const bend=[[-315.99,-233.53],[-321.68,-228.74],[-325.04,-223.65],[-327.17,-219.44]]
const guide=[[-343.74,-241.46],[-345.25,-230.85],[-345.76,-227.42],[-346.18,-224.24]]
const parking=[[-345.37,-227.84],[-332.57,-226.15]]
const blue=0x173659,yaw=-.0244

export function paintBushof(ctx,x,z,span){
 if(x> -279||z> -219||x+span< -347||z+span< -243)return
 ctx.save()
 ctx.lineCap='butt'
 ctx.lineJoin='round'
 function draw(line,color,width){
   ctx.beginPath()
   ctx.moveTo(...line[0])
   for(let i=1;i<line.length;i++)ctx.lineTo(...line[i])
   if(width){
     ctx.lineWidth=width
     ctx.strokeStyle=color
     ctx.stroke()
   }else{
     ctx.fillStyle=color
     ctx.fill()
   }
 }
 // Betonfahrstreifen, Fugen und beide abgeriebenen Radspuren.
 const shift=d=>bay.map(([x,z])=>[x,z+d])
 draw([...bay,...shift(3.2).reverse()],'#74746e')
 draw(shift(3.2),'#4d4c48',.076)
 for(const d of [.56,2.58])draw(shift(d),'rgba(49,46,38,.16)',.37)
 for(let i=1;i<bay.length;i++){
   const [u,v]=bay[i-1],[a,b]=bay[i],n=Math.round((a-u)/3.65)
   for(let j=0;j<n;j++){
     const p=u+(a-u)*j/n,q=v+(b-v)*j/n
     draw([[p,q],[p,q+3.2]],'#50524f',.054)
   }
 }
 // Die schmale Fuge zwischen Bahnsteig und Haltekante läuft nach
 // Osten aus. Die Pflästerung der Kurve bleibt an der Innenseite.
 draw([...bay,[-279.66,-241.93],[-284,-242.05],[-293,-241.98],
   [-302,-241.91],[-316.32,-242.19]],'#908e82')
 for(const line of [bay,bend,parking]){
   draw(line,'#464846',.327)
   draw(line,'#c9c4b1',.228)
 }
 draw(shift(.29),'#555855',.22)
 for(const [u,v] of [[-312.4,-239.75],[-303.9,-240.58],[-288,-241.5],[-282.3,-241.47]]){
   ctx.fillStyle='#303434'
   ctx.fillRect(u-.268,v-.127,.536,.254)
   ctx.fillStyle='#7e827c'
   for(let i=-2;i<=2;i++)ctx.fillRect(u+i*.096-.02,v-.11,.04,.22)
 }
 // Schatten unter dem stehenden Fahrzeug, direkt auf dem Höhenraster.
 draw([[-301.52,-239.71],[-289.48,-240.32]],'rgba(26,28,28,.52)',2.57)
 draw([[-301.34,-239.71],[-289.65,-240.32]],'rgba(24,25,25,.39)',2.15)
 draw([[-345.31,-227.9],[-332.59,-226.26],[-331.8,-231.32],[-344.62,-233]],
   'rgba(79,77,72,.27)')
 draw(guide,'#b7b5a8',.263)
 ctx.restore()
}

// Kurze geneigte Steine, im Boden eingelassen. Bei den Rippen trennen
// die Rasterkanten und deren Diagonalen die unterschiedlichen Gefälle.
function strip({kit,height},line,width,color,offset=0){
 const stone=width>.1
 for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],dx=line[i][0]-x,dz=line[i][1]-z
   const l=Math.hypot(dx,dz),a=Math.atan2(-dz,dx)
   const u=x-offset*dz/l,v=z+offset*dx/l,ts=[1]
   if(stone){
     const n=Math.round(l/.83)
     for(let j=1;j<n;j++)ts.push(j/n)
   }else{
     for(const [p,d] of [[u,dx],[v,dz],[u-v,dx-dz]])
       for(let j=Math.floor(Math.min(p,p+d))+1;j<Math.max(p,p+d);j++)ts.push((j-p)/d)
   }
   let t=0,y=height(u,v)
   for(const end of ts.sort((a,b)=>a-b)){
     const len=l*(end-t)
     if(len<.002)continue
     const h=height(u+end*dx,v+end*dz),mid=(t+end)/2
     kit.box(u+mid*dx,(y+h)/2-(stone?.025:.001),v+mid*dz,Math.hypot(len,h-y)-(stone?.014:0),
       stone?.085:.024,width,color,0,0,a,Math.atan2(h-y,len))
     t=end
     y=h
   }
 }
}

// Eigener niederfluriger Regionalbus. Farbaufteilung nach der Aufnahme
// «Ausbau Bahnhof Huttwil» (Kanton Luzern, S. 5). Modell, Abstellort und
// Innenausbau angenähert. Linienziel nach BLS-Aushang 491, Huttwil Bahnhof.
function regionalbus(model){
 const a=.05,{k,box,rod,block,pt,rise}=site(model,-295.5,-240.02,a)
 const lime=0xbace38,body=0xbbc3c7,glass=0x496978,trim=0x293642
 const amber=0xf6b844,navy=0x224163,pi=Math.PI
 // u läuft vom Bug zum Heck, negative v zur Perronkante.
 block(0,0,11.96,2.49)
 box(0,.33,0,11.87,.188,1.78,charcoal)
 box(0,.43,0,11.86,.065,2.406,slate)
 box(0,2.892,0,11.904,.204,2.47,body)
 box(0,2.758,0,11.747,.091,2.31,light)
 box(.87,3.077,0,3.74,.223,1.986,steel)
 for(let i=0;i<9;i++)box(1.39+.132*i,3.187,0,.072,.03,1.727,slate)
 box(-2.12,3.026,0,.82,.12,1.27,light)
 // Die Radmitten folgen einzeln der Fahrbahn, die Karosserie liegt
 // auf dem gemeinsamen Rahmen. Die Spiegel lassen den Einstieg frei.
 for(const s of [-1,1]){
   for(const x of [-3.32,2.82]){
     const y=rise(x,1.056*s)+.461
     const wheel=(r,v,d,c,u=0,h=0)=>k.cyl(...pt(x+u,y+h,s*v),r,d,r,c,0,pi/2,a)
     wheel(.953,1.056,.323,black)
     wheel(.688,1.214,.055,charcoal)
     wheel(.583,1.241,.042,steel)
     wheel(.246,1.267,.041,slate)
     for(let i=0;i<8;i++){
       const t=pi*i/4
       wheel(.064,1.266,.019,charcoal,.217*Math.sin(t),.217*Math.cos(t))
     }
     // Eigener Ausschnitt statt aufgeklebter Radkreise.
     box(x,.724,s*.854,1.166,.607,.052,charcoal)
     box(x,.996,s*1.144,1.124,.101,.206,body)
     for(const side of [-1,1])box(x+side*.469,.869,s*1.137,.175,.172,.169,body)
     const rim=t=>[x+.558*Math.cos(t),.463+.558*Math.sin(t),s*1.222]
     for(let i=0;i<8;i++)rod(rim(i*pi/8),rim((i+1)*pi/8),.075,trim)
   }
   box(0,2.931,s*1.235,11.923,.179,.066,lime)
   box(0,2.719,s*1.211,11.861,.255,.075,black)
   box(0,2.559,s*1.186,11.775,.075,.082,trim)
   const sections=s<0?[[-5.94,-5.678],[-4.274,-3.874],[-2.768,-.838],
     [.548,2.268],[3.372,5.94]]:[[-5.94,-3.874],[-2.768,2.268],[3.372,5.94]]
   for(const [l,r] of sections){
     box((l+r)/2,.647,s*1.16,r-l,.786,.168,body)
     box((l+r)/2,.286,s*1.232,r-l,.108,.04,trim)
   }
   const windows=s<0?[[-4.274,-.838,2],[.548,5.94,3]]:[[-5.94,5.94,7]]
   for(const [l,r,n] of windows){
     box((l+r)/2,1.086,s*1.208,r-l,.127,.084,black)
     for(let i=0;i<n;i++){
       const w=(r-l)/n,u=l+w*i
       box(u,1.836,s*1.2,.102,1.435,.104,charcoal)
       box(u+w/2,1.829,s*1.203,w-.083,1.411,.04,glass,8)
       if((i+s)%3===0)box(u+w/2,2.223,s*1.209,w,.036,.055,trim)
     }
   }
   box(5.894,1.801,s*1.211,.141,1.592,.085,trim)
   box(-5.789,1.797,s*1.188,.221,1.55,.082,trim)
   for(const u of [-4.074,-2.35,1.819,3.62,5.625])box(u,.511,s*1.248,.113,.063,.027,amber)
   for(let j=0;j<7;j++)box(5.216,.468+.074*j,s*1.249,1.207,.038,.024,slate)
   rod([-5.756,2.552,s*1.177],[-6.084,2.565,s*1.446],.043,charcoal)
   rod([-6.084,2.565,s*1.446],[-6.123,2.225,s*1.454],.045,charcoal)
   box(-6.146,2.184,s*1.462,.105,.335,.211,black)
   box(-6.09,2.184,s*1.462,.026,.291,.17,steel)
 }
 // Gummifalze, Einstiegsleisten und Glastüren an der Nordseite.
 for(const u of [-4.976,-.145]){
   box(u,.313,-1.085,1.411,.131,.384,slate)
   box(u,.375,-1.245,1.406,.033,.061,amber)
   for(const side of [-1,1]){
     const x=u+side*.346
     box(x,1.469,-1.206,.614,2.138,.036,glass,8)
     box(x,.478,-1.218,.694,.183,.063,black)
     box(x,1.336,-1.205,.686,.071,.089,trim)
     for(const dx of [-.316,.316])box(x+dx,1.464,-1.213,.068,2.183,.086,black)
     box(x+.218*side,1.291,-1.145,.042,1.394,.052,amber)
   }
   k.cyl(...pt(u+.776,1.111,-1.267),.097,.043,.097,amber,0,pi/2,a)
 }
 // Sichtbare Sitzpaare, Griffstangen und Führerstand hinter dem Glas.
 for(const u of [-3.742,-2.992,-2.242,-1.492,1.122,1.886,2.65,3.414,4.19,4.954]){
   for(const v of [-.794,.794]){
     const y=Math.abs(u)>2.45?1.087:.894
     box(u,y-.25,v,.259,.518,.49,slate)
     box(u,y,v,.447,.11,.74,navy)
     box(u+.205,y+.319,v,.094,.713,.74,navy,0,0,-.111)
     box(u+.242,y+.683,v,.112,.064,.678,steel)
   }
 }
 for(const v of [-.633,.633]){
   rod([-4.219,2.345,v],[5.644,2.345,v],.051,amber)
   for(const u of [-4.191,-.902,.637,3.634])rod([u,.423,v],[u,2.709,v],.047,amber)
 }
 box(-4.963,1.009,.713,.498,.142,.527,navy)
 box(-4.713,1.363,.713,.131,.865,.535,navy)
 box(-5.623,1.028,.651,.42,.361,.986,charcoal)
 rod([-5.651,.933,.702],[-5.401,1.344,.702],.067,black)
 k.halo(...pt(-5.391,1.343,.702),.429,.429,.429,black,0,1.144,a)
 // Eingezogene Frontscheibe mit zwei Scheibenwischern und LED-Kasten.
 box(-5.883,.629,0,.229,.835,2.414,lime)
 box(-5.948,.295,0,.166,.133,2.403,slate)
 box(-5.915,1.766,0,.054,1.544,2.329,glass,8,0,-.099)
 box(-5.833,2.67,0,.198,.403,2.408,black)
 box(-5.916,2.914,0,.131,.188,2.471,lime)
 for(const s of [-1,1]){
   box(-5.894,1.786,s*1.169,.168,1.532,.142,black,0,0,-.099)
   box(-6.002,.585,s*.907,.091,.283,.529,trim)
   box(-6.053,.604,s*.852,.034,.144,.313,white,12)
   box(-6.053,.604,s*1.091,.034,.144,.09,amber)
   const v=s*.508
   rod([-6.029,1.04,v+.278],[-6.013,1.356,v-.119],.033,black)
   rod([-6.032,1.145,v-.195],[-5.968,1.814,v+.087],.034,charcoal)
 }
 box(-6.006,.655,0,.044,.083,1.306,trim)
 box(-6.037,.414,0,.047,.124,.451,paper)
 const led=0xffba43
 k.sign('491  Eriswil, Hinterdorf',...pt(-5.938,2.664,0),2.246,.259,a-pi/2,led,black)
 k.sign('491  Eriswil',...pt(-3.226,2.718,-1.254),1.748,.19,a+pi,led,black)
 box(5.906,1.585,0,.158,2.743,2.431,body)
 box(5.988,1.996,0,.061,1.449,2.267,trim)
 box(6.019,1.901,0,.025,1.092,2.073,glass)
 box(6.009,.305,0,.089,.184,2.344,slate)
 k.sign('491',...pt(6.026,2.583,-.737),.452,.205,a+pi/2,led,black)
 for(const s of [-1,1]){
   box(5.996,.797,s*1.053,.085,.675,.173,charcoal)
   for(let i=0;i<3;i++)box(6.044,.615+.174*i,s*1.053,.028,.129,.115,[0xab2318,white,amber][i])
 }
 for(let j=0;j<6;j++)box(5.994,.606+.092*j,0,.029,.041,1.438,slate)
}

// Fahrplan am zweitletzten Pfeiler der Südreihe. Die Blattstruktur
// deutet Spalten an, ohne erfundene Abfahrtszeiten anzuzeigen.
function timetable(model){
 const u=5.5*62.98/7
 const {k,box,pt,block}=site(model,-343.8+Math.cos(yaw)*u,-245-Math.sin(yaw)*u,yaw)
 for(const y of [1.081,1.873])box(0,y,.296,.307,.093,.126,charcoal)
 box(0,1.465,.392,.702,1.068,.118,steel)
 box(0,1.949,.392,.755,.107,.193,blue)
 k.sign('Huttwil, Bahnhof',...pt(0,1.949,.493),.69,.081,yaw,white,blue)
 const sheets=k.stamp('Aushang Bus Huttwil',.695,(ctx,w,h)=>{
   ctx.fillStyle='#f6f0de'
   ctx.fillRect(0,0,w,h)
   for(let i=0;i<3;i++){
     const y=h*(.026+i*.326)
     ctx.fillStyle=i===0?'#5a7732':'#224163'
     ctx.fillRect(.035*w,y,.93*w,.042*h)
     for(let j=0;j<13;j++){
       ctx.fillStyle=j%4?'#888275':'#303938'
       for(let n=0;n<3;n++)ctx.fillRect((.05+.316*n)*w,y+(.06+.018*j)*h,
         (.137+.026*((n*3+j)%5))*w,.008*h)
     }
   }
 },214)
 k.poster(sheets,...pt(0,1.438,.456),.598,.86,yaw)
 box(0,1.438,.47,.623,.884,.013,0x90b0bc,8)
 box(.324,1.41,.471,.032,.105,.054,slate)
 block(0,.393,.703,.203)
}

function forecourt(model){
 // An der inneren Bogenkante bleibt ein freier Durchgang vor der Bank.
 const {k,box,pt,block}=site(model,-317.018,-227.548,-.22)
 k.cyl(...pt(0,.072,0),.354,.193,.354,charcoal)
 k.cyl(...pt(0,.453,0),.453,.684,.453,steel)
 k.cyl(...pt(0,.796,0),.457,.108,.457,slate)
 k.cyl(...pt(0,.832,0),.391,.057,.391,black)
 for(const u of [-.182,.182])box(u,.899,0,.045,.239,.104,slate)
 k.cyl(...pt(0,1.018,0),.493,.084,.493,charcoal)
 block(0,0,.469,.469)
 // Kurzzeitfelder. Die Tafel sitzt hinter der Kopfzeile, seitlich des
 // Übergangs zum Bahnhofplatz. Keine zusätzliche Zeitbeschränkung.
 const p=site(model,-333.598,-225.727,-.159)
 p.k.cyl(...p.pt(0,1.268,0),.075,2.633,.075,steel)
 p.k.cyl(...p.pt(0,.056,0),.148,.194,.148,slate)
 p.box(0,2.36,.051,.474,.54,.059,white)
 p.box(0,2.36,.085,.448,.514,.027,0x21598b)
 p.k.sign('P',...p.pt(0,2.36,.102),.33,.388,p.a,white,0x21598b)
 model.ground.post(-333.598,-225.727,.082)
}

export function bushof(model){
 for(const line of [bay,bend,parking])strip(model,line,.207,0xc9c4b2)
 for(const d of [-.086,0,.086])strip(model,guide,.034,paper,d)
 // Einstiegsfeld zur vorderen Tür, zwischen den beiden Dachstützen.
 for(let i=-3;i<=3;i++)strip(model,[[-300.55,-242.02],[-300.55,-241.438]],.037,paper,i*.094)
 regionalbus(model)
 timetable(model)
 forecourt(model)
}

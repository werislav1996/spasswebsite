// Höfe zwischen Bahnhof, Hofmatt und Städtli. Fluchten nach AV und
// SWISSIMAGE 2024. Die ansässigen Geschäfte behalten ihre Ladenfronten.
// Street View Sept. 2013: Hofmatt 19 Richtung 24 und Hof Bahnhofstrasse 5.
// Juni 2023: Bahnhofstrasse 41, Höhenweg, Spitalstrasse 26 und Waldrand
// Hohlenstrasse. Materialien, Pflanzen, Torhöhen und Belegung angenähert.
import {axis,faded} from './plaetze.js'
import {site} from './platzmodell.js'
import {vehicle,parkingSign} from './platzleben.js'
import {surface} from './werkhallen.js'

const iron=0x505758,stone=0xb7b09e,lead=0x7c8280,glass=0x435661,wine=0x8c4948
const hedge=[0x547041,0x657c45,0x455f36,0x72864a,0x446446]
const pi=Math.PI
// Von der Einfahrt aus bleibt die durchgehende Gasse zwischen den Reihen
// offen. Für jede Reihe sind zwei Endpunkte und eine Tiefenkante erfasst.
const rows=[
 // Hinterhof Bahnhofstrasse 23 und seitliche Zufahrt zum Haus 21.
 [[-122.33,-155.43],[-122.23,-139.25],[-127.31,-155.40],6,'faded','front'],
 [[-106.44,-153.32],[-106.97,-137.77],[-104.28,-153.24],3,'faded','corners'],
 // Die Tore im Hof öffnen sich zur Fahrgasse, die untere Reihe steht
 // gegenüber vor der Böschung. Die Ostseite bleibt zum Wenden frei.
 [[43.48,-135.37],[60.39,-134.92],[43.35,-130.52],7,'blau','teeth'],
 [[60.19,-140.43],[76.36,-154.67],[63.35,-136.85],8,'blau','front'],
 [[76.22,-138.41],[83.72,-148.53],[79.99,-135.58],5,'blau','teeth'],
 [[30.91,-137.91],[34.08,-137.53],[30.43,-133.84],1,'gelb','teeth'],
 // Hofmatt 41d. Die Reihen brechen vor dem Unterstand und der Bauminsel ab.
 [[-394.11,-110.12],[-396.78,-91.39],[-398.79,-110.81],8,'faded','teeth'],
 [[-389.29,-109.91],[-392.05,-90.61],[-384.51,-109.22],8,'faded','teeth'],
 // Schrägparkierung am Spital. Die obere Reihe vor Nr. 26 ist in roadpaint.
 [[-351.94,-423.48],[-357.06,-409.58],[-356.42,-425.11],6,'gelb','teeth'],
 [[-336.37,-388.81],[-336.19,-381.14],[-340.68,-390.89],3,'gelb','teeth'],
 [[-329.28,-405.94],[-328.69,-383.99],[-324.61,-406.07],9,'faded','front'],
 [[-344.89,-347.55],[-332.23,-343.81],[-344.53,-352.34],5,'faded','front'],
 [[301.25,-354.45],[306.8,-352.93],[300,-349.92],2,'gelb','teeth'],
 [[192.79,-312.77],[219.02,-303.56],[191.23,-308.22],11,'faded','teeth']
]
export function mittePaint({parking,stroke,path,blau,gelb}){
 for(const [a,b,c,n,ink,style] of rows)
   parking(a,b,c,n,ink==='blau'?blau:ink==='gelb'?gelb:faded,style)
 path([[80.15,-159.53],[87.63,-154.87],[88.22,-155.69]],.108,gelb)
 // Kurze L-förmige Abschlüsse an den beiden versetzten Zugängen am Höhenweg.
 path([[312.57,-356.27],[311.33,-351.92],[313.66,-351.29],[314.26,-353.37]],.101,gelb)
 stroke([310.36,-358.18],[307.72,-348.28],.107,gelb)
}

export function mitteGround(){
 const areas=[]
 function patch(surface,ring){
   areas.push({type:surface==='garden'?'garden':'yard',surface,rings:[ring]})
 }
 function strip(surface,x,z,X,Z,w){
   const D=Math.hypot(X-x,Z-z),p=axis(x,z,-Math.atan2(Z-z,X-x))
   patch(surface,[...p(0,-w/2),...p(D,-w/2),...p(D,w/2),...p(0,w/2)])
 }
 // Die Hofmatt besteht aus drei Höfen, getrennt durch Nr. 24, die grosse
 // Buche und die beiden unterschiedlich tiefen Anbauten.
 patch('drive',[-134.89,-177.49,-130.83,-177.55,-129.27,-119.84,-134.08,-120.48,-133.55,-137.64])
 patch('parkfeld',[-148.78,-128.44,-145.52,-130.32,-137.49,-128.66,-134.56,-124.43,-135.95,-121.28,-147.49,-122.8])
 strip('slabs',-146.55,-131.41,-136.72,-131.78,2.87)
 patch('drive',[-122.2,-156.9,-113.62,-157.61,-109.73,-158.99,-109.12,-150.84,-111.62,-149.61,-121.92,-149.19])
 patch('garden',[-119.97,-146.6,-111.13,-146.54,-111.22,-138.76,-119.99,-138.5])
 patch('gravel',[-117.77,-143.24,-113.33,-143.39,-112.38,-140.27,-113.8,-138.95,-117.06,-139.3])
 patch('drive',[-109.94,-176.59,-107.15,-176.48,-106.71,-158.05,-106.96,-137.16,-103.98,-136.67,-104.5,-123.83,-105.59,-116.21,-112.89,-117.34,-111.08,-129.43,-111.26,-138.8,-108.48,-157.42])
 strip('slabs',-104.72,-135.43,-78.62,-132.6,1.13)
 strip('slabs',-124.98,-121.61,-112.45,-119.81,1.66)
 patch('gravel',[-104.1,-117.56,-80.12,-113.94,-81.03,-112.84,-100.36,-115.62,-103.95,-116.3])
 patch('garden',[-103.3,-143.78,-102.24,-143.61,-102.69,-137.21,-103.59,-136.71])
 strip('slabs',-77.9,-114.32,-75.5,-131.38,2.44)
 strip('drive',-75.99,-132.07,-74.27,-159.75,3.49)
 // Westliche Rampe, seitlicher Durchgang, Schwellen und die T-förmige
 // hellere Ausbesserung im Belag hinter der Bahnhofstrasse 5.
 patch('drive',[27.26,-187.75,31.36,-187.93,28.87,-158.09,29.16,-147.98,24.11,-147.57])
 patch('slabs',[24.03,-148.46,29.48,-148.27,29.27,-139.29,30.3,-135.72,27.57,-132.97,24.26,-135.49])
 strip('slabs',29.69,-158.74,43.04,-142.39,1.18)
 strip('slabs',43.29,-142.01,58.62,-140.68,.91)
 strip('slabs',59.18,-140.91,79.89,-159.17,.87)
 strip('slabs',69.86,-149.69,74.31,-144.45,1.89)
 strip('slabs',71.54,-142.31,77.39,-147.07,1.91)
 strip('drive',83.69,-160.37,84.19,-176.47,3.53)
 strip('gravel',40.67,-130.06,76.03,-129.58,.78)
 // Seitengässchen am Hotel und Vorplatz der kleinen Betriebe am Perron.
 strip('slabs',-343.82,-206.44,-347.93,-187.49,1.73)
 strip('slabs',-327.08,-208.17,-342.91,-211.47,1.56)
 strip('slabs',-307.17,-220.04,-292.13,-216.8,1.72)
 strip('drive',-288.61,-220.42,-285.34,-235.28,3.58)
 strip('slabs',-278.92,-215.66,-265.23,-212.88,1.64)
 patch('drive',[-360.15,-142.35,-356.08,-142.15,-359.52,-118.1,-361.94,-111.58,-364.1,-105.1,-389.76,-108.58,-392.3,-89.55,-397.74,-90.25,-394.15,-117.4,-364.33,-113.96])
 strip('gravel',-373.64,-110.77,-363.55,-109.27,2.24)
 // Haltestreifen und Hauszugänge am Hang.
 strip('drive',-332.07,-371.17,-332.96,-421.78,5.55)
 strip('slabs',-340.65,-402.52,-340.63,-390.13,1.56)
 strip('slabs',-335.14,-428.47,-335.09,-417.25,1.68)
 strip('drive',-365.74,-411.41,-370.51,-375.86,3.23)
 strip('slabs',-386.56,-419.15,-367.47,-415.43,1.63)
 strip('gravel',-371.73,-354.93,-349.3,-347.73,1.69)
 strip('slabs',-427.1,-286.83,-400.88,-285.92,1.37)
 strip('drive',-285.27,-567.79,-230.88,-552.87,5.45)
 strip('slabs',-282.09,-564.11,-236.24,-551.31,1.53)
 strip('slabs',-260.18,-557.48,-264.12,-543.0,1.71)
 strip('slabs',-18.14,-293.37,27.21,-273.83,1.65)
 strip('gravel',-16.01,-311.19,38.53,-287.61,1.64)
 strip('slabs',122.28,-302.33,144.91,-292.04,1.64)
 strip('drive',191.14,-304.81,222.12,-294.33,3.21)
 // Der schmale Betonsaum um die sechs Schrägplätze am Spital.
 strip('drive',-354.08,-424.6,-359.43,-410.06,5.46)
 // Gewächshaus und eingefasste Beete über der Ribimatte.
 strip('gravel',-216.07,-397.28,-220.91,-379.98,4.19)
 strip('gravel',-193.43,-390.76,-197.29,-375.97,4.06)
 strip('slabs',-221.33,-377.43,-194.77,-370.54,1.32)
 strip('slabs',-177.64,-280.5,-177.42,-271.42,1.35)
 // Höhenweg. Wiesenstück innerhalb der Kurve und belassene Randstreifen.
 patch('garden',[347.96,-356.67,350.43,-354.44,352.57,-348.89,351.55,-344.47,348.13,-341.59,344.5,-341.7])
 strip('gravel',323.63,-365.43,347.53,-359.16,.67)
 strip('slabs',315.87,-347.93,342.63,-340.51,1.02)
 strip('drive',302.87,-355.53,312.93,-353.21,4.31)
 // Oberdorf 11d. Hinter der kurzen gelben Reihe folgt der Schulweg
 // in der Kurve der südlichen Häuserflucht. Die helle, leicht gedrehte
 // Platteninsel liegt schräg gegenüber der Einfahrt zum Pausenplatz.
 strip('drive',218.34,-43.97,231.08,-40.82,4.07)
 strip('drive',230.43,-41.08,247.03,-31.42,4.09)
 strip('gravel',236.64,-43.67,240.37,-38.43,1.67)
 strip('slabs',246.53,-40.66,258.4,-37.01,1.04)
 strip('slabs',256.91,-30.59,260.5,-37.49,1.29)
 const court=axis(255.36,-30.48,-.483)
 for(const [mat,r] of [['slabs',3.92],['drive',1.42],['garden',1.092]])
   patch(mat,[...court(-r,-r),...court(r,-r),...court(r,r),...court(-r,r)])
 patch('garden',[266.25,-36.73,288.57,-30.94,288.16,-24.13,281.56,-26.43,272.17,-28.63,264.26,-31.69])
 strip('slabs',289.78,-30.03,299.52,-27.29,1.07)
 strip('drive',302.45,-26.95,312.56,-21.68,3.26)
 // An den beiden Schulhäusern setzt sich der Plattenbelag bis zum
 // Sandplatz und zum roten Spielfeld fort. Der Laufstreifen bleibt frei.
 strip('slabs',216.42,73.28,252.87,64.09,1.37)
 strip('slabs',216.51,86.16,219.39,104.4,2.02)
 strip('slabs',231.06,105.4,236.31,138.02,1.65)
 strip('gravel',232.84,103.39,251.96,100.34,1.34)
 strip('slabs',300.7,40.47,325.58,47.43,1.51)
 strip('slabs',300.41,40.79,297.61,50.81,1.39)
 strip('slabs',298.14,50.17,322.45,56.97,1.45)
 patch('garden',[302.02,42,324.64,48.27,322.63,56.01,299.78,49.67])
 strip('gravel',305.19,47.72,319.43,51.69,2.61)
 strip('drive',293.86,60.71,296.52,48.87,2.35)
 strip('gravel',272.89,149.71,276.78,176.21,1.23)
 strip('gravel',276.36,176.29,331.11,167.88,1.52)
 strip('slabs',332.46,160.24,357.51,156.79,1.69)
 // Der Brunnen steht im Steinbelag zwischen den beiden Häuserfluchten.
 patch('slabs',[202.2,-150.4,211,-147.2,203.75,-125.55,193.7,-129.27])
 strip('slabs',215.23,-123.44,234.86,-116.25,1.25)
 strip('slabs',175.34,-125.17,200.66,-115.85,1.35)
 // Der obere Waldparkplatz hat keine gemalten Parkfelder. Heller, fast
 // dreieckiger Kies und dunklerer, teilweise bewachsener unterer Streifen.
 patch('gravel',[-363.57,-915.73,-359.48,-916.88,-332.53,-909.88,-331.38,-904.98,-346.77,-895.77,-361.92,-888.85,-362,-896.66])
 patch('drive',[-360.84,-885.98,-328.24,-905.71,-319.72,-906.11,-315.33,-899.21,-354.38,-866.33,-360.64,-866.78])
 patch('garden',[-361.42,-888.46,-345.97,-896.72,-332.46,-905.1,-328.54,-905.13,-342.82,-895.51,-361.59,-884.81])
 patch('garden',[-361.29,-911.23,-352.89,-911.86,-347.18,-913.39,-345.74,-913.07,-345.2,-911.49,-347.75,-910.43,-354.59,-910.36])
 return areas
}

// Sockel mit Geländekontakt auch an den beiden schräg auslaufenden Enden.
// Nur Stützmauern und Zäune sperren den Durchgang, niedrige Ränder nicht.
function edge(model,x,z,X,Z,h,d,fence=false){
 const a=-Math.atan2(Z-z,X-x),len=Math.hypot(X-x,Z-z),n=Math.ceil(len/2.22)
 const {box,rod,rise,block}=site(model,x,z,a)
 for(let i=0;i<n;i++){
   const u=len*i/n,v=len*(i+1)/n,b=rise(u,0),e=rise(v,0)
   const w=Math.hypot(v-u,e-b),tilt=Math.atan2(e-b,v-u)
   box((u+v)/2,(b+e+h-.16)/2,0,w+.012,h+.16,d,stone,37,0,tilt)
   if(h>.3)box((u+v)/2,(b+e)/2+h,0,w,.074,d+.063,0xd4ccbb,37,0,tilt)
   if(fence){
     if(!i)box(u,b+h+.55,0,.058,1.15,.058,iron)
     box(v,e+h+.55,0,.058,1.15,.058,iron)
     for(const y of [.1,.57,1.081])rod([u,b+h+y,0],[v,e+h+y,0],.026,iron)
     for(let j=0;j<4;j++){
       const left=u+(v-u)*j/4,right=u+(v-u)*(j+1)/4
       const lo=b+(e-b)*j/4+h,hi=b+(e-b)*(j+1)/4+h
       rod([left,lo+.1,0],[right,hi+1.08,0],.013,iron)
       rod([left,lo+1.08,0],[right,hi+.1,0],.013,iron)
     }
   }
 }
 if(h>.3||fence)block(len/2,0,len,d)
}
function shrubs(model,x,z,X,Z,n,size,base=0){
 const {kit:k,height}=model
 for(let i=0;i<n;i++){
   const t=(i+.5)/n,m=x+t*(X-x)+.093*Math.cos(i*11),r=z+t*(Z-z)+.13*Math.sin(i*2)
   if(model.ground.occupied(m,r,.1)&&!base)continue
   const y=height(m,r)+base,s=size*(.78+.21*Math.cos(i*2.21))
   k.ell(m,y+s*.286,r,size,s,size*.935,hedge[i%5],32)
   k.ell(m+.14*size,y+s*.58,r-.19*size,size*.64,s*.68,size*.71,hedge[(i+1)%5],32)
 }
}
function beds(model,x,z,n){
 const type=[0x924a34,0x775139,0x926146]
 const a=-.267,at=axis(x,z,a)
 for(let i=0;i<n;i++){
   const {box,block,pt,k}=site(model,...at(0,2.28*i),a)
   const tone=type[i%3]
   box(0,.135,0,3.08,.52,1.39,tone,19)
   box(0,.378,0,2.92,.084,1.25,0x694c36)
   for(const side of [-1,1])box(0,.37,.66*side,3.11,.154,.075,tone)
   if(i%4!==2)for(let j=0;j<5;j++)
     k.ell(...pt((j-2)*.535,.472,.22*Math.cos(j*pi)),.45,.22+(j+i)%3*.088,.49,hedge[(i+j)%5],32)
   block(0,0,3.04,1.37)
 }
}
function forestEdge(model){
 // Zwei am Grünkeil abgelegte Stämme mit runden Stirnseiten und Pfosten.
 const {kit:k,height,ground}=model
 for(const [x,z,X,Z] of [[-359.03,-910.74,-352.79,-911.07],[-352.43,-911.12,-346.91,-912.94]]){
   const low=height(x,z),high=height(X,Z)
   k.wire(x,low+.174,z,X,high+.174,Z,.359,0x72523b,'tube',19)
   const a=-Math.atan2(Z-z,X-x),l=Math.hypot(X-x,Z-z)
   site(model,x,z,a).block(l/2,0,l,.32)
   for(const [m,r,y] of [[x,z,low],[X,Z,high]])
     k.cyl(m,y+.231,r,.097,.638,.097,0x957455,19)
 }
 for(const [x,z] of [[-345.74,-912.81],[-346.1,-911.73]]){
   k.cyl(x,height(x,z)+.369,z,.129,.856,.129,0xd1c4a8)
   ground.post(x,z,.074)
 }
 shrubs(model,-341.23,-897.61,-332.63,-903.33,9,.95)
 shrubs(model,-361.38,-892.12,-363.21,-908.27,16,1.74)
}
export function mitteLife(model){
 const cars=[]
 // Kiesstreifen und runde Buchsbüsche an der Aussenseite der Hofmatt.
 parkingSign(model,-103.64,-117.22,-.14)
 edge(model,-103.19,-116.09,-81.14,-112.87,.104,.149)
 edge(model,-80.97,-112.89,-78.59,-115.31,.108,.151)
 for(const [x,z,s] of [[-101.73,-116.58,.91],[-100.54,-116.4,.73],[-96.88,-115.88,.84],
     [-91.31,-115.09,.58],[-84.2,-114.12,.76],[-81.87,-113.76,.83]]){
   model.kit.ell(x,model.height(x,z)+s*.27,z,s,s*.858,s,s>.75?0x55633a:0x708245,32)
 }
 edge(model,-103.02,-144.31,-102.95,-136.22,.084,.136,true)
 shrubs(model,-102.47,-143.13,-102.96,-137.33,6,.81)
 shrubs(model,-119.81,-138.74,-113.42,-138.59,6,.95)
 // Der Antritt zur Postpassage hat eine niedrige Betonwange mit Geländer.
 edge(model,29.14,-148.29,29.31,-139.45,.415,.249,true)
 edge(model,29.32,-139.46,30.39,-136.5,.475,.251)
 edge(model,41.17,-130.17,63.81,-129.78,.67,.323)
 edge(model,63.81,-129.78,75.07,-129.67,.66,.321)
 shrubs(model,41.16,-130.24,75.11,-129.67,29,1.23,.68)
 parkingSign(model,43.09,-130.71,pi)
 // Vorplätze im Norden. Der Kiesabschluss am Höhenweg folgt der Kurve.
 shrubs(model,322.42,-377.14,345.56,-370.05,12,1.57)
 shrubs(model,346.55,-369.94,355.74,-365.18,8,1.86)
 edge(model,348.57,-357.36,351.32,-353.26,.129,.183,true)
 edge(model,-328.72,-383.34,-324.33,-383.41,.177,.171)
 shrubs(model,-362.74,-375.11,-349.02,-373.33,10,1.61)
 shrubs(model,-327.99,-381.76,-322.86,-378.22,5,1.56)
 shrubs(model,-353.96,-348.25,-330.87,-341.54,16,1.33)
 edge(model,-390.48,-107.25,-388.98,-116.87,.12,.19)
 edge(model,-369.61,-111.93,-362.89,-110.94,.25,.197)
 beds(model,-216.47,-396.08,8)
 beds(model,-193.78,-390.06,7)
 forestEdge(model)
 // Oberdorf 11d. Ein flacher quadratischer Abschluss im Plattenfeld.
 // Die Nutzung der Mitte ist im Bild unklar, als Pflanzfläche angenähert.
 const court=site(model,255.36,-30.48,-.483)
 for(const side of [-1,1]){
   court.box(side*1.263,.087,0,.299,.419,2.833,0x776c56,37)
   court.box(0,.087,side*1.263,2.23,.419,.299,0x776c56,37)
 }
 court.block(0,0,2.79,2.79)
 for(let i=0;i<9;i++){
   const u=i%3*.631-.631,v=Math.floor(i/3)*.631-.631
   court.k.ell(...court.pt(u,court.rise(u,v)+.133,v),.779,.376,.77,hedge[(i*3)%5],32)
 }
 for(const [u,v,a] of [[-3.29,0,pi/2],[.61,3.36,0],[3.36,-.52,pi/2]]){
   const seat=site(model,...court.xy(u,v),court.a+a)
   for(const d of [-.973,.973]){
     const low=seat.rise(d,0)-.151
     seat.box(d,(low+.389)/2,0,.249,.389-low,.434,0x988d7c,37)
   }
   seat.box(0,.447,0,2.64,.148,.49,0xe0d9c6,37)
   seat.block(0,0,2.626,.474)
 }
 shrubs(model,267.43,-31.62,281.94,-26.69,11,1.08)
 // Niedrige Rasenkanten am Hartplatz und die drei einzelnen
 // Reckstangen im Kiesband hinter der Schulanlage.
 edge(model,232.61,104.1,253,100.87,.112,.149)
 edge(model,274.02,165.62,275.64,176.15,.096,.133)
 edge(model,276.18,176.64,331.37,168.29,.088,.15)
 shrubs(model,235.97,102.61,251.91,100.06,11,.93)
 shrubs(model,250.91,64.53,253.4,55.27,7,1.13)
 shrubs(model,302.7,42.97,323.81,48.86,13,.819)
 const bar=site(model,308.42,48.64,-.271)
 for(let i=0;i<4;i++){
   const u=i*2.57,low=bar.rise(u,0),h=1.376+.27*Math.min(2,i)
   bar.k.cyl(...bar.pt(u,low+h/2-.047,0),.121,h+.161,.121,0x476865)
   model.ground.post(...bar.xy(u,0),.092)
   if(i<3)bar.rod([u,low+h-.084,0],[u+2.57,low+h-.084,0],.053,lead)
 }
 // Die Belegung ist sparsam und unabhängig von der Uhrzeit. Wagenachsen
 // werden aus der Tiefe der eigenen Bucht gebildet, auch bei Schrägfeldern.
 function park(x,z,yaw,seed,kind){
   if(vehicle(model,x,z,yaw,seed,kind))cars.push([x,z,yaw,kind])
 }
 for(const [i,slots] of [[0,[0,1,4]],[1,[1]],[2,[0,2,3,5]],[3,[0,5]],[4,[2,4]],
   [6,[1,3,6]],[7,[2,6]],[8,[0,2,5]],[9,[1]],[10,[2,6]],[11,[0,1,3]],[13,[1,10]]]){
   const [[x,z],[X,Z],[A,B],n]=rows[i],p=A-x,q=B-z
   for(const j of slots){
     const t=(j+.5)/n,seed=43*i+7*j
     const direction=(i===1?Math.atan2(z-Z,X-x):-Math.atan2(q,p))
     const yaw=direction+(seed%3?0:pi)+.019*Math.cos(seed)
     const kind=i===0&&j===0?2:[3,0,1,3,0][seed%5]
     park(x+(X-x)*t+p/2,z+(Z-z)*t+q/2,yaw,seed+10,kind)
   }
 }
 // Bereits in roadpaint und markings definierte Felder. Keine zweite
 // Parkplatzfläche über die Ausfahrt oder die Busspur legen.
 for(const [i,[x,z,yaw,kind]] of [
   [-101.35,-119.28,1.421,1],[-96.37,-118.63,-1.72,3],[-88.9,-117.48,1.43,0],
   [-83.98,-116.72,1.442,1],[-95.95,-131.44,1.472,3],[-80.04,-129.25,-1.709,0],
   [-325.24,-202.83,-.158,3],[-316.242,-196.042,2.916,0],[-315.475,-201.075,-.225,1],
   [-380.67,-243.36,-1.537,0],[-422.34,-297.69,1.556,3],[-427.45,-297.92,-1.6,0],
   [-377.39,-427.99,1.322,0],[-370.87,-426.52,1.309,1],[-337.98,-409.94,-.635,3],
   [-329.53,-906.21,-.901,3],[-344.51,-882.71,2.144,1],[-318.43,-893.36,-.973,0],
   [-333.26,-886.94,2.29,3],[-348.42,-873.49,-1.012,0],
   [338.64,-368.97,1.296,3],[360.29,-350.06,-.255,1],[-262.09,-415.31,.02,3],
   [245.3,.29,.069,3],[245.65,5.29,3.21,1],[248.48,42.14,.075,3],
   [248.84,49.42,3.22,1],[232.06,58.93,.066,0],[212.88,90.91,.164,3],
   [213.76,-42.55,-.55,3],[248.01,-36.19,-.47,3]
 ].entries())park(x,z,yaw,i*7+11,kind)
 return cars
}

const plaster=new Map([
 [1441456,0xd5d9cc],[1441542,0xc5b39d],[9010556,0xdfc49e],[502117192,0xd4cbb8],
 [1441527,0xd4cdbe],[1441202,0xe3c4b9],[1441053,0xb0b9b1],[502116969,0x889388]
])
export function mitteHue(id){return plaster.get(id)}

// Das Oberlicht sitzt im selben Rahmen wie die Flügel. Die Höhe richtet
// sich nach der tiefsten Stelle von Sturz, Dach und Dachvorsprung.
function foldingGate({f,box,base,model,id},u,w,colour,maxHeight){
 const y=Math.max(base(u),base(u-w/2),base(u+w/2))+.041
 const ceiling=f.clear(u,w/2+.08),h=Math.min(maxHeight,ceiling-y-.17)
 if(h<1.88)return
 ;(model.worksOpenings??=[]).push({id,ceiling,top:y+h})
 const band=h*.135
 box(u,y+h/2,.066,w,h,.157,0x46383b)
 box(u,y+h-band/2-.067,.159,w-.133,band-.097,.064,0x31454e,3)
 box(u,y+h-band-.066,.177,w-.043,.088,.082,colour)
 box(u,y+h-band/2,.199,.064,band,.056,colour)
 for(let i=-1;i<=1;i+=2){
   const m=u+i*w*.248
   box(m,y+(h-band)/2-.044,.151,w*.491,h-band-.127,.101,colour,6)
   box(m+i*w*.094,y+(h-band)*.487,.203,.024,h-band-.18,.017,0x6a3938)
   box(u+i*.092,y+1.04,.236,.121,.044,.059,iron)
 }
 box(u,y-.093,.115,w+.081,.199,.4,0xcac5bb,37)
}
function windowBay(s,u,y,w,h,n,frame,blind=0){
 const {box,panes}=s
 const height=panes(u,w,y,h,n,glass)
 if(!height)return
 for(const side of [-1,1])box(u+side*(w-.057)/2,y+height/2,.176,.064,height,.071,frame)
 box(u,y+height-.04,.164,w+.07,.096,.156,frame)
 if(blind){
   const drop=Math.min(blind,height-.16)
   box(u,y+height-drop/2-.064,.218,w-.085,drop,.052,0x8a7661,6)
   box(u,y+height-drop-.068,.231,w-.056,.059,.067,frame)
 }
}
function postOffice(s){
 const {f,len,base,panes,box}=s
 if(f.z< -160)return false
 if(f.x>79){
   foldingGate(s,3.49,4.29,wine,2.89)
   panes(9.44,4.64,base(9.44)+1.39,1.03,4)
 }else if(f.x>43){
   const east=f.x>58,n=east?6:4,pitch=len/n
   for(let i=0;i<n;i++){
     const u=pitch*(i+.5)
     foldingGate(s,u,pitch-.372,wine,3.12)
     // Das Gebäude läuft zum niedrigen Ostflügel aus.
     if(!east||i<3)windowBay(s,u,base(u)+4.37,pitch*.68,1.69,3,wine,
         [.57,.93,0,.24][i%4])
   }
   const y=base(len/2)+3.47
   if(f.clear(len/2,len/2-.12)>y+.23)box(len/2,y,.076,len-.13,.078,.142,0xe4d7c1)
 }else if(f.dx>.5&&f.dz>.5){
   const n=f.x<34?3:4
   for(let i=0;i<n;i++){
     const u=(i+.5)*len/n
     windowBay(s,u,base(u)+.62,len/n-.18,2.27,2,lead)
     if(i%2===1)windowBay(s,u,base(u)+4.54,len/n-.45,1.51,2,wine)
   }
 }else return false
 return true
}

function hotel(s){
 const {f,p,k,len:w,base,box}=s
 const m=w/2,y=base(m,.55),green=0x305146
 const yaw=-Math.atan2(f.dz,f.dx)
 // Die Doppelbezeichnung sitzt auf den zwei Brüstungen der roten Loggien.
 // Die bestehende Restaurantfront mit Türen bleibt darunter erhalten.
 for(const [j,title] of ['Hotel Bahnhof','Hôtel de la Gare'].entries()){
   const low=y+3.21+3.07*j
   const h=Math.min(2.98,f.clear(m,2.88)-low-.16)
   if(h<2.09)continue
   box(m,low+h/2,.067,5.82,h,.151,0x6b322c)
   for(let i=0;i<3;i++){
     const u=m+(i-1)*1.89
     box(u,low+h*.58,.162,1.4,h*.694,.093,0x394843,3)
     box(u,low+h*.58,.224,.074,h*.68,.066,green)
   }
   for(const u of [-2.88,-.96,.96,2.88])box(m+u,low+h/2,.265,.159,h,.317,0xb1b8ab)
   box(m,low+.534,.361,5.71,1.131,.254,0xc1c6b7)
   box(m,low+1.1,.391,5.88,.101,.358,0x7d8d84)
   k.sign(title,...p(m,low+.545,.502),4.39,.667,yaw,0xbc9958,0xc1c6b7)
   for(const u of [1.41,3.9,w-3.9,w-1.41]){
     const sill=low+.724
     windowBay(s,u,sill,1.29,1.766,2,0xd9ddcc)
     if(f.clear(u,1.144)<sill+1.98)continue
     for(const side of [-1,1]){
       box(u+side*.894,sill+.858,.109,.421,1.834,.132,green,6)
       box(u+side*.894,sill+.858,.183,.29,1.47,.033,0x26453d,6)
     }
     box(u,sill+1.871,.148,1.582,.123,.29,0xb3b6a4)
   }
 }
 for(const u of [3.37,w-3.44]){
   const low=base(u,1.04)
   box(u,low+.143,1.02,1.49,.391,.47,0x89604a,19)
   for(let i=0;i<4;i++){
     k.ell(...p(u+(i-1.5)*.315,low+.379,1.02),.443,.259,.429,green,32)
     k.ell(...p(u+(i-1.5)*.315,low+.485,1.08),.24,.174,.232,0xaf3c34)
   }
 }
}
function hofmatt(s){
 const {f,len,base,box,k,p}=s
 const y=base(len/2),brown=0x694d42
 if(f.dx>.96&&len>10){
   const mid=len/2
   box(mid,y+1.214,.092,1.63,2.315,.251,brown)
   box(mid,y+1.425,.232,1.411,1.676,.056,glass,3)
   box(mid+.557,y+1.14,.297,.043,.496,.091,stone)
   box(mid,y-.032,.33,2.139,.224,.986,stone,37)
   k.sign('24',...p(mid+1.131,y+1.758,.104),.33,.217,-Math.atan2(f.dz,f.dx),brown,0xdfc49e)
   for(const u of [1.71,4.1,9.28])windowBay(s,u,y+.95,u>8?2.49:1.47,1.41,2,brown,u<2?.61:0)
 }else if(len>4.6){
   const u=len/2
   if(f.dz<-.8&&len>7)windowBay(s,u,y+.91,5.297,1.41,4,brown)
   else if(len>9){
     windowBay(s,2.53,y+1.084,2.2,1.247,2,brown,.54)
     windowBay(s,len-3.09,y+.964,2.796,1.348,3,brown)
   }else windowBay(s,u,y+1.041,len*.55,1.29,2,brown)
 }
 if(len>1.47){
   if(f.dx>.96&&len>10){
     for(const u of [-1,1])box(len/2+u*(len/4+.424),y+.067,.061,len/2-.89,.617,.151,0xb8a589,37)
   }else box(len/2,y+.067,.061,len-.04,.617,.151,0xb8a589,37)
 }
}
function hillside(s){
 const {f,base,box,k,p,door,len}=s
 const cherry=0x923b42
 if(f.dx<-.92&&len>20){
   const u=len/2,y=base(u)
   // Die Bergseite hat nur ein sichtbares Geschoss. Rote Rahmen,
   // kurzes Stahlpodest, kleine Stufen und die Pflanzkiste am Fenster.
   const doorY=door(u,1.22,cherry,.279)
   if(Number.isFinite(doorY)){
     box(u,doorY-.055,.423,1.47,.119,.924,lead,6)
     box(u,doorY-.19,.971,1.47,.115,.314,lead,6)
     for(const t of [-.631,.631])box(u+t,doorY-.25,.774,.065,.4,.117,iron)
   }
   for(const [i,m] of [1.74,4.31,7.3,9.98,15.25,18.14,21.83].entries()){
     const sill=base(m)+.93
     windowBay(s,m,sill,1.937,1.235,2,cherry,i===2?.607:0)
     if(i===1||i===4){
       box(m,sill-.12,.317,1.48,.27,.377,0xa47962)
       for(const d of [-.54,-.19,.18,.53])k.ell(...p(m+d,sill+.02,.348),.456,.32,.463,hedge[i],32)
     }
   }
   const top=Math.min(f.clear(u,u-.14)-.142,y+2.69)
   box(u,top,.091,len-.08,.19,.265,lead)
 }else if(len>5.1){
   const n=Math.max(2,Math.round(len/3.03))
   for(let i=0;i<n;i++){
     const u=(i+.5)*len/n
     if(f.dx>.91&&len>17&&i===1){
       foldingGate(s,u,len/n-.27,cherry,2.84)
       continue
     }
     const sill=base(u)+1.09
     windowBay(s,u,sill,len/n*.724,1.51,i%4===1?3:2,cherry,i===2?.487:0)
     if(f.clear(u,len/n*.379)>sill+3.99)windowBay(s,u,sill+3.13,len/n*.711,1.49,2,cherry)
   }
 }
}
export function mitteHouse(model,id,faces){
 if(!plaster.has(id))return false
 for(const f of faces){
   if(f.len<.25){f.pitch=0;f.floor=0;continue}
   const s={...surface(model,id,f),model,id}
   const {base,len,panes,box}=s
   if(id===1441542){
     if(!postOffice(s))continue
   }else if(id===1441456){
     if(f.dx>-.94||len<14)continue
     hotel(s)
   }else if(id===1441527){
     if(f.dx<.96||f.z< -139||len<8)continue
     if(len>13){
       for(const u of [1.97,5.53,9.06,12.96]){
         if(u===5.53)foldingGate(s,u,3.02,0x796a5e,2.88)
         else windowBay(s,u,base(u)+.847,2.61,1.6,3,iron)
         windowBay(s,u,base(u)+3.96,1.718,1.65,2,iron,u>11?.512:0)
       }
     }else{
       panes(2.85,4.27,base(2.85)+1.19,.82,4)
       foldingGate(s,6.99,2.72,lead,2.29)
     }
   }else if(id===9010556)hofmatt(s)
   else if(id===1441202)hillside(s)
   else if(id===1441053){
     // Die lichte Hülle des Gewächshauses sitzt am vermessenen Baukörper.
     const mid=len/2,low=base(mid)
     if(f.dz<-.88){
       s.door(2.04,1.348,lead)
       panes(4.534,2.96,low+.34,2.52,4,0x8e9f99)
     }else panes(mid,len-.345,low+.311,2.94,Math.round(len/1.04),0x92a49f)
     if(f.dz>=-.88)box(mid,low+1.43,.215,len-.14,.066,.088,lead)
   }else if(id===502116969){
     if(f.dx>.96)for(const u of [1.43,4.19])foldingGate(s,u,2.48,0x6f7967,2.019)
   }else if(len>10)panes(len/2,len-1.21,base(len/2)+1.16,.934,7,0x627378)
   else if(f.dx>.94)foldingGate(s,len/2,len-1.14,0x72685b,2.281)
   f.pitch=0;f.floor=0
 }
 // Bei Mischbauten laufen für die unberührten Seiten die normalen
 // Obergeschosse und die vorhandenen Bahnhofläden weiter.
 return faces.every(f=>!f.pitch)
}

// Hallendächer ab Lochmühleweg. Dachkonturen aus swissBUILDINGS3D,
// Lage der Oberlichter, Aufbauten und Modulreihen aus SWISSIMAGE 2024
// ©swisstopo. Höhen der kleinen Aufbauten und ihre Ausstattung angenähert.
const zinc=0xb7bcb6,bright=0xd9dcd4,steel=0x818a89,iron=0x445059
export const ridgeTone={
 3071716:0x8c8977,9017486:0x948e82,9017487:0x98978a,9017489:0xb7b6a9,
 9017459:0x7e807c,190200846:0x837b65,190630388:0xadafa7,502116493:0x777363
}

// Meter entlang der Traufe, Höhe über Bezugskote und Abstand nach innen.
// Oberlichter und PV-Reihen nur auf einer durchgehenden Dachfläche.
function surface(k,house,height,x,z,dx,dz){
 const yaw=Math.atan2(-dz,dx)
 const c=Math.cos(yaw),s=-Math.sin(yaw)
 const point=(u,y,v)=>[x+u*c+v*s,y,z+u*s-v*c]
 const at=(u,v)=>height(house.roofs,x+u*c+v*s,z+u*s-v*c)
 const box=(u,y,v,w,h,d,t,m=0,tilt=0)=>k.box(...point(u,y,v),w,h,d,t,m,tilt,yaw)
 const cyl=(u,y,v,w,h,t)=>k.cyl(...point(u,y,v),w,h,w,t)
 const base=(u,v,w,d)=>{
   const y=at(u,v)
   if(!Number.isFinite(y))return
   for(const a of [-.5,.5])for(const b of [-.5,.5]){
     if(Math.abs(at(u+a*w,v+b*d)-y)>.067)return
   }
   return y
 }
 function light(u,v,w,d,panes=1,clear=false){
   const y=base(u,v,w+.14,d+.14)
   if(y===undefined)return
   box(u,y+.121,v,w+.16,.337,d+.16,steel)
   box(u,y+.319,v,w+.07,.125,d+.071,bright)
   box(u,y+.393,v,w-.082,.127,d-.082,clear?0x647885:0xe0e3d9,34)
   for(let i=1;i<panes;i++)box(u,y+.443,v+d*(i/panes-.5),w+.053,.104,.072,zinc)
   if(clear)box(u,y+.461,v,.055,.107,d+.07,bright)
 }
 function vent(u,v,diameter,h){
   const y=base(u,v,diameter,diameter)
   if(y===undefined)return
   cyl(u,y+.11,v,diameter*1.16,.319,steel)
   cyl(u,y+.5*h,v,diameter*.81,h,iron)
   cyl(u,y+h-.143,v,diameter,.167,zinc)
   cyl(u,y+h+.058,v,diameter*1.18,.136,bright)
 }
 function panels(left,right,v,d=1.59){
   const u=(left+right)/2,w=right-left
   const y=base(u,v,w,d)
   if(y===undefined)return
   // Durchgängige Tragschienen und ein geneigtes Modulfeld pro Reihe.
   // Die eingesetzten Querprofile markieren die einzelnen Module.
   const pitch=.137
   for(const sign of [-1,1]){
     const h=.223+sign*d*.047
     box(u,y+h/2-.029,v+sign*d*.34,w-.28,h+.083,.088,steel)
   }
   box(u,y+.237,v,w,.083,d,zinc,0,pitch)
   box(u,y+.291,v-.007,w-.067,.047,d-.068,0x263443,0,pitch)
   const n=Math.round(w/1.043)
   for(let i=1;i<n;i++)box(left+i*w/n,y+.301,v-.01,.027,.041,d-.036,0x7b8a95,0,pitch)
 }
 function rail(l,r,v,y){
   const n=Math.ceil((r-l)/1.72)
   for(const h of [.46,1.06])box((l+r)*.5,y+h,v,r-l+.068,.074,.076,iron)
   for(let i=0;i<=n;i++)box(l+(r-l)*i/n,y+.513,v,.067,1.1,.067,steel)
 }
 return {point,at,box,cyl,light,vent,panels,rail}
}

// Silostrasse 12. Fünf Dreiergruppen von flachen Lichtkuppeln. Die
// Dachspitzen sind im Netz vorhanden. Der runde Aufsetzkranz schliesst
// auch an der tiefsten Stelle der vier ungleich geneigten Flächen an.
function domes(k,house,height){
 const {box,vent}=surface(k,house,height,-1301.06,9.6,.5037,.8639)
 const mesh=house.roofs,seen=new Set()
 for(let i=0;i<mesh.length;i+=3){
   const x=mesh[i],y=mesh[i+1],z=mesh[i+2],key=x+'/'+z
   if(y<-.5||seen.has(key))continue
   seen.add(key)
   let low=y
   for(let j=0;j<16;j++){
     const a=j*Math.PI/8
     low=Math.min(low,height(mesh,x+2.684*Math.sin(a),z+2.684*Math.cos(a)))
   }
   if(!Number.isFinite(low))continue
   const u=(x+1301.06)*.5037+(z-9.6)*.8639,v=(x+1301.06)*.8639-(z-9.6)*.5037
   const tone=u>100||u>80&&v<10?0xe3e3dc:u>60&&u<72&&v>30?0x635e55:0xb6a389
   k.cyl(x,(y+low)/2-.07,z,5.35,y-low+.10,5.35,steel)
   k.cyl(x,y-.038,z,5.51,.163,5.51,bright)
   k.ell(x,y-.049,z,5.21,1.476,5.21,tone,34)
 }
 for(const [u,v] of [[54.6,34.5],[51.7,29.5],[55.31,28.9],[54.6,23.9],
                     [55.45,20.5],[54.6,16.6],[51.94,11.8],[54.6,6.89]])vent(u,v,1.014,.68)
 box(50.6,-2.54,21.49,9.65,.146,44.25,0x797a72)
 box(47.61,-2.34,40.37,1.44,.386,2.57,steel)
 box(47.61,-2.109,40.37,1.53,.125,2.64,zinc)
}

// Silostrasse 8. Neben dem Maschinenhaus liegt der Wartungsgang
// längs der Silos. Der schmale Turm trägt zwei Reihen Abluftrohre.
function grainTower(k,house,height){
 const {box,vent,rail}=surface(k,house,height,-1123.25,43.8,.8631,-.5046)
 for(const v of [.21,15.69]){
   box(11.72,24.37,v,27.51,.335,.237,bright)
   rail(-1.65,25.3,v,24.49)
 }
 for(const v of [-.55,12.15]){
   box(41.59,25.31,v,32.24,.344,.24,bright)
   rail(25.91,57.31,v,25.45)
 }
 box(41.47,25.52,5.91,32.26,.701,1.347,steel)
 box(41.47,25.91,5.91,32.42,.119,1.443,zinc)
 rail(25.91,57.31,5.34,25.93)
 rail(25.91,57.31,6.48,25.93)
 for(let i=0;i<11;i++)box(26.73+i*2.974,25.59,5.91,.108,.752,1.421,iron)
 for(const u of [59.85,61.95,64.05])for(const v of [4.54,6.61])vent(u,v,1.031,1.74)
 for(const v of [-.56,12.1]){
   box(61.97,31.48,v,8.33,.394,.177,bright)
   rail(58.04,65.88,v,31.66)
 }
 for(const h of [31.31,32.88]){
   const u=h<32?66.02:16.2
   box(u,h+.184,h<32?5.73:8.1,.196,.469,h<32?12.66:8.84,zinc)
 }
 box(20.51,33.65,8.07,3.29,1.681,2.941,steel)
 box(20.51,34.551,8.07,3.45,.162,3.09,bright)
 for(const v of [6.58,9.56])for(let i=0;i<8;i++)box(20.51,33.21+.142*i,v,2.81,.071,.131,iron)
 vent(23.97,10.4,.993,1.31)
}

// Silostrasse 7. Am tieferen Hallenteil liegt nur das letzte Paar.
function workshop(k,house,height){
 const {light,box}=surface(k,house,height,-1060.46,-62.99,.4664,.8847)
 for(const [i,u] of [3.56,9,13.5,18.5,23.25,27.8].entries()){
   light(u,14.6,1.67,1.67)
   if(i<5)light(u,10.4,1.67,1.67)
   if(i>0&&i<5)light(u,6.3,1.67,1.67)
 }
 for(const v of [18.6,21.8])light(28.4,v,1.55,1.073)
 for(const v of [.18,17.33])box(15.03,-3.857,v,30.18,.272,.212,bright)
}

// Schwende 1. Der westliche Teil ist höher als die mittlere Halle.
// Die Osthalle steht schräg dazu, mit vier grossen weissen Oberlichtern.
function schwende(k,house,height){
 const {box,light,panels,vent}=surface(k,house,height,1514.36,-445.05,.9336,.3585)
 box(23.8,38.588,20,33.05,.079,27.19,0x7d795b)
 for(const v of [6.19,33.84])box(23.8,38.675,v,33.58,.281,.239,bright)
 for(const v of [28.33,24.83,21.33,17.83])panels(10.58,36.87,v)
 for(const v of [14,10.62,7.33])panels(24.48,37.06,v,1.16)
 for(const v of [9.18,11.32])panels(13.1,18.86,v,1.9)
 for(const v of [7.88,12.25,30.54])vent(22.18,v,1.57,1.13)
 for(const u of [44.4,52,59.6,67,74.4]){
   for(const v of [15.17,23.33])light(u,v,3.21,5.37,3,true)
 }
 for(const v of [36.35,33,29.5,9.18,5.67])panels(45.49,83.47,v)
 for(const v of [26.14,22.75,19.36,15.97,12.58])panels(76.93,83.47,v)
 // Die mittleren beiden Lichtbänder bleiben zwischen den PV-Feldern frei.
 for(const u of [97.3,112.8])for(const v of [6.4,23.2])light(u,v,3.33,5.46,3,true)
 for(const v of [36.1,32.65,29.2,18.85,15.4,11.95,1.6,-1.85])panels(v>35?92.12:87.09,119.11,v)
 for(const v of [25.75,22.3,8.5,5.05]){
   panels(87.09,94.92,v)
   panels(99.5,110.42,v)
   panels(115.19,119.11,v)
 }
 const wing=surface(k,house,height,1638.74,-398.70,.883,.471)
 for(const u of [9.43,25.88])for(const v of [6.21,24.51])wing.light(u,v,6.88,2.87,2)
 for(const v of [.16,31.97])wing.box(16.49,45.163,v,32.88,.243,.201,zinc)
}

// Schwende 9. Die hellen Schienen auf dem Dach haben Aussparungen für
// je drei Lichtbänder. Auf der Westseite stehen die Lüftungsaggregate.
function racks(k,house,height){
 const {box,light}=surface(k,house,height,1586.04,-290.85,.8914,.453)
 for(const u of [12.5,29.7])for(const v of [7.5,21.1,41.4])light(u,v,3.54,6.24,3)
 for(const v of [.17,49.35])box(20.5,44.59,v,41.11,.39,.247,zinc)
 for(const u of [.12,40.89])box(u,44.59,24.76,.251,.39,49.04,zinc)
 for(let i=0;i<18;i++){
   const u=3.16+i*2.087
   if(Math.abs(u-12.5)<2.6||Math.abs(u-29.7)<2.6)continue
   const top=u<10?28:46
   const middle=(top+2.56)/2
   for(const side of [-1,1])box(u+side*.668,44.501,middle,.061,.163,top-2.56,steel)
   for(let v=3;v<top;v+=2.09)box(u,44.591,v,1.78,.065,.064,zinc)
 }
 box(21,44.609,28.42,34,.144,.166,bright)
 for(const [u,v] of [[2,37.8],[2,41.35],[2,44.26],[6.5,47.58],[12.81,47.58],[19.36,47.58],
                     [23.57,47.58],[26.01,47.58],[30.15,47.58],[18.46,43.83],[18.46,38.95],[18.46,33.03]]){
   box(u,44.935,v,1.738,1.052,1.19,steel)
   box(u,45.493,v,1.823,.125,1.295,bright)
   for(let i=0;i<5;i++)box(u,44.657+i*.15,v-.593,1.34,.052,.044,iron)
 }
}

// Lochmühleweg 3. Die PV-Sonnenschürze hängt an zwei unterschiedlich
// hohen Dachrändern. Die Konsole greift in den massiven Dachabschluss.
function gardenRoof(k,house,height){
 const {box,light,vent,rail}=surface(k,house,height,-1040.64,-447.54,.9353,.3542)
 for(const [l,r,y] of [[.12,14.11,-11.39],[14.21,31.91,-8.93]]){
   const w=r-l,u=(l+r)/2
   box(u,y-.026,-.609,w,.169,1.637,zinc,0,.172)
   box(u,y+.088,-.621,w-.075,.091,1.504,0x2f414e,0,.172)
   const n=Math.round(w/1.014)
   for(let i=0;i<=n;i++)box(l+(r-l)*i/n,y+.125,-.635,.038,.047,1.57,steel,0,.172)
   for(let i=0;i<n;i+=2)box(l+w*(i+.5)/n,y-.181,-.507,.111,.157,1.275,iron,0,.134)
 }
 for(const [l,r,tint] of [[14.37,17.54,0x8e9057],[17.91,21.11,0x6c8042],[21.44,26.3,0x837956],[26.59,31.86,0x777759]]){
   box((l+r)/2,-8.886,6.39,r-l,.152,12.46,tint,23)
   box(r+.073,-8.784,6.39,.168,.361,12.58,bright)
 }
 for(const v of [.137,12.66])box(23.15,-8.776,v,17.82,.391,.228,bright)
 light(19.71,6.83,1.79,1.92)
 light(10.77,6.94,1.16,2.46)
 vent(6.89,8.71,.88,.91)
 vent(28.86,6.21,.76,.87)
 box(12.22,-8.197,9.67,3.23,1.588,3.46,steel)
 box(12.22,-7.377,9.67,3.35,.132,3.59,bright)
 for(let i=0;i<7;i++)box(12.22,-8.743+.144*i,7.926,2.87,.057,.111,iron)
 rail(2.47,13.98,1.478,-8.93)
 rail(2.47,10.21,12.58,-8.93)
}

// Neuhausstrasse 15. Abgesenkter, begrünter Innenhof mit einem Zugang
// von der höheren Halle aus. Die vier Sonnenschirme sind im Luftbild
// angeordnet wie auf der Terrasse. Bestuhlung und Pflanzen angenähert.
function terrace(k,house,height){
 const {box,cyl,point,light,rail}=surface(k,house,height,-1304.85,219.69,.8532,-.522)
 for(const v of [3.11,6.19,9.25,12.34,15.41,18.55])light(73.92,v,13.55,1.95,1,true)
 for(const v of [.14,9.68])box(5.01,6.64,v,10.02,.264,.199,zinc)
 for(const v of [-.5,31.69])box(73.97,4.095,v,18.23,.297,.221,zinc)
 const y=-.7
 rail(52.56,64.56,27.06,y)
 box(64.719,y+1.191,21.83,.224,2.42,2.41,iron)
 box(64.577,y+1.141,21.83,.104,2.212,2.229,0x496576,34)
 box(64.503,y+1.141,21.83,.084,2.282,.131,steel)
 box(64.492,y+.024,21.83,.62,.136,2.57,zinc)
 for(const [u,v,w,d] of [[54.1,14.22,.58,7.17],[54.1,20.1,.58,3.47],[59.37,18.21,8.27,.47]]){
   box(u,y+.212,v,w,.489,d,0x6d604f)
   const n=Math.floor(Math.max(w,d))
   for(let i=0;i<n;i++){
     const f=(i+.5)/n-.5
     k.ell(...point(u+f*w,y+.679,v+f*d),1.04,1.28,.946,i%3===0?0x456232:0x586932)
   }
 }
 for(const u of [58.26,62.32])for(const v of [14.81,20.47]){
   box(u,y+.077,v,.475,.165,.475,steel)
   cyl(u,y+1.205,v,.071,2.424,iron)
   box(u,y+.741,v,1.14,.083,.88,0x84613d,19)
   box(u,y+2.368,v,1.746,.14,1.622,0xece7d9)
   for(const sign of [-1,1]){
     box(u+sign*.946,y+.222,v,.387,.469,.38,0x596963)
     box(u+sign*1.126,y+.596,v,.061,.419,.38,0x5d6d67)
   }
 }
}

export const ridgeDetails={
 3071716:gardenRoof,9017486:workshop,9017487:grainTower,9017489:domes,
 9017459:terrace,190200846:schwende,190630388:racks
}

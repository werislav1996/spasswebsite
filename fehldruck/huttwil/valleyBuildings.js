// Sichtbare Vorbauten nach SWISSIMAGE 2024 und swissSURFACE3D 2023
// ©swisstopo sowie Einzelobjekten der amtlichen Vermessung © Kanton Bern.
// Wandanfang X, linkes und rechtes Ende, Tiefe, Oberkanten, Geländer.
// Art, Farbe und Stockwerkshöhen sind rekonstruiert.
export const valleyLoggias={
 // Kurze Lauben unter der Traufe an der Weierhausstrasse
 1440905:[[1110.19,.11,4.51,.82,[34.49],'holz']],
 1440911:[[1149.23,.12,6.44,.91,[33.29],'eisen']],
 1440912:[[1179.06,4.92,11.95,.86,[31.52],'holz']],
 1440914:[[1188.63,4.91,11.96,.85,[31.14],'holz']],
 // Gartenseiten der Fiechtenstrasse 7b, 7a und 7d unter dem Schleppdach
 3071691:[[-771.64,4.95,7.46,3.12,[-4.99],'glas']],
 3071690:[[-776.03,4.74,7.58,3.10,[-4.96],'glas']],
 3071693:[[-792.15,4.95,7.43,3.11,[-5.03],'glas']],
 // Das Terrassendach des Anbaus an Nr. 21a ist Teil des Gebäudenetzes.
 3071757:[[-984.49,5.04,10.79,5.14,[-9.42],'dach']],
 // Ibachstrasse. Die weissen Südbalkone beginnen an den beiden
 // Hausecken und wechseln auf den gegenüberliegenden Giebel bei Nr. 16.
 1440954:[[1181.11,.88,4.54,1.47,[31.55,34.49],'eisen'],
          [1181.11,6.22,10.06,1.49,[31.55,34.49],'eisen']],
 1440947:[[1193.29,.49,4.21,1.48,[31.55,34.49],'eisen'],
          [1193.29,7.23,11.78,1.54,[31.55,34.49],'eisen']],
 1440986:[[1157.16,.97,4.88,1.87,[32.13],'glas'],
          [1157.16,8.99,13.06,1.87,[32.13],'glas'],
          [1157.16,17.07,20.87,1.87,[32.13],'glas']],
 1440987:[[1199.74,2.23,6.21,1.41,[31.81,34.73],'eisen'],
          [1199.74,7.94,11.84,1.42,[31.81,34.73],'eisen']],
 1440948:[[1213.09,.79,4.75,1.47,[31.81,34.73],'eisen'],
          [1213.09,6.18,10.84,1.48,[31.81,34.73],'eisen']],
 1440949:[[1218.07,2.59,6.39,1.36,[31.39,34.31],'eisen'],
          [1218.07,8.44,12.07,1.38,[31.39,34.31],'eisen']],
 1440955:[[1231.22,.57,4.61,1.36,[31.39,34.31],'eisen'],
          [1231.22,6.09,10.66,1.38,[31.39,34.31],'eisen']],
 1440978:[[1230.99,.10,3.89,1.99,[28.84],'holz']],
 1440956:[[1262.93,.26,4.65,1.00,[28.32,30.91,33.53],'holz']],
 1440957:[[1277.02,.11,4.63,.98,[27.14,29.75,32.33],'holz']],
 1440958:[[1292.51,.11,4.64,.97,[26.21,28.84,31.48],'holz']],
 // Feldstrasse 3 bis 10b und Ringstrasse 17
 1441396:[[-832.12,3.61,6.23,1.12,[-6.15],'holz']],
 1441397:[[-819.70,2.53,5.74,1.47,[-5.78],'holz']],
 1441398:[[-813.25,.95,3.52,1.54,[-5.78],'eisen']],
 1441401:[[-848.08,.10,2.68,2.79,[-4.89],'glas']],
 1441402:[[-865.07,.10,2.71,2.76,[-4.92],'glas']],
 1441373:[[-1078.95,.12,4.01,1.18,[-17.94,-14.96],'eisen'],
          [-1066.98,.12,4.03,1.18,[-17.94,-14.96],'eisen']]
}

// Gärtnerei Fiechtenstrasse 5a–e. Die fünf Gewächshäuser teilen sich
// Wandabschnitte. Die Aussenhaut endet jeweils an der nächsten Glasrinne.
export const glasshouses=new Map([
 [191389615,0xb2c2c9],[502117059,0xc7cecc],[502117058,0xa4adaa],
 [502117057,0x718885],[502117056,0x94acae]
])
const aluminium=0xd2d4c8
export function greenhouseWall(s,id){
 const {f,box,at,clear,free}=s
 const n=Math.max(1,Math.round(f.len/1.29)),step=f.len/n
 const colours=[0x6b8982,0x63817d,0x869fa3,0x728f91,0x79988a]
 const gateX={191389615:-707.89,502117059:-745.56,502117058:-734.73,
              502117057:-736.31,502117056:-732.49}
 const split=Math.abs(f.x-gateX[id])<.035?
   (id===502117058||id===502117059?Math.floor(n/2):n-1):-5
 // Bei 5d reicht die freie Wand zwischen Anbau und Ecke nur für
 // eine einzelne Tür. Ihr Griff sitzt auf der Seite zum Anschluss.
 const single=id===502117057
 let leaves=0
 for(let i=0;i<n;i++){
   const u=(i+.5)*step,r=step*.5
   if(!free(u,.29,.103))continue
   const gate=i===split||!single&&i===split-1
   const ground=at(u,.17),top=clear(u,r-.008)-.028
   const foot=Math.max(ground,at(u-r+.03,.17),at(u+r-.03,.17))+(gate?.06:.36)
   const h=top-foot,mid=(foot+top)*.5
   if(h<.51||!Number.isFinite(h))continue
   box(u,(foot+ground-.18)*.5,.057,step,foot-ground+.18,.169,0x8f9281,37)
   box(u,mid,.044,step-.005,h,.128,gate?0x425759:aluminium)
   box(u,mid,.126,step-.079,h-.092,.048,colours[(id+i*3)%5],34)
   box(u,foot+h*.672,.167,step-.038,.047,.047,aluminium)
   box(u-r+.031,mid,.165,.054,h,.064,aluminium)
   if(gate&&h>1.87){
     leaves++
     box(u,foot+.201,.17,step-.045,.327,.053,0x50736c)
     box(u+(i===split?-1:1)*(r-.124),foot+1.06,.208,.039,.33,.084,0x323e38)
   }
 }
 if(leaves===(single?1:2)){
   const u=step*(split+(single?.5:0))
   return [u,at(u,.17),single?step:2*step]
 }
}

// Weierhaus 43c und 52a. Nur in der Giebelmitte passt eine Tür
// unter die Dachschräge. Die kurzen Bretter folgen der Kontur.
export function shedWall(s){
 const {f,at,clear,box}=s
 const n=Math.ceil(f.len/.237),step=f.len/n
 for(let i=0;i<n;i++){
   const u=(i+.5)*step,low=at(u,.18)-.13,high=clear(u,step*.49)-.045
   if(high-low>.25)box(u,(low+high)/2,.058,step-.009,high-low,.141,i%3?0x875838:0x794d37,19)
 }
 const u=f.len/2,w=1.88,y=at(u,.235),h=Math.min(2.45,clear(u,w/2+.133)-y-.184)
 if(h<2.01)return
 box(u,y+h/2,.154,w+.213,h+.177,.165,0x493b2d)
 for(const side of [-1,1]){
   const m=u+side*w/4
   box(m,y+h/2,.242,w/2-.024,h,.106,0xa07050,19)
   for(const q of [.18,.8])box(m,y+h*q,.316,w/2-.04,.093,.054,0x674933)
   box(u+side*.104,y+1.04,.34,.044,.237,.089,0x363938)
 }
 return [u,y,w]
}

// Die Länge der Sparren folgt direkt aus dem Schnitt zwischen dem
// Profilraster und den einzelnen Dachflächen aus swissBUILDINGS3D.
// Ein Steg endet dadurch auch zwischen den versetzten Giebeln genau
// am First oder in der Kehle. Die Neigung bleibt pro Dreieck erhalten.
export function greenhouseRoof(kit,{roofs,id}){
 const x0=roofs[0],z0=roofs[2],along=id===502117059
 const t=along ? .982 : .187, s=along ? -.187 : .982
 const rails=new Set()
 function beam(a,b,wide){
   const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z
   const l=Math.hypot(dx,dz)
   if(l<.066)return
   kit.box((a.x+b.x)/2,(a.y+b.y)/2+.039,(a.z+b.z)/2,
     wide?.126:.058,wide?.114:.069,Math.hypot(l,dy)+.026,
     wide?0x657678:aluminium,0,-Math.atan2(dy,l),Math.atan2(dx,dz))
 }
 for(let i=0;i<roofs.length;i+=9){
   const p=[i,i+3,i+6].map(n=>{
     const x=roofs[n],y=roofs[n+1],z=roofs[n+2]
     return {x,y,z,u:((x-x0)*t+(z-z0)*s)/1.293,v:((x-x0)*s-(z-z0)*t)/1.837}
   })
   const [a,b,c]=p
   if(Math.abs((b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x))<.001)continue
   for(let j=0;j<3;j++){
     const v=p[j],w=p[(j+1)%3]
     if(Math.abs(w.y-v.y)>.041||Math.abs(v.u-w.u)<1.68)continue
     const key=[v.x,v.z,w.x,w.z].sort((x,y)=>x-y).join(',')
     if(!rails.has(key)){beam(v,w,true);rails.add(key)}
   }
   for(const axis of ['u','v']){
     const first=Math.ceil(Math.min(a[axis],b[axis],c[axis]))
     const end=Math.max(a[axis],b[axis],c[axis])
     for(let k=first;k<end;k++){
       const pts=[]
       for(let j=0;j<3;j++){
         const v=p[j],w=p[(j+1)%3]
         if((v[axis]<=k)===(w[axis]<=k))continue
         const f=(k-v[axis])/(w[axis]-v[axis])
         pts.push({x:v.x+f*(w.x-v.x),y:v.y+f*(w.y-v.y),z:v.z+f*(w.z-v.z)})
       }
       if(pts.length===2)beam(pts[0],pts[1],false)
     }
   }
 }
}

// Im Register liegen einige Eingänge auf gemeinsamen Trennwänden,
// unter niedrigen Anbauten oder neben dem Haus. Wir nehmen in diesen
// Fällen einen freien Zugang an einer Hof- oder Strassenseite des
// zugehörigen Gebäudes. Der dritte Wert ist die nötige Toleranz für
// die Hausnummer in Metern und gilt nur an diesem Eingang.
export const valleyDoors={
 // Anlieferung der Gärtnerei, nur an den frei zugänglichen Toren
 502117059:[-748.02,-208.77,5.6],502117057:[-745.63,-228.09,5.65],
 502116515:[1032.02,-1663.63,7.4],502116507:[1355.78,-1745.94,8.95],
 1440911:[1146.85,-476.57,6.1], // Weierhausstrasse 11
 1441990:[1302.72,-95.07], // Industriestrasse 3
 // Ibachstrasse
 1440947:[1197,-321.42,6.2],1440983:[1201.74,-440.07,6.1],
 1440948:[1216.85,-352.72,6.2],1440981:[1209.38,-458.49,5.2],
 1440979:[1227.93,-498.73,4.7],1440955:[1234.54,-387.74,6.2],
 1440977:[1235.80,-519.30,4.5],1440975:[1248.89,-550.09,6.4],
 1440956:[1254.92,-429.14,7],1440974:[1270.42,-569.03],
 1440957:[1266.34,-455.43,5.1],1440958:[1284.59,-509.14,7],
 1440959:[1308.98,-557.79,8.5],
 // Brückenstrasse
 502117137:[1354.77,-402.47,5.5],3071676:[1354.18,-399.02,10.1],
 9052593:[1422.63,-454.07],160015103:[1412.36,-489.67],
 // Hubweg, Roggenweg
 1441376:[-957.34,-347.17],1441375:[-949.85,-348.55],
 1441345:[-927.09,-375.68,2.9],1441424:[-936.77,-74.82],
 1441422:[-908.03,-87.83,2.62],191777470:[-897.99,-130.95,3.2],
 // Weierhaus, Kornstrasse, Ringstrasse
 502116521:[1655.33,-1435.09],502116516:[1055.33,-1637.11,3.15],
 1440994:[1342.80,-1774.32,4.1],1441370:[-1000.63,-329.55,6.7],
 1441297:[-1068.41,-357.91],1441380:[-1053.17,-397.36]
}

// Gewerbequartier. Die Hofachsen folgen den vermessenen Gebäudekanten.
// Parkreihen an der Kammernwaldstrasse nach SWISSIMAGE 2024. Beim
// später fertiggestellten Holzbau ist die Einteilung rekonstruiert.
function frame(x,z,a,b){
 const l=Math.hypot(a,b),dx=a/l,dz=b/l
 return (u,v)=>[x+u*dx-v*dz,z+u*dz+v*dx]
}

const kam=frame(1399.78,5.62,17.02,10.59)
const west=frame(1364.75,-13.8,17.01,10.59)
export const bio=frame(1358.19,138.38,24.87,15.83)

export function paintYards({parking,weiss}){
 parking(kam(21.1,3.2),kam(21.1,49.1),kam(26.2,3.2),18,weiss,'teeth')
 parking(kam(2.1,-.83),kam(17.7,-.83),kam(2.1,-5.88),6,weiss,'teeth')
 parking(west(1.2,-.74),west(14.2,-.74),west(1.2,-5.75),5,weiss,'teeth')
 parking(bio(5.34,-10.1),bio(16.48,-10.1),bio(5.34,-14.98),4,weiss,'corners')
 parking(bio(19.71,-10.1),bio(32.16,-10.1),bio(19.71,-14.98),5,weiss,'corners')
}

export function worksGround(){
 function area(at,pts,surface='slabs',type='yard'){
   return {type,surface,rings:[pts.flatMap(([u,v])=>at(u,v))]}
 }
 return [
   {type:'yard',surface:'slabs',rings:[[-1035.3,-17.35,-1027.26,-18.06,-1024.96,-11.94,-1032.42,-9.29]]},
   {type:'yard',surface:'gravel',rings:[[1321,-1779,1334,-1777,1338,-1770,1341,-1757,1335,-1750,1324,-1755,1318,-1764]]},
   {type:'yard',surface:'slabs',rings:[[1325,-1775,1330.8,-1774.5,1328.85,-1760.76,1323.49,-1761.11]]},
   area(kam,[[-10,-7],[22,-7],[27,-2],[27,53],[-10,53]]),
   area(west,[[-.5,-6.5],[25,-6.5],[25,21],[-.5,21]]),
   area(bio,[[4.5,-15.4],[33.21,-15.4],[33.21,.8],[4.5,.8]]),
   area(bio,[[17.21,-20.15],[18.81,-20.15],[18.81,-15],[17.21,-15]]),
   area(bio,[[4.7,-18.82],[17,-19.36],[17,-15.31],[4.7,-15.31]],'garden','garden'),
   area(bio,[[19,-19.46],[33,-20.16],[33,-15.31],[19,-15.31]],'garden','garden'),
   area(bio,[[-21.7,-16.64],[-15.7,-16.66],[-13.44,-13.3],[-12.61,-8.84],
     [-13.57,-5.68],[-17.7,-3.66],[-21.88,-4.29]],'garden','garden'),
   area(bio,[[20.32,24],[30,23.9],[31.67,30.6],[26,41.25],[20.32,47.64]],'garden','garden'),
   ...[1.4,11.36,21.32,31.28,41.24,51.2].map(v=>area(bio,
     [[-22.42,v],[-17.7,v],[-17.7,v+1.25],[-22.42,v+1.25]],'garden','garden'))
 ]
}

// Im Höhenraster fällt der Rand des Kieshofs in Weierhaus unter den
// runden Silos schlagartig ab. Die Betonsockel auf das Niveau der
// östlichen Zufahrt stellen, das Wiesengefälle westlich davon erhalten.
// Vor den Ladentüren den Höhenunterschied auf dem Vorplatz auslaufen lassen.
export function worksGrade(edits,cover){
 function grade(x,z,l,t,fall,point){
   for(let a=x;a<=l;a++)for(let v=z;v<=t;v++){
     const [dist,target]=point(a,v)
     const weight=Math.min(1,1-dist/fall)
     if(weight<=0||['walk','road','rail','water'].includes(cover(a,v)))continue
     edits.set(a*8192+v,{a,b:v,target,weight})
   }
 }
 grade(1319,-1782,1340,-1754,4.25,(x,z)=>[
   Math.max(1324-x,x-1335,-1775-z,z+1760),31.86-.037*(x-1327)-.024*(z+1768)
 ])
 grade(1324,118,1402,184,8,(x,z)=>{
   const u=(x-1358.19)*.8436+(z-138.38)*.537
   const v=(z-138.38)*.8436-(x-1358.19)*.537
   return [Math.max(-u-14,u-34,-v-5,v-24),39.07+.012*(u-14.74)+.009*v]
 })
 pondGround(edits)
}

// Mulden, Parkinseln und Gehölzstreifen nach der Aufsicht der
// fertiggestellten Anlage. Der Wasserstand ist eine Sommerannahme.
const basins=[[-17.39,-10.93,2.29,3.15,38.21],[24.54,34.16,2.39,3.39,39.14]]
function pondGround(edits){
 for(const [u,v,w,d,y] of basins){
   const [x,z]=bio(u,v)
   for(let a=Math.floor(x-7);a<x+7;a++)for(let b=Math.floor(z-7);b<z+7;b++){
     const i=((a-x)*.8436+(b-z)*.537)/w,j=((b-z)*.8436-(a-x)*.537)/d
     const r=Math.hypot(i,j)
     if(r>1.94)continue
     const edge=Math.min(1,Math.max(0,(r-.79)*1.88))
     const before=edits.get(a*8192+b)
     const weight=Math.min(1,(1.94-r)*1.99)
     const target=y-.36+.62*edge
     if(before?.weight===1&&weight<1)
       edits.set(a*8192+b,{a,b,weight:1,target:before.target*(1-weight)+target*weight})
     else edits.set(a*8192+b,{a,b,target,weight})
   }
 }
}

export function pondGardens({kit:k,ground,height,THREE:T,material,root}){
 const iron=0x4d5654
 for(const [u,v,w,d,y] of basins){
   const [x,z]=bio(u,v)
   const xyz=[],edge=[]
   for(let j=0;j<32;j++){
     const a=j*Math.PI/16,r=1.16+Math.sin(3*a)*.058
     const q=(s)=>bio(u+w*Math.cos(a)*s,v+d*Math.sin(a)*s)
     const [X,Z]=q(r)
     edge.push([X,Z])
     const [l,t]=q(r+.087)
     if(j%3===0)k.ell(l,height(l,t)+.053,t,.49,.31,.56,j%2?0x928a76:0xafa58e,37)
     else for(let i=0;i<3;i++){
       const m=l+Math.sin(i*2.1)*.138,n=t+Math.cos(i*2.1)*.17
       const b=height(m,n),h=.36+.094*((i+j)%5)
       k.wire(m,b-.21,n,m+.17*Math.cos(j+i),b+h,n+.116*Math.sin(j),.049,i%2?0x7d9140:0x5d7229)
     }
   }
   for(let j=0;j<edge.length;j++){
     const [a,b]=edge[j],[c,e]=edge[(j+1)%edge.length]
     xyz.push(x,y,z,c,y,e,a,y,b)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   g.computeVertexNormals()
   const pool=new T.Mesh(g,material(0x396760,46))
   pool.name='Huttwil · Retentionsmulde'
   root.add(pool)
   ground.block(edge.flat())
 }
 for(const u of [5.9,8.1,10.6,12.8,15.1,20.4,23.8,26.6,29.1,31.9]){
   const [x,z]=bio(u,-16.46)
   const h=height(x,z)
   for(let j=0;j<5;j++){
     const X=x+Math.cos(j*1.29)*.599,Z=z+Math.sin(j*1.29)*.606
     const y=height(X,Z)
     k.ell(X,y+.223,Z,.74,.54,.617,j%2?0x6f883e:0x506732,32)
     k.ell(X,y+.451,Z,.314,.19,.24,j%2?0xc45c3b:0xe7d389)
   }
   if(u===10.6||u===26.6){
     k.cyl(x,h+1.34,z,.114,2.75,.114,0x735439)
     for(let i=0;i<4;i++)k.ell(x+.48*Math.cos(i*1.88),h+2.66+.34*i,z+.49*Math.sin(i*1.88),1.52,2.25,1.68,i%2?0x658544:0x476d38,32)
     ground.post(x,z,.192)
   }
 }
 // Rundholz entlang der äusseren Kante der Entwässerungsmulde.
 let previous
 for(let j=0;j<=36;j++){
   const a=j*Math.PI/18,[x,z]=bio(-17.39+3.67*Math.cos(a),-10.93+4.88*Math.sin(a))
   const h=height(x,z)+.58+.080*Math.sin(j*5.31)
   const tip=[x,h,z]
   if(previous)k.wire(...previous,...tip,.028,iron)
   if(j<36){
     k.cyl(x,h-.24,z,.088,.824,.088,0x94704a,19)
     ground.post(x,z,.123)
   }
   previous=tip
 }
}

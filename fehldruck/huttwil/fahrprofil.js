// Kurze Abschnitte, an denen die Böschung im Höhenraster bis in die
// Strassenachse läuft. Mittelpunkt, Tangente und halbe Länge in Metern.
// Am Widisberg liegt zusätzlich eine Senke von zwei Metern in der Achse.
const stellen=[
 [269.31,-494.96,.249,-.968,6], // Thomasbodenstrasse
 [300.94,-689.79,.909,-.417,3.4],
 [308.05,-693.63,.841,-.541,1.8],
 [323.27,-718.87,.216,-.976,1.9],
 [248.4,-415.19,-.994,-.112,3.8], // Höhenweg
 [93.66,-469.5,.293,-.956,9.1,'gerade'], // Floraweg
 [246.97,-437.38,-.991,-.136,3.1,'einmündung'], // Alpenstrasse
 [-1.43,-527.33,-.944,.33,1.8],
 [-12.79,-457.71,-.964,-.266,1.6], // Mühlerain
 [-8.27,-519.8,-.976,-.22,4.6,'einmündung'], // Fluhstrasse
 [-303.25,-552.88,-.723,.69,1.8], // Bubenbergstrasse
 [1132.78,-2063.6,.038,-.999,1.8], // Ettishäusern
 [867.65,-78.05,.667,-.745,1.6,'einmündung'], // Rainweg
 [-1058.94,-738.51,.24,.971,1.6], // Alte Rohrbachstrasse
 [-640.21,-873.89,-.923,.386,3.1], // Thülboden
 [1502.64,-1524.29,-.86,-.511,4.4], // Weierhaus
 [-1410.84,-706.45,.223,-.975,2.1], // Häbernbadstrasse
 [-1878.39,-723.56,.268,-.963,5.8,'gerade'], // Widisberg
 [-1707.07,351.29,-.427,.904,1.8], // Huttwilwald
 [-1662.3,531.67,.561,.828,3.9]
]
const fade=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
export function fahrprofil(edits,height,cover){
 if(!cover)return
 for(const [x,z,dx,dz,L,art] of stellen){
   const at=u=>height(x+u*dx,z+u*dz)
   const start=at(-L),end=at(L)
   const r=Math.ceil(L+5)
   for(let a=Math.floor(x)-r;a<=x+r;a++)for(let b=Math.floor(z)-r;b<=z+r;b++){
     const u=(a-x)*dx+(b-z)*dz,v=(b-z)*dx-(a-x)*dz
     const w=fade(1+(L-Math.abs(u))/3)*fade((3.4-Math.abs(v))/1.9)
     if(!w)continue
     const type=cover(a,b)
     if(type==='water'||type==='rail'||type==='platform'||type==='island')continue
     const key=a*8192+b,change=edits.get(key),old=height(a,b)
     const y=change?old+change.weight*(change.target-old):old
     // Das Längsprofil beibehalten, an der Senke und am steilen Floraweg die
     // Fahrbahnenden verbinden. Seitlich zurück in die Böschung blenden.
     const axis=art==='gerade'?start+(end-start)*(.5+u/(2*L)):(at(u-1.6)+2*at(u)+at(u+1.6))*.25
     // Einmündungen mit steilem Querverkehr brauchen einen längeren
     // Übergang, damit der Abzweig keine zweite Kante erhält.
     const quer=art==='einmündung'
     const grade=axis-.022*Math.abs(v)
     const blend=quer?.52:1
     edits.set(key,{a,b,target:y+(grade-y)*w*blend,weight:1})
   }
 }
}

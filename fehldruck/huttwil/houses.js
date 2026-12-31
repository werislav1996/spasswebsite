import {hangdach} from './tscharandi.js'
import {zentrumsfluegel} from './zentrumsfluegel.js'
import {mauerfuss} from './gebrauch.js'
import {hallenhof} from './hallenhof.js'
import {schopftor} from './schopftore.js'
import {entwurf} from './baustoffe.js'
import {haus,farbe} from './ausfallstrassen.js'
import {bernHouse,bernHue} from './bernstrasse.js'
import {dorfHaus,dorfTon} from './schwarzenbach.js'
import {luzernHaus,luzernTon} from './luzernstrasse.js'
import {luzernOstHaus,luzernOstTon} from './luzernost.js'
import {bahnhofOstTon} from './bahnhofost.js'
import {tankHouse,tankHue} from './tankstellen.js'
import {westHouse,westHue as marktWestHue} from './westplaetze.js'
import {mitteHouse,mitteHue} from './mitteplaetze.js'
import {ostHouse,ostHue} from './ostplaetze.js'
import {friedhofHouse,friedhofHue} from './friedhofweg.js'
import {bathHouse} from './badi.js'
import {marketHouse,marketID} from './hofmatt.js'
import {westHomes,westHue} from './silostrasse.js'
import {glasshouses} from './valleyBuildings.js'
import {estate,estateHue} from './werkhallen.js'
import {friloHouse} from './frilopark.js'
import {outbuilding} from './outbuilding.js'
import {headroom,windowTable} from './openings.js'
import {hofseiten} from './hofdetails.js'
import {thickenRoof} from './eaves.js'
import {flowerRoofs} from './flowerRoofs.js'
import {terraceHouse} from './terraceHouses.js'
import {dressQuarter,quarterType,quarterPaint} from './quarterfronts.js'
import {surveyRoof} from './roofsurvey.js'
import {homepoints} from './homepoints.js'
import {matchingShop,shopsByHouse} from './shops.js'
import {dressHome,finishHomes,dressShopHouse,hofBalkone} from './homes.js'
import {fronts,dress,dressShops,dressed,streetLights} from './fronts.js'
import {roofDetails,roofColour} from './roofs.js'
// Die Originaldreiecke bleiben erhalten. Nur die Fensterachsen werden aus
// den kollinearen Strecken der Umrisse und der Traufhöhe berechnet.
const wallTones=[0xebdbb8,0xe1d1b3,0xcbab87,0xe4d8bf,0xd8b090,0xe6cf9b,0xdedbc6,0xb9bda7,0xd7c9b5]
const roofTones=[0x995b42,0x8b5140,0x6e4a39,0xa56147,0x834b34,0x735245,0x744338]
const church=191069470,station=191613311
const special = new Set([church,station])
// Begrünte Attikadächer nach SWISSIMAGE 2024. Die tieferen
// horizontalen Flächen derselben Baukörper sind Sitzplätze.
const plantedTops=new Set([
 191133195,191133350,191133351,191133352,191133353, // Mühleweg
 190620629,190620631, // Eriswilstrasse
 191271151, // Dornackerweg
 190619461,190619463 // Sonneggstrasse
])
const color=(n,t)=>[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255,t]

function sides(ring,height){
 const pts=[]
 for(let i=0;i<ring.length;i+=2)pts.push([ring[i],ring[i+1]])
 for(let i=pts.length-1;i>=0&&pts.length>3;--i){
   const [x,z]=pts[i],[l,t]=pts[(i+pts.length-1)%pts.length],[u,v]=pts[(i+1)%pts.length]
   if(Math.abs((x-l)*(v-t)-(z-t)*(u-l))<.035*Math.hypot(u-l,v-t))pts.splice(i,1)
 }
 return pts.map(([x,z],i)=>{
   const [r,b]=pts[(i+1)%pts.length]
   const len=Math.hypot(r-x,b-z)||1,dx=(r-x)/len,dz=(b-z)/len
   const midX=(x+r)/2,midZ=(z+b)/2
   return {x,z,midX,midZ,dx,dz,len,h:height(midX,midZ)}
 })
}
function nearest(x,z,sides){
 let best=Infinity,face
 for(const f of sides){
   const u=Math.min(f.len,Math.max(0,(x-f.x)*f.dx+(z-f.z)*f.dz))
   const dist=(f.x+f.dx*u-x)**2+(f.z+f.dz*u-z)**2
   if(dist<best){best=dist;face=f}
 }
 return face
}
export function drawHouses(model){
 const {THREE,root,material,buildings,height}=model
 roofDetails(model)
 flowerRoofs(model)
 streetLights(model)
 const cells=new Map(),windows=windowTable(THREE)
 model.windowStats=windows.stats
 model.fassaden={haeuser:[],fenster:[],tore:[],bauteile:[]}
 for(const {id,walls,roofs,rings,surveyId,infill} of buildings){
   if(friloHouse(model,id))continue
   if(terraceHouse(model,id,rings))continue
   const key=Math.floor(roofs[0]/128)*1024+Math.floor(roofs[2]/128)
   if(!cells.has(key))cells.set(key,{xyz:[],color:[],panels:[],treatment:[]})
   const b=cells.get(key)
   const faces=rings.flatMap(r=>sides(r,height))
   const custom=fronts(id)
   dressShops(model,id)
   if(custom)for(const front of custom)dress(model,front)
   let low=Infinity,high=-Infinity
   for(let j=1;j<roofs.length;j+=3){low=Math.min(low,roofs[j]);high=Math.max(high,roofs[j])}
   const flat=high-low<.88
   const seed=Math.abs(Math.imul(id,1597334677))
   // Hauptgebäude mit Adresspunkt und Läden behalten immer eine Wohn-
   // oder Geschäftsfassade. Für Nebengebäude die Spannweite mit einbeziehen.
   const primary=!!(homepoints[id]||shopsByHouse.has(id)||custom||special.has(id))
   const longest=faces.reduce((max,f)=>Math.max(max,f.len),0)
   const type=quarterType(id)??(!primary&&(flat||longest>23||longest<10)?4:flat?3:seed%4)
   const spacing=[2.78,3.17,2.63,3.39,4.85][type]+((seed>>5)%7-3)*.079
   const farmTone=id===192088709||id===192088708?0xd0cbb9:id===191776774?0x866b50:undefined
   const ortston=id===marketID?0xd5d5ce:farbe(id)??luzernTon(id)??luzernOstTon(id)??bernHue(id)??dorfTon(id)??westHue(id)??tankHue(id)??marktWestHue(id)??bahnhofOstTon(id)??mitteHue(id)??ostHue(id)??estateHue(id)??friedhofHue(id)??farmTone??(id===church?0xf5ecd4:id===station?0xb3755a:custom?.[0].tint??quarterPaint(id))
   const materialwahl=ortston==null?entwurf(model,{id,rings},faces,flat,surveyRoof(surveyId??id)):null
   if(materialwahl)model.fassaden.haeuser.push({id,...materialwahl})
   const plaster=ortston??materialwahl?.ton??(flat?[0xd3cbbd,0xb0b3a2,0xbcae9c,0xd9d7c6,0xada8a0][seed%5]:wallTones[seed%wallTones.length])
   const top=(id===191946375?0xadb3b7:id===191982542?0xaba499:undefined)??roofColour(id)??surveyRoof(surveyId??id)??(infill&&!flat?[0x54515a,0x5b5758,0x404651][seed%3]:flat?0x736e64:roofTones[seed%roofTones.length])
   const colors=color(plaster,id===station?33:30),tiles=color(top,glasshouses.has(id)||id===9017489||id===191946375||id===191982542?0:31)
   thickenRoof(b,roofs,tiles,id)
   if(id===1441970)hangdach(model,roofs)
   const canopy=color(0x65707a,6), brick=color(0xaf7359,33),green=color(0x748259,23)
   const planted=plantedTops.has(id)
   const slabs=planted?color(0xb9aa93,39):null
   // Die Traufe der eigenen Wand bestimmt die Anzahl Geschosse. Ein
   // tiefer Anbau darf die Fenster sämtlicher anderer Fassaden nicht löschen.
   const wallFaces=[]
   for(let i=0;i<walls.length;i+=9){
     const f=nearest((walls[i]+walls[i+3]+walls[i+6])/3,(walls[i+2]+walls[i+5]+walls[i+8])/3,faces)
     wallFaces.push(f)
     if(f)f.top=Math.max(f.top??-Infinity,walls[i+1],walls[i+4],walls[i+7])
   }
   for(const f of faces){
     f.ausbau=materialwahl
     f.clear=headroom(f,walls,roofs)
     f.treatment=type*1024+1+((seed+Math.round(177*f.dx+271*f.dz))&1021)
     // An der Westwand der Remise liegen drei Gleise und die passenden
     // Hallentore aus bahnanlagen.js. Das Fensterband endet an der Ecke.
     if(dressed(custom,f)||(id===502117183&&f.midX< -266&&f.dz>.99)){
       f.pitch=0;f.floor=0
       continue
     }
     const sample=t=>height(f.x+t*f.dx-.26*f.dz,f.z+t*f.dz+.26*f.dx)
     f.h=Math.max(f.h,sample(.24),sample(f.len-.24),sample(.5*f.len))
     // Bei gezeichnetem Schaufenster beginnt das Fensterraster erst im 1. Stock.
     const shop=matchingShop(id,f)
     if(shop)f.h+=shop.height??3.08
     const h=(f.top??low)-f.h
     f.pitch=h>2.2&&f.len>1.7&&!special.has(id)?f.len/Math.max(1,Math.round(f.len/spacing)):0
     f.floor=Math.max(2.6,Math.min(3.75,h/Math.max(1,Math.round(h/3.14))))
   }
   // Nur die tatsächlich ersetzten Fronten der inneren Luzernstrasse
   // ausblenden. Auf der Rückseite bleiben die Loggien am Haus.
   luzernHaus(model,id,faces)
   if(haus(model,id,faces,roofs,dressQuarter)||bernHouse(model,id,faces)||dorfHaus(model,id,faces,roofs)||luzernOstHaus(model,id,faces)){
     hofBalkone(model,id,faces,walls)
   }else if(!bathHouse(model,id,faces)&&!marketHouse(model,id,faces)&&!westHomes(model,id,faces)&&!estate(model,id,faces)&&
      !tankHouse(model,id,faces)&&!westHouse(model,id,faces)&&!mitteHouse(model,id,faces)&&!ostHouse(model,id,faces)&&!friedhofHouse(model,id,faces)){
     if(infill==='shed')outbuilding(model,id,faces)
     else if(!custom&&!special.has(id)){
       const individual=dressQuarter(model,id,faces,walls)
       if(materialwahl?.neben&&!primary&&!individual)
         schopftor(model,id,faces,walls,roofs,materialwahl)
       if(faces.some(f=>f.luzern))hofBalkone(model,id,faces,walls)
       else dressHome(model,id,faces,individual)
       dressShopHouse(model,id,faces)
     }
   }
   if(id===191751391)zentrumsfluegel(model,faces,roofs)
   hallenhof(model,id,faces)
   for(const f of faces)f.offset=windows.record(f)
   if(!custom&&!special.has(id)&&!shopsByHouse.has(id))hofseiten(model,id,faces)
   for(let i=0;i<walls.length;i+=9){
     const f=wallFaces[i/9]
     for(let j=i;j<i+9;j+=3){
       const x=walls[j],y=walls[j+1],z=walls[j+2]
       b.xyz.push(x,y,z)
       b.color.push(...colors)
       b.treatment.push((f?.treatment??0)+(materialwahl?.art??0)*8192,f?.offset??0)
       if(f)b.panels.push((x-f.x)*f.dx+(z-f.z)*f.dz+(f.shift??0),y-f.h,f.pitch,f.floor)
       else b.panels.push(0,0,0,0)
     }
   }
   for(let i=0;i<roofs.length;i+=9){
     // Das TLM vereinfacht den Zwiebelhelm der Kirche zu einer Pyramide.
     // Die Originaldaten bleiben im Paket, hier ersetzt ihn das Detailmodell.
     const ridge=Math.max(roofs[i+1],roofs[i+4],roofs[i+7])
     if(id===church&&ridge>40)continue
     let finish=id===station?(ridge<3?canopy:Math.min(roofs[i+1],roofs[i+4],roofs[i+7])>12.39?green:brick):id===-9842944?canopy:tiles
     if(planted){
       const rise=ridge-Math.min(roofs[i+1],roofs[i+4],roofs[i+7])
       if(rise<.086)finish=ridge>high-.22?green:slabs
       else finish=colors
     }
     for(let j=i;j<i+9;j+=3){
       b.xyz.push(roofs[j],roofs[j+1],roofs[j+2])
       b.color.push(...finish)
       b.treatment.push(.5,.5)
       b.panels.push(0,0,0,0)
     }
   }
 }
 finishHomes(model)
 const groups=[],shell=material(0xffffff,30)
 windows.bind(shell)
 for(const data of cells.values()){
   const g=new THREE.BufferGeometry()
   for(const [name,array,count] of [['position',data.xyz,3],['panel',data.panels,4],['pigment',data.color,4],['treatment',data.treatment,2]])
     g.setAttribute(name,new THREE.Float32BufferAttribute(array,count))
   mauerfuss(THREE,g,height)
   g.computeVertexNormals()
   g.computeBoundingSphere()
   const mesh=new THREE.Mesh(g,shell)
   mesh.name='Huttwil · Häuser'
   mesh.layers.enable(2)
   root.add(mesh)
   groups.push(mesh)
 }
 return (x,z)=>{
   for(const m of groups){
     const {center:p,radius}=m.geometry.boundingSphere
     m.visible=(x-p.x)**2+(z-p.z)**2<(radius+1200)**2
   }
 }
}

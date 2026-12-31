import {hausgarten} from '../huttwil/hausgarten.js'
import {strassenleben} from '../huttwil/strassenleben.js'
import {rueckweg} from '../huttwil/rueckweg.js'
import {vorplatzautos} from '../huttwil/vorplatzautos.js'
import {grundstuecke} from '../huttwil/grundstuecke.js'
import {sichtweite} from '../huttwil/sichtweite.js'
import {strassenrand} from '../huttwil/strassenrand.js'
import {uferleben} from '../huttwil/uferleben.js'
import {westPunkt,westUnten,westDeck,westSohle} from '../huttwil/puwest.js'
import {amLift,liftFahrt} from '../huttwil/westlift.js'
import {hofdetails} from '../huttwil/hofdetails.js'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import './swiss-three.mjs'
import {bahnhofwege} from '../huttwil/bahnhofweg.js'
import {puPunkt} from '../huttwil/puost.js'
import {plateRange} from '../huttwil/numberplates.js'
import {rib,hof} from '../huttwil/plaetze.js'
import {treeForm,treeGeometry} from '../huttwil/trees.js'
import {waterways} from '../huttwil/water.js'
import {thickenRoof,roofLimit} from '../huttwil/eaves.js'
import {headroom,windowTable} from '../huttwil/openings.js'
import {loadTerrain,terrainStep} from '../huttwil/terrain.js'
import {decodeBuildings,loadBuildings} from '../huttwil/buildings.js'
import {loadWays,sidewalks,roadSeams} from '../huttwil/ways.js'
import {zugang} from '../huttwil/pfade.js'
import {contains,places,ground} from '../huttwil/ground.js'
import {athletics} from '../huttwil/sportsground.js'
import {gardenSeats} from '../huttwil/courts.js'
import {landings,surveyRoof} from '../huttwil/roofsurvey.js'
import {homepoints} from '../huttwil/homepoints.js'
import {quarterType} from '../huttwil/quarterfronts.js'
import {streets,streetSigns,homeVisits} from '../huttwil/streets.js'
import {addWalls,drawGardens,prepareGardens} from '../huttwil/gardens.js'
import {paneMode} from '../huttwil/windowstyles.js'
import {drawMarkings,parkingSurfaces} from '../huttwil/markings.js'
import {churchPoint,hotelPoint} from '../huttwil/sidewalks.js'
import {fronts} from '../huttwil/fronts.js'
import {entrances} from '../huttwil/entrances.js'
import {shops,panes,matchingShop} from '../huttwil/shops.js'
import {visits,approach,streetView} from '../huttwil/shopwalk.js'
const {druckbogen}=await import('../druckbogen.js')
const {landmarks}=await import('../huttwil/landmarks.js')
const {streetLife}=await import('../huttwil/streetlife.js')
const {drawHouses}=await import('../huttwil/houses.js')

// Dieselben komprimierten Karten wie im Browser, ohne Netz und ohne GPU.
const fetchBefore=globalThis.fetch
globalThis.fetch=async url=>new Response(await readFile(url))
const [{height},buildings,ways]=await Promise.all([loadTerrain(),loadBuildings(),loadWays()])
globalThis.fetch=fetchBefore
assert.throws(()=>decodeBuildings(new ArrayBuffer(8)),/beschädigt/)
assert.equal(buildings.length,3072)
assert.equal(buildings.filter(b=>!b.rings.length).length,54)
assert.equal(ways.areas.length,2321)
assert.equal(ways.tracks.length,68)
{
 const seams=roadSeams(ways.areas)
 const joins=[]
 let count=0
 for(const [r,cuts] of seams)for(const i of cuts){
   const j=(i+r.length-2)%r.length
   if([r[i],r[j]].includes(215.47)&&[r[i],r[j]].includes(212.02))
     joins.push((r[i+1]+r[j+1])/2)
   count++
 }
 assert.deepEqual(joins,[76.13,76.13],'Asphalt an der Einfahrt Oberdorf')
 // Der Abbiegestreifen bei Fredy teilt 31 Randsegmente mit der Strasse.
 const median=ways.areas.find(a=>a.type==='road'&&a.rings.length===1&&contains(a.rings[0],1369.5,-286.8))
 assert(median)
 assert.equal(seams.get(median.rings[0]).size,31)
 assert.equal(count,852)
}
const labels=JSON.parse(await readFile(new URL('../huttwil/data/labels.json',import.meta.url)))
assert.equal(new Set(labels.map(l=>l[0])).size,90)
for(const street of ['Bahnhofstrasse','Marktgasse'])assert(labels.some(l=>l[0]===street))
assert.equal(terrainStep(-343,-215,-400,-400),1)
assert.equal(terrainStep(-3000,2300,-3000,2200),4)
assert.equal(terrainStep(992,-845,800,-1000),1)
assert.equal(buildings.filter(b=>b.infill==='home').length,24)
assert.equal(buildings.filter(b=>b.infill==='shed').length,74)
assert.equal(terrainStep(1300,140,1200,0),1)
assert.equal(terrainStep(770,-1710,600,-1800),1)
assert.equal(terrainStep(-1612,-1245,-1800,-1400),1)
assert.equal(terrainStep(-2239,512,-2400,400),1)
assert.equal(terrainStep(-1968,1705,-2000,1600),1)
for(const id of [1441322,1441479]){
 assert(!buildings.some(b=>b.id===id),'Rückbau noch sichtbar '+id)
 assert(!ways.land.addresses.has(id)&&!homepoints[id])
}
assert.equal(buildings.filter(b=>b.project).length,3)
for(const x of [-2400,-1200,200,1200,1800])for(let z=-2400;z<=1800;z+=4)
 assert(Math.abs(height(x-.001,z)-height(x+.001,z))<.01,'Naht am Geländerand')
for(const z of [-1400,-1000,800,1800])for(let x=-2400;x<=1800;x+=4)
 assert(Math.abs(height(x,z-.001)-height(x,z+.001))<.01,'Naht am Geländerand')

// Die realen Fassaden, Stützen, Bänke, Autos und der Brunnen werden mitgebaut.
const pen=new Proxy({measureText:t=>({width:t.length*24})},{get:(o,k)=>o[k]??(()=>pen)})
globalThis.document={createElement:()=>({getContext:()=>pen})}
const root=new THREE.Group(),kit=druckbogen(root,()=>'')
const paths=sidewalks(ways,height)
const floor=ground(buildings,paths.height,paths.passable)
const model={ways,root,kit,ground:floor,material:()=>new THREE.MeshBasicMaterial(),height:paths.height,buildings,THREE}
model.trees=JSON.parse(await readFile(new URL('../huttwil/data/trees.json',import.meta.url)))
paths.draw(model)
const hydro=waterways(model)
uferleben(model)
assert(!floor.valid(-157.7,-361),'Bach im Westen')
assert(floor.valid(-159.4,-362),'Fussgängersteg im Westen')
const basins=ways.water.filter(a=>a.water.top!==undefined)
assert.equal(basins.length,84)
assert.equal(hydro.features.length,basins.length)
assert.equal(ways.water.filter(a=>a.water.kind==='pool').length,27)
assert.equal(ways.water.filter(a=>a.water.kind==='bath').length,3)
for(const [i,{water:w,rings:[r]}] of basins.entries()){
 const mesh=hydro.features[i].geometry.getAttribute('position')
 assert(mesh.count>0&&Number.isFinite(w.top))
 for(let j=0;j<mesh.count;j++)assert(Math.abs(mesh.getY(j)-w.top)<.001)
 if(w.kind!=='pool')continue
 const [l,t,u,v]=w.bounds,x=(l+u)/2,z=(t+v)/2
 assert(contains(r,x,z)&&floor.occupied(x,z)&&hydro.near(x,z))
 assert(w.top>paths.base(x,z),'Gelände durchdringt den Pool '+x+' '+z)
}
for(const {water:w} of ways.water)
 if(w.kind==='stream'||w.kind==='rill')assert(Math.abs(Math.hypot(w.dx,w.dz)-1)<.001)
{
 // Unter dem fallenden Dach passen auf der hohen Seite drei vollständige
 // Fenster, auf der tiefen nur eines. Keine halbe Reihe im Giebel.
 const f={x:0,z:0,dx:1,dz:0,len:6,h:0,pitch:2,floor:3,treatment:1}
 const walls=[0,0,0,6,0,0,6,3.6,0,0,0,0,6,3.6,0,0,12,0]
 const roof=[0,12,-1,0,12,1,6,3.6,1,0,12,-1,6,3.6,-1,6,3.6,1]
 f.clear=headroom(f,walls,roof)
 assert(f.clear(5,.94)<3.59&&f.clear(1,.94)>8.8)
 const batch={xyz:[],color:[],panels:[],treatment:[]}
 thickenRoof(batch,roof,[.5,.3,.2,31],1)
 // Zwei Dreiecke unten und vier Blenden. Keine Blende auf der Diagonale.
 assert.equal(batch.xyz.length,10*9)
 assert.equal(batch.color.length,30*4)
 assert.equal(batch.treatment.length,30*2)
 const thickness=7.8-roofLimit(roof,3,0)
 assert(thickness>.13&&thickness<.23)
 assert.equal(roofLimit(roof,3,2),Infinity)
 const table=windowTable(THREE)
 table.record(f)
 assert.equal(table.stats.open,6)
}
drawHouses(model)
console.log('Fensterachsen',model.windowStats)
assert(model.windowStats.shortened>100&&model.windowStats.open>8000)
drawMarkings(model)
{
 // Zifferblatt und Träger müssen auf beiden Seiten der Perronuhr sitzen.
 const markers=new Map(),dials=[],bodies=[]
 const clockKit={...kit,
   stamp(name,...args){
     const uv=kit.stamp(name,...args)
     if(name==='Perronuhr'||name==='Turmuhr')markers.set(uv,name)
     return uv
   },
   cyl(x,y,z,w,h,d,...args){
     if(Math.abs(w-.902)<.001&&Math.abs(h-.168)<.001&&w===d)bodies.push({x,y,z})
     kit.cyl(x,y,z,w,h,d,...args)
   },
   poster(uv,x,y,z,w,h,yaw,...args){
     if(markers.has(uv))dials.push({name:markers.get(uv),x,y,z,yaw})
     kit.poster(uv,x,y,z,w,h,yaw,...args)
   }}
 landmarks({...model,kit:clockKit})
 assert.equal(dials.filter(q=>q.name==='Turmuhr').length,4)
 assert.equal(bodies.length,8)
 for(const {x,y,z} of bodies){
   const pair=dials.filter(d=>d.name==='Perronuhr'&&Math.hypot(x-d.x,y-d.y,z-d.z)<.14)
   assert.equal(pair.length,2)
   assert(Math.cos(pair[0].yaw-pair[1].yaw)<-.999)
   assert(Math.hypot(pair[0].x-pair[1].x,pair[0].z-pair[1].z)>.185)
 }
}
streetLife(model)
const stones=model.oberdorf.filter(b=>b.seat)
assert.equal(stones.length,12)
assert(new Set(stones.map(b=>b.h)).size>=6)
for(const {x,z} of stones){
 assert(Math.abs(x-251.31-.0757*(z+8.5))<.01)
 assert(floor.occupied(x,z))
}
for(let x=218;x<=222;x+=.5)for(let z=64;z<=76;z+=.5)
 assert(floor.valid(x,z),'Einfahrt Oberdorfparkplatz '+x+' '+z)
athletics(model)
const wallCount=addWalls(model)
const seats=gardenSeats(model)
const edges=prepareGardens(model)
hofdetails(model)
assert.equal(ways.land.tiles.length,29)
assert.equal(Object.keys(homepoints).length,1304)
assert.equal(Object.values(homepoints).flat().length,1311*2)
assert(buildings.filter(b=>surveyRoof(b.id)!==undefined).length>2450)
assert(buildings.filter(b=>quarterType(b.id)!==undefined).length>=244)
assert.equal(ways.land.addresses.size,1412)
assert.equal([...ways.land.addresses.values()].flat().length,1419)
assert.deepEqual([...floor.garages.values()].map(a=>a.length),[3,9,8])
for(const row of floor.garages.values())for(const {y,top,door} of row){
 assert(door>=2.07&&top-y-door>.32,'Sturz vor der Gartendecke am Eichenweg')
}
assert.equal(model.frilo.length,3)
for(const {id,loggias,deck,terraces,clear} of model.frilo){
 assert(loggias===12&&terraces===2&&deck>.2&&clear>.22)
 const e=ways.land.addresses.get(id)[0]
 assert(model.numbers.has(e))
 const {x,z,dx,dz}=model.numbers.get(e)
 for(let d=.64;d<=5.5;d+=.2){
   const X=x-d*dz,Z=z+d*dx
   assert(floor.valid(X,Z),'Eingang Friloweg '+e.nr)
   assert(Math.abs(paths.height(X,Z)-paths.height(X+dz*.2,Z-dx*.2))<.19)
 }
}
// Die beiden rekonstruierten Senken gehören zum Betriebsgelände und
// ändern die Zahl der amtlichen Gewässerkonturen nicht.
const retention=root.children.filter(m=>m.name==='Huttwil · Retentionsmulde')
assert.equal(retention.length,2)
for(const pond of retention){
 const pos=pond.geometry.attributes.position
 const [x,y,z]=pos.array
 assert(floor.occupied(x,z,.28)&&paths.height(x,z)<y-.1)
 for(let i=1;i<pos.count;i++)assert.equal(pos.getY(i),y)
}
assert.equal(model.poolDecks.length,9)
assert(model.poolDecks.every(b=>b.panels>=4&&b.items.length))
assert.equal(model.poolDecks.filter(b=>b.items.includes('Schiebehaube')).length,4)
const homeViews=homeVisits(model)
assert.equal(homeViews.size,80)
assert(model.numbers.size>=790)
const destinations=[...homeViews.values()].flat()
assert(destinations.length>=971)
for(const [street,numbers] of [
 ['Langenthalstrasse',['3','5','11','13','13a','15','17','19','21','21a','23','25','27','29','29a','31','33','35','39','39b','41','47','49','51','51a','51c','53a']],
 ['Eriswilstrasse',['6','7','9a','9b','10a','10c','11','14','16','18','20','22','33','35','37a','37b','39','40','41','43','44','46','48a','48b','48c','48d','48m','49','52','58','60','62','80','88a','90']]
])for(const nr of numbers)assert(homeViews.get(street).some(v=>v.nr===nr),street+' '+nr)
for(const nr of [46,68,74,77,80])
 assert(destinations.some(e=>e.name==='Bernstrasse '+nr),'Hausziel und Eingang '+nr)
for(const name of ['Hohlenstrasse 4b','Höhenweg 6','Langenthalstrasse 17','Rüttistaldenstrasse 24',
                   'Dählenweg 3','Dählenweg 10','Dählenweg 14a','Dählenweg 14b','Dählenweg 16a','Dählenweg 16b',
                   'Eichenweg 3','Eichenweg 5','Eichenweg 7','Friloweg 7','Friloweg 9','Friloweg 11','Ahornweg 4','Ahornweg 5'])
 assert(destinations.some(e=>e.name===name),name)
// Auch nach dem Setzen der Geländer, Büsche und Stützmauern vom
// Vorplatz bis vor die Tür und wieder zurück gehen.
for(const [nr,x,z,X,Z] of [
 [33,652.087,71.573,654.293,69.599],[35,666.755,88.541,669.186,86.369],
 ['37a',684.083,107.129,686.976,104.574],[40,714.48,155.614,706.687,161.655],
 [43,725.4,155.832,729.424,152.602],[46,755.251,241.208,753.072,242.189],
 ['48a',758.09,301.685,755.68,301.715],['48c',757.765,282.876,755.431,282.905],
 [49,766.399,260.867,768.056,260.765],[52,757.388,356.765,745.619,357.857],
 [58,748.39,433.826,742.612,431.29],[60,731.511,468.025,725.178,464.685],
 [62,717.745,491.452,713.738,489.172],[80,363.923,1193.89,353.479,1194.483],
 ['88a',303.467,2220.681,300.812,2220.654],[90,313.76,2310.369,310.125,2311.25]
]){
 const name='Eriswilstrasse '+nr,p={x,z}
 assert(floor.valid(x,z)&&floor.valid(X,Z),name)
 floor.walk(p,X-x,Z-z)
 assert(Math.hypot(p.x-X,p.z-Z)<.01,'Zugang '+name)
 floor.walk(p,x-X,z-Z)
 assert(Math.hypot(p.x-x,p.z-z)<.01,'Rückweg '+name)
}
assert.equal(destinations.length,new Set(destinations.map(q=>q.name)).size)
for(const {site:{x,z,yaw,pitch},name} of destinations)
 assert(floor.valid(x,z)&&Number.isFinite(x+z+yaw+pitch),name)
for(const n of ['Mühleweg 13a','Mühleweg 13b','Mühleweg 13c','Pappelweg 16']){
 const {site}=destinations.find(v=>v.name===n)
 assert(!ways.land.shrubs.some(([x,z,h])=>h>=12&&Math.hypot(site.x-x/4,site.z-z/4)<1.2),n)
}
for(const [e,{x,z,id}] of model.numbers){
 assert(ways.land.addresses.get(id).includes(e))
 assert(Math.hypot(e.x-x,e.z-z)<plateRange(id))
}
for(const [street,nr] of [['Allmendstrasse','22'],['Mühleweg','9'],['Floraweg','5']])
 assert(ways.aprons.some(p=>p.street===street&&p.nr===nr))
{
 const {x,z,dx,dz}=destinations.find(v=>v.name==='Floraweg 5').axis
 const at=(u,v)=>[x+dx*u-dz*v,z+dz*u+dx*v]
 for(let v=.45;v<6;v+=.25){
   assert.equal(ways.cover(...at(0,v)),'yard')
   assert(floor.valid(...at(0,v)),'Zugang Floraweg 5')
   if(v<3.8)assert(Math.abs(paths.height(...at(-.52,v))-paths.height(...at(.52,v)))<.12)
 }
}
assert(model.porches.length>120)
for(const p of model.porches){
 assert.equal(ways.cover(p.x,p.z),'garden')
 assert(floor.occupied(p.x,p.z,.12))
}
console.log('Huttwil · '+destinations.length+' Hausziele, '+model.porches.length+' seitliche Gartendetails')
for(const id of [191984125,191984126,191984127,191984128])
 assert(seats.some(p=>p.id===id),'Sitzplatz am Dählenweg '+id)
assert(seats.length>=90)
for(const {x,z,id} of seats){
 assert.equal(ways.cover(x,z),'patio','Sitzplatz auf befestigter Fläche '+id)
 assert(floor.occupied(x,z,.07),'Tisch und Stühle ohne Kollision '+id)
}
assert(edges.reduce((sum,e)=>sum+e.len,0)>25000)
for(const {x,z,dx,dz,len} of edges)
 assert.equal(ways.cover(x+dx*len/2-dz*.19,z+dz*len/2+dx*.19),'garden')
// Ringstrasse 2. Zwischen den Zufahrten muss die Stützmauer ohne die
// früheren Aussetzer an den Teilstückgrenzen durchgehen.
for(let i=1;i<40;i++){
 const x=-1006.66-2.71*i/40+.173,z=-242.59-5.69*i/40-.083
 assert(floor.occupied(x,z,.035),'Lücke in der Stützmauer Ringstrasse 2 bei '+i)
}
const decks=new Set()
console.log('Balkone',model.balconies.length,'an',new Set(model.balconies.map(b=>b.id)).size,'Gebäuden')
// Der Vorsprung der Luzernstrasse 44 ist ein bodentiefer verglaster
// Erker. Die vorherige Deutung als offener Balkon würde ihn durchschneiden.
const deckHouses=new Set(model.balconies.map(b=>b.id))
assert(!deckHouses.has(1441135))
assert(floor.occupied(787.31,-152.32,.04),'Erker an der Nr. 44')
assert(floor.valid(787.02,-153.86),'Zugang vor dem Erker')
assert(model.balconies.length>=133&&deckHouses.size>=84)
for(const id of [1441482,1441444,1441757])assert(deckHouses.has(id),'Hofbalkon '+id)
for(const {id,x,z,w,d,clear,y,door} of model.balconies){
 const key=[x,z,y].join('/')
 assert(!decks.has(key),'Doppelte Balkonplatte '+id)
 decks.add(key)
 assert(landings.get(id).some(([X,Z,,,width,depth])=>X===x&&Z===z&&w<=width&&d===depth))
 assert(clear>=2.42&&door.y===y&&door.h>=2.01&&door.lintel>.105,'Höhe Balkon und Tür '+id)
 assert(Math.abs(door.offset)+door.w/2<=w/2-.15,'Tür zu nahe am Geländer '+id)
}
// Die einzeln vermessenen Lauben und Terrassen erhalten keine zweite Platte.
for(const id of [1441584,1441588,1441596,1441682,1441673,1441679,1441721,1441722,1441739,1441718]){
 assert(quarterType(id)!==undefined&&!landings.has(id))
}
console.log('Gartenränder',edges.length,Math.round(edges.reduce((sum,e)=>sum+e.len,0)),'m')
console.log('Huttwil · '+seats.length+' Gartensitzplätze, '+model.balconies.length+' Balkonplatten')
const guide=streets(ways,floor,paths.height)
const signs=streetSigns(model,guide.list)
const geraete=strassenrand(model)
grundstuecke(model)
const privat=vorplatzautos(model,homeViews)
strassenleben(model,guide,homeViews)
hausgarten(model,guide,homeViews)
assert(privat.length>=45)
for(const {site,axis,name} of destinations){
 assert(floor.valid(site.x,site.z),'Hausansicht blockiert '+name)
 for(const {x,z} of privat){
   const a=site.x-axis.x,b=site.z-axis.z
   const t=Math.max(0,Math.min(1,((x-axis.x)*a+(z-axis.z)*b)/(a*a+b*b||1)))
   assert(Math.hypot(axis.x+a*t-x,axis.z+b*t-z)>3.3,'Zugang verdeckt '+name)
 }
}
console.log('Huttwil ·',privat.length,'Autos auf Hausvorplätzen,',destinations.length,'Hausansichten frei')
assert(geraete.length>190&&geraete.length<330)
for(const {x,z,ring} of geraete){
 assert(ring.every(([u,v])=>ways.cover(u,v)==='garden'))
 assert(floor.occupied(x,z)&&!model.footEdge(x,z,.53))
}
console.log('Gartenrand',geraete.filter(g=>g.kasten).length,'Verteilkästen,',geraete.filter(g=>!g.kasten).length,'Hydranten')
assert(!signs.some(p=>p.name==='Dornackerweg'))
assert(signs.filter(p=>p.gate&&Math.hypot(p.gate.x-p.x,p.gate.z-p.z)<15).length>=80)
assert.equal(places.length,128)
assert.equal(places.filter(p=>p.trail).length,8)
assert.equal(places.filter(p=>p.passage).length,16)
{
 // Alle Abschnitte des Bahnhofwegs bis zum Spielplatz. Die Rampe
 // endet auf der unteren Ebene, die Treppen verbinden beide Ebenen.
 function durchgang(line,tief=false){
   const [x,z]=line[0],visitor={x,z,unten:tief&&westUnten(x,z)}
   assert(floor.valid(x,z,visitor.unten))
   let h=floor.stand(visitor)
   for(let i=1;i<line.length;i++){
     const [l,t]=line[i-1],[r,b]=line[i],n=Math.ceil(Math.hypot(r-l,b-t)/.095)
     for(let j=1;j<=n;j++){
       const u=l+(r-l)*j/n,v=t+(b-t)*j/n
       floor.walk(visitor,u-visitor.x,v-visitor.z)
       const y=floor.stand(visitor)
       assert(Math.abs(h-y)<.18,'Kante am Bahnhof '+[u,v,h,y])
       assert(Math.hypot(visitor.x-u,visitor.z-v)<.001,'Versperrte Verbindung '+[u,v])
       h=y
     }
   }
 }
 assert.equal(bahnhofwege.length,10)
 let distance=0
 for(const route of bahnhofwege){
   durchgang(route.line,route.tief)
   durchgang(route.line.toReversed(),route.tief)
   distance+=route.distance
 }
 assert(Math.abs(distance-839.52)<.1)
 // Am Hausperron war der Streifen zwischen Gleis 1 und der PU-Platte
 // bis zur Tunnelsohle offen. Auch beide Anschlüsse überqueren.
 for(const d of [11.59,12.02,12.72]){
   const line=[westPunkt(-18,d),westPunkt(9,d)]
   durchgang(line)
   durchgang(line.toReversed())
   for(let i=-72;i<=36;i++){
     const p=westPunkt(i/4,d)
     assert.equal(ways.cover(...p),'paved')
     assert.equal(paths.height(...p),westDeck,'Hausperron bei '+p)
   }
 }
 for(const d of [-.23,0,.23])for(const path of [
   [[-17,16.17],[0,16.17],[0,0],[15,0],[15,2.22],[123,2.22]],
   [[-42,0],[0,0],[0,16.17],[-16,16.17]],
   [[-42,2.22],[0,2.22],[0,-2.22],[16,-2.22],[16,2.22]]
 ]){
   const line=path.map(([u,v])=>westPunkt(u+d,v+d))
   durchgang(line)
   durchgang(line.toReversed())
 }
 const [x,z]=westPunkt(0,.04)
 assert.equal(floor.stand({x,z}),westDeck)
 assert.equal(floor.stand({x,z,unten:true}),westSohle)
 assert(!floor.valid(...westPunkt(.946,.132)))
 assert(floor.valid(...westPunkt(.946,.132),true))
 const lift=places.find(p=>p.name==='Lift')
 assert(amLift(lift))
 for(const unten of [true,false]){
   const anfang={...lift,unten}
   let prev=liftFahrt(anfang,0)
   for(let i=1;i<=650;i++){
     const shot=liftFahrt(anfang,i*.01)
     assert(Math.abs(prev.y-shot.y)<.033)
     assert(!(shot.low&&shot.high))
     if(Math.abs(shot.y-prev.y)>.0001)assert(!shot.low&&!shot.high)
     prev=shot
   }
   assert(prev.fertig&&prev.unten!==unten&&amLift(prev))
   assert(floor.valid(prev.x,prev.z,prev.unten))
   assert.equal(floor.stand(prev),prev.y)
 }
 // Seitlich der Mittellinien müssen die Schultern an den Handläufen
 // vorbeikommen. In der Kurve auch das Ende der langen Mauer umrunden.
 for(const d of [-.28,.28])for(const stations of [
   [[-28,25],[-28,22],[0,22],[0,-23]],
   [[-44,19.55],[-17,19.55],[-17,20.6],[43.55,20.6],[43.55,24.5],[-28,24.5]],
   [[-48,7.67],[0,7.67],[0,21],[44,21]]
 ]){
   const line=stations.map(([u,v])=>puPunkt(u+d,v+d))
   durchgang(line)
   durchgang(line.toReversed())
 }
 for(const p of [[2.38,13],[-3.84,8.72],[32,23.15],[-23,20.84]])
   assert(floor.occupied(...puPunkt(...p)),'Fehlende Wange '+p)
 console.log('Bahnhof ·',bahnhofwege.length,'Wege,',distance.toFixed(1),'m in beiden Richtungen')
}
{
 // Einschliesslich aller Zäune, Mauern und Bahnübergänge der Spielwelt.
 // Die Mittellinien aus den vermessenen Umrissen in beiden Richtungen
 // ablaufen. Bei den drei Enden an Haus und Becken den Körperabstand wahren.
 assert.equal(ways.trails.size,503)
 let length=0,axes=0,stops=0,cross=0,steep=0
 function traverse(line){
   const p={x:line[0][0],z:line[0][1]}
   assert(floor.valid(p.x,p.z))
   for(const [x,z] of line.slice(1)){
     floor.walk(p,x-p.x,z-p.z)
     assert(Math.hypot(p.x-x,p.z-z)<.001,'Durchgang bei '+x+'/'+z)
   }
 }
 for(const [ring,{line,pieces,distance}] of ways.trails){
   if(!line)continue
   axes++
   length+=distance
   const route=line.slice()
   for(const [index,dir,p] of [[0,1,pieces[0]],[line.length-1,-1,pieces.at(-1)]]){
     const [x,z]=line[index]
     if(!floor.valid(x,z)){
       stops++
       assert([[94.43,-227.75],[100.24,-228.5],[612.22,-1608.83]].some(([u,v])=>Math.hypot(x-u,z-v)<.02))
     }
     route[index]=zugang(x,z,p.dx*dir,p.dz*dir,floor.valid)
   }
   for(const {x,z,dx,dz,len} of pieces){
     assert(contains(ring,x+dx*len/2,z+dz*len/2))
     for(let j=0,n=Math.ceil(len/.5);j<n;j++){
       const u=x+dx*len*j/n,v=z+dz*len*j/n
       const slope=paths.height(u+.42*dz,v-.42*dx)-paths.height(u-.42*dz,v+.42*dx)
       cross++
       if(Math.abs(slope)>.13)steep++
     }
   }
   traverse(route)
   traverse(route.toReversed())
 }
 const enden=[...ways.trails.values()].flatMap(q=>q.enden)
 assert.equal(enden.length,207)
 for(const {pts,dx,dz} of enden)for(const {x,z} of pts){
   assert.equal(ways.cover(x-dx*.01,z-dz*.01),'path')
   assert.equal(ways.cover(x+dx*.01,z+dz*.01),'road')
 }
 assert.equal(axes,502)
 assert.equal(stops,3)
 assert(Math.abs(length-50874)<1)
 assert.equal(steep,0,'Zu steile Querprofile auf den Gehwegen')
 // Vom Hintereingang an der Spitalstrasse über den Gleiseinsatz
 // und die Rampe zum Steg sowie längs des tiefer liegenden Ufers.
 for(const approach of [
   [[100.8,-229.04],[103.115,-229.565],[105.61,-229.435],[107.785,-230.525],
    [109.95,-232.2],[118.385,-242.305],[120.24,-243.765],[124.96,-247.53],[138.35,-246.35],[141.25,-245.9]],
   [[113.35,-257.93],[141.53,-247.42],[141.82,-246.86]]
 ]){
   const walk=[...approach,[142.315,-247.705],[144.32,-251.14],[146.32,-254.48]]
   traverse(walk)
   traverse(walk.toReversed())
 }
 // Befestigte Auftritte statt einer durchgehenden Rampe.
 let last,risers=0
 for(let i=0;i<=1250;i++){
   const x=-254.62+4.5*i/1250,z=624.48-24.92*i/1250,y=paths.height(x,z)
   if(last!==undefined&&last-y>.075)risers++
   if(last!==undefined)assert(Math.abs(y-last)<.226,'Einzelstufe am Flurweg')
   last=y
 }
 assert.equal(risers,50)
 console.log('Fusswege ·',axes,'Achsen,',Math.round(length),'m,',steep,'von',cross,'Querprofilen über 13 cm,',risers,'Stufen am Flurweg')
}
{
 const labels=places.map(p=>p.label??p.name)
 assert.equal(new Set(labels).size,places.length)
 for(const label of ['Coop','Rupli','Zäntrum','Stöckli','Grädel','AGROLA','Pronto','Fredy’s',
    'Migros','Siedlung','Hof','Weiler','Veloladen','Thai','Ziergiebel','Anytech',
    'Schüpbach','Brocki','Daheim','Ründi','Bögen','Pub','Geländer','Blumen',
    'Hausweg','Bachrampe','Halden','Kuppe','Flurweg','Uferbank','Waldpfad','Widisberg',
    'Gleis 1','Gleis 3','Signale','Weiche','Remise','Bachsteg','Grill','Trampolin',
    'Wippe','Spiegel','Laterne','Briefkasten','Container','Verteiler','Wiese','Waldboden',
    'Passage','Postomat','BEKB','Schär','Klappläden','Storen','Rundglas','Oberlicht',
    'Podest','Vordach','Holztor','Garage','Buchs','Hortensien','Lavendel','Stockrosen',
    'Bübü','Flückiger','Markisen','Rössli','Erker','Seitentür','Ibach','Blumenweg',
    'Glasband','Steinweg','Hangweg','Bohlen','Woodwork','Werkhof','Rohre','Bioladen'])
   assert(labels.includes(label),label)
 // Die Zapfinseln sind Hindernisse, das freie Feld unter dem Dach nicht.
 // Pro Station mindestens eine Gasse über die ganze Tiefe begehen.
 for(const [name,x,z,a,u,v,l,start,end] of [
   ['Rupli',-138.11,-176.50,Math.PI,0,-3.27,4.12,2,-5.68],
   ['Grädel',-446.4,-135.74,Math.PI+.748,4.27,-3.31,7.77,.614,-5.69],
   ['Pronto',470.11,-132.73,Math.PI-.1409,5.66,-3.38,2.87,-.26,-14.95],
   ['Fredy',1374.72,-278.74,Math.PI+.566,4.118,-4.967,.37,-.1,-9.14],
   ['AGROLA',-1212.55,295.94,.593,9.61,-6.3,6.47,0,-20.47]
 ]){
   const c=Math.cos(a),s=Math.sin(a)
   const p=(i,j)=>[x+c*i+s*j,z-s*i+c*j]
   assert(floor.occupied(...p(u,v),.05),name+' Zapfinsel')
   const [X,Z]=p(l,start),[A,B]=p(l,end),visitor={x:X,z:Z}
   assert(floor.valid(X,Z),name+' Einfahrt')
   floor.walk(visitor,A-X,B-Z)
   assert(Math.hypot(visitor.x-A,visitor.z-B)<.01,name+' Gasse unter dem Dach')
 }
 assert(floor.occupied(471,-111),'Pronto-Shop')
 assert.equal(ways.cover(1369.5,-286.8),'road')
 assert(Math.abs(paths.height(1369.5,-286.8)-paths.base(1369.5,-286.8))<.002)
}
{
 const {tones,patches}=ways.land
 assert.equal(tones.length,ways.areas.filter(a=>a.type==='paved').length)
 assert.equal(tones.length,136)
 assert.equal(new Set(tones).size,3)
 assert(patches.length>400&&patches.every(a=>a.rings.every(r=>r.length>=6&&r.every(Number.isFinite))))
 assert.equal(ways.cover(700,-89),'garden','Bauminsel auf dem Badi-Parkplatz')
 assert.equal(ways.cover(-1365,582),'garden','Grünzug beim Campus')
 assert.equal(ways.cover(-625,-515),'parking','Reihe an der Spitalstrasse')
 const {west,mitte,ost,friedhof}=model.forecourts
 const cars=[...west,...mitte,...ost,...friedhof.cars]
 assert(cars.length>=295&&friedhof.piles>100)
 for(const [x,z,a,kind] of cars){
   assert(floor.occupied(x,z,.08)&&Number.isFinite(a)&&[0,1,2,3].includes(kind))
   assert(['parking','yard','paved'].includes(ways.cover(x,z)),'Fahrzeug auf Gehweg '+x+'/'+z)
 }
 // Zwischen den geöffneten Torflügeln und vom Bahnübergang in die
 // Fahrgasse. Die Prüfung umfasst auch die eigentlichen Schwellen.
 for(const [x,z,a] of [[567.93,65.21,.84],[599.42,98.21,.749],[726.47,-98.06,.891]]){
   const p={x:x-5*Math.sin(a),z:z+5*Math.cos(a)}
   assert(floor.valid(p.x,p.z))
   floor.walk(p,10*Math.sin(a),-10*Math.cos(a))
   assert(Math.hypot(p.x-x-5*Math.sin(a),p.z-z+5*Math.cos(a))<.01,'Durchgang '+x+'/'+z)
 }
 console.log('Vorplätze',tones.length,'Belagwechsel',patches.length,'Fahrzeuge',cars.length,'Bretterstapel',friedhof.piles)
}
{
 const forms=ways.land.forms
 assert.equal(forms.central,model.trees.length)
 assert.equal(forms.profiles.length,52072)
 const trees=[...model.trees,...ways.land.crowns].slice(0,forms.profiles.length)
 const kinds=new Map(),tones=new Set()
 for(const [i,[e,s,h]] of trees.entries()){
   const form=treeForm(e/4,s/4,h/4,false,forms.profiles[i])
   assert(form.r>0&&form.r<=6.45&&Number.isFinite(form.phase))
   kinds.set(form.kind,form)
   tones.add(form.tint)
 }
 assert(kinds.size>=16,'zu wenige Wuchsformen im Baumbestand')
 assert(tones.size>400)
 const group=[...kinds.values(),treeForm(-192,-366,12,false,117,'weide')]
 assert.deepEqual(treeForm(6,8,12,true,27),treeForm(6,8,12,true,27))
 let previous=0
 for(const detail of [1,2,3]){
   const mesh=treeGeometry(THREE,group,()=>0,detail)
   const {position,normal,laub}=mesh.attributes
   assert(laub.normalized&&laub.count===position.count&&position.count>previous)
   assert(position.array.every(Number.isFinite)&&normal.array.every(Number.isFinite))
   for(let i=0;i<normal.count;i+=3)assert(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))>.99)
   previous=position.count
   mesh.dispose()
 }
 console.log('Kronenprofile',forms.profiles.length,'Laubtöne',tones.size)
}
{
 const {cars,blocks}=model.plazas
 assert(cars.length>90&&new Set(cars.map(v=>v.style)).size===4)
 for(const {x,z} of cars){
   assert(floor.occupied(x,z))
   assert(['parking','yard','paved'].includes(ways.cover(x,z)),'Fahrzeug '+x+'/'+z)
 }
 assert(blocks.length>22)
 for(const [x,z] of blocks)assert(floor.occupied(x,z))
 for(let u=5;u<=116;u+=.5)for(const v of [8,22])assert(floor.valid(...rib(u,v)),'Fahrgasse Ribimatte '+u+'/'+v)
 for(let v=.75;v<=12.75;v+=.25)assert(floor.valid(...hof(13.79,v)),'Zugang zum Warenhaus '+v)
 for(let v=13.2;v<=33;v+=.25)for(const u of [15,31])assert(floor.valid(...hof(u,v)),'Parkplatz Hofmattstrasse '+u+'/'+v)
 for(const name of ['Ribimatte · Röhrenrutsche','Badi · blaue Wasserrutsche']){
   const mesh=root.getObjectByName(name)
   assert(mesh&&mesh.layers.isEnabled(2),name)
   const {position,normal}=mesh.geometry.attributes
   assert(position.count>=4500&&position.array.every(Number.isFinite)&&normal.array.every(Number.isFinite),name)
 }
 assert(ways.cover(-186.5,-342.54)==='yard'&&ways.cover(-636.84,-402.95)==='yard')
 assert(model.worksOpenings.filter(o=>o.id===9081550).length===17)
 console.log('Ribimatte und Hofmattstrasse',cars.length,'Fahrzeuge',blocks.length,'Betonelemente')
}
const nextBatch=guide.list.slice(58,74).map(p=>p.name)
assert.deepEqual([nextBatch[0],nextBatch.at(-1)],['Weierhausstrasse','Ringstrasse'])
assert(nextBatch.every(s=>homeViews.get(s)?.length))
const nextViews=nextBatch.flatMap(name=>homeViews.get(name))
console.log('Hausansichten',destinations.length,'davon 59–74',nextViews.length,'Hausnummern',model.numbers.size)
assert(nextViews.length>=227)
assert.equal([...ways.land.addresses.values()].flat().filter(e=>nextBatch.includes(e.street)).length,306)
for(const {x,z,name,unten} of places)assert(floor.valid(x,z,unten),name)
for(const name of ['Ziegelbachstrasse 4','Kammernwaldstrasse 2','Kammernwaldstrasse 2a',
   'Brückenstrasse 9','Brückenstrasse 11','Weierhaus 52','Fiechtenstrasse 13a',
   'Fiechtenstrasse 13b','Fiechtenstrasse 13c','Fiechtenstrasse 13d','Industriestrasse 9c'])
 assert(nextViews.some(v=>v.name===name),name)
// Letzte 16 Strassen. Amtliche Punkte umfassen auch Schöpfe und
// Nebengebäude ohne einsehbaren oder begehbaren Hauseingang.
const outer=guide.list.slice(74).map(s=>s.name)
assert.deepEqual([outer[0],outer.at(-1)],['Lochmühleweg','Huttwilwald'])
assert.equal([...ways.land.addresses.values()].flat().filter(e=>outer.includes(e.street)).length,223)
const outerViews=outer.flatMap(s=>homeViews.get(s))
assert(outer.every(s=>homeViews.get(s)?.length)&&outerViews.length>=151)
for(const name of ['Huttwilwald 9a','Silostrasse 8a','Silostrasse 9','Schwende 1','Schwende 9','Tannenweg 4',
                   'Bäch 3','Rotbachweg 11','Heirihüsli 4','Fiechtenmühle 6d','Huttwilwald 5'])
 assert(outerViews.some(h=>h.name===name),name)
for(const [id,street,nr] of [[192031574,'Tannenweg','4'],[191982542,'Silostrasse','9']]){
 const entry=ways.land.addresses.get(id)[0]
 assert(entry.street===street&&entry.nr===nr&&model.numbers.has(entry))
 const {x,z,dx,dz}=model.numbers.get(entry)
 for(let v=.516;v<2.63;v+=.171)assert(floor.valid(x-dz*v,z+dx*v),'Hauszugang '+street+' '+nr)
}
const {deck,roof,clearance,slab,balconies}=model.siloHome
assert(roof-deck>2.94&&clearance>.17&&slab>.24&&balconies===2)
for(const [x,z,dx,dz,y] of [[-1150.77,-498.89,.9415,.3371,-21.94],[-1022.49,26.31,.8756,-.483,-8.325]]){
 for(const u of [1.486,4.519,6.176])for(const v of [.48,1.181,2.072]){
   const h=paths.height(x+dx*u-dz*v,z+dz*u+dx*v)
   assert(h<y&&y-h<.085,'Boden unter der Terrassenplatte '+x)
 }
}
assert.equal(model.westGardens.beds,9)
assert.equal(model.schwende.chargers.length,6)
assert.equal(model.schwende.cars.length,24)
for(const {x,z} of model.schwende.cars){
 assert(floor.occupied(x,z,.1),'Kollision Personenwagen')
 assert.equal(ways.cover(x,z),'parking')
}
for(const {x,z} of model.schwende.chargers)assert(floor.occupied(x,z,.09),'Ladesäule')
console.log('Strassen 75–90',outerViews.length,'Hausansichten,',model.schwende.chargers.length*2,'Ladeplätze')
const works=model.worksOpenings
const halls=new Set(works.map(w=>w.id))
assert(halls.size>=61&&works.length>=1100)
for(const id of [9010564,9081550,9081551,191973186,502116845,190768609,191744471,191744472,
 191744473,191744474,191946375,191968325,191968328,191968990,191982542,191990499,191996591,
 192002585,192005121,192031574,502116391,502116420,502116427,502116495,502116995,
 1441542,9010556,1441266,9017401,190200846,9017481,1441716,1441729,502116851,502117035])
 assert(halls.has(id),'Geprüfte Wandöffnungen fehlen an '+id)
for(const {id,ceiling,top} of works)assert(Number.isFinite(top)&&top<ceiling-.12,String(id))
{
 const entry=ways.land.addresses.get(191968325)[0]
 const {x,z,dx,dz}=model.numbers.get(entry)
 assert(Math.abs((entry.x-x)*dx+(entry.z-z)*dz)<.02,'Lot auf die Hofwand der Kammernwaldstrasse 2')
 const bio=buildings.find(b=>b.id===191990499)
 const tops=new Set(Array.from(bio.roofs).filter((_,i)=>i%3===1).map(v=>v.toFixed(2)))
 assert.deepEqual(tops,new Set(['50.20','54.30','57.85']))
}
const batchNames=guide.list.slice(42,58).map(p=>p.name)
assert.deepEqual([batchNames[0],batchNames.at(-1)],['Ettishäusern','Friloweg'])
assert.equal(batchNames.flatMap(name=>homeViews.get(name)).length,128)
for(const id of [192094875,191811800,191811802,191811814]){
 const b=buildings.find(h=>h.id===id)
 assert(b&&b.rings.length===1&&b.roofs.length>=18)
 const r=b.rings[0]
 if(id===192094875){
   let area=0
   for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)area+=r[j]*r[i+1]-r[j+1]*r[i]
   assert(Math.abs(Math.abs(area)/2-92)<.14,'Registerfläche Ahornweg 4')
 }else{
   const metres=(i,j)=>Math.hypot(r[i]-r[j],r[i+1]-r[j+1])
   assert(Math.abs(metres(0,2)*metres(2,4)-400)<.001,'Registerfläche Frilopark')
 }
}
for(const n of ['Weidweg 4','Fluhstrasse 11','Blumenweg 3a','Hohlenstrasse 22'])
 assert(destinations.some(q=>q.name===n),n)
// In den Werkhöfen muss der Weg vom Vorplatz zur Tür frei bleiben.
// Lagergut hat eine Kollisionsfläche und gehört zum befestigten Hof.
{
 assert.equal(model.hallen.length,16)
 const alle=model.hallen.flatMap(h=>h.inventar)
 assert.deepEqual(new Set(alle.map(a=>a.art)),new Set(['Bank','Kübel','Palette','Holz','Profile','Rohre']))
 assert.equal(model.hallen.flatMap(h=>h.buchten).length,3)
 for(const {id,achse:[x,z],vorplatz:[a,b]} of model.hallen){
   const adresse=ways.land.addresses.get(id)[0],ziel=adresse.street+' '+adresse.nr
   assert(destinations.some(p=>p.name===ziel),ziel)
   assert(Math.hypot(adresse.x-x,adresse.z-z)<1,ziel)
   for(let i=4;i<=16;i++){
     const X=x+i*(a-x)/11.5,Z=z+i*(b-z)/11.5
     assert(floor.valid(X,Z),'Werkzugang '+ziel+' bei '+i/10+' m')
   }
 }
 for(const {rand,oben,unten,art} of alle){
   const x=(rand[0]+rand[4])/2,z=(rand[1]+rand[5])/2
   assert(oben>=unten&&oben-unten<.124)
   assert(floor.occupied(x,z,.05),art)
   assert(['yard','parking','paved'].includes(ways.cover(x,z)),art)
 }
 console.log('Gewerbe · 16 Zugänge, 3 offene Hallenbuchten und',alle.length,'Einrichtungen')
}
kit.finish()
assert.equal(guide.list.length,90)
assert.deepEqual(new Set(guide.list.slice(10,90).map(s=>s.name)),new Set(homeViews.keys()))
assert.deepEqual(new Set(guide.list.map(s=>s.name)),new Set(labels.map(l=>l[0])))
assert(wallCount>100 && signs.length>40)
for(const [i,{site:{x,z,yaw,pitch},name,distance}] of guide.list.entries()){
 assert(!i||guide.list[i-1].distance<=distance)
 assert(floor.valid(x,z)&&Number.isFinite(yaw+pitch),name)
 assert.equal(guide.nearest(x,z),name)
 // Blickrichtung und Bewegung wie beim Sprung mit N und anschliessend W.
 // Erst fünf Meter in die Strasse, danach denselben Weg zurück.
 const retour=rueckweg(name)
 assert.equal(guide.nearest(retour.x,retour.z),name,'Rückweg auf der richtigen Strasse')
 assert(['walk','road','path'].includes(ways.cover(retour.x,retour.z)),name)
 assert(Math.hypot(x-retour.x,z-retour.z)>15,'Zu nahe am Start '+name)
 assert((x-retour.x)*Math.sin(retour.yaw)-(z-retour.z)*Math.cos(retour.yaw)>0,'Blick zurück '+name)
 for(const p of [{x,z,yaw,pitch},retour]){
   assert(floor.valid(p.x,p.z)&&Number.isFinite(p.pitch+p.yaw),name)
   const gast={...p},dx=Math.sin(p.yaw),dz=-Math.cos(p.yaw)
   for(const d of [5,-5]){
     floor.walk(gast,dx*d,dz*d)
     const s=d>0?5:0
     assert(Math.hypot(gast.x-p.x-dx*s,gast.z-p.z-dz*s)<.015,'Freier Fussweg ab '+name)
   }
 }
}
for(const {x,z} of signs)assert(!['road','island'].includes(ways.cover(x,z)))
console.log('Huttwil · 90 Strassen mit je zwei Laufrichtungen, '+wallCount+' Mauern und '+signs.length+' Schilder')

// Auf der Achse mit derselben Kollisionsprüfung gehen wie beim Spielen.
// Anfang, Mitte und Ziel müssen zur Fahrbahn gehören. Hofzufahrten und
// getrennte Äste nie mit einem geraden Sprung über die Lücke verbinden.
{
 let proben=0,meter=0
 for(const {name,chain} of guide.list){
   const vor=proben
   for(const {x,z,dx,dz,len} of chain){
     const n=Math.ceil(len/.48),schritt=len/n
     const a=dx*schritt,b=dz*schritt
     for(let j=0;j<n;j++){
       const X=x+a*j,Z=z+b*j
       if(!floor.inside(X,Z)||ways.cover(X,Z)!=='road'||
          ways.cover(X+a/2,Z+b/2)!=='road'||ways.cover(X+a,Z+b)!=='road')continue
       const gast={x:X,z:Z},ort=name+' bei '+X.toFixed(2)+' / '+Z.toFixed(2)
       assert(floor.valid(X,Z)&&floor.valid(X+a,Z+b),'Kein Stand auf der Fahrbahn '+ort)
       floor.walk(gast,a,b)
       assert(Math.hypot(gast.x-X-a,gast.z-Z-b)<.005,'Hinweg blockiert '+ort)
       floor.walk(gast,-a,-b)
       assert(Math.hypot(gast.x-X,gast.z-Z)<.005,'Rückweg blockiert '+ort)
       proben++
       meter+=schritt
     }
   }
   assert(proben>vor,'Keine Gehprobe auf der Fahrbahn '+name)
 }
 assert(proben>=96000&&meter>45500)
 console.log('Huttwil ·',proben,'Gehproben über',meter.toFixed(1),'m in beiden Richtungen')
}

// Vermessene Strassenachsen. Nur Punkte auf Fahrbahnbelag prüfen.
// Ein benannter Strassenzug kann auch zu Fusswegen und Innenhöfen führen.
{
 let count=0
 for(const {name,chain} of guide.list)for(const {x,z,dx,dz,len} of chain){
   const n=Math.ceil(len/.85)
   for(let j=0;j<n;j++){
     const s=len*(j+.5)/n,X=x+dx*s,Z=z+dz*s
     if(!floor.inside(X,Z)||ways.cover(X,Z)!=='road')continue
     const y=paths.height(X,Z),p=t=>paths.height(X+t*dz,Z-t*dx)
     const where=name+' bei '+X.toFixed(2)+' / '+Z.toFixed(2)
     assert(!floor.occupied(X,Z,.26),'Fahrbahn blockiert '+where)
     assert(Math.abs(p(-.85)-p(.85))<=.225,'Quergefälle '+where)
     assert(Math.abs(paths.height(X+.4*dx,Z+.4*dz)-y)<=.149,'Knick auf der Fahrbahn '+where)
     count++
   }
 }
 assert(count>=54980)
 console.log('Huttwil · '+count+' Fahrbahnproben auf 90 Strassen')
}

// Die eingeschnittenen Buchten und die Strassenfarbe teilen die Belagsmaske.
let triangles=0
for(const mesh of root.children.filter(m=>m.name==='Strassenmarkierung')){
 const p=mesh.geometry.attributes.position.array
 for(let i=0;i<p.length;i+=9){
   const x=(p[i]+p[i+3]+p[i+6])/3,z=(p[i+2]+p[i+5]+p[i+8])/3
   const type=ways.cover(x,z)
   const crossing=type==='rail'&&x> -469&&x< -439&&z> -278&&z< -239
   const hatching=type==='walk'&&x>44&&x<85&&z> -88&&z< -77
   assert(crossing||hatching||['road','paved','parking','bus','yard'].includes(type),
     'Markierung auf '+type+' bei '+x+'/'+z)
   triangles++
 }
}
assert(triangles>30000)
const field=root.getObjectByName('Spielfeldlinien').geometry.attributes.position.array
let court=0,pitch=0
for(let i=0;i<field.length;i+=9){
 const x=(field[i]+field[i+3]+field[i+6])/3,z=(field[i+2]+field[i+5]+field[i+8])/3
 const school=x>253&&x<290&&z>4&&z<23
 assert.equal(ways.cover(x,z),school?'paved':'turf','Abseits der Spielfläche '+x+' / '+z)
 if(school)court++
 else pitch++
}
assert(court>=1100&&pitch>5500)
for(const [x,z,u,v] of [[381.356,104.531,377.910,111.102],[465.258,148.532,461.812,155.103],
                         [271.594,109.808,272.396,114.844],[340.694,98.808,341.496,103.844]]){
 assert(floor.occupied(x,z,.09)&&floor.occupied(u,v,.09))
 assert(floor.valid((x+u)/2,(z+v)/2),'Toröffnung')
}
// Bäch. Mit derselben Lage der Linien und Netze wie in SWISSIMAGE.
// Die drei eingezäunten Felder müssen erreichbar bleiben.
{
 const c=Math.cos(-.5237),s=Math.sin(-.5237)
 const at=(u,v)=>[-1365.51+c*u-s*v,-39.14+s*u+c*v]
 for(const [u,v] of [[8.79,18.32],[24.36,18.28],[42.842,39.44]]){
   for(const dx of [-5.485,0,5.485])for(const dz of [-11.885,0,11.885])
     assert.equal(ways.cover(...at(u+dx,v+dz)),'court')
   assert(floor.occupied(...at(u,v),.038),'Tennisnetz')
 }
 for(const [u,v] of [[15.956,36.51],[33.65,31.037],[33.65,36.992]]){
   for(const d of [-.24,0,.24])for(let t=-.8;t<=.8;t+=.1){
     const pos=u<20?at(u+d,v+t):at(u+t,v+d)
     assert(floor.valid(...pos),'Durchgang am Tennisplatz '+u+' / '+v)
   }
 }
}
assert.equal(ways.cover(249,121),'court')
assert.equal(ways.cover(317,136),'trackred')
for(const {rings:[r]} of parkingSurfaces()){
 const x=(r[0]+r[4])/2,z=(r[1]+r[5])/2
 assert.equal(ways.cover(x,z),'parking')
}
const variants=Array.from({length:128},(_,id)=>paneMode(1441451+id))
assert(variants.every((v,i)=>Math.round(v)===36&&v===paneMode(1441451+i)))
assert(new Set(variants).size>100)
for(let profile=0;profile<=3;profile++){
 const slot=Math.round((Math.fround(paneMode(1441451,profile))-36)*8192)
 assert.equal(slot>>10,profile)
 assert.equal(slot&1023,(variants[0]-36)*8192&1023)
}
// Auch die fertigen Instanzen prüfen. Ein konstanter Materialwert statt
// paneMode an den Fassaden würde einen reinen Funktionstest bestehen.
const panesNearStation=new Set(),frames=new Set()
let countNearStation=0,glazing=0
root.updateMatrixWorld(true)
{
 // Der Strahl darf nur die Unterseite der Brücke, den Wegweiser oder
 // die Beleuchtung treffen. Die Aufstiege bleiben an der Öffnung frei.
 const boxes=root.children.filter(m=>m.isInstancedMesh&&m.geometry.type==='BoxGeometry')
 // Deckel der Randsteine und tragende Stirnwand über dem Gleisbett.
 for(const u of [-15.73,-4.17,0,3.37,7.04]){
   const [x,z]=westPunkt(u,11.54)
   for(const s of [-1,1]){
     const beam=new THREE.Raycaster(new THREE.Vector3(x,westDeck+s*1.15,z),new THREE.Vector3(0,-s,0),0,1.25)
     const hit=beam.intersectObjects(boxes,false)[0]
     assert(hit&&(s>0?Math.abs(hit.point.y-westDeck)<.018:hit.point.y<westDeck-.74),'Perronstirn bei '+u)
   }
 }
 for(const u of [-1.48,0,1.78])for(const d of [.08,3.47,5.13,7.2,9.63,12.61,16.14]){
   const [x,z]=westPunkt(u,d)
   const beam=new THREE.Raycaster(new THREE.Vector3(x,westSohle+.035,z),new THREE.Vector3(0,1,0),0,4)
   const hit=beam.intersectObjects(boxes,false)[0]
   assert(hit&&hit.distance>2.44&&hit.point.y< -3.18,'Westdecke '+[u,d,hit?.distance])
 }
 for(const u of [-1.46,0,1.46])for(const d of [.16,1.57,4.54,7.67,10.76,15.76,18.25]){
   const [x,z]=puPunkt(u,d),y=paths.height(x,z)
   const beam=new THREE.Raycaster(new THREE.Vector3(x,y+.04,z),new THREE.Vector3(0,1,0),0,5)
   const hit=beam.intersectObjects(boxes,false)[0]
   assert(hit&&hit.distance>2.54&&hit.point.y< -3.52,'Brückendecke über dem Weg '+[u,d,hit?.distance])
 }
}
const panePosition=new THREE.Vector3(),instance=new THREE.Matrix4()
root.traverse(mesh=>{
 if(!mesh.isInstancedMesh)return
 const pigment=mesh.geometry.attributes.pigment
 for(let i=0;i<mesh.count;i++){
   const mode=pigment.getW(i)
   if(mode===8){
     assert.equal(mesh.geometry.type,'BoxGeometry','Glas ohne Kante')
     mesh.getMatrixAt(i,instance)
     const size=new THREE.Vector3().setFromMatrixScale(instance)
     assert(Math.min(size.x,size.y,size.z)>.005)
     glazing++
   }
   if(Math.round(mode)!==36)continue
   mesh.getMatrixAt(i,instance)
   panePosition.setFromMatrixPosition(instance).applyMatrix4(mesh.matrixWorld)
   if(Math.hypot(panePosition.x-places[0].x,panePosition.z-places[0].z)>=180)continue
   countNearStation++
   panesNearStation.add(mode)
   frames.add(Math.floor((mode-36)*8))
 }
})
assert(glazing>225,'Schaufenster und Glasbrüstungen')
assert.equal(frames.size,4,'Rahmenprofile beim Bahnhof')
assert(countNearStation>1200&&panesNearStation.size>countNearStation*.70,'Fenstervarianten beim Bahnhof')
console.log('Huttwil · '+panesNearStation.size+' Varianten für '+countNearStation+' Fenster- und Türscheiben beim Bahnhof')
const gardens=new THREE.Group()
const plant=drawGardens({...model,root:gardens})
for(const p of [[-300,-215],[250,38],[-550,380],[139,-266],[265,-286],[-1060,-56],[1120,-345]]){
 plant(...p)
 assert(gardens.children.length>0&&gardens.children.length<150)
 for(const {geometry:g} of gardens.children){
   assert(g.attributes.position.array.every(Number.isFinite))
   assert.equal(g.attributes.position.count,g.attributes.treatment.count)
 }
}
console.log('Huttwil · '+triangles+' Markierungsdreiecke, Parkbuchten, Fenstervarianten und Gärten OK')
root.traverse(o=>{
 if(!o.geometry)return
 assert(o.geometry.attributes.position.array.every(Number.isFinite))
 if(o.instanceMatrix)assert(o.instanceMatrix.array.every(Number.isFinite))
})
for(const [id,x,z] of [[191613311,-360,-238],[191069470,213,-164]]){
 const house=buildings.find(b=>b.id===id)
 assert(house.rings.some(r=>contains(r,x,z)),String(id))
 assert(!floor.valid(x,z))
}
assert(!floor.valid(203.96,-140.56),'Brunnen')
assert(!floor.valid(2801,0))
assert(!floor.valid(0,-2401))
for(const p of places)assert(floor.valid(p.x,p.z,p.unten),p.name)

// Zusammenhängender Weg durch die begehbare Welt mit derselben Kollisionsprüfung
// wie bei WASD. Ein Fehler an einer Kurve darf nicht am nächsten Punkt verschwinden.
const route = [[-343.5,-214.9],[-330.3,-215.9],[-302.4,-209],[-231.8,-195.2],
 [-194.4,-188.6],[-172.5,-185.3],[-158.5,-183.9],[-126.8,-182.5],[-81.1,-184.4],
 [54.4,-195],[65.8,-195.2],[85.9,-193.4],[100.9,-190.9],[110,-187.8],[131.3,-179.2],
 [199.1,-154.8],[196,-143],[193,-132],[199.1,-126.2]]

const player={...places[0]}
let distance=0
for(const [x,z] of route){
 const dx=x-player.x,dz=z-player.z
 distance+=Math.hypot(dx,dz)
 floor.walk(player,dx,dz)
 assert(Math.hypot(x-player.x,z-player.z)<.01,'Weg versperrt vor '+x+'/'+z)
}
assert.equal(places[3].name,'Brunnenplatz')
assert(Math.hypot(player.x-places[3].x,player.z-places[3].z)<.01)
assert(distance>550&&distance<600)
console.log('Huttwil · '+buildings.length+' Bauobjekte · Bahnhof bis Brunnenplatz '+distance.toFixed(1)+' m frei')

// Vom Fussgängerstreifen bis vor beide Schiebetüren des Bahnhofs.
const angle=1.38818894
const door=(u,v)=>[-349.46+u*Math.cos(angle)+v*Math.sin(angle),-229.42-u*Math.sin(angle)+v*Math.cos(angle)]
for(const distance of [3.41,12.51]){
 const p={...places[0]}
 for(const [x,z] of [[-349.83,-220.48],[-349,-223.43],[-348.66,-226.63],door(-.12,1.83),door(distance,1.83),door(distance,.531)]){
   floor.walk(p,x-p.x,z-p.z)
   assert(Math.hypot(p.x-x,p.z-z)<.1,'Weg zur Schiebetür versperrt')
 }
}

// Auf der Strasse bleiben, beide seitlichen Zugänge zum Kirchhof nehmen
// und zur Strasse zurückkehren. Den Geländerabschnitt nicht durchqueren.
for(const u of [1.25,26.42,7.78]){
 const [x,z]=churchPoint(u,-.78),[X,Z]=churchPoint(u,3.13)
 const p={x,z}
 floor.walk(p,X-x,Z-z)
 if(u===7.78){
   assert(Math.hypot(p.x-X,p.z-Z)>3)
   continue
 }
 assert(Math.hypot(p.x-X,p.z-Z)<.01,'Zugang zum Kirchhof blockiert')
 floor.walk(p,x-X,z-Z)
 assert(Math.hypot(p.x-x,p.z-z)<.01)
}
// Jede einzeln ausgearbeitete Strassenfront folgt ihrem importierten Grundriss.
const profiles=buildings.flatMap(b=>fronts(b.id)??[])
assert.equal(profiles.length,38)
for(const f of profiles){
 for(const t of [.05,.3,.5,.7,.95]){
   const x=f.x+f.dx*f.len*t,z=f.z+f.dz*f.len*t
   const rings=buildings.find(b=>b.id===f.id).rings
   assert(rings.some(r=>contains(r,x+.13*f.dz,z-.13*f.dx)),String(f.id))
   assert(!rings.some(r=>contains(r,x-.36*f.dz,z+.36*f.dx)),String(f.id))
 }
}
console.log('Huttwil · 38 Fassaden, beide Bahnhofstüren und beide Kirchhoftreppen OK')

// Die Schaufenster teilen sich teilweise eine Wand. Den Grundriss und
// die Kollisionskörper samt Ständern und Bänken am tatsächlichen Ort prüfen.
let windows=0,doors=0
const used=new Map()
for(const shop of shops){
 const {id,address,from=0,to=1,wall:[x,z,X,Z]}=shop
 const len=Math.hypot(X-x,Z-z),dx=(X-x)/len,dz=(Z-z)/len
 const pt=(u,v)=>[x+dx*u-dz*v,z+dz*u+dx*v]
 const rings=buildings.find(b=>b.id===id).rings
 assert(entrances[id]&&matchingShop(id,{x,z,len,dx,dz}),address)
 assert(shop.ref.startsWith('https://')&&from>=0&&from<to&&to<=1,address)
 const wall=shop.wall.join('/')
 const segments=used.get(wall)??[]
 assert(segments.every(([start,end])=>to<=start||from>=end),address+' doppelt belegt')
 segments.push([from,to])
 used.set(wall,segments)
 for(const t of [.03,.25,.5,.75,.97]){
   const u=len*(from+(to-from)*t)
   assert(rings.some(r=>contains(r,...pt(u,-.13))),address+' ohne Rückwand')
   assert(!rings.some(r=>contains(r,...pt(u,.48))),address+' verdeckt')
 }
 for(const {u,type,w} of panes(shop)){
   assert(w>.085&&u-w/2>=len*from&&u+w/2<=len*to,address)
   if(type>0){windows++;continue}
   if(type<0)continue
   assert(type==='D'||type==='DD',address)
   doors++
   const [a,b]=pt(u,.85),[c,d]=pt(u,2)
   const p={x:c,z:d}
   assert(floor.valid(c,d)&&floor.valid(a,b),address+' Eingang versperrt')
   floor.walk(p,a-c,b-d)
   assert(Math.hypot(p.x-a,p.z-b)<.01,address+' Weg zur Tür')
   floor.walk(p,c-a,d-b)
   assert(Math.hypot(p.x-c,p.z-d)<.01,address+' Rückweg')
 }
}
assert.deepEqual([shops.length,new Set(shops.map(s=>s.id)).size,windows,doors],[71,57,259,78])
assert.equal(visits.filter(v=>!v.address.match(/^(Bern|Luzern|Langenthal|Eriswil)strasse /)).length,76)
for(const [street,count] of [['Bernstrasse',4],['Luzernstrasse',15],['Langenthalstrasse',8],['Eriswilstrasse',4]]){
 const shops=visits.filter(v=>v.address.startsWith(street+' '))
 assert.equal(shops.length,count,street+' Ladenfronten')
 assert(shops.every(s=>s.pano?.length===3),street+' Vergleichsstandort')
 const numbers=shops.map(shop=>parseInt(shop.address.split(' ')[1],10))
 assert.deepEqual(numbers,[...numbers].sort((a,b)=>a-b))
}
assert.equal(visits.length,107)
assert(visits.find(v=>v.address==='Eriswilstrasse 49')?.historical)
for(const shop of visits){
 const {wall:[x,z,X,Z],from=0,to=1,address}=shop
 const t=(from+to)/2
 for(const portrait of [true,false]){
   const spot=approach(shop,floor,portrait)
   assert(spot&&floor.valid(spot.x,spot.z),address+' Kamerastandort')
   const a=x+(X-x)*t-spot.x,b=z+(Z-z)*t-spot.z
   assert((a*Math.sin(spot.yaw)-b*Math.cos(spot.yaw))/Math.hypot(a,b)>.999,address+' Blickrichtung')
 }
 const url=new URL(streetView(shop))
 assert.equal(url.origin,'https://www.google.com')
 assert.equal(url.searchParams.get('map_action'),'pano')
 const [lat,lon]=url.searchParams.get('viewpoint').split(',').map(Number)
 const bearing=Number(url.searchParams.get('heading'))*Math.PI/180
 if(shop.pano){
   // Rückrechnung des tatsächlich gesichteten Standorts statt einer
   // starren Senkrechten auf die Fassade. Blick darf schräg sein.
   const south=(47.112270422-lat)/.00000899476
   const east=(lon-7.847077434+.00000006848*south)/.00001317550
   const dx=x+(X-x)*t-east,dz=z+(Z-z)*t-south+.0052*east
   assert(Math.hypot(dx,dz)<38,address+' Entfernung zum Panorama')
   assert((dx*Math.sin(bearing)-dz*Math.cos(bearing))/Math.hypot(dx,dz)>Math.cos(46*Math.PI/180),address+' Richtung zum Laden')
 }else{
   assert(lat>47.112&&lat<47.115&&lon>7.841&&lon<7.852,address)
   assert(((X-x)*Math.cos(bearing)+(Z-z)*Math.sin(bearing))/Math.hypot(X-x,Z-z)>.999,address)
 }
}
console.log('Huttwil · '+windows+' Fensterfelder, '+doors+' Türöffnungen, '+visits.length+' Blickpunkte OK')

// Auf dem Podest vom Treppenende zur Hoteltür und wieder hinunter.
const [startX,startZ]=hotelPoint(2.51,3.17)
const guest={x:startX,z:startZ}
for(const [u,v] of [[2.51,.89],[5.8,.89],[2.51,.89],[2.51,3.17]]){
 const [x,z]=hotelPoint(u,v)
 floor.walk(guest,x-guest.x,z-guest.z)
 assert(Math.hypot(guest.x-x,guest.z-z)<.01,'Absatz am Hoteleingang')
}

// Nach dem Bündeln bleiben alle vorher sichtbaren Chargen in Reichweite,
// auch bei kleinen Schritten, grossen Kartensprüngen und der Rückkehr.
{
 const detail=new THREE.Group()
 const objekte=root.children.filter(m=>m.isInstancedMesh&&m.boundingSphere)
 for(const m of objekte)detail.add(m)
 const lift=new THREE.Group()
 lift.position.set(-322,-2,-243)
 detail.add(lift)
 const cull=sichtweite(detail,THREE)
 let station
 for(const [x,z] of [[-343,-242],[-340,-240],[-154,-305],[1216,-258],[-1701,507],[-343,-242]]){
   cull(x,z)
   const sichtbar=new Set()
   detail.traverseVisible(m=>{if(m.isInstancedMesh)sichtbar.add(m)})
   for(const m of objekte){
     const {center:p,radius:r}=m.boundingSphere,d=Math.hypot(p.x-x,p.z-z)
     if(d<255+r)assert(sichtbar.has(m),'Fehlendes Detail am Kachelrand')
     if(d>263+r)assert(!sichtbar.has(m),'Entferntes Detail noch aktiv')
   }
   assert.equal(lift.visible,Math.hypot(x+322,z+243)<305)
   if(x===-343){
     station??=sichtbar.size
     assert.equal(sichtbar.size,station)
   }
 }
 assert(station>0&&station<objekte.length/2)
 console.log('Sichtweite ·',station,'von',objekte.length,'statischen Gruppen am Bahnhof aktiv')
}

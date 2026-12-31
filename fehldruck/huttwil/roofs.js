import {ridgeDetails,ridgeTone} from './ridgeRoofWorks.js'
import {glasshouses,greenhouseRoof} from './valleyBuildings.js'
import {neighbourhoodRoofs,pitchedSolar} from './neighbourhoodRoofs.js'
import {surveyRoof} from './roofsurvey.js'
// Bahnhofstrasse, Marktgasse und Brunnenplatz. Lokale X/Z-Paare aus
// SWISSIMAGE 2024 ©swisstopo nach EGID. Dachfarben sind dem Luftbild
// angenähert. Art, Frontbreite und Höhe der Aufbauten sind Schätzungen.
// Die Dachflächen aus swissBUILDINGS3D liefern Höhe und Neigung vor Ort.
const details={
 1441598:{ton:0x967e68, giebel:[138.6,-186.1,142.9,-184.9,147.1,-183.1,151.7,-181.6,142.9,-194.9,147.3,-193.3,151.7,-191.9,156,-190.1],
   kamin:[137.4,-193.9,149.3,-194]},
 1441599:{ton:0x9a866f, giebel:[162.1,-188.6,165.3,-187.7,169.7,-186,173.9,-184.3],
   kamin:[158.6,-188,178,-179.9],
   schlepp:[157.1,-177.4,161.9,-175.6,164.3,-174.9,168,-173.7,171.6,-172.4,174.3,-171.4],
   fenster:[158.6,-180.1,163.3,-178.6,165.9,-177.7,169.4,-176.1,173.1,-174.9,175.6,-174.1]},
 9017436:{ton:0x897461, schlepp:[178.3,-170.3,182.1,-168.9],
   fenster:[180,-172.7,183.6,-171.4,182.3,-178.3,185.9,-176.7,184,-184.3,187.4,-182.9]},
 502116807:{ton:0x9e836c, schlepp:[185.7,-167.6],
   fenster:[191,-181.1]},
 9017433:{ton:0x8a8068, schlepp:[137.1,-167.1,139.3,-166.1,141.6,-165.4,143.7,-164.7,146,-164,148.1,-163.1,150.1,-162.4,152.6,-161.7,132.6,-164.3,131.7,-162.4,131,-160,132.6,-155.1,134.7,-154.3,137.1,-153.4,139.6,-152.7,141.9,-152,143.9,-151,146,-150.3,148.3,-149.4],
   kamin:[138.6,-162.6,143.6,-160.6,149.7,-153.1]},
 9017434:{ton:0x9c8770, giebel:[157.4,-160.3,152.3,-147.3],
   kamin:[159,-151]},
 1441602:{ton:0xa48669, giebel:[164,-155.7,167.7,-154.1,159.7,-146.7,164,-145.4],
   kamin:[166.7,-147.9]},
 1441545:{ton:0x9a8472, giebel:[181.6,-151.6,186.9,-144.7,185.4,-141.6,176.1,-139,179.3,-138.1],
   kamin:[180.1,-142.1]},
 1441544:{ton:0x937963, giebel:[167.1,-142.3],
   kamin:[172.7,-146],
   fenster:[171.6,-155.7,173.9,-154.9,177.6,-153.4,168.3,-146,170.1,-140.9,171.6,-140.3]},
 1441600:{ton:0x897f70, giebel:[232.4,-163.6,231.3,-161,230,-158.9,231.1,-151.3,233.9,-150.3],
   kamin:[238,-161.1],
   fenster:[235.1,-160.4,237,-167]},
 1441601:{ton:0x948068, kamin:[246.6,-151.1],
   fenster:[240.3,-159.9,242.7,-155.6]},
 1441603:{ton:0xc48662, kamin:[252.3,-148.4]},
 1441604:{ton:0xa38970, giebel:[265.9,-150.1,265,-145.9,263.4,-141,273.9,-147.3,272.6,-142.3,271.3,-138.7],
   fenster:[263.4,-151.4,262.4,-148.4]},
 1441550:{ton:0x645245, kamin:[218.9,-129.3,224.1,-131.6],
   giebel:[220.9,-122.4,226.3,-135.7]},
 1441548:{ton:0xce9c73, kamin:[238.1,-121.3],
   giebel:[232.6,-132.7,240.6,-129.7,227.4,-120.6,236,-117.1],
   gross:[236.7,-130.4,231.6,-119.1],
   fenster:[230,-127.3,233,-126,235.7,-125,238.1,-124.1,229.4,-124.6,233.6,-123.1,235.4,-122.6]},
 1441554:{ton:0xae8768, kamin:[247,-121.3,255.4,-116],
   giebel:[241.9,-116.3,244.4,-114.4,251.7,-112.3],
   fenster:[259.3,-122.4]},
 1441546:{ton:0xa8856e, schlepp:[171.6,-123,174.4,-121.9,177.3,-121,167,-110,170,-108.7,172.9,-107.7],
   fenster:[170.6,-119.9,173.4,-118.7,176.6,-117.7,168.1,-113.1,171,-111.9,174,-110.7]},
 9017315:{ton:0xb37b61, giebel:[178.4,-106.9],
   kamin:[183.1,-113.9]},
 1441547:{ton:0x8e7561, giebel:[192.9,-101.1,196.1,-114.6,200.9,-113],
   kamin:[197,-106.9],
   fenster:[191,-106.6,194,-105.6,196.6,-104.7,199,-103.9,195.4,-100.1,197.3,-99.6]},
 1441552:{ton:0x947865, giebel:[211.7,-94.3,215.3,-107.4],
   kamin:[212.4,-101.9,209.4,-94.4],
   fenster:[209.4,-101.1]},
 3071677:{ton:0xa18267, giebel:[222,-104.1,224.9,-102.9],
   schlepp:[217,-92.1,219.1,-90.6],
   kamin:[223.7,-101.6],
   fenster:[218.1,-94.6,220.3,-93.6]},
 9017460:{ton:0xa18870, schlepp:[229.9,-101,232.4,-99.6,235.2,-98.7,225.3,-90,228,-89,230.7,-88.4]},
 1441549:{ton:0x997c61, kamin:[189.9,-111.4]},
 1441551:{ton:0x947866, kamin:[204,-104.3],
   fenster:[206.6,-101.7]},
 1441578:{ton:0x75605c, giebel:[50.2,-206.8,52.1,-205.9,55.2,-205.1,59,-204,61,-202.9],
   fenster:[49.8,-210.8,52.8,-209.8,54.5,-217.2,56.1,-216.5,58.9,-215.6,60.4,-215.1,63.1,-214.2,64.8,-213.4,54.9,-213.4,57.5,-212.4,59.2,-211.6,62.2,-210.5]},
 1441579:{ton:0x8e7d69, giebel:[70.5,-201.2]},
 1441559:{ton:0x907b67, kamin:[83.8,-215.4,92.5,-215.1]},
 1441557:{ton:0x8d715b, kamin:[104.6,-209.6,107.4,-208.5,112.9,-205.4]},
 1441556:{ton:0xa27b60, kamin:[121.5,-200.9],
   fenster:[115,-201.8,113.8,-199.2,113,-196.1,119.4,-193.5,121.1,-198.6]},
 1441535:{ton:0x8c7763, giebel:[95.4,-134.5,94.1,-131.6,91.8,-129.2]},
 1441543:{ton:0x977f6d, fenster:[94.9,-181.1,98.2,-177.4,101.2,-178.2]},
 1441542:{ton:0x837562, fenster:[40.1,-172.8,43.1,-179.4,49.9,-175.9,49.4,-172.2],
   kamin:[47,-173.5,50.9,-167.5,59.5,-174.8]},
 1441538:{ton:0x867265, kamin:[81.6,-177.2,79.1,-173.6]},
 1441569:{ton:0xc59268, giebel:[-190.6,-197,-187.3,-196.4],
   schlepp:[-189.6,-205.9,-186,-205.3],
   kamin:[-191.2,-202,-187.2,-203.4],
   fenster:[-191.7,-199.8,-189.9,-199.7,-187,-199.3]},
 1441570:{ton:0x9a8970, giebel:[-184,-196.1,-180.8,-195.6,-176.4,-194.9,-166.1,-193.7,-162.9,-193.3],
   schlepp:[-182.1,-204.9,-178.9,-204.2,-174.9,-203.9,-172,-203.4,-169.2,-203.1,-165.4,-202.7,-162,-202.1],
   kamin:[-177.9,-202.4,-167.3,-198.4,-161.2,-199.6],
   fenster:[-183.6,-199.2,-174.9,-198.3,-162.3,-196.8]},
 1441571:{ton:0x8a7969, giebel:[-160.7,-193.1,-156.9,-192.6],
   schlepp:[-158.7,-202,-155.1,-201.2],
   kamin:[-154.3,-196.9]},
 1441572:{ton:0xa77859, schlepp:[-153.4,-201,-151.1,-200.6],
   kamin:[-149.6,-198]},
 1441568:{ton:0xa4926f, schlepp:[-195.9,-206.6,-192.9,-206.4],
   kamin:[-197.6,-207],
   fenster:[-193.4,-199.9]},
 1441451:{ton:0xb9a07a, kamin:[-304.2,-226.8,-291.2,-226.2]},
 1441454:{ton:0x907d6a, kamin:[-258.2,-218.5],
   fenster:[-260,-215.8,-263.2,-218.8]},
 1441455:{ton:0x8c7a65, kamin:[-246.5,-225,-242.8,-218.5]},
 1441567:{ton:0x8f7d69, kamin:[-212.2,-205.2]},
 1441527:{ton:0xa28974, kamin:[-100,-170.8,-97,-170.5]},
 1441575:{ton:0xae8062, kamin:[-48.8,-206.8]},
 1441565:{ton:0x91775d, fenster:[-105.6,-229.8,-100.8,-229.5,-96.5,-229.8]},
 1441524:{ton:0x967e6c, fenster:[-45.5,-173,-40.5,-172.8,-41.5,-168.2,-37.8,-168]}
}

// Anschliessende Strassenzüge, von der Viehmarktstrasse nach aussen.
// Mittelpunkte der Aufbauten im lokalen Meter-Raster abgelesen.
// Die Dachfarbe stammt hier aus derselben Messung wie das Hauptdach.
const quarters={
 ...neighbourhoodRoofs,
 502116719:{kamin:[262.93,24.92]},
 1441596:{fenster:[143.2,-108.1,146.8,-106.3,150.1,-104.8,143.8,-99.5,137.2,-95.1]},
 502116544:{kamin:[153.5,-83.8]},
 1441595:{giebel:[124.5,-130.2,128.2,-127.3,132.8,-124.0,116.8,-128.7,115.7,-126.6,134.6,-118.6,133.3,-116.8],
   fenster:[116.1,-124.6,117.2,-124.1],kamin:[116.5,-127.1]},
 1441534:{gross:[98.5,-161.9,105.1,-154.7]},
 1441594:{fenster:[107.4,-112.9,106.9,-111.1,106.2,-109.4,105.7,-107.9,109.7,-110.4]},
 1441536:{giebel:[74.3,-119.4,75.2,-113.6,71.5,-113.1],fenster:[82.2,-119.8,84.1,-117.1,78.9,-111.1,77.2,-111.5]},
 1441537:{giebel:[63.1,-100.0,65.2,-106.1]},
 1441682:{giebel:[275,-99.8],kamin:[278.8,-104.1]},
 1441555:{giebel:[215.8,-77.4,212.4,-67.8,202.7,-77.6,202,-75.3,201.1,-73.1],fenster:[212.2,-72.1,208.8,-79.1]},
 1441741:{giebel:[226.1,-61.3],fenster:[227.2,-55.2,230.4,-58.8]},
 1441585:{fenster:[182.4,-17.2,184.7,-17,181.4,-11.8,184.2,-11.4],kamin:[175.3,-13.4]},
 1441584:{giebel:[180.2,-.1,179.6,3.9,186.8,-3.9],kamin:[183.8,6.4],fenster:[186.1,1.7]},
 1441737:{kamin:[207.8,-20.8]},
 9017463:{kamin:[292.6,-4.5],fenster:[286.8,6.7,286.4,7.8,285.3,10.8,284.7,13.1]},
 1441673:{fenster:[275.7,-75.6,283.8,-75.8],kamin:[279.8,-74.2]},
 1441674:{giebel:[290.6,-76.2],fenster:[286.1,-75.7]},
 1441675:{fenster:[311.9,-55.7,319,-56.8,319.7,-53.2],kamin:[312.1,-59.1]},
 1441677:{fenster:[364.7,-39,363.7,-35.4,363.6,-32.3]},
 1441680:{giebel:[409.6,-74.4,409.6,-69.9,418.1,-73.5],fenster:[419.2,-77.8,417.6,-68.6]},
 3071710:{fenster:[407.3,-58.3,415.5,-57.9,415,-54.2],kamin:[410.7,-53.6]},
 1441586:{kamin:[164.3,-36.2,163.6,-38.6]},
 1441587:{giebel:[75.1,-49.3,80.7,-48.4,86.9,-47.9,77.6,-61.1,84.5,-60.3,97.2,-66.6,96.9,-63.7,96.2,-61.5],
   fenster:[98.9,-65.1,98.3,-63.8,98.1,-62.5,91.9,-51.1,92.7,-55.6]},
 1441588:{giebel:[31.9,-80.2,34.2,-79.3],kamin:[31.9,-73.2]},
 1441589:{giebel:[3.7,-80.6,8.9,-77.8],fenster:[6.4,-85.6]},
 1441709:{fenster:[281.6,-114.1,282.5,-113.6,279,-110.4,280.2,-110.1],kamin:[283.5,-109.4]},
 1441723:{fenster:[334.5,-135.1,339.1,-135.8,334.6,-141.1,337.6,-141.6]},
 9017410:{fenster:[349.8,-142.5,350.3,-141.2,350.7,-139.8,354.4,-135.3,356.7,-135.9,359.2,-136.5,363.6,-137.6,365.8,-138.2,368.2,-138.9,370.8,-139.8,373.8,-145.9,372.7,-148.8,372.1,-151.7,363.4,-145.3,365.9,-145.9]},
 1441730:{gross:[354.3,-113.7],fenster:[350.8,-116.6]},
 1441731:{giebel:[362.7,-116.9],fenster:[366.3,-112.6,366.2,-115.7]},
 1441739:{giebel:[372.4,-113.0]},
 1441732:{kamin:[385,-125.4]},
 1441733:{giebel:[396.8,-129.8,403.1,-130.4],fenster:[400.7,-133.6,402.9,-127.0]},
 1441710:{giebel:[336.8,-98.6],fenster:[331.2,-97.4,334.3,-97.5,337.5,-97.2,334.3,-90.9,336.5,-90.4,336.6,-93.3]},
 3071688:{giebel:[372.2,-83.6,370.9,-77.5,383.8,-82.5,382,-75.3,367.7,-70.2,366.5,-66.4,371.2,-58.1,376.8,-56.2,384.4,-55.4,390.8,-54.1,384.7,-66.4,394.6,-65.3],
   fenster:[372.6,-87.6,383.4,-78.8,381.2,-72.4,381.6,-56.2,395.6,-53.5]},
 1441713:{fenster:[425.1,-99.2,427.1,-98.8,429.8,-98.1,427.1,-91.6,430.6,-91.4],kamin:[428.7,-95.6]},
 1441718:{kamin:[303,-169.5]},
 1441244:{kamin:[318.1,-217.9],fenster:[322.7,-218.1]},
 1441245:{},
}

export function roofColour(id){return details[id]?.ton??glasshouses.get(id)??ridgeTone[id]}

const zinc=0x6f7774, metal=0x36393b, wood=0x71523d, frame=0xf1ead7
const glass=0x365160, pale=0xd9ccaf

// An vereinzelten Stellen liegen zwei Dächer übereinander. Nur die oberste
// geneigte Fläche trägt Aufbauten. Senkrechte Giebelabschlüsse auslassen.
function surface(roofs,x,z,minimum=.29){
 let best
 for(let i=0;i<roofs.length;i+=9){
   const ax=roofs[i],ay=roofs[i+1],az=roofs[i+2]
   const bx=roofs[i+3]-ax,by=roofs[i+4]-ay,bz=roofs[i+5]-az
   const cx=roofs[i+6]-ax,cy=roofs[i+7]-ay,cz=roofs[i+8]-az
   const det=bx*cz-bz*cx
   if(Math.abs(det)<.001)continue
   const u=((x-ax)*cz-(z-az)*cx)/det,v=(bx*(z-az)-bz*(x-ax))/det
   if(u<-.0001||v<-.0001||u+v>1.0001)continue
   const y=ay+u*by+v*cy
   if(best&&y<=best.y)continue
   const dx=(bz*cy-by*cz)/det,dz=(by*cx-bx*cy)/det
   const slope=Math.hypot(dx,dz)
   if(slope>=minimum&&slope<1.66)best={y,slope,yaw:Math.atan2(dx,dz)}
 }
 return best
}

// Lokales Koordinatensystem mit U entlang der Traufe und V hangabwärts.
function basis(kit,x,y,z,yaw){
 const dx=Math.cos(yaw),dz=Math.sin(yaw)
 return (u,h,v,w,H,d,colour,mode=0,pitch=0,roll=0)=>
   kit.box(x+dx*u+dz*v,y+h,z-dz*u+dx*v,w,H,d,colour,mode,pitch,yaw,roll)
}
function skylight(box,slope){
 const a=Math.atan(slope),s=Math.sin(a),c=Math.cos(a)
 box(0,.02*c,.02*s,.83,.12,1.18,metal,0,a)
 box(0,.087*c,.087*s,.69,.038,1.04,glass,0,a)
 box(0,.115*c-.34*s,.115*s+.34*c,.74,.032,.05,zinc,0,a)
}
function chimney(box,slope){
 const pitch=Math.atan(slope)
 box(0,.045,0,.84,.12,.84*Math.hypot(1,slope),zinc,0,pitch)
 box(0,.51,0,.62,2.12,.54,0xa97454,33)
 box(0,1.56,0,.73,.14,.65,pale)
 box(0,1.64,0,.61,.046,.50,metal)
 for(const u of [-.23,.23])box(u,1.76,0,.085,.29,.40,zinc)
 box(0,1.945,0,.78,.11,.7,metal)
}

function dormer(box,slope,kind,tone){
 const shed=kind==='schlepp',wide=kind==='gross'
 const w=wide?2.51:shed?1.36:1.28,h=wide?1.40:1.17,r=w/2
 const depth=h/slope+.02
 // Die Rückseiten schneiden die Dachfläche. Fuss und seitlicher Anschluss
 // der Gauben bleiben innerhalb der geneigten Fläche.
 box(0,h/2-.055,-depth/2,w,h+.11,depth,shed?zinc:wood,19)
 if(shed){
   // Schleppdach mit geringerer Neigung als die tragende Dachfläche.
   const p=.15,d=(h+.08)/(slope-p),length=(d+.19)*Math.hypot(1,p)
   box(0,h+.035+p*(d-.19)/2,-(d-.19)/2,w+.17,.095,length,0x72827c,0,Math.atan(p))
   box(0,h-.01,.169,w+.21,.09,.08,0x48665d)
   for(const u of [-r,r])box(u,h/2,.006,.055,h,.07,metal)
 }else{
   // Die untere Hälfte des diagonal gestellten Vierkants steckt in der
   // Gaubenwand. So bleibt der Dreiecksgiebel bis zum First geschlossen.
   const q=r*Math.SQRT2,back=(h+r+.07)/slope
   box(0,h,-back/2-.006,q,q,back,wood,19,0,Math.PI/4)
   for(const dir of [-1,1]){
     const roll=-dir*Math.PI/4,u=dir*(r+.10)/2
     box(u,h+r/2+.008,-back/2+.065,q+.19,.12,back+.31,tone,31,0,roll)
     box(u,h+r/2-.011,.210,q+.18,.12,.116,metal,0,0,roll)
   }
   box(0,h+r+.062,-back/2+.066,.155,.116,back+.36,tone)
 }
 // Rahmen, dunkle Fenstertiefe und Fensterbank vor der Stirnseite.
 const W=w-.32,H=h-.21
 box(0,h/2+.016,.018,W+.03,H,.054,frame)
 box(0,h/2+.016,.057,W-.11,H-.125,.045,glass)
 const n=wide?4:2
 for(let i=1;i<n;i++)box((i/n-.5)*W,h/2+.016,.087,.044,H-.065,.04,frame)
 box(0,.125,.105,W+.15,.066,.21,zinc)
}

// Überstand von der Kante bis zum ersten annähernd parallelen Wandsegment.
function overhang(rings,x,z,c,s){
 let depth=Infinity
 for(const r of rings)for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){
   const dx=r[i]-r[j],dz=r[i+1]-r[j+1]
   const span=dx*c-dz*s
   if(Math.abs(span)<Math.hypot(dx,dz)*.94||!span)continue
   const u=((x-r[j])*c-(z-r[j+1])*s)/span
   if(u<0||u>1)continue
   const d=(x-r[j]-u*dx)*s+(z-r[j+1]-u*dz)*c
   if(d>-.1)depth=Math.min(depth,d)
 }
 return depth<2.7?Math.max(.08,depth):.09
}

function trim(kit,{roofs,rings},tone){
 const seen=new Set()
 for(let i=0;i<roofs.length;i+=9)for(let j=0;j<9;j+=3){
   const a=i+j,b=i+(j+3)%9,t=i+(j+6)%9
   const x=(roofs[a]+roofs[b])/2,z=(roofs[a+2]+roofs[b+2])/2
   const y=(roofs[a+1]+roofs[b+1])/2,rise=roofs[t+1]-y
   const dx=roofs[b]-roofs[a],dz=roofs[b+2]-roofs[a+2],len=Math.hypot(dx,dz)
   const dy=roofs[b+1]-roofs[a+1]
   if(len<1.2)continue
   const key=[x,y,z].map(v=>Math.round(v*20)).join('/')
   if(seen.has(key))continue
   if(Math.abs(dy)>.08){
     // Ein Grat verbindet zwei abfallende Flächen. Innere Dreieckskanten,
     // Kehlen und freie Ortgänge erhalten keine Deckziegel.
     if(Math.abs(dy)<.5||Math.abs(dy)>len*1.2)continue
     const u=.20*dz/len,v=-.20*dx/len
     const l=surface(roofs,x-u,z-v),r=surface(roofs,x+u,z+v)
     if(l&&r&&Math.abs(y-l.y)<.31&&Math.abs(y-r.y)<.31&&y-(l.y+r.y)/2>.049){
       seen.add(key)
       kit.box(x,y+.035,z,.18,.13,Math.hypot(len,dy)+.04,tone,0,-Math.atan2(dy,len),Math.atan2(dx,dz))
     }
     continue
   }
   if(Math.abs(rise)<.35)continue
   const side=(roofs[t]-x)*dz-(roofs[t+2]-z)*dx
   const slope=Math.abs(rise*len/side)
   if(slope<.29||slope>1.66)continue
   const sign=Math.sign(side),c=dx/len*sign,s=-dz/len*sign
   seen.add(key)
   // Horizontale Zwischenkanten einer tessellierten Dachfläche übergehen.
   const beyond=surface(roofs,x+s*.14,z+c*.14)
   if(beyond&&Math.abs(beyond.y-(y-Math.sign(rise)*slope*.14))<.045)continue
   const box=basis(kit,x,y,z,Math.atan2(s,c))
   if(rise<0){
     box(0,.023,0,len+.04,.151,.192,tone,31)
     continue
   }
   const d=overhang(rings,x,z,c,s)
   box(0,-.078,-d/2,len,.163,d+.025,wood,19)
   box(0,-.066,.012,len+.02,.148,.066,0x453834)
   box(0,-.075,.111,len,.117,.152,zinc)
   box(0,-.006,.163,len,.047,.041,0xb1b4a9)
   if(d<.42)continue
   const n=Math.floor(len/1.03)
   for(let k=0;k<n;k++)box(len*((k+.5)/n-.5),-.211,-d/2,.128,.123,d-.065,wood,19)
 }
}

// Solarfelder nach den erkennbaren Reihen im Orthofoto. Den Mittelpunkt
// jeder Gruppe und die Orientierung aus einem Dachsegment übernehmen.
// Grate, Dachfenster und benachbarte Modulreihen bleiben frei.
const solar={
 ...pitchedSolar,
 191988631:[[-134.21,-537.55,12,2]], // Fluhstrasse 11
 191068630:[[-105.73,53.22,8,4],[-99.15,54.52,8,4]], // Weidweg 5
 191147610:[[-120.47,11.98,9,2]], // Weidweg 6
 502116884:[[821.73,78.94,39,9]], // Krummackerweg 5a
 502117160:[[-464.7,-158.8,28,6]], // Bernstrasse 4
 9017401:[[-664.55,-238.13,18,25]], // Langenthalstrasse 15
 190649648:[[-681.18,-198.31,35,9],[-683.66,-210.27,35,9]], // Langenthalstrasse 17
 190618068:[[-1225.55,-727.57,17,15]], // Langenthalstrasse 51a
 190619397:[[-1250.44,309.05,40,22]], // Bernstrasse 62
 191718791:[[242.22,92.03,14,3]], // Dach über der Sporthalle am Dornackerweg
 191791121:[[313.81,41.23,22,5],[316.32,32.20,21,3]], // Dornackerweg 5
 1441202:[[330.71,-350.83,23,8],[314.78,-359.95,6,3]], // Höhenweg 6
 1441245:[[303.73,-235.64,8,4],[309.12,-234.04,8,3]], // Staldenstrasse 8
 1441677:[[358.09,-39.44,4,2],[366.13,-39.06,3,2],[364.95,-33.02,3,2]], // Friedhofweg 20
 1441679:[[415.78,-20.81,8,2],[416.73,-25.38,7,2],[404.58,-28.34,4,2],
   [401.44,-30.22,4,2],[410.12,-23.04,4,2]] // Friedhofweg 24
}
function moduleRow(box,u,v,tilt,d){
 const c=Math.cos(tilt),s=Math.sin(tilt)
 box(u,.078*c-v*s,.078*s+v*c,1.044,.097,d,0x9da7a8,0,tilt)
 box(u,.14*c-v*s,.14*s+v*c,.988,.029,d-.053,0x263643,0,tilt)
 box(u,.158*c-v*s,.158*s+v*c,.98,.012,.024,0x586a72,0,tilt)
}
function solarRoof(kit,house){
 if(house.id===9017370){
   // Flache Reihen auf dem Flachdach der Hofmattstrasse 4.
   const box=basis(kit,118.42,22.55,-107.07,-.381)
   for(let i=0;i<11;i++)for(let j=0;j<2;j++){
     const u=.65+1.08*i,v=.80+j*1.34
     moduleRow(box,u,v,0,1.27)
   }
   return
 }
 const occupied=[]
 for(const [type,points] of Object.entries(quarters[house.id]??{})){
   for(let i=0;i<points.length;i+=2){
     const x=points[i],z=points[i+1]
     if(type==='fenster')occupied.push([x,z,.83,1.18])
     else if(type==='kamin')occupied.push([x,z,1.03,1.15])
     else{
       const f=surface(house.roofs,x,z)
       if(!f)continue
       const depth=1.98/f.slope
       occupied.push([x-Math.sin(f.yaw)*depth/2,z-Math.cos(f.yaw)*depth/2,1.84,depth*1.63])
     }
   }
 }
 for(const [x,z,n,m] of solar[house.id]??[]){
   const face=surface(house.roofs,x,z,.029)
   if(!face)continue
   const {slope,yaw}=face,c=Math.cos(yaw),s=Math.sin(yaw)
   const tilt=Math.atan(slope),len=1.276,proj=Math.cos(tilt)
   const box=basis(kit,x,face.y,z,yaw)
   const fits=(u,v)=>{
     const q=surface(house.roofs,x+c*u+s*v*proj,z-s*u+c*v*proj,.029)
     return q&&Math.abs(q.y-(face.y-v*Math.sin(tilt)))<.061
   }
   for(let i=0;i<n;i++)for(let j=0;j<m;j++){
     const u=(i-(n-1)/2)*1.071,v=(j-(m-1)/2)*len
     if(![-1,1].every(a=>[-1,1].every(b=>fits(u+.52*a,v+len*.49*b))))continue
     const px=x+c*u+s*v*proj,pz=z-s*u+c*v*proj
     if(occupied.some(([a,b,w,d])=>Math.abs((a-px)*c-(b-pz)*s)<(1.05+w)/2&&
       Math.abs((a-px)*s+(b-pz)*c)<(1.26+d)*proj/2))continue
     occupied.push([px,pz,1.044,len-.025])
     moduleRow(box,u,v,tilt,len-.025)
   }
 }
}

// Flache Attiken und niedrige Pultdächer. Der Vorzeichenwechsel
// beim Gierwinkel entspricht der nach Süden laufenden Z-Achse.
// Je Feld: Mitte, Yaw, Anzahl Spalten und Reihen, Modulabstand.
const banks={
 1441422:[[-904.01,-100.72,-.215,7,17,1.30],[-897.56,-105.88,-.215,10,5,1.28],
          [-895.41,-91.9,-.215,5,5,1.28]], // Roggenweg 8
 191124814:[[-101.18,12.18,-.152,2,4,1.63],[-97.88,12.67,-.152,2,4,1.63],
            [-83.19,14.91,-.152,6,4,1.64]], // Weidweg 4
 1441009:[[-94.84,-497.88,-.297,4,6,1.34],[-87.18,-498.38,-.297,6,3,1.36]], // Mühlerain 6
 190673128:[[848.19,-248.04,.425,14,4,1.27],[857.03,-245.72,.425,6,4,1.33]], // Bergstrasse 16
 190959389:[[-162.93,-391.09,-.283,16,1,1.58]], // Hohlenstrasse 4a
 9017516:[[-360.42,-337.02,-.391,19,5,1.37],[-367.43,-345.84,-.391,9,6,1.33]], // Walkestrasse 11
 1441229:[[217.23,-398.24,-.051,2,2,1.21]], // Thomasbodenstrasse 19b
 1441098:[[-330.74,-439.82,.046,4,11,1.28],[-324.49,-440.09,.046,4,11,1.28]], // Spitalstrasse 28
 191745903:[[-227.85,-74.87,-.145,14,6,1.41]], // Heimstrasse 16
 190617675:[[409.91,27.91,-.337,8,5,1.39]], // Meisenweg 2
 191271150:[[345.78,43.02,-.204,10,2,1.32],[350.89,50.24,-.204,7,2,1.28]] // Dornackerweg 9
}
function roofHeight(mesh,x,z){
 let y=-Infinity
 for(let i=0;i<mesh.length;i+=9){
   const a=mesh[i],b=mesh[i+2],dx=mesh[i+3]-a,dz=mesh[i+5]-b
   const ex=mesh[i+6]-a,ez=mesh[i+8]-b,d=dx*ez-ex*dz
   if(Math.abs(d)<1.e-4)continue
   const t=((x-a)*ez-(z-b)*ex)/d,u=(dx*(z-b)-dz*(x-a))/d
   if(t<0||u<0||t+u>1)continue
   y=Math.max(y,mesh[i+1]*(1-t-u)+t*mesh[i+4]+u*mesh[i+7])
 }
 return y
}
function flatSolar(kit,house){
 for(const [x,z,yaw,n,m,len] of banks[house.id]){
   const c=Math.cos(yaw),s=Math.sin(yaw)
   const at=(u,v)=>roofHeight(house.roofs,x+c*u+s*v,z-s*u+c*v)
   const base=at(0,0)
   const box=basis(kit,x,base,z,yaw)
   for(let i=0;i<n;i++)for(let j=0;j<m;j++){
     const u=(i-(n-1)/2)*1.075,v=(j-(m-1)/2)*len
     if(![-1,1].every(l=>[-1,1].every(r=>Math.abs(at(u+.54*l,v+.50*len*r)-base)<.052)))continue
     moduleRow(box,u,v,0,len-.11)
   }
 }
}

// Auf den abgestuften Wohnblöcken sind die unteren Flächen begehbare
// Vorbauten bzw. Dachstreifen. Nur die freien Aussenkanten der
// ausgewählten Stufen erhalten eine Brüstung. Über der Attika liegen
// eine helle Einfassung und die aus dem Luftbild abgelesenen Lichtkuppeln.
const stepped={
 3071685:[28.75],9010570:[29.79],3071684:[31.28], // Eichenweg 3 bis 7
 9010567:[44.74],9017481:[36.04], // Rüttistaldenstrasse 18 und 24
 191124814:[21.40], // Weidweg 4
 1441009:[21.56],1441014:[20.12], // Mühlerain 6 und 12
 190673128:[31.92], // Bergstrasse 16
 1441099:[.72,-1.36,-309.85,-405.03,-310.24,-402.49,-310.31,-399.55],
 1441103:[1.41,-.72,-285.62,-431.66,-285.62,-439.06], // Hohlenstrasse 1 und 3
 190959389:[3.40], // Hohlenstrasse 4a
 502116535:[2.79],9017516:[2.77], // Walkestrasse 2a und 11
 9010555:[7.80,6.81], // Bernstrasse 6
 1441098:[1.02,-1.11], // Spitalstrasse 28
 191133195:[7.47,5.17,133.33,-278.06], // Mühleweg 9
 191133350:[7.06,4.90,108.77,-298.59], // Mühleweg 11
 191133351:[3.34],191133352:[3.34],191133353:[3.34], // Mühleweg 13
 190620629:[25.14,23.27,719.51,123.10], // Eriswilstrasse 39
 190620631:[22.33,20.45,732.96,100.94], // Eriswilstrasse 41
 191271150:[34.67],191271151:[35.29], // Dornackerweg 9 und 11
 191745903:[14.14,10.81], // Heimstrasse 16
 3071707:[18.29],3071708:[18.29], // Höhenweg 2
 190617675:[27.68], // Meisenweg 2
 190619461:[5.96,3.91,-26.85,-299.67], // Sonneggstrasse 2
 190619463:[5.96,4.28,-3.42,-299.28,17.43,-289.44] // Sonneggstrasse 4
}
function stepEdges(kit,{id,roofs}){
 const [top,lower,...lights]=stepped[id]
 const perimeter=new Map()
 for(let i=0;i<roofs.length;i+=9){
   const y=roofs[i+1]
   if(Math.abs(roofs[i+4]-y)>.06||Math.abs(roofs[i+7]-y)>.06)continue
   const high=Math.abs(y-top)<.062
   if(!high&&!(Math.abs(y-lower)<.062))continue
   for(let k=0;k<9;k+=3){
     const a=i+k,b=i+(k+3)%9,x=(roofs[a]+roofs[b])/2,z=(roofs[a+2]+roofs[b+2])/2
     const dx=roofs[b]-roofs[a],dz=roofs[b+2]-roofs[a+2],w=Math.hypot(dx,dz)
     if(w<.37)continue
     const key=[x,z,y,w].map(v=>Math.round(v*80)).join('/')
     if(perimeter.has(key))perimeter.delete(key)
     else perimeter.set(key,{high,x,y,z,dx,dz,w})
   }
 }
 for(const {high,x,y,z,dx,dz,w} of perimeter.values()){
   // Die freie Seite ist weder Hauswand noch ein benachbartes Dach.
   const u=dz*.207/w,v=-dx*.207/w
   if(Math.min(roofHeight(roofs,x+u,z+v),roofHeight(roofs,x-u,z-v))>y-.27)continue
   const box=basis(kit,x,y,z,-Math.atan2(dz,dx))
   box(0,.054,0,w+.032,.129,.114,0xe0d7c6)
   if(high)continue
   const n=Math.ceil(w/1.5)
   box(0,1.009,0,w+.03,.065,.08,0x444f52)
   for(let i=0;i<n;i++){
     box(w*(i/n-.5),.541,0,.057,.94,.055,0x414d53)
     box(w*((i+.5)/n-.5),.548,0,w/n-.054,.847,.037,0x758f94,8)
   }
 }
 for(let i=0;i<lights.length;i+=2){
   const x=lights[i],z=lights[i+1]
   if(Math.abs(roofHeight(roofs,x,z)-top)>.075)continue
   kit.box(x,top+.121,z,1.33,.293,1.33,0xefe4d0)
   kit.box(x,top+.288,z,1.097,.089,1.097,0x53707f)
 }
}

// Industriestrasse 1 bis 10. Sichtbare Dachlichter nach SWISSIMAGE
// 2024. Mitte X/Z, Gierwinkel, Zahl und Achsabstände, Breite und Tiefe.
// Bei Nr. 3a bleiben die höheren Dachfelder über dem Mittelgang frei.
const factoryLights={
 9010562:[[1341.35,-122.96,-.493,14,1,3.25,0,1.01,1.93]],
 502116906:[[1387.43,-103.12,-.495,5,2,5.97,5.42,1.19,2.13]],
 502116903:[[1329.39,-70.85,-.494,7,1,4.83,0,1.82,31.42],
            [1363.36,-52.53,-.494,3,1,4.83,0,1.82,31.42]],
 9010563:[[1284.41,19.54,-.556,6,6,8.62,8.64,2.38,1.37]],
 502116900:[[1334.03,-25.83,-.558,4,1,4.16,0,2.99,1.59]],
 502116909:[[1129.21,104.87,-.626,7,1,5.39,0,1.52,2.23],
            [1117.38,114.24,-.626,4,1,5.39,0,1.52,2.23]]
}

function factoryRoof(kit,{id,roofs}){
 for(const [x,z,yaw,n,m,du,dv,w,d] of factoryLights[id]){
   const c=Math.cos(yaw),s=Math.sin(yaw)
   for(let i=0;i<n;i++)for(let j=0;j<m;j++){
     const a=du*(i-(n-1)/2),b=dv*(j-(m-1)/2)
     const X=x+c*a+s*b,Z=z-s*a+c*b
     const at=(u,v)=>roofHeight(roofs,X+c*u+s*v,Z-s*u+c*v)
     const y=at(0,0),slope=(at(0,-d/2)-at(0,d/2))/d
     // Jedes Lichtband sitzt auf einer zusammenhängenden Dachfläche.
     // Einen First, eine Stufe oder einen freien Rand nie überbrücken.
     if(!Number.isFinite(y+slope)||Math.abs(slope)>.41)continue
     const fits=u=>[-d/2,0,d/2].every(v=>Math.abs(at(u,v)-y+slope*v)<.065)
     if(!fits(-w/2)||!fits(w/2))continue
     const box=basis(kit,X,y,Z,yaw),pitch=Math.atan(slope)
     const length=d*Math.hypot(1,slope)
     box(0,.091,0,w,.232,length,0x7c8682,0,pitch)
     box(0,.218,0,w-.142,.119,length-.135,0xb2c3c7,34,pitch)
     const count=Math.ceil(d/2.95)
     for(let k=1;k<count;k++){
       const v=d*(k/count-.5)
       box(0,.294-slope*v,v,w-.073,.063,.084,0xe1dfce,0,pitch)
     }
   }
 }
}

// Rüttistaldenstrasse 24. Zwölf Lichtbänder und die unterbrochenen
// Solarfelder auf beiden Hallenteilen nach SWISSIMAGE 2024. Ortsbasis
// an der südwestlichen Gebäudeecke, entlang der 90.6 m langen Wand.
function hallRoof(kit,house){
 const x=1146.67,z=-48.78,yaw=-.5445
 const y=roofHeight(house.roofs,1208.39,-63.94)
 if(!Number.isFinite(y))return
 const box=basis(kit,x,y,z,yaw)
 for(let j=0;j<12;j++){
   const v=-4.57-j*8.277
   box(45.38,.128,v,88.56,.281,2.76,0xb7b6af)
   box(45.38,.291,v,88.38,.084,2.49,0x91a7ad)
   for(let k=0;k<=22;k++)box(1.22+4.014*k,.342,v,.094,.046,2.55,0xd3d1c4)
 }
 // Ein Träger je Feld, mit erhabenen Fugen zwischen den Modulen.
 function field(l,r,b,t){
   const u=(l+r)/2,v=-(b+t)/2,w=r-l,d=t-b
   const n=Math.round(w/1.25),m=Math.round(d/1.68)
   box(u,.069,v,w,.164,d,0x97958a)
   box(u,.153,v,w-.096,.062,d-.096,0x273746)
   for(let i=1;i<n;i++)box(l+w*i/n,.182,v,.032,.029,d-.112,0x65737c)
   for(let j=1;j<m;j++)box(u,.182,-b-d*j/m,w-.112,.029,.032,0x65737c)
 }
 for(const [l,r] of [[2.67,14.55],[15.03,26.21],[44.16,56.12],[56.82,69.02]])field(l,r,99.88,127.08)
 field(29.46,41.31,99.88,108.49)
 const rows=[
   [],[[5.88,29.14]],[[5.88,54.32]],[[5.88,54.32]],
   [[5.88,54.32]],[[12.49,61.06]],[[12.49,29.84],[35.97,65.84]],[],
   [[5.88,30.65],[35.90,64.11]],[[5.88,59.48]],[[5.88,54.15]]
 ]
 for(const [j,spans] of rows.entries()){
   const b=6.27+8.277*j
   for(const [l,r] of spans)field(l,r,b,b+4.83)
 }
 box(33.94,.91,-118.51,5.14,1.84,5.43,0x96958d)
 box(33.94,1.89,-118.51,5.49,.183,5.76,0xc4bcac)
}


export function roofDetails({kit,buildings,dachformen}){
 for(const house of buildings){
   ridgeDetails[house.id]?.(kit,house,roofHeight)
   if(glasshouses.has(house.id))greenhouseRoof(kit,house)
   if(stepped[house.id])stepEdges(kit,house)
   if(house.id===9017481)hallRoof(kit,house)
   if(factoryLights[house.id])factoryRoof(kit,house)
   if(banks[house.id])flatSolar(kit,house)
   if(solar[house.id]||house.id===9017370)solarRoof(kit,house)
   const data=details[house.id]??quarters[house.id]
   if(!data)continue
   const tone=data.ton??surveyRoof(house.id)??0x885e46
   trim(kit,house,tone)
   for(const kind of ['giebel','gross','schlepp','fenster','kamin']){
     const points=data[kind]
     if(!points)continue
     for(let i=0;i<points.length;i+=2){
       const x=points[i],z=points[i+1],face=surface(house.roofs,x,z)
       if(!face)continue
       const box=basis(kit,x,face.y,z,face.yaw)
       if(kind==='kamin'){
         chimney(box,face.slope)
         dachformen?.sperre(x,face.y+2,z,.84,.84,face.yaw)
       }
       else if(kind==='fenster')skylight(box,face.slope)
       else if(data.ton||face.slope>=.415){
         dormer(box,face.slope,kind,tone)
         const h=kind==='gross'?2.66:kind==='schlepp'?1.4:1.85
         const d=h/face.slope/2
         dachformen?.sperre(x-Math.sin(face.yaw)*d,face.y+h,z-Math.cos(face.yaw)*d,
           kind==='gross'?2.7:1.53,2*d+.28,face.yaw)
       }
     }
   }
 }
}

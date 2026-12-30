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

export function roofColour(id){return details[id]?.ton}

const zinc=0x6f7774, metal=0x36393b, wood=0x71523d, frame=0xf1ead7
const glass=0x365160, pale=0xd9ccaf

// An vereinzelten Stellen liegen zwei Dächer übereinander. Nur die oberste
// geneigte Fläche trägt Aufbauten. Senkrechte Giebelabschlüsse auslassen.
function surface(roofs,x,z){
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
   if(slope>=.29&&slope<1.66)best={y,slope,yaw:Math.atan2(dx,dz)}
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

export function roofDetails({kit,buildings}){
 for(const house of buildings){
   const data=details[house.id]
   if(!data)continue
   trim(kit,house,data.ton)
   for(const kind of ['giebel','gross','schlepp','fenster','kamin']){
     const points=data[kind]
     if(!points)continue
     for(let i=0;i<points.length;i+=2){
       const x=points[i],z=points[i+1],face=surface(house.roofs,x,z)
       if(!face)continue
       const box=basis(kit,x,face.y,z,face.yaw)
       if(kind==='kamin')chimney(box,face.slope)
       else if(kind==='fenster')skylight(box,face.slope)
       else dormer(box,face.slope,kind,data.ton)
     }
   }
 }
}

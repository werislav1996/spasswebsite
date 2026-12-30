// Pausenplatz Städtli. Achsen, abgegrenzte Zonen und Korbstandorte aus
// SWISSIMAGE 2024 ©swisstopo. Höhe und Netze sind rekonstruiert.
const steel=0x717879,rim=0x403d38,cord=0xa7a79a

function hoop({kit:k,height,ground},x,z,side,angle){
 const yaw=angle+side*Math.PI/2,dx=Math.cos(yaw),dz=-Math.sin(yaw)
 const y=height(x,z)
 const p=(u,h,v)=>[x+dx*u-dz*v,y+h,z+dz*u+dx*v]
 const wire=(start,end,w,c)=>k.wire(...start,...end,w,c)
 const box=(u,h,v,w,H,d,c)=>k.box(...p(u,h,v),w,H,d,c,0,0,yaw)
 ground.post(x,z,.082)
 wire(p(0,-.06,0),p(0,3.57,0),.119,steel)
 wire(p(0,.1,0),p(0,1.18,0),.126,0x848988)
 wire(p(0,3.26,0),p(0,3.26,.43),.088,steel)
 wire(p(0,2.77,0),p(0,3.14,.41),.052,steel)
 // Oben abgerundetes, helles Brett am Einzelpfosten.
 box(0,3.32,.425,1.325,.77,.062,0xe4e1cf)
 for(let i=0;i<5;i++)box(0,3.727+.04*i,.425,1.31-i*i*.042,.045,.06,0xe4e1cf)
 for(const s of [-1,1]){
   box(.289*s,3.25,.468,.05,.451,.026,rim)
   box(0,3.25+.2*s,.468,.609,.048,.026,rim)
 }
 box(0,3.05,.514,.111,.07,.127,rim)
 const at=(i,r,h)=>p(r*Math.sin(i*Math.PI/8),h,.809+r*Math.cos(i*Math.PI/8))
 for(let i=0;i<16;i++){
   wire(at(i,.232,3.05),at(i+1,.232,3.05),.028,rim)
   for(const s of [-1,1])wire(at(i,.232,3.05),at(i+s*2,.118,2.672),.01,cord)
 }
}

export function basketball(model,project,points){
 if(model.kit&&model.ground)schoolYard(model)
 // Drei annähernd quadratische Felder hinter der südlichen
 // Schulhausecke, das mittlere mit Diagonalkreuz.
 const square=(u,v)=>[282.96+1.955*u-.283*v,18.56+.283*u+1.955*v]
 const stroke=(u,v,a,b)=>{
   const t=.023/Math.hypot(a-u,b-v),x=(b-v)*t,z=(u-a)*t
   project([square(u+x,v+z),square(a+x,b+z),square(a-x,b-z),square(u-x,v-z)],points,model.height)
 }
 for(let u=0;u<=3;u++)stroke(u,0,u,1)
 for(let v=0;v<=1;v++)stroke(0,v,3,v)
 stroke(1,0,2,1)
 stroke(1,1,2,0)
 // Vom Mittelpunkt aus. Die östliche Linie liegt 1.47 m weiter nördlich.
 const angle=Math.atan2(1.47,24.3),dx=Math.cos(angle),dz=-Math.sin(angle)
 const at=(u,v)=>[266.68+u*dx-v*dz,13.27+u*dz+v*dx]
 const paint=poly=>project(poly.map(([u,v])=>at(u,v)),points,model.height)
 const rect=(x,z,u,v)=>paint([[x,z],[u,z],[u,v],[x,v]])
 const h=.035
 function circle(x,r){
   const p=(i,d)=>[x+d*Math.cos(i*Math.PI/20),d*Math.sin(i*Math.PI/20)]
   for(let i=0;i<40;i++)paint([p(i,r-h),p(i,r+h),p(i+1,r+h),p(i+1,r-h)])
 }
 circle(0,1.807)
 rect(-h,-7.25,h,7.25)
 for(const s of [-1,1]){
   const u=12.16*s
   rect(-12.16,s*7.25-h,12.16,s*7.25+h)
   rect(u-h,-7.28,u+h,7.28)
   rect(s*6.35-h,-2.43,s*6.35+h,2.43)
   for(const v of [-2.43,2.43])rect(s*6.35,v-h,u,v+h)
   circle(s*10.38,1.234)
   if(model.kit&&model.ground)hoop(model,...at(s*11.38,0),-s,angle)
 }
}

// Am Hang zum Kindergarten stehen auf der Wiese drei runde Betonkörper.
// Die drei Sitzwürfel am Weg haben dagegen eine quadratische Grundfläche.
function schoolYard({kit:k,height,ground}){
 for(const [x,z] of [[282.2,23.23],[286.72,24.75],[297.95,24.2]]){
   const y=height(x,z)
   ground.post(x,z,.245)
   k.cyl(x,y+.192,z,.406,.805,.406,0x9a9280)
   k.cyl(x,y+.615,z,.505,.118,.505,0xa69f90)
 }
 for(const [x,z] of [[279.96,25.62],[279.82,27.09],[279.04,27.23]]){
   const y=height(x,z)
   ground.post(x,z,.252)
   k.box(x,y+.138,z,.413,.522,.413,0x52473c,0,0,.26)
   k.box(x,y+.419,z,.476,.071,.476,0x78634d,0,0,.26)
 }
}

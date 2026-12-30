// Blumenweg 1, 3a und 3b. Dachaufbauten und Vorsprünge nach SWISSIMAGE
// 2024, Höhen nach swissSURFACE3D (©swisstopo). Rahmen, Geländer und
// Materialdetails sind angenähert. Alle Masse folgen dem jeweiligen First.
const homes=new Set([191751631,191751712,191751711])
const zinc=0x9aa4a5,edge=0x4d565b,frame=0x343c40,pale=0xd8d7cb,glass=0x495e6d

export function flowerRoofs({kit,buildings,height}){
 for(const {id,roofs} of buildings){
   if(!homes.has(id))continue
   // Die drei Ergänzungsbauten sind Satteldächer mit je zwei Traufen.
   let high=-Infinity,low=Infinity
   for(let i=1;i<roofs.length;i+=3){
     high=Math.max(high,roofs[i]);low=Math.min(low,roofs[i])
   }
   let left,right,north
   for(let i=0;i<roofs.length;i+=3){
     const x=roofs[i],z=roofs[i+2]
     if(roofs[i+1]===high){
       if(!left||x<left.x)left={x,z}
       if(!right||x>right.x)right={x,z}
     }else if(!north||x<north.x)north={x,z}
   }
   if(!north||left.x===right.x)continue
   const span=Math.hypot(right.x-left.x,right.z-left.z)
   const dx=(right.x-left.x)/span,dz=(left.z-right.z)/span,yaw=Math.atan2(dz,dx)
   const ox=(right.x+left.x)/2,oz=(right.z+left.z)/2
   const point=(u,v)=>[ox+dx*u+dz*v,oz-dz*u+dx*v]
   const box=(u,y,v,w,h,d,tone,mode=0,pitch=0,roll=0)=>{
     const [x,z]=point(u,v)
     kit.box(x,y,z,w,h,d,tone,mode,pitch,yaw,roll)
   }
   const bed=(u,v)=>height(...point(u,v))
   const run=(left.x-north.x)*dz+(left.z-north.z)*dx
   if(run<=0)continue
   const pitch=(high-low)/run,depth=run+.88,width=span+.94
   const eave=high-depth*pitch
   saddle(box,bed,high,pitch,depth,width)
   gardenGable(box,high,pitch,depth,eave)
   gardenRoof(box,bed,run-.38)
   entranceDeck(box,bed,run-.38)
 }
}

function saddle(box,bed,high,pitch,depth,width){
 const angle=Math.atan(pitch),stretch=Math.hypot(1,pitch)
 const bottom=high-pitch*depth
 for(const side of [-1,1]){
   const v=side*depth
   box(0,(bottom+high)/2+.01,v/2,width,.128,depth*stretch,0x61656b,31,side*angle)
   for(const end of [-1,1])
     box(end*width/2,(bottom+high)/2-.016,v/2,.088,.195,depth*stretch+.05,edge,0,side*angle)
   // Traufbrett, Rinne mit heller Bördelkante und Fallrohr am Westgiebel.
   box(0,bottom-.088,v,width,.19,.104,frame)
   box(0,bottom-.11,v+side*.104,width+.13,.122,.156,zinc)
   box(0,bottom-.033,v+side*.181,width+.16,.043,.041,pale)
   const x=-4.94,wall=v-side*1.16,foot=bed(x,wall)
   box(x,bottom-.24,(v+wall)/2,.091,.09,1.4,edge,0,-side*.15)
   box(x,(foot+bottom-.27)/2,wall,.093,bottom-.27-foot,.093,edge)
   for(const y of [foot+.38,bottom-.6])box(x,y,wall,.118,.062,.116,zinc)
 }
 box(0,high+.075,0,width+.14,.132,.205,frame)

 // Zwei ungleich lange Dachfenster, das grosse zweiteilig.
 function light(u,v,d,double){
   function plate(offset,level,w,h,len,tone){
     const z=v+offset
     box(u,high+z*pitch+level,z,w,h,len*stretch,tone,0,-angle)
   }
   plate(0,.122,1.28,.09,d+.084,frame)
   plate(0,.184,1.15,.053,d-.045,zinc)
   plate(0,.228,1.024,.038,d-.18,glass)
   plate(d/2-.06,.253,1.14,.049,.086,pale)
   plate(-d/2+.015,.22,1.18,.049,.08,edge)
   if(double)plate(.045,.264,1.12,.041,.064,zinc)
 }
 light(-3.53,-depth+.99,1.04,false)
 light(1.09,-depth+1.17,1.91,true)
 const v=-depth+.77,y=high+pitch*v
 box(4.74,y+.09,v,.48,.052,.46,edge,0,-angle)
 box(4.74,y+.23,v,.23,.34,.224,frame)
 box(4.74,y+.429,v,.32,.07,.34,zinc)
}

function gardenGable(box,high,pitch,depth,eave){
 // Die Kehlen laufen direkt in die südliche Hauptdachfläche.
 const peak=high-1.56,rise=peak-eave-.18,half=2.46,front=depth+.052
 const back=(high-peak)/pitch-.08,length=front-back
 const angle=Math.atan2(rise,half),slant=Math.hypot(half,rise)
 for(const sign of [-1,1]){
   const x=sign*half/2,y=peak-rise/2,roll=-sign*angle
   box(x,y,front-length/2+.06,slant+.12,.126,length+.25,edge,0,0,roll)
   box(x,y-.047,front+.19,slant+.14,.177,.075,pale,0,0,roll)
   for(let j=1;j<=3;j++){
     const t=j/4
     box(sign*half*t,peak-rise*t+.092,front-length/2,.033,.04,length+.327,zinc)
   }
 }
 box(0,peak+.066,front-length/2+.09,.154,.114,length+.314,zinc)
 // Waagrechte Schalung des Dreiecksgiebels unter dem gefalzten Blech.
 const step=rise/12
 for(let i=0;i<12;i++)
   box(0,peak-(i+.5)*step,front-.081,2*half*(i+.58)/12,step+.005,.213,
       i%2?0x958777:0x9e907e,19)
 const y=eave+.681
 box(0,y,front+.046,2.206,.994,.098,frame)
 box(0,y,front+.104,2.08,.864,.05,glass)
 for(const x of [-.385,.385])box(x,y,front+.142,.057,.94,.044,pale)
 box(0,y-.481,front+.15,2.37,.066,.227,zinc)
}

function gardenRoof(box,bed,wall){
 const end=7.835,depth=end-wall,v=(end+wall)/2,top=35.04
 box(0,top,v,5,.086,depth,0x899193,0,.03)
 box(0,top-.083,wall+.05,5.06,.164,.165,edge)
 box(0,top-.154,end-.07,5.05,.191,.142,frame)
 box(0,top-.081,end+.035,5.065,.09,.081,zinc)
 for(let i=-3;i<=3;i++)box(i*.827,top+.05,v,.047,.051,depth+.066,pale,0,.03)
 for(const sign of [-1,1]){
   const u=sign*2.362,z=end-.193,y=bed(u,z)
   box(u,(top+y-.17)/2,z,.101,top-y-.12,.101,frame)
   box(u,y+.064,z,.171,.17,.171,zinc)
   box(u,top-.383,z-.252,.082,.091,.71,edge,0,.754)
   box(sign*2.486,top-.084,v,.098,.14,depth,edge,0,.03)
 }
}

function entranceDeck(box,bed,wall){
 // Die schmale Platte liegt auf dem Geländeversatz zur tieferen Zufahrt.
 const end=7.64,d=end-wall,v=-(wall+end)/2,top=32.464
 box(0,top-.11,v,10.19,.22,d+.09,0xb3afa4)
 box(0,top-.078,-end-.05,10.29,.138,.071,zinc)
 box(0,top+.021,v,10.06,.046,d-.074,0x7a7d78)
 // Die Zufahrt liegt bis zu drei Meter tiefer. Die Stirnwand folgt
 // dem Hang, ohne seitlich in die Wege zu den Eingängen zu ragen.
 const base=Math.min(...Array.from({length:9},(_,i)=>bed((i-4)*1.253,-end)))-.13
 const h=top-.17-base
 box(0,base+h/2,v+.065,10.058,h,d-.13,0x989588,30)
 for(const sign of [-1,1]){
   const u=sign*5.013
   box(u,top+.5,v,.044,.867,d-.068,0x768986,8)
   box(u,top+.961,v,.061,.062,d+.043,edge)
   box(u,top+.496,-wall-.12,.059,.963,.062,frame)
 }
 for(let i=-4;i<=4;i++){
   const u=i*1.253
   box(u,top+.496,-end,.058,.957,.062,frame)
   if(i<4)box(u+.6265,top+.506,-end,1.197,.846,.04,0x708786,8)
 }
 box(0,top+.957,-end,10.115,.066,.078,edge)
 box(0,top+.096,-end,10.104,.052,.073,frame)
}

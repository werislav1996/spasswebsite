import {surface} from './werkhallen.js'
// Schwimmbad Huttwil. Anschlüsse nach AV und SWISSIMAGE. Fünf Bahnen,
// Sprunganlage und Rutschenturm nach den Ortsfotos und dem Badi-Verein.
// Das Beckenwasser mit Rand und den Leitern liegt bereits in water.js.
import {axis} from './plaetze.js'
import {chute} from './rutsche.js'
import {site} from './platzmodell.js'
const pi=Math.PI,steel=0xb1b9b9,grey=0x747d7d,blue=0x4676b4,white=0xfffae9
const yaw=-Math.atan2(14.60,21.45),lane=axis(666.15,-65.09,yaw)

function boards({kit:k,height,ground},level){
 const p=(u,h,v)=>{const [x,z]=lane(u,v);return [x,level+h,z]}
 const box=(u,h,v,w,b,d,c)=>k.box(...p(u,h,v),w,b,d,c,0,0,yaw)
 const rail=(a,b,w=.051)=>k.wire(...p(...a),...p(...b),w,steel)
 for(const [h,v] of [[3,17.391],[1,20.248]]){
   const b=height(...lane(24.876,v))-level-.251
   box(24.876,(b+h-.165)/2,v,.544,h-.165-b,.54,0xc2beb2)
   box(24.19,h-.192,v,3.293,.234,1.131,grey)
   box(22.429,h-.047,v,4.631,.094,.604,0x617e9c)
   for(const s of [-1,1]){
     const side=v+.539*s
     for(const u of [22.65,23.52,24.47,25.64])rail([u,h-.206,side],[u,h+.945,side])
     for(const lift of [.439,.941])rail([22.65,h+lift,side],[25.64,h+lift,side])
     rail([25.6,h+.872,side],[26.998,b+.936,side])
     rail([25.6,h-.268,side],[26.998,b,side],.101)
   }
   const count=Math.ceil((h-b)/.209)
   for(let j=1;j<=count;j++)box(26.998-1.389*j/count,b+(h-b-.146)*j/count,v,.184,.084,.983,steel)
   ground.block([lane(24.23,v-.601),lane(27.024,v-.601),lane(27.024,v+.601),lane(24.23,v+.601)].flat())
 }
 for(let j=1;j<=4;j++){
   const v=j*2.836
   rail([.08,.027,v],[25.81,.027,v],.025)
   for(let i=0;i<50;i++){
     const colour=i<4||i>=46?0xbb3734:i%7<2?white:i%7===3?0xe9ba32:blue
     k.cyl(...p(.331+i*.515,.048,v),.123,.434,.123,colour,0,0,yaw,pi/2)
   }
 }
 // Die Startblöcke am westlichen Kopf halten den Quergang frei.
 for(let i=0;i<5;i++){
   const v=(i+.5)*2.836
   box(-.584,.308,v,.334,.636,.389,steel)
   box(-.584,.658,v,.746,.112,.667,blue)
   ground.post(...lane(-.584,v),.334)
 }
}

function flume(model,level){
 const {THREE:T,kit:k,ground,height}=model
 const cx=653.22,cz=-48.317,base=height(cx,cz),h=6.178,steps=34
 const stair=(i,r)=>[cx+Math.cos(i*.342-1.93)*r,base+h*i/steps,cz+Math.sin(i*.342-1.93)*r]
 k.cyl(cx,base+h/2,cz,.331,h+.613,.331,grey)
 for(let i=0;i<=steps;i++){
   const a=i*.342-1.93
   k.box(...stair(i,.805),1.377,.107,.448,steel,0,0,-a)
   const [x,y,z]=stair(i,1.444),[X,Y,Z]=stair(i+1,1.444)
   k.cyl(x,y+.52,z,.053,1.137,.053,grey)
   if(i<steps)for(const lift of [.522,1.073])k.wire(x,y+lift,z,X,Y+lift,Z,.054,steel)
 }
 ground.post(cx,cz,1.462)
 const top=base+h
 k.box(652.44,top-.084,-48.981,1.977,.163,2.326,grey,0,0,yaw)
 for(const x of [651.52,653.041]){
   k.cyl(x,top+.544,-49.774,.078,1.202,.078,steel)
   k.cyl(x,top+.544,-48.689,.078,1.202,.078,steel)
   k.wire(x,top+1.11,-49.774,x,top+1.11,-48.689,.063,steel)
 }
 // Die liegende Acht kreuzt sich in zwei unterschiedlichen Höhen.
 const points=[[651.85,top+.628,-49.744],[648.371,top+.018,-51.491],
   [646.003,top-.813,-55.968],[644.412,top-1.537,-60.902],
   [641.389,top-2.063,-62.936],[638.276,top-2.379,-61.237],
   [638.86,top-2.761,-57.68],[642.521,top-3.089,-56.144],
   [649.44,top-3.817,-57.467],[652.71,top-4.016,-55.798],
   [652.523,top-4.274,-52.548],[650.101,top-4.515,-51.437],
   [646.453,top-4.907,-52.961],[642.691,level+.883,-57.388],[640.68,level+.533,-60.173]]
 const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
 chute(model,path,blue,'Badi · blaue Wasserrutsche',144,-1,.675)
 for(const [x,z,ids] of [[641.55,-59.34,[3,4,5,6]],[650.12,-54.339,[8,9,10,11]]]){
   const floor=height(x,z)-.45,high=Math.max(...ids.map(i=>points[i][1]))-.723
   k.cyl(x,(high+floor)/2,z,.274,high-floor,.274,grey)
   for(const i of ids){
     const [X,Y,Z]=points[i]
     k.wire(x,Y-.842,z,X,Y-.557,Z,.165,steel)
     k.wire(x,Y-1.441,z,X,Y-.557,Z,.081,grey)
   }
 }
}

export function swimming(model){
 const baths=model.ways.water.filter(a=>a.water.kind==='bath')
 const levelAt=x=>baths.find(({rings:[r]})=>Math.abs(r[0]-x)<.1)?.water.top
 const main=levelAt(677.83),small=levelAt(639.47)
 if(main===undefined||small===undefined)return
 boards(model,main)
 flume(model,small)
 const {box,rod,block}=site(model,652.927,-80.69,yaw)
 box(0,.808,0,2.74,.092,1.522,0x387261)
 for(const u of [-.987,.987])for(const v of [-.608,.608])box(u,.36,v,.083,.844,.083,grey)
 for(const u of [-1.327,0,1.327])box(u,.858,0,.028,.013,1.51,white)
 box(0,.855,0,2.69,.016,.021,white)
 for(const s of [-1,1])rod([0,.766,s*.789],[0,1.045,s*.789],.034,grey)
 box(0,.964,0,.023,.163,1.58,0x41494a)
 block(0,0,2.74,1.53)
}

// Die Garderoben unter der Sonnenterrasse und der offene Kiosk haben
// eigenständige Fronten. Deckenhöhen jeweils aus der gemessenen Wand.
export function bathHouse(model,id,faces){
 if(id!==191973186&&id!==502116845)return false
 const timber=0xbd8650,dark=0x534534,plaster=0xebeae1
 const long=id===191973186
 for(const f of faces){
   f.pitch=0;f.floor=0
   if(f.len<3)continue
   const {p,at,box,panes,door,base,len,ground,k}=surface(model,id,f)
   const a=-Math.atan2(f.dz,f.dx),m=len/2
   const above=f.clear(m,len*.485)
   if(!Number.isFinite(above))continue
   if(long&&f.dx<-.79&&f.dz<-.39&&len>10){
     // Liegende Holzschalung mit Türen und festen Oberlichtern.
     const n=len>20?8:3
     const y=base(m),top=above-.127
     box(m,(y+top-.329)/2,.045,len-.086,top-y+.329,.079,timber,19)
     for(let j=0;j<n;j++){
       const u=(j+.5)*len/n,w=len/n
       const h=base(u)
       box(u-w*.5+.048,(top+h)/2,.113,.079,top-h,.097,dark)
       if(j%3===1){
         panes(u,w-.582,h+1.536,.607,3,0x577282)
         box(u,h+.558,.321,w-.631,.083,.523,timber,19)
         for(const s of [-1,1])box(u+s*(w*.5-.652),h+.22,.385,.087,.652,.376,grey)
         ground.block([at(u-w/2+.32,0),at(u+w/2-.32,0),at(u+w/2-.32,.543),at(u-w/2+.32,.543)].flat())
       }else{
         door(u,1.084,j%2?0x8c623c:0x986234,.022)
         box(u,h+1.12,.263,.886,1.855,.06,j%2?0xa06d43:0x915d36,19)
         box(u-.269,h+.991,.314,.234,.054,.061,steel)
         box(u,h+1.715,.309,.309,.225,.044,white)
         k.sign(String(j+1),...p(u,h+1.715,.335),.194,.178,a,0x353c42,white)
       }
     }
     box(m,above-.164,.121,len,.184,.23,steel)
     if(len>20){
       for(let j=0;j<=26;j++)box(.21+(len-.42)*j/26,10.761,.078,.051,1.18,.059,steel)
       for(const lift of [10.323,10.764,11.352])box(m,lift,.073,len-.25,.047,.067,steel)
       for(let j=0;j<17;j++){
         const u=1.141+1.749*j
         for(const v of [-.938,-5.266])if(j%4===0)box(u,11.677,v,.067,3.121,.068,grey)
       }
       for(const u of [4.635,11.631,18.627,25.623])k.box(...p(u,13.169,-3.09),6.821,.087,4.61,0xe1ca85,0,.073,a)
     }
   }else if(!long&&f.dx>.79&&f.dz>.49){
     const y=base(m),ceiling=f.clear(m,len*.46)
     if(len>11){
       box(m,y+1.395,.073,len-.14,2.814,.135,plaster)
       panes(m-1.473,len-4.061,y+.979,1.217,6,0x557281,.147)
       box(m-1.472,y+.971,.297,len-3.994,.137,.592,timber,19)
       door(len-1.362,1.449,blue)
       box(m,ceiling-.256,.177,3.174,.478,.17,blue)
       k.sign('KIOSK',...p(m,ceiling-.251,.267),1.79,.411,a,white,blue)
       for(const u of [1.18,4.33,7.78]){
         const v=2.171,b=base(u,v)
         k.cyl(...p(u,b+.737,v),.846,.086,.846,white)
         k.cyl(...p(u,b+.342,v),.099,.789,.099,grey)
         for(const s of [-1,1]){
           box(u+.758*s,b+.465,v,.452,.083,.479,0xdb713c)
           box(u+.957*s,b+.716,v,.063,.518,.457,0xdb713c)
           for(const z of [-.163,.163])box(u+.753*s,b+.184,v+z,.333,.531,.041,grey)
         }
         ground.post(...at(u,v),.483)
         for(const t of [-.781,.781])ground.post(...at(u+t,v),.247)
       }
     }else{
       door(1.112,1.434,grey)
       panes(5.861,6.562,y+.986,1.132,6,0x566a74)
     }
     box(m,9.913,1.165,len+.14,.224,2.517,plaster)
     for(const t of [.147,len-.132]){
       const low=base(t,2.269)-.086
       box(t,(low+9.879)/2,2.269,.14,9.879-low,.139,plaster)
       ground.post(...at(t,2.269),.089)
     }
     for(let j=0;j<=14;j++)box(.128+(len-.243)*j/14,10.548,2.351,.041,1.03,.049,steel)
     for(const h of [10.256,11.052])box(m,h,2.351,len,.057,.076,steel)
     box(m,10.97,.085,len-.274,1.852,.199,0x517bac,6)
     box(m,12.022,.139,len+.055,.173,.408,plaster)
     for(const s of [-1,1]){
       const u=m+len*.32*s
       k.cyl(...p(u,10.292,1.57),.491,.529,.491,0xa47b51)
       k.cyl(...p(u,10.981,1.57),.083,.929,.083,dark)
       k.ell(...p(u,11.491,1.57),1.17,1.121,1.172,0x527039,32)
     }
   }else if(len>7){
     const y=base(m)
     panes(m,len*.791,y+1.309,.75,Math.ceil(len/2.251),0x6b8087)
   }
 }
 return true
}

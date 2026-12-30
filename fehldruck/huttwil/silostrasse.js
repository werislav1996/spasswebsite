// Ersatzbauten in der amtlichen Vermessung. Alle Masse der Anbauten
// beziehen sich auf die lokale Fassadenachse, Höhen auf 640 m ü. M.
import {surface} from './werkhallen.js'
import {paneMode} from './windowstyles.js'

const chalk=0xe5daca,metal=0x393c3d,silver=0xa5acae,glass=0x475b61,oak=0x996644
const facade=new Map([[191982542,chalk],[192031574,0xe5dfce],[191946375,0xb0b7b8],
 [502116391,0x755136],[502116995,0x8f6542],[502116427,0x88765b],
 [502116495,0xb0aca0],[190768609,0x946948],[502116420,0x7e5e49]])
export const westHue=id=>facade.get(id)

function window(s,u,w,y,h,n=2){
 const actual=s.panes(u,w,y,h,n,glass,.069,(m,b)=>paneMode(m*893+s.f.x*329+b*579,n===1?1:3))
 if(actual>1.85){
   s.box(u,y+actual-.112,.183,w+.189,.232,.204,0x6b6b63,6)
   s.box(u,y+1,.191,.032,.373,.048,silver)
 }
}

function rail({box},u,y,v,w,side=false,screen=true){
 const part=(i,h,a,b,d,c,m)=>box(u+(side?0:i),y+h,v+(side?i:0),side?d:a,b,side?a:d,c,m)
 for(const h of [.096,1.026])part(0,h,w,.05,.065,metal)
 const n=Math.ceil(w/1.37)
 for(let i=0;i<=n;i++)part(w*(i/n-.5),.51,.055,1.04,.055,metal)
 if(screen)part(0,.559,w-.036,.894,.024,0x626465,8)
 else for(let i=0;i<n*7;i++)part(w*((i+.5)/(n*7)-.5),.556,.027,.934,.027,metal)
}
function planter({box,k,p},u,y,v,span=1.43){
 box(u,y+.196,v,span,.395,.39,metal)
 box(u,y+.398,v,span-.077,.022,.333,0x463829)
 for(let i=0;i<5;i++)k.ell(...p(u+(.196*i-.39)*span,y+.46+Math.sin(i*9)*.062,v),.39,.29+(i%2)*.128,.424,
   [0x64753e,0x7e8c47,0x8d9c53][i%3],23)
}
function seating({box},u,y,v){
 box(u,y+.736,v,1.67,.084,.816,oak)
 for(const d of [-1,1]){
   box(u+d*.636,y+.351,v,.112,.703,.673,metal)
   for(const a of [-1,1]){
     const x=u+.396*a,z=v+d*.743
     box(x,y+.461,z,.453,.08,.468,oak)
     box(x,y+.665,z+d*.21,.45,.431,.065,metal)
     for(const i of [-1,1])box(x+.181*i,y+.226,z,.066,.453,.418,metal)
   }
 }
}

// Silostrasse 9. Die beiden seitlichen Sitzplätze liegen unter Balkonen.
// Der Rücksprung dazwischen bleibt offen. Fensterbänder und Attika folgen
// der Eckverglasung und dem seitlich versetzten Treppenhaus der Fotos.
function flats(model,faces){
 const q=faces.map(f=>surface(model,191982542,f))
 const s=q[1],{box}=s,deck=-2.282,slab=.283,roof=.794,first=-5.368,low=-8.325
 const back=q[9]
 const entry=back.door(12.01,1.864)
 back.canopy(12.01,entry+2.55,3.726,1.352)
 for(const d of [-1,1]){
   const u=12.01+d*1.619
   back.box(u,(roof+entry)/2,.097,.241,roof-entry,.301,chalk,30)
   back.box(u,(roof+entry)/2,.261,.071,roof-entry,.079,metal,6)
 }
 back.box(12.01,-.83,-.43,3.493,3.116,1.274,chalk,30)
 back.box(12.01,.712,-.43,3.647,.29,1.562,metal,6)
 window(back,12.01,1.092,first+.27,1.91,1)
 for(const [j,row] of [
   [0,[[2.01,1.42],[5.04,1.05],[8.614,2.493],[12.838,1.37]]],
   [3,[[1.674,1.63],[5.49,3.046]]],
   [6,[[1.51,1.403],[3.78,1.62]]],
   [8,[[1.794,1.293],[4.033,1.215],[7.33,2.78]]],
   [9,[[1.56,1.485],[4.75,2.431],[8.48,1.04],[15.667,1.463],[18.56,1.615],[22.172,2.92]]]
 ]){
   for(const [u,w] of row)for(const floor of [low,first]){
     const full=j!==9&&w>1.3,small=j===9&&w<1.68
     window(q[j],u,w,floor+(full?.06:small?1.04:.75),full?2.296:small?1.132:1.59,w>2.1?2:1)
     if(full&&floor===first)rail(q[j],u,floor,.233,w+.14,false,false)
   }
 }
 // Die Platten reichen bis zur Aussenkante der vorgestellten Stützen.
 for(const [j,u,w] of [[1,3.79,5.963],[5,4.272,7.194]]){
   const a=q[j],d=2.378
   for(const y of [low,first]){
     window(a,u-w*.261,w*.396,y+.034,2.38,2)
     window(a,u+w*.209,w*.467,y+.034,2.38,3)
   }
   const plinth=Math.min(low-.369,a.base(u,d)-.158)
   a.box(u,(low+plinth)/2,d/2,w,low-plinth,d,0xb8afa3,37)
   for(const y of [first,deck]){
     a.box(u,y-slab/2,d/2,w,slab,d,chalk,30)
     a.box(u,y-.032,d/2,w+.096,.084,d+.094,0xa7a297,6)
     rail(a,u,y,d-.056,w-.112)
     for(const r of [-1,1])rail(a,u+r*(w/2-.056),y,d/2,d-.112,true)
   }
   for(const r of [-1,1]){
     const m=u+r*(w/2-.179)
     a.box(m,(low+first)/2,d-.167,.327,first-low,.327,chalk,30)
     a.box(m,(deck+first)/2,d-.167,.129,deck-first,.129,metal,6)
     a.ground.post(...a.at(m,d-.167),.209)
   }
   planter(a,u+(j===1?1:-1)*(w/2-1.027),first,d-.371)
   seating(a,u+.336,deck,d/2)
 }
 for(const a of [s,q[3],q[5]]){
   const width=a.len,offset=a===q[3]?1:0
   a.box(width/2,deck-.024,-1.586+offset/2,width,.082,3.18-offset,0xbfb9ac,5)
   if(offset)rail(a,width/2,deck,-.067,width)
   else for(const [left,right] of a===s?[[0,.808],[6.772,width]]:[[0,.674],[7.87,width]]){
     rail(a,(left+right)/2,deck,-.067,right-left)
   }
 }
 for(const j of [0,6,8,9]){
   const a=q[j]
   for(const [l,r] of j===9?[[.06,10.32],[13.75,a.len-.06]]:[[.06,a.len-.06]])
     rail(a,(l+r)/2,deck,-.071,r-l)
 }
 // Der abgestufte westliche Anbau und die Loggien sind schmaler als
 // das Messrechteck. Die Attika bleibt ringsum innerhalb seiner Kontur.
 const left=1.959,right=21.701,near=-3.168,far=-13.953
 const axis=(right+left)/2,mid=(near+far)/2,total=right-left,depth=near-far
 box(axis,(deck+roof)/2,mid,total,roof-deck,depth,chalk,30)
 box(axis,roof-.109,mid,total+.624,.314,depth+.6,chalk,30)
 box(axis,roof+.058,mid,total+.687,.091,depth+.69,metal,6)
 box(axis,roof+.113,mid,total+.396,.059,depth+.405,0x948e81,39)
 function slider(u,v,w,side=0,h=2.349,rear=false){
   const floor=deck+(h<2?.819:.046),n=Math.ceil(w/1.524)
   const piece=(pos,y,t,a,b,d,c,m)=>box(u+(side?side*t:pos),y,v+(side?pos:rear?-t:t),side?d:a,b,side?a:d,c,m)
   piece(0,floor+h/2,.049,w,h,.121,metal)
   for(let j=0;j<n;j++)piece(w*((j+.5)/n-.5),floor+h/2,.128,w/n-.083,h-.149,.052,
     j%2?0x52616a:0x455056,paneMode(u*317+v*753+41*j,3))
   piece(0,floor+h+.06,.123,w+.094,.17,.25,0x77766d,6)
 }
 for(const [u,w] of [[4.759,5.332],[9.351,1.868],[14.081,2.827],[19.09,4.991]])slider(u,near,w)
 for(const [u,w] of [[left,-1],[right,1]]){
   slider(u,-4.918,3.282,w)
   slider(u,-8.532,1.355,w,1.481)
   slider(u,-11.71,1.659,w)
 }
 for(const [u,w] of [[4.74,1.614],[8.31,1.421],[15.332,1.85],[19.734,1.44]])slider(u,far,w,0,1.456,true)
 back.box(11.148,-.595,.258,.819,1.393,.126,metal)
 back.box(11.148,-.595,.332,.71,1.267,.045,glass,paneMode(7514,0))
 box(12.751,deck+1.042,-2.098,.112,2.094,2.183,0x7d7970,6)
 planter(s,3.384,deck,-.534,1.91)
 planter(s,18.674,deck,-.494,1.372)
 model.siloHome={deck,roof,clearance:roof-.266-(deck+.046+2.349+.145),slab,balconies:2}
}

// Tannenweg 4. Das Doppelraster auf der Südseite folgt der Neigung
// beider Dachhälften. Zwischen Glas und Ziegeln bleiben die Montageschienen.
function house(model,faces){
 const [south,east,north,west]=faces.map(f=>surface(model,192031574,f))
 const {box,k,p,at,ground,base,f}=south
 const entry=north.door(6.175,1.286,0x604534)
 north.canopy(6.2,entry+2.565,2.524,1.2)
 const lower=-21.94,upper=-19.38
 for(const [a,u,w] of [[north,1.726,2.05],[north,8.766,1.291],[east,1.754,1.57],
                       [east,5.41,2.24],[west,2.046,1.113],[west,5.867,1.453]]){
   window(a,u,w,lower+.771,1.437,w>1.6?2:1)
   window(a,u,w,upper+.717,1.478,w>1.76?2:1)
 }
 window(north,5.61,1.98,upper+.882,1.292)
 for(const a of [east,west])window(a,4.301,1.381,-16.127,1.07)
 for(let i=0;i<41;i++)box((i+.5)*f.len/41,-18.089,.044,f.len/41-.017,2.536,.085,
   [0x9b7857,0x966c49,0x916a4b,0x98714b][i%4],6)
 window(south,2.39,3.517,lower+.031,2.156,3)
 window(south,7.49,3.825,lower+.031,2.156,3)
 window(south,2.217,2.59,upper+.451,1.72)
 window(south,5.015,1.071,upper+.747,1.358,1)
 window(south,7.864,2.492,upper+.451,1.72)
 // Terrasse auf durchgehendem Sockel, seitliche Stirnhölzer bis ins Terrain.
 const bottom=Math.min(base(.29,2.962),base(9.35,2.962),lower-.322)-.26
 box(5.02,(bottom+lower)/2-.046,1.554,9.594,lower-bottom,3.108,0x999385,37)
 for(let i=0;i<20;i++)box(5.02,lower-.021,(i+.5)*.156,9.61,.064,.148,i%3?0xa87a54:0xaa805f)
 seating(south,6.027,lower,1.6)
 ground.block([...at(5.173,.597),...at(6.88,.597),...at(6.88,2.63),...at(5.173,2.63)])
 planter(south,1.353,lower,2.806)
 ground.block([...at(.58,2.608),...at(2.1,2.608),...at(2.1,3.04),...at(.58,3.04)])
 for(const u of [.43,9.623]){
   box(u,lower+1.28,2.792,.174,2.617,.181,oak)
   box(u,lower+2.563,1.471,.185,.204,3.267,oak)
   ground.post(...at(u,2.792),.109)
 }
 box(5.02,lower+2.527,2.791,9.452,.154,.154,oak)
 for(let j=0;j<12;j++)box(.438+j*.835,lower+2.697,1.514,.097,.116,3.15,oak)
 const angle=Math.atan2(2.52,4.303),yaw=-Math.atan2(f.dz,f.dx)
 for(let j=0;j<4;j++)for(let i=0;i<5;i++){
   const v=-.346-(j+.5)*.913,u=.848+(i+.5)*1.673,y=-16.56-v*Math.tan(angle)
   k.box(...p(u,y+.131,v),1.654,.112,1.037,silver,6,angle,yaw)
   k.box(...p(u,y+.196,v+.036),1.589,.049,.982,(i+j)%3?0x273348:0x323a49,6,angle,yaw)
 }
}

// Silostrasse 8a. Die vier Lüfter sitzen auf der bahnseitigen Dachhälfte.
function depot(model,faces){
 const [w,s,e,n]=faces.map(f=>surface(model,191946375,f))
 e.door(21.554,1.439)
 e.canopy(21.3,-5.963,3.461,1.7)
 for(const [a,points] of [[w,[4.3,10.581,16.882]],[e,[5.375,12.54]]])
   for(const u of points)a.gate(u,4.719,0,0x878c8a)
 for(const a of [w,s,e,n]){
   const count=a===w||a===e?4:10,span=a.len/count
   for(let i=0;i<count;i++){
     const u=span*(i+.5)
     a.box(u,-2.786,.047,span-.046,5.507,.106,i%2?0xa1acb2:0x9da6a9,6)
     if((a!==s||i%3===1)&&!(a===n&&i===9))a.panes(u,span-.766,-3.3,1.405,4,0x647b86,.162)
     if(i)a.box(i*span,-4.285,.116,.136,8.556,.151,0x828e90,6)
   }
   for(const u of [.324,a.len-.324]){
     const h=.133-a.base(u)
     a.box(u,.133-h/2,.178,.133,h,.136,0x586369,6)
   }
 }
 for(const u of [21.29,27.86,33.68,47.3]){
   const v=-3.84,h=.39-v*2.77/12.261
   s.box(u,h+.153,v,1.54,.615,1.563,silver,6)
   s.box(u,h+.527,v,1.33,.219,1.353,metal)
   s.box(u,h+.692,v,1.651,.154,1.591,0xccd0d0,6)
 }
 for(const a of [n,s])a.box(a.len/2,.143,.497,a.len+.95,.237,.171,0x63727a,6)
}

function sheds(model,id,faces){
 const a=surface(model,id,faces[id===502116495?1:0])
 if(id===502116495){
   for(const u of [1.586,4.614,7.64,10.68])a.gate(u,2.647,0,0x868680)
   a.box(6.15,-15.115,.217,12.338,.187,.488,0x636661,6)
   return
 }
 if(id===502116391||id===502116995||id===502116427){
   const index=id===502116391?0:id===502116995?1:3
   const wall=surface(model,id,faces[index])
   const m=index===0?1.569:wall.len/2
   wall.door(m,index===0?1.327:1.192,0x573b29,.014)
   for(const [j,f] of faces.entries()){
     const side=surface(model,id,f)
     const n=Math.ceil(f.len/.218)
     for(let i=0;i<n;i++){
       const q=(i+.5)*f.len/n
       if(index===j&&Math.abs(m-q)<.783)continue
       const y=side.base(q)-.219,top=f.clear(q,.111)-.044
       if(top>y)side.box(q,(y+top)/2,.019,f.len/n-.017,top-y,.061,[0x855d42,0x895d3a,0x815834][i%3])
     }
     if(f.len>3.68&&index!==j)side.panes(f.len*.54,1.445,side.base(f.len*.54)+.958,.78,2)
   }
   return
 }
 const width=id===502116420?1.181:1.011
 const u=a.len/2
 a.door(u,width,0x574434,.008)
 const side=surface(model,id,faces[id===502116420?3:2])
 const n=Math.floor(side.len/1.682)
 for(let i=0;i<n;i++){
   const m=(i+.5)*side.len/n
   side.panes(m,1.213,side.base(m)+.86,.778,2,0x516f6d)
 }
}
export function westHomes(model,id,faces){
 if(!facade.has(id))return false
 for(const f of faces)f.pitch=0
 if(id===191982542)flats(model,faces)
 else if(id===192031574)house(model,faces)
 else if(id===191946375)depot(model,faces)
 else sheds(model,id,faces)
 return true
}

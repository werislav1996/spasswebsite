import {setNumber} from './numberplates.js'
import {hasBalcony,attachBalconies} from './courts.js'
// Wohnhäuser. Die amtlichen Eingangspunkte liegen oft knapp innerhalb des
// Grundrisses. Wir projizieren sie auf die jeweils nächstgelegene freie
// Aussenwand des gleichen Gebäudes. Türen, Balkone und Bepflanzung sind
// eigene FEHLDRUCK-Motive, keine Vermessung der tatsächlichen Ausstattung.
import {homepoints} from './homepoints.js'
import {shopsByHouse,matchingShop} from './shops.js'
import {paneMode} from './windowstyles.js'
import {blooms} from './fronts.js'

const trim=[0x663927,0x2b4940,0x344958,0x80392e,0x45372c,0x53665b]
const stone=[0xcabda3,0xafa58e,0xc8bcae,0xbcb29e]
const dark=0x26262a,grey=0x787670,metal=0xa79b82,brass=0xd6ae67

// Bei einem Anbau kann die reale Traufhöhe mitten in einer Wand springen.
// Senkrechter Schnitt durch die zugehörigen Wanddreiecke begrenzt jede
// Öffnung einzeln, auch seitlich unter einer schrägen Dachkante.
const profiles=new WeakMap()
export function eaveProfile(f,walls){
 const cached=profiles.get(f)
 if(cached)return cached
 const edges=[]
 const horizontal=j=>(walls[j]-f.x)*f.dx+(walls[j+2]-f.z)*f.dz
 const away=j=>Math.abs((walls[j]-f.x)*f.dz-(walls[j+2]-f.z)*f.dx)
 for(let i=0;i<walls.length;i+=9){
   if(away(i)>.07||away(i+3)>.07||away(i+6)>.07)continue
   for(let k=0;k<9;k+=3){
     const a=i+k,b=i+(k+3)%9,x=horizontal(a),u=horizontal(b)
     if(Math.abs(u-x)<.003)continue
     const slope=(walls[b+1]-walls[a+1])/(u-x)
     edges.push([Math.min(u,x)-.002,Math.max(u,x)+.002,walls[a+1]-slope*x,slope])
   }
 }
 const top=u=>{
   let top=-Infinity
   for(const e of edges)if(u>=e[0]&&u<=e[1])top=Math.max(top,e[2]+e[3]*u)
   return top
 }
 // Auch ein kurzer Einschnitt zwischen Fensterachse und Pfosten zählt.
 // Bei Höhenversätzen beide Seiten der Kante knapp ausserhalb der Toleranz prüfen.
 let knots
 const profile=(u,w=0)=>{
   if(w<=0)return top(u)
   const left=u-w,right=u+w
   let y=Math.min(top(left),top(u),top(right))
   if(!knots){
     const xs=new Set()
     for(const e of edges){xs.add(e[0]-.001);xs.add(e[1]+.001)}
     knots=[]
     for(const x of xs)if(x>0&&x<f.len)knots.push([x,top(x)])
   }
   for(const e of knots)if(e[0]>left&&e[0]<right&&e[1]<y)y=e[1]
   return y
 }
 profiles.set(f,profile)
 return profile
}

export function facade(model,f,mesh){
 const {kit:k,height,ground}=model
 const {x,z,dx,dz}=f,a=Math.atan2(-dz,dx)
 const p=(u,y,v)=>[x+dx*u-dz*v,y,z+dz*u+dx*v]
 const at=(u,v)=>height(x+dx*u-dz*v,z+dz*u+dx*v)
 const free=(u,v,r=.09)=>!ground.occupied(x+dx*u-dz*v,z+dz*u+dx*v,r)
 const box=(u,y,v,w,h,d,c,mode=0,tilt=0)=>k.box(...p(u,y,v),w,h,d,c,mode,tilt,a)
 const poster=(stamp,u,y,v,w,h,turn=0)=>k.poster(stamp,...p(u,y,v),w,h,a+turn)
 const eave=eaveProfile(f,mesh)
 const clear=(u,w=0)=>f.clear?f.clear(u,w):eave(u,w)-.25
 return {f,k,a,p,at,free,box,poster,eave,clear,model}
}

// Gleiche Achsen wie die Shader-Fenster in ink.js. Nur der Rhythmus
// und der Versatz ändern sich. Die Adresse bestimmt die Eingangsachse.
// Möglichst ganze Fenster und Läden an beiden Enden der Wand belassen.
function align(f,u){
 let best=Infinity,pitch=f.pitch
 for(let i=0;i<=48;i++){
   const p=2.16+i*.035
   const left=u%p,right=(f.len-u)%p
   const clearance=Math.min(left,right,p-left,p-right)
   const loss=Math.max(0,Math.min(1.15,p*.46)-clearance)
   const cost=loss*loss*10+(p-2.82)**2*.16+(p-f.pitch)**2*.13
   if(cost<best){best=cost;pitch=p}
 }
 f.pitch=pitch
 f.shift=.5*pitch-u%pitch
}
function nearestDoor(walls,x,z){
 let best=1.66,door
 for(const s of walls){
   const {f,at,free}=s,dx=x-f.x,dz=z-f.z
   const along=dx*f.dx+dz*f.dz,across=dz*f.dx-dx*f.dz
   const u=Math.max(.98,Math.min(f.len-.98,along)),dist=Math.hypot(u-along,across)
   if(dist>=best||!free(u,.48,.21)||!free(u-.76,.34)||!free(u+.76,.34))continue
   const y=at(u,.3)
   if(s.eave(u,.92)<Math.max(y+2.55,f.h+f.floor*.5+1.14)||Math.abs(f.h-y)>1.64||Math.abs(at(u-.65,.24)-at(u+.65,.24))>.54)continue
   best=dist;door={s,u,y}
 }
 return door
}

function panel(k,index){
 return k.stamp('Haustür '+index,.53,(g,W,H,css)=>{
   const col=css(trim[index]),oak=index%2===0
   g.scale(W/120,H/232)
   const fill=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
   fill('#241d19',0,0,120,232);fill(col,3,3,114,227)
   for(let i=0;i<14;i++)fill(i%2?'#0000000b':'#ffffff0a',5+i*8,4,5,222)
   fill('#b4a587',3,221,114,6)
   const pane=(x,y,w,h)=>{
     fill('#927853',x-2,y-2,w+4,h+4);fill('#1a2226',x,y,w,h)
     fill('#47606a',x+3,y+3,w-6,h-6)
     fill('#819995',x+3,y+3,w-6,h*.32)
     fill('#263e47',x+3,y+h*.69,w-6,h*.31-3)
     for(const j of [1,2])fill(col,x,y+j*h/3-1,w,3)
     fill(col,x+w/2-1,y,3,h)
   }
   if(oak){
     pane(13,13,94,83)
     for(const x of [14,63]){
       fill('#241d1d80',x,110,43,101);fill('#f3ce8d65',x+2,112,40,98)
       fill(col,x+4,114,36,94)
       fill('#211d2060',x+6,116,32,89);fill(col,x+7,117,30,88)
     }
   }else{
     pane(13,14,52,193)
     for(let i=0;i<18;i++)fill('#0000003b',72,11+11*i,36,1)
   }
   fill('#271f1e',74,116,32,9);fill('#cda970',75,116,31,4)
   fill('#e6ba72',96,125,5,17);fill('#372617',97,132,3,6)
 },226)
}

function entrance(door,seed,close,id){
 const {s,u,y}=door,{f,k,box,poster,at,free}=s
 const width=Math.min(2.37,f.pitch*.965,u*2-.03,(f.len-u)*2-.03)
 const base=Math.max(y,at(u-.57,.24),at(u+.57,.24))+.035
 const lip=Math.max(base+2.355,f.h+f.floor*.5+Math.min(.89,f.floor*.285)+.14)
 const index=seed%trim.length,stonework=stone[(seed>>4)&3]
 // Die Steinlaibung deckt genau die ausgesparte Fensterachse ab. Auf einer
 // Hangseite schliesst ein Oberlicht den Abstand bis zum Sturz.
 const foot=Math.min(y,at(u-width/2,.17),at(u+width/2,.17))-.27
 box(u,(foot+lip)/2,.035,width,lip-foot,.085,stonework,37)
 box(u,base+1.117,.084,1.36,2.26,.064,0x43392f)
 poster(panel(k,index),u,base+1.096,.12,1.155,2.19)
 box(u,base-.087,.116,1.48,.186,.298,grey,5)
 if(lip>base+2.52)box(u,(lip+base+2.26)*.5,.103,1.22,lip-base-2.36,.064,0x4a6063,paneMode(Math.round(u*83+lip*347+f.x*1023)))
 setNumber(s,id,u,base,1.155,close&&width>1.99)
 if(!close)return
 for(const side of [-1,1])box(u+side*.639,base+1.106,.124,.111,2.218,.065,trim[index])
 box(u+.374,base+1.091,.17,.241,.038,.074,brass)
 box(u+.478,base+1.091,.152,.039,.054,.069,brass)
 if(width>1.99){
   const letter=u-(width/2-.172)
   box(letter,base+1.123,.147,.295,.348,.146,0x747975)
   box(letter,base+1.199,.222,.252,.033,.022,dark)
   box(letter,base+1.107,.222,.147,.039,.014,0xe4dbbf)
   box(u+.822,base+1.332,.104,.119,.19,.056,metal)
   box(u+.822,base+1.372,.137,.066,.053,.021,dark)
 }
 const deep=seed%4!==0&&free(u,.86,.66) ? .823 : .25
 box(u,lip+.057,deep/2,width+.016,.12,deep,trim[index],0,.08)
 box(u,lip+.122,deep/2,width+.043,.033,deep+.025,grey,0,.08)
 if(deep>.5){
   box(u,lip-.036,.38,.362,.07,.188,0xffdaa2,12)
   for(const side of [-1,1])box(u+side*.868,lip-.09,.294,.064,.076,.403,trim[index],0,-.57)
 }
}

function planter(s,u,y,w,depth,seed){
 const {box,k,poster}=s
 box(u,y+.078,depth,w,.157,.175,seed%2?0x8d5035:0x624838,19)
 poster(blooms(k,!!(seed&2)),u,y+.234,depth+.096,w*1.16,.455)
}
function windows(s,seed,close,balcony,station){
 const {f,at,free,box}=s
 const floor=f.floor,h=Math.min(.89,floor*.285),pitch=f.pitch
 const rows=station?4:close?2:1,start=pitch/2-(f.shift??0)
 const period=station?1:Math.max(1,Math.round(f.len/(pitch*4)))
 const painted=trim[(seed>>3)%trim.length]
 const broad=(f.treatment??0)>=3072
 // Am Bahnhof prägen auch die seitlichen Wohnfassaden das Strassenbild.
 // Rahmen und Glas decken hier jeweils genau das vorhandene Shaderfenster.
 if(station&&f.len>5.4){
   box(f.len/2,f.h+.36,.038,f.len-.05,.128,.118,0xb4a48a)
   if(s.eave(f.len/2,f.len/2-.09)-f.h>5.7)box(f.len/2,f.h+floor,.037,f.len-.055,.146,.128,0xbb9e7c)
   const u=f.len-.183
   if(free(u,.35)){
     const foot=at(u,.22),top=s.eave(u,.064)-.18
     if(top>foot+.38){
       box(u,(top+foot)/2,.114,.086,top-foot,.122,0x72594a)
       for(let y=foot+.51;y<top-.11;y+=2.52)box(u,y,.112,.143,.044,.165,dark)
     }
   }
 }
 for(let i=0,u=start;u<f.len-.86;i++,u+=pitch){
   if(u<.86||i%period!==seed%period||!free(u,.47,.28))continue
   const half=broad?.958:.752
   if(u<half||f.len-u<half)continue
   const limit=s.clear(u,half)
   const ground=Math.max(at(u,.35),at(u-half,.23),at(u+half,.23))
   for(let j=0;j<rows;j++){
     // Bei rein gezeichnetem Glas folgt auch das plastische Fensterbrett
     // der auf derselben Achse gespeicherten Geschosszahl des Shaders.
     if(!station&&f.windowRows&&j>=(f.windowRows[i]??0))break
     const n=(seed+i*13+j*5)>>>0,cy=f.h+floor*(j+.5)
     if(j===0&&s.doors.some(door=>Math.abs(u-door.u)<1.3))continue
     if(s.balconyDoors?.some(d=>Math.abs(u-d.u)<1.28&&Math.abs(cy-(d.y+1.4))<1.6))continue
     if(j===1&&balcony&&Math.abs(balcony.u-u)<1.25)continue
     if(cy+h+.13>limit||cy-h<ground+.26||!close&&n%3!==0)continue
     // Das Steinprofil bleibt gross genug, um die flache Ferndarstellung
     // zu verdecken. Innerhalb davon variieren Öffnungen nach Wohnachse.
     const stair=!broad&&station&&(seed+i*7)%5===1
     const w=broad?1.536:stair?.904:1.157
     const gh=broad?1.444:stair?1.319:2*h-.043
     const lip=cy-h-.12
     if(station){
       const y=cy+(stair?.123:0)
       const key=Math.round(u*83+cy*347+f.x*1023)
       box(u,cy,.038,broad?1.848:1.446,2*h+.215,.096,0xb19b7e)
       box(u,y,.089,w+.123,gh+.124,.052,painted)
       box(u,y,.127,w,gh,.028,n%5===1?0x736651:0x3e5b68,paneMode(key,stair?2:f.treatment>>10))
       if(broad)box(u+w*.257,y,.149,.047,gh,.039,painted)
       else if(stair)box(u,y+gh*.214,.149,w,.052,.039,0xe7d9bd)
     }
     box(u,lip,.074,broad?1.906:1.49,.094,.215,0xc8bea7)
     const flowers=!stair&&(station?n%3===0:n%5===0)&&seed%7!==1&&(!balcony||j!==1)
     if(flowers)planter(s,u,lip+.052,1.116,.169,n)
     const sw=Math.min(1.13,pitch*.47)-.676
     if(!broad&&close&&sw>.24&&Math.min(u,f.len-u)>sw+.71&&(station||n%3===0)){
       if(station&&!stair)shutters(s,u,cy,w,gh,sw,painted,n,flowers)
       else if(s.clear(u,sw+.69)>=cy+h+.03)for(const side of [-1,1])box(u+side*(.675+sw/2),cy,.047,sw+.01,2*h+.036,.11,
         painted,35)
     }
   }
 }
}

function findBalcony(walls){
 let best=null,score=0
 for(const s of walls){
   const {f,at,free}=s
   const level=f.h+f.floor+.032
   if(f.len<5.8||f.top-level<2.73)continue
   const w=Math.min(4.42,f.len*.54,f.pitch*1.53)
   const step=f.pitch,start=step/2-(f.shift??0)
   const u=start+Math.round((f.len*.5-start)/step)*step
   const frame=f.treatment>=3072?.93:.73
   const door=f.floor*.5+Math.min(f.floor*.285,.89)
   if(u<w/2+.25||f.len-u<w/2+.25||s.eave(u,w*.48)-level<2.15||s.clear(u,frame)-level<Math.max(2.66,door+.107))continue
   // Die Balkone gehen bevorzugt nach Süden oder Westen. Die Zufahrt und
   // benachbarte Baukörper müssen auch unter der Platte frei bleiben.
   const value=Math.min(f.len,14)+3.2*f.dx+1.6*f.dz+(s.doors.length?1.8:0)
   if(value<score)continue
   const clear=du=>free(u+du,1.03,.91)&&free(u+du,.28,.16)&&level-at(u+du,1.41)>2.42
   if(!clear(0)||!clear(-w*.48)||!clear(w*.48))continue
   best={s,u,w,level};score=value
 }
 return best
}

function parasol(s,u,y,seed){
 const {k,box,p,a}=s
 const fabric=[0xe0bd7b,0xac3c34,0x457b72,0xd38b45,0xf1dfbb][seed%5]
 box(u,y+.05,.964,.43,.091,.435,grey)
 box(u,y+1.109,.964,.038,2.14,.038,metal)
 k.shaft(...p(u,y+2.026,.964),1.79,.357,1.79,fabric)
 k.cyl(...p(u,y+1.83,.964),1.792,.069,1.792,fabric)
 k.cyl(...p(u,y+2.218,.964),.124,.084,.124,0xf3e2cc)
 // Radiale Streben unter dem von der Strasse sichtbaren Schirmtuch.
 for(let i=0;i<4;i++)k.box(...p(u,y+1.792,.964),1.75,.017,.023,0x805d43,0,0,a+i*Math.PI/4)
}

function gallery(balcony,seed,close,station){
 const {s,u,w,level:y}=balcony,{f,box}=s
 const rim=seed%3?trim[seed%trim.length]:dark,wood=seed%3!==0
 const depth=1.525
 box(u,y-.087,depth/2,w,.174,depth+.036,wood?0x765039:0xb5aca0)
 box(u,y+.039,.047,1.44,.082,.19,grey)
 // Fenstertür bis zum vorhandenen Brüstungsanschluss.
 const door=f.floor*.5+Math.min(f.floor*.285,.89)
 const broad=(f.treatment??0)>=3072
 box(u,y+door/2,.045,broad?1.848:1.428,door+.167,.112,0xd8ceb9)
 box(u,y+door/2,.119,broad?1.645:1.194,door-.051,.059,0x365064,paneMode(u*83+y*347+f.x*1023,f.treatment>>10))
 if(station&&!broad){
   const width=Math.min(1.13,f.pitch*.47)-.676
   if(width>.08&&s.clear(u,.69+width)>y+door+.04){
     for(const side of [-1,1])box(u+side*(.675+width/2),y+door/2,.047,width+.01,door+.053,.11,
       trim[(seed>>3)%trim.length],35)
   }
 }
 const end=w/2-.055
 for(const side of [-1,1]){
   const x=u+side*end
   box(x,y+.49,depth-.044,.075,1.004,.074,rim)
   box(x,y+.989,depth/2,.091,.087,depth,rim)
   box(x,y+.492,depth/2,.042,.419,depth-.056,rim,wood?19:6)
 }
 box(u,y+.989,depth-.044,w,.089,.096,rim)
 box(u,y+.093,depth-.044,w,.072,.062,rim)
 if(wood){
   box(u,y+.501,depth-.044,w-.122,.658,.044,rim,19)
   for(const side of [-1,1])box(u+side*w*.21,y+.495,depth-.026,.081,.924,.048,rim)
 }else{
   for(let i=1;i<15;i++)box(u+(i/15-.5)*2*end,y+.494,depth-.044,.037,.941,.047,rim)
 }
 if(!close)return
 for(const side of [-1,1]){
   box(u+side*w*.334,y-.238,.616,.116,.152,1.22,rim)
   planter(s,u+side*w*.263,y+.683,w*.355,depth+.064,seed)
 }
 if((seed>>4)%5===1)parasol(s,u+w*.135,y,seed)
}

// Bei einzeln gestalteten Strassenfronten bleiben vermessene Anbauten
// auf den übrigen, noch nicht ausgebauten Fassaden erhalten.
export function hofBalkone(model,id,faces,mesh){
 if(!hasBalcony(id))return
 const walls=faces.filter(f=>f.pitch>0&&f.len>2.13&&f.top>f.h+2.31).map(f=>facade(model,f,mesh))
 attachBalconies(model,id,walls)
 for(const s of walls)if(s.balconyDoors?.length)s.f.belegt=true
}

export function dressHome(model,id,faces,individual=false){
 const points=homepoints[id]
 if(!points||shopsByHouse.has(id))return
 const seed=Math.abs(Math.imul(id,1597334677))>>>1
 const station=(points[0]+340)**2+(points[1]+215)**2<178**2
 const centre=(points[0]-199)**2+(points[1]+126)**2<289**2
 const far=(points[0]-85)**2+(points[1]+155)**2>1540**2
 const close=station||(points[0]-85)**2+(points[1]+155)**2<570**2
 let index=wallIndex.get(model.buildings)
 if(!index){
   index=new Map(model.buildings.map(b=>[b.id,b.walls]))
   wallIndex.set(model.buildings,index)
 }
 const mesh=index.get(id)
 if(!mesh)return
 const walls=faces.filter(f=>f.pitch>0&&f.len>2.13&&f.top>f.h+2.31).map(f=>facade(model,f,mesh))
 if(!walls.length)return
 for(const wall of walls)wall.doors=[]
 for(let i=0;i<points.length;i+=2){
   const door=nearestDoor(walls,points[i],points[i+1])
   if(!door)continue
   const {s,u}=door
   if(!s.doors.length)align(s.f,u)
   else{
     const {pitch,shift}=s.f
     const axis=(Math.floor((u+shift)/pitch)+.5)*pitch-shift
     if(Math.abs(axis-u)>.2||s.doors.some(d=>Math.abs(d.u-axis)<1.5))continue
     door.u=axis
   }
   s.doors.push(door)
 }
 const surveyed=hasBalcony(id)
 if(surveyed)attachBalconies(model,id,walls)
 // Der Versatz der Fensterachsen muss vor dem Füllen der Wandattribute
 // feststehen. Die 3D-Teile werden anschliessend räumlich gebündelt.
 const x=Math.floor(points[0]/72)*72+36,z=Math.floor(points[1]/72)*72+36
 let batches=clusters.get(model)
 if(!batches){batches=new Map();clusters.set(model,batches)}
 const key=x*4096+z
 if(!batches.has(key))batches.set(key,{x,z,homes:[]})
 batches.get(key).homes.push({id,walls,seed,close,station,centre,far,individual:individual||surveyed})
}

const clusters=new WeakMap(),wallIndex=new WeakMap()
function details({id,walls,seed,close,station,centre,far,individual}){
 for(const s of walls){
   if(s.doors.length||s.balconyDoors?.length)s.f.belegt=true
   for(const door of s.doors)entrance(door,seed,close,id)
 }
 // Entfernte Wohnquartiere haben weiterhin Eingänge, aber nur punktuell
 // einen zweiten, separat ausgearbeiteten Fassadenabschnitt.
 if(far)return
 const balcony=!individual&&(close?seed%4<3:seed%8<2)?findBalcony(walls):null
 if(balcony){
   balcony.s.f.galerie=true
   gallery(balcony,seed,close,station)
 }
 const main=walls.filter(s=>s.f.len>4.2&&s.free(s.f.len/2,.66,.36)).sort((a,b)=>b.f.len-a.f.len)
 const visible=new Set(walls.filter(s=>s.doors.length))
 if(station){
   for(const s of walls)if(s.free(s.f.len*.5,.48,.2))visible.add(s)
 }else if(close&&main.length)visible.add(main[0])
 if(centre&&main.length>1)visible.add(main[1])
 if(balcony)visible.add(balcony.s)
 for(const s of visible){
   s.f.belegt=true
   windows(s,seed,close,balcony?.s===s?balcony:null,station||centre)
 }
}

export function finishHomes(model){
 const batches=clusters.get(model)
 if(!batches)return
 for(const {x,z,homes} of batches.values()){
   const group=model.kit.begin(x,0,z)
   group.name='Huttwil · Wohnhäuser'
   for(const home of homes)details(home)
   model.kit.end()
 }
 clusters.delete(model)
}

// Bahnhofstrasse. Die Traufen stammen aus dem Dachnetz. Achsen, Fenster-
// teilung, Läden und Farben der Obergeschosse sind gestalterisch ergänzt.
// Jede Zeile legt den Boden im 1. OG, Geschosshöhe, Achsabstand, Farbton
// und Fensterform (0 Sprossenfenster, 1 Breitfenster, 2 Hochfenster) fest.
const shopLevels={
 1441448:[3.96,3.18,2.68,0x465879,2],
 1441449:[3.71,2.94,3.06,0x634336,1],
 1441450:[3.36,3.02,3.33,0x4d555d,1],
 1441451:[2.83,2.72,2.94,0x7b4130,0],
 1441454:[3.94,2.68,2.72,0x784737,0],
 1441455:[4.08,2.63,2.58,0x6e3629,2],
 1441456:[2.96,2.89,2.78,0x305542,0]
}

// Nur freie, annähernd waagrechte Dachkanten. Der anschliessende
// Wandtest schliesst Firste, Einschnitte und hohe Gauben aus.
function gutters(roof){
 const edges=new Map()
 for(let i=0;i<roof.length;i+=9)for(let j=0;j<9;j+=3){
   const a=i+j,b=i+(j+3)%9
   if(Math.abs(roof[a+1]-roof[b+1])>.18||Math.hypot(roof[a]-roof[b],roof[a+2]-roof[b+2])<3.6)continue
   const p=roof.slice(a,a+3),q=roof.slice(b,b+3)
   const key=[p.join(),q.join()].sort().join('/')
   edges.set(key,edges.has(key)?null:[p,q])
 }
 return [...edges.values()].filter(Boolean)
}

function rainwater(s,edges,color){
 const {k,f,p,box,eave,at,free}=s
 const local=([x,y,z])=>[(x-f.x)*f.dx+(z-f.z)*f.dz,y,(z-f.z)*f.dx-(x-f.x)*f.dz]
 for(const edge of edges){
   if(edge.used)continue
   const [a,b]=edge.map(local).sort((l,r)=>l[0]-r[0])
   const lo=Math.max(0,a[0]),hi=Math.min(f.len,b[0]),length=hi-lo
   const v=(a[2]+b[2])/2,y=(a[1]+b[1])/2
   if(length<3.45||Math.abs(a[2]-b[2])>.46||v<-.03||v>1.86||Math.abs(eave((lo+hi)/2)-y)>1.28)continue
   edge.used=true
   const zinc=0x63554e
   const ends=edge.map(([x,h,z])=>[x-f.dz*.054,h-.092,z+f.dx*.054])
   k.wire(...ends[0],...ends[1],.181,zinc)
   k.wire(...edge[0],...edge[1],.111,0xb8a583,'box')
   // Die Stirnbretter schliessen die dünne Dachfläche von unten ab.
   if(v>.26){
     box((hi+lo)/2,y-.078,v/2,length,.112,v+.021,color,19)
     const count=Math.floor(length/1.04)
     for(let j=0;j<count;j++)box(lo+length*(j+.5)/count,y-.184,v*.46,.127,.151,v*.94,0x6b4933)
   }
   const u=[hi-.19,lo+.19].find(x=>free(x,.32,.106))
   if(u==null)continue
   const out=Math.max(.115,a[2]+.054+(u-a[0])*(b[2]-a[2])/(b[0]-a[0]))
   const h=y-.27-Math.min(.52,out*.49),foot=at(u,.17)-.13
   if(h<foot+1.6)continue
   k.wire(...p(u,y-.06,out),...p(u,h,.17),.13,zinc)
   k.wire(...p(u,h+.022,.17),...p(u,foot,.17),.121,zinc)
   for(let yy=foot+.52;yy<h;yy+=2.45)box(u,yy,.13,.158,.048,.233,0x423d37)
   k.wire(...p(u,foot+.91,.17),...p(u,foot,.17),.158,0x434138)
 }
}

function shutters(s,u,y,w,h,sw,tone,n,keepOpen){
 if(sw<.29)return
 // Ein einzelner Flügel liegt mitunter vor dem Glas. Die Scharniere
 // sitzen dabei nach wie vor am äusseren Rand der Laibung.
 for(const side of [-1,1]){
   const shut=!keepOpen&&(n%17===0||n%13===1&&side<0)
   const width=shut?w/2-.008:sw
   const x=u+side*(shut?w*.25:w*.5+.098+sw/2)
   if(s.clear(x,width/2+.01)<y+h*.5+.03)continue
   const depth=shut?.225:.068
   s.box(x,y,depth,width,h+.034,.079,tone,35)
   if(shut)s.box(x,y+h*.038,depth+.044,width,.067,.021,tone)
 }
}

function shopWindow(s,u,y,w,h,tone,shape,pitch,n,flowers,grille){
 const {box}=s
 const rim=shape===1?0xe2d7bd:0xf1e1bf
 const shade=n%7===0?0x71634d:n%4===1?0x475861:0x345261
 box(u,y,.034,w+.272,h+.231,.095,shape===1?0x968775:0xb8a382)
 box(u,y,.088,w+.105,h+.116,.053,rim)
 box(u,y,.126,w,h,.029,shade,paneMode(n,shape===1?3:shape===2?2:0))
 box(u,y-h*.5-.084,.105,w+.362,.094,.249,0xd6c7a9)
 if(shape===1){
   // Die breiten Bänder haben einen schmaleren seitlichen Lüftungsflügel.
   box(u+w*.244,y,.155,.049,h,.045,rim)
   box(u,y+h*.5+.062,.102,w+.19,.127,.212,tone)
 }else{
   const sw=Math.min(w*.49,(pitch-w)/2-.35)
   shutters(s,u,y,w,h,sw,tone,n,flowers||grille)
   if(shape===2||grille)box(u,y+h*.216,.152,w,.045,.043,rim)
 }
 if(grille){
   box(u,y-h*.5+.234,.238,w+.12,.042,.056,tone)
   for(let j=-4;j<=4;j++)box(u+j*w*.116,y-h*.5+.109,.238,.03,.257,.03,tone)
 }
 if(flowers)planter(s,u,y-h*.5-.031,w*.88,.236,n)
}

function bistro(s){
 const {f,k,box,poster}=s,mid=f.len/2
 const sign=k.stamp('Gasthaus Bahnhof',9.2,(g,W,H)=>{
   g.textAlign='center';g.textBaseline='middle'
   g.font='italic bold '+Math.floor(H*.83)+'px Georgia,serif'
   g.fillStyle='#583a25'
   g.fillText('Restaurant Bahnhof',W/2,H*.536,W*.88)
   for(const x of [.035,.965]){
     g.fillStyle='#a17435'
     g.beginPath();g.moveTo(W*x,H*.22);g.lineTo(W*x+H*.171,H*.52)
     g.lineTo(W*x,H*.82);g.lineTo(W*x-H*.171,H*.52);g.fill()
   }
 },90)
 poster(sign,mid,2.844,.054,7.39,.773)
 for(const y of [2.377,3.313])box(mid,y,.056,f.len-.045,.071,.146,0xa58155)
}

// Nr. 38: Der obere Baukörper ist hinter die Ladenzeile zurückgesetzt.
// Die Vorderwand der Terrasse ist im Grundrissring nicht enthalten.
function terrace38(model,walls,edges,tone){
 const x=-270.2,z=-212.76,dx=10.79,dz=2.14
 const len=Math.hypot(dx,dz)
 const s=facade(model,{x,z,len,dx:dx/len,dz:dz/len},walls)
 const {box,eave}=s
 if(eave(len/2,len/2-.22)<9.3)return false
 rainwater(s,edges,tone)
 for(let i=0;i<4;i++){
   const u=(i+.5)*len/4
   shopWindow(s,u,i===1?6.32:6.67,1.32,i===1?2.52:1.82,tone,0,len/4,51+i*77,false,false)
 }
 box(len/2,4.912,1.812,len,.15,.173,0x9a8871)
 box(len/2,5.954,1.757,len,.084,.085,tone)
 for(let i=0;i<=48;i++){
   const u=.05+(len-.1)*i/48
   box(u,5.47,1.757,i%8?.036:.092,.975,.053,tone)
 }
 for(const u of [.061,len-.061]){
   box(u,5.954,.879,.082,.084,1.759,tone)
   box(u,5.47,.879,.048,.734,1.727,tone,19)
 }
 for(const u of [1.36,6.92,9.59])planter(s,u,5.676,1.39,1.859,Math.floor(u))
 return true
}

export function dressShopHouse(model,id,faces){
 const row=shopLevels[id]
 if(!row||!shopsByHouse.has(id))return
 const [level,floor,spacing,tone,shape]=row
 const mesh=model.buildings.find(b=>b.id===id)
 if(!mesh)return
 const edges=gutters(mesh.roofs)
 const terrace=id===1441454&&terrace38(model,mesh.walls,edges,tone)
 for(const f of faces){
   if(!f.pitch||f.len<2.38)continue
   const s=facade(model,f,mesh.walls),{at,free,box,eave}=s
   const shop=matchingShop(id,f)
   // Die kurze Wand rechts der Bank trägt den Bancomaten und die
   // Anschrift. Hier bleiben die automatischen Fenster und Kästen aus.
   if(id===1441450&&Math.abs(f.x+302.42)<.08&&Math.abs(f.z+199.68)<.08){
     f.pitch=0;f.floor=0;continue
   }
   // Nr. 37 hat eigene Fenster mit Storen in bahnhofwest.js.
   if(shop&&(terrace||id===1441449)){f.pitch=0;continue}
   const west=id===1441451&&f.dz>.94
   const inn=id===1441456&&f.dz<-.94&&f.len>12
   const mid=f.len/2
   const count=Math.max(1,Math.round((f.len-.37)/spacing))
   const pitch=(f.len-.37)/count
   rainwater(s,edges,tone)
   let dressed=false
   for(let i=0;i<count;i++){
     const u=.185+(i+.5)*pitch
     if(!shop&&!free(u,.39,.17))continue
     const stair=west&&f.len<5
     for(let j=shop?1:0;j<=4;j++){
       const n=Math.abs(Math.imul(Math.round(f.x*1023+u*83+j*347),2654435761))>>>8
       const bar=west&&i===1&&j>0&&j<3
       const type=stair||inn&&j===0?1:bar?2:shape
       const w=Math.min(pitch-.62,stair?2.54:type===1?pitch*.742:type===2?1.018:1.213)
       const h=stair?2.06:bar?2.13:type===2?1.71:type===1?1.47:1.62
       const y=j===0?level-1.681:level+floor*(j-.453)-(bar?.18:0)
       const half=w*.5+.182
       const ground=Math.max(at(u,.21),at(u-half,.21),at(u+half,.21))
       if(y-h*.5<Math.max(ground+.29,shop?f.h+.164:-Infinity)||s.clear(u,half)<y+h*.5+.15)continue
       const flowers=!stair&&!bar&&((inn&&j===1)||(n%4===0&&j<3))
       shopWindow(s,u,y,w,h,tone,type,pitch,n,flowers,bar)
       dressed=true
     }
   }
   if(!dressed)continue
   f.pitch=0
   if(inn)bistro(s)
   if(!shop){
     // Ein durchgehender Sockel bleibt auch am Gefälle bündig im Boden.
     const start=Math.min(at(.06,.17),at(mid,.17),at(f.len-.06,.17))-.43
     const sill=level-2.739
     if(sill>start+.15)box(mid,(sill+start)/2,.034,f.len-.025,sill-start,.101,0x998778,37)
   }
   if(!inn&&eave(mid,mid-.15)>level+.25&&(!shop||f.h+.095<level)){
     box(mid,level,.068,f.len-.03,.151,.189,shape===1?tone:0xb09a75)
     box(mid,level+.102,.071,f.len-.043,.057,.224,0xe0cfad)
   }
 }
}

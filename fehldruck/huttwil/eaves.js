// Sichtbare Traufen und Ortgänge im vorhandenen Haus-Batch, ohne eigene
// Meshes. Dieselbe Geometrie begrenzt die Fenster unter dem Dachüberstand.
const cache=new WeakMap()
const stride=65536,margin=.065

function underside(roofs,id){
 const saved=cache.get(roofs)
 if(saved&&(id===undefined||saved.id===id))return saved
 const vertices=[],index=new Map(),faces=[],edges=new Map()
 // HWB1 und die Ergänzungsbauten sind auf Zentimeter gerundet. Die
 // relativen Koordinaten passen verlustfrei in einen numerischen Schlüssel.
 function vertex(i){
   const x=roofs[i],y=roofs[i+1],z=roofs[i+2]
   const key=(Math.round((x-roofs[0])*100)*131072+Math.round((z-roofs[2])*100))*131072+Math.round((y-roofs[1])*100)
   let n=index.get(key)
   if(n===undefined){
     n=vertices.length
     index.set(key,n)
     vertices.push({x,y,z,dx:0,dz:0,bevel:.014})
   }
   return n
 }
 // Jede mehrfach belegte Kante ist eine Naht. Auch bestehende steile
 // Abschlüsse und der separat modellierte Kirchturm sperren ihre Nähte.
 function edge(map,a,b,hidden=false){
   const key=a<b?a*stride+b:b*stride+a
   map.set(key,hidden||map.has(key)?-1:a*stride+b)
 }
 let area=0
 for(let i=0;i<roofs.length;i+=9){
   const a=vertex(i),b=vertex(i+3),c=vertex(i+6)
   const p=vertices[a],q=vertices[b],r=vertices[c]
   const x=q.x-p.x,y=q.y-p.y,z=q.z-p.z,u=r.x-p.x,v=r.y-p.y,w=r.z-p.z
   const up=z*u-x*w,nx=y*w-z*v,nz=x*v-y*u
   const hidden=(id===191069470&&Math.max(p.y,q.y,r.y)>40)||
     Math.abs(up)<1e-7||up*up<.004*(nx*nx+nz*nz)
   edge(edges,a,b,hidden);edge(edges,b,c,hidden);edge(edges,c,a,hidden)
   if(hidden)continue
   area+=Math.abs(up)*.5
   if(up>0)faces.push(a*6,b*6,c*6)
   else faces.push(a*6,c*6,b*6)
   // Bei sehr schmalen Dreiecken die Tropfkante verkleinern.
   const maxSide=Math.max(x*x+z*z,u*u+w*w,(x-u)**2+(z-w)**2)
   if(up*up<.0032*maxSide){
     const limit=.23*Math.abs(up)/Math.sqrt(maxSide)
     p.bevel=Math.min(p.bevel,limit);q.bevel=Math.min(q.bevel,limit);r.bevel=Math.min(r.bevel,limit)
   }
 }

 // Die Vermessung hat auch T-Stösse. Eine lange Randstrecke an den
 // Zwischenpunkten der Gegenkante teilen, bevor die Blende entsteht.
 const border=new Map()
 for(const code of edges.values()){
   if(code<0)continue
   const a=Math.floor(code/stride),b=code%stride,p=vertices[a],q=vertices[b]
   const dx=q.x-p.x,dy=q.y-p.y,dz=q.z-p.z,d2=dx*dx+dy*dy+dz*dz
   if(dx*dx+dz*dz<.00008)continue
   let cuts
   for(let j=0;j<vertices.length;j++){
     if(j===a||j===b)continue
     const r=vertices[j],x=r.x-p.x,y=r.y-p.y,z=r.z-p.z
     const t=(x*dx+y*dy+z*dz)/d2
     if(t<=0||t>=1||(x-t*dx)**2+(y-t*dy)**2+(z-t*dz)**2>.000081)continue
     if(!cuts)cuts=[]
     cuts.push([t,j])
   }
   let last=a
   if(cuts)for(const [,j] of cuts.sort((l,r)=>l[0]-r[0])){
     edge(border,last,j)
     last=j
   }
   edge(border,last,b)
 }

 const rim=[]
 for(const code of border.values()){
   if(code<0)continue
   const a=Math.floor(code/stride),b=code%stride,p=vertices[a],q=vertices[b]
   const x=p.z-q.z,z=q.x-p.x,len=Math.sqrt(x*x+z*z)
   if(len<.009)continue
   // Der untere Abschluss steht leicht vor. Dadurch flackert die Blende
   // auch dort nicht, wo Dach- und Fassadenkante aufeinanderfallen.
   p.dx+=x/len;p.dz+=z/len;q.dx+=x/len;q.dz+=z/len
   rim.push(a*6,b*6)
 }
 const depth=.14+.08*Math.min(1,area/90)
 const points=new Float32Array(vertices.length*6)
 for(let j=0;j<vertices.length;j++){
   const {x,y,z,dx,dz,bevel}=vertices[j],k=j*6
   const d=bevel/Math.max(1,Math.sqrt(dx*dx+dz*dz))
   points[k]=x+dx*d;points[k+1]=y-depth;points[k+2]=z+dz*d
   points[k+3]=x;points[k+4]=y;points[k+5]=z
 }
 const Index=points.length<stride?Uint16Array:Uint32Array
 // Vorberechnete Grenzen für die vielen Fensterabfragen derselben Fläche.
 const bounds=new Float32Array(faces.length/3*4)
 for(let i=0,j=0;i<faces.length;i+=3,j+=4){
   const a=faces[i],b=faces[i+1],c=faces[i+2]
   bounds[j]=Math.min(points[a],points[b],points[c])
   bounds[j+1]=Math.max(points[a],points[b],points[c])
   bounds[j+2]=Math.min(points[a+2],points[b+2],points[c+2])
   bounds[j+3]=Math.max(points[a+2],points[b+2],points[c+2])
 }
 const result={id,points,bounds,rim:new Index(rim),faces:new Index(faces)}
 cache.set(roofs,result)
 return result
}

// Nur freie Kanten der fertigen Untersicht. Ein Grat oder eine Naht
// zwischen den Dachflächen kann so keine Regenrinne erhalten.
export function traufkanten(roofs){
 const {points:p,rim}=underside(roofs)
 const kanten=[]
 for(let i=0;i<rim.length;i+=2){
   const a=rim[i],b=rim[i+1]
   if(Math.abs(p[a+1]-p[b+1])>.064||Math.hypot(p[a]-p[b],p[a+2]-p[b+2])<3.57)continue
   kanten.push([[p[a],p[a+1],p[a+2]],[p[b],p[b+1],p[b+2]]])
 }
 return kanten
}

export function thickenRoof(batch,roofs,tiles,id){
 const {points:p,rim,faces}=underside(roofs,id)
 const {xyz,color,panels,treatment}=batch
 const [r,g,b]=tiles
 const metal=id===191613311||id===-9842944
 const board=metal?[.37,.415,.435,6]:[r*.52+.23,g*.52+.195,b*.52+.16,19]
 const lip=metal?[.255,.29,.32,6]:[r*.49+.125,g*.49+.109,b*.49+.094,0]
 const shade=[lip[0]*.76,lip[1]*.76,lip[2]*.76,lip[3]]
 function put(i,c){
   xyz.push(p[i],p[i+1],p[i+2])
   color.push(c[0],c[1],c[2],c[3])
   panels.push(0,0,0,0)
   treatment.push(.5,.5)
 }
 for(let i=0;i<faces.length;i+=3){
   put(faces[i+2],board);put(faces[i+1],board);put(faces[i],board)
 }
 for(let i=0;i<rim.length;i+=2){
   const a=rim[i],b=rim[i+1]
   put(a+3,lip);put(a,shade);put(b,shade)
   put(a+3,lip);put(b,shade);put(b+3,lip)
 }
}

// Lot auf die unterste Dachfläche. Knapp neben der Kante deren echte
// Höhe verwenden, die geneigte Ebene nie über den Ortgang extrapolieren.
export function roofLimit(roofs,x,z){
 const {points:p,faces,bounds,rim}=underside(roofs)
 let best=Infinity
 for(let i=0,j=0;i<faces.length;i+=3,j+=4){
   if(x<bounds[j]||x>bounds[j+1]||z<bounds[j+2]||z>bounds[j+3])continue
   const a=faces[i],b=faces[i+1],c=faces[i+2]
   const ax=p[a],az=p[a+2],u=p[b]-ax,v=p[b+2]-az,s=p[c]-ax,t=p[c+2]-az
   const det=u*t-v*s
   if(Math.abs(det)<1e-8)continue
   const f=((x-ax)*t-(z-az)*s)/det,g=((z-az)*u-(x-ax)*v)/det
   if(f>=0&&g>=0&&f+g<=1)best=Math.min(best,p[a+1]*(1-f-g)+p[b+1]*f+p[c+1]*g)
 }
 if(best<Infinity)return best
 // Nur am tatsächlichen Umriss messen, nie an einer inneren Dreiecksnaht.
 for(let i=0;i<rim.length;i+=2){
   const a=rim[i],b=rim[i+1],dx=p[b]-p[a],dz=p[b+2]-p[a+2]
   const rx=x-p[a],rz=z-p[a+2],m=Math.max(0,Math.min(1,(rx*dx+rz*dz)/(dx*dx+dz*dz)))
   if((rx-dx*m)**2+(rz-dz*m)**2<=margin*margin)
     best=Math.min(best,p[a+1]+m*(p[b+1]-p[a+1]))
 }
 return best
}

// Tiefste Stelle einer Dachunterseite über einem rechteckigen Anbau.
// Ein schmales Vordach kann zwischen zwei Messpunkten durchlaufen.
// Die Dreiecke auf den Grundriss des Anbaus zuschneiden. Die minimale
// Höhe des ebenen Reststücks liegt immer an einem seiner Eckpunkte.
export function roofOverBox(roofs,x,z,dx,dz,breite,tiefe){
 const {points:p,faces,bounds}=underside(roofs)
 const r=breite*.5,rx=Math.abs(dx)*r+Math.abs(dz)*tiefe,rz=Math.abs(dz)*r+Math.abs(dx)*tiefe
 const ort=i=>[(p[i]-x)*dx+(p[i+2]-z)*dz,(p[i+2]-z)*dx-(p[i]-x)*dz,p[i+1]]
 function clip(ring,achse,vorzeichen,grenze){
   if(!ring.length)return ring
   const rest=[]
   let a=ring[ring.length-1],da=a[achse]*vorzeichen-grenze
   for(const b of ring){
     const db=b[achse]*vorzeichen-grenze
     if((da>0)!==(db>0)){
       const t=da/(da-db)
       rest.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),a[2]+t*(b[2]-a[2])])
     }
     if(db<=0)rest.push(b)
     a=b;da=db
   }
   return rest
 }
 let tief=Infinity
 for(let i=0,j=0;i<faces.length;i+=3,j+=4){
   if(x+rx<bounds[j]||x-rx>bounds[j+1]||z+rz<bounds[j+2]||z-rz>bounds[j+3])continue
   const tri=[ort(faces[i]),ort(faces[i+1]),ort(faces[i+2])]
   const quer=clip(clip(tri,0,1,r),0,-1,r)
   for(const punkt of clip(clip(quer,1,-1,0),1,1,tiefe))tief=Math.min(tief,punkt[2])
 }
 return tief
}

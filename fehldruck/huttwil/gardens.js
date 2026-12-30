// Niedrige Hecken, Gras und Blüten folgen den Grünflächen aus dem
// Flächenimport. Das Laub ist im Stil der Druckgrafiken facettiert.
const leaves=[0x557041,0x687f32,0x49734f,0x416548,0x74904b,0x587442]
const blossom=[0xf2cd40,0xfff8d8,0xde6475,0xc84839,0xc68bc4]
const wild=[0x70873e,0x97a741,0xa8b057,0x566e32]
function generator(x,z){
 let seed=(Math.imul(x+3142,20149)^Math.imul(z-4287,175597))>>>0
 return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}

function batch({THREE,material}){
 const xyz=[],pigment=[]
 function face(a,b,c,colour,mode=32){
   xyz.push(...a,...b,...c)
   const red=(colour>>16)/255,green=(colour>>8&255)/255,blue=(colour&255)/255
   for(let i=0;i<3;i++)pigment.push(red,green,blue,mode)
 }
 function finish(name,shadow){
   if(!xyz.length)return null
   const g=new THREE.BufferGeometry()
   g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3))
   g.setAttribute('pigment',new THREE.Float32BufferAttribute(pigment,4))
   g.setAttribute('panel',new THREE.BufferAttribute(new Float32Array(pigment.length),4))
   g.setAttribute('treatment',new THREE.BufferAttribute(new Float32Array(2*xyz.length/3),2))
   g.computeVertexNormals()
   const mesh=new THREE.Mesh(g,material(0xffffff,30))
   mesh.name=name
   if(shadow)mesh.layers.enable(2)
   return mesh
 }
 return {face,finish}
}

function shrub(face,x,y,z,h,r,rand,near){
 const colour=leaves[Math.floor(rand()*leaves.length)]
 const base=[],top=[],peak=[x,y+h,z],count=near?7:5,phase=rand()*6
 for(let i=0;i<count;i++){
   const a=phase+Math.PI*2*i/count,s=Math.sin(a)*r,c=Math.cos(a)*r
   base.push([x+c*.87,y-.21,z+s*.87])
   top.push([x+c*(.63+rand()*.42),y+h*(.51+rand()*.35),z+s*(.63+rand()*.42)])
 }
 for(let i=0,j=count-1;i<count;j=i++){
   face(base[j],top[j],top[i],colour);face(base[j],top[i],base[i],colour)
   face(top[j],peak,top[i],colour)
 }
}

function tuft(face,x,y,z,rand,field,bloom){
 const size=(field?.22:.11)*(.47+rand()*.64)
 const hue=wild[Math.floor(rand()*wild.length)]
 for(let i=0;i<4;i++){
   const dx=(rand()-.5)*.33,dz=(rand()-.5)*.33,r=.017+.023*rand()
   const a=x+dx,b=z+dz
   face([a-r,y-.04,b-r],[a+r,y-.04,b+r],[a+.061,y+size*rand()+.045,b-.034],hue)
 }
 if(!bloom)return
 const u=y+size+.092
 face([x-.013,y-.03,z],[x+.019,y-.03,z],[x+.014,u,z-.018],0x34653d)
 const left=[x-.054,u,z],right=[x+.064,u,z],front=[x,u-.031,z+.065],back=[x,u+.027,z-.05]
 face(left,front,right,bloom);face(right,back,left,bloom)
 face([x-.028,u-.016,z+.018],[x+.024,u-.016,z+.018],[x,u+.052,z],0xeab235)
}

// Mauern aus der amtlichen Vermessung erhalten ein Geländerelief und
// eine abgesetzte Deckplatte. Die tatsächlichen Mauerhöhen sind unbekannt.
export function addWalls({ways,ground,kit,height}){
 let count=0
 for(const [ring] of ways.land.walls){
   if(ring.length<6)continue
   const x=ring[0],z=ring[1]
   if(x>70&&x<280&&z> -209&&z< -98)continue
   const h=.49+(Math.floor(Math.abs(x+z))%5)*.098
   for(let i=0,j=ring.length-2;i<ring.length;j=i,i+=2){
     const x0=ring[j],z0=ring[j+1],u=ring[i]-x0,v=ring[i+1]-z0
     const len=Math.hypot(u,v)
     if(len<.08)continue
     const n=Math.ceil(len/1.56),a=-Math.atan2(v,u),width=len/n
     for(let k=0;k<n;k++){
       const t=(k+.5)/n,X=x0+u*t,Z=z0+v*t
       const y=height(X,Z)
       kit.box(X,y+(h-.44)/2,Z,width+.025,h+.44,.145,0x9b8e78,37,0,a)
       kit.box(X,y+h,Z,width+.02,.097,.186,0xc8bca2,5,0,a)
     }
   }
   ground.block(ring);count++
 }
 return count
}

export function drawGardens(model){
 const {ways,root,height,ground}=model
 const shrubs=new Map(),loaded=new Map(),size=32
 const key=(i,j)=>i*512+j
 for(const [e,s,h] of ways.land.shrubs){
   const x=e/4,z=s/4
   const id=key(Math.floor(x/size),Math.floor(z/size))
   if(!shrubs.has(id))shrubs.set(id,[])
   shrubs.get(id).push([x,z,h/10])
 }
 function plant(i,j,near){
   const {face,finish}=batch(model)
   const rand=generator(i,j)
   for(const [x,z,h] of shrubs.get(key(i,j))??[]){
     if(ways.cover(x,z)!=='garden'||ground.occupied(x,z,.38))continue
     if(x>203&&x<272&&z>5&&z<153||x> -276&&x< -243&&z> -344&&z< -313)continue
     const y=height(x,z),r=.52+rand()*.54
     shrub(face,x,y,z,h,r,rand,near)
     if(near&&h<1.8&&rand()>.39)shrub(face,x+.32,y,z-.25,h*.76,r*.83,rand,true)
   }
   if(near){
     const seeds=generator(i*71,j*67)
     // Kleine freie Inseln bleiben zwischen den Blumen stehen.
     for(let n=0;n<60;n++){
       const x=(i+seeds())*size,z=(j+seeds())*size
       const type=ways.cover(x,z)
       if(type!=='field'&&type!=='garden'&&type!=='grove')continue
       const meadow=type==='field',count=meadow?17:10
       const colour=meadow?(seeds()>.54?0xfff2bc:0xefd34c):blossom[Math.floor(seeds()*blossom.length)]
       for(let q=0;q<count;q++){
         const X=x+(seeds()-.5)*2.8,Z=z+(seeds()-.5)*2.8
         if(ways.cover(X,Z)!==type||ground.occupied(X,Z,.2))continue
         const y=height(X,Z)
         if(type==='grove')shrub(face,X,y,Z,.7+seeds()*2.2,.78,seeds,true)
         else tuft(face,X,y,Z,seeds,meadow,seeds()>(meadow?.81:.57)?colour:0)
       }
     }
   }
   return finish(near?'Gärten · Laub und Blüten':'Gärten · Hecken',true)
 }
 let lastX=Infinity,lastZ=Infinity
 return function updateGardens(x,z){
   if(Math.hypot(x-lastX,z-lastZ)<7)return
   lastX=x;lastZ=z
   const active=new Set()
   for(let i=Math.floor((x-178)/size);i<=Math.floor((x+178)/size);i++){
     for(let j=Math.floor((z-178)/size);j<=Math.floor((z+178)/size);j++){
       const id=key(i,j),d=Math.hypot((i+.5)*size-x,(j+.5)*size-z)
       const old=loaded.get(id),near=d<(old?.near?79:65)
       if(d>178||(!near&&!shrubs.has(id)))continue
       active.add(id)
       if(old?.near===near)continue
       if(old?.mesh){root.remove(old.mesh);old.mesh.geometry.dispose()}
       const mesh=plant(i,j,near)
       if(mesh)root.add(mesh)
       loaded.set(id,{near,mesh})
     }
   }
   for(const [id,{mesh}] of loaded)if(!active.has(id)){
     if(mesh){root.remove(mesh);mesh.geometry.dispose()}
     loaded.delete(id)
   }
 }
}

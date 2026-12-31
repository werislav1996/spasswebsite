import {poolDeck} from './poolgaerten.js'
// Berner Vermessung, Ufer und Becken nach Auswertung in tools/huttwil/water.py.
// Ein flacher Gartenpool hat eine eigene horizontale Fläche. Bäche folgen
// ihrem geglätteten Längsprofil. Brücken und Durchlässe liegen darüber.
import {contains} from './ground.js'
import {terrainStep} from './terrain.js'
const key=(x,z)=>x*8192+z
const artificial=k=>k==='pool'||k==='bath'||k==='tank'||k==='basin'

export async function loadWater(){
 const r=await fetch(new URL('./data/water.bin',import.meta.url))
 if(!r.ok)throw Error('Huttwil · Gewässer fehlen')
 return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json()
}

function bounds(r){
 let l=Infinity,t=Infinity,u=-Infinity,v=-Infinity
 for(let i=0;i<r.length;i+=2){
   l=Math.min(l,r[i]);u=Math.max(u,r[i])
   t=Math.min(t,r[i+1]);v=Math.max(v,r[i+1])
 }
 return [l,t,u,v]
}

export function joinWater(ways,list){
 const rows=ways.areas.filter(a=>a.type==='water')
 const error=()=>Error('Huttwil · Gewässer passen nicht zur Vermessung')
 if(rows.length!==list.length)throw error()
 for(let i=0;i<rows.length;i++){
   const [[x,z],kind,dx,dz,levels]=list[i],a=rows[i],r=a.rings[0]
   if(Math.abs(r[0]*100-x)>.01||Math.abs(r[1]*100-z)>.01||levels.length%3||
      ![dx,dz,...levels].every(Number.isFinite)||!['pond','stream','rill'].includes(kind)&&!artificial(kind))throw error()
   a.water={kind,dx,dz,levels,bounds:bounds(r)}
 }
 ways.water=rows
}

// Wie beim sichtbaren Terrain wird entlang der Diagonale NW–SO geteilt.
// Alle Stützpunkte einer Wasserfläche werden vor dem Brückenbau eingepasst.
export function channelGrade(ways,terrain){
 if(!ways.water)return terrain
 const points=new Map(),cells=new Set()
 const cell=(x,z)=>key(Math.floor(x/16),Math.floor(z/16))
 function change(x,z,y){
   points.set(key(x,z),y)
   for(const i of [-4,4])for(const j of [-4,4])cells.add(cell(x+i,z+j))
 }
 for(const {water:w,rings:[r]} of ways.water){
   for(let i=0;i<w.levels.length;i+=3)change(w.levels[i],w.levels[i+1],w.levels[i+2]*.01)
   if(!artificial(w.kind))continue
   const [l,t,u,v]=w.bounds
   const samples=[]
   for(let j=0;j<r.length;j+=2)samples.push(terrain(r[j],r[j+1]))
   samples.sort((a,b)=>a-b)
   const plane=samples[Math.floor(samples.length*.59)]
   w.level=plane
   const step=terrainStep(l,t,Math.floor(l/200)*200,Math.floor(t/200)*200)
   for(let x=Math.floor(l/step)*step-step;x<=u+step;x+=step)
    for(let z=Math.floor(t/step)*step-step;z<=v+step;z+=step){
     if(!contains(r,x,z,step*1.39))continue
     const surface=ways.cover(x,z)
     if(['road','walk','path','rail','island','bus'].includes(surface))continue
     change(x,z,plane-(contains(r,x,z)?.245:0))
    }
 }
 const sample=(x,z)=>points.get(key(x,z))??terrain(x,z)
 return (x,z)=>{
   if(!cells.has(cell(x,z)))return terrain(x,z)
   const s=terrainStep(x,z,Math.floor(x/200)*200,Math.floor(z/200)*200)
   // Auch beim feineren Zeichnen an einem Pfad die ursprünglichen
   // Stützpunkte des Wasserbetts und deren Diagonalen beibehalten.
   if(x%s===0&&z%s===0)return sample(x,z)
   const a=Math.floor(x/s)*s,b=Math.floor(z/s)*s,u=(x-a)/s,v=(z-b)/s
   const h=sample(a,b),k=sample(a+s,b+s)
   return u>v?h*(1-u)+sample(a+s,b)*(u-v)+k*v:h*(1-v)+sample(a,b+s)*(v-u)+k*u
 }
}

// Rot kodiert die Wassertiefe zum Ufer, Grün und Blau die Hauptströmung.
export function printWater(ctx,path,w){
 const {kind,dx,dz}=w
 if(artificial(kind)){
   if(kind==='pool'){
     ctx.save()
     ctx.lineJoin='round'
     ctx.lineWidth=1.72
     ctx.strokeStyle='#988877'
     ctx.stroke(path)
     ctx.lineWidth=1.62
     ctx.strokeStyle='#c7bba6'
     ctx.stroke(path)
     ctx.restore()
   }
   ctx.fillStyle=kind==='tank'?'#675f52':'#9daca1'
   ctx.fill(path,'evenodd')
   return
 }
 const set=t=>'rgb('+t+','+Math.round(124+dx*62)+','+Math.round(196+dz*44)+')'
 ctx.fillStyle=set(16)
 ctx.fill(path,'evenodd')
 ctx.save()
 ctx.clip(path,'evenodd')
 for(const [width,tone] of [[1.33,33],[.74,48],[.37,64],[.15,74]]){
   ctx.strokeStyle=set(tone)
   ctx.lineWidth=kind==='rill'?width*.24:width
   ctx.stroke(path)
 }
 ctx.restore()
}

function basin(model,{water:w,rings}){
 const {THREE:T,kit:k,ground,root,material,height}=model
 const ring=rings[0],swim=w.kind==='pool'||w.kind==='bath',covered=w.kind==='tank'
 let y=w.level
 const rows=rings.map(r=>{
   const pts=[]
   for(let i=0;i<r.length;i+=2){
     pts.push(new T.Vector2(r[i],r[i+1]))
     y=Math.max(y,height(r[i],r[i+1]))
   }
   return pts
 })
 y+=covered?.72:swim?.143:.266
 const top=y+(swim?.133:.22)
 const flat=rows.flat(),xyz=[]
 for(const tri of T.ShapeUtils.triangulateShape(rows[0],rows.slice(1)))
   for(const i of tri)xyz.push(flat[i].x,y,flat[i].y)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.computeVertexNormals()
 const surface=new T.Mesh(g,material(covered?0x736f65:swim?0x2d8b94:0x396760,covered?32:swim?45:46))
 surface.name='Huttwil · '+(covered?'Speicher':swim?'Schwimmbecken':'Wasserbecken')
 root.add(surface)
 const edge=swim?0xdad1b9:0x9a9785
 let side
 for(const r of rings){
   for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){
     const x=r[j],z=r[j+1],dx=r[i]-x,dz=r[i+1]-z,len=Math.hypot(dx,dz)
     if(len<.008)continue
     const X=x+dx/2,Z=z+dz/2,a=-Math.atan2(dz,dx)
     const b=Math.min(w.level-.71,height(x,z)-.34,height(x+dx,z+dz)-.34)
     k.box(X,(top+b)/2,Z,len+.025,top-b,.166,swim?0x83b2ae:0x756e61,swim?3:37,0,a)
     k.box(X,top,Z,len+.05,.105,swim?.357:.225,edge,5,0,a)
     if(swim){
       k.box(X,y+.034,Z,len,.04,.172,0x386378,0,0,a)
       const n=Math.ceil(len/.63)
       for(let h=1;h<n;h++)k.box(x+dx*h/n,top+.056,z+dz*h/n,.012,.011,.345,0x887c70,0,0,a)
       if(!side||side.len<len)side={x,z,dx:dx/len,dz:dz/len,len}
     }
   }
 }
 // Handläufe an einer langen Beckenseite. Bei ovalen Becken entfallen sie.
 if(side&&side.len>2.15){
   const {x,z,dx,dz,len}=side,mid=Math.min(len*.5,1.42)
   const sign=contains(ring,x+dx*mid-dz*.32,z+dz*mid+dx*.32)?1:-1
   const pt=(u,v,h)=>[x+dx*(mid+u)-dz*v*sign,y+h,z+dz*(mid+u)+dx*v*sign]
   const tube=(p,q)=>k.wire(...p,...q,.045,0xe4e4d9)
   for(const u of [-.28,.28]){
     let p=pt(u,-.103,.151)
     for(let j=0;j<=7;j++){
       const a=Math.PI*j/7,q=pt(u,.136-.239*Math.cos(a),.59+.219*Math.sin(a))
       tube(p,q);p=q
     }
     tube(p,pt(u,.375,-.22))
   }
   tube(pt(-.28,.375,.055),pt(.28,.375,.055))
 }
 if(w.kind==='pool')poolDeck(model,ring,top)
 ground.block(ring)
 w.top=y
 return surface
}

export function waterways(model){
 const {height,kit,ways,ground}=model,active=new Set(),features=[]
 let state=91
 const rnd=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
 for(const a of ways.water){
   const {water:w,rings:[r]}=a
   if(artificial(w.kind))features.push(basin(model,a))
   if(w.kind==='tank')continue
   let next=0
   for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){
     const x=r[j],z=r[j+1],len=Math.hypot(r[i]-x,r[i+1]-z)
     if(len<.01)continue
     const dx=(r[i]-x)/len,dz=(r[i+1]-z)/len
     for(let t=0;t<=len;t+=8)active.add(key(Math.floor((x+dx*t)/16),Math.floor((z+dz*t)/16)))
     if(!['stream','pond'].includes(w.kind)||x>1800||x< -2400||z< -1400&&x<200||z>1800||z>1040&&x> -1200)continue
     for(;next<len;next+=1.78+rnd()*5.3){
       const X=x+next*dx,Z=z+next*dz
       if(ground.occupied(X,Z,.44))continue
       const at=(u,v)=>[X+u*dx-v*dz,Z+u*dz+v*dx]
       const sign=ways.cover(...at(0,.24))==='water'?1:-1
       if(ways.cover(...at(0,.19*sign))!=='water'||
          ![undefined,'garden','field','grove','forest'].includes(ways.cover(...at(0,-sign*.54))))continue
       const y=height(X,Z)
       for(let j=0;j<3;j++){
         const [B,D]=at((rnd()-.5)*.82,sign*(rnd()-.42)*.55)
         const h=height(B,D)
         if(Math.abs(h-y)>.53)continue
         const size=.124+rnd()*.311
         kit.ell(B,h,D,size*1.54,size,size*.92,rnd()>.45?0x887e69:0x777264,32,0,rnd()*3.1)
       }
       if(rnd()>.47)continue
       for(let j=0;j<7;j++){
         const [B,D]=at((rnd()-.5)*.65,-sign*rnd()*.3)
         const h=height(B,D)
         kit.ell(B,h+.144,D,.068,.31+rnd()*.71,.074,j%2?0x617638:0x798643,32,rnd()*.55,rnd()*6)
       }
     }
     next-=len
   }
 }
 const near=(x,z)=>{
   const i=Math.floor(x/16),j=Math.floor(z/16)
   for(let a=i-2;a<=i+2;a++)for(let b=j-2;b<=j+2;b++)if(active.has(key(a,b)))return true
   return false
 }
 return {near,features}
}

// Farbflächen und kurze Lichtkanten im selben Druckraster wie die Häuser.
// Der reflektierte Himmel wandert mit der Blickrichtung. Die Fugen am
// Beckenboden sind durch die Wellen versetzt und bei flachem Blick gedämpft.
export const waterInk=`
vec3 waterColour(vec2 p,vec3 view,vec3 code,float style,float d){
 bool channel=style==44.;
 bool pool=style==45.;
 vec2 flow=channel?clamp((code.gb*255.-vec2(124.,196.))/vec2(62.,44.),-1.,1.):vec2(0.);
 vec2 dir=normalize(flow+vec2(.002,.0001));
 vec2 axis=vec2(-dir.y,dir.x);
 float t=waterTime;
 float still=length(flow)<.35?.29:1.;
 vec2 q=p-flow*t*.68;
 float wind=dot(q,dir)*4.46+.7*sin(dot(p,axis)*3.28+t*.83);
 float wave=dot(q,axis)*9.7+wind*1.13+1.3*sin(wind*.63+t*1.36);
 vec2 tilt=vec2(cos(wind+t*.53)+sin(wave)*.48,cos(wave+t*1.31)*.68+sin(wind*.77-t));
 vec3 n=normalize(vec3(tilt.x*.087*still,1.,tilt.y*.094*still));
 vec3 ray=reflect(-view,n);
 float f=pow(1.-clamp(dot(n,view),0.,1.),3.);
 float edge=channel?smoothstep(.066,.291,code.r):.0;
 float light=belag(vec2(dot(q,dir)*3.41,dot(q,axis)*10.7)+tilt*.49);
 float b=belag(p*1.3+tilt*.083);
 vec3 bed=mix(vec3(.11,.286,.29),vec3(.24,.403,.349),b);
 bed=mix(bed,vec3(.444,.437,.327),edge*(.61+.37*light));
 if(pool){
    vec2 grid=(p-view.xz*1.24/max(.76,view.y+.44)+tilt*.042)*3.64;
    float seams=max(rule(grid.x,.034),rule(grid.y,.033));
    float caustic=abs(sin(wave*.82+t*1.3)+sin(wind*2.31+t)+.5*tilt.y);
    bed=mix(vec3(.09,.495,.552),vec3(.23,.68,.673),b);
    bed+=vec3(.13,.158,.145)*(1.-smoothstep(.04,.18,caustic));
    bed*=1.-.135*seams;
 }else if(!channel)bed*=.88;
 float hills=.14+.10*sin(ray.x*9.+ray.z*13.)+.07*belag((ray.xz*16.+p*.085));
 vec3 sky=mix(vec3(.22,.326,.235),vec3(.738,.833,.812),smoothstep(hills-.04,hills+.06,ray.y));
 vec3 c=mix(bed,sky,.145+.576*f);
 float shine=smoothstep(.75,.89,light)*(.28+.42*f);
 float white=smoothstep(.52,.72,light)*smoothstep(.83,.978,sin(wave+t*.41));
 c+=vec3(.365,.404,.38)*(shine+white*(.35+.43*edge))*(1.-smoothstep(18.,68.,d));
 c+=daemmerung.z*vec3(.54,.514,.418)*pow(max(dot(ray,sonnenstrahl),0.),71.);
 return c;
}
`

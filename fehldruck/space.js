import {solids, floorAt, decks, ramps, gateLift} from './layout.js'
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), point=([x,y,z])=>({x,y,z})
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z), len=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
export const face=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z), angle=a=>Math.atan2(Math.sin(a),Math.cos(a))
export const vec=(yaw,pitch=0)=>({x:Math.sin(yaw)*Math.cos(pitch),y:Math.sin(pitch),z:-Math.cos(yaw)*Math.cos(pitch)})
export const add=(p,v,n=1)=>({x:p.x+v.x*n,y:p.y+v.y*n,z:p.z+v.z*n})
export const eyes=p=>({x:p.x+Math.cos(p.yaw)*(p.lean||0),y:p.y+(p.eye||1.56),z:p.z+Math.sin(p.yaw)*(p.lean||0)})
export const sound=(emit,name,pos=null,detail)=>emit({type:'sound',name,pos,detail})
export function ground(p){return p.z>66?'wet':p.y>0.4?(p.x>64&&p.z<32?'tile':'metal'):p.z<32?'metal':p.x>64?'paper':'concrete'}
export function truck(s){
 const f=s.flags,k=clamp((s.t-s.vanAt)/3.6),u=k*k*(3-2*k),pi=Math.PI
 // Die Fahrt von der Annahme durch das Hoftor bis zum Versand bleibt auch nach dem Laden stetig.
 const lane=s.stage<3?0:clamp((s.t-(s.officeAt??s.t-20))/13.6)
 const car=(x,z,angle,speed=0,steer=0)=>({x,z,y:0,angle,speed,steer,turn:u})
 if(!lane)return car(25-.76*Math.sin(u*pi),61-15*u,.156*Math.cos(pi*u)*Math.sin(pi*u),-25*k*(1-k),-.42*Math.sin(2*pi*u))
 const length=22+4*pi+50+3.5*pi
 let m=lane**2*(3-2*lane)*length
 const speed=length*6*lane*(1-lane)/13.6
 if(m<22){
  const v=clamp(m/12)
  return car(25-2.03*v*v*(3-2*v),46+m,-.213*Math.sin(pi*v),speed,-.21*Math.sin(2*pi*v))
 }
 m-=22
 if(m<4*pi)return car(30.97-8*Math.cos(m/8),68+8*Math.sin(m/8),m/8,speed,.39)
 m-=4*pi
 if(m<50)return car(30.97+m,76,pi/2,speed)
 m-=50
 if(lane<1)return car(80.97+3.5*Math.sin(m/3.5),72.5+3.5*Math.cos(m/3.5),pi/2+m/3.5,speed,.61)
 const v=f.started?clamp((s.t-s.printAt-1.95)/8.2):0
 const x=80.97-96*v,shift=clamp((43-x)/22)
 return car(x,69+10*shift*shift*(3-2*shift),-pi/2+.61*Math.sin(shift*pi),v>0&&v<1?11.71:0,.22*Math.sin(2*pi*shift))
}
const floors=decks.map(([a,b,c,d,y])=>({x:(a+b)/2,y:y-.12,z:(c+d)/2,w:b-a,h:.23,d:d-c,mat:'metal',floor:true}))
const grid=new Map(),all=[...solids,...floors]
for(const b of all){
 b.left=b.x-b.w/2;b.right=b.x+b.w/2;b.low=b.y-b.h/2;b.high=b.y+b.h/2;b.back=b.z-b.d/2;b.front=b.z+b.d/2
 for(let i=Math.floor((b.left-1)/4);i<=Math.floor((b.right+1)/4);i++)
 for(let j=Math.floor((b.back-1)/4);j<=Math.floor((b.front+1)/4);j++){
   const id=i+j*64;if(!grid.has(id))grid.set(id,[]);grid.get(id).push(b)
 }
}
function obstacle(s,b){
 if(b.kind==='gate'&&s.flags[b.gate]){
  const fraction=gateLift(s,b.gate)
  if(fraction>=.994)return null
  return {...b,low:b.low+b.h*fraction,high:b.high+b.h*fraction}
 }
 return (b.gate&&s.flags[b.gate]||b.requires&&!s.flags[b.requires])?null:b
}
export function truckBox(s){
 const v=truck(s),co=Math.abs(Math.cos(v.angle)),si=Math.abs(Math.sin(v.angle))
 const w=co*1.24+si*3.5,d=co*3.5+si*1.24
 return {left:v.x-w,right:v.x+w,back:v.z-d,front:v.z+d,low:0,high:3,mat:'metal'}
}
const empty=[]
export function stand(s,x,y,z,r=.33,h=1.77){
 const f=floorAt(x,z,y)
 if(f<0||f>y+.39)return false
 for(const base of grid.get(Math.floor(x/4)+Math.floor(z/4)*64)||empty){
  const b=obstacle(s,base)
  if(!b||b.floor||b.high<=y+.23||b.low>=y+h)continue
  if(x>b.left-r&&x<b.right+r&&z>b.back-r&&z<b.front+r)return false
 }
 if(z>41){const b=truckBox(s);if(y<3&&x>b.left-r&&x<b.right+r&&z>b.back-r&&z<b.front+r)return false}
 return true
}
export function move(s,p,dx,dz,r=.33,canFall=false){
 const h=p.crouch?1.1:1.76
 for(const a of ['x','z']){
  const x=a==='x'?p.x+dx:p.x,z=a==='z'?p.z+dz:p.z,y=floorAt(x,z,p.y)
  if(!stand(s,x,p.y,z,r,h)||!canFall&&y<p.y-.59)continue
  p.x=x;p.z=z
  if(!canFall||p.ground&&Math.abs(y-p.y)<.39)p.y=y
 }
}
// Intervall des Blickstrahls im Quader, auch für negative und achsenparallele Richtungen.
function slab(p,q,b,max){
 const a=(b.left-p.x)*q.x,c=(b.right-p.x)*q.x,d=(b.low-p.y)*q.y,e=(b.high-p.y)*q.y,f=(b.back-p.z)*q.z,g=(b.front-p.z)*q.z
 const lo=Math.max(0,Math.min(a,c),Math.min(d,e),Math.min(f,g))
 return lo<max&&lo<=Math.min(Math.max(a,c),Math.max(d,e),Math.max(f,g))?lo:max
}
export function wall(s,p,v,range=80){
 let limit=range,body=null
 const q={x:1/(v.x||1e-10),y:1/(v.y||1e-10),z:1/(v.z||1e-10)}
 function check(b){const d=slab(p,q,b,limit);if(d<limit){body=b;limit=d}}
 for(const base of all){const b=obstacle(s,base);if(b)check(b)}
 check(truckBox(s))
 if(v.y<0&&-p.y/v.y<limit){limit=-p.y/v.y;body={mat:p.z>66?'wet':'concrete'}}
 return {d:limit,body,at:add(p,v,limit)}
}
export function clear(s,a,b,tol=.03){
 const d=len(a,b)
 if(d<tol)return true
 const v={x:(b.x-a.x)/d,y:(b.y-a.y)/d,z:(b.z-a.z)/d}
 return !wall(s,a,v,d-tol).body
}
export function smokeFree(s,a,b){
 for(const q of s.clouds){
  const dx=b.x-a.x,dz=b.z-a.z,r=clamp(((q.x-a.x)*dx+(q.z-a.z)*dz)/(dx*dx+dz*dz||1))
  if(Math.hypot(a.x+r*dx-q.x,a.z+r*dz-q.z)<2.8&&Math.abs(q.y-a.y)<3)return false
 }
 return true
}
// Begrenzte A*-Suche. Die Höhe im Schlüssel trennt Werkboden und Laufstege.
export function path(s,from,to,budget=450,r=.32){
 const start={x:Math.round(from.x),z:Math.round(from.z),y:from.y,g:0,cost:0},open=[start],seen=new Map()
 let best=start,bd=Infinity
 while(open.length&&budget-->0){
  let j=0
  for(let i=1;i<open.length;i++)if(open[i].cost<open[j].cost)j=i
  const p=open.splice(j,1)[0],d=dist(p,to)+Math.abs(p.y-to.y)*1.6
  if(d<bd){best=p;bd=d}
  if(d<.76)break
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
   const x=p.x+dx,z=p.z+dz,mx=p.x+dx*.5,mz=p.z+dz*.5,my=floorAt(mx,mz,p.y),y=floorAt(x,z,my)
   const key=x+z*128+Math.round(y)*16384,g=p.g+(dx*dz?1.415:1)
   if((seen.get(key)??Infinity)<=g||Math.abs(y-p.y)>.63||!stand(s,x,my,z,r)||!stand(s,mx,p.y,mz,r))continue
   if(dx*dz&&(!stand(s,x,p.y,p.z,r)||!stand(s,p.x,p.y,z,r)))continue
   seen.set(key,g)
   open.push({x,y,z,g,cost:g+1.1*(Math.hypot(x-to.x,z-to.z)+Math.abs(y-to.y)),prev:p})
  }
 }
 const route=[]
 while(best.prev){route.push({x:best.x,y:best.y,z:best.z});best=best.prev}
 return route.reverse()
}

// Shared ink, lighting and cabinet projection for the miniature world.
export const ink='#142233',steel='#657e91',light='#bad1d1',gold='#ffba39',cyan='#58fcea',red='#ff6043',tau=2*Math.PI,Y=.68
export const {cos,sin,abs,max,min,floor}=Math
export function canvas(w,h){const el=document.createElement('canvas');el.width=w;el.height=h;return el}
export function local(c,x,y,a,sx=1,sy=sx){c.save();c.translate(x,y);if(a)c.rotate(a);c.scale(sx,sy)}
export function fill(c,f,s,w=1.6){
  if(f){c.fillStyle=f;c.fill()}
  if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
}
export function box(c,x,y,w,h,f,s,r=2,l=1.5){
  c.beginPath()
  if(r && c.roundRect)c.roundRect(x,y,w,h,r)
  else c.rect(x,y,w,h)
  fill(c,f,s,l)
}
export function oval(c,x,y,w,h,f,s,l,a=0){
  c.beginPath();c.ellipse(x,y,Math.max(.01,w),Math.max(.01,h),a,0,tau);fill(c,f,s,l)
}
export function path(c,p,f,s,w=1.6,closed=true){
  c.beginPath();c.moveTo(p[0],p[1])
  for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
  if(closed)c.closePath()
  fill(c,f,s,w)
}
export function line(c,p,s,w=1.5){path(c,p,null,s,w,false)}
export function txt(c,t,x,y,n,f='#fff',outline=0){
  c.font='bold '+n+'px "Barlow Condensed",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle'
  if(outline){c.strokeStyle=ink;c.lineWidth=outline;c.strokeText(t,x,y)}
  c.fillStyle=f;c.fillText(t,x,y)
}
export function grad(c,a,b,...colors){
  const g=c.createLinearGradient(0,a,0,b)
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
}
export function glow(c,x,y,r,col,alpha=.6){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent')
  c.save();c.globalAlpha*=alpha;c.globalCompositeOperation='lighter'
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
}
export function shade(c,x,y,w,h){
  oval(c,x+w*.15,y,w*1.16,h*1.14,'#1020331a')
  oval(c,x+w*.12,y,w,h,'#0c19293a')
  oval(c,x,y,w*.74,h*.73,'#131c3050')
}
export function plate(c,x,y,w,d,h,face,top=light,side='#334855',edge=ink){
  const l=x-w*.5-d*.5,r=l+w,b=y+d*.5,t=b-h
  path(c,[l,b,r,b,r,t,l,t],face,edge,1.3)
  path(c,[r,b,r+d,b-d,r+d,t-d,r,t],side,edge,1.3)
  path(c,[l,t,r,t,r+d,t-d,l+d,t-d],top,edge,1.3)
  line(c,[l+.5,t+.8,r-.5,t+.8], '#ffffff67',1)
}
export function post(c,x,y,r,h,col=steel,top=light){
  box(c,x-r,y-h,2*r,h,col,ink,1)
  oval(c,x,y-h,r,r*.38,top,ink,1)
  line(c,[x-r*.5,y-h+r*.4,x-r*.5,y-1],'#ffffff56',r*.3)
}
export function cog(c,x,y,r,n,f,a=0,edge=ink){
  let p=[]
  for(let i=0;i<4*n;i++){let q=a+tau*i/(4*n),z=i%4<2?r:r*.78;p.push(x+cos(q)*z,y+sin(q)*z)}
  path(c,p,f,edge,1.2)
}
export function star(c,x,y,r,col=gold,n=5){
  const p=[]
  for(let i=0;i<2*n;i++){let a=Math.PI*(i/n-.5),d=r*(i%2?.53:1);p.push(x+cos(a)*d,y+sin(a)*d)}
  path(c,p,col,ink,.9)
}
export function beam(c,x,y,x2,y2,col,width=2){
  line(c,[x,y,x2,y2],col,width+2);line(c,[x,y,x2,y2],'#ffffffda',width*.54)
}
export function seed(n){
  return ()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296}
}
export function lamp(c,x,y,col,r=3){
  oval(c,x,y,r+1,r+1,ink);oval(c,x,y,r,r,col);oval(c,x-r*.24,y-r*.23,r*.48,r*.48,'#fff');glow(c,x,y,r*4,col,.55)
}

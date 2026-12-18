// Static relief is painted with the terrain. Animated details share the
// simulation's road endpoints, crossing widths and lighting clock.
import {ink,steel,light,gold,cyan,red,tau,cos,sin,abs,max,min,floor,Y,local,box,oval,path,line,grad,glow,post,lamp,seed} from './paint.js'
import {heightAt} from '../maps.js'

function trestle(c,r,icy,random){
  const [[ax,ay],[bx,by]]=r.points,w=r.width/2,len=Math.hypot(bx-ax,by-ay)
  local(c,ax,ay,Math.atan2(by-ay,bx-ax))
  box(c,-6,-w-5,len+12,w*2+15,'#13293c56',null,5)
  box(c,-2,-w,len+4,2*w,icy?'#385268':'#513623',ink,2,4)
  const count=Math.ceil(len/13),step=len/count
  for(let j=0;j<count;j++){
    const x=j*step,col=icy?(j%2?'#95b6c6':'#bad1d7'):(j%3?'#bb7944':'#de9e59')
    box(c,x,-w,step-1,2*w,col,'#4a372a',1,1)
    line(c,[x+1,-w+2,x+1,w-2],'#ffecab9a',2)
    for(let i=0;i<4;i++){
      const a=x+2+random()*(step-4),b=-w*.88+random()*w
      line(c,[a,b,a+.8,b+14,a-.4,b+27],icy?'#50697c59':'#73432780',1)
    }
    for(const k of [-1,1])oval(c,x+step/2,k*(w-6),1.6,1.6,ink)
  }
  for(const k of [-1,1]){
    const y=k*w
    line(c,[0,y,len,y],ink,7);line(c,[0,y-1,len,y-1],icy?steel:'#865029',4)
    for(let i=0;i<=4;i++){
      const x=i*len/4
      oval(c,x,y,6,7,'#6a4026',ink,1)
      oval(c,x,y-3,5,5,icy?'#e4f7ff':'#eab871',ink,1)
      if(!(i%4))oval(c,x,y-4,2.5,2.5,gold)
    }
  }
  c.restore()
}
function river(c,r,random){
  const w=r.width,a=r.points.flat()
  for(const [size,color] of [[w+6,'#3c614e'],[w+1,'#a1c7a2'],[w-5,'#3a9c9f'],[w*.66,'#258694'],[w*.34,'#287489']])line(c,a,color,size)
  for(let i=1;i<r.points.length;i++){
    const [x,y]=r.points[i-1],[X,Z]=r.points[i],len=Math.hypot(X-x,Z-y)
    local(c,x,y,Math.atan2(Z-y,X-x))
    for(let j=3;j<len;j+=4){
      const k=random()<.5?-1:1,b=(w*.5+random()*6)*k
      oval(c,j,b,2+random()*6,2+random()*3,random()<.5?'#728671':'#566e5a','#283c434d')
      oval(c,j-1,b-1,2.4,1.3,'#cfd69d87')
      if(random()<.38)line(c,[j,b-k*7,j+6,b-k*9,j+14,b-k*8],'#d9ffe8aa',1.5)
      if(random()<.27){
        for(let u=0;u<3;u++)oval(c,j+u*2,b+k*5,6,2,'#3d7548',null,0,u*.8)
      }
      const q=(random()-.5)*w*.78
      line(c,[j,q,j+5,q+1,j+11,q],random()<.45?'#75e1d78c':'#34889a8e',1+random()*2)
    }
    c.restore()
  }
}
function plateau(c,p,random){
  const {half:b,height,depth,ramps}=p,d=height/Y
  // Copy the upper surface once, including all the roads, to its raised
  // position. The front wall replaces the exposed strip below the lip.
  const m=c.getTransform(),sx=m.e-b*m.a,sy=m.f-b*m.d
  c.drawImage(c.canvas,sx,sy,b*2*m.a,b*2*m.d,-b,-b-d,b*2,b*2)
  box(c,-b,b-d,2*b,d,'#364f68')
  for(let i=-b;i<b;i+=16){
    const j=i+random()*8
    path(c,[i,b-d-1,i+17,b-d-1,j+12,b,j-2,b-2],i%32?'#537790':'#7697aa','#294961',1)
    line(c,[i,b-d+5,j+1,b-7],'#b1d7db82',2)
    oval(c,j+4,b+1,12,4,'#9cbacf')
  }
  box(c,-b,-b-d,2*b,2*b,null,'#448095',4,7)
  box(c,-b+1,-b-d+1,2*b-2,2*b-2,null,'#f3ffff',4,4)
  for(let i=-b+3;i<b;i+=11){
    const z=4+random()*12
    path(c,[i,b-d,i+7,b-d,i+2,b-d+z],'#cfecff')
    oval(c,i,b-d-1,9,3+random()*3,'#fff')
    oval(c,-b,i-d,3+random()*5,9,'#e4f7ff')
    oval(c,b,i-d,2+random()*5,8,'#efffff')
  }
  for(const {side,center,width} of ramps){
    const horizontal=side==='west'||side==='east',sign=side==='north'||side==='west'?-1:1
    const at=(u,v)=>horizontal?[sign*(b+depth*u),center+v-d*(1-u)]:[center+v,sign*(b+depth*u)-d*(1-u)]
    const w=width/2
    path(c,[...at(0,-w),...at(0,w),...at(1,w),...at(1,-w)],'#7696a5','#38566a',4)
    for(let i=0;i<8;i++){
      let f=i/8
      path(c,[...at(f,-w+3),...at(f,w-3),...at(f+.119,w-3),...at(f+.119,-w+3)],i%2?'#a8c6d1':'#c3dae2')
    }
    for(let u of [.32,.64])line(c,[...at(u+.08,-w*.28),...at(u-.03,0),...at(u+.08,w*.28)],'#4a6677',4)
    for(let v of [-w,w]){
      line(c,[...at(0,v),...at(1,v)],ink,6)
      for(let j=0;j<6;j++)line(c,[...at(j/6,v),...at((j+.51)/6,v)],gold,4)
      for(let j of [0,1]){
        const [x,y]=at(j,v)
        box(c,x-3,y-13,6,16,'#d94536',ink)
        box(c,x-3,y-10,6,5,'#fff')
        oval(c,x,y-13,4,2,'#fff')
      }
    }
  }
}
export function relief(c,map,id){
  const random=seed(47951+id)
  for(const r of map.roads)if(r.kind==='stream')river(c,r,random)
  for(const r of map.roads)if(r.kind==='bridge')trestle(c,r,id===2,random)
  if(map.plateau)plateau(c,map.plateau,random)
}

// Draw a projected silhouette before sorting the upright models. All shadows
// lie on the ground, so tall scenery cannot cover a passing robot with shade.
const heights={office:155,shop:83,pine:114,tree:78,lamp:75,antenna:83,house:81,barn:90,stack:130,crane:112,mill:115,lab:86,factory:92,cable:89}
export function sunlight(c,s,sky,visible,low){
  const day=1-sky.night,amount=(.085+.13*day)*(1-.58*sky.fog-.35*sky.rain)
  const a=sky.sun+.5,stretch=.31+.66*abs(sin(sky.sun))
  const zx=-sin(a)*stretch,zy=cos(a)*Y*stretch
  c.save();c.fillStyle='#071b33';c.globalAlpha=amount
  const draw=(o,r,h,tree=false)=>{
    const x=o.x,y=o.y*Y-heightAt(s.map,o.x,o.y),u=x+h*zx,v=y+h*zy
    c.beginPath()
    if(tree){
      const dx=cos(a)*r,dy=sin(a)*r*Y
      c.moveTo(x-dx*.2,y-dy*.2);c.lineTo(x+dx*.2,y+dy*.2)
      c.lineTo(x+(u-x)*.5+dx*.2,y+(v-y)*.5+dy*.2)
      c.lineTo(x+(u-x)*.5-dx*.2,y+(v-y)*.5-dy*.2);c.closePath()
      if(o.kind==='pine'){
        for(let j=0;j<3;j++){
          const z=.2+j*.18,w=1.6-j*.25
          c.moveTo(x+(u-x)*z-dx*w,y+(v-y)*z-dy*w)
          c.lineTo(x+(u-x)*z+dx*w,y+(v-y)*z+dy*w)
          c.lineTo(x+(u-x)*(z+.44),y+(v-y)*(z+.44));c.closePath()
        }
      }else{
        const tx=x+(u-x)*.76,ty=y+(v-y)*.76
        c.moveTo(tx+r*1.65,ty);c.ellipse(tx,ty,r*1.65,r*.87,0,0,tau)
      }
    }else{
      const dx=cos(a)*r,dy=sin(a)*r*Y
      c.moveTo(x-dx,y-dy);c.lineTo(x+dx,y+dy)
      c.lineTo(u+dx,v+dy);c.lineTo(u-dx,v-dy)
    }
    c.closePath();c.fill()
  }
  for(const o of s.props)if(o.r&&!o.open&&!(o.hp<=0)&&visible(o,80)){
    const h=heights[o.kind]
    if(!h&&low)continue
    draw(o,o.r,(h||max(14,o.r*.71))*(o.scale||1),o.kind==='pine'||o.kind==='tree')
  }
  for(const b of s.buildings)if(visible(b))draw(b,21,b.type<2?26:53)
  draw(s.core,53,88);draw(s.hero,11,46)
  if(!low)for(const e of s.enemies)if(visible(e)&&!e.underground&&!e.hidden)draw(e,e.r*.7,e.r*2)
  c.restore()
}
function crossings(c,map,t,visible){
  for(const r of map.roads)if(r.kind==='bridge'){
    const [[ax,ay],[bx,by]]=r.points
    if(!visible({x:ax,y:ay},210))continue
    const a=Math.atan2(by-ay,bx-ax)
    for(const k of [-1,1])for(const j of [0,1]){
      const x=(j?bx:ax)-sin(a)*k*r.width*.49,y=((j?by:ay)+cos(a)*k*r.width*.49)*Y
      post(c,x,y,3,11,'#775235','#d0a16a');lamp(c,x,y-12,gold,2.2)
    }
  }
  const bridges=map.roads.filter(r=>r.kind==='bridge')
  for(const r of map.roads)if(r.kind==='stream'){
    for(let i=1;i<r.points.length;i++){
      const [x,y]=r.points[i-1],[X,Z]=r.points[i],len=Math.hypot(X-x,Z-y),a=Math.atan2(Z-y,X-x)
      if(!visible({x:(x+X)/2,y:(y+Z)/2},len*.6))continue
      for(let j=0;j<len/16;j++){
        const f=(j*41+t*28)%len/len,b=sin(j*317+i)*r.width*.36
        const xx=x+(X-x)*f-sin(a)*b,yy=y+(Z-y)*f+cos(a)*b
        if(!visible({x:xx,y:yy})||bridges.some(q=>abs(xx-q.points[0][0])+abs(yy-q.points[0][1])<240))continue
        const w=4+sin(t*3+j)*3
        line(c,[xx-w,yy*Y,xx,yy*Y-1,xx+w,yy*Y],'#aafffbc2',1.35)
      }
    }
  }
}
export function ambience(c,map,id,t,sky,visible,low){
  if(id===0||id===2||id===4)crossings(c,map,t,visible)
  if(id===1&&sky.rain>.03&&!low){
    for(let j=0;j<72;j++){
      const x=sin(j*31)*649,y=sin(j*7)*391,u=(t*1.19+j*.347)%1
      if(visible({x,y}))oval(c,x,y*Y,2+u*9,1+u*4,null,'rgba(178,226,249,'+(sky.rain*(1-u)*.57)+')',1)
    }
  }
  if(id===3)for(const f of map.fields)if(f.kind==='lava'&&visible(f,240)){
    glow(c,f.x,f.y*Y,f.w*.6,'#ff7515',.18+sin(t*7)*.07)
    for(let j=0;j<15;j++){
      const u=(t*.47+j*.413)%1,x=f.x+sin(j*4)*f.w*.4,y=(f.y+cos(j*23)*f.h*.34)*Y
      oval(c,x,y,2+u*6,1+u*3,null,'#ffdf7390',1.3)
      oval(c,x+u*11,y-u*29,2,2,'#ffe393')
    }
  }
  if(id===4&&!low)for(const p of map.props)if(p.kind==='mushroom'&&visible(p)){
    const q=t+p.x*.42
    for(let j=0;j<3;j++){
      const x=p.x+cos(q*.7+j*3.5)*22,y=p.y*Y-6+sin(q+j*5)*10
      glow(c,x,y,11,'#aae661',.16+.12*sin(q*3));oval(c,x,y,1.3,1.3,'#e2fc8a')
    }
  }
  if(id===5)for(const r of map.roads)if(r.kind==='energy'){
    for(let j=1;j<r.points.length;j++){
      const [x,y]=r.points[j-1],[X,Z]=r.points[j],u=(t*.42+j*.13)%1
      const xx=x+(X-x)*u,yy=(y+(Z-y)*u)*Y
      line(c,[xx-(X-x)*.055,yy-(Z-y)*Y*.055,xx,yy],'#8ffffaa0',4)
      lamp(c,xx,yy,cyan,2.3)
    }
  }
}

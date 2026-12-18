import {ink,steel,light,gold,cyan,red,tau,cos,sin,abs,max,min,floor,Y,local,box,oval,path,line,txt,grad,glow,shade,plate,post,cog,star,beam,lamp} from './paint.js'
import {weapon,drone,tints} from './actors.js'
import {chalet} from './land.js'
import {station} from './salvage.js'

export function tin(c,x,y,size=1){
  local(c,x,y,-.1,size)
  const g=c.createLinearGradient(-12,0,12,0)
  for(const [p,col] of [[0,'#ae5017'],[.19,'#ffb516'],[.37,'#fff8ae'],[.64,'#ffb716'],[1,'#af5a0d']])g.addColorStop(p,col)
  oval(c,0,10,12,4,g,ink);box(c,-12,-11,24,21,g,ink,1)
  oval(c,0,-11,12,4,'#ffdd68','#7d400c',1.4);oval(c,0,-11,9,2.6,null,'#fff8be',1.3)
  oval(c,-2,-11,3.3,1.2,null,'#8f4714',1)
  line(c,[-11,8,6,9,11,8],'#fff2a5',1)
  path(c,[-7,-4,0,-7,7,-4,7,3,0,7,-7,3],ink,'#ffdc62',1)
  path(c,[-4,-4,-1,-2,2,-2,4,-4,4,1,0,4,-4,1],gold)
  c.restore()
}
function turret(c,type,level,a,t,recoil=0){
  let col=tints[type],kick=min(1,recoil*7)
  post(c,0,0,15,10,steel,light)
  for(let k=0;k<level;k++)box(c,-10+k*5,-5,3,3,level===4?cyan:gold)
  local(c,0,-13,0,cos(a)<0?-1:1,1)
  c.rotate(Math.atan2(.68*sin(a),abs(cos(a))))
  local(c,3,0,0,1.03+.08*level)
  weapon(c,type,level===4,t,kick);c.restore()
  path(c,[-17,-6,-10,-11,2,-10,8,-5,7,6,-2,10,-14,7],grad(c,-11,8,light,steel,ink),ink,2)
  line(c,[-14,-4,-10,-7,2,-7],col,3);lamp(c,-6,0,col,2.4)
  if(level>1)box(c,-15,1,5,7,col,ink)
  c.restore()
}
function scars(c,b,h,t){
  if(!b.max||b.hp>=b.max)return
  const d=1-b.hp/b.max
  if(d>.16)line(c,[-13,-h+4,-6,-h+9,-11,-h+12,-5,-h+16],ink,2.1)
  if(d>.48){
    for(let i=0;i<6;i++){
      let z=(t*.86+i*.167)%1
      c.save();c.globalAlpha*=1-z
      oval(c,-10+z*14,-h-z*49,5+z*6,5+z*7,'#152330c9');c.restore()
    }
    if(d>.74)for(let i=0;i<4;i++)path(c,[2+i*4,-8,5+i*4,-24+sin(t*8+i)*7,10+i*4,-8],i%2?gold:red)
  }
  const w=b.type==null?82:48
  box(c,-w/2,11,w,5,ink,ink);box(c,-w/2+1,12,max(0,(w-2)*(1-d)),3,d>.6?red:gold)
}
function dish(c,t,col){
  post(c,0,-3,4,24)
  local(c,0,-28,.7*sin(t))
  oval(c,0,-3,19,10,steel,ink);oval(c,0,-8,19,7,light,ink)
  line(c,[-14,-8,0,-22,14,-8],ink,1.5);lamp(c,0,-22,col,2.5);c.restore()
}
export function core(c,b,t,menu=false){
  const l=b.level||1,m=l>=3,cap=l===5,accent=cap?cyan:gold
  shade(c,0,8,78,27)
  if(l>1)plate(c,0,5,113,33,10,m?'#3a4652':'#694329',m?'#7e9196':'#b68444')
  if(!m){
    local(c,0,-1,0,1.08);chalet(c,false,false,true);c.restore()
    for(let j=0;j<11;j++){
      let x=-55+j*10,y=15-j%2*4
      if(abs(x)>14)box(c,x,y,18,8,'#b19059','#694928',3)
    }
    if(l===2)for(let a of [-1,1]){
      plate(c,48*a,13,19,9,19,'#925c32','#eca65b')
      line(c,[48*a-13,15,48*a,-1,48*a+7,15],'#55301b',2)
      post(c,46*a,-21,3,56);lamp(c,46*a,-77,gold)
    }
  }else{
    const face=grad(c,-56,21,'#536a7e','#36465a','#172333')
    plate(c,0,0,100,30,51,face,'#738899')
    for(let j=-2;j<=2;j++){
      let x=j*18-13
      box(c,x-7,-30,15,39,ink,steel,1)
      box(c,x-5,-27,11,12,grad(c,-27,-15,accent,cap?'#176d7d':'#ad551e'))
      line(c,[x-5,-22,x+6,-22],ink,2)
      for(let i=0;i<3;i++)box(c,x-4,-8+i*4,8,2,steel)
    }
    plate(c,0,-49,109,32,8,steel,light)
    plate(c,-4,-59,65,22,18,face,steel)
    for(let j=0;j<6;j++)box(c,-41+10*j,-64,8,7,j%3?accent:ink)
    for(let a of [-1,1]){
      const x=a*52
      plate(c,x,8,26,14,47,face,light)
      plate(c,x,-39,29,14,9,steel,light)
      for(let i=0;i<3;i++)box(c,x-16,-27+i*12,18,6,ink,steel)
      box(c,x-15,-26,15,4,accent)
      local(c,x,-49,0,.9)
      if(a<0||l>=4)turret(c,cap?11:l===4?5:0,l-1,menu?t*.7+a*1.6:b.angle||0,t,b.recoil)
      else dish(c,t,gold)
      c.restore()
    }
    if(l>=4){
      for(let x of [-66,66]){post(c,x,6,6,77,steel);lamp(c,x,-71,accent,4)}
      local(c,27,-76,0,.76);dish(c,t,accent);c.restore()
    }
    if(cap){
      glow(c,0,-53,93,cyan,.23)
      for(let j=0;j<2;j++)oval(c,0,-20+j*8,80,37,'#53f5ff0d','#5eeafda3',1.7)
      for(let j=0;j<8;j++){let a=j*tau/8;box(c,cos(a)*79-2,sin(a)*37-18,4,13,cyan)}
      for(let x of [-31,31]){post(c,x,-61,9,23,ink);box(c,x-6,-82,12,20,cyan);lamp(c,x,-85,cyan,3)}
    }
  }
  // A Swiss pennant and the tin hang above every fortress.
  post(c,-37,-52,1.9,56,'#473a2f')
  const w=sin(t*3)*2
  path(c,[-36,-108,-18,-106+w,-8,-108+w,-8,-90+w,-23,-89,-36,-91],red,'#742b24',1)
  line(c,[-25,-103,-25,-94],'#fff',3);line(c,[-30,-99,-20,-99],'#fff',3)
  const y=(m?-101:-85)+sin(t*2.5)*3
  glow(c,0,y,44,gold,.56);tin(c,0,y,1.12)
  star(c,13,y-10+sin(t*5)*3,4,'#fff6b8',4)
  if(l<3)lamp(c,-19,-11,gold,3.5)
  scars(c,b,31,t)
}
const gun=[null,null,5,4,6,7,10,11,13,9,20]
export function structure(c,b,t){
  const k=b.type,l=b.level||1,live=b.powered!==false,col=live?(l===4?cyan:l===3?gold:l===2?'#9ccbc7':steel):'#75564d'
  const peak=9+(l-1)*3
  shade(c,0,3,32,13)
  c.save()
  if(b.ready>0){c.globalAlpha*=.72;c.scale(1,max(.43,1-b.ready*.25))}
  plate(c,0,4,45,13,peak,'#405263',col,ink)
  for(let j=0;j<l;j++)box(c,-23+7*j,5,5,3,l===4?cyan:gold)
  if(l>1)for(let x of [-24,23])plate(c,x,2,7,5,peak+5,steel,col)
  if(l>2)for(let x of [-20,20])lamp(c,x,-peak,col,2)
  local(c,0,-peak,0)
  if(k===0||k===1){
    const wood=l===1,wall=wood?'#a46130':'#637b87'
    for(let x of [-22,20]){plate(c,x,0,12,10,32,wall,col);plate(c,x,-32,15,9,5,col,wood?'#deac69':light)}
    if(k===0){
      plate(c,0,-1,39,7,24,wall,wood?'#e0a458':light)
      for(let x=-15;x<=12;x+=7)line(c,[x,-20,x,2],wood?'#603822':'#33424e',2)
      if(wood)line(c,[-20,1,13,-20],'#eeaf61',4)
      else for(let y of [-19,-2])line(c,[-20,y,13,y],col,4)
    }else{
      plate(c,0,-28,45,8,7,steel,col)
      for(let x of [-14,-8,4,10])line(c,[x,-25,x,-9],light,3)
      for(let x of [-22,20])lamp(c,x,-18,cyan)
    }
    if(l===4)beam(c,-21,-36,20,-36,cyan)
  }else if(k<=10){
    if(k===6){
      post(c,0,0,8,38,ink)
      for(let j=0;j<5;j++)oval(c,0,-9-j*6,14-j,4,live?cyan:steel,ink)
      lamp(c,0,-42,live?cyan:steel,7)
      if(live)line(c,[-13,-16,-20*sin(t*8),-31,-7,-29,0,-43],'#d4ffff',2)
    }else if(k===10){
      for(let j=0;j<3;j++){local(c,j*13-13,-8-j%2*11,0,.6);weapon(c,20,l===4,t);c.restore()}
    }else turret(c,gun[k],l,b.angle||0,t,b.recoil)
  }else{
    switch(k){
      case 11:
        plate(c,0,0,41,14,28,'#44625c',light)
        for(let i=0;i<4;i++)box(c,-22,-16+i*5,14,4,ink)
        line(c,[0,-14,0,0],'#cefff4',5);line(c,[-7,-7,7,-7],'#cefff4',5)
        cog(c,0,-30,11,8,'#61bd9f',live?t:0);oval(c,0,-30,5,5,ink);break
      case 12:
        for(let x of [-11,11]){
          post(c,x,0,9,36,steel)
          for(let i=0;i<4;i++)box(c,x-7,-29+i*7,14,4,live?gold:ink)
          oval(c,x,-36,6,2,ink)
        }
        path(c,[-2,-32,7,-32,1,-22,9,-22,-5,-3,-2,-17,-8,-17],gold,ink);break
      case 13:
        post(c,0,-3,9,27,steel);oval(c,0,-30,16,16,ink,cyan,3)
        if(live){glow(c,0,-30,30,cyan);oval(c,0,-30,22+sin(t*4)*3,8,null,cyan,1.7,t*.4)}
        path(c,[-8,-34,0,-39,8,-34,6,-26,0,-21,-6,-26],cyan,ink);break
      case 14:
        plate(c,0,0,39,14,21,steel,light);box(c,-23,-11,29,16,ink)
        for(let j=0;j<5;j++)box(c,-21+j*5,-12,3,4,gold)
        local(c,0,-29+(live?sin(t*5)*3:0),0,1.1);drone(c,18,t,l===4);c.restore();break
      case 15:
        plate(c,0,0,35,13,19,'#9c5326','#d09045')
        for(let x of [-10,9]){cog(c,x,-20,12,8,light,live?t*x*.27:0);oval(c,x,-20,5,5,ink)}
        path(c,[-25,-40,25,-40,13,-27,-13,-27],gold,ink)
        for(let x of [-17,-7,3,13])line(c,[x,-38,x-4,-32],ink,3);break
      case 16:
        post(c,0,0,17,15,steel)
        for(let j=0;j<3;j++)oval(c,0,-32,21,8,null,j===0?gold:cyan,2,j*1.04+(live?t:0))
        lamp(c,0,-32,live?cyan:steel,5);break
      case 17:dish(c,live?t:0,live?cyan:steel);break
      case 18:station(c,b,t);break
    }
  }
  c.restore();c.restore()
  if(b.ready>0){
    for(let x of [-22,22])line(c,[x,4,x,-41],gold,3)
    line(c,[-22,-25,22,-1,22,-25,-22,-1],gold,2)
    txt(c,Math.ceil(b.ready)+' s',0,-42,12,'#fff',3)
  }else if(!live){
    oval(c,0,-49,9,9,ink,red,1.5);line(c,[-4,-53,4,-45],red,3);line(c,[4,-53,-4,-45],red,3)
  }
  scars(c,b,26,t)
}

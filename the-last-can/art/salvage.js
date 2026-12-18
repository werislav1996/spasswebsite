// Materialfarben und Silhouetten sind dieselben wie auf den Beutestücken.
// Der grosse Hufeisenmagnet bleibt auch im kleinsten Bausymbol sichtbar.
import {ink,steel,light,gold,cyan,red,tau,cos,sin,max,min,local,box,oval,path,line,grad,glow,plate,post,cog,star,lamp} from './paint.js'

const brass='#ffac4f',ice='#55c7ff',enamel='#f45046'
export function material(c,x,y,xp,size=1,turn=0){
  local(c,x,y,turn,size)
  if(xp){
    path(c,[-7,-2,0,-10,7,-2,0,9],ice,'#142c4a',1.4)
    path(c,[-6,-2,0,-9,-1,-2,0,7],'#ecffff')
    path(c,[0,-2,6,-2,0,8],'#2487d5')
    line(c,[-5,-2,5,-2],'#a9f5ff',.95)
  }else{
    cog(c,0,0,9,7,brass,0)
    oval(c,0,0,4,4,ink,'#ffdf89',1.4)
    oval(c,-4,-3,1.1,1.1,'#fff6c7')
  }
  c.restore()
}
function magnet(c,live){
  c.save();c.lineCap='butt'
  for(const [stroke,width,y] of [[ink,15,1],[live?'#943340':'#3d4851',11,2],[live?enamel:steel,10,0]]){
    c.beginPath();c.moveTo(-13,9+y);c.lineTo(-13,-3+y);c.arc(0,-3+y,13,Math.PI,tau)
    c.lineTo(13,9+y);c.strokeStyle=stroke;c.lineWidth=width;c.stroke()
  }
  c.beginPath();c.arc(0,-3,16,Math.PI+.16,1.83*Math.PI)
  c.strokeStyle=live?'#ffb98b':'#91a4b5';c.lineWidth=1.8;c.stroke();c.restore()
  for(const s of [-1,1]){
    const x=13*s
    box(c,x-6,4,12,10,grad(c,4,14,'#f3feff','#9cb7c8','#526d7f'),ink,1,1.5)
    line(c,[x-4,12,x+4,12],live?(s===1?ice:gold):steel,2.5)
    line(c,[x-3,6,x-3,9],'#fff',1.7)
  }
}
// Die Hakenhöhe dient gleichzeitig als Ziel der animierten Einzugsbahn.
export const intakeHeight=level=>36+3*((level||1)-1)
export function station(c,b,t){
  const level=b.level||1,on=b.powered!==false&&!(b.ready>0||b.disabled>0)
  const pulse=on?min(1,max(0,(b.recoil||0)/.32)):0
  const col=on?cyan:steel
  plate(c,0,-2,38,13,9,'#1a5963','#58949b','#1e3348')
  box(c,-18,-6,26,8,ink,light,1,1)
  for(let j=0;j<5;j++){
    let active=on&&((j+Math.floor(t*5))%5<2||pulse>.1)
    box(c,-16+j*5,-4,3,4,active?col:'#34566b',null,.6)
  }
  if(level>=2)for(const s of [-1,1]){
    const x=s*23
    line(c,[x,-9,x,-19,x*.66,-26],ink,8)
    line(c,[x,-9,x,-19,x*.66,-26],s>0?'#5994b8':'#b37347',5)
    oval(c,x,-14,4,4,steel,ink);oval(c,x,-14,1.6,1.6,on?(s>0?ice:brass):light)
  }
  if(level>=3)for(const s of [-1,1]){
    const x=s*27,tone=on?(s>0?ice:gold):steel
    post(c,x,-5,5,25,'#294358',light)
    for(let i=0;i<4;i++)box(c,x-4,-27+i*5,8,3,tone,ink,.8,.7)
    lamp(c,x,-31,tone,2.4)
  }
  if(level===4){
    for(let s of [-1,1]){
      line(c,[s*27,-30,s*22,-42,s*14,-46],ink,5)
      line(c,[s*27,-30,s*22,-42,s*14,-46],col,2.3)
    }
    oval(c,0,-48,16,4,ink,col,1.8)
    if(on)for(let j=0;j<3;j++){
      const a=t*2.3+j*tau/3
      oval(c,cos(a)*16,-48+sin(a)*4,2.4,2.4,'#f3ffff')
    }
  }
  const y=-30+(on?sin(t*3)*1.3:4)-pulse*3
  local(c,0,y,0)
  if(pulse>0){
    glow(c,0,8,28,cyan,pulse*.45)
    oval(c,0,13,10+pulse*22,4+pulse*8,null,'#a2fff6',1.8)
  }
  magnet(c,on)
  if(on){
    if(level>1)line(c,[-6,-14,-2,-11,3,-14,6,-11],'#fff1b7',1.65)
    const turn=t*2.1
    material(c,-4,7+sin(turn)*2-pulse*7,false,.65,turn*.35)
    material(c,5,3+cos(turn)*2-pulse*6,true,.6)
    if(pulse>0)for(let s of [-1,1])line(c,[14*s,15,8*s,19,10*s,11,5*s,8],s>0?ice:gold,1.6)
  }
  c.restore()
}
// Gemeinsame Farben für die sechs Beutevorteile.
export function materialBadge(c,k,t){
  const blue=k===45||k===84,edge=k===16?red:blue?ice:brass
  cog(c,0,0,26,10,ink,0,edge)
  oval(c,0,0,20,20,grad(c,-19,18,'#465b6a','#172c40'),steel,1.5)
  if(k===16){
    local(c,0,-1,.42,.81);magnet(c,true);c.restore()
    material(c,-3,12,false,.66,t*.6)
  }else if(k===44){
    path(c,[-16,-5,16,-5,7,5,7,12,-6,12,-6,5],steel,ink,1.6)
    line(c,[-15,-5,15,-5],light,2.5)
    for(let i of [-1,1])material(c,i*7,-8,false,.82,i*t*.4)
    line(c,[-3,4,0,7,3,4],gold,2.4)
  }else if(k===45){
    for(let j of [-1,1]){
      path(c,[0,2,8*j,0,15*j,1,15*j,12,8*j,11,0,14],light,ink)
      line(c,[j*4,6,j*11,5],steel,1.3)
    }
    material(c,0,-7+sin(t*3),true,1.1)
  }else if(k===50){
    oval(c,-1,1,14,15,'#b66720',ink,1.4)
    oval(c,0,-1,14,14,grad(c,-15,12,'#fff395',gold,'#dc6c21'),'#9f5624',1.3)
    oval(c,0,-1,11,11,null,'#fff095',1)
    path(c,[-8,-5,-3,-2,0,-3,3,-2,8,-5,7,4,0,8,-7,4],ink)
    path(c,[-3,1,3,1,0,4],'#ffd470')
    star(c,11,-10+sin(t*3),5,'#fffbe0',4)
  }else if(k===84){
    local(c,0,-1,.54,.92)
    box(c,-12,-9,24,18,'#a45a32',ink)
    for(let j=-8;j<=8;j+=4)oval(c,j,0,3.5,11,'#cb7037','#ffcd6c',1.5)
    for(const s of [-1,1])box(c,13*s-2,-12,4,24,light,ink)
    c.restore()
    path(c,[0,-14,10,-14,3,-2,10,-2,-6,16,-2,4,-10,4],'#bcffff',ink,1.2)
  }else if(k===85){
    material(c,-5,-1,false,1.34,.2+t*.4)
    material(c,7,6,false,.82,-t*.6)
    oval(c,10,-9,8,8,'#20494e',ink)
    line(c,[6,-9,14,-9],'#91ffd0',3);line(c,[10,-13,10,-5],'#91ffd0',3)
  }
}

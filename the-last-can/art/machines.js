import {ink,steel,light,gold,cyan,red,tau,cos,sin,abs,max,min,floor,Y,local,box,oval,path,line,txt,grad,glow,shade,plate,post,cog,star,beam,lamp,canvas} from './paint.js'
import {weapon,drone} from './actors.js'

const enamel=['#f17d43','#fd5551','#ffcb49','#9c9c93','#63c0e4','#f29848','#ff5038','#f8ad44','#c45439','#c8a05f','#55c28a','#db779f','#b6d348','#82d5fd','#f6d45b','#a780d7','#dc7252','#e8a265','#bb6e99','#7b72ed','#8b9b5a','#61c4d7','#9c61e6','#f44768']
const hull=['#da7c37','#dcd5bc','#b27b45','#956de8','#80ceeb','#778256','#be539e','#627bea','#bea083','#de5334']
function optic(c,x,y,col,r=3){
  oval(c,x,y,r+2,r+2,ink,steel,.8);oval(c,x,y,r,r,col);oval(c,x-r*.2,y-r*.3,r*.44,r*.43,'#fffece')
}
function leg(c,x,y,u,v,col){
  line(c,[x,y,(x+u)*.5,y-5,u,v],ink,5);line(c,[x,y,(x+u)*.5,y-5,u,v],col,2.5)
  oval(c,u,v,3.2,2.3,steel,ink,1)
}
function tread(c,x,y,r,col){
  box(c,x-r,y-r*.4,r*2,r*.84,ink,ink,r*.4)
  for(let i=-2;i<=2;i++){oval(c,x+i*r*.35,y,r*.15,r*.2,steel,col,1)}
  for(let i=-3;i<=3;i++)line(c,[x+i*r*.28,y-r*.4,x+i*r*.28+2,y-r*.24],light,1)
}
function shell(c,x,y,r,col){
  path(c,[x-r,y-r*.16,x-r*.7,y-r*.66,x+r*.3,y-r*.8,x+r,y-r*.2,x+r*.86,y+r*.54,x-r*.54,y+r*.62,x-r,y+r*.32],grad(c,y-r*.8,y+r*.6,light,col,col,'#364457'),ink,1.8)
  line(c,[x-r*.84,y-r*.2,x-r*.5,y-r*.53,x+r*.4,y-r*.6],'#fff4b470',1.5)
  box(c,x-r*.52,y-r*.23,r*1.35,r*.54,ink,ink,r*.18)
}
function bolt(c,x,y,r,col){
  path(c,[x-1,y-r,x+r*.5,y-r,x+2,y-1,x+r*.65,y-1,x-r*.45,y+r,x-1,y+1,x-r*.5,y+1],col,ink,.9)
}
function unit(c,k,t){
  const col=enamel[k],step=sin(t),hop=abs(step)*2.1
  if(k===7){
    local(c,0,-21+step*3,0,1.15);drone(c,18,t);box(c,-10,-9,20,4,col,ink);optic(c,0,-1,red,3.5);c.restore();return
  }
  if(k===2||k===18||k===12||k===9){
    for(let j=0;j<3;j++)for(let a of [-1,1])leg(c,a*6,-9,a*(13+j*3),-1-j*2-sin(t+j*2)*3,col)
    if(k===18){
      oval(c,-4,-19,15,15,'#5a3d60',ink)
      for(let j=0;j<6;j++)oval(c,-6+cos(j)*9,-19+sin(j)*8,5,6,j%2?col:'#e79273',ink)
    }
    if(k===12){
      for(let i=0;i<3;i++)oval(c,-10+i*5,-15-i*4,8,8,'#608143',ink)
      for(let i=0;i<4;i++)oval(c,-6+cos(i)*5,-20+sin(i)*6,3,3,'#c6f144','#486538',1)
    }
    shell(c,1,-11-hop,13,col);optic(c,5,-11-hop,red)
    if(k===9){
      path(c,[6,-14,7,-4,25,-9],light,ink)
      for(let i=0;i<3;i++)line(c,[8+i*4,-13+i,9+i*4,-5-i],ink,1.4)
    }
    return
  }
  if(k===20||k===8||k===17){
    tread(c,-2,-5,18,col);tread(c,2,-12,18,col)
    plate(c,0,-10,29,7,9,col,light);shell(c,0,-23+step,13,col)
    if(k===17){
      path(c,[10,-29,20,-31,24,-8,11,-7],steel,ink,2)
      for(let j=0;j<3;j++)path(c,[18,-26+j*7,27,-23+j*7,19,-20+j*7],light,ink,1)
    }else{
      local(c,4,-22,k===8?-.76:-.16,.74);weapon(c,k===8?9:7,false,t);c.restore()
      if(k===20)box(c,-8,-36,10,5,steel,ink)
    }
    optic(c,-3,-21+step,red,2.6)
    return
  }
  const swift=k===1||k===15||k===23,heavy=k===3||k===4
  for(let a of [-1,1]){
    const x=a*(7+step*(swift?7:4)),y=-2-max(0,a*step*4)
    line(c,[a*5,-15,x-3,-10,x,y],ink,7)
    line(c,[a*5,-15,x-3,-10,x,y],steel,3)
    box(c,x-4,y-3,10,6,heavy?col:steel,ink,2)
  }
  local(c,0,-hop,swift?.23:0)
  if(heavy)plate(c,0,-11,25,7,15,'#4c6573',light)
  else box(c,-8,-25,16,15,steel,ink)
  for(let a of [-1,1]){
    let x=a*(12-step*3),y=-12-a*step*3
    line(c,[a*8,-20,x,y],ink,6)
    oval(c,x,y,heavy?6:4,heavy?6:4,col,ink)
    if(k===23||k===15)path(c,[x-2,y,x+1,y-3,x+12,y-9,x+7,y+2],light,ink)
  }
  if(k===0||k===11||k===21){line(c,[-6,-30,-9,-41],ink,2);optic(c,-9,-41,k===0?gold:cyan,1.6)}
  if(k===1)for(let y of [-31,-24])path(c,[-7,y,-23,y-6,-15,y+3,-8,y+5],red,ink)
  if(k===3||k===23)for(let a of [-1,1])path(c,[a*7,-24,a*16,-38,a*17,-23],col,ink)
  if(k===11||k===21)oval(c,0,-28,18,17,null,col,3)
  if(k===6){
    oval(c,0,-23,14,14,'#632e2b',ink)
    line(c,[-3,-35,1,-40,7,-40],ink,3);star(c,8,-41,6,gold)
  }else if(k===14||k===22){
    for(let a of [-1,1]){post(c,12*a,-18,4,19,col);optic(c,12*a,-39,col,3)}
    line(c,[-12,-40,0,-35,5,-43,12,-39],cyan,2)
  }else if(k===19)for(let j=0;j<2;j++)oval(c,0,-23+j*8,20,6,null,col,2,step*.4)
  if(k===13)for(let j=-1;j<=1;j++)path(c,[j*10-5,-23,j*12,-42+j*2,j*10+5,-28],'#bbf1ff',steel)
  const y=-26+(swift?3:0)
  shell(c,1,y,heavy?15:12,col)
  if(k===10){box(c,-8,-40,18,7,'#edfcfa',ink);line(c,[1,-42,1,-32],red,3.5);line(c,[-3,-37,5,-37],red,3.5)}
  if(k===16){box(c,-8,-37,21,6,ink);optic(c,10,-34,red,2)}
  if(k===6||k===22)bolt(c,1,-17,7,k===6?gold:cyan)
  optic(c,5,y,k===10?cyan:k===15?'#f6a7ff':red,3.2)
  if(k===5||k===13||k===16){
    local(c,3,-14,-.05,.58);weapon(c,k===16?4:k===5?1:13);c.restore()
  }
  if(k===11)for(let i=0;i<3;i++)line(c,[-6+i*5,-12,-6+i*5,-21+i*2],col,2)
  if(k===21)path(c,[-8,-19,0,-22,8,-19,6,-12,0,-8,-6,-12],cyan,ink)
  c.restore()
}
// The walking atlas has a hard cap of 24 × 6 frames. Per-instance overlays
// (jamming, freeze, targeting, elite insignia) never create atlas variants.
const frames=new Map()
function atlas(k,i){
  const key=k*6+i
  if(!frames.has(key)){
    const el=canvas(160,146),g=el.getContext('2d')
    g.scale(2,2);g.translate(36,61);g.lineJoin='round';g.lineCap='round'
    unit(g,k,i*tau/6);frames.set(key,el)
  }
  return frames.get(key)
}
function crown(c,x,y){
  path(c,[x-14,y+4,x-18,y-11,x-6,y-4,x,y-16,x+6,y-4,x+18,y-11,x+14,y+4],gold,ink,2)
  line(c,[x-13,y,x+13,y],'#fff5be',2);optic(c,x,y-4,red,2)
}
function claw(c,x,y,a,col,saw,t){
  local(c,x,y,a)
  box(c,-10,-6,22,15,steel,ink)
  if(saw){cog(c,13,0,17,15,light,t*11);oval(c,13,0,9,9,ink,col,3);optic(c,13,0,col)}
  else for(let k of [-1,1])path(c,[2,k*3,13,k*4,26,k*2,17,k*13,1,k*10],col,ink)
  c.restore()
}
function boss(c,k,t,phase){
  const col=hull[k],beat=sin(t*5),rage=phase>=2,fire=phase>=3
  const floorUnit=k===1||k===2||k===5
  if(k===1){
    for(let a of [-1,1]){cog(c,38*a,-11,19,10,steel,t*5*a);oval(c,38*a,-11,8,8,red,ink)}
    post(c,0,-3,43,23,col)
    oval(c,0,-24,43,23,grad(c,-46,-2,'#fff6ce','#afb4b4'),ink,2)
    oval(c,1,-28,30,14,ink,steel,2)
    for(let i=0;i<3;i++)oval(c,2,-27,7+i*7,2+i*3,null,rage?red:cyan,1.5,t+i*.4)
    box(c,-29,-14,58,11,ink);for(let j=0;j<8;j++)line(c,[-23+j*6,-12,-24+j*6,-5],light,2)
    optic(c,0,-36,red,5)
    return
  }
  if(k===3||k===6){
    local(c,0,-14+beat*3,0)
    for(let a of [-1,1]){
      local(c,0,0,0,a,1)
      path(c,[8,-47,46,-63+beat*6,67,-41,50,-26,19,-19],grad(c,-62,-24,light,col,ink),ink,2)
      for(let j=0;j<3;j++)line(c,[29+j*9,-42,38+j*8,-51],rage?red:cyan,2)
      if(k===3){post(c,49,-19,12,24,steel);optic(c,49,-28,rage?red:cyan,5)}
      else{oval(c,32,-30+beat*6,12,24,'#c85d8d',ink,2,.55);for(let j=0;j<3;j++)oval(c,32+j*4,-24-j*6,5,6,'#e6ab76',ink)}
      c.restore()
    }
  }
  if(k===5||k===2){
    for(let a of [-1,1])tread(c,a*11,-13,36,col)
    plate(c,0,-22,65,19,18,col,light)
    if(k===2){
      path(c,[16,-43,18,-6,73,-17],'#99a4aa',ink,2)
      for(let j=0;j<6;j++)line(c,[20+j*7,-40+j*3,27+j*7,-7-j],ink,3)
    }else{
      local(c,5,-42,sin(t)*.45,1.45);weapon(c,7,rage,t);c.restore()
      for(let x of [-30,-19]){post(c,x,-39,5,17,steel);lamp(c,x,-57,red,2.6)}
    }
  }else if(k!==3&&k!==6){
    for(let j=0;j<(k===8?3:1);j++)for(let a of [-1,1]){
      const x=a*(27+j*14+cos(t*4+j)*4),y=-7-j*4+beat*a*4
      line(c,[a*14,-31,x,-35-j*6,x+a*4,y],ink,14)
      line(c,[a*14,-31,x,-35-j*6,x+a*4,y],steel,9)
      oval(c,x,-35-j*6,7,7,col,ink)
      plate(c,x+a*4,y,19,8,10,col,light)
    }
  }
  local(c,0,(floorUnit?0:beat*2),0)
  if(k===4||k===7||k===9||k===0){
    for(let a of [-1,1]){
      const x=41*a,y=-32+sin(t*4+a)*9
      line(c,[a*17,-49,46*a,-54,x,y],ink,16)
      line(c,[a*17,-49,46*a,-54,x,y],steel,11)
      oval(c,43*a,-52,10,10,col,ink)
      if(k===7){
        post(c,x,-26,8,44,'#47669c')
        for(let i=0;i<4;i++)oval(c,x,-39-i*7,13,4,cyan,ink)
        lamp(c,x,-72,cyan,6)
      }else if(k===4){
        for(let j=0;j<3;j++)path(c,[x-12+j*8,y+5,x-10+j*8,y-24-j*6,x-1+j*8,y+7],'#c6ffff',steel)
      }else claw(c,x,y,a===1?.34:2.87,col,k===9&&fire,t)
    }
  }
  const cy=floorUnit?-40:-42
  shell(c,0,cy,33,col)
  // Armour breaks and propulsion hardware identify a boss at a glance.
  if(k===0){
    for(let side of [-1,1]){
      local(c,side*42,-53,.33*side)
      cog(c,0,0,13,8,'#a65c2a',t*.37*side)
      oval(c,0,0,7,7,steel,ink);line(c,[-3,0,3,0],ink,2)
      c.restore()
    }
    box(c,-16,-28,35,13,'#825233',ink,3)
    for(let i=0;i<5;i++)line(c,[-12+i*6,-25,-12+i*6,-18],ink,3)
  }
  if(k===2){
    path(c,[-34,-46,-28,-68,4,-81,27,-64,32,-46],grad(c,-79,-46,'#f7cd67','#a37138','#673623'),ink,2)
    for(let j=0;j<5;j++)line(c,[-21+j*10,-62,-16+j*10,-49],ink,4)
    box(c,-36,-50,72,7,gold,ink)
    lamp(c,0,-67,'#ffe4b6',5)
  }
  if(k===3){
    oval(c,0,-61,23,15,grad(c,-76,-46,'#c4f5ff','#7161ce','#473660'),ink)
    oval(c,-8,-69,9,3,'#ffffff9a',null,0,-.31)
    for(let j=0;j<5;j++)lamp(c,j*9-18,-23,j%2?cyan:'#ee9cff',2)
  }
  if(k===5){
    for(let j=0;j<3;j++)box(c,-14+j*10,-64,6,12,'#46352c',ink)
    local(c,8,-53,-.38+sin(t)*.32,1.05);weapon(c,4,rage,t);c.restore()
    star(c,-12,-56,6,gold)
  }
  if(k===6){
    for(let a of [-1,1])for(let j=0;j<3;j++){
      let x=(19+j*9)*a,y=-20+sin(t*5+j)*5
      line(c,[x,-28,x+a*6,y,x+a*2,y+14],ink,5)
      line(c,[x,-28,x+a*6,y,x+a*2,y+14],col,2)
    }
    for(let a of [-1,1])path(c,[a*13,-52,a*24,-65,a*20,-45,a*8,-41],'#ff8e95',ink)
  }
  if(k===8||k===9){
    for(let a of [-1,1]){
      line(c,[a*15,-58,a*25,-62,a*31,-55],light,2)
      for(let j=0;j<3;j++)box(c,a*(14+j*4)-2,-54,3,6,ink,ink,.5,.3)
    }
  }
  if(k===4)for(let i=0;i<4;i++)line(c,[-18+9*i,-25,-15+9*i,-14],cyan,3)
  if(k===7){glow(c,0,-41,35,cyan,.34);oval(c,0,-39,20,32,null,cyan,1.7,sin(t))}
  optic(c,5,cy,rage?red:gold,7)
  for(let a of [-1,1]){
    plate(c,24*a,cy+16,10,4,21,rage?'#653436':steel,light)
    for(let j=0;j<3;j++)box(c,24*a-6,cy+j*5,6,2,ink)
  }
  if(k===0||k===6)crown(c,0,-68)
  if(k===4)for(let i=-2;i<=2;i++)path(c,[i*10-6,-58,i*14,-86+abs(i)*7,i*10+6,-58],'#d0f6ff','#568db7')
  if(k===7){line(c,[-41,-72,-22,-82,-14,-71,3,-79,12,-65,41,-72],cyan,3);bolt(c,0,-60,13,gold)}
  if(k===8){cog(c,0,-62,17,8,'#806155',t);optic(c,0,-62,gold,8)}
  if(k===9){
    for(let a of [-1,1]){
      path(c,[a*(rage?16:1),-18,a*31,-31,a*25,-6,a*(rage?17:1),-2],rage?'#4c3e3c':'#dc5b31',ink,2)
      line(c,[a*15,-22,a*22,-15],gold,3)
    }
    if(rage){cog(c,0,-16,14,9,steel,t*3);lamp(c,0,-16,fire?gold:red,fire?10:7)}
    else txt(c,'9000',0,-15,11,'#fff',2)
    for(let i=-1;i<=1;i++){post(c,14*i,-61,5,13,ink);lamp(c,14*i,-74,red,3)}
  }
  if(phase>1)line(c,[-22,-57,-15,-51,-19,-46,-10,-38],ink,3)
  c.restore()
  if(k===3||k===6)c.restore()
}
// Kante und Einschlag teilen die Flughöhe. Erst den Winkel in der
// Kartenebene wählen, danach die Y-Achse verkürzen, unabhängig vom Spiegelbild.
function recoil(f){
  const p=f.life/f.maxLife
  return sin((1-p)*tau+.55)*p
}
function guard(c,x,y,r,a,hit,compact,flash){
  const plate=hit?.kind==='plate',kick=plate?recoil(hit):0
  const d=min(8,r*.38)*kick,dx=cos(a)*d,dy=sin(a)*d*Y
  const left=a-1.04,right=a+1.04,lit=plate&&flash&&hit.life>hit.maxLife*.52
  // Das untere Scharnier bleibt am Chassis. Nur die obere Kante federt.
  const px=x-dx,py=y-20-dy
  c.beginPath()
  c.ellipse(px,py,r,r*Y,0,left,right)
  if(!compact){
    c.ellipse(x,y-10,r*.81,r*.81*Y,0,right,left,true)
    c.closePath()
    c.fillStyle=lit?'#75faffbf':'#226c9ace';c.fill()
  }
  c.strokeStyle=ink;c.lineWidth=compact?5:2.4;c.stroke()
  if(!compact){
    c.beginPath();c.ellipse(px,py,r,r*Y,0,left,right)
    c.strokeStyle=ink;c.lineWidth=5.5;c.stroke()
  }
  c.strokeStyle=lit?'#ffffff':cyan;c.lineWidth=2.7;c.stroke()
  if(!compact){
    const u=cos(a),v=sin(a),mx=px+u*r,my=py+v*r*Y
    path(c,[mx-v*4,my+u*4*Y,mx+u*4,my+v*4*Y,mx+v*4,my-u*4*Y,mx-u*2,my-v*2*Y],'#e9fffd',ink,1.2)
    for(const edge of [left,right])oval(c,px+cos(edge)*r,py+sin(edge)*r*Y,2.2,2.2,light,ink,1.1)
  }
}
export function machine(c,e,t,settings={},low=false,hit){
  const big=e.boss!=null,hidden=e.hidden&&!e.windup
  const r=e.r||(big?42:14),col=e.golden?gold:big?hull[e.boss]:enamel[e.type]
  if(e.underground){
    oval(c,0,0,r*1.1,r*.62,'#634d3657','#ffe5a6',2)
    for(let i=0;i<5;i++)line(c,[0,0,cos(i*5)*r*.6,sin(i*5)*r*.4,cos(i*5+.2)*r,sin(i*5+.2)*r*.8],'#5d4331',2)
    return
  }
  const q=t+(e.id||0)*.37
  if(!low)shade(c,0,0,r*1.16,r*.49)
  else oval(c,0,0,r,r*.45,'#0e1a284b')
  c.save()
  if(hidden)c.globalAlpha*=.23
  const sc=big?r/42:min(1.38,r/14)
  const a=e.angle||0
  const jolt=hit?.kind==='hit'?recoil(hit):0
  const dx=jolt*cos(hit?.angle||0),dy=jolt*sin(hit?.angle||0)
  local(c,-dx*3,-dy*4*Y,(e.windup>0?-.09:0)-dx*.145,(cos(a)<0?-1:1)*sc,sc)
  if(e.part==='leg'){leg(c,0,-28,12,-1,gold);cog(c,0,-22,11,6,steel,q);optic(c,0,-22,red)}
  else if(e.part==='wing'){drone(c,19,q,true)}
  else if(big){
    boss(c,e.boss,q,e.phase||1)
    if(e.overheat>0){glow(c,0,-26,46,red,.5);star(c,0,-19,10+sin(q*12)*2,'#fff7a1',6)}
  }
  else c.drawImage(atlas(e.type,e.freeze>0?0:floor(q*9)%6),-36,-61,80,73)
  c.restore()
  if(e.bounty===6)glow(c,0,-18,36,gold,.5)
  if(e.shield>0||e.freeze>0)oval(c,0,-r*1.28,r*1.36,r*1.53,e.freeze>0?'#96e7ff8c':'#60cbff27',cyan,1.6)
  if(e.front>0)guard(c,0,0,r,a,hit,low,settings.flash!==false)
  if(!hit&&e.flash>0&&settings.flash!==false)star(c,0,-r,12,'#fffbe2',6)
  if(e.elite||e.bounty)crown(c,0,-r*3.3)
  if(e.burn>0||e.poison>0||e.slow>0)for(let j=0;j<3;j++)oval(c,cos(q*7+j*2)*r,-r*(1+j*.43),3,4,e.burn>0?red:e.poison>0?'#befc51':'#b7e4ff',ink,.7)
  if(e.marked>0){
    line(c,[-6,-r*3.65,0,-r*3.65+6,6,-r*3.65],gold,3)
    oval(c,0,-r*1.6,r*.7,r*.7,null,gold,1.3)
  }
  if(e.windup>0){oval(c,0,-r*3.25,8,8,red,ink);txt(c,'!',0,-r*3.25,14,'#fff',1)}
  if(e.max&&e.hp<e.max&&(!low||big||e.elite)){
    box(c,-r,4,r*2,4,ink);box(c,-r+1,5,max(0,(r*2-2)*e.hp/e.max),2,e.elite?gold:red)
  }
  c.restore()
}

// Distant or densely packed regulars take one untransformed sprite blit.
// Mirrored frames have the same feet anchor; armour and warnings are drawn on
// top, so this cache only depends on 24 silhouettes and two facing directions.
const compactRows=[]
const tile=74,base=57
function compactSheet(k){
  if(compactRows[k])return compactRows[k]
  const row=canvas(tile*6,tile*2),g=row.getContext('2d')
  g.lineJoin='round';g.lineCap='round'
  for(let i=0;i<6;i++){
    local(g,tile*i+tile/2,base,0)
    oval(g,0,0,14,6,'#0c19296b')
    unit(g,k,i*tau/6)
    g.restore()
  }
  g.setTransform(-1,0,0,1,row.width,tile)
  // Mirror the whole strip once and reverse the frame address when looking left.
  g.drawImage(row,0,0,row.width,tile,0,0,row.width,tile)
  compactRows[k]=row
  return row
}
let emblems
function marks(){
  if(emblems)return emblems
  emblems=canvas(144,24)
  const g=emblems.getContext('2d')
  g.lineJoin='round';g.lineCap='round'
  oval(g,12,12,9,9,red,ink,2);txt(g,'!',12,12,15,'white')
  path(g,[29,5,36,3,43,5,42,15,36,21,30,15],cyan,ink,2)
  line(g,[54,8,60,14,66,8],ink,6);line(g,[54,8,60,14,66,8],gold,3)
  star(g,84,12,11,'#fff6ab',6)
  star(g,108,12,11,'#95f6ff',6)
  path(g,[122,9,127,13,132,4,137,13,142,9,140,19,124,19],gold,ink)
  return emblems
}
export function blitMachine(c,e,t,flash,elevation=0,hit){
  const r=e.r,x=e.x,y=e.y*Y-elevation
  const frame=e.freeze>0?0:floor((t+e.id*.37)*9)%6
  const sc=tile*min(1.38,r/14)
  const hidden=e.hidden&&!e.windup
  if(hidden)c.globalAlpha=.23
  const left=cos(e.angle)<0
  const shift=hit?.kind==='hit'?recoil(hit)*4:0
  const tx=shift?x-cos(hit.angle||0)*shift:x,ty=shift?y-sin(hit.angle||0)*shift*Y:y
  c.drawImage(compactSheet(e.type),tile*(left?5-frame:frame),left?tile:0,tile,tile,tx-sc*.5,ty-sc*base/tile,sc,sc)
  if(hidden){c.globalAlpha=1;return}
  if(e.front>0)guard(c,x,y,r,e.angle,hit,true,flash)
  const y0=y-r*2.67
  if(e.windup>0)c.drawImage(marks(),0,0,24,24,x-8,y0-9,16,16)
  else if(e.elite)c.drawImage(marks(),120,0,24,24,x-10,y0-9,20,20)
  else if(e.marked>0)c.drawImage(marks(),48,0,24,24,x-8,y0-5,16,16)
  if(e.freeze>0)c.drawImage(marks(),96,0,24,24,x-10,y-r*1.75,20,20)
  else if(!hit&&e.flash>0&&flash)c.drawImage(marks(),72,0,24,24,x-8,y-r*1.75,16,16)
  else if(e.shield>0)c.drawImage(marks(),24,0,24,24,x+r*.17,y-r*.88,13,13)
  if(e.burn>0||e.poison>0||e.slow>0){
    c.fillStyle=e.burn>0?red:e.poison>0?'#bdfa51':'#b8e4ff'
    c.fillRect(x-4,y-3,8,3)
  }
}

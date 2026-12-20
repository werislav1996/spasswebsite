import {heightAt} from '../maps.js'
import {climate} from '../climate.js'
import {ink,steel,light,gold,cyan,red,tau,cos,sin,abs,max,min,floor,Y,local,box,oval,path,line,txt,grad,glow,shade,plate,post,cog,star,beam,lamp,canvas} from './paint.js'
import {weapon} from './actors.js'
import {tin} from './fort.js'
import {material,intakeHeight} from './salvage.js'
import {machine} from './machines.js'
export function drop(c,d,t,low,map=0){
  const col=({scrap:'#ff9d3c',gold:'#ffda57',xp:'#63caff',crate:'#ffbe49'})[d.kind]||gold
  const z=1+min(.68,(d.value||0)*.019)
  local(c,d.x,d.y*Y-heightAt(map,d.x,d.y),0,z)
  oval(c,0,0,7,3,'#13233359')
  c.translate(0,-7+sin(t*3+d.x)*2)
  if(!low)glow(c,0,0,15,col,.4)
  if(d.kind==='xp'||d.kind==='scrap'){
    material(c,0,0,d.kind==='xp',.92)
  }else if(d.kind==='crate'){
    plate(c,0,4,24,9,20,'#976338',gold);line(c,[-15,-11,-15,7,5,-11,5,7],gold,2)
    star(c,0,-24,6,gold);glow(c,0,-7,35,gold,.34)
  }else tin(c,0,0,.74)
  c.restore()
}
// Combine matching attack footprints at identical coordinates without
// dropping the active area or the first pending impact. Projectile and boss
// trajectories always retain their actual position and length.
const warningsByPlace=new Map()
let melee
function meleeSheet(){
  if(melee)return melee
  melee=canvas(56*9,42)
  const g=melee.getContext('2d')
  for(let j=0;j<9;j++){
    oval(g,28+j*56,21,23,23*Y,j===8?'#ff583e87':'#ff624839',red,2)
    if(j<8)oval(g,28+j*56,21,23*(j+1)/8,23*Y*(j+1)/8,null,'#ffe4b0',1.4)
  }
  return melee
}
export function crowdWarnings(c,s,t){
  warningsByPlace.clear()
  for(const h of s.hazards){
    if(h.projectile)continue
    if(h.kind==='Hieb'&&h.r===23){
      const i=h.active?8:min(7,max(0,floor(8-8*h.time/h.maxTime)))
      c.drawImage(meleeSheet(),i*56,0,56,42,h.x-28,h.y*Y-heightAt(s.map,h.x,h.y)-21,56,42)
    }else if(h.kind==='Spur'&&h.x2!=null){
      line(c,[h.x,h.y*Y-heightAt(s.map,h.x,h.y),h.x2,h.y2*Y-heightAt(s.map,h.x2,h.y2)],'#ff7243a3',1.7)
    }else if(h.x2!=null)warning(c,h,t,true,s.map)
    else{
      const key=h.kind+'|'+h.r+'|'+h.x+'|'+h.y+'|'+h.active
      const old=warningsByPlace.get(key)
      if(!old||h.time<old.time)warningsByPlace.set(key,h)
    }
  }
  for(const h of warningsByPlace.values())warning(c,h,t,true,s.map)
  warningsByPlace.clear()
}
export function warning(c,h,t,compact=false,map=0){
  const col=h.color||red,r=h.r||20,active=h.active,u=active?1:1-h.time/h.maxTime
  const z=heightAt(map,h.x,h.y)
  local(c,h.x,h.y*Y-z,0,1,Y)
  if(h.x2!=null){
    let x=h.x2-h.x,y=h.y2-h.y+(z-heightAt(map,h.x2,h.y2))/Y
    c.globalAlpha=compact?(active?.3:.16):active?.49:.27
    line(c,[0,0,x,y],col,2*r)
    c.globalAlpha=.95;c.setLineDash(active||compact?[]:[13,9]);line(c,[0,0,x,y],active?'#fffcbd':red,compact?2.3:3+u*3)
    c.setLineDash([]);c.globalAlpha=.9
    line(c,[0,0,x*u,y*u],'#ffead0',2.5)
  }else{
    c.globalAlpha=active?.49:.2
    oval(c,0,0,r,r,col)
    c.globalAlpha=.9;c.setLineDash(active||compact?[]:[12,6])
    oval(c,0,0,r,r,null,col,3)
    c.setLineDash([])
    if(!active){
      oval(c,0,0,u*r,u*r,null,'#fff7ce',2.5)
      line(c,[-r*.5,0,r*.5,0],col,2);line(c,[0,-r*.5,0,r*.5],col,2)
    }
    if(r>42&&(!compact||h.terrain||r>90)){
      c.scale(1,1/Y);txt(c,active?h.kind:'!  '+h.kind,0,-r*.46,14,'#fff7d6',3)
    }
  }
  c.restore()
}
export function isField(a){return a.kind==='fire'||a.kind==='orbital'||a.kind==='gravity'||a.kind==='quake'||a.kind==='gas'}
export function shot(c,a,t,low,map=0){
  let col=a.color||gold,r=a.r||4,k=a.kind
  local(c,a.x,a.y*Y-heightAt(map,a.x,a.y),0)
  if(isField(a)){
    const u=a.life/a.maxLife
    c.globalAlpha=.18
    oval(c,0,0,r,r*Y,col)
    c.globalAlpha=.7
    oval(c,0,0,r,r*Y,null,col,2)
    if(k==='orbital'){
      for(let j of [-1,1]){
        line(c,[j*r,0,j*r*.48,0],col,3);line(c,[0,j*r*Y,0,j*r*Y*.48],col,3)
      }
      oval(c,0,0,r*u,r*Y*u,null,'#fff',2)
    }else if(k==='gravity'||k==='quake'){
      for(let j=0;j<4;j++){
        let z=(u*3+j/4)%1;oval(c,0,0,r*z,r*Y*z,null,col,2.5)
      }
      if(k==='gravity')oval(c,0,0,r*.3,r*.2,ink,col,3)
    }else for(let j=0;j<(low?4:11);j++){
      let x=cos(j*5)*r*.78,y=sin(j*5)*r*.5,z=(t+j*.16)%1
      if(k==='fire')path(c,[x-8,y,x,y-20*z-7,x+9,y],j%2?gold:red)
      else if(a.type===13)star(c,x,y,6+z*5,'#dffaff',6)
      else oval(c,x,y-17*z,6+7*z,6+7*z,'#a0f16960',col,1.2)
    }
  }else{
    if(a.z>0)oval(c,0,0,6,4,'#0006')
    c.translate(0,-(a.z||0)-(k==='mine'?3:a.projectile?10:19))
    c.rotate(k==='boomerang'||k==='saw'?t*13:Math.atan2((a.vy??sin(a.angle||0))*Y,a.vx??cos(a.angle||0)))
    if(a.projectile){
      line(c,[-17,0,0,0],red,4);oval(c,0,0,r+1,r+1,col,ink);oval(c,0,0,r*.5,r*.5,'#fff')
    }else if(k==='mine'){c.scale(.58,.58);weapon(c,20,a.evolved,t)}
    else if(k==='boomerang'||k==='saw'){c.scale(.79,.79);weapon(c,a.type,a.evolved,t)}
    else if(k==='rocket'){
      path(c,[-8,-4,3,-4,12,0,3,4,-8,4],light,ink)
      path(c,[-7,-4,-24,0,-7,4],gold,red);line(c,[3,-3,3,3],red,3)
    }else if(k==='grenade'||k==='mortar'||k==='vial'){
      oval(c,0,0,7,8,k==='vial'?col:steel,ink);box(c,-3,-10,6,5,col,ink);line(c,[-4,-2,4,-2],col,2)
    }else if(k==='arrow'){
      line(c,[-22,0,0,0],'#fff0bf',2);path(c,[-6,-5,7,0,-6,5],light,ink)
    }else if(k==='ice')star(c,0,0,11,'#d7ffff',6)
    else if(k==='plasma'){oval(c,0,0,r,r,'#6242b3',col,3);oval(c,0,0,r*.54,r*.54,'#fff');if(!low)glow(c,0,0,r*2,col)}
    else{
      const len=a.type===4?41:a.type===2?10:a.type===5?22:15
      beam(c,-len,0,3,0,col,a.evolved?4:2.5)
    }
  }
  c.restore()
}
export function effect(c,f,t,settings,low,map=0){
  if(f.hand&&f.kind==='shot')return
  const col=f.color||gold,p=min(1,max(0,f.life/(f.maxLife||.35))),u=1-p,r=f.r||18,k=f.kind
  if(k==='text'&&settings.numbers===false)return
  if(settings.flash===false&&(k==='shot'||k==='hit'&&!f.owner))return
  const height=heightAt(map,f.x,f.y)
  local(c,f.x,f.y*Y-height,0)
  c.globalAlpha*=min(p*2,1)
  if(k==='text'){
    txt(c,f.text,0,-27-u*28,f.crit?20:14,col,3)
  }else if(k==='beam'&&f.salvage&&f.x2!=null){
    const x=f.x2-f.x,y=(f.y2-f.y)*Y+height-heightAt(map,f.x2,f.y2)-intakeHeight(f.type)
    const v=1-p*p,px=x*v,py=-7+(y+7)*v-24*v*(1-v)
    c.save();c.globalAlpha*=.54
    c.beginPath();c.moveTo(0,-7);c.quadraticCurveTo(x*.5,(y-7)*.5-12,x,y)
    c.strokeStyle=col;c.lineWidth=low?1.8:2.3;c.stroke();c.restore()
    material(c,px,py,col==='#55c7ff',.76+.3*p,col==='#55c7ff'?0:u*3.4)
    if(!low&&settings.particles!==false)for(let j=1;j<4;j++){
      const q=max(0,v-j*.052)
      oval(c,x*q,-7+(y+7)*q-24*q*(1-q),2.7-j*.5,2.7-j*.5,col)
    }
  }else if(k==='beam'){
    if(f.x2!=null)beam(c,0,-20,f.x2-f.x,(f.y2-f.y)*Y-16+height-heightAt(map,f.x2,f.y2),col,min(10,f.r||3))
  }else if(k==='plate'||k==='hit'&&f.owner>0){
    const plate=k==='plate',tint=plate?cyan:col,dir=f.angle||0
    if(settings.flash!==false){
      if(!low)glow(c,0,-20,r*2.2,tint,p*.6)
      star(c,0,-20,r*(.26+p),plate?'#daffff':col,plate?4:6)
    }
    if(!low&&settings.particles!==false){
      for(let i=-1;i<=1;i++){
        const a=dir+i*.68,len=(plate?31:18)*(i===0?1:.76)
        const x=cos(a)*len,y=sin(a)*len*Y
        const start=max(0,u-p*.32),end=min(1,u+.17)
        line(c,[x*start,-20+y*start-9*start*p,x*end,-20+y*end-9*end*p],tint,1.2+p)
      }
    }
  }else if(k==='shot'||k==='hit'){
    if(!low&&settings.flash!==false)glow(c,0,-20,r*2.2,col,p*.6)
    star(c,0,-20,r*(.35+p),col,6)
  }else if(k==='death'||k==='blast'){
    if(k==='death'&&f.type!=null&&u<.45&&!low){
      local(c,0,0,u*1.5,1-u*1.4)
      machine(c,{type:f.type,r,boss:f.boss},t,settings,true);c.restore()
    }
    const radius=r*(k==='death'?1.6:1)
    oval(c,0,0,radius*.57,radius*.34,'#271d1c49','#51433673')
    oval(c,0,0,radius*(.25+.75*u),radius*(.25+.75*u)*Y,null,col,1+p*3)
    if(!low){
      if(settings.flash!==false)glow(c,0,-7,radius*1.1,col,p*.68)
      for(let j=0;j<10;j++){
        let z=j*2.4,x=cos(z)*radius*u,y=sin(z)*radius*Y*u-u*13
        if(j%3===0)oval(c,x,y,radius*(.19+u*.15),radius*.21,u<.4?'#ffbd52ad':'#42506362')
        else if(settings.particles!==false)line(c,[x*.67,y*.67,x,y],j%2?col:ink,2+3*p)
      }
    }
  }else{
    const v=.3+u*.7
    oval(c,0,0,r*v,r*v*Y,null,k==='heal'?'#8effac':col,p*4+.8)
    if(k==='level'||k==='build'||k==='heal')for(let j=0;j<6;j++){
      let x=cos(j*5)*r*.6,y=sin(j*5)*r*.24-u*68
      if(k==='heal'){line(c,[x-4,y,x+4,y],'#abffa8',3);line(c,[x,y-4,x,y+4],'#abffa8',3)}
      else star(c,x,y,4+p*3,col,4)
    }
  }
  c.restore()
}
export function atmosphere(c,w,h,id,t,night,settings,low,blizzard,sky=climate(id,t,blizzard)){
  c.save()
  const {sun,wind,rain,snow,fog,storm}=sky
  if(night>0){
    c.globalAlpha=night*.39;c.fillStyle=id===2?'#0d2849':'#0b1537';c.fillRect(0,0,w,h)
  }
  // Amber light follows the horizon twice a day. The frosted night colour
  // always leaves enough contrast for the attack rings and hero silhouette.
  const dusk=4*night*(1-night)
  if(dusk>.02&&!low){
    c.globalAlpha=dusk*.19
    const g=c.createLinearGradient(sin(sun)>0?0:w,0,sin(sun)>0?w:0,h)
    g.addColorStop(0,'#ffb347');g.addColorStop(1,'#9e5f9100');c.fillStyle=g;c.fillRect(0,0,w,h)
  }
  c.globalAlpha=1
  if(settings.weather!==false){
    const W=w+80,H=h+80
    if(fog>.035){
      c.globalAlpha=fog*.13;c.fillStyle='#cad9e1';c.fillRect(0,0,w,h)
      if(!low)for(let j=0;j<9;j++){
        const x=(t*17+j*259)%(W+520)-260,y=(j*167.3+sin(t*.17+j)*37)%H
        c.globalAlpha=fog*(.08+.045*sin(t*.33+j))
        oval(c,x,y,180+j*13,13+sin(t*.7+j)*4,'#c5edee',null,0,-.1)
      }
      c.globalAlpha=1
    }
    if(storm>.05&&settings.flash!==false&&id!==2){
      const pulse=Math.pow(max(0,sin(t*1.1)+sin(t*3.73)*.52)/1.52,26)
      c.globalAlpha=storm*pulse*.24;c.fillStyle=id===5?'#9fe5ff':'#ecfcff';c.fillRect(0,0,w,h)
      c.globalAlpha=1
    }
    if(rain>.015||snow>.015){
      const flakes=snow>rain,intensity=flakes?snow:rain
      const count=(low?44:flakes?233:158)*intensity
      const drift=(flakes?74:188)*wind
      for(let j=0;j<count;j++){
        const speed=flakes?28+j%43:378+j%118
        const y=(j*87.32+t*speed)%H-40
        // Compute drift within this fall only. A changing gust must not
        // displace an entire accumulated history of raindrops.
        const x=(j*619.37-y*drift/speed+W*8+sin(t*1.67+j)*(flakes?8:1))%W-40
        c.globalAlpha=(.38+.51*(j%7)/7)*min(1,count-j)
        if(flakes)oval(c,x,y,1+j%3*.55,1.25+j%3*.46,'#f7ffff')
        else line(c,[x,y,x-drift/27,y+speed/27],'#c3e8ffad',1.15)
      }
      c.globalAlpha=1
    }
    const count=low?19:54
    for(let j=0;j<count;j++){
      const x=((j*1267.3+t*17+sin(t*.81+j)*16)%W)-40
      const y=(j*89.12+t*13+sin(t+j)*9)%H-40
      if(id===0){
        if(j%3===0)oval(c,x,y,2,1,'#fdf6be91',null,0,t+j)
        if(j%7===1)oval(c,x,y,3.5,1.5,'#cfda64c1',null,0,t*2+j)
      }
      if(id===3)line(c,[x,H-y,x-3,H-y+5],'#ffb34196',1.6)
      if(id===4||id===5)oval(c,x,y,1+sin(t*2+j),1.6,id===4?'#efff7aba':'#99ffff99')
    }
  }
  if(low){c.restore();return}
  const v=c.createRadialGradient(w*.5,h*.5,min(w,h)*.2,w*.5,h*.5,Math.hypot(w,h)*.54)
  v.addColorStop(0,'#09152b00');v.addColorStop(1,id===4?'#0b1739ba':'#0a172c65')
  c.fillStyle=v;c.fillRect(0,0,w,h);c.restore()
}

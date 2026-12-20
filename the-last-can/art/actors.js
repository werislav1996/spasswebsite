import {ink,steel,light,gold,cyan,red,tau,cos,sin,abs,max,min,Y,local,box,oval,path,line,txt,grad,glow,shade,plate,post,cog,star,beam,lamp} from './paint.js'

const faces=['cast','victory','defeat','shock'].map(name=>{
  const img=new Image();img.src=new URL('./'+name+'.webp',import.meta.url).href;return img
})
export const castReady=Promise.all(faces.map(x=>x.decode().catch(()=>null)))
const uniform=['#ff922e','#ee4267','#b386ef','#8aab52']
export const tints=['#ffc349','#fa7454','#ffae38','#9eba72','#83e4ed','#ff974d','#ff642e','#ef5a42','#9cda5f','#ffcb58','#56eafa','#ff4d6b','#b17bff','#9deaff','#98de51','#efb768','#ffa851','#f7d35c','#63dece','#97c1ff','#f8875b','#5fb1fc','#fcb8f9','#dc8aff']
const gunLength=[18,21,32,32,44,37,28,31,24,22,27,32,31,27,25,34,23,20,18,19,20,29,24,24]
export function drone(c,k,t,evo){
  const col=tints[k],size=evo?1.23:1
  local(c,0,0,0,size)
  for(const a of [-1,1]){
    line(c,[0,0,a*12,-3],ink,5)
    oval(c,a*12,-4,6.5,4,steel,ink)
    oval(c,a*12,-5,7,2,'#cefbffab',light,.8)
    oval(c,a*12,-5,3+4*abs(sin(t*37)),1,'#fff')
    path(c,[a*6,1,a*13,0,a*11,5,a*6,7],evo?gold:col,ink)
  }
  box(c,-8,-8,16,13,grad(c,-8,5,'#ebfaff',steel,ink),ink,5)
  if(k===19)path(c,[-6,-4,0,-7,6,-4,5,2,0,6,-5,2],col,ink)
  else box(c,-6,-4,12,6,ink)
  lamp(c,0,-1,col,2.4)
  if(evo){line(c,[0,-8,0,-13],gold,1.6);star(c,0,-13,3)}
  c.restore()
}
// Evolved silhouettes retain the grip, with a distinct second mechanism.
function evolution(c,k,n,t,col,kick,flash){
  switch(k){
    case 0:case 1:
      local(c,-4,-7,k?-.2:-.09,.86);weapon(c,k,false,t,k?0:kick,{flash});c.restore()
      break
    case 2:
      path(c,[19,-4,n+4,-12,n+4,8,19,3],grad(c,-10,8,gold,'#95552c'),ink)
      box(c,n,-12,5,21,gold,ink);break
    case 3:case 4:
      for(let a of [-1,1])line(c,[8,a*6,n+1,a*6,n+5,a*3],a<0?cyan:gold,2)
      if(k===4)for(let x of [17,22,27])box(c,x,-7,3,14,'#3698b0',ink,1,1)
      break
    case 5:
      for(let y of [-8,7])box(c,11,y,n-7,4,steel,ink)
      box(c,n-7,-10,4,22,gold,ink);break
    case 6:
      post(c,-10,6,4,20,red);line(c,[-11,-14,-7,-17,14,-17,16,-5],gold,2)
      path(c,[n,-2,n+4,-14,n+6,-9,n+11,-11,n+7,-1],gold,red);break
    case 7:
      for(let y of [-10,4]){box(c,5,y,23,7,steel,ink);path(c,[25,y,35,y+3,25,y+7],red,ink)}
      break
    case 8:
      for(let i=0;i<3;i++)oval(c,3+i*7,-10,4,5,'#a1c36a',ink)
      break
    case 9:
      for(let i of [-1,1]){box(c,6,i*9-3,17,6,steel,ink);box(c,19,i*9-4,5,8,gold,ink)}
      break
    case 10:
      for(let i of [-1,1]){
        line(c,[9,0,17,i*10,28,i*10],steel,4)
        lamp(c,28,i*10,cyan,3);line(c,[28,i*10,32,i*4,27,0],cyan,1.4)
      }
      break
    case 11:
      path(c,[n-7,-10,n+5,0,n-7,10],cyan,ink)
      for(let i of [-1,0,1])line(c,[n-2,0,n+6,i*10],i===0?'#fff':i<0?'#fc4fa6':gold,2)
      break
    case 12:star(c,n-5,-1,13,gold,9);lamp(c,n-5,-1,'#ff7450',7);break
    case 13:
      for(let a of [-1,1])path(c,[12,a*4,16,a*14,20,a*6,30,a*10,26,a*2],'#c2fcff','#4586aa')
      break
    case 14:
      for(let i=0;i<2;i++){box(c,-11+i*9,-13,7,14,'#a7e13f',ink);box(c,-10+i*9,-12,2,8,'#f7ffa9')}
      break
    case 15:
      for(let a of [-1,1]){line(c,[1,a*5,27,a*5],gold,1.8);line(c,[18,a*15,12,0],light,1.8)}
      break
    case 21:
      for(let x of [10,15,20])oval(c,x,-2,4,12,null,cyan,1.7)
      break
    case 22:
      for(let i=0;i<3;i++){line(c,[12+i*6,-4,13+i*6,-15],light,1.8);lamp(c,13+i*6,-15,col,2)}
      break
    case 23:
      oval(c,n-5,-1,10,10,ink,col,2)
      for(let j=0;j<2;j++)oval(c,n-5,-1,15,6,null,j?gold:cyan,1.3,t+j*1.57)
      break
  }
}
// Models are in grip-local coordinates, pointed right. The same joint drives muzzle flash and hands.
export function weapon(c,k=0,evo=false,t=0,kick=0,{flash=true,spin=0,loading=false}={}){
  let col=tints[k]||gold,len=gunLength[k]||22
  // Ein Schuss treibt die Mechanik auch bei ausgeschaltetem Mündungsblitz.
  const rpm=k===5?(evo?1:spin):0
  const stroke=k===2?5.5:k===0?1.4:k===5?2+rpm*1.6:3
  local(c,-kick*stroke,0,0)
  if(evo){glow(c,8,-1,32,col,.35);star(c,-9,-9,4,gold)}
  if(k===18||k===19){
    if(evo&&k===18)for(let i of [-1,1]){local(c,i*15,-10+sin(t*3+i),0,.5);drone(c,k,t,false);c.restore()}
    if(evo&&k===19)oval(c,0,0,24,18,'#74ddff20',cyan,2)
    drone(c,k,t,evo);c.restore();return
  }
  if(k===16){
    for(let i=evo?1:0;i>=0;i--){
      local(c,i*3,-i*7,i*.12)
      path(c,[-12,3,-9,-3,8,-11,25,0,23,5,7,-3],i?cyan:gold,ink,2)
      line(c,[-6,-1,7,-7,20,2],red,2);box(c,3,-8,6,7,steel,ink);c.restore()
    }
  }else if(k===17||k===20){
    if(k===17){cog(c,6,0,17,13,light,t*5);oval(c,6,0,12,12,steel,ink);cog(c,6,0,9,5,col,-t*5)}
    else{for(let i=0;i<3;i++){oval(c,4,6-i*5,16,7,i===2?steel:ink,ink);oval(c,4,4-i*5,13,5,i===2?light:col,ink)}
      for(const i of [-1,1])line(c,[4+i*8,-8,4+i*11,-13],ink,2.5)}
    if(evo)for(let i=0;i<3;i++){
      let a=i*tau/3+(k===17?t:0),x=4+cos(a)*18,y=sin(a)*15
      if(k===17)cog(c,x,y,6,7,light,-t*8)
      else {line(c,[4,-4,x,y],steel,2);oval(c,x,y,5,3,steel,ink);lamp(c,x,y,cyan,1.5)}
    }
    lamp(c,k===17?6:4,k===17?0:-6,evo?cyan:red,3)
  }else{
    const rifle=[2,3,4,5,15].includes(k),fat=[7,8,9,12].includes(k)
    path(c,[-3,-2,6,1,2,11,-5,10],steel,ink)
    if(rifle)path(c,[-3,-5,-15,-5,-17,5,-12,5,0,1],k===2||k===15?'#af6032':steel,ink)
    if(!loading&&[1,3,5].includes(k))path(c,[5,1,12,1,10,12,4,10],steel,ink)
    if(k===5&&!loading||k===8)oval(c,6,4,6,6,'#455564',ink)
    let d=fat?6:k===5?4:2.7
    box(c,6,-d-1,len-5,2*d,grad(c,-d-1,d-1,light,steel,ink),ink,1)
    if(k===4||k===3||k===22){
      line(c,[2,-6,2,-10,12,-10,12,-6],ink,3)
      box(c,-3,-13,20,6,'#334958',ink);box(c,12,-14,7,8,col,ink)
    }
    if(evo||k===2||k===5)box(c,7,d-1,len-5,3,evo?col:steel,ink)
    if(k===0){
      // Der Schlitten ist schon wieder vorn, während die Hand noch zurückfedert.
      box(c,-6,-4,21,7,steel,ink)
      local(c,-5.5*max(0,(kick-.32)/.68),0,0)
    }
    box(c,-7,-7,min(len-2,21),11,grad(c,-7,4,col,col,'#4d4141'),ink,2)
    line(c,[-5,-5,8,-5],'#fff9c9',1)
    box(c,-4,-2,10,4,ink)
    for(let i=0;i<3;i++)line(c,[-2+i*3,-1,-3+i*3,1],light,1)
    if(k===0)c.restore()
    if(k===1)box(c,9,-8,6,14,steel,ink)
    if(k===2)box(c,12-4*sin(kick*Math.PI),1,11,5,'#ac5a26',ink)
    if(k===3)line(c,[23,-4,23,-9,26,-4],ink,2)
    if(k===4)box(c,33,-5,11,7,steel,ink)
    if(k===5){
      // Der Laufreflex rotiert mit dem Anlauf und stoppt in der Feuerpause.
      const phase=tau*(1-kick)*(.5+rpm*.75)
      const lift=kick*3*sin(phase)
      line(c,[13,-2+lift,len-3,-2+lift],col,2)
      for(let i=0;i<3;i++)box(c,14+i*7,-6,3,11,ink)
    }
    if(k===6||k===13||k===14){
      post(c,-6,6,5,18,col);line(c,[-9,6,-8,10,13,9,15,1],ink,2.4)
      if(k===6)path(c,[len-1,2,len+7,-5,len+4,1,len+8,1,len+2,5],gold,red,1)
      else if(k===13)star(c,18,-2,6,'#e0ffff',6)
      else for(let i=0;i<3;i++)oval(c,16+i*4,-4-i%2*3,2,2,col,ink,.7)
    }
    if(fat){
      box(c,11,-9,len-9,16,grad(c,-9,7,light,steel,ink),ink)
      for(const x of [12,len-3])box(c,x,-10,4,18,col,ink)
      if(k===7)path(c,[len,-6,len+9,-1,len,5],red,ink)
      if(k===9)line(c,[-8,-7,-11,4,-16,7],light,3)
    }
    if(k===10){for(let i=0;i<4;i++)box(c,9+i*4,-7+i,2,12-i*2,col,ink,1);lamp(c,len,-1,cyan,4)}
    if(k===11||k===12||k===22||k===23){
      for(const sign of [-1,1])path(c,[9,sign*3,16,sign*10,len,sign*8,len-6,sign*4],steel,ink)
      beam(c,9,-1,len,-1,col,3)
      if(k===23||k===12)oval(c,len-5,-1,6,6,k===23?ink:col,col,2)
      if(k===22)oval(c,17,-10,10,3,null,col,1.5,.55)
    }
    if(k===15){line(c,[22,-15,4,-1,22,13],light,1);line(c,[23,-15,17,-6,17,5,23,13],ink,4);path(c,[len-4,-5,len+4,-1,len-4,3],light,ink)}
    if(k===21)for(let i=0;i<4;i++)oval(c,15+i*4,-1,3,4+i*1.6,steel,col,1.4)
    if(k<10&&k!==7)box(c,len-2,-d-2,5,d*2+2,ink)
    if(evo){evolution(c,k,len,t,col,kick,flash);line(c,[-4,-7,6,-7,10,-4],gold,2);lamp(c,5,-3,cyan,1.8);path(c,[4,-8,8,-15,11,-8],gold,ink)}
    if(flash&&kick>0){glow(c,len+5,-1,17,col,kick*.7);path(c,[len,-3,len+6,-5,len+14*kick,-1,len+6,3,len,1],'#fffccb',col)}
  }
  c.restore()
}

function face(c,id,pose,t,tilt){
  const sheet=pose==='win'||pose==='level'||pose==='greet'&&id!==1?1:pose==='loss'?2:pose==='hit'||pose==='dodge'?3:0
  const im=faces[sheet].naturalWidth?faces[sheet]:faces[0]
  if(!im.naturalWidth)return
  const cell=im.width/2, pad=sheet?8:0, cat=id===3
  local(c,0,0,tilt,cat?.56:.5)
  c.drawImage(im,id%2*cell,(id>>1)*cell+pad,cell,cell-pad*2,-40,-40,80,80)
  if(!sheet&&(t+id*.73)%3.8>3.68){
    const eyes=[[-12,5,11,5],[-10,6,10,5],[-12,5,6,2],[-12,0,11,-1]][id]
    for(let j=0;j<4;j+=2){
      const x=eyes[j],y=eyes[j+1]
      oval(c,x,y,5.8,3,cat?'#77717b':'#d88d64');line(c,[x-4,y,x,y+1,x+4,y-.5],'#392525',1.5)
    }
  }
  if(id===3&&(pose==='hit'||pose==='loss')){
    oval(c,-1,11,6,3,'#422733')
    for(const x of [-5,2])path(c,[x,9,x+3,9,x+1,14],'#fff3cd')
  }
  if(cat){
    for(const a of [-1,1]){
      let q=sin(t*5+a)*1.4+(pose==='hit'?7:pose==='greet'?sin(t*18+a)*4:0)
      path(c,[a*16,-23,a*(30+q),-33-q,a*27,-14],'#574f5a')
      line(c,[a*12,12,a*28,11,a*42,12+q],'#f5ecdb',.8)
    }
    path(c,[-22,-26,-21,-34,-9,-39,12,-38,24,-32,17,-24,0,-21],'#52653e',ink,2)
    path(c,[-19,-25,0,-27,19,-24,7,-19,-15,-21],ink)
    star(c,0,-31,5)
  }
  c.restore()
}

// The grip stays attached to the torso. Compensating for its lean prevents
// a sprint, a shoulder charge or a hit from tipping the barrel off its target.
function reticle(c,x,y,r,col){
  oval(c,x,y,r,r,null,ink,3);oval(c,x,y,r,r,null,col,1.5)
  for(const j of [-1,1]){
    line(c,[x+j*r*.63,y,x+j*(r+3),y],col,1.5)
    line(c,[x,y+j*r*.63,x,y+j*(r+3)],col,1.5)
  }
  oval(c,x,y,1.4,1.4,'#fff')
}
function salute(c,id,t,u,x,y){
  local(c,x,y,(id===3?.19:-.2)*u)
  if(id===3){
    oval(c,0,-2,6,6,'#ada1aa',ink)
    for(let i=-1;i<=1;i++)oval(c,i*3.8,-6+abs(i),2.6,3,'#b9b2bf',ink,.95)
    oval(c,0,-1,3,2,'#8b5e6b')
  }else{
    box(c,-5,-7,11,11,'#ffbd8a',ink,3)
    for(let j=0;j<3;j++)line(c,[-3+j*3,-6,-3+j*3,-3],'#94492e',.8)
    oval(c,-4,-3,2,3.8,'#ffce99',ink,.9,-.6)
    if(!id){
      box(c,-6,-12,5,10,'#ffc492',ink,2,1.2)
      star(c,1,-15+sin(t*7)*2,3.5,gold,4)
    }else if(id===2){
      for(const a of [-1,1])line(c,[a,-5,a*3,-12],ink,4),line(c,[a,-5,a*3,-12],'#ffd0a2',2.1)
    }
  }
  c.restore()
}
// Other weapons that fire during the same short interval fold out on a
// shoulder mount. The combat event supplies the exact weapon, aim and age.
export function sidearms(c,s,t,flash){
  const h=s.hero
  let seen=0
  for(let j=s.fx.length-1;j>=0;j--){
    const f=s.fx[j]
    if(!f.hand||f.kind!=='shot'||f.type===h.weapon||seen&(1<<f.type))continue
    seen|=1<<f.type
    const side=cos(f.angle)<0?-1:1,life=min(1,f.life/(f.maxLife||.14))
    const x=side*(13+life*6),y=-27+sin(f.angle)*11
    line(c,[side*7,-23,x,y],ink,5);line(c,[side*7,-23,x,y],steel,2.3)
    local(c,x,y,0,side,1)
    c.rotate(Math.atan2(Y*sin(f.angle),abs(cos(f.angle))))
    c.scale(.61,.61)
    const gun=s.weapons.find(w=>w.type===f.type)
    weapon(c,f.type,f.evolved,t,life,{flash,spin:gun?.spin})
    c.restore()
  }
}
export function hero(c,id,h,t,gun){
  const col=uniform[id],cat=id===3,pose=h.anim||'idle',a=h.angle||0,move=h.moving||pose==='walk'||pose==='run'
  const sign=cos(a)<0?-1:1,ma=h.moveAngle??a,run=pose==='run'||Math.hypot(h.vx||0,h.vy||0)>142
  const step=move?sin(t*(run?15:9)*[.92,1.12,.98,1.17][id]+id):0
  const win=pose==='win'||pose==='level',skill=pose==='skill'||h.special>0,fix=pose==='repair'||pose==='build'
  const greet=pose==='greet',g=greet?min(1,t*5,max(0,(1.4-t)*4)):0
  const jump=win?[8,5,1,4][id]*abs(sin(t*[5,6,3,7][id])):0
  const type=h.weapon??[0,1,4,18][id],elevation=Math.atan2(Y*sin(a),abs(cos(a)))
  const kick=pose==='loss'||win?0:min(1,(h.recoil||0)/.14),firing=kick>0
  const shoulder=type===2?kick*kick*(3-2*kick):0
  // Erst der letzte Schuss, dann Magazin heraus und zurück bis zur Feuerfreigabe.
  const duration=h.reloadTime||1,magTime=duration-min(.14,duration*.35)
  const left=min(h.animTime??.5,gun?.cd??Infinity)
  const reload=pose==='reload'&&left>0&&left<magTime?sin(Math.PI*left/magTime):0
  const brace=skill&&id===0,focused=id===2&&(firing||skill||pose==='aim')
  const duck=pose==='loss'?8:pose==='dodge'?(id===1?10:6):brace?4:focused?2:fix?3:0
  const breath=sin(t*[2.4,3.6,2.1,3.2][id]+id)
  const bob=duck+(move?-abs(step)*(run?3.6:2):breath*(id===0?1.5:.9))-jump
  const lean=pose==='hit'?-.26:pose==='dodge'?(id===1?.73:.46):brace?.34:focused?.11:move?(run?.16:.095)*cos(ma)*sign:(g?[.06,-.1,.07,-.08][id]*g:0)
  local(c,0,0,0,sign,1)
  shade(c,0,-1,19,6)
  if(skill){
    if(brace){
      for(let j=0;j<3;j++)line(c,[-20-j*9,-16-j*6,9-j*4,-16-j*6],j===1?'#fff2ab':gold,2)
    }else if(id===1){
      for(let j=0;j<6;j++){
        const x=(j%2?1:-1)*(15+3*sin(j)),q=(t*2+j*.23)%1
        path(c,[x-4,-8-q*31,x+sin(t*9+j)*6,-21-q*32,x+4,-10-q*31],j%3?'#ff562cc9':'#ffcf60e8')
      }
    }else if(id===2)reticle(c,37*abs(cos(a)),-24+sin(a)*25,8+sin(t*6),cyan)
    else for(let j=0;j<3;j++){
      const r=6+j*5+sin(t*7+j)*2
      c.beginPath();c.arc(-14,-45,r,3.1,4.65);c.strokeStyle=cyan;c.lineWidth=1.6;c.stroke()
    }
  }
  if(cat){
    const pts=[-6,-9,-16,-8,-23,-11,-26+sin(t*4)*6,-20,-23+sin(t*4)*8,-25+cos(t*6)*4]
    line(c,pts,ink,8);line(c,pts,'#696473',5.5)
    for(let j=1;j<4;j++){
      const x=pts[j*2],y=pts[j*2+1]
      oval(c,x,y,2.6,3.3,'#847e8c',null,0,j*.6)
    }
    line(c,pts.slice(6),'#aca4a6',4)
  }
  for(let k of [-1,1]){
    const x=k*(7+(brace?4:0)+step*(run?8:5)*cos(ma)*sign),y=k*step*5*sin(ma)-max(0,k*step)*(run?6:3)-jump
    line(c,[k*5,-18+bob,k*7,-10+y,x,-4+y],ink,10)
    line(c,[k*5,-18+bob,k*7,-10+y,x,-4+y],cat?'#77717c':'#405266',6)
    box(c,x-4,-13+y,8,7,cat?'#827984':'#536579',ink,2,.9)
    if(!cat){
      line(c,[x-3,-11+y,x+2,-11+y],col,1.2)
      line(c,[x-2,-8+y,x+2,-8+y],light,.9)
    }
    box(c,x-5,-6+y,12,7,grad(c,-6+y,y,cat?'#cbc2c2':'#61727d',cat?'#766a72':'#202b35'),ink,3,1.1)
    if(cat)for(let j=0;j<2;j++)line(c,[x-1+j*3,y-3,x-1+j*3,y],ink,.8)
    line(c,[x-3,y,x+5,y],cat?'#eee2dc':'#947251',1.25)
  }
  const build=id===0?1.075:1
  local(c,-4*shoulder*cos(elevation),(cat?3:0)+bob-3*shoulder*sin(elevation),lean,build,1)
  if(id===1||id===2){
    path(c,[-9,-32,-28,-30+sin(t*5)*3,-24,-24,-30,-20+sin(t*5)*2,-11,-23],grad(c,-32,-20,col,id===1?'#98243f':'#61346d'),ink,1.1)
    line(c,[-14,-29,-24,-27+sin(t*5)*2],id===1?'#ffb392':'#eadaff',1)
  }
  box(c,-17,-35,17,22,'#59664c',ink,4);box(c,-18,-26,7,10,'#947247',ink)
  line(c,[-15,-34,-17,-46],ink,1.6);oval(c,-17,-46,1.8,1.8,red)
  const w=id===0?13:11
  path(c,[-w,-32,-7,-37,8,-36,w,-29,w-2,-14,-9,-14],grad(c,-35,-13,light,'#3d5966','#1b283c'),ink,2)
  path(c,[-w,-32,-6,-36,8,-36,w,-30,0,-25],col,ink)
  line(c,[-8,-30,6,-17],ink,4);line(c,[-8,-30,6,-17],'#9f8455',2)
  box(c,-11,-18,22,5,'#795535',ink);box(c,-2,-18,6,5,gold,ink)
  for(let i of [-1,1]){
    box(c,i*8-3,-20,6,7,grad(c,-20,-13,'#91a06a','#4b573d'),ink,.8,1)
    line(c,[i*8-2,-18,i*8+2,-18],'#e4c79e',.8)
    oval(c,i*8,-16,1,1,'#b19264')
  }
  if(id===2){line(c,[-14,-32,-18,-46],ink,2);box(c,-21,-50,5,8,light,ink)}
  const up=max(0,-sin(a)),controller=cat&&[18,19].includes(h.weapon??18)
  const swing=reload?elevation-(elevation+.8)*reload:firing?elevation:fix?sin(t*17)*.7:pose==='swap'?sin((h.animTime??t)*(id===1?23:14))*.87:pose==='loss'?.78:win?[-.88,-.39,.48,.03][id]:greet?.38:elevation
  const aim=Math.atan2(sin(swing-lean)*build,cos(swing-lean))
  const strength=id===2?.65:1
  const pull=kick*strength*2,gripX=4+up*11-pull*cos(aim),gripY=-24-(focused?3:0)+reload*3-pull*sin(aim)
  const scaleY=id===0?.9:.8,scaleX=scaleY*(1-.23*abs(sin(swing)))
  const magX=(type===0?0:7)+4*reload,magY=7+13*reload
  const pump=type===2?4*sin(kick*Math.PI):0
  let hx=gripX+cos(aim)*(12-pump),hy=gripY+sin(aim)*(10-pump)+4
  if(greet||win||skill&&cat||pose==='collect'){
    const u=greet?g:1
    hx=16+u*([8,9,8,7][id]+sin(t*8)*2)
    hy=-20-u*([17,28,16,22][id]+(id===1?5:2)*sin(t*8))
  }else if(reload){
    hx+=(gripX+1+cos(aim)*scaleX*magX-sin(aim)*scaleY*magY-hx)*reload
    hy+=(gripY+sin(aim)*scaleX*magX+cos(aim)*scaleY*magY-hy)*reload
  }else if(brace){hx=14;hy=-27}
  const arm=[9,-29,15,-23+(hy+22)*.43,hx,hy]
  line(c,arm,ink,9);line(c,arm,col,6)
  oval(c,hx,hy,5,5,cat?'#9d96a2':'#ffc49a',ink)
  local(c,2-kick*strength*1.4,-49+(pose==='loss'?4:focused?2:cat&&greet?-2*g:0),0)
  face(c,id,pose,t,(id===2?-.1:0)+(pose==='loss'?.28:win?sin(t*5)*.14:greet?g*[.11,-.08,-.14,.13][id]:sin(t*2)*.025+sin(a)*.12))
  c.restore()
  if(greet||win||skill&&cat)salute(c,id,t,greet?g:1,hx,hy)
  if(pose==='collect'){
    cog(c,hx,hy-5,6,7,gold,t*4);oval(c,hx,hy-5,2,2,ink)
  }
  if(id===0&&pose==='heal'){
    const q=(t*3)%1
    for(let j=0;j<3;j++)oval(c,14+j*4+q*8,-44+j*3-q*5,1+q*2,1+q,'#e7fff782')
  }
  if(brace){
    path(c,[5,-34,18,-37,24,-32,21,-17,14,-12,7,-19],'#344e63',ink,1.5)
    path(c,[8,-32,17,-34,21,-30,18,-20,14,-16,10,-21],col,ink,1)
    star(c,15,-26,5,light)
  }
  local(c,gripX,gripY,0)
  if(fix){
    local(c,9,-5,swing)
    box(c,-2,-12,4,21,'#8a552a',ink)
    if(pose==='repair'){
      oval(c,0,-14,6,6,steel,ink);path(c,[-4,-21,-2,-13,2,-13,4,-21],ink)
    }else box(c,-7,-15,14,7,light,ink)
    c.restore()
  }else if(controller){
    box(c,0,-2,15,10,ink,light);box(c,2,0,10,4,cyan)
    if(skill)line(c,[3,2,5,1,7,3,10,1],ink,.9)
  }else{
    local(c,1,0,aim,scaleX,scaleY)
    weapon(c,type,h.evolved,t,kick,{flash:h.flashEnabled!==false,spin:gun?.spin,loading:!!reload})
    if(reload){
      local(c,magX,magY,reload*(id===2?-.2:.47))
      box(c,-3,-7,7,14,steel,ink,1);box(c,-3,-6,7,3,gold);c.restore()
    }
    c.restore()
  }
  c.restore()
  const elbow=win&&id===0?-35:-19+sin(t*6)*.7+reload*4
  const frontArm=[-10,-28,-11,elbow,gripX,gripY+4]
  line(c,frontArm,ink,10)
  line(c,frontArm,grad(c,-28,-14,'#ffefb9',col,'#4a3944'),7)
  for(let i=0;i<3;i++)line(c,[-10+i*2.5,elbow-2,-9+i*2.5,elbow+1],'#362f328a',.9)
  oval(c,-11,-27,5,5,grad(c,-32,-22,'#fff0cd',col),ink)
  if(id===0){
    box(c,-14,-28,6,3,'#ffcd71',ink,1,.6)
    line(c,[-14,-27,-8,-27],'#652d16',.9)
  }else star(c,-11,-27,3,cat?gold:'#fff')
  local(c,gripX-4,gripY+24,0)
  box(c,-2,-24,4,8,steel,ink,1,1.2)
  oval(c,4,-20,4.8,4.3,grad(c,-24,-16,cat?'#c5c2c4':'#ffd5aa',cat?'#776e77':'#d47a51'),ink,1.15)
  if(!cat){
    oval(c,2.1,-22,2.4,1.8,'#ffcca0','#a66246',.6,-.55)
    for(let j=0;j<2;j++)line(c,[5+j*1.7,-19,5+j*1.7,-17],'#84432e',.7)
  }
  if(cat)for(let i=0;i<3;i++)line(c,[1+i*2.7,-17,1+i*2.7,-15],ink,.8)
  c.restore()
  if(pose==='heal'||pose==='level'||skill||pose==='collect')for(let i=0;i<5;i++){
    let z=(t*1.7+i/5)%1
    star(c,sin(i*8)*24,-8-z*56,2+sin(z*3)*2,pose==='heal'?cyan:gold,4)
  }
  c.restore();c.restore()
}

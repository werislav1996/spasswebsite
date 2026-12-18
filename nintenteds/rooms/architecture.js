import {centers,doorway} from './plan.js'
const wallColors=[0xe6cfae,0xe3d4ab,0xd4babe,0xcde1db,0xe5cfab]
const railColors=[0x9aaf9b,0x8aaea3,0xb98f8a,0x82b7b4,0x84a5ac]
const cream=0xffefd3, wood=0xb0754e, dark=0x754a36
const windowWidths=[3.27,2.15,1.68,1.37,1.43]
const anchors=[[0,0],[-.77,0],[1.83,0],[0,2],[0,2]]

function windowBay(g,i,w,a,f,room) {
  const {tube,flat,cube,round,group}=a
  const y=i===0?.5:i===1?1.15:1.01
  const h=2.76-y
  const sky=flat(g,a.tex.lake(),0,y+h/2,.136,w,h)
  room.panes.push(sky)
  for(const s of [-1,1]){
    cube(g,cream,s*(w/2+.034),y+h/2,.12,.127,h+.18,.154)
    cube(g,cream,0,y+h*(s+1)/2,.12,w+.2,.106,.18)
    cube(g,cream,s*w*.181,y+h/2,.151,.058,h,.123)
  }
  cube(g,cream,0,y+.62*h,.152,w,.058,.124)
  round(g,wood,0,y-.036,.214,w+.38,.085,.422,.032)
  if(i===0||i===2){
    tube(g,dark,0,2.88,.289,.024,w+.92).rotation.z=Math.PI/2
    for(const sign of [-1,1]){
      const drape=group(g,sign*(w/2+.06),2.846,.262)
      for(let n=0;n<10;n++){
        const x=sign*(n-4.5)*.056
        const mat=n%2===0?0xedd1a1:0xffe9c8
        round(drape,mat,x,-1.37,.053*Math.sin(n*1.7),.095,2.735+.036*Math.sin(n),.107,.044).rotation.z=-.02*sign
        cube(drape,wood,x,.023,0,.016,.096,.014)
      }
      const fabric=a.merge(drape)
      fabric.userData.live=true
      room.curtains.push(drape)
    }
  }
  if(i===0){
    for(let j=0;j<10;j++)round(g,cream,-.555+j*.126,.241,.199,.097,.407,.18)
    f.pot(g,-1.13,y+.01,.278,.128,0xc6784d)
    f.pot(g,.89,y+.01,.283,.101,0x91afa1)
    const bird=group(g,0,0,.167)
    const wings=[]
    for(const side of [-1,1]){
      const wing=group(bird)
      a.oval(wing,0x4b655e,side*.043,0,0,.097,.014,.014).userData.live=true
      wings.push(wing)
    }
    room.flyby=(t,day)=>{
      const u=(t+3)%23
      bird.visible=day>.15&&u<5.5
      if(!bird.visible)return
      bird.position.set(-1.366+.496*u,1.28+.178*Math.cos(u*1.44),.167)
      wings[0].rotation.z=-.58+.42*Math.sin(u*8.47)
      wings[1].rotation.z=.58-.42*Math.sin(u*8.47)
    }
  }
}
function partition(a,f,g,i,len,door,window,side,room){
  const {cube,round}=a
  const opening=door?.86:0
  function segment(x,width){
    cube(g,wallColors[i],x,1.575,0,width,3.15,.14)
    cube(g,railColors[i],x,.456,.073,width,.91,.024)
    const cols=Math.ceil(width/.36)
    for(let j=0;j<cols;j++)cube(g,railColors[i],x-width/2+(j+.5)*width/cols,.447,.102,.024,.887,.042)
    cube(g,cream,x,.079,.092,width,.158,.115)
    cube(g,cream,x,.905,.11,width,.067,.1)
    cube(g,cream,x,3.025,.069,width,.168,.14)
  }
  if(door){
    for(const s of [-1,1]){
      segment(s*(len/2+opening)/2,len/2-opening)
      cube(g,cream,s*.887,1.214,.026,.124,2.428,.26)
      cube(g,wood,s*.834,1.214,.132,.028,2.428,.054)
    }
    cube(g,wallColors[i],0,2.75,0,1.747,.8,.141)
    cube(g,cream,0,2.402,.026,1.957,.143,.267)
    cube(g,wood,0,.005,.011,1.674,.014,.264)
  }else segment(0,len)
  if(window){
    const [x]=anchors[i]
    windowBay(a.group(g,x,0,0),i,windowWidths[i],a,f,room)
  }
  if(i===0&&side===2){
    f.print(g,-1.86,1.795,.1,.837,1.141,0)
    f.print(g,-2.677,1.82,.1,.581,.774,1)
    f.print(g,1.875,1.938,.1,.718,.986,2)
  }
  if(i===0&&side===3)f.print(g,-1.86,1.787,.1,1.027,1.308,2)
  if(i===1&&side===1)f.print(g,.83,1.871,.1,.77,.948,1)
  if(i===2&&side===0)f.print(g,-.936,2.06,.1,.778,.924,2)
  if(i===3&&side===2)f.print(g,-1.68,1.751,.1,.874,1.006,1)
  if(i===4&&side===0)for(let j=0;j<3;j++)f.print(g,-2.68+j*.644,2.202,.1,.533,.74,j)
}

export function shell(a,f,room){
  const {group,cube,round,flat,oval,tex,merge}=a
  const {root,i}=room
  flat(root,tex.floor(['wood','honey','oak','aqua','oak','grass'][i]),0,0,0,7,6,true)
  const floor=group(root)
  if(i===0){
    a.mat(floor,0xf6deaf,0,.3,4.68,3.16,.004)
    a.mat(floor,tex.woven('moss'),0,.3,4.54,3.01,.008)
    a.mat(floor,cream,0,.3,3.73,2.47,.012)
    a.mat(floor,tex.woven('rug'),0,.3,3.61,2.39,.015)
  }
  if(i===1)round(floor,tex.woven('cotton'),-1.309,.005,1.42,1.567,.009,.784)
  if(i===2)round(floor,tex.woven('moss'),0,.005,.58,4.32,.009,2.76)
  if(i===3)a.mat(floor,tex.woven('cotton'),-.35,.52,2.26,2.26)
  if(i===4)for(let j=0;j<6;j++)for(let k=0;k<5;k++)round(floor,[0x83aca6,0x9cbaaf,0xf2cf8f,0xeee0bb,0xd88a72][(j+k*3)%5],(j-2.5)*.958,.003,(k-2)*.871,.951,.017,.865,.008)
  if(i===5)for(let k=0;k<12;k++)cube(floor,0xcf975e,-2.21,.013,1.023+k*.153,2.38,.034,.145)
  merge(floor)
  // Teppiche und Matten bleiben als Ganzes auswählbar. Der darunterliegende
  // Zimmerboden und die Terrassendielen gehören weiterhin zum Grundriss.
  if(i<5)room.floorMat=floor
  const mid=centers[i]
  for(let side=0;side<4;side++){
    const [dx,dz]=[[0,-1],[1,0],[0,1],[-1,0]][side]
    const g=group(root,dx*3.5,0,dz*3)
    g.rotation.y=-side*Math.PI/2
    const next=centers.find(v=>v.x===mid.x+dx*7&&v.z===mid.z+dz*6)
    const door=next&&doorway(i,next.room)
    if(i===5){
      if(door)partition(a,f,g,1,dx?6:7,true,false,side,room)
      else{
        const width=dx?6:7
        for(let k=0;k<35;k++){
          const x=(k-17)*width/35
          round(g,k%2?0xe1bf89:0xd6ae77,x,.627,0,width/35-.013,1.25+.047*Math.sin(k*2),.094,.031)
        }
        for(const y of [.365,.917])cube(g,wood,0,y,.061,width,.118,.072)
        flat(g,tex.lake(),0,2.44,-.063,width,3.73)
      }
    }else partition(a,f,g,i,dx?6:7,door,anchors[i][1]===side,side,room)
    merge(g)
    const portal=door?new THREE.Box3(
      new THREE.Vector3(mid.x+dx*3.5-.85*Math.abs(dz),0,mid.z+dz*3-.85*Math.abs(dx)),
      new THREE.Vector3(mid.x+dx*3.5+.85*Math.abs(dz),2.38,mid.z+dz*3+.85*Math.abs(dx))
    ):null
    room.walls.push({g,dx,dz,next:door?next.room:null,portal})
  }
  const light=flat(root,tex.shade('sunlight'),0,.023,0,2.644,2.273,true)
  light.rotation.order='YXZ';light.rotation.y=-.34
  light.material.opacity=.415
  room.sun=light
  if(i===5)light.visible=false
}

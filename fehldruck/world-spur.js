import {inkCans,screens} from './layout.js'
import {wet,processColors as colors} from './druckspur.js'
import {black,white,red,paper,steel} from './world-ink.js'
const cut=x=>Math.max(0,Math.min(1,x))
const PI=Math.PI

export function damageAtWork(k,moving){
 const {begin,end,box,wire,ell,flat,sign,cyl}=k
 // Schwarz gerahmte Monitore. Nach dem Treffer knickt der Halter, die
 // Vorderseite liegt offen und einzelne Zeilen des Satzbilds blitzen nach.
 for(const b of screens){
  const {x,y,z}=b
  const wreck=begin(x,y-.28,z)
  box(x,y,z,.937,.614,.138,black)
  for(const side of [-1,1]){
   box(x,y,z+.078*side,.866,.544,.016,0x212427)
   for(let j=0;j<5;j++){
    const a=j*1.23,dx=Math.cos(a),dy=Math.sin(a)
    wire(x-.12,y+.02,z+.099*side,x+dx*.23,y+.19*dy,z+.099*side,.009,0xb2bdbb,'beam')
    wire(x+dx*.23,y+.19*dy,z+.099*side,x+dx*.35,y+.238*dy,z+.099*side,.005,steel,'beam')
   }
   ell(x-.105,y+.033,z+.101*side,.161,.119,.009,black)
  }
  end()
  // Bleistift, Rotstift und lose Belegblätter fallen zur Tastatur.
  const loose=[]
  for(let j=0;j<6;j++){
   const g=begin()
   if(j<2){
    cyl(0,0,0,.022,.297,.022,j?red:paper,0,PI/2)
    cyl(0,0,.151,.023,.034,.023,black,0,PI/2)
   }else{
    box(0,0,0,.28,.006,.184,paper)
    for(let i=0;i<3;i++)box(-.021,.005,i*.031-.052,i?.146:.2,.002,i?.008:.023,i?black:red)
   }
   end();loose.push(g)
  }
  moving.push(s=>{
   const h=s.damage?.[b.damageId],d=h?s.t-h.at:-1
   wreck.visible=d>=0
   if(wreck.visible){
    const swing=cut(d/.48)
    wreck.rotation.set(.44*swing-.142*Math.sin(18*d)*Math.exp(-5*d),.091*swing,-.199*swing)
   }
   for(const [j,g] of loose.entries()){
    g.visible=d>=0&&d<4.55
    if(!g.visible)continue
    const u=cut(d/(j<2?.66:1.12+.08*j)),a=1-(1-u)**2
    const px=x+(j<2?.47:-.13)+(j%2?.44:-.48)*a
    const zEnd=j<2?-.62:-(b.x===70?2.61:1.19)-j*.084
    const floor=j<2?5.914:5.012
    g.position.set(px,floor+(y-floor)*(1-u*u)+.37*Math.sin(PI*u),z+.15+(zEnd-.15)*a)
    g.rotation.set(Math.sin(u*PI*4)*(1-u),j*.673+u*3,Math.sin(PI*u)*1.61)
    g.scale.setScalar(cut((4.55-d)*3))
   }
  })
 }
 for(const [i,b] of inkCans.entries()){
  const {x,y,z}=b,tint=colors[i],name=['CYAN','MAGENTA','GELB'][i]
  box(x,y-.466,z,.76,.089,.615,black)
  for(const j of [-1,1])box(x+.259*j,y-.534,z,.078,.171,.316,steel)
  sign('DRUCKFARBE    /    0'+(i+1),x,y+.67,z-.211,1.42,.242,0,paper,black)
  const can=begin(x,y-.39,z)
  cyl(x,y,z,.478,.773,.478,tint)
  for(const j of [-1,1])cyl(x,y+j*.372,z,.508,.059,.508,steel)
  box(x,y,z+.238,.364,.369,.02,paper)
  sign(name,x,y+.049,z+.253,.34,.114,0,black,paper)
  box(x,y-.091,z+.256,.274,.045,.02,tint)
  cyl(x+.132,y+.448,z+.067,.116,.096,.116,black)
  end()
  const pool=begin(x,.015,z+.81)
  ell(x,.016,z+.81,2.25,.019,1.72,tint)
  for(let j=0;j<19;j++){
   const a=j*2.4,m=1+(j%5)*.059,r=j%4===0?.053:.17
   ell(x+Math.sin(a)*1.04*m,.014,z+.81+Math.cos(a)*.763*m,r*1.6,.018,r,tint)
  }
  ell(x+.511,.029,z+1.141,.62,.004,.049,white,13)
  end()
  moving.push(s=>{
   const h=s.damage?.[b.damageId],d=h?s.t-h.at:-1,u=cut(d/.48)
   can.rotation.x=u*1.61;can.rotation.z=-u*.28
   can.position.set(x-.22*u,y-.39-.244*u*u,z+.53*u)
   const size=wet(s,b);pool.visible=size>0
   if(pool.visible)pool.scale.set(size,1,size)
  })
 }
 const T=globalThis.THREE,group=begin(),dummy=new T.Object3D(),tint=new T.Color()
 end()
 const soles=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),18*5)
 soles.frustumCulled=false;soles.name='Druckfarbe · Sohlenprofil';group.add(soles)
 moving.push(s=>{
  const prints=s.tracks||[]
  group.visible=prints.length>0
  if(!group.visible)return
  let n=0
  for(const q of prints){
   for(let j=0;j<5;j++){
    const v=j===4?.114:j*.04-.138
    dummy.position.set(q.x-v*Math.sin(q.yaw),.012,q.z+v*Math.cos(q.yaw))
    dummy.rotation.y=-q.yaw+(q.left?.1:-.1)
    dummy.scale.set(j===0?.082:.108,.006,j===4?.077:.029)
    dummy.updateMatrix()
    soles.setMatrixAt(n,dummy.matrix);soles.setColorAt(n++,tint.setHex(colors[q.ink]))
   }
  }
  soles.count=n;soles.instanceMatrix.needsUpdate=true;soles.instanceColor.needsUpdate=true
 })
}

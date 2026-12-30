// Oberdorfparkplatz, nördlicher Fusszugang zwischen Haus und Grünsaum.
// Die Vorplatz- und Parkhöhe folgen swissALTI3D, der Verlauf SWISSIMAGE
// ©swisstopo. 18 Auftritte und Geländer sind nach dem Gefälle modelliert.
const dx=1/Math.hypot(1,.195),dz=-.195*dx
const tread=.297,rise=.165,length=tread*18,start=15.765
export const stairPoint=(u,v)=>[209.53+u*dx-v*dz,-.88+u*dz+v*dx]
function strip(l,r,a,b){
  return [...stairPoint(l,a),...stairPoint(r,a),...stairPoint(r,b),...stairPoint(l,b)]
}

export function stairBed(edits,height){
  for(let x=208;x<=217;x++)for(let z=-5;z<=1;z++){
    const u=(x-209.53)*dx+(z+.88)*dz,v=(z+.88)*dx-(x-209.53)*dz
    if(Math.abs(v)>1.8||u< -1.24||u>length+1.92)continue
    const y=start+Math.min(length,Math.max(0,u))*rise/tread
    const target=Math.min(y-.108,height(x,z))
    edits.set(x*8192+z,{a:x,b:z,weight:Math.min(1,(1.8-Math.abs(v))*2.6),target})
  }
}

export function parkAccess(add,base){
  add(strip(-1.05,0,-.68,.68),'concrete',()=>start)
  for(let j=0;j<18;j++)add(strip(j*tread,(j+1)*tread,-.68,.68),'stone',()=>start+(j+1)*rise)
  add(strip(length,length+1.65,-.68,.68),'concrete',()=>start+18*rise)

  // Die AV-Kante am Dornackerweg biegt von der letzten Schrägbucht in die
  // Ausfahrt ein. In der Kurve die kurzen Randsteine mit dem Hang schneiden.
  const points=[[210.76,64.34],[211.51,65.42],[212.32,66.45],[213.14,67.37],
    [214.02,68.25],[214.94,69.07],[215.9,69.84],[216.91,70.56]]
  const lip=(x,z)=>base(x,z)+.042
  for(let j=1;j<points.length;j++){
    const [x,z]=points[j-1],[u,v]=points[j],len=Math.hypot(x-u,z-v)
    const p=(s,t)=>[x+((u-x)*s+(v-z)*t)/len,z+((v-z)*s-(u-x)*t)/len]
    add([...p(.012,.04),...p(len-.012,.04),...p(len-.012,.169),...p(.012,.169)],'edge',lip)
  }
}

export function parkRails({kit,ground}){
  for(const sign of [-1,1]){
    const v=sign*.634
    ground.block(strip(-.1,length+.056,v-.041,v+.041))
    const at=(s,h)=>{
      const [x,z]=stairPoint(s,v)
      return [x,start+rise*(s/tread+.5)+h,z]
    }
    for(const h of [-.084,.496,.968]){
      const width=h<0?.132:h>.5?.063:.033
      kit.wire(...at(-.104,h),...at(length+.09,h),width,h<0?0x9c937e:0x516460,h<0?'box':undefined)
    }
    for(let j=0;j<=4;j++){
      const s=(.5+4.25*j)*tread
      kit.wire(...at(s,-.115),...at(s,.961),.054,0x627171,'box')
    }
  }
}

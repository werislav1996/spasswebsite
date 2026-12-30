// Holzlager an der Kammernwaldstrasse und im Huttwilwald. Die dem Fahrweg
// zugewandten Stirnseiten und die Längen der Beigen folgen SWISSIMAGE
// 2024. Die einzelnen Stämme und der Aufbau sind modelliert.
const piles=[
  [1669.74,164.79,1678.31,163.54,4.53,3],
  [1690.74,161.55,1695.83,160.89,3.28,2],
  [1717.63,141.39,1723.76,145.26,5.14,4],
  [1724.11,145.64,1729.52,149.08,5.52,5],
  [1729.95,149.32,1734.35,151.02,4.83,4],
  [1734.91,151.21,1740.36,151.57,4.96,3],
  [1766.01,151.33,1772.29,151.68,3.64,3],
  [1772.85,151.47,1775.47,151.68,5.33,1],
  // Die beiden längeren Beigen sind im Luftbild hell abgedeckt.
  [-1657.64,227.99,-1656.26,221.73,5.39,5,true],
  [-1656.14,221.14,-1654.87,215.58,5.11,4,true],
  [-1654.72,215.04,-1653.53,209.42,4.82,3],
  [-1653.48,209.08,-1653.13,205.42,3.27,2]
].map(([x,z,u,v,depth,rows,covered])=>{
  const len=Math.hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len
  const point=(s,t)=>[x+s*dx+t*dz,z+s*dz-t*dx]
  return {point,x,z,dx,dz,len,depth,rows,covered}
})

export function atHolzplatz(x,z,pad=0){
  if((x<1667-pad||x>1777+pad||z<134-pad||z>166+pad)&&
     (x< -1665-pad||x> -1651+pad||z<201-pad||z>230+pad))return false
  for(const p of piles){
    const s=(x-p.x)*p.dx+(z-p.z)*p.dz,t=(x-p.x)*p.dz-(z-p.z)*p.dx
    if(s>=-pad-.59&&s<=p.len+pad+.59&&t>=-pad-.72&&t<=p.depth+pad+.77)return true
  }
  return false
}

export function holzplatz({kit:k,ground},height){
  const bark=[0x70523b,0x77614d,0x57463a,0x926747,0x5b4a37]
  const wood=[0xc49a62,0xdcad72,0xb98b58,0xce9955]
  let seed=102
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  for(const {point:p,len,depth,rows,covered,dx,dz} of piles){
    ground.block([...p(-.1,-.32),...p(len+.1,-.32),...p(len+.1,depth),...p(-.1,depth)])
    const n=Math.round(len/.394)
    let previous=[]
    for(let i=0;i<rows;i++){
      const current=[]
      for(let j=0;j<n-i;j++){
        const s=(j+.5+i*.5)*len/n
        const a=-.36+rnd()*.55,b=depth+.34-rnd()*.65
        const [x,z]=p(s,a),[u,v]=p(s+(rnd()-.5)*.14,b)
        const width=len/n*(.91+.16*rnd()),r=width*.5
        // Jede obere Reihe liegt in der Mulde zweier Stämme. Den Hang
        // an beiden Schnittflächen abtasten, damit die Beigen aufliegen.
        const ends=[height(x,z),height(u,v)].map((y,e)=>{
          if(!i)return y+r*.78
          const [left,right]=[previous[j],previous[j+1]]
          return (left[e]+right[e])*.5+.84*(r+.5*(left[2]+right[2]))
        })
        current.push([...ends,r])
        const [y,w]=ends,colour=bark[Math.floor(rnd()*bark.length)]
        k.wire(x,y,z,u,w,v,width,colour,'tube',5)
        const shift=d=>[x+(u-x)*d,y+(w-y)*d,z+(v-z)*d]
        k.wire(...shift(-.004),...shift(.006),width*.89,wood[Math.floor(rnd()*wood.length)])
        if((j+i)%3===0)k.wire(...shift(-.007),...shift(-.003),width*.43,0xb3804d)
        if(i===rows-1)k.wire(...shift(.994),...shift(1.004),width*.88,0xc4925d)
      }
      previous=current
    }
    if(covered){
      // Überlappende Bahnen folgen dem Höhenunterschied zwischen
      // den beiden Enden der obersten Stammreihe.
      for(let i=0;i<previous.length;i+=2){
        const [a,b,r]=previous[i],s=(i+rows*.5)*len/n
        const [x,z]=p(s,depth*.5)
        k.box(x,(a+b)*.5+r,z,len/n*2.16,.059,Math.hypot(depth+.18,b-a),
          i%4?0xc4c3b2:0xd9d7c5,0,Math.atan2(b-a,depth),-Math.atan2(dz,dx))
        if(i%4===0){
          const [X,Z]=p(s,-.104),[U,V]=p(s,depth+.104)
          k.wire(X,a+r+.055,Z,U,b+r+.055,V,.034,0x625e51)
        }
      }
    }
  }
}

// Stirnkanten der eingedolten öffentlichen Gewässer aus MOPUBE. Vom
// Bach aus gesehen jeweils links und rechts. Öffnungen, Flügel und
// Decksteine sind an die Breite und die vorhandene Böschung angepasst.
const portals=[
  // Weierhaus, Nebenarm 130043 und Hofzufahrt 129856
  [1470.46,-1543.29,1471.26,-1543.34,.52],[1473.66,-1536.68,1472.79,-1536.74,.59],
  [1568.66,-1474.05,1569.25,-1474.93,.69],[1581.55,-1467.35,1580.88,-1466.60,.72],
  // Weierhaus, Waldstrasse 129675 und Kammernwald 130624
  [1453.04,-1189.26,1452.24,-1190.53,.87],[1467.98,-1199.15,1468.73,-1197.85,.91],
  [1730.88,165.77,1730.81,164.77,.64],[1737.47,164.07,1737.51,165.07,.64]
]

export function durchlaesse({kit:k,ground},height){
  for(const [x,z,u,v,d] of portals){
    const len=Math.hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len
    const p=(s,t)=>[(x+u)*.5+s*dx-t*dz,(z+v)*.5+s*dz+t*dx]
    const water=height(...p(0,-.415)),y=water+.126*d
    const reach=.5*len+.188
    const top=Math.max(y+.68*d,height(...p(0,.15))+.083)
    const bottom=Math.min(water-.56,height(...p(-reach,0))-.21,height(...p(reach,0))-.21)
    const box=(s,t,h,w,H,D,c)=>{
      const [X,Z]=p(s,t)
      k.box(X,h,Z,w,H,D,c,3,0,-Math.atan2(dz,dx))
    }
    // Die Stirnplatte endet am AV-Rand. Der dunkle Rohrquerschnitt liegt
    // etwas in der Betoneinfassung, knapp über der offenen Wasserfläche.
    box(0,-.024,(top+bottom)*.5,2*reach,top-bottom,.315,0x878274)
    box(0,-.03,top+.045,2*reach+.07,.09,.394,0xa6a18d)
    const pipe=(t)=>{const [X,Z]=p(0,t);return [X,y,Z]}
    k.wire(...pipe(-.107),...pipe(-.312),d,0xaca58f,'tube',3)
    k.wire(...pipe(-.211),...pipe(-.325),d*.782,0x252e29)
    k.wire(...pipe(-.229),...pipe(-.331),d*.671,0x18211f)
    for(const s of [-reach+.079,reach-.079]){
      const crown=Math.min(top-.102,height(...p(s,-.359))+.128)
      const foot=Math.min(bottom,height(...p(s,-.686))-.145)
      box(s,-.432,(crown+foot)*.5,.157,crown-foot,.606,0x827e71)
    }
    ground.block([...p(-reach,-.31),...p(reach,-.31),...p(reach,.16),...p(-reach,.16)])
  }
}

// Die unterschiedlichen Folienfarben und die freien Fahrgassen im
// Weierhaus sind auf der Aufnahme von 2024 erkennbar. Höhen und Lagen
// der Rundballen sind angenähert, der Stapel ändert sich saisonal.
export function siloballen({kit:k,ground},height){
  const wax=[0xb5c6a3,0xd0dfb8,0x82aba0,0xe0e2d8,0xabc9b5]
  function bale(x,z,colour,layers){
    const d=1.214
    ground.post(x,z,d*.5)
    for(let i=0;i<layers;i++){
      const tone=wax[colour]-((Math.round(x*13-z*31)+i)%3)*0x040403
      const y=height(x,z)+i*1.154
      k.cyl(x,y+.467,z,d,1.176,d,tone)
      k.ell(x,y+1.026,z,d,.32,d,tone)
      k.cyl(x,y+.282,z,d+.017,.042,d+.017,tone-0x0e0f0b)
    }
  }
  for(const [x,z,cols,rows,angle,style] of [
    [1107.58,-1621.38,7,5,.029,0],[1106.19,-1621.67,1,2,.02,1],
    [1114.09,-1624.04,2,2,.017,1],[1106.31,-1614.43,8,5,.011,1],
    [1113.71,-1607.74,2,4,-.013,1],[1098.32,-1602.53,3,1,-.176,1],
    [1130.81,-1614.04,4,6,.169,1],[1131.68,-1617.67,3,2,.158,4],
    [1127.54,-1604.45,6,3,.127,2],[1127.32,-1600.58,1,1,0,2]
  ]){
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      if(cols===6&&!j&&!i||cols===3&&rows===2&&!j&&i===2)continue
      const north=style===0&&i<3
      const tiers=rows>=5&&j>0&&j<rows-1&&i&&i<cols-1?2:1
      const u=1.254*i,w=1.286*j,c=Math.cos(angle),s=Math.sin(angle)
      bale(x+c*u-s*w,z+s*u+c*w,north?3:style,tiers)
    }
  }
}

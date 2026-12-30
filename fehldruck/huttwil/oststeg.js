// Passerelle 130042 zwischen der Brückenstrasse und dem Gewerbegebiet.
// Achse und Breite aus der Berner AV, Höhen über der Bahn aus
// swissSURFACE3D 2023 und Geländehöhen der Anschlüsse aus swissALTI3D.
const x0=1185.93,z0=-258.95,x1=1192.16,z1=-238.32
const length=Math.hypot(x1-x0,z1-z0),dx=(x1-x0)/length,dz=(z1-z0)/length
const point=(u,v)=>[x0+u*dx-v*dz,z0+u*dz+v*dx]
const at=(x,z)=>(x-x0)*dx+(z-z0)*dz
const strip=(l,r,s,t)=>[...point(l,s),...point(r,s),...point(r,t),...point(l,t)]

export function atOststeg(x,z,pad=0){
  if(x<1169-pad||x>1196+pad||z< -295-pad||z> -235+pad)return false
  if(x>1170.4-pad&&x<1177.6+pad&&z< -289.68+pad)return true
  const u=at(x,z),v=(z-z0)*dx-(x-x0)*dz
  return u>=-1.75-pad&&u<=length+2.58+pad&&Math.abs(v)<1.84+pad
}

const slope=-.35/length
const grade=u=>26.80+u*slope
const yaw=-Math.atan2(dz,dx)
const bus=(u,v)=>[1173.99+.998*u-.066*v,-293.2+.066*u+.998*v]
const slab=(l,r,s,t)=>[...bus(l,s),...bus(r,s),...bus(r,t),...bus(l,t)]
const station=(x,z)=>{
  const u=(x-1173.99)*.998+(z+293.2)*.066
  const v=(z+293.2)*.998-(x-1173.99)*.066
  return 27.86+.015*u-(v-1.18)*(v<1.18?.039:.061)
}

export function ostDeck(add){
  add(strip(-1.48,0,-1.32,1.32),'deck',(x,z)=>26.80-.044*at(x,z))
  add(strip(0,length,-1.535,1.535),'deck',(x,z)=>grade(at(x,z)))
  add(strip(length,length+2.56,-1.34,1.34),'deck',()=>grade(length))
  // Vor dem Wartehaus folgt das leicht geneigte Perron der Bushaltebucht.
  add(slab(-2.58,2.58,-1.33,1.18),'concrete',station)
  add([...bus(-6.19,1.18),...bus(4.81,1.18),...bus(4.99,1.94),
       ...bus(4.99,2.78),...bus(-6.19,2.78)],'concrete',station)
}

export function ostRails({kit:k,ground}){
  const p=(u,h,v)=>{
    const [x,z]=point(u,v)
    return [x,grade(u)+h,z]
  }
  // Unterzug, Lagerbänke und getrennte Widerlager. Die Zugtrasse bleibt
  // auf Höhe der Einschnittsohle, gut sechs Meter unter der Gehfläche.
  const box=(u,h,v,w,H,d,c,m=0)=>k.box(...p(u,h,v),w,H,d,c,m,0,yaw,Math.atan(slope))
  box(length/2,-.238,0,length,.21,3.04,0x938e82,3)
  for(const [u,h] of [[1.92,2.62],[length-2.11,3.27]]){
    box(u,-.48,0,.68,.31,3.07,0x918d80,3)
    box(u,-.6-h*.5,0,.51,h,2.74,0x89867c,3)
  }
  const dark=0x556160,steel=0x9ba5a1
  for(const s of [-1,1]){
    const v=s*1.433
    ground.block(strip(-.18,length+.16,v-.052,v+.052))
    box(length/2,-.405,s*1.12,length-.22,.24,.34,0x827d72,3)
    box(length/2,.059,v,length,.142,.185,0xaba899,3)
    for(const h of [.225,.645,1.112]){
      k.wire(...p(-.17,h,v),...p(length+.17,h,v),h>1?.067:.037,h>1?steel:dark)
    }
    for(let i=0;i<=16;i++){
      const u=length*i/16
      box(u,.586,v,.071,1.09,.068,dark)
      box(u,.143,v,.135,.034,.123,steel)
      if(i<16)for(let j=1;j<8;j++)box(u+j*length/128,.671,v,.023,.89,.024,steel)
    }
    // Seitlich vorkragender Berührungsschutz über der Fahrleitung.
    box(10.72,-.058,1.89*s,4.13,.106,.8,0x767e7b)
    box(10.72,.078,2.25*s,4.13,.24,.065,dark)
    for(const u of [8.81,10.72,12.63])k.wire(...p(u,-.078,s*2.23),...p(u,-.457,s*1.21),.084,dark,'box')
  }
  shelter(k,ground)
}

// Dachkante, Position und Perron nach SWISSIMAGE 2024. Konstruktion,
// Holzbank und Fahrplanaushang sind aus dem Grundriss abgeleitet.
function shelter(k,ground){
  const roof=0x68685e,steel=0x414d49,wood=0xa5794f
  const box=(u,h,v,w,H,d,c,m=0,rx=0)=>{
    const [x,z]=bus(u,v)
    k.box(x,27.91+h,z,w,H,d,c,m,rx,-.066)
  }
  ground.block(slab(-2.25,2.25,-1.08,-.947))
  ground.block(slab(-1.81,.94,-1.03,-.349))
  box(0,1.14,-1.01,4.42,2.126,.098,0x997953,5)
  for(const u of [-2.18,.29,2.18])box(u,1.165,-1.014,.102,2.33,.145,steel)
  for(const u of [-2.18,2.18]){
    ground.block(slab(u-.063,u+.063,-.99,.953))
    box(u,1.191,.896,.105,2.54,.111,steel)
    box(u,.43,-.056,.09,.84,1.86,wood,5)
    box(u,1.46,-.056,.042,1.28,1.86,0x829b98,2)
    box(u,.876,-.056,.108,.079,1.86,steel)
    box(u,2.198,-.056,.114,.197,1.86,steel)
  }
  box(0,2.349,0,4.924,.157,2.46,roof,0,-.089)
  for(let i=-5;i<=5;i++)box(i*.442,2.446,0,.443,.061,2.52,i%2?0xbabbaf:0xa48c76,0,-.089)
  box(0,2.489,1.261,4.96,.175,.071,steel)
  box(0,2.304,-1.263,4.96,.125,.094,steel)
  for(const u of [-1.59,.721])box(u,.226,-.644,.104,.46,.44,steel)
  for(let i=0;i<4;i++)box(-.439,.46,-.81+i*.123,2.73,.062,.108,0xbc8452,5)
  for(const h of [.71,.856])box(-.439,h,-.849,2.73,.118,.07,0xaf7443,5)
  box(1.51,1.385,-.91,.863,1.035,.116,steel)
  box(1.51,1.385,-.847,.79,.945,.024,0xe7e1d0)
  for(let i=0;i<9;i++)box(1.51,1.766-.095*i,-.83,i?.53:.725,i?.012:.078,.013,i?0x8c8678:0xcc952f)
  // Betonfuss und Schild beim vorderen Ende der Bucht.
  ground.block(slab(4.65,4.884,1.014,1.25))
  box(4.77,.0,1.13,.21,.31,.21,0x9e9c8e,3)
  box(4.77,1.293,1.13,.074,2.57,.074,steel)
  box(4.77,2.507,1.13,.89,.41,.085,0xddd8c7)
  box(4.77,2.62,1.13,.9,.153,.092,0xe5b338)
  box(4.77,2.416,1.178,.58,.041,.013,0x454e4f)
}

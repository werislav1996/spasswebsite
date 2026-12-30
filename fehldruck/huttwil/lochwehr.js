// Lochmühleweg. Uferverbauungen 129540 und 129353 sowie Schwelle
// 130319 aus MOPUBE © Kanton Bern. Die Kammern, Stege und der lichte
// Durchlass orientieren sich an SWISSIMAGE 2024. Die genaue Bauweise
// und die wechselnden Wasserstände sind im Spiel angenähert.
const x0=-1284.86,z0=-645.46,dx=Math.sin(.359),dz=Math.cos(.359)
const yaw=.359-Math.PI/2
const at=(u,t)=>[x0+dx*u-dz*t,z0+dz*u+dx*t]
const along=(x,z)=>(x-x0)*dx+(z-z0)*dz
const across=(x,z)=>(z-z0)*dx-(x-x0)*dz

export function atLochwehr(x,z,pad=0){
  if(x< -1297-pad||x> -1263+pad||z< -649-pad||z> -614+pad)return false
  const s=along(x,z),t=across(x,z)
  return s>-.66-pad&&s<27.3+pad&&t> -4.56-pad&&t<5.15+pad
}

// Die schmale Trennwand ist im 1-m-Raster nicht auflösbar. Die tiefe
// Bachsohle bleibt auf der Westseite, der Seitenkanal steigt stufenweise
// zum Oberwasser hin an. Beide behalten das Strömungsmaterial des Bachs.
const water=s=>-36.15+.148*s
export function lochGrade(edits,cover){
  for(let a=-1291;a<-1267;a++)for(let b=-648;b<-618;b++){
    const s=along(a,b),t=across(a,b)
    if(s<.17||s>22.38||cover(a,b)!=='water')continue
    let target
    if(s<16.85&&Math.abs(t)<1.39){
      target=water(s)
    }else if(s>8.48&&s<18.52&&t< -1.43){
      target=-33.44
    }else if(s>13.36&&t>Math.max(-.84,1.95-(s-13.23)*.59)&&t<4.25){
      // Unterhalb der Schwelle ist der Kolk tiefer als am Gerinneanfang.
      const q=Math.max(0,Math.min(1,(s-18.31)/2.73))
      target=-36.446+2.82*q*q*(3-2*q)
    }else continue
    const weight=Math.min(1,s/1.61,(22.38-s)/1.18)
    edits.set(a*8192+b,{a,b,target,weight})
  }
}

export function lochwehr({kit:k,ground},height){
  const wall=0x88867a,cap=0xb0ac9b,steel=0x505d5b
  const p=(u,t,y)=>{const [x,z]=at(u,t);return [x,y,z]}
  const box=(u,t,y,w,d,h,c,m=0,slope=0)=>k.box(...p(u,t,y),w,h,d,c,m,0,yaw,slope)
  const block=(l,r,b,t)=>ground.block([...at(l,b),...at(r,b),...at(r,t),...at(l,t)])
  // Die gemessenen Flügelwände treffen die Ufer in verschiedenen Winkeln.
  function side(s,t,u,v,top,width=.21){
    const [x,z]=at(s,t),[a,b]=at(u,v)
    const len=Math.hypot(a-x,b-z),angle=-Math.atan2(b-z,a-x)
    const floor=Math.min(height(x,z),height(a,b),height((x+a)/2,(z+b)/2),-36.89)-.18
    k.box((x+a)/2,(top+floor)/2,(z+b)/2,len+.04,top-floor,width,wall,3,0,angle)
    k.box((x+a)/2,top+.035,(z+b)/2,len+.051,.089,width+.042,cap,3,0,angle)
  }
  side(-.14,-1.42,-.14,1.45,-33.38,.24)
  side(-.14,1.43,13.24,1.35,-33.47,.266)
  side(-.14,-1.44,8.36,-1.49,-33.39)
  side(8.36,-1.49,8.36,-4.01,-33.23)
  side(8.36,-4.01,25.85,-3.99,-33.22)
  side(1.46,-.02,16.69,-.083,-33.49,.182)
  side(13.25,2.03,16.86,-.035,-33.45)
  side(16.82,-.035,17.79,-.064,-33.44)
  side(17.79,-.064,18.98,-1.46,-33.36)
  side(18.98,-1.46,19.87,-.79,-33.39)
  side(19.87,-.79,22.02,-1.01,-33.37)
  side(22.02,-1.01,25.85,-3.99,-33.22)
  side(14.97,6.96,19.44,4.31,-33.58,.267)
  side(19.44,4.31,24.41,4.22,-33.39,.29)
  side(24.41,4.22,32.35,5.38,-33.27)
  block(-.29,8.56,-1.59,1.61)
  block(8.24,21.96,-4.18,1.41)
  block(21.91,25.92,-4.18,-1.13)
  for(let i=0;i<7;i++)for(const dir of [-1,1]){
    // Versetzte Zwischenwände mit seitlichen Öffnungen.
    const s=1.72+i*1.72+(dir===1?.28:0)
    const y=water(s)+.294
    box(s,dir*(i%2?.877:.46),y-.52,.165,.741,1.04,0x797e74,3)
    box(s,dir*(i%2?.877:.46),y,.183,.763,.072,cap,3)
  }
  // Wehrkrone auf den beiden vermessenen Stirnkanten. An der
  // Auslaufkante zieht ein schmaler Streifen Strömung über den Stein.
  box(21.47,1.601,-33.974,.799,5.01,.719,0x6c7770,3)
  box(21.088,1.601,-33.588,.124,4.97,.082,0x98988e,3)
  box(21.18,1.68,-33.523,.697,3.91,.081,0x18669b,44,0.137)
  // Bedienplattform am rechten Ufer. Zwei Traversen mit Geländer
  // überspannen den schmalen Kanal, ihre Unterseiten bleiben sichtbar.
  box(11.62,-2.183,-33.327,6.33,1.322,.29,0xaaa38d,3)
  box(10.86,-3.269,-32.85,2.174,.93,.887,0x929b97)
  box(10.86,-3.269,-32.369,2.28,1.012,.096,0xb4b9ae)
  for(let i=0;i<5;i++)box(10.86,-2.796,-33.05+i*.096,1.88,.035,.039,0x535c58)
  for(const u of [15.46,18.41]){
    box(u,-1.685,-33.215,.671,4.68,.194,steel)
    for(let j=0;j<18;j++)box(u,-3.91+.254*j,-33.103,.686,.164,.049,0x898e84)
    for(const sign of [-1,1]){
      const s=u+sign*.312
      for(const t of [-3.92,-2.416,-.912,.59])box(s,t,-32.637,.062,.063,1.04,steel)
      for(const y of [-32.64,-32.121])k.wire(...p(s,-3.92,y),...p(s,.59,y),.055,0xa4aaa4)
    }
  }
  k.wire(...p(15.56,.59,-33.128),...p(21.12,-.362,-33.387),.218,0x627e74)
  for(let i=0;i<16;i++){
    const s=5.8+Math.sin(9.7*i)*2,t=3.32+Math.cos(i*1.69)*1.74,[x,z]=at(s,t)
    const d=.224+.254*Math.abs(Math.sin(i*17.4))
    k.ell(x,height(x,z),z,1.48*d,d,1.21*d,i%2?0x827960:0x948d73,32,0,i)
  }
}

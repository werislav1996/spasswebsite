// Rüttistaldenstrasse 8d, 8g und 8h. Grundrisse aus MOPUBE, Siloköpfe,
// Lage der Tore und Rundballen nach SWISSIMAGE 2024 ©swisstopo.
// Armaturen, Leiterkörbe und Stallfronten sind nachgebildet.
const iron=0x485357,zinc=0x909894,light=0xc2c4b7

export function silo({kit:k,height,ground},west,site,angle){
  const [x,z,r,top]=site??(west?[915.74,319.86,1.77,25.52]:[919.84,320.68,1.76,25.52])
  // Die 16-seitige Manschette muss auch zwischen ihren Eckpunkten
  // über die 31-seitige Silowand hinausragen.
  const diameter=2*(r+.018)/Math.cos(Math.PI/16)
  const cap=(y,d,h,c)=>k.cyl(x,y,z,d,h,d,c,6)
  function radial(angle){
    const a=Math.cos(angle),b=Math.sin(angle)
    return (u,y,v)=>[x+a*u-b*v,y,z+b*u+a*v]
  }
  const levels=Array.from({length:16},(_,i)=>{
    const [a,,b]=radial(i*Math.PI/8)(0,0,r+.15)
    return height(a,b)
  })
  const base=Math.max(...levels)+.16,bottom=Math.min(...levels)-.21
  k.cyl(x,(base+bottom)/2,z,diameter+.19,base-bottom,diameter+.19,0xa49f91,37)
  cap(base,diameter+.23,.104,0xc3bdae)
  const bands=west?9:8
  for(let i=0;i<bands;i++){
    const h=base+.25+i*(top-.61-base)/bands
    cap(h,diameter,i<2?.078:.047,i%3?zinc:0x6e7c7a)
  }
  cap(top-.24,diameter+.04,.13,iron)
  cap(top-.09,diameter+.17,.16,0xbec3b7)
  cap(top+.02,diameter+.19,.1,light)
  k.ell(x,top+.03,z,diameter,1.06,diameter,0xe8e4ce,6)
  cap(top+.55,.92,.16,zinc)
  cap(top+.7,.69,.21,iron)
  cap(top+.83,.94,.09,light)
  k.ell(x,top+.89,z,.95,.24,.95,0xb9bdb3,6)

  const ladder=radial(angle??(west ? .72 : -.26)),pipe=radial(site?angle+.76:west ? -.14 : .60)
  const foot=(point,v,radius)=>{
    const [a,,b]=point(0,0,v)
    ground.post(a,b,radius)
    return height(a,b)
  }
  const start=foot(ladder,r+.19,.31)+.32,end=top+.94
  for(const u of [-.246,.246]){
    const at=(h,v=.19)=>ladder(u,h,r+v)
    k.wire(...at(start),...at(end),.054,iron,'box')
    k.wire(...at(end),...at(end,-.075),.054,zinc)
    k.wire(...at(end,-.075),...at(top+.07,-.075),.054,zinc)
    for(let h=start+.13;h<top-.18;h+=1.48)
      k.wire(...at(h,-.086),...at(h),.057,zinc,'box')
  }
  const steps=Math.ceil((top-start)/.291)
  for(let i=0;i<=steps;i++){
    const h=start+(top-start)*i/steps
    k.wire(...ladder(-.25,h,r+.19),...ladder(.25,h,r+.19),.036,light)
  }
  // Halbrunde Schutzbügel mit drei Längsstreben.
  const cage=(i,h)=>ladder(.374*Math.cos(i*Math.PI/6),h,r+.19+.62*Math.sin(i*Math.PI/6))
  for(const h of [start+2.33,start+4.16,top-1.76,top+.53]){
    for(let j=0;j<6;j++)k.wire(...cage(j,h),...cage(j+1,h),.032,zinc)
    for(const d of [-1,1])k.wire(...ladder(.24*d,h,r+.19),...cage(d>0?0:6,h),.034,zinc)
  }
  for(const i of [1,3,5])k.wire(...cage(i,start+2.33),...cage(i,top+.53),.033,zinc)

  const coupling=foot(pipe,r+.31,.17)+.93
  const P=(h,d=r+.19)=>pipe(0,h,d)
  k.wire(...P(coupling),...P(top+.38),.129,0xb4b7aa)
  for(let h=coupling+.52;h<top;h+=1.65){
    k.wire(...P(h-.07),...P(h+.07),.181,iron)
    k.wire(...P(h,r-.027),...P(h),.084,iron,'box')
  }
  k.wire(...P(coupling),...P(coupling-.17,r+.5),.134,zinc)
  k.wire(...P(coupling-.13,r+.43),...P(coupling-.19,r+.54),.206,west?0x9d543b:0x4a696b)
  k.wire(...P(top+.35),...P(top+.68,r-.12),.13,zinc)
  k.wire(...P(top+.68,r-.12),...P(top+.68,.31),.13,zinc)
}

function barn({kit:k,height},f){
  const {x,z,dx,dz,len}=f,angle=-Math.atan2(dz,dx)
  const point=(a,h,t)=>[x+a*dx-t*dz,h,z+a*dz+t*dx]
  const box=(a,h,t,w,b,d,c,m=0)=>k.box(...point(a,h,t),w,b,d,c,m,0,angle)
  const beam=(l,a,r,b,t,w,c)=>k.wire(...point(l,a,t),...point(r,b,t),w,c,'box')
  const soil=u=>height(x+u*dx-.19*dz,z+u*dz+.19*dx)
  const low=Math.min(soil(.1),soil(len-.1),soil(len/2))-.19
  const wood=0x68513c
  const grille=(s,y,w,h)=>{
    box(s,y,.038,w,h,.123,0x343633)
    const n=Math.ceil(h/.152)
    for(let j=0;j<n;j++)box(s,y+h*((j+.5)/n-.5),.127,w-.11,.061,.113,0x978168,19)
    for(const d of [-1,1])box(s+d*(w/2-.044),y,.117,.09,h+.16,.162,wood,19)
    box(s,y-h/2,.118,w+.1,.092,.211,zinc,6)
  }
  const gate=(s,w,limit)=>{
    const y=Math.max(soil(s-w/2),soil(s),soil(s+w/2))
    const h=Math.min(limit,f.clear(s,w/2+.155)-y-.18)
    if(!(h>1.84))return
    box(s,y+h/2,.033,w+.24,h+.21,.119,0x38352c)
    box(s,y-.068,.12,w+.31,.151,.388,0xa39a84,37)
    const rails=w>2.25?2:1
    const width=w/rails
    for(let i=0;i<rails;i++){
      const mid=s-w/2+(i+.5)*width,sign=i===0?1:-1
      const boards=Math.ceil(width/.226)
      for(let j=0;j<boards;j++){
        const u=mid-width/2+width*(j+.5)/boards
        box(u,y+h/2,.124,width/boards-.016,h-.05,.078,
          [0x997150,0x866044,0x966c4c,0x856348][(i+j)%4],19)
      }
      const upper=h>2.68?h-.79:h-.13
      for(const b of [.219,upper])box(mid,y+b,.192,width-.07,.122,.076,wood,19)
      const at=width*.5-.087
      beam(mid-sign*at,y+.24,mid+sign*at,y+upper-.03,.188,.107,wood)
      if(h>2.68){
        box(mid,y+h-.429,.173,width-.228,.428,.062,0x445758,6)
        for(const a of [-.5,-.166,.166,.5])
          box(mid+a*(width-.235),y+h-.429,.231,.047,.484,.063,light)
      }
      box(mid+sign*(at-.052),y+1.05,.24,.05,.342,.084,iron)
      for(const b of [.21,upper])box(mid-sign*(at-.071),y+b,.247,.312,.066,.048,iron)
    }
    box(s,y+h+.098,.178,w+.4,.142,.27,zinc,6)
    for(const d of [-1,1])box(s+d*(w/2+.063),y+h/2,.079,.13,h+.153,.225,wood,19)
  }
  box(len/2,low+.314,.032,len,.65,.096,0xa49a86,37)
  if(len>30){
    // Lange Seitenwände mit wechselnden Feldern für die Stalllüftung.
    const n=Math.round(len/4.38),step=len/n
    for(let j=0;j<=n;j++){
      const u=.08+(len-.16)*j/n,h=f.clear(u,.052)
      if(h>low)box(u,(low+h)/2,.09,.158,h-low,.205,wood,19)
      if(j===n)break
      const s=step*(j+.5),top=f.clear(s,step/2-.23)
      if(top<low+2.36)continue
      const w=step-.31
      if(j===2&&dz>0)gate(s,1.69,2.22)
      else if((j+1)%4!==0)grille(s,top-.65,w-.13,.907)
      else{
        for(let a=-2;a<=2;a++)box(s+a*w/5,top-.76,.056,.086,1.46,.104,0x705643,19)
      }
      box(s,top-.115,.085,step-.035,.18,.175,wood,19)
    }
    const eave=f.clear(len/2)
    if(!Number.isFinite(eave))return
    k.wire(...point(0,eave,.349),...point(len,eave,.349),.136,zinc)
    for(const u of [.32,len-.32]){
      k.wire(...point(u,eave,.349),...point(u,eave-.33,.189),.113,zinc)
      k.wire(...point(u,eave-.33,.189),...point(u,low+.22,.189),.113,zinc)
      for(const h of [low+.52,eave-.62])box(u,h,.144,.165,.074,.249,iron)
    }
  }else if(len>8){
    const yard=dx<0,s=yard?len*.485:len*.54
    gate(s,4.35,3.79)
    // Das Tor folgt der Zufahrt. Die Lüftungsöffnung gehört unter
    // den seitlich versetzten First und bleibt oberhalb der Laufschiene.
    let ridge=s
    for(let u=1.18;u<len-1.18;u+=.12)if(f.clear(u)>f.clear(ridge))ridge=u
    const head=f.clear(ridge,1.06)
    if(head>soil(s)+4.91)grille(ridge,head-.51,1.96,.606)
    for(const u of [.16,len-.16]){
      const top=f.clear(u)-.108
      if(!Number.isFinite(top))continue
      beam(u,top,ridge,f.clear(ridge)-.108,.088,.149,wood)
      box(u,(top+low)/2,.07,.178,top-low,.166,wood,19)
    }
    const lamp=s+1.29,y=soil(s)+4.16
    if(y+.154<f.clear(lamp,.32)){
      box(lamp,y,.103,.53,.176,.262,iron,6)
      box(lamp,y-.079,.18,.462,.095,.218,0xeee2c0)
    }
    if(yard)gate(len-1.63,1.35,2.27)
    else grille(1.21,low+2.27,1.23,.68)
  }else if(len>4.8){
    if(dx>0)gate(len/2,3.36,3.265)
    else grille(len/2,low+2.426,len-.93,.949)
  }else if(len>3.93)grille(len/2,low+2.36,len-1.07,.72)
}

// Folierte Rundballen in der westlichen Hofzeile. Den Gang vor der
// Scheune auf der Ostseite des Stapels frei lassen.
function bales({kit:k,ground,height}){
  for(let row=0;row<12;row++)for(let col=0;col<3;col++){
    if(!col&&row>9)continue
    const x=901.5+col*1.31+row*.054,z=363.79+row*1.318-col*.048
    if(ground.occupied(x,z,.616))continue
    const y=height(x,z),tint=row>8?0xc4d6b4:[0xe2e1d1,0xebe9dc,0xdadbc9][(row+col)%3]
    ground.post(x,z,.634)
    k.cyl(x,y+.503,z,1.278,1.128,1.278,tint)
    k.ell(x,y+1.048,z,1.274,.31,1.274,tint)
    k.cyl(x,y+.272,z,1.305,.048,1.305,tint-0x151514)
  }
}

export function ruettiFarm(model,id,faces){
  if(id===191776774){
    for(const face of faces)if(face.len>1.55)barn(model,face)
    bales(model)
  }else if(id===192088708||id===192088709)silo(model,id===192088709)
  else return false
  return true
}

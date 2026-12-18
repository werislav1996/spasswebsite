// Feste Einbauorte. Die Schalen lassen den bestehenden Inhalt und alle
// Fütterungsgesten intakt. Das Bett erreicht Ted über den Wäschekorb.
const linen=0xffefcd, wood=0xa46943, gold=0xd79c47, ink=0x324557

export function mountModel(a,g,item){
  if(item.type==='art')picture(a,g,item)
  else if(item.type==='bowls'){
    for(const side of [-1,1])china(a,a.group(g,side*.36,0,0),item,side===1)
  }else if(item.type==='sill')windowBed(a,g,item)
}

function picture(a,g,{variant:i,color,w,h}){
  const {round,flat,cube,oval}=a
  const frame=[wood,ink,0x48384c,0x537662,0x714650][i]
  const m=a.group(g,0,1.936,0)
  round(m,frame,0,0,0,w,h,.072,.032)
  round(m,i===2?gold:linen,0,0,.037,w-.067,h-.067,.012,.005)
  flat(m,a.tex.gallery(i),0,0,.047,w-.159,h-.164)
  if(i===1||i===3)for(const s of [-1,1]){
    cube(m,color,s*w*.453,0,.046,.014,h-.116,.012)
    cube(m,color,0,s*h*.453,.046,w-.086,.014,.012)
  }
  if(i===2||i===4)for(const s of [-1,1])for(const t of [-1,1]){
    oval(m,gold,s*(w/2-.058),t*(h/2-.058),.044,.026,.026,.014)
  }
}

function china(a,g,{variant:i,color},water){
  const {ring,tube,oval,round,group}=a
  const c=water?[0x708d98,0x4b7488,0x6c919a,0x498679,0x525da1][i]:color
  const accent=[linen,0xe3f8ff,0x995316,0xe5f0b8,0xfddc85][i]
  a.porcelain(g,c,i)
  ring(g,accent,0,.102,0,.183,.015)
  tube(g,linen,0,.024,0,.128,.005,.128,32)
  if(i===0){
    ring(g,0x8a5740,0,.018,0,.211,.008)
    for(const side of [-1,1])round(g,c,.214*side,.066,0,.066,.029,.118,.014)
  }
  if(i===1){
    for(let n=0;n<2;n++)ring(g,accent,0,.036+n*.049,0,.208-n*.014,.004)
  }
  if(i===2)tube(g,0x85532a,0,.013,0,.235,.023,.235,8)
  if(i===3)for(let n=0;n<18;n++){
    const petal=group(g)
    petal.rotation.y=n*Math.PI/9
    oval(petal,c,0,.039,.201,.089,.064,.053)
  }
  if(i===4)ring(g,ink,0,.02,0,.209,.008)
  for(let j=0;j<12;j++){
    const stamp=group(g)
    stamp.rotation.y=j*Math.PI/6
    const motif=group(stamp,0,.061,.208)
    motif.rotation.x=-.285
    if(i===0){
      oval(motif,accent,0,-.004,0,.028,.022,.007)
      for(const s of [-1,0,1])oval(motif,accent,.012*s,.013-.004*Math.abs(s),0,.008,.009,.007)
    }else if(i===1){
      oval(motif,accent,0,.001,.003,.046,.017,.008)
      tube(motif,accent,.02,0,0,.013,.01,.013,3).rotation.x=Math.PI/2
    }else if(i===2){
      tube(motif,accent,0,0,0,.021,.009,.021,6).rotation.x=Math.PI/2
      tube(motif,linen,0,0,.005,.014,.008,.014,6).rotation.x=Math.PI/2
    }else if(i===3){
      for(let k=0;k<4;k++)oval(motif,accent,.011*Math.cos(k*Math.PI/2),.011*Math.sin(k*Math.PI/2),.008,.017,.017,.012)
    }else{
      for(const theta of [0,Math.PI/3,-Math.PI/3])oval(motif,accent,0,0,0,.008,.044,.008).rotation.z=theta
    }
  }
}

function windowBed(a,g,{variant:i,w,d,h,color}){
  const {round,oval,ring,tube,group,tex}=a
  const tray=group(g,0,h,0)
  const trim=[wood,0xebdfca,0xbc8551,0x477367,0x865870][i]
  for(const s of [-1,1]){
    const x=s*w*.394
    round(tray,trim,x,-.273,-.392,.066,.516,.083,.019)
    round(tray,trim,x,-.294,-.151,.061,.055,.643,.019).rotation.x=-.603
    for(const y of [-.458,-.207])oval(tray,gold,x,y,-.347,.027,.027,.018)
  }
  const cloth=tex.woven(['terracotta','cotton','knit','sage','berry'][i])
  if(i===2){
    const base=tube(tray,trim,0,-.124,0,.587,.074,.548,40)
    base.scale.z*=d/w
    const woven=tube(tray,cloth,0,-.047,0,.549,.094,.559,40)
    woven.scale.z*=d/w
  }else{
    round(tray,trim,0,-.124,0,w,.074,d,.036)
    round(tray,cloth,0,-.048,0,w-.026,.096,d-.024,.047)
  }
  if(i===0){
    for(const s of [-1,1])round(tray,color,.519*s,.037,0,.123,.187,.856,.06)
    round(tray,color,0,.031,-.388,1.092,.186,.149,.069)
    for(let j=0;j<23;j++)tube(tray,linen,.043*(j-11),-.163,.476,.007,.069,.008,5)
  }else if(i===1){
    for(let j=-3;j<=3;j++)oval(tray,j%2===0?0xe7f3e9:color,j*.146,.02,-.39,.282,.214+.123*Math.cos(j),.157)
    for(const s of [-1,1])oval(tray,linen,s*.51,.041,-.011,.126,.169,.691)
  }else if(i===2){
    for(let j=0;j<4;j++){
      const rim=ring(tray,j%2===0?0xc68a47:0xe1b466,0,.014+j*.027,0,w*.478,.019)
      rim.scale.y=.795
    }
    for(let j=0;j<20;j++)tube(tray,wood,.561*Math.cos(.31416*j),.052,.447*Math.sin(.31416*j),.012,.105,.013,6)
  }else if(i===3){
    for(const s of [-1,1]){
      for(const z of [-.391,.371])round(tray,trim,s*.543,.329,z,.051,.76,.051)
      round(tray,color,.295*s,.793,0,.663,.061,.889,.028).rotation.z=-s*.341
      round(tray,trim,.534*s,.047,0,.065,.148,.801,.025)
    }
    round(tray,wood,0,.908,0,.079,.076,.915,.026)
  }else{
    for(let j=0;j<13;j++){
      const angle=Math.PI*j/12
      oval(tray,j%2?0xd994a7:color,.488*Math.cos(angle),.04,-.4*Math.sin(angle),.191,.229,.183)
    }
    for(const s of [-1,1])for(let j=0;j<3;j++)oval(tray,j%2?0xd994a7:color,s*.503,.038,.123+j*.13,.149,.151,.173)
  }
}

const ivory=0xffebcf, wood=0xaf714c, oak=0xd49a63, walnut=0x754631,
  ochre=0xe5aa50, clay=0xd57555, rose=0xd79b98, green=0x81a695, deep=0x326360, blue=0x6695a8,
  brass=0xc8904c, cream=0xffefd9, ink=0x344249, mint=0xb1c9ab
const colors=[clay,blue,ochre,green,rose]
const side=[-1,1]

export function furnishings(a){
  const {group,cube,round,oval,tube,ring,flat,shadow,tex}=a
  function legs(g,w,d,h,c=walnut,r=.05){
    for(const i of side)for(const j of side)tube(g,c,i*w,h/2,j*d,r,h,.8*r,8)
  }
  function print(g,x,y,z,w,h,n){
    cube(g,wood,x,y,z,w,h,.045)
    cube(g,cream,x,y,z+.026,w*.92,h*.94,.013)
    flat(g,tex.art(n),x,y,z+.035,w*.78,h*.83)
  }
  function pot(g,x,y,z,r,c=clay){
    const obj=group(g,x,y,z)
    tube(obj,c,0,r*.58,0,r*.8,r*1.15,r*.57)
    ring(obj,c,0,r*1.1,0,r*.79,r*.06)
    tube(obj,walnut,0,r*1.12,0,r*.69,.015)
    for(let i=0;i<11;i++){
      const ang=i*2.4,stem=group(obj,0,1.1*r,0)
      stem.rotation.y=ang
      stem.rotation.z=.14+i*.116
      const l=r*(2.6-(i%4)*.25)
      tube(stem,deep,0,l*.32,0,.012,l*.68)
      oval(stem,[deep,green,0x53825e,0x80a452][i%4],0,l*.73,0,r*.51,l*.8,r*.88).rotation.z=.28
    }
    return obj
  }
  function light(g,x,y,z,h,style=0,c=ivory){
    const obj=group(g,x,y,z)
    tube(obj,brass,0,.03,0,.125,.06,.16)
    tube(obj,brass,0,h*.43,0,.023,h*.86)
    const r=Math.min(.25,h*.34)
    if(style===1||style===4)oval(obj,c,0,h*.89,0,r*2,r*(style===1?2:2.8),r*2)
    else tube(obj,c,0,h*.87,0,r*[.82,1,.56,.7][style],r*1.45,r,28)
    ring(obj,brass,0,h*.87-r*.7,0,r,.012)
    oval(obj,0xffedb5,0,h*.87-r*.68,0,r,r*.42,r)
    const halo=flat(obj,tex.shade('halo'),0,h*.87,r+.025,r*5.5,r*5.5)
    halo.name='glow'
  }
  function cushion(g,x,y,z,w,d,h,c,n=0,tilt=0){
    const obj=group(g,x,y,z)
    obj.rotation.z=tilt
    const cloth=h>d&&(c===green||c===clay)?tex.woven(c===green?'sage':'terracotta'):null
    round(obj,cloth||c,0,0,0,w,h,d,h*.4)
    if(cloth)return obj
    if(h<d)round(obj,ivory,0,-.006,0,w-.035,.012,d+.006,.006)
    else for(const s of side)round(obj,ivory,s*w*.28,0,d*.496,.024,h*.61,.009,.004)
    if(h>=d)return obj
    if(n%2)for(const k of side)cube(obj,n===1?cream:ochre,k*w*.32,h*.5,0,.026,.005,d*.75)
    else for(let i=0;i<=n;i++){
      const ang=i*Math.PI*2/Math.max(1,n)
      oval(obj,ivory,Math.sin(ang)*.14,h*.51,Math.cos(ang)*.14,.05,.009,.05)
    }
    return obj
  }
  function books(g,x,y,z,w,n){
    for(let i=0;i<n;i++){
      const h=.21+.036*((i*7+2)%5),v=x+w*(i+.5)/n
      cube(g,[clay,deep,ochre,blue,cream,green,rose][i%7],v,y+h/2,z,w/n-.006,h,.21)
      cube(g,cream,v,y+h*.81,z+.107,w/n*.82,.018,.008)
    }
  }
  function cabinet(g,w,h,d,c=green,n=2){
    round(g,c,0,h*.5,0,w,h,d,.024)
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5)
      cube(g,walnut,x,h*.5,d*.5,w/n-.025,h-.12,.012)
      round(g,c,x,h*.5,d*.5+.01,w/n-.035,h-.13,.045,.016)
      cube(g,brass,x,h*.73,d*.5+.055,.145,.024,.037)
    }
    round(g,oak,0,h-.023,0,w+.04,.053,d+.055,.018)
  }
  function carton(g,w,d,h=.39,variant=0){
    const c=[0xc8935c,0xc39e71,0xb58451,0xd4a26f,0xba8f6e][variant]
    cube(g,0x926443,0,.017,0,w,.034,d)
    for(const s of side){
      cube(g,c,s*(w/2-.012),h/2,0,.024,h,d)
      cube(g,c,0,h/2,s*(d/2-.012),w,h,.024)
      cube(g,oak,s*(w/2+.07),h+.046,0,.18,.016,d*.97).rotation.z=.5*s
      cube(g,0xae713e,0,h*.59,s*d*.501,.137,h*.84,.008)
      for(let j=0;j<=variant;j++)cube(g,deep,w*.3,.087+j*.026,s*d*.507,.13,.015,.01)
      for(let i=0;i<3;i++)oval(g,walnut,-.22+i*.043,h*.56+(i===1?.021:0),s*d*.51,.032,.043,.012)
      oval(g,walnut,-.178,h*.56-.044,s*d*.51,.08,.051,.012)
    }
  }
  function bed(g,w,d,h,c,i){
    cushion(g,0,h/2,0,w,d,h,c,i)
    for(const j of side)round(g,c,j*(w*.5-.06),h,0,.14,.22,d,.065)
    round(g,c,0,h,-d*.43,w,.24,.14,.063)
  }
  function cave(g,w,d,c,i,flip=false){
    const inner=group(g)
    if(flip)inner.rotation.y=Math.PI
    round(inner,c,0,.03,0,w,.06,d)
    const arch=group(inner,0,.07,0)
    // Offener Bogen mit realem Innenraum.
    for(let k=0;k<=16;k++){
      const phi=k*Math.PI/16
      cube(arch,k%7===0?ivory:c,Math.cos(phi)*(w/2-.057),Math.sin(phi)*.65,0,.14,.148,d).rotation.z=phi
    }
    oval(inner,c,0,.354,-d*.422,w*.926,.71,.121)
    oval(inner,deep,0,.31,-d*.39,w*.7,.58,.07)
    for(const s of side)tube(inner,i%2?rose:c,s*.26,.67,0,.005,.26,.12,5).rotation.z=-s*.24
  }
  function bowl(g,c,water){
    const skin=group(g)
    a.porcelain(skin,c)
    ring(skin,ivory,0,.102,0,.183,.018)
    tube(skin,ivory,0,.024,0,.128,.005,.128,32)
    a.merge(skin).userData.live=true
    const fill=group(g,0,.083,0)
    fill.userData.skin=skin
    const m=tube(fill,water?0x82cad7:0x974826,0,0,0,.158,.006,.158,32)
    m.userData.live=true
    if(!water){
      // Die verschiedenen Stücke teilen sich eine einzige Instanz-Geometrie.
      const T=globalThis.THREE, node=new T.Object3D(),color=new T.Color()
      const bits=new T.InstancedMesh(new T.SphereGeometry(1,10,6),new T.MeshLambertMaterial(),36)
      bits.userData.live=true
      fill.add(bits)
      fill.userData.menu=i=>{
        const tint=[0xb9674a,0xc08648,0xd69769,0x9a4427,0x9e5e33,0x7e4a26][i]
        bits.count=[24,12,8,27,36,7][i]
        const size=[.033,.044,.052,.032,.022,.035][i]
        m.material.color.set(tint)
        for(let n=0;n<bits.count;n++){
          const phi=n*2.4, r=(.145-size)*Math.sqrt(n/bits.count)
          node.position.set(r*Math.cos(phi),.01+.006*(n%3),r*Math.sin(phi))
          node.rotation.y=phi
          node.scale.set(size,size*(i===1?.57:.82),size*(i===5?.62:.93))
          node.updateMatrix()
          bits.setMatrixAt(n,node.matrix)
          bits.setColorAt(n,color.set(tint).multiplyScalar(.82+.16*(n%4)))
        }
        bits.instanceMatrix.needsUpdate=true
        bits.instanceColor.needsUpdate=true
      }
      fill.userData.menu(0)
    }
    else for(let i=1;i<4;i++)oval(fill,0xdffaff,.06,.005,(i-2)*.021,.02*i,.003,.008).userData.live=true
    return fill
  }
  function shelf(g,w,d,h){
    for(const s of side)cube(g,wood,s*(w/2-.032),h/2,0,.064,h,d)
    cube(g,walnut,0,h/2,-d*.47,w,h,.03)
    const rows=Math.floor(h/.4)
    for(let j=0;j<=rows;j++){
      const y=j*(h-.09)/rows+.045
      cube(g,oak,0,y,0,w,.064,d)
      if(j===rows)break
      books(g,-w*.44,y+.032,0,w*.52,8+j)
      if(j%2===0)tube(g,cream,w*.28,y+.168,0,.069,.26,.146)
      else oval(g,ochre,w*.29,y+.15,0,.23,.23,.23)
    }
  }
  function seat(g,w,d,h,c){
    legs(g,w/2-.1,d/2-.1,h-.1,walnut,.055)
    round(g,oak,0,h-.112,0,w,.083,d)
    cushion(g,0,h-.055,0,w,d,.11,c,1)
  }
  function stand(g,x,z,h,c,d=.8,w=.82){
    tube(g,oak,x,h*.48,z,.126,h*.95)
    for(let i=0;i<(h-.07)/.055;i++)ring(g,0xe9c79b,x,.026+i*.055,z,.125,.016)
    round(g,c,x,h-.046,z,w,.092,d,.042)
  }
  function build(g,k,w,d,h,active){
    switch(k){
      case 'blanket':{
        cabinet(g,w,.39,d,0xb7784d,4)
        round(g,0xe0a775,0,.414,0,w+.07,.08,d+.043)
        shadow(g,-1.02,-.35,.85,.62,.522);shadow(g,1.09,-.381,.71,.5,.522)
        const knit=round(g,tex.woven('knit'),0,.464,.026,w+.095,.112,d+.07,.054)
        active.blanket=knit
        round(g,tex.woven('knit'),0,.345,d*.5+.035,w+.05,.272,.072,.03)
        for(let i=0;i<93;i++){
          const x=(i-46)*.029
          tube(g,ivory,x,.182,d*.5+.055,.007,.065+.018*Math.cos(i*1.8),.009,5).rotation.z=.1*Math.sin(i)
        }
        cushion(g,-1.053,.71,-.37,.694,.263,.522,green,3,.14).rotation.x=-.115
        cushion(g,1.09,.657,-.4,.59,.224,.39,clay,2,-.16).rotation.x=-.185
        break
      }
      case 'sofa':{
        legs(g,.49,.86,.13)
        round(g,deep,0,.243,0,w,.32,d,.12)
        round(g,green,-.48,.61,0,.25,.86,d,.11)
        for(const s of side){
          round(g,green,.08,.386,s*.442,w-.25,.168,.87,.079)
          round(g,green,-.32,.707,s*.44,.28,.55,.844,.11).rotation.z=.17
          round(g,green,0,.47,s*.965,w,.44,.185,.09)
        }
        cushion(g,.105,.51,-.29,.72,.71,.1,ivory,1,.01)
        cushion(g,-.139,.69,-.651,.32,.395,.454,ochre,3,.35)
        break
      }
      case 'tree':
        round(g,0xdbc5a6,0,.043,0,w,.086,d)
        stand(g,-.25,.25,.65,green,.74,.68);stand(g,.22,-.32,1.31,0xe9c79b,.71,.72)
        tube(g,ink,-.07,1.14,-.12,.006,.26)
        oval(g,ochre,-.07,.96,-.12,.15,.15,.15)
        break
      case 'table':case 'terrace':case 'dining':{
        const [lx,lz]=k==='table'?[.54,.32]:k==='terrace'?[.44,.41]:[.66,.55]
        legs(g,lx,lz,h-.07,wood,.055)
        round(g,oak,0,h-.035,0,w,.07,d,.032)
        if(k==='dining')round(g,tex.woven('cotton'),0,h+.006,0,w*.44,.012,d)
        if(k==='table'){
          cube(g,deep,-.27,h+.024,.014,.42,.048,.31).rotation.y=.18
          cube(g,cream,-.27,h+.065,.026,.38,.04,.27).rotation.y=.1
        }
        pot(g,.21,h+.014,-.055,.13,green)
        break
      }
      case 'box':case 'carton':carton(g,w,d,h);break
      case 'cave':cave(g,w,d,clay,1,true);break
      case 'tv':
        g.rotation.y=Math.PI/2
        cabinet(g,d,.48,w,green,3)
        cube(g,ink,0,.999,0,1.59,.889,.075)
        cube(g,0x435862,0,1,.04,1.518,.819,.026)
        for(const s of side)cube(g,ink,s*.5,.55,.042,.068,.18,.15)
        break
      case 'shelf':g.rotation.y=-Math.PI/2;shelf(g,d,w,h);break
      case 'lamp':light(g,0,0,0,h,2,ochre);break
      case 'food':case 'water':active[k]=bowl(g,k==='water'?blue:clay,k==='water');break
      case 'kitchen':
        cabinet(g,w,h,d,green,7)
        for(const s of side)for(let i=0;i<2;i++)tube(g,ink,-1.75+s*.178,.937,-.22+i*.361,.143,.018)
        round(g,ivory,.02,.95,0,.94,.09,.625)
        oval(g,0x79a89e,.02,.995,0,.774,.018,.47)
        tube(g,brass,.02,1.12,-.283,.032,.32)
        cube(g,brass,.02,1.27,-.157,.063,.063,.27)
        cube(g,ivory,-1.75,1.88,-.03,1.027,.16,.73)
        cube(g,cream,-1.75,2.32,-.19,.53,.765,.37)
        pot(g,2.19,h,0,.144,clay)
        for(let j=0;j<3;j++){tube(g,colors[j],.77+j*.225,1.083,-.19,.092,.321);tube(g,wood,.77+j*.225,1.25,-.19,.098,.03)}
        break
      case 'fridge':
        round(g,0xe2e0ce,0,1.06,0,w,2.12,d,.083)
        round(g,ivory,0,1.362,.397,w-.05,1.438,.16,.075)
        round(g,ivory,0,.34,.4,w-.05,.557,.16,.072)
        cube(g,brass,-.371,1.03,.501,.041,.467,.065)
        cube(g,cream,.114,1.49,.484,.33,.365,.012).rotation.z=.15
        for(let j=0;j<4;j++)cube(g,wood,.114,1.401+j*.047,.495,.175,.015,.006)
        oval(g,clay,.134,1.629,.5,.07,.07,.036)
        break
      case 'chair':case 'stool':seat(g,w,d,h,clay);if(k==='chair')round(g,oak,0,.691,.29,.67,.677,.09);break
      case 'hutch':g.rotation.y=Math.PI;cabinet(g,w,h,d,wood);pot(g,.23,h,0,.194,cream);break
      case 'bed':
        legs(g,1.15,1.05,.675,wood,.083)
        round(g,oak,0,.709,0,w,.127,d)
        round(g,ivory,0,.801,0,w,.142,d)
        round(g,rose,0,1.045,-1.1,w,.795,.199,.093)
        round(g,tex.woven('berry'),0,.876,.174,w+.052,.128,d-.303,.061)
        round(g,tex.woven('cotton'),0,.925,-.312,w+.055,.11,.35)
        for(const s of side)cushion(g,s*.6,.966,-.764,1.077,.468,.255,cream,2,s*.06)
        break
      case 'wardrobe':g.rotation.y=Math.PI/2;cabinet(g,d,h,w,0xc28a62,3);break
      case 'nightstand':cabinet(g,w,h,d,wood,1);light(g,0,h,0,.58);break
      case 'laundry':case 'bathbasket':
        tube(g,wood,0,h*.449,0,w*.47,h*.897,w*.39)
        for(let i=0;i<13;i++)ring(g,oak,0,h*(i+.5)/13,0,w*(.4+.006*i),.021)
        oval(g,ivory,0,h-.062,0,w*.97,.226,d*.97)
        for(let k=0;k<3;k++)round(g,[rose,blue,cream][k],(k-1)*.172,h+.03,k*.094-.152,.426,.106,.32).rotation.z=k*.07
        break
      case 'basket':bed(g,w,d,h,green,0);break
      case 'dresser':g.rotation.y=Math.PI;cabinet(g,w,h,d,ivory,3);pot(g,-.5,h,0,.218);break
      case 'sink':
        cabinet(g,w,h,d,blue,3)
        round(g,cream,-.12,h+.044,0,1.06,.121,.675)
        oval(g,0x89c2c4,-.12,h+.104,0,.817,.019,.513)
        tube(g,brass,-.12,1.145,-.313,.027,.41)
        cube(g,brass,-.12,1.343,-.181,.055,.047,.26)
        pot(g,.707,h,0,.153,ivory)
        active.drop=oval(g,0x75bcd6,-.12,1.223,-.064,.041,.06,.041)
        active.drop.userData.live=true
        oval(g,brass,-.12,2,-.347,1.36,1.36,.058)
        oval(g,0xb4d5d6,-.12,2,-.311,1.28,1.28,.051)
        break
      case 'tub':
        round(g,ivory,0,h/2,0,w,h,d,.25)
        oval(g,0x95c9c5,0,h-.055,0,w-.159,.161,d-.17)
        for(let i=0;i<7;i++)oval(g,cream,Math.sin(i*3.93)*.287,h+.023,Math.cos(i*2.2)*.75,.145,.115,.145)
        break
      case 'litter':
        round(g,green,0,.03,0,w,.06,d)
        active.sand=round(g,0xe1c598,0,.109,0,w-.04,.066,d-.04)
        active.sand.userData.live=true
        active.grains=[]
        for(let j=0;j<12;j++){
          const clump=oval(g,0xb1916c,.509*Math.sin(j*2.4),.142,.334*Math.sin(j*3.7),.068+.015*(j%3),.023,.065)
          clump.userData.live=true
          active.grains.push(clump)
        }
        for(const s of side){round(g,green,s*(w-.07)/2,.167,0,.07,.29,d);round(g,green,0,.16,s*(d-.07)/2,w,.29,.07)}
        break
      case 'towel':seat(g,w,d,h,cream);for(let i=0;i<3;i++)round(g,i===1?green:cream,-.4,h+.046+i*.081,0,.321,.078,.536);break
      case 'rail':cube(g,brass,0,h,0,.055,.056,d);round(g,tex.woven('cotton'),.061,1.16,0,.093,.93,.84);break
      case 'step':case 'perch':case 'summit':stand(g,0,0,h,k==='step'?clay:k==='perch'?ochre:green,d,w);break
      case 'board':
        round(g,wood,0,.105,0,w,.195,d)
        for(let j=0;j<24;j++)cube(g,ivory,0,.206,(j-11.5)*.068,w-.08,.017,.033)
        break
      case 'toyShelf':shelf(g,w,d,h);break
      case 'hammock':
        for(const s of side)tube(g,wood,s*.81,.505,0,.069,1.01)
        for(let j=-9;j<=9;j++)cube(g,(j%3===0?ivory:clay),j*.085,.605+j*j*.0038,0,.091,.044,d*.91).rotation.z=j*.079
        break
      case 'tunnel':
        for(let j=0;j<24;j++){
          const phi=j*Math.PI/12
          cube(g,j%3===0?0x82a6af:blue,Math.cos(phi)*.484,.491+Math.sin(phi)*.484,0,.038,.136,d).rotation.z=phi
        }
        for(let j=-3;j<=3;j++)ring(g,ochre,0,.498,j*.298,.5,.025).rotation.x=0
        break
    }
  }
  function custom(g,{type,w,d,h,color:c,variant:i}){
    switch(type){
      case 'nest':
        if(i===0||i===3)bed(g,w,d,h,c,i)
        else{
          oval(g,c,0,h*.48,0,w,h,d)
          const rim=ring(g,i===2?walnut:c,0,h*.77,0,w*.409,.067)
          rim.scale.y=d/w
          if(i===4)for(let k=0;k<9;k++)oval(g,rose,.47*Math.cos(k*.698),h,.368*Math.sin(k*.698),.195,.141,.197)
          else if(i===2)for(let k=0;k<3;k++)ring(g,oak,0,h*.48+k*.041,0,w*.437,.024).scale.y=d/w
          else oval(g,ivory,.05,h*.754,0,w*.71,.074,d*.71)
        }
        if(i===3)for(const s of side)round(g,oak,.405*s,.278,-.411,.091,.5,.113)
        break
      case 'pillow':
        if(i===0||i===3){
          const leaves=i===0?6:4
          for(let j=0;j<leaves;j++){
            const phi=j*2*Math.PI/leaves
            oval(g,c,.226*Math.cos(phi),h*.45,.218*Math.sin(phi),.433,.151,.394)
          }
          oval(g,i===0?ochre:mint,0,.087,0,.446,.167,.423)
        }else if(i===2){
          tube(g,c,0,h/2,0,.395,h,.416,8)
          ring(g,ivory,0,h,0,.356,.01)
        }else{
          cushion(g,0,h/2,0,w,d,h,c,i)
          for(const s of side)for(const t of side)oval(g,i===1?cream:rose,s*w*.464,h*.45,t*d*.46,.096,.104,.094)
        }
        break
      case 'post':
        round(g,wood,0,.041,0,w,.082,d)
        if(i%2===0)stand(g,0,0,h,c,d,w)
        else{
          for(const s of side){
            tube(g,oak,s*.216,.429,0,.087,.796)
            for(let n=0;n<13;n++)ring(g,i===1?ivory:c,s*.216,.112+.054*n,0,.088,.019)
          }
          tube(g,c,0,h-.045,0,.398,.09,.4,24)
        }
        for(let j=0;j<(i===4?3:1);j++){
          const x=.255-j*.24
          tube(g,ink,x,h-.195,.235,.008,.39)
          oval(g,colors[(i+1+j)%5],x,h-.402,.235,.12,.12,.12)
        }
        if(i===2)round(g,ivory,0,h+.057,-.327,w,.178,.134)
        if(i===3)round(g,mint,0,h+.08,-.298,w*.732,.21,.116)
        break
      case 'box':{
        const high=.34+.017*i
        carton(g,w,d,high,i)
        const front=d*.5+.015
        if(i===0)for(const s of side)cube(g,clay,s*.296,high*.73,front,.173,.057,.01).rotation.z=.43
        if(i===1)for(const s of side)tube(g,ochre,s*.254,.137,front,.066,.014,.065,3).rotation.x=Math.PI/2
        if(i===2)cube(g,ochre,0,.156,front,w,.083,.013)
        if(i===3)for(let j=0;j<4;j++)cube(g,green,-.32+j*.209,high-.05,front,.151,.104,.022)
        if(i===4)for(const s of side)oval(g,rose,s*.107,.227,front,.23,.104,.043).rotation.z=.45*s
        break
      }
      case 'igloo':
        cave(g,w,d,c,i)
        if(i===1)for(let j=0;j<5;j++)cube(g,cream,(j-2)*.177,.689-.031*Math.abs(j-2),.48,.094,.141,.04)
        if(i===2)for(const s of side)cube(g,walnut,s*.547,.117,0,.047,.045,d)
        if(i===3)for(const s of side)round(g,wood,s*.289,.738,0,w*.588,.058,d,.023).rotation.z=-s*.39
        if(i===4)oval(g,rose,0,.736,0,.178,.192,.178)
        break
      case 'rug':{
        const weave=tex.woven(['rug','cotton','knit','moss','berry'][i])
        if(i===0||i===4)a.mat(g,weave,0,0,w,d,.025)
        else round(g,weave,0,.014,0,w,.024,d)
        if(i===1||i===2)for(const s of side)for(let j=0;j<20;j++)cube(g,i===1?ivory:c,w*.49*s,.018,(j-9.5)*.051,.097,.014,.027)
        break
      }
      case 'fountain':
        tube(g,c,0,.093,0,w*.48,.186,w*.43)
        tube(g,0x8ed1df,0,.19,0,w*.42,.019)
        tube(g,ivory,0,.239,0,.07,.165+.02*i,.084)
        for(let j=0;j<=i;j++)oval(g,0x9ed4e1,.072*Math.cos(j*1.31),.305+i*.01,.075*Math.sin(j*1.31),.071,.14,.071)
        break
      case 'lamp':light(g,0,0,0,1.2+i*.125,i,c);break
      case 'bench':
        seat(g,w,d,h,c)
        if(i%2)for(let j=0;j<6;j++)round(g,c,(j-2.5)*w*.163,.583,-.361,.171,.362+.094*Math.sin(j*.628),.106)
        else round(g,c,0,.583,-.361,w,.31+i*.04,.13)
        if(i===2||i===4)for(const s of side)cushion(g,s*.581,.571,-.117,.215,.31,.257,i===2?ivory:rose,1)
        break
      case 'shelf':
        shelf(g,w,d,h)
        cube(g,c,0,h-.012,0,w,.05,d)
        if(i===0)for(const s of side)cube(g,wood,s*w*.443,.303,.369,.068,.611,.047)
        if(i===1)ring(g,clay,.319,.336,.372,.124,.028).rotation.x=0
        if(i===2)for(const s of side)round(g,oak,s*w*.234,.342,.356,w*.447,.576,.032)
        if(i===3)pot(g,.327,.09,.266,.13,c)
        if(i===4)books(g,-.392,.124,.204,.69,9)
        break
    }
  }
  return {build,print,pot,custom,seat}
}

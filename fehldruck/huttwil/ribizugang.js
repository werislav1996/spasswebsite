// Nordportal der PU Ost. AV-Wange am Bahndamm und Belagsgrenzen bis
// zur Spitalstrasse aus MOPUBE © Kanton Bern. Der Höhenverlauf folgt
// swissALTI3D ©swisstopo, Fugen, Geländer und Möblierung sind modelliert.
// s zeigt Richtung Ribimatte, d Richtung Osten, in lokalen Metern.
const x0=-183.09,z0=-261.615,dx=.0235,dz=-.999724,yaw=-Math.atan2(dz,dx)
const at=(s,d)=>[x0+dx*s-dz*d,z0+dz*s+dx*d]
const point=(s,d,y)=>{const [x,z]=at(s,d);return [x,y,z]}
const along=(x,z)=>(x-x0)*dx+(z-z0)*dz
const across=(x,z)=>(z-z0)*dx-(x-x0)*dz
const ring=(l,r,a,b)=>[...at(l,a),...at(l,b),...at(r,b),...at(r,a)]
const clamp=t=>Math.min(1,Math.max(0,t))
const joint=1.385,lip=7.735,end=22.52,inside=2.24,outside=2.78
const grade=s=>s<=lip?-7.83-.353*(s-joint)/(lip-joint):-8.183-.078*(s-lip)
const top=s=>-2.395-5.064*(s-joint)/(lip-joint)
const concrete=0xb1aba1,cap=0xd1cbbd,steel=0x52656a,bright=0xb8c0b9,dark=0x404845

// Das ursprüngliche Raster interpoliert mitten durch die beiden Wangen.
// Das Bett unter die Platten absenken und zum Vorplatz hin auslaufen lassen.
export function ribiBett(changes,terrain){
  for(let x=-187;x<=-178;x++)for(let z=-285;z<=-263;z++){
    const s=along(x,z),d=Math.abs(across(x,z)),key=x*8192+z
    const w=clamp((end+1.1-s)/2.3)*clamp((4.25-d)/1.04)
    if(!w)continue
    const old=changes.get(key),h=terrain(x,z)
    const base=old?h+(old.target-h)*old.weight:h
    const gap=s<lip?.16:.033
    const target=Math.min(base,grade(s)-gap)
    changes.set(key,{a:x,b:z,target:base+(target-base)*w,weight:1})
  }
}

export function ribiBoden(add){
  const level=(x,z)=>grade(along(x,z))
  add(ring(joint,lip,-inside,inside),'concrete',level)
  // Beide Längskanten am Ende der Wangen an den breiteren Vorplatz
  // anschliessen, ohne eine zweite Kante quer auf die Fahrbahn zu legen.
  add([...at(lip,-inside),...at(lip,inside),...at(lip+1.22,2.61),...at(lip+1.22,-2.61)],'concrete',level)
  add(ring(lip+1.22,end,-2.61,2.61),'concrete',level)
}

// Ein geneigter Quader würde an der Stirnseite in den Tunnel ragen.
// Die Flügelwände und ihre Abdeckplatten haben senkrechte Stirnflächen.
function wings({THREE:T,material,root,height}){
  const walls=[],lids=[],banks=[]
  function quad(out,a,b,c,d){out.push(...a,...b,...d,...b,...c,...d)}
  for(const dir of [-1,1]){
    function solid(out,a,b,start=true,finish=true){
      if(dir<0){a.reverse();b.reverse()}
      for(let j=0;j<4;j++)quad(out,a[j],b[j],b[(j+1)%4],a[(j+1)%4])
      if(start)quad(out,...a)
      if(finish)quad(out,...b.reverse())
    }
    const p=(s,d,h)=>point(s,d*dir,h)
    const section=(s,a,b,lo,hi)=>[p(s,a,lo),p(s,b,lo),p(s,b,hi),p(s,a,hi)]
    const wall=s=>section(s,inside,outside,grade(s)-.41,top(s)-.12)
    const lid=s=>section(s,inside-.035,outside+.039,top(s)-.12,top(s))
    solid(walls,wall(joint),wall(lip))
    solid(lids,lid(joint),lid(lip))
    // Hinterfüllung am schrägen Ausschnitt. Bis über das erste intakte
    // Rasterdreieck führen, den oberen Abschluss unter der Mauerkrone halten.
    const bank=s=>{
      const inner=top(s)-.225,outer=height(...at(s,4.37*dir))-.05
      return [p(s,outside-.01,grade(s)-.35),p(s,4.37,grade(s)-.35),p(s,4.37,outer),p(s,outside-.01,inner)]
    }
    for(let i=0;i<13;i++){
      const t=(lip-joint)/13
      solid(banks,bank(joint+i*t),bank(joint+(i+1)*t),i===0,i===12)
    }
  }
  for(const [pts,tone,mode,name] of [[walls,concrete,4,'Flügel'],[lids,cap,4,'Decksteine'],[banks,0x6b8444,23,'Böschung']]){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
    g.computeVertexNormals()
    const mesh=new T.Mesh(g,material(tone,mode))
    mesh.name='Ribimatte · '+name
    mesh.layers.enable(2)
    root.add(mesh)
  }
}

// Offener Unterstand -13444610, swissBUILDINGS3D ©swisstopo. Die beiden
// Dachflächen samt 22 cm starker Blende kommen bereits aus houses.js.
// Für die modellierten Rahmen die leicht gedrehte Traufe als Achse nehmen.
function velodach({kit:k,height,ground}){
  const len=Math.hypot(19.92,.52),c=19.92/len,s=.52/len,angle=-Math.atan2(s,c)
  const xy=(u,v)=>[-179.98+c*u+s*v,-272.91+s*u-c*v]
  const p=(u,v,y)=>{const [x,z]=xy(u,v);return [x,y,z]}
  const beam=(u,v,y,l,w,h,col,m=0)=>k.box(...p(u,v,y),l,h,w,col,m,0,angle)
  const pipe=(a,b)=>k.wire(...p(...a),...p(...b),.092,bright)
  const soffit=-5.83-.22,head=soffit-.164,overhang=.74,bay=(len-2*overhang)/4
  for(let i=0;i<=4;i++){
    const u=overhang+i*bay
    // Durchgehende Querträger mit oberem und unterem Flansch.
    beam(u,2.665,soffit-.082,.032,5.21,.144,steel)
    for(const y of [soffit-.005,head+.01])beam(u,2.665,y,.165,5.21,.021,steel)
    for(const v of [.71,4.62]){
      const y=height(...xy(u,v))
      beam(u,v,y-.018,.329,.329,.278,concrete,4)
      beam(u,v,y+.136,.252,.252,.032,dark)
      for(const a of [-.093,.093])for(const b of [-.093,.093])
        k.cyl(...p(u+a,v+b,y+.158),.027,.024,.027,bright)
      beam(u,v,(y+.148+head)/2,.121,.121,head-y-.148,steel)
      beam(u,v,head-.024,.177,.251,.051,dark)
      ground.post(...xy(u,v),.196)
    }
    if(i<4){
      // Mittig eingefasste Leuchten über der freien Durchfahrt.
      const m=u+bay/2
      for(const v of [.71,2.665,4.62])
        beam(m,v,soffit-.059,bay-.032,.088,.129,steel)
      beam(m,2.665,soffit-.14,1.506,.188,.046,dark)
      beam(m,2.665,soffit-.178,1.402,.134,.034,0xfff9e3,12)
    }
    if(i===0||i===4){
      const d=u+(i===0?.127:-.127),v=4.703,y=height(...xy(d,v))
      pipe([d,5.378,-5.956],[d,5.378,-6.144])
      pipe([d,5.378,-6.144],[d,v,-6.396])
      pipe([d,v,-6.396],[d,v,y-.047])
      for(const h of [y+.313,-6.641])beam(d,v,h,.123,.134,.048,dark)
    }
  }
  beam(len/2,5.379,-5.931,len,.119,.127,steel)
  beam(len/2,5.441,-5.873,len,.037,.033,bright)
}

export function ribizugang(model,{velo}={}){
  const {kit:k,height,ground}=model
  const box=(s,d,y,l,w,h,c,m=0,tilt=0)=>k.box(...point(s,d,y),l,h,w,c,m,0,yaw,tilt)
  const rod=(a,b,r,c=steel,shape='tube')=>k.wire(...point(...a),...point(...b),r,c,shape)
  const base=(s,d)=>height(...at(s,d))
  wings(model)
  for(const dir of [-1,1]){
    const edge=inside*dir,rail=(inside+.234)*dir,hand=dir*2.115
    // Auch die steile Hinterfüllung sperren. Der interpolierte Boden
    // liegt hier unter dem sichtbaren Hang zwischen Krone und Damm.
    ground.block(ring(joint,lip,edge,4.32*dir))
    // Geländer auf der schrägen Krone, Handlauf unabhängig davon
    // parallel zur wesentlich flacheren Gehlinie im Einschnitt.
    for(const h of [.13,.58,1.07]){
      rod([joint,rail,top(joint)+h],[lip,rail,top(lip)+h],h>1?.062:.039,h>1?bright:steel)
    }
    for(let i=0;i<=48;i++){
      const s=joint+(lip-joint)*i/48
      if(i%8===0){
        rod([s,rail,top(s)-.035],[s,rail,top(s)+1.089],.073,steel,'box')
        box(s,rail,top(s),.151,.158,.088,bright,0,Math.atan(-5.064/(lip-joint)))
      }else rod([s,rail,top(s)+.13],[s,rail,top(s)+1.07],.018)
    }
    rod([joint,hand,grade(joint)+.958],[lip-.09,hand,grade(lip-.09)+.958],.055,bright)
    rod([lip-.09,hand,grade(lip-.09)+.958],[lip-.09,hand,grade(lip-.09)+.47],.055,bright)
    rod([lip-.09,hand,grade(lip-.09)+.47],[lip-.09,edge,grade(lip-.09)+.47],.055,bright)
    for(let i=0;i<=4;i++){
      const s=joint+.12+(lip-joint-.35)*i/4,h=grade(s)
      rod([s,edge,h+.786],[s,hand,h+.79],.039)
      rod([s,hand,h+.79],[s,hand,h+.971],.038)
      k.cyl(...point(s,edge-dir*.012,h+.79),.124,.034,.124,steel,0,Math.PI/2,yaw)
      if(i!==0&&i!==4)box(s,edge-dir*.003,(top(s)+h)/2-.081,.018,.009,top(s)-h-.165,0x7a7870)
    }
    for(let i=0;i<6;i++){
      const s=joint+.49+i*1.016
      for(let h=.46;grade(s)+h<top(s)-.34;h+=.962){
        k.cyl(...point(s,edge-dir*.002,grade(s)+h),.046,.011,.046,0x817d75,0,Math.PI/2,yaw)
      }
    }
    // Helle Stellplatte und dunkle Rinne längs der Rampe.
    for(const [a,b,d] of [[joint,lip,2.163],[lip,end,2.177]]){
      const t=(a+b)/2,tilt=Math.atan2(grade(b)-grade(a),b-a)
      const len=(b-a)/Math.cos(tilt)
      box(t,d*dir,grade(t)-.021,len,.152,.062,cap,4,tilt)
      box(t,(d-.109)*dir,grade(t)-.013,len,.052,.042,dark,0,tilt)
    }
  }
  for(const s of [joint+.24,lip,lip+3.65,lip+7.3,lip+10.95,end-.1]){
    box(s,0,grade(s)-.009,.021,4.099,.025,0x615f56)
  }
  // Eingelassener Entwässerungsrost am Übergang zum offenen Vorplatz.
  for(const d of [-1.56,-.52,.52,1.56]){
    box(lip+.149,d,grade(lip+.149)-.022,.204,1.031,.063,steel,0,Math.atan(-.078))
    for(let i=-10;i<=10;i++)box(lip+.149,d+i*.047,grade(lip+.149)+.009,.135,.018,.006,dark,0,Math.atan(-.078))
  }
  // Westkante des Vorplatzes. Der Böschungsfuss steigt in der ersten
  // Rasterzelle um etwa einen halben Meter an. Kurze, waagrecht versetzte
  // Decksteine folgen dem Gefälle bis vor die Einmündung.
  const wall=-4.97
  ground.block(ring(7.63,24.48,wall-.17,wall+.17))
  for(let i=0;i<8;i++){
    const s=7.63+(i+.5)*2.106,hi=grade(s)+[1.19,1.13,1.13,1.06,1.06,1.03,.96,.83][i]
    const lo=grade(s)-.24
    box(s,wall,(hi+lo)/2-.051,2.104,.342,hi-lo-.102,i%3?concrete:0xa8a49a,4)
    box(s,wall,hi-.051,2.09,.398,.102,cap,4)
    for(const d of [-.784,.784])
      k.cyl(...point(s+d,wall+.17,hi-.37),.077,.035,.077,0x716d60,0,Math.PI/2,yaw)
  }
  // Locker verteilte Gehölze an der Hangseite, mit einzeln am Boden
  // angesetzten Zweigen. Die Mauer hält die Gehlinie frei.
  for(const [s,d,h,col] of [[8.32,-6.34,.9,0x517038],[10.14,-6.73,1.3,0x728338],
    [13.68,-6.16,.84,0x587439],[15.1,-6.46,1.12,0x345336],[16.21,-6.25,.69,0x687f31],
    [20.14,-6.88,1.41,0x46633d],[21.54,-6.04,.78,0x748239]]){
    const y=base(s,d)
    for(let j=-1;j<=1;j++){
      const end=[s+j*.417*h,d+.23*j,y+(.79-j*j*.234)*h]
      rod([s,d,y-.12],end,.062*h,0x70563e)
      k.ell(...point(...end),.88*h,h*(j?.737:.949),.941*h,j===-1?0x597536:col,32,0,yaw,j*.23)
    }
    ground.post(...at(s,d),.29*h)
  }
  velodach(model)
  // Modellierte Velobügel auf dem vorhandenen schmalen Plattenband
  // östlich des Aufgangs. Die Füsse stehen auf dem örtlichen Gefälle.
  for(let j=0;j<6;j++){
    const s=11.79+j*.89,d=5.32-j*.042
    const y=base(s,d)+.862
    for(const u of [-1,1]){
      const v=d+.426*u,h=base(s,v)
      k.cyl(...point(s,v,h),.164,.071,.164,steel)
      rod([s,v,h-.03],[s,v,y-.105],.058,bright)
      rod([s,v,y-.105],[s,d+.334*u,y],.057,bright)
      rod([s,v,y-.25],[s,v,y-.17],.061,steel)
    }
    rod([s,d-.335,y],[s,d+.335,y],.058,bright)
    rod([s,d-.426,y-.38],[s,d+.426,y-.38],.04)
    ground.block(ring(s-.033,s+.033,d-.457,d+.457))
    if(velo&&(j===1||j===4)){
      const dir=j===1?1:-1
      velo(model,...at(s+dir*.183,d-.035),yaw-dir*Math.PI/2+.036,dir>0?0x3a6074:0xa33826,dir>0?2:0)
    }
  }
}

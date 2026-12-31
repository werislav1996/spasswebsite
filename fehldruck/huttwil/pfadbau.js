// Lokale Ergänzungen zum Fusswegnetz. Achsen nach MOPUBE © Kanton Bern.
// Die Konstruktion der Tritte, Zäune und Ruheplätze ist fürs Spiel
// entworfen. Es sind keine vermessenen Einzelobjekte.
const holz=0x865e39,hell=0xb68950,dunkel=0x59432e,eisen=0x474842
const clamp=(x,l,r)=>Math.max(l,Math.min(x,r))

// Gerades, besonders steiles Stück südlich vom Flurweg. Eine Folge von
// Kiestritten zwischen hölzernen Setzstufen folgt der Höhe des Hangs.
// Die Auftrittstiefe passt sich dem örtlichen Gefälle an. Das Modell und
// die Gehfläche teilen sich die gleichen Kanten und absoluten Höhen.
export function hangtritte(add,base){
  const x=-254.62,z=624.48,dx=4.50,dz=-24.92,d=Math.hypot(dx,dz)
  const at=(s,t)=>[x+(s*dx-t*dz)/d,z+(s*dz+t*dx)/d]
  const high=s=>Math.max(...[-.52,-.26,0,.26,.52].map(t=>base(...at(s,t))))
  const steps=[]
  // Die Trittbreite bleibt auch im steilsten Stück grösser als ein
  // 38-cm-Schritt. Das verhindert Doppelsprünge an zwei Setzstufen.
  let s=.14
  for(let i=0;i<50;i++){
    const end=s+(i<30?.439:.537)
    let y=-Infinity
    for(let j=0;j<=8;j++)y=Math.max(y,high(s+(end-s)*j/8)+.014)
    steps.push({s,end,y})
    s=end
  }
  // Das Kiesbett gleicht örtliche Spitzen des Untergrunds aus.
  for(let i=steps.length-1;i>0;i--)
    steps[i-1].y=Math.max(steps[i-1].y,steps[i].y+.081)
  for(let i=1;i<steps.length;i++)
    steps[i].y=Math.max(steps[i].y,steps[i-1].y-.189)
  for(const {s,end,y} of steps)
    add([...at(s,-.526),...at(s,.526),...at(end,.526),...at(end,-.526)],'kiestritt',()=>y)
  return ({kit:k,ground})=>{
    const yaw=-Math.atan2(dz,dx),end=steps.at(-1).end
    for(const [i,{s,end,y}] of steps.entries()){
      const [X,Z]=at((s+end)/2,0)
      k.box(X,y-.214,Z,end-s,.428,1.052,0xb79a71,41,0,yaw)
      const [a,b]=at(end-.034,0)
      k.box(a,y-.127,b,.075,.265,1.098,i%3===0?holz:0x967047,19,0,yaw)
      for(const t of [-.507,.507]){
        const [u,v]=at(end+.035,t)
        k.cyl(u,y-.183,v,.051,.318,.051,dunkel)
      }
    }
    let last
    const n=Math.ceil(end/1.76)
    for(let i=0;i<=n;i++){
      const s=i*end/n,[a,b]=at(s,.714)
      const foot=base(a,b),head=high(s)+.94
      k.cyl(a,(foot+head)/2,b,.108,head-foot+.18,.108,holz,19)
      k.cyl(a,head+.09,b,.113,.026,.113,hell)
      ground.post(a,b,.057)
      const next=[a-.066,head,b-.012]
      if(last){
        k.wire(...last,...next,.086,hell)
        ground.block([last[0]-.035,last[2],a-.101,b-.012,a-.031,b-.012,last[0]+.035,last[2]])
      }
      k.cyl(a-.111,head,b-.021,.023,.019,.023,eisen,0,0,yaw,Math.PI/2)
      last=next
    }
  }
}

// Einmal an den vermessenen Weg anbinden. Positive Querabstände liegen
// rechts in Laufrichtung. So folgen auch die Pfosten den engen Kurven.
export function beside({ways},x,z){
  let trail,best=.6,origin
  for(const path of ways.trails.values())for(const p of path.pieces){
    const {dx,dz,len}=p
    if(Math.abs(x-p.x)>len+1||Math.abs(z-p.z)>len+1)continue
    const u=clamp((x-p.x)*dx+(z-p.z)*dz,0,len)
    const d=Math.hypot(x-p.x-u*dx,z-p.z-u*dz)
    if(d<best){trail=path;best=d;origin=p.dist+u}
  }
  if(!trail)return
  return (s,t=0)=>{
    const d=clamp(origin+s,0,trail.distance)
    const p=trail.pieces.find(q=>q.dist+q.len>=d)??trail.pieces.at(-1)
    const {dx,dz}=p
    return [p.x+dx*(d-p.dist)-t*dz,p.z+dz*(d-p.dist)+t*dx]
  }
}

function fence({kit:k,ground,height},at,off,start,end,n,wire){
  let last
  for(let i=0;i<=n;i++){
    const s=start+i*(end-start)/n,[x,z]=at(s,off)
    if(ground.occupied(x,z,.115)){last=null;continue}
    const y=height(x,z),h=wire?.92+.093*Math.sin(i*7):.848
    const [a,b]=at(s+.1,off),yaw=-Math.atan2(b-z,a-x)
    const d=i%3===0?.12:.093
    if(wire){
      k.cyl(x,y+h*.45,z,d,h*1.16,d,i%3?holz:dunkel,19)
      k.cyl(x,y+h*1.03,z,d,.018,d,hell)
      for(const j of [.374,.756])k.ell(x,y+j,z,.144,.063,.144,eisen)
    }else{
      k.box(x,y+.38,z,.102,.91,.098,dunkel,19,0,yaw)
      k.box(x,y+.842,z,.117,.04,.113,0x696056,0,0,yaw)
    }
    if(last){
      const [u,v,Y]=last,dx=x-u,dz=z-v,len=Math.hypot(dx,dz),c=dx/len,l=dz/len
      if(wire){
        for(const j of [.374,.756]){
          const mid=[(u+x)/2,(Y+y)/2+j-.052,(v+z)/2]
          k.wire(u,Y+j,v,...mid,.012,0xa6a590)
          k.wire(...mid,x,y+j,z,.012,0xa6a590)
        }
      }else{
        for(const j of [.221,.623]){
          k.wire(u,Y+j,v,x,y+j,z,.064,holz,'box',19)
        }
        const count=Math.round(len/.153)
        for(let j=1;j<count;j++){
          const t=j/count,X=u+t*dx-l*.048,Z=v+t*dz+c*.048
          const high=Y+(y-Y)*t+.746,low=height(X,Z)+.064
          if(high<low+.22)continue
          k.box(X,(high+low)/2,Z,.099,high-low,.036,j%3===1?0x956b41:0xb08552,19,0,-Math.atan2(dz,dx))
          k.cyl(X-l*.022,Y+(y-Y)*t+.623,Z+c*.022,.019,.018,.019,eisen,0,Math.PI/2,-Math.atan2(dz,dx))
        }
      }
      ground.block([u-l*.07,v+c*.07,x-l*.07,z+c*.07,x+l*.07,z-c*.07,u+l*.07,v-c*.07])
    }
    ground.post(x,z,d*.55)
    last=[x,z,y]
  }
}

function rast(model,at,d,off,bench,colour){
  const [x,z]=at(d,off),[u,v]=at(d+.5,off)
  const yaw=-Math.atan2(v-z,u-x)+(off>0?Math.PI:0)
  if(model.ground.occupied(x,z,1.1))return
  // Die Beine stehen im Kies. Die abgerundeten vorderen Ecken der
  // kleinen Nische münden bündig in den Weg.
  const c=Math.cos(yaw),r=Math.sin(yaw)
  const ring=[[-1.11,-.54],[-1.24,-.41],[-1.24,.48],[-.89,.92],
    [-.79,1.2],[.63,1.2],[.97,.87],[1.21,.52],[1.21,-.44],[1.08,-.54]]
    .flatMap(([a,b])=>[x+c*a+r*b,z-r*a+c*b])
  model.ways.rests??=[]
  model.ways.rests.push({type:'yard',surface:'gravel',rings:[ring]})
  bench(model,x,z,yaw,colour)
}

function ufergruen({height,ways,kit:k,ground},at){
  // Die Uferlinie schlängelt sich unabhängig vom Pfad. Den ersten
  // Wasserpunkt suchen und die Bepflanzung auf die Landseite rücken.
  for(let i=0;i<53;i++){
    const s=i*1.12-21
    let t=2
    while(t<8.6&&ways.cover(...at(s,t))!=='water')t+=.125
    if(t>=8.6||Math.sin(s*.9)<-.42)continue
    const [x,z]=at(s,t-.32)
    if(ways.cover(x,z)!=='field'||ground.occupied(x,z,.32))continue
    const y=height(x,z)
    if(i%7<2){
      for(let j=-1;j<=1;j++){
        const h=.69+.32*Math.sin(i+j*2.42)
        k.wire(x,y-.12,z,x+j*.29,y+h,z+.12,.035,dunkel)
        k.ell(x+j*.29,y+h,z+.08*j,.807,h*1.25,.68,j?0x687e36:0x426035,32)
      }
    }else{
      for(let j=0;j<12;j++){
        const l=.26+.36*Math.cos(i+j)**2
        const [u,v]=at(s+Math.sin(j*2.4)*.42,t-.26-.16*Math.sin(j))
        if(ways.cover(u,v)!=='field')continue
        const h=height(u,v),a=u+.12*Math.sin(j),b=v+.12*Math.cos(j)
        k.shaft(a,h+l*.43,b,.073,l,.064,j%3?0x849339:0x546b31,32,.25*Math.cos(j),0,-.26*Math.sin(j))
        if(j%4===1){
          k.wire(u,h-.024,v,a,h+l+.19,b,.014,0x6d782b)
          k.ell(a,h+l+.156,b,.046,.156,.045,0x6c4526)
        }
      }
    }
  }
}

// Liegende Stämme auf der Böschung mit Schnittfläche, Kernholz und
// kurzen Astansätzen. Die Enden sitzen unterschiedlich tief im Laub.
function fallholz({kit:k,height,ground,ways},at,s,t,length,side,r){
  const [x,z]=at(s,t),[u,v]=at(s+length,t+side)
  if(ways.cover(x,z)!=='forest'||ways.cover(u,v)!=='forest')return
  const a=height(x,z)+r*.66,b=height(u,v)+r*.57,len=Math.hypot(u-x,v-z)
  const dx=(u-x)/len,dz=(v-z)/len
  const p=(w,q=0,h=0)=>[x+w*dx-q*dz,a+w*(b-a)/len+h,z+w*dz+q*dx]
  k.wire(...p(0),...p(len),r*2,0x503827,'tube',19)
  for(const [w,d] of [[0,-1],[len,1]]){
    k.wire(...p(w),...p(w+.017*d),r*1.77,0xc49558)
    k.wire(...p(w+.017*d),...p(w+.021*d),r*1.22,0xa37440)
    k.wire(...p(w+.021*d),...p(w+.025*d),r*.54,0x966137)
  }
  for(const w of [.17,.46,.69]){
    const l=w*len
    k.wire(...p(l),...p(l+.21,.19*Math.sin(w*15),r*1.31),r*.44,0x533b27)
    k.ell(...p(l,r*.23,r*.85),.33,.078,r*1.18,0x5c732c,32,0,-Math.atan2(dz,dx))
  }
  ground.block([p(0,r),p(len,r),p(len,-r),p(0,-r)].flatMap(([x,,z])=>[x,z]))
}

export function amWegrand(model,bench){
  if(!model.ways.trails)return
  const halden=beside(model,-435.22,-535.21),kuppe=beside(model,192.6,-666.5)
  const bach=beside(model,1141.89,269.02),ost=beside(model,1413.06,354.8)
  const west=beside(model,-1570.52,472.01),hang=beside(model,-1765.76,-711.97)
  if(halden){
    fence(model,halden,.998,-5,8,6,true)
    fence(model,halden,.86,9.44,27.28,10,false)
  }
  if(kuppe){
    fence(model,kuppe,1.76,-16,12,9,true)
    rast(model,kuppe,4.7,-1.54,bench,0x945c38)
  }
  if(bach){
    ufergruen(model,bach)
    rast(model,bach,-3.2,-1.48,bench,0x547064)
  }
  if(ost){
    fallholz(model,ost,1,1.65,4.02,.28,.23)
    fallholz(model,ost,8,-2.55,2.41,-1.21,.17)
    fallholz(model,ost,22,2.13,3.2,.94,.236)
    fallholz(model,ost,39,-3.1,5.71,1.47,.16)
  }
  if(west){
    fallholz(model,west,1.5,-2.01,3.07,-.48,.24)
    fallholz(model,west,8,1.79,2.44,1.18,.151)
    fallholz(model,west,-36,1.49,3.71,.86,.159)
  }
  if(hang)fence(model,hang,-1.34,-16,6.5,8,true)
}

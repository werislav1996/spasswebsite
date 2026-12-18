import {surface,stroke,ball,stud,hoop,joint,sides,K,W,R,G} from './sculpt.js'
const {sin,cos,exp,pow,max,min,abs,PI,sqrt}=Math
const bell=(x,c,w)=>exp(-(((x-c)/w)**2))
const mix=(a,b,t)=>a+(b-a)*t
const sections=[
  // Kinn bis Scheitel, halbe Breite, Vorderkante, Hinterkante.
  [-.214,.048,.139,.042],[-.202,.092,.168,.006],[-.179,.137,.183,-.054],
  [-.149,.159,.18,-.103],[-.112,.182,.187,-.146],[-.073,.198,.19,-.169],
  [-.038,.21,.187,-.196],[-.01,.208,.186,-.201],[.02,.202,.186,-.212],
  [.05,.205,.19,-.221],[.103,.211,.181,-.22],[.155,.205,.163,-.201],
  [.192,.18,.142,-.169],[.216,.145,.101,-.151],[.238,.087,.039,-.107],[.246,.002,-.035,-.04]
]

function anatomy(id){
  const male=id===0
  function profile(y){
    let n=1
    while(n<sections.length-1&&sections[n][0]<y)n++
    const lo=sections[n-1],hi=sections[n]
    const t=min(1,max(0,(y-lo[0])/(hi[0]-lo[0])))
    const taper=male?1.035:1-(id===1?.145:.081)*bell(y,-.178,.064)
    return [mix(lo[1],hi[1],t)*taper,mix(lo[2],hi[2],t),mix(lo[3],hi[3],t)]
  }
  function relief(x,y){
    const a=abs(x)
    const eye=bell(a,.087,.055)
    const bridge=.047*bell(x,0,.023)*bell(y,-.036,.062)
    const nose=(male?.055:.046)*bell(x,0,male?.033:.028)*bell(y,-.067,.021)
    const tip=.026*bell(a,male?.034:.031,.016)*bell(y,-.069,.015)
    const lip=.009*bell(a,.016,.047)*bell(y,-.114,.022)
    const crease=bell(a,.01,.005)*bell(y,-.104,.019)*.004
    const cheeks=.019*bell(a,.121,.048)*bell(y,-.056,.04)
    const brow=(male?.019:.013)*eye*bell(y,.044,.017)
    return bridge+nose+tip+cheeks+brow+lip+crease-.016*eye*bell(y,.005,.026)
  }
  function front(x,y){
    const [w,f,b]=profile(y)
    return (f+b)*.5+(f-b)*.5*pow(max(0,1-pow(abs(x/w),2.29)),1/2.29)+relief(x,y)
  }
  return {profile,front}
}

function lens(b,side,front){
  const male=b.id===0,diana=b.id===1
  const x0=side*(male?.092:.089),y0=male?.004:diana?.005:.009,z0=front(x0,y0)
  const eye=joint(b.head,'Lid'+side,x0,y0,z0)
  b.eyes.push(eye)
  const width=male?.058:diana?.063:.061
  const tilt=side*(male?.025:diana?.08:.164),height=male?.018:diana?.029:.024
  const offset=(x,y,z)=>[x,y,front(x0+x,y0+y)-z0+z]
  const outline=(x,upper)=>{
    const span=pow(max(0,1-(x/width)**2),.81)
    return x*tilt+(upper?height*1.04:-height*.77)*span
  }
  const lid=(u,v,margin=0)=>{
    const x=width*(2*u-1),y=mix(outline(x,false)-margin,outline(x,true)+margin,v)
    return offset(x,y,.0085+(.009-margin*.43)*sin(u*PI))
  }
  surface(eye,K,16,5,(u,v)=>lid(u,v,.004))
  surface(eye,W,16,5,(u,v)=>lid(u,v))
  const iris=joint(eye,'Blick'+side,0,0,0)
  b.irises.push(iris)
  for(const [r,tone,z] of [[height*1.07,K,.019],[height*.89,94,.0205],[height*.59,K,.022]]){
    surface(iris,tone,14,4,(u,v)=>{
      const x=(2*u-1)*r-.004*side,span=2*r*sqrt(u*(1-u))
      return offset(x,mix(max(-span,outline(x,false)),min(span,outline(x,true)),v),z)
    })
  }
  stud(iris,W,-.007,.005,.023,.011,.011,.006)
  stud(iris,W,.005,-.005,.023,.005,.005,.003)
  if(!male)for(let i=0;i<3;i++){
    const x=side*(.042+.006*i),y=outline(x,true)
    stroke(eye,K,.0029,[offset(x,y,.018),offset(x+side*.013,y+.006,.017),offset(x+side*.018,y+.017-i*.003,.01)],[.9,0],5)
  }
  const brow=joint(b.head,'Braue'+side,x0,y0+.047,z0)
  b.brows.push(brow)
  const arch=male?.012:diana?.016:.025
  const ridge=[[.031,.039],[.061,.043+arch*.55],[.098,.043+arch],[.135,.046+arch*.68],[.166,.042]]
  stroke(brow,K,male?.0114:diana?.013:.0097,ridge.map(([x,y])=>[side*x-x0,y-y0-.047,front(side*x,y)-z0+.006]),[.73,.02])
  for(let n=0;n<3;n++){
    const x=side*(.045+.02*n),y=.042+arch*(.25+n*.29)
    stroke(brow,86,.0019,[[x-x0,y-y0-.044,front(x,y)-z0+.018],[x-x0+side*.016,y-y0-.039,front(x+side*.016,y)-z0+.015]], [.1,.02],5)
  }
}

export function portrait(b){
  const h=b.head,male=b.id===0,diana=b.id===1
  const {profile,front}=anatomy(b.id)
  b.irises=[];b.brows=[]
  // Höhere Abtastung im vorderen Gesichtsbereich für Nasenflügel und Augenhöhlen.
  surface(h,243,64,42,(u,v)=>{
    const y=mix(-.214,.246,v),[width,f,back]=profile(y)
    const a=(u*2-1),angle=a*PI*(.583+.417*a*a)
    const x=sin(angle)*width
    const z=cos(angle)>=0?front(x,y):(f+back)*.5+(f-back)*.5*cos(angle)
    return [x,y,z]
  },(x,y,z)=>{
    const jaw=male&&z>-.04&&y<-.152+pow(abs(x)*4.4,3)*.161
    if(jaw)return 148+23*sin(347*x+211*y)
    if(male&&y<-.091&&y>-.124&&abs(x)<.078&&abs(x)>.015)return 181
    return 249
  })
  // Die Haarlinie liegt rund um den Schädel auf denselben Profilen wie die Stirn.
  surface(h,K,48,13,(u,v)=>{
    const angle=(2*u-1)*PI,side=sin(angle),facing=cos(angle)
    const start=male?.139:diana?.152:.161
    const line=start-(1-facing)*.097-.041*side**2+.007*sin(4*angle)+(male?.018*side:0)
    const y=mix(line,.246,v),[width,f,back]=profile(y),x=side*width
    const z=facing>=0?front(x,y):(f+back)*.5+(f-back)*.5*facing
    const thickness=.008+.013*sin(PI*v)
    return [x+side*thickness,y+.008*v,z+facing*thickness]
  })
  const draw=(pts,tone,r,ends)=>stroke(h,tone,r,pts.map(([x,y])=>[x,y,front(x,y)+.004]),ends)
  for(const a of sides){
    const earX=male?.212:.201
    ball(h,218,a*earX,-.038,-.018,.063,.127,.072,0,0,-a*.22)
    stroke(h,88,.005,[[a*earX,-.064,.013],[a*(earX+.017),-.026,.014],[a*earX,.009,.015],[a*(earX-.007),-.018,.02]])
    if(!male)hoop(h,diana?R:W,a*.211,-.101,.009,diana?.031:.019,.0055,0,a*.42)
    lens(b,a,front)
    const socket=[[.038,-.017],[.079,-.026],[.121,-.022],[.143,-.014]]
    draw(socket.map(([x,y])=>[a*x,y+(male?0:-.005)]),male?69:111,male?.0029:.0021)
    const noseX=male?.032:.028
    draw([[a*(noseX-.013),-.083],[a*noseX,-.078],[a*(noseX+.01),-.079]],K,.0038)
    draw([[a*.044,-.062],[a*.051,-.073],[a*.045,-.082]],102,.0021)
    if(male){
      draw([[a*.086,-.076],[a*.113,-.087],[a*.129,-.107],[a*.117,-.139]],64,.0035)
      draw([[a*.122,-.076],[a*.144,-.096],[a*.143,-.122]],112,.0023)
      for(let j=0;j<3;j++)for(let i=0;i<11;i++){
        const x=a*(.006+i*.0129+.003*j),y=-.19+j*.011+x*x*2.46+.002*sin(i*3.5+j)
        const p=[x,y,front(x,y)+.003]
        stud(h,52,...p,.003,.009,.002,0,0,-a*.39)
      }
    }else draw([[a*.071,-.098],[a*.095,-.104],[a*.107,-.117]],118,.0019)
  }
  if(!male){
    const x=diana?.039:-.04
    hoop(h,diana?53:74,x,-.079,front(x,-.079)+.006,.012,.0032,.14,diana?.48:-.48)
  }
  const width=male?.109:diana?.084:.089
  const mouth=joint(h,'Mund',0,-.13,.175)
  b.mouth=mouth
  function lip(u,v,top){
    const s=u*2-1,x=width*s
    const arch=(male?.017:.013)*s*s+(diana?-.001:.004)*s
    const y=(male?-.124:-.129)+arch+(1-s*s)*(top?mix(0,.011-bell(x,0,.013)*.004,v):mix(male?-.013:-.019,0,v))
    return [x,y+.13,front(x,y)-.175+.004+.005*sin(v*PI)]
  }
  surface(mouth,male?178:diana?143:165,21,4,(u,v)=>lip(u,v,true))
  b.lowerLip=joint(mouth,'Unterlippe')
  surface(b.lowerLip,male?209:diana?189:R,21,4,(u,v)=>lip(u,v,false))
  // Ein eigener schmaler Mundinnenraum füllt nur die sichtbare Öffnung.
  b.opening=joint(mouth,'Mundöffnung')
  surface(b.opening,K,21,2,(u,v)=>{
    const [x,y,z]=lip(u,0,true)
    return [x,y-.018*v*(1-(2*u-1)**2),z+.0004]
  })
  const curve=Array.from({length:9},(_,i)=>lip(i/8,0,true))
  stroke(mouth,K,male?.0048:.0036,curve,[.36,.38],16)
  draw([[-.051,-.151],[-.006,-.156],[.045,-.148]],117,.0025)
}
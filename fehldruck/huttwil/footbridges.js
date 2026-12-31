import {bachweg} from './bachweg.js'

// MOPUBE © Kanton Bern: Brückenflächen 129412, 130528, 130220 und
// Treppe 130014 mit den einzelnen Stufenkanten 170564–170578.
// Höhen in lokalen Metern aus swissSURFACE3D / swissALTI3D ©swisstopo.
// Im Bachbett bleibt das Geländeraster erhalten. Nur der Steg selbst hat
// eine eigene, höher liegende begehbare Fläche.
function run(x,z,u,v,from,to){
  const length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length
  const place=(t,w)=>[x+t*dx-w*dz,z+t*dz+w*dx]
  const grade=t=>from+(to-from)*t/length
  const along=(a,b)=>(a-x)*dx+(b-z)*dz
  const level=(a,b)=>grade(along(a,b))
  const ring=(l,r,w)=>[...place(l,-w),...place(l,w),...place(r,w),...place(r,-w)]
  const across=(a,b)=>(b-z)*dx-(a-x)*dz
  return {length,place,along,across,grade,level,ring,angle:-Math.atan2(dz,dx)}
}

// Am Mühleweg (westlich der Staldenstrasse) und im weiteren Verlauf
// des Uferwegs. Die Treppenwange vor der Bahn folgt der vermessenen Mauer.
const mill=run(142.315,-247.705,144.32,-251.14,-3.548,-3.571)
const garden=run(81.01,-221.57,85.34,-228.24,1.96,1.04)
const bend=run(85.34,-228.24,87.875,-230,1.04,.69)
const slope=run(126.55,-247.39,139.4,-246.25,-.875,-3.36)
const river=[
  run(115.22,-257.23,132.09,-250.94,-4.62,-3.735),
  run(132.09,-250.94,141.39,-247.47,-3.735,-3.54)
]
const bank=run(411.17,-200.74,412.9,-205.04,.094,.247)
const west=run(-159.05,-358.38,-160.07,-368.965,-9.263,-9.263)
const ramp=run(-158.52,-365.21,-153.26,-371.56,-9.263,-9.816)
const landing=run(-209.485,-240.225,-204.245,-240.085,.816,-1.57)

// Der Höhenrasterpunkt hinter der Stirnseite der Westtreppe erfasst
// das höhere Perron. Die Rasterfläche bleibt knapp unter den Stufen.
export function stairBase(height,sampler){
  const patch=new Float32Array(11*8)
  for(let i=0;i<patch.length;i++){
    const x=i%11-212,z=Math.floor(i/11)-244
    let y=height(x,z)
    if(x>=-210&&x<=-204&&z>=-242&&z<=-239){
      const t=Math.min(1,Math.max(0,(x+209.64)/5.24))
      y=x===-210&&z> -242 ? .81 : Math.min(y,.656-2.33*t)
    }
    patch[i]=y
  }
  const stair=sampler(height,-212,-244,11,8,patch)
  // Am Knick hinter der Spitalstrasse 4 erfasst der Höhenraster auch
  // den erhöhten Garten. Der Weg unter dem Handlauf bleibt gleichmässig.
  const yard=new Float32Array(12*14)
  for(let i=0;i<yard.length;i++){
    const x=79+i%12,z=-232+Math.floor(i/12)
    let distance=Infinity,target=0
    for(const r of [garden,bend]){
      const t=Math.max(0,Math.min(r.length,r.along(x,z)))
      const [u,v]=r.place(t,0),d=Math.hypot(x-u,z-v)
      if(d>=distance)continue
      distance=d
      target=r.grade(t)-.016*r.across(x,z)
    }
    const y=height(x,z)
    yard[i]=y+(target-y)*Math.max(0,Math.min(1,(1.88-distance)/.76))
  }
  const graded=sampler(stair,79,-232,12,14,yard)
  // Zwischen Gleis und Steg liegt die Böschung zum Bach im 1-m-Raster
  // quer auf der Rampe. Nur deren schmales Bett im Längsgefälle führen.
  // Anschlüsse, tieferer Uferweg, Gleise und Gewässerboden bleiben stehen.
  const bed=new Float32Array(18*8)
  for(let i=0;i<bed.length;i++){
    const x=125+i%18,z=-250+Math.floor(i/18)
    const t=slope.along(x,z),w=slope.across(x,z)
    const blend=Math.max(0,Math.min(1,w+2.21,2.4-w,t+1.15,slope.length+1.25-t,
      river[1].across(x,z)-.67))
    const y=height(x,z)
    const top=slope.grade(Math.max(0,Math.min(t,slope.length)))+.017*w
    bed[i]=y+blend*(top-y)
  }
  return sampler(graded,125,-250,18,8,bed)
}

export function footpaths(add){
  // Das schmale Uferband braucht auf der Wasserseite einen eigenen
  // Unterbau, weil das Gerinne direkt an die Vermessungskante reicht.
  const [upper,lower]=river
  add(upper.ring(0,upper.length,.603),'concrete',upper.level)
  // Am schrägen Stoss zum Steg folgt das Plattenende dessen Längskante.
  const corner=w=>{
    const p=lower.place(lower.length,w)
    const edge=mill.across(...p)
    const advance=(edge+.667)/(edge-mill.across(...lower.place(lower.length+1,w)))
    return lower.place(lower.length+advance,w)
  }
  add([...lower.place(0,-.603),...lower.place(0,.603),
    ...corner(.603),...corner(-.603)],'concrete',lower.level)
  add(mill.ring(-1.38,4.71,.667),'deck',mill.level)
  // Das nördliche Widerlager liegt knapp fünf Zentimeter tiefer.
  add(mill.ring(4.71,6.19,.667),'deck',(x,z)=>mill.level(x,z)
    -.034*(mill.along(x,z)-4.71))
  add(bank.ring(-1.19,8.29,.724),'deck',bank.level)
  add(west.ring(-2.16,-.52,1.148),'deck',(x,z)=>-9.263+.167*(west.along(x,z)+.52))
  add(west.ring(-.52,9.36,1.148),'deck',west.level)
  // Die schräge Rampe läuft bis in den gemeinsamen Brückenkopf.
  add(ramp.ring(-.96,0,.65),'deck',west.level)
  add(ramp.ring(0,9.4,.65),'deck',ramp.level)
  // Acht nach dem Luftbild modellierte Stufen zum tieferen Weg.
  for(let i=0;i<8;i++){
    const t=9.36+i*.305
    add(west.ring(t,t+.305,1.12),'stone',()=>-9.263-(i+1)*.151)
  }
  // Südseite des Bahnhofs. 15 eingemessene Kanten teilen den Zugang
  // in 16 Auftritte. Am unteren Ende schliesst das Podest in puost.js an.
  add(landing.ring(-.73,0,1.035),'stone',()=>.816)
  for(let i=0;i<16;i++){
    const t=i*landing.length/16
    add(landing.ring(t,t+landing.length/16,1.035),'stone',()=>.816-(i+.5)*2.386/16)
  }
}

export function footrails(model){
  const {kit,ground}=model
  if(model.height)bachweg(model,run,garden,slope,river,mill)
  const frame=0x5d6968,steel=0xadb4ac
  function handrail({place,grade},side,l,r,open=false){
    const at=(t,h)=>{const [x,z]=place(t,side);return [x,grade(t)+h,z]}
    const line=(h,w,c)=>kit.wire(...at(l,h),...at(r,h),w,c)
    const edges=(t,a)=>place(t,side+a)
    ground.block([...edges(l,-.045),...edges(r,-.045),...edges(r,.045),...edges(l,.045)])
    const n=Math.ceil((r-l)/1.42)
    line(1.035,.064,steel)
    line(.537,.039,frame)
    if(!open){
      line(.113,.045,frame)
      line(-.069,.129,steel)
    }
    for(let j=0;j<=n*6;j++){
      const t=l+(r-l)*j/(n*6)
      if(j%6===0){
        kit.wire(...at(t,open?-.134:-.024),...at(t,1.045),.059,frame,'box')
        if(!open)kit.wire(...at(t,.032),...at(t,.098),.104,steel,'box')
      }else if(!open)kit.wire(...at(t,.117),...at(t,1.018),.018,frame)
    }
  }
  for(const sign of [-1,1]){
    handrail(mill,.616*sign,-.08,4.66)
    handrail(bank,.675*sign,-.06,6.89)
    handrail(landing,sign*.931,.04,5.19,true)
    handrail({...west,grade:t=>-9.263-(t-9.36)*.495},sign*1.081,9.36,11.8,true)
  }
  // An der Gabel die Brüstung zur Rampe freilassen.
  handrail(west,-1.092,.01,9.36)
  handrail(west,1.092,.01,5.79)
  handrail(west,1.092,7.94,9.36)
  handrail(ramp,-.603,.59,8.13)
  handrail(ramp,.603,-.02,8.13)
}

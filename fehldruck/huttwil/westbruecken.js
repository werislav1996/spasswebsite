import {atLochwehr} from './lochwehr.js'
import {printWater} from './water.js'

// Brücken und Widerlager nach der Berner Vermessung MOPUBE. Höhenverlauf
// der Fahrbahn nach swissSURFACE3D 2023 und swissALTI3D 2025 ©swisstopo.
// Die Achse folgt dem Brückenbauwerk, einschliesslich der Schräglage der
// Widerlager. Die Fahrbahnränder bleiben neben dem vermessenen Gewässer.
function bridge(x,z,u,v,half,profile,skew=0){
  const length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length
  const left=profile[0][0],right=profile.at(-1)[0]
  const location=(s,t)=>[x+s*dx-t*dz,z+s*dz+t*dx]
  const along=(a,b)=>(a-x)*dx+(b-z)*dz
  const offset=(a,b)=>(b-z)*dx-(a-x)*dz
  const ring=(l,r,b,t)=>[...location(l,b),...location(r,b),...location(r,t),...location(l,t)]
  const near=(a,b,pad)=>{
    if(Math.abs(x-a)>32+pad||Math.abs(z-b)>32+pad)return false
    const s=along(a,b)
    return s>left-pad&&s<right+pad&&Math.abs(offset(a,b))<half+pad
  }
  const grade=s=>{
    let i=1
    while(i<profile.length-1&&s>profile[i][0])i++
    const [l,y]=profile[i-1],[r,Y]=profile[i]
    return y+(Y-y)*(s-l)/(r-l)
  }
  const p=(s,t,h=0)=>{
    const [a,b]=location(s,t)
    return [a,grade(s)+h,b]
  }
  return {x,z,dx,dz,length,half,skew,left,right,near,location,along,offset,ring,profile,grade,p}
}

// Bäch, über das Gleis zur Neuhausstrasse. AV 129420, 129341,
// 129907 und 130508. Der flache Scheitel liegt gut 39 cm über den Enden.
const baech=bridge(-1348.69,174.71,-1341.68,193.22,1.903,[
  [-1.8,-3.69],[.3,-3.56],[4.5,-3.34],[8,-3.224],[10,-3.198],
  [12,-3.216],[15.5,-3.35],[19.5,-3.558],[21.37,-3.601]
],.151)
// Huttwilwald 129825. Die nördliche Anfahrt überspannt einen Teil
// der Böschung, der im Geländeraster bereits zur Bahn abfällt.
const wald=bridge(-1685.24,495.395,-1678.57,506.51,2.237,[
  [-8.75,1.74],[-5.17,1.96],[-1,2.11],[2,2.18],[6.1,2.154],
  [10.72,2.047],[13.62,1.978],[15.82,1.963]
],.371)
const oberlauf=bridge(-1437.205,-1138.47,-1432.575,-1133.55,2.019,[[-2.4,-38.493],[6.8,-38.603],[13.44,-38.552]],.314)
const haebere=bridge(-1236.275,-288.585,-1230.735,-283.81,2.744,[[-1.88,-27.081],[7.4,-26.91],[9.68,-26.915]],.204)
const loch=bridge(-1364.97,-733.655,-1359.545,-733.745,2.211,[[-2.41,-35.216],[2.7,-35.494],[7.48,-35.904]])
const muehle=bridge(-1581.53,-17.88,-1577.61,-18.245,2.06,[[-2.93,-19.553],[7.46,-19.764]],-.36)
const steg=bridge(-1478.63,-99.375,-1477.045,-104.415,1.697,[[-1.76,-22.293],[7.03,-21.917]])
// Unter dem Kronendach des Huttwilwalds liegt die Brücke 130280
// am schmalen Weg 187947. In der AV ist sie breiter als der Pfad.
const pfad=bridge(-1695.58,104.92,-1691.745,105.505,2.035,[[-1.52,-19.02],[5.19,-18.775]],-.373)
const all=[baech,wald,oberlauf,haebere,loch,muehle,steg,pfad]

export function atWestbruecke(x,z,pad=0){
  if(x> -1210+pad||x< -1706-pad||z< -1150-pad||z>520+pad)return false
  return atLochwehr(x,z,pad)||all.some(b=>b.near(x,z,pad+.38))
}

// Ebene Platten von Gefällswechsel zu Gefällswechsel. Die Gehhöhe folgt
// denselben Dreiecken über dem unberührten Gleis- oder Bachprofil.
export function westDecks(add){
  for(const b of all){
    const {profile,half,ring,grade,along}=b
    const surface=(x,z)=>grade(along(x,z))
    for(let i=1;i<profile.length;i++){
      const l=profile[i-1][0],r=profile[i][0]
      if(b===loch||b===pfad){
        // Auf den begrünten Platten bleibt die hellere Spur des Weges.
        const w=b===loch?.72:.54
        add(ring(l,r,-half,-w),'bank',surface)
        add(ring(l,r,-w,w),'forestpath',surface)
        add(ring(l,r,w,half),'bank',surface)
      }else add(ring(l,r,-half,half),'asphalt',surface)
    }
  }
}

// Je nach Gefälle am richtigen Trägerstück ansetzen. Die Platten ragen
// ineinander, damit auch in der Untersicht keine Lichtfugen entstehen.
function beam(k,b,l,r,t,h,width,depth,colour,material=0){
  const {dx,dz,p,profile,grade}=b
  for(let i=1;i<profile.length;i++){
    const start=Math.max(l,profile[i-1][0]),end=Math.min(r,profile[i][0])
    if(end-start<.002)continue
    const run=end-start,rise=grade(end)-grade(start)
    k.box(...p((start+end)/2,t,h),Math.hypot(run,rise)+.012,depth,width,
      colour,material,0,-Math.atan2(dz,dx),Math.atan2(rise,run))
  }
}

function support(k,b,s,depth){
  const {p,skew,dx,dz,half}=b
  const angle=-Math.atan2(dz,dx)+Math.atan(skew)
  const width=(2*half-.288)*Math.hypot(1,skew)
  k.box(...p(s,0,-.645-depth*.5),.524,depth,width-.21,0x817f71,3,0,angle)
  k.box(...p(s,0,-.55),.736,.33,width,0x9d9989,3,0,angle)
  for(const t of [-1,1])k.box(...p(s+skew*t*half*.57,t*half*.57,-.381),.568,.145,.529,0x514f48,0,0,angle)
}

function rail({kit:k,ground},b,side,l,r,style){
  const {half,ring,profile,p}=b
  const t=(half-.133)*side,tube=style==='tube',timber=style==='timber',barrier=style==='barrier'
  const frame=timber?0x725135:0x586563
  const bar=timber?0x99714c:barrier?0xc2c3b9:0x9da9a5
  ground.block(ring(l,r,t-.089,t+.089))
  beam(k,b,l,r,t,.031,.232,.144,0xb0ac9c,3)
  const n=Math.ceil((r-l)/(barrier?2.05:1.58)),high=barrier?.79:1.079
  for(let i=0;i<=n;i++){
    const s=l+(r-l)*i/n
    k.box(...p(s,t,(high+.08)/2),timber?.116:.081,high-.038,timber?.12:.084,frame,0,0,-Math.atan2(b.dz,b.dx))
    if(!timber)k.box(...p(s,t,.122),.156,.042,.151,0x747f78)
    if(style==='bars'&&i<n)for(let j=1;j<7;j++){
      const u=s+(r-l)*j/(7*n)
      k.wire(...p(u,t,.242),...p(u,t,1.046),.024,frame,'box')
    }
  }
  if(barrier){
    for(const y of [.55,.703])beam(k,b,l,r,t-side*.056,y,.109,.135,bar)
    beam(k,b,l,r,t-side*.035,.629,.098,.07,0x7e8685)
    for(const s of [l+.13,r-.13])beam(k,b,s-.044,s+.044,t-side*.122,.665,.023,.077,0xebede2)
  }else if(timber){
    beam(k,b,l,r,t,1.052,.157,.117,bar,5)
    for(const h of [.383,.722])beam(k,b,l,r,t-side*.064,h,.071,.116,bar,5)
  }else{
    for(let i=1;i<profile.length;i++){
      const a=Math.max(l,profile[i-1][0]),c=Math.min(r,profile[i][0])
      if(c-a<.001)continue
      k.wire(...p(a,t,1.067),...p(c,t,1.067),.071,bar)
      for(const h of tube?[.39,.74]:[.237])k.wire(...p(a,t,h),...p(c,t,h),.049,frame)
    }
  }
}

// Breiten und Längsneigungen sind vermessen. Die Geländerdetails und
// Unterzüge sind entsprechend dem Bauwerk und dem Luftbild modelliert.
export function westRails(model){
  const {kit:k}=model
  for(const b of all){
    const {left,right,half,length,skew}=b
    const railway=b===baech||b===wald
    const style=railway||b===haebere?'bars':b===loch||b===pfad?'timber':b===oberlauf?'barrier':'tube'
    beam(k,b,left,right,0,-.246,2*half-.012,.235,0x938e80,3)
    const l=b===wald?-6.22:b===baech?.63:-.27
    const r=b===baech?18.67:b===oberlauf?length+3.38:length+.25
    for(const side of [-1,1]){
      const shift=skew*half*side
      rail(model,b,side,l+shift,r+shift,style)
      beam(k,b,l+shift,r+shift,side*(half-.147),-.236,.263,.325,0xb0ac9f,3)
      if(railway){
        beam(k,b,l,r,side*half*.59,-.407,.243,.212,0x797e74,3)
        // Kurze Schutzbleche über dem Fahrdraht.
        for(const c of b===baech?[9.58]:[.88,8.06]){
          beam(k,b,c-1.86,c+1.86,side*(half+.298),-.122,.728,.104,0x7b8381)
          beam(k,b,c-1.86,c+1.86,side*(half+.638),-.043,.061,.218,0x515d59)
        }
      }
    }
    const h=b===oberlauf?4.41:b===loch?3.94:2.98
    support(k,b,b===wald?-4.86:b===baech?1.29:-.21,b===wald?4.68:h)
    support(k,b,b===baech?18.59:b===oberlauf?length+2.51:length+.05,h)
  }
}

// In der Bodenbedeckung endet die offene Wasserfläche an jeder
// Brückenkante. Auf der tieferen Sohle deshalb die amtlichen Umrisse
// der Durchlässe mit derselben Strömungs- und Uferfarbe weiterführen.
const passages=[
  [oberlauf,[-1433.60,-1131.69,-1438.25,-1136.65,-1436.16,-1140.29,-1431.55,-1135.41]],
  [haebere,[-1237.65,-286.09,-1232.10,-281.39,-1229.37,-286.23,-1234.90,-291.08]],
  [loch,[-1365.09,-731.39,-1364.85,-735.92,-1359.60,-735.95,-1359.49,-731.54]],
  [muehle,[-1581.99,-15.63,-1581.07,-20.13,-1576.97,-20.28,-1578.25,-16.21]],
  [pfad,[-1692.61,107.28,-1696.83,107.04,-1694.33,102.79,-1690.88,103.73]],
  [steg,[-1478.70,-104.85,-1475.39,-103.98,-1477.00,-98.92,-1480.26,-99.83]]
]
export function westChannels(ctx,x,z,span){
  for(const [b,r] of passages){
    if(x>b.x+12||x+span<b.x-12||z>b.z+12||z+span<b.z-12)continue
    const path=new Path2D()
    path.moveTo(r[0],r[1])
    for(let i=2;i<r.length;i+=2)path.lineTo(r[i],r[i+1])
    path.closePath()
    printWater(ctx,path,{kind:'stream',dx:b.dz,dz:-b.dx})
  }
}

// Quer zur Fahrbahn verteilt sich das ursprüngliche Gefälle erst wieder
// hinter dem Widerlager. An der Plattenkante liegt das Raster nur wenige
// Millimeter tiefer. Die Sohlen und das Bahntrassee bleiben unangetastet.
export function westGrade(edits,height,cover){
  const ease=d=>{
    const t=Math.min(1,Math.max(0,d))
    return t*t*(3-2*t)
  }
  for(const {left,right,half,along,offset,location,grade} of all){
    for(const end of [left,right]){
      const [X,Z]=location(end,0)
      for(let a=Math.floor(X)-6;a<=X+6;a++)for(let b=Math.floor(Z)-6;b<=Z+6;b++){
        const s=along(a,b),t=offset(a,b),d=end===left?s-left:right-s
        const weight=ease((half+1.38-Math.abs(t))/1.42)*ease((d+3.48)/2.56)*ease((1.49-d)/.73)
        if(!weight||['rail','water'].includes(cover(a,b)))continue
        const id=a*8192+b,prior=edits.get(id)
        const y=height(a,b),old=prior?y+(prior.target-y)*prior.weight:y
        const target=grade(s)-.012
        edits.set(id,{a,b,target:old+(target-old)*weight,weight:1})
      }
    }
  }
}

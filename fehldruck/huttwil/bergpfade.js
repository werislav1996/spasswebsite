// Trittspuren nach den Wegachsen der amtlichen Vermessung in Huttwil.
// Die Bauarten folgen dem Gefälle des Spielgeländes. Die Lage der
// einzelnen Tritte, Handläufe und Hangsicherungen ist ein Entwurf.
import {beside} from './pfadbau.js'

const holz=[0x865e39,0x865b36,0x714d34,0x705436,0x896643]
const eisen=0x45433d
// Koordinaten am unteren Antritt, Auftrittstiefe, Zahl der Tritte, Belag.
// Die unterste Kante liegt jeweils auf einem flacheren Abschnitt.
const laeufe=[
  [-422.91917,-504.12926,.40,4,'stein'],   // Aufgang an der Haldenstrasse
  [51.88618,1282.19640,.43,14,'rund'],    // Waldhang südlich des Zentrums
  [-2179.91018,-1590.63315,.41,18,'rund'],
  [-1842.29825,-1122.78381,.3934,96,'bohle'] // Kurve nordwestlich des Widisbergs
]

// Die Querschnitte folgen der örtlichen Tangente der Wegachse. In einer
// Kurve sind die Auftritte somit keilförmig und haben gemeinsame Kanten.
export function bergpfade(ways,add,base,eintragen){
  const laeufeVorOrt=[]
  if(ways.trails)for(const [x,z,tiefe,n,art] of laeufe){
    const at=beside({ways},x,z)
    if(!at)continue
    const hellePlatte=art==='stein'
    const farbe=hellePlatte?[0xad9c86,4]:art==='bohle'?[0xa48462,41]:[0x96774f,41]
    const out={top:[],paving:[],side:[],lip:[],gutter:[],drain:[]}
    const stufen=[]
    const quer=s=>[at(s,-.51),at(s,.51)]
    let kante=quer(0),letzte=-Infinity
    for(let i=0;i<n;i++){
      const s=i*tiefe,oben=quer(s+tiefe)
      const punkte=[...kante,oben[1],oben[0]]
      let hoch=-Infinity,tief=Infinity
      for(let j=0;j<=8;j++)for(const t of [-.51,-.42,-.26,0,.26,.42,.51]){
        const h=base(...at(s+tiefe*j/8,t))
        hoch=Math.max(hoch,h)
        tief=Math.min(tief,h)
      }
      const y=Math.max(hoch+.012,letzte+.074)
      const r=punkte.flat()
      // Auf der gemeinsamen Kante gilt die höhere der beiden Stufen.
      // Beim Punkt-im-Polygon-Test können die zwei Enden einer Kante
      // sonst durch Rundung auf verschiedenen Tritten liegen.
      add([...quer(s-1e-7).flat(),...r.slice(4)],'kiestritt',()=>y)
      const deck=punkte.map(([a,b])=>[a,y,b])
      const sohle=punkte.map(([a,b])=>[a,tief-.11,b])
      function quad(dst,a,b,c,d){dst.push(...a,...b,...d,...b,...c,...d)}
      quad(out.top,...deck)
      for(let k=0;k<4;k++){
        const j=(k+1)%4
        quad(out.side,sohle[k],sohle[j],deck[j],deck[k])
      }
      quad(out.side,...sohle.reverse())
      stufen.push({r,s,y})
      kante=oben
      letzte=y
    }
    eintragen(stufen.flatMap(p=>p.r),out,farbe)
    laeufeVorOrt.push({stufen,art,at,len:n*tiefe})
  }
  return model=>{
    const {kit:k}=model
    for(const {stufen,art,at} of laeufeVorOrt){
      for(const [i,{s,y}] of stufen.entries()){
        const [a,b]=at(s,.51),[c,d]=at(s,-.51),yaw=Math.atan2(a-c,b-d)
        const tiefe=art==='stein'?.03:art==='bohle'?.033:.046
        const x=(a+c)*.5+Math.cos(yaw)*tiefe,z=(b+d)*.5-Math.sin(yaw)*tiefe
        if(art==='stein'){
          k.box(x,y-.025,z,.066,.054,1.033,0xc0ae92,4,0,yaw)
          continue
        }
        if(art==='bohle')k.box(x,y-.118,z,.073,.24,1.07,holz[i%5],19,0,yaw)
        else k.wire(x+(a-c)*.52,y-.078,z+(b-d)*.52,x-(a-c)*.52,y-.078,z-(b-d)*.52,.158,holz[i%5],'tube',19)
        for(const sign of [-1,1]){
          const [u,v]=at(s-.072,sign*.493)
          k.cyl(u,y-.181,v,.079,.331,.079,0x594531,19)
          k.cyl(u,y-.014,v,.079,.012,.079,0xae875b,19)
        }
      }
    }
    stuetzen(model,laeufeVorOrt)
    return laeufeVorOrt
  }
}

function handlauf(k,ground,at,start,end,t,base){
  const n=Math.ceil((end-start)/1.53)
  let last
  for(let i=0;i<=n;i++){
    const s=start+(end-start)*i/n,[x,z]=at(s,t)
    if(ground.occupied(x,z,.09)){last=null;continue}
    const boden=base(x,z),h=base(...at(s,0))+.947
    const farbe=holz[(i*7+n)%holz.length]
    k.cyl(x,(h+boden)/2-.112,z,.118,h-boden+.294,.118,farbe,19)
    k.cyl(x,h+.043,z,.121,.019,.121,0xc29965,19)
    for(const j of [.019,.391])k.cyl(x,h-j,z,.126,.048,.126,eisen)
    if(last){
      const [a,b,y]=last,d=Math.hypot(x-a,z-b),u=(z-b)/d,v=(a-x)/d
      const innen=Math.sign(t)*.073
      for(const j of [.019,.391])
        k.wire(a+u * innen,y-j,b+v * innen,x+u * innen,h-j,z+v * innen,j<.1?.093:.061,
          j<.1?0xa6784d:0x715336,'tube',19)
      ground.block([a+u*.087,b+v*.087,x+u*.087,z+v*.087,x-u*.087,z-v*.087,a-u*.087,b-v*.087])
    }
    ground.post(x,z,.071)
    last=[x,z,h]
  }
}

// Niedrige Trockenmauern an der Bergseite. Unterschiedlich hohe
// Verbandsschichten und grössere Fusssteine fangen den Geländesprung ab.
function steinrand(k,ground,at,start,end,t,base){
  const stein=[0x807668,0x918470,0xb09b80,0x726c65,0x998e80]
  let s=start,j=0
  while(s<end-.18){
    const b=Math.min(end-s,.441+.083*(j%4)),m=s+b*.5
    const [x,z]=at(m,t),[a,c]=at(s,t),[u,v]=at(s+b,t)
    const yaw=-Math.atan2(v-c,u-a),f=Math.sign(t)
    const fuss=Math.min(base(a,c),base(u,v),base(x,z),base(...at(m,t-.19*f)))-.116
    const kopf=Math.max(base(x,z)+.12,base(...at(m,t+.31*f))+.038)
    if(!ground.occupied(x,z,.2)){
      const n=Math.max(1,Math.ceil((kopf-fuss)/.282)),h=(kopf-fuss)/n
      for(let i=0;i<n;i++){
        const d=.326-.042*i/n,bogen=(j+i*2)%stein.length
        const w=Math.hypot(u-a,v-c)-.009
        const teilen=(i+j)%3===0&&w>.47
        const fugen=teilen?2:1
        for(let l=0;l<fugen;l++){
          const t=(l+.5)/fugen-.5
          k.box(x+t*(u-a),fuss+(i+.5)*h,z+t*(v-c),w/fugen-.008,h-.007,d,
            stein[(bogen+l)%stein.length],4,.014*(i%3-1),yaw,.017*(j%3-1))
        }
      }
      const dx=.149*(v-c)/b,dz=.149*(a-u)/b
      ground.block([a+dx,c+dz,u+dx,v+dz,u-dx,v-dz,a-dx,c-dz])
    }
    s+=b;j++
  }
}

function stuetzen(model,laeufe){
  const {kit:k,ground,basis:base}=model
  for(const {at,art,len} of laeufe){
    if(art==='stein')continue
    handlauf(k,ground,at,.1,len-.1,art==='bohle'?.81:.76,base)
    if(art==='bohle')handlauf(k,ground,at,5.6,24.08,-.82,base)
  }
  for(const [x,z,start,end,t] of [
    [-2446.69,650.073,-2.56,5.55,.847],
    [1474.04,1872.45,-3.71,4.91,.811],
    [2744.98,-2345.78,-3.28,13.9,.852],
    [-2065.5,578.1,-8.77,2.19,.814]
  ]){
    const at=beside(model,x,z)
    if(at)handlauf(k,ground,at,start,end,t,base)
  }
  for(const [x,z,start,end,t] of [
    [-1345.8,1305.6,-2.4,3.26,-.796],
    [-392.68,1527.93,-5.32,1.88,-.822],
    [2337.4,2693,-1.93,8.7,-.8],
    [-1732.5,-756.1,-2.41,3.24,.825],
    [50.527,1283.091,-1.31,8.42,-.798],
    [-2059.3,573.1,-1.95,10.1,-.822],
    [-2066.1,329.5,-2.41,2.53,.812],
    [2765.1,-2372.5,-1.8,10.36,.791],
    [2090.42,-1633.09,-3.4,5.24,.811]
  ]){
    const at=beside(model,x,z)
    if(at)steinrand(k,ground,at,start,end,t,base)
  }
}

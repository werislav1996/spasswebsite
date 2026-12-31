// MOPUBE, Einzelobjektlinie «schmaler Weg». ways.py puffert die Achse
// um 55 cm. An den zwei runden Enden liegen je vier Sehnen von 42 cm.
// Gegenüberliegende Knickpunkte liefern die Achse bis auf die cm-Rundung.
// Bei einseitig beschnittenen Enden ist eine Querprojektion nötig.
export function wegachse(r){
  const n=r.length,ends=[]
  const span=(i,j)=>Math.hypot(r[i%n]-r[j%n],r[i%n+1]-r[j%n+1])
  for(let i=0;i<n;i+=2){
    if(Math.abs(span(i,i+2)-.421)>.017||Math.abs(span(i,i+8)-1.1)>.018)continue
    if([2,4,6].every(d=>Math.abs(span(i+d,i+d+2)-.421)<.017))ends.push(i)
  }
  if(ends.length!==2||2*(ends[1]-ends[0])!==n)return restachse(r,ends)
  const line=[]
  for(let i=ends[0]+8,j=ends[0];i<=ends[1];i+=2,j=(j+n-2)%n){
    line.push([(r[i]+r[j])/2,(r[i+1]+r[j+1])/2])
  }
  if(line.length>=2)return line
}

// Bei ungleich vielen Knicken den gegenüberliegenden Rand auf dem
// nächsten Segment abtasten. Am Kartenrand endet der begehbare Teil
// noch innerhalb des 2-m-Sicherheitsstreifens der Spielwelt.
function restachse(r,enden){
  const n=r.length
  const pos=i=>[r[i%n],r[(i+1)%n]]
  const abstand=([x,z])=>Math.min(x+3200,2800-x,z+2400,2800-z)
  if(!enden.length||enden.length>2)return
  const start=enden[0]
  let ende=enden[1],versatz=8
  if(ende===undefined){
    for(let i=start+10;i<start+n-2;i+=2){
      if(abstand(pos(i))===0&&abstand(pos(i+2))===0){
        ende=i
        versatz=2
        break
      }
    }
  }
  if(ende===undefined)return
  let a=[],b=[]
  for(let i=start+8;i<=ende;i+=2)a.push(pos(i))
  for(let i=start+n;i>=ende+versatz;i-=2)b.push(pos(i))
  if(a.length<2||b.length<2)return
  if(b.length>a.length)[a,b]=[b,a]
  const spur=[]
  for(let i=0;i<a.length;i++){
    const [x,z]=a[i]
    let punkt=i===0?b[0]:i===a.length-1?b.at(-1):null
    if(!punkt){
      let min=Infinity
      for(let j=1;j<b.length;j++){
        const [u,v]=b[j-1],dx=b[j][0]-u,dz=b[j][1]-v
        const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1)))
        const q=u+t*dx,p=v+t*dz,d=(x-q)**2+(z-p)**2
        if(d<min){min=d;punkt=[q,p]}
      }
    }
    const q=[(x+punkt[0])/2,(z+punkt[1])/2],prev=spur.at(-1)
    if(abstand(q)<2.045){
      if(!prev)break
      const t=(abstand(prev)-2.045)/(abstand(prev)-abstand(q))
      spur.push(prev.map((v,j)=>v+t*(q[j]-v)))
      break
    }
    if(!prev||Math.hypot(prev[0]-q[0],prev[1]-q[1])>.08)spur.push(q)
  }
  if(spur.length>1)return spur
}

function material(cover,x,z,dx,dz){
  // Beim Wechsel vom offenen Land in den Wald wechselt auch der Belag.
  const left=cover(x-1.17*dz,z+1.17*dx),right=cover(x+1.17*dz,z-1.17*dx)
  if(left==='forest'||right==='forest'||left==='grove'||right==='grove')return 'wald'
  if(left==='field'||right==='field'||left==='crop'||right==='crop')return 'wiese'
  if(left==='yard'||right==='yard'||left==='paved'||right==='paved'||
    left==='garden'&&right==='garden')return 'fest'
  return 'kies'
}

// Gleiche Teilstücke für Geländedruck, Nahvegetation und Ortsplan.
// Die Einteilung richtet sich nach der Weglänge, nie nach Kachelgrenzen.
export function fusswege(areas,cover){
  const trails=new Map()
  for(const {type,rings:[ring]} of areas){
    if(type!=='path')continue
    const line=wegachse(ring),pieces=[]
    let distance=0
    if(line)for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],[u,v]=line[i],len=Math.hypot(u-a,v-b)
      if(len<.005)continue
      const dx=(u-a)/len,dz=(v-b)/len,n=Math.ceil(len/3.2),step=len/n
      for(let j=0;j<n;j++){
        const x=a+dx*j*step,z=b+dz*j*step
        const kind=material(cover,x+dx*step/2,z+dz*step/2,dx,dz)
        pieces.push({x,z,dx,dz,len:step,dist:distance+j*step,kind})
      }
      distance+=len
    }
    const base=pieces[0]?.kind??material(cover,ring[0],ring[1],1,0)
    const enden=pieces.length&&distance>3?[0,-1].map(i=>einlauf(line,pieces,i,cover)??einlauf(line,pieces,i,cover,.354)).filter(Boolean):[]
    trails.set(ring,{line,pieces,base,distance,enden})
  }
  return trails
}

const tones={
  // Saum, festgetretenes Bankett, Trittspur und deren mittlere Breite.
  wald:['#745737','#886744','#a58257',.48],
  wiese:['#928348','#b39465','#cbaa7d',.51],
  kies:['#887459','#a58c65','#c3a581',.66],
  fest:['#67645d','#85837b','#8a8981',.91]
}

// Der Saum reicht bei einer Einmündung bis zur wirklichen Asphaltkante.
// Fünf kurze Querproben bilden auch eine schräge Kante ab. Ein Graben,
// Grünstreifen oder ein einzelnes fremdes Belagsstück unterbricht die Suche.
function einlauf(line,pieces,i,cover,r=.48){
 const [x,z]=line.at(i),p=pieces.at(i)
 const dx=i?p.dx:-p.dx,dz=i?p.dz:-p.dz
 const pts=[]
 for(const d of [-r,-r/2,0,r/2,r]){
   const X=x-dz*d,Z=z+dx*d
   const layer=s=>cover(X+dx*s,Z+dz*s)
   let last=layer(-2.1),t=-2
   for(;t<=2.01;t+=.1){
     const type=layer(t)
     if(last==='path'&&type==='road')break
     last=type
   }
   if(t>2||layer(t-.29)!=='path'||layer(t+.17)!=='road')return
   let lo=t-.1,hi=t
   for(let j=0;j<5;j++){
     const m=(lo+hi)/2
     if(layer(m)==='road')hi=m
     else lo=m
   }
     if(layer(lo-.01)!=='path'||layer(lo+.01)!=='road'||layer(lo-.13)!=='path')return
   if(pts.length&&Math.abs(pts.at(-1).t-lo)>.37)return
   pts.push({x:X+dx*lo,z:Z+dz*lo,t:lo})
 }
 return {pts,dx,dz,kind:p.kind}
}

function anschluss(ctx,{pts,dx,dz,kind}){
 const hart=kind==='fest'
 // Sichtbarer Übergang von der verdichteten Mitte zum Splitt, an den
 // befestigten Zugängen zwei versetzte Steinreihen. Auf die AV-Fläche
 // zugeschnitten, ohne aufgemalte Fläche über Fahrbahn oder Wiese.
 function feld(i,j,a,b,c){
   const p=pts[i],q=pts[j]
   ctx.fillStyle=c
   ctx.beginPath()
   ctx.moveTo(p.x-a*dx,p.z-a*dz)
   ctx.lineTo(q.x-a*dx,q.z-a*dz)
   ctx.lineTo(q.x-b*dx,q.z-b*dz)
   ctx.lineTo(p.x-b*dx,p.z-b*dz)
   ctx.closePath()
   ctx.fill()
 }
 for(let i=0;i<4;i++){
   if(hart){
     feld(i,i+1,0,.61,'#565853')
     feld(i,i+1,.034,.261,i%2?'#ada99a':'#a6a392')
     feld(i,i+1,.31,.555,i%2?'#9c9a8a':'#b3ad9b')
   }else{
     const c=tones[kind]
     const p=pts[i],g=ctx.createLinearGradient(p.x,p.z,p.x-1.59*dx,p.z-1.59*dz)
     g.addColorStop(0,'#686761')
     g.addColorStop(.26,'#a5997e')
     g.addColorStop(.61,i===1||i===2?c[2]:c[1])
     g.addColorStop(1,c[1]+'00')
     feld(i,i+1,0,1.62,g)
   }
 }
}

export function paintPath(ctx,path,trail){
  const {pieces,base}=trail
  ctx.save()
  ctx.clip(path,'evenodd')
  ctx.lineCap='round'
  ctx.fillStyle=tones[base][pieces.length?0:2]
  ctx.fill(path,'evenodd')
  if(!pieces.length){
    // Auch an den Kartenrändern bleibt der Saum innerhalb des Umrisses.
    for(const [width,tone] of [[.51,1],[.217,0]]){
      ctx.lineWidth=width
      ctx.strokeStyle=tones[base][tone]
      ctx.stroke(path)
    }
  }
  // Das Bankett wird an Bögen nicht von der nächsten Stosskante
  // überdruckt. Breiten und Farbwechsel laufen über mehrere Meter aus.
  for(let pass=0;pass<3;pass++){
    let previous
    for(const {x,z,dx,dz,len,dist,kind} of pieces){
      const colours=tones[kind]
      const u=x+dx*len,v=z+dz*len
      const wave=Math.sin(.83*x+.46*z)+.64*Math.sin(z*1.9-x*1.52+dist*.12)
      const offset=kind==='fest'?0:wave*.043
      const width=kind==='fest'?colours[3]:colours[3]+.099*wave
      if(pass!==0||kind!==base||previous&&previous!==base){
        ctx.beginPath()
        ctx.lineWidth=pass===0?1.45:pass===1?(kind==='fest'?1:.89+wave*.044):width
        ctx.strokeStyle=colours[pass]
        ctx.moveTo(x,z)
        if(pass===2)ctx.quadraticCurveTo((x+u)*.5+dz*offset,(z+v)*.5-dx*offset,u,v)
        else ctx.lineTo(u,v)
        ctx.stroke()
      }
      previous=kind
    }
  }
  for(const e of trail.enden??[])anschluss(ctx,e)
  ctx.restore()
}

// An einer Hauswand oder Beckenkante endet die AV-Achse am Objekt.
// Der Mittelpunkt des Spielers muss um seinen Radius davor stehen.
export function zugang(x,z,dx,dz,valid){
  if(valid(x,z))return [x,z]
  for(const d of [.38,.56])if(valid(x+dx*d,z+dz*d))return [x+dx*d,z+dz*d]
  return [x,z]
}

// MOPUBE, Einzelobjektlinie «schmaler Weg». ways.py puffert die Achse
// um 55 cm. An den zwei runden Enden liegen je vier Sehnen von 42 cm.
// Gegenüberliegende Knickpunkte liefern die Achse bis auf die cm-Rundung.
// Bei abgeschnittenen oder asymmetrischen Ringen nur die Fläche benutzen.
export function wegachse(r){
  const n=r.length,ends=[]
  const span=(i,j)=>Math.hypot(r[i%n]-r[j%n],r[i%n+1]-r[j%n+1])
  for(let i=0;i<n;i+=2){
    if(Math.abs(span(i,i+2)-.421)>.017||Math.abs(span(i,i+8)-1.1)>.018)continue
    if([2,4,6].every(d=>Math.abs(span(i+d,i+d+2)-.421)<.017))ends.push(i)
  }
  if(ends.length!==2||2*(ends[1]-ends[0])!==n)return
  const line=[]
  for(let i=ends[0]+8,j=ends[0];i<=ends[1];i+=2,j=(j+n-2)%n){
    line.push([(r[i]+r[j])/2,(r[i+1]+r[j+1])/2])
  }
  if(line.length>=2)return line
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
    trails.set(ring,{line,pieces,base,distance})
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
  ctx.restore()
}

// An einer Hauswand oder Beckenkante endet die AV-Achse am Objekt.
// Der Mittelpunkt des Spielers muss um seinen Radius davor stehen.
export function zugang(x,z,dx,dz,valid){
  if(valid(x,z))return [x,z]
  for(const d of [.38,.56])if(valid(x+dx*d,z+dz*d))return [x+dx*d,z+dz*d]
  return [x,z]
}

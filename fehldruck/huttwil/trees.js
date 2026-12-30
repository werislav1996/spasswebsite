import {westGarden} from './westgaerten.js'
import {atBaechPark} from './baechpark.js'
import {atWestbruecke} from './westbruecken.js'
import {byGarage} from './eichenweg.js'
import {atAhorn} from './ahorn.js'
import {atOststeg} from './oststeg.js'
import {atHolzplatz} from './waldwege.js'
// Kronenspitzen im zentralen Quadrat aus swissSURFACE3D / swissALTI3D und
// SWISSIMAGE ©swisstopo. Weitere Bäume nur in vermessenen Waldflächen.
// Amtliche Vermessung vereinfacht © Amt für Geoinformation des Kantons Bern.
function cover(areas, x0, z0, width, depth, step) {
  const canvas=document.createElement('canvas')
  canvas.width=width/step
  canvas.height=depth/step
  const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
  ctx.fillStyle='#777'
  ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.setTransform(1/step,0,0,1/step,-x0/step,-z0/step)
  // Weiss = Wald, Grau = unbestimmt, Schwarz = Verkehrsfläche oder Gewässer.
  ctx.strokeStyle='#000'
  ctx.lineWidth=2.5
  ctx.lineJoin='round'
  for (const {type,rings} of areas) {
    if (type==='garden') continue
    const forest=type==='forest'
    ctx.fillStyle=forest?'#fff':'#000'
    ctx.beginPath()
    for (const ring of rings) {
      ctx.moveTo(ring[0],ring[1])
      for (let i=2;i<ring.length;i+=2) ctx.lineTo(ring[i],ring[i+1])
      ctx.closePath()
    }
    ctx.fill('evenodd')
    if (!forest) ctx.stroke()
  }
  const w=canvas.width
  const pixels=ctx.getImageData(0,0,w,canvas.height).data
  canvas.width=canvas.height=1
  return (x,z)=>pixels[4*(Math.floor((x-x0)/step)+w*Math.floor((z-z0)/step))]
}

function positions(ways,ground,trees) {
  const groups=new Map()
  let state=954
  function random(){
    state=(Math.imul(state,1664525)+1013904223)>>>0
    return state/4294967296
  }
  function add(x,z,h,forest) {
    if(westGarden(x,z,1.26)||byGarage(x,z,1)||atAhorn(x,z,1)||atOststeg(x,z,2.65)||atHolzplatz(x,z,1.75)||atWestbruecke(x,z,2.65)||atBaechPark(x,z,1.6))return
    if (ground.occupied(x,z,1)) return
    const ox=Math.floor(x/200)*200, oz=Math.floor(z/200)*200
    const key=ox+'/'+oz
    if (!groups.has(key)) groups.set(key,{ox,oz,items:[],lod:0,mesh:null})
    const fir=forest ? random()<.61 : h>11 && random()<.12
    const r=Math.min(fir ? 4.8 : 6.25, h*(fir ? .15+random()*.09 : .20+random()*.115))
    groups.get(key).items.push({x,z,h,r,fir,phase:random()*6.28})
  }

  const inside=cover(ways.areas,-1000,-1000,2000,2000,1)
  for (const [e,s,H] of trees) {
    const x=e/4, z=s/4, h=H/4, k=inside(x,z)
    if (k>110 && h>3 && h<42) add(x,z,h,k>240)
  }

  // Jede ausgewertete Luftbildkachel hat eigene Kronen. Wälder nur
  // jenseits der tatsächlich abgedeckten Quadrate ergänzen.
  const outside=cover(ways.areas,-3200,-2400,6000,5200,2)
  const scanned=new Set(ways.land?.tiles.map(([i,j])=>i*16+j))
  if(ways.land){
    for(const [e,s,H] of ways.land.crowns){
      const x=e/4,z=s/4,h=H/4,k=outside(x,z)
      if(k>110&&h>3&&h<42)add(x,z,h,k>240)
    }
  }
  for (let i=-3194;i<2797;i+=10) {
    for (let j=-2394;j<2797;j+=10) {
      const x=i+6*random()-3, z=j+6*random()-3
      if (scanned.has(Math.floor(x/1000)*16+Math.floor(z/1000))||Math.abs(x)<1000&&Math.abs(z)<1000) continue
      if (outside(x,z)>248) add(x,z,9+16*random(),true)
    }
  }
  return [...groups.values()]
}

// Ein Geometriepuffer pro Material und Ausschnitt. Die Dreiecke haben eigene
// Normalen für die facettierten Schatten der Baumkronen.
function shapes(out,wood,t,y,near) {
  const {x,z,h,r,fir,phase}=t
  const n=near ? 7 : 4
  function ring(v,w,skew) {
    const row=[]
    for (let i=0;i<n;i++) {
      const a=phase+i*2*Math.PI/n
      const radius=w*r*(1+skew*.115*Math.sin(i*2.4+phase+v*5))
      row.push([x+radius*Math.cos(a), y+h*(v+skew*.04*Math.cos(i+phase)), z+radius*Math.sin(a)])
    }
    return row
  }
  function band(list,base,top) {
    for (let i=0,j=n-1;i<n;j=i++) {
      list.push(...base[j],...top[j],...base[i],...base[i],...top[j],...top[i])
    }
  }
  function crown(points,top,bottom) {
    for (let i=0,j=n-1;i<n;j=i++) {
      if (top) out.push(...points[j],...top,...points[i])
      if (bottom) out.push(...points[i],...bottom,...points[j])
    }
  }
  const tip=[x+r*.15*Math.cos(phase),y+h,z+r*.15*Math.sin(phase)]
  if (!near) {
    crown(ring(fir ? .20 : .48,1,0),tip,[x,y-1.7,z])
    return
  }
  const radius=Math.max(.082,Math.min(.31,h*.015))/r
  band(wood,ring(-.55/h,radius,0),ring(.54,.64*radius,0))
  if (fir) {
    crown(ring(.24,1,.55),[x,y+.8*h,z],[x,y+.20*h,z])
    crown(ring(.49,.74,.45),tip,[x,y+.45*h,z])
  } else {
    const a=ring(.45,1,1), b=ring(.79,.82,1)
    crown(a,null,[x,y+.26*h,z])
    band(out,a,b)
    crown(b,tip)
  }
}

export function drawTrees({THREE,root,material,height,ways,ground,trees}) {
  const groups=positions(ways,ground,trees)
  const colours=[0x4b7048,0x778342,0x305347,0x69513b]
  function build(g,near) {
    const group=new THREE.Group()
    const parts=[[],[],[],[]]
    for (const t of g.items) {
      const style=near ? (t.fir ? 2 : t.phase<2 ? 1 : 0) : 0
      shapes(parts[style],parts[3],t,height(t.x,t.z),near)
    }
    for (let i=0;i<parts.length;i++) {
      if (!parts[i].length) continue
      const mesh=new THREE.BufferGeometry()
      mesh.setAttribute('position',new THREE.Float32BufferAttribute(parts[i],3))
      mesh.computeVertexNormals()
      const crowns=new THREE.Mesh(mesh,material(colours[i],i===3 ? 19 : 32))
      crowns.layers.enable(2)
      group.add(crowns)
    }
    group.name='Bäume '+g.ox+'/'+g.oz
    return group
  }
  let lastX=Infinity, lastZ=Infinity
  return function updateTrees(x,z) {
    if (Math.abs(x-lastX)+Math.abs(z-lastZ)<12) return
    lastX=x;lastZ=z
    for (const g of groups) {
      const d=Math.hypot(Math.max(0,g.ox-x,x-g.ox-200),Math.max(0,g.oz-z,z-g.oz-200))
      const lod=d>(g.lod ? 1060 : 1000) ? 0 : d<(g.lod===2 ? 180 : 155) ? 2 : 1
      if (g.lod===lod) continue
      if (g.mesh) {
        root.remove(g.mesh)
        for (const part of g.mesh.children) part.geometry.dispose()
        g.mesh=null
      }
      if (lod) {
        g.mesh=build(g,lod===2)
        root.add(g.mesh)
      }
      g.lod=lod
    }
  }
}

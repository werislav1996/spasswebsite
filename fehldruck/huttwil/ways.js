// Amtliche Vermessung vereinfacht © Amt für Geoinformation des Kantons Bern.
// Die gleichen Umrisse dienen dem Ortsplan und der begehbaren 3D-Welt.
import {paintSports} from './sportsground.js'
import {loadLandscape,layers,makeSurfaceIndex} from './landscape.js'
export {sidewalks} from './sidewalks.js'
const palette = {
  garden:'#79a052', field:'#93a55b', crop:'#ab9a5b', grove:'#507445', yard:'#a3937a', patio:'#c2ad92',
  turf:'#54813d',trackred:'#a45946',court:'#b96a52',runout:'#c7b998',grit:'#a89e8b',
  apron:'#bcb2a0',drive:'#827e73', gravel:'#b8aa8c', slabs:'#c7bba6',
  forest:'#456448', water:'#518f9a', paved:'#928b7d', parking:'#67696a', bus:'#4f555a',
  rail:'#806c5b', path:'#a89974', road:'#414851', walk:'#aaa595',
  island:'#d4c9a8', platform:'#a69b88'
}

export async function loadWays() {
  const [ways,land]=await Promise.all([survey(),loadLandscape()])
  ways.land=land
  ways.layers=layers(ways)
  ways.cover=makeSurfaceIndex(ways.layers)
  return ways
}

async function survey() {
  const res = await fetch(new URL('./data/ways.bin',import.meta.url))
  if (!res.ok) throw Error('Huttwil · Vermessungsdaten fehlen (' + res.status + ')')
  const data = await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).json()
  return decodeWays(data)
}

export function decodeWays(data) {
  const invalid = () => Error('Huttwil · Ungültige Vermessungsdaten')
  if (data.version !== 1 || !data.areas?.length || !data.tracks?.length || !data.curbs?.length) throw invalid()
  function line(a) {
    if (a.length < 4 || a.length%2) throw invalid()
    let x=0, z=0
    for (let i=0; i<a.length; i+=2) {
      x+=a[i]; z+=a[i+1]
      if (!Number.isFinite(x+z) || x < -320000 || x > 280000 || z < -240000 || z > 280000) throw invalid()
      a[i]=x/100
      a[i+1]=z/100
    }
    return a
  }
  const areas = data.areas.map(([type,...rings]) => {
    if (!Object.hasOwn(palette,type) || !rings.length || rings.some(r=>r.length<6)) throw invalid()
    return {type,rings:rings.map(line)}
  })
  return {source:data.source, areas, tracks:data.tracks.map(line), curbs:data.curbs.map(line)}
}

// In einer Kachel überlagern wir die Farbe unmittelbar auf dem Höhenraster.
// So folgt jede Strassenkante auch beim Wechsel der Terrainauflösung exakt
// dem Boden. Der Überstand von zwei Metern vermeidet Nähte beim Filtern.
const size=200, margin=2, span=size+2*margin
function atlas(ways) {
  const cells = new Map()
  function add(type, rings, closed, surface) {
    let x1=Infinity,z1=Infinity,x2=-Infinity,z2=-Infinity
    const path=new Path2D()
    for (const ring of rings) {
      path.moveTo(ring[0],ring[1])
      for (let i=0;i<ring.length;i+=2) {
        const x=ring[i],z=ring[i+1]
        if (i) path.lineTo(x,z)
        x1=Math.min(x1,x); x2=Math.max(x2,x)
        z1=Math.min(z1,z); z2=Math.max(z2,z)
      }
      if (closed) path.closePath()
    }
    const record={type,path,surface,variant:Math.abs(Math.round(x1*3.7+z1*13.1))%6}
    for (let x=size*Math.floor((x1-margin)/size);x<=x2+margin;x+=size) {
      for (let z=size*Math.floor((z1-margin)/size);z<=z2+margin;z+=size) {
        const key=x+'/'+z
        if (!cells.has(key)) cells.set(key,[])
        cells.get(key).push(record)
      }
    }
  }
  for (const {type,rings,surface} of ways.layers??ways.areas) add(type,rings,true,surface)
  for (const line of ways.tracks) add('track',[line],false)
  return cells
}

function paint(records,ox,oz,pixels) {
  const canvas = document.createElement('canvas')
  canvas.width=canvas.height=pixels
  // Jede Kachel wird einmal gezeichnet und direkt als Textur gelesen.
  const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
  ctx.fillStyle='#87945b'
  ctx.fillRect(0,0,pixels,pixels)
  const scale=pixels/span
  ctx.setTransform(scale,0,0,scale,(margin-ox)*scale,(margin-oz)*scale)
  ctx.lineJoin='round'
  function stroke(path,width,color) {
    ctx.strokeStyle=color
    ctx.lineWidth=width
    ctx.stroke(path)
  }
  const fields=['#9ca85b','#819651','#a7ac65','#809957','#a4a76b','#8eaa61']
  const lawns=['#81a259','#79a052','#719654','#88a659','#829e57','#789850']
  for (const {path,type,variant,surface} of records) {
    if (type==='track') {
      stroke(path,2.85,'#756453')
      stroke(path,1.58,'#36383b')
      stroke(path,1.25,'#756453')
    } else {
      if(!surface&&(type==='garden'||type==='yard'||type==='road'||type==='parking'||type==='bus')){
        stroke(path,type==='road'?.34:.21,type==='road'?'#cfc7b0':'#736f5d')
      }
      ctx.fillStyle=type==='field'?fields[variant]:type==='garden'?lawns[variant]:palette[surface??type]
      ctx.fill(path,'evenodd')
      if(type==='road'||type==='bus'){
        ctx.save()
        ctx.clip(path,'evenodd')
        stroke(path,.49,'#666967')
        stroke(path,.12,'#393c3b')
        ctx.restore()
      }
      if(type==='patio')stroke(path,.13,'#816a51')
      if((type==='yard'&&!surface)||type==='parking')stroke(path,.085,'#c6b899')
      if(surface==='slabs')stroke(path,.087,'#978a76')
      if (type==='walk' || type==='island') stroke(path,.13,'#dad2bc')
      if (type==='platform') {
        ctx.save()
        ctx.clip(path,'evenodd')
        stroke(path,1.86,'#fff7cf')
        stroke(path,1.42,palette.platform)
        stroke(path,.42,'#d8d2b9')
        ctx.restore()
      }
    }
  }
  paintSports(ctx,ox-margin,oz-margin,span)
  return canvas
}

// Die Druckschraffuren des Weltmaterials bleiben erhalten. Die Grundfarben
// unterscheiden Asphalt, Pflaster, Gras und Wasser auch in niedrigeren Mipmaps.
const land = `
  c=texture2D(wayPrint,(world.xz-wayOrigin)/${span}.).rgb;
  if(c.b>c.r+.17) mode=0.;
  else if(distance(c,vec3(.329,.506,.239))<.018) mode=42.;
  else if(c.r>c.g+.224 && c.g>c.b+.041) mode=43.;
  else if(distance(c,vec3(.659,.620,.545))<.019||distance(c,vec3(.78,.725,.596))<.017) mode=41.;
  else if(distance(c,vec3(.78,.733,.651))<.018||distance(c,vec3(.737,.698,.627))<.015) mode=39.;
  else if(distance(c,vec3(.722,.667,.549))<.018) mode=41.;
  else if(distance(c,vec3(.761,.678,.573))<.019) mode=39.;
  else if(distance(c,vec3(.639,.576,.478))<.019) mode=40.;
  else if(c.g>c.r+.08 && c.g>c.b && c.r>.38) mode=38.;
  else if(c.g>c.r+.009 && c.g>c.b) mode=23.;
  else if(c.b>c.r+.01 || c.r<.55) mode=4.;
  else mode=5.;
`

function surfaceFactory(THREE,ways) {
  // Die Hauszugänge stehen nach dem Aufbau der Fassaden fest.
  let cells
  const mobile=matchMedia('(pointer:coarse)').matches
  return function surface(ox,oz,step,grass) {
    const records=(cells??=atlas(ways)).get(ox+'/'+oz)
    if (!records) return
    let pixels=step===1 ? 2048 : step===2 ? 1024 : step===4 ? 512 : step===8 ? 128 : 64
    if (mobile && pixels>=512) pixels/=2
    const texture=new THREE.CanvasTexture(paint(records,ox,oz,pixels))
    texture.flipY=false
    texture.anisotropy=4
    const m=new THREE.ShaderMaterial({
      side:grass.side,
      uniforms:{
        ...grass.uniforms,
        wayPrint:{value:texture},
        wayOrigin:{value:new THREE.Vector2(ox-margin,oz-margin)}
      },
      vertexShader:grass.vertexShader,
      fragmentShader:'uniform sampler2D wayPrint;\nuniform vec2 wayOrigin;\n'+
        grass.fragmentShader.replace('// Oberflaechen',land)
    })
    m.addEventListener('dispose',()=>texture.dispose())
    return m
  }
}

// Detailkörper nur im Nahbereich. Die Gleislinie der Vermessung ist eine
// Mittelachse, die beiden Schienen stehen auf 1.435 m lichter Spurweite.
function segments(ways) {
  const cells=new Map()
  function segment(kind,x,z,dx,dz) {
    const ox=Math.floor(x/100)*100, oz=Math.floor(z/100)*100
    const key=ox+'/'+oz
    if (!cells.has(key)) cells.set(key,{ox,oz,items:[],group:null})
    cells.get(key).items.push({kind,x,z,dx,dz})
  }
  function path(line) {
    let tie=.31
    for (let i=2;i<line.length;i+=2) {
      const x=line[i-2], z=line[i-1]
      const dx=line[i]-x, dz=line[i+1]-z, length=Math.hypot(dx,dz)
      if (length<.001) continue
      const n=Math.ceil(length)
      for (let j=0;j<n;j++) segment('rail',x+dx*j/n,z+dz*j/n,dx/n,dz/n)
      const u=dx/length, v=dz/length
      for (;tie<length;tie+=.64) {
        segment('tie',x+u*tie-v*1.28,z+v*tie+u*1.28,v*2.56,-u*2.56)
      }
      tie-=length
    }
  }
  for (const line of ways.tracks) path(line)
  return [...cells.values()]
}

function details(THREE,cell,height,material) {
  const group=new THREE.Group()
  const items={tie:[],rail:[]}
  // Oberseite und beide Längsseiten des Profils folgen dem Boden.
  function beam(out,{x,z,dx,dz},offset,w,bottom,top) {
    const scale=1/Math.hypot(dx,dz)
    const u=-dz*scale, v=dx*scale
    const x0=x+u*offset, z0=z+v*offset
    const x1=x0+dx, z1=z0+dz
    const y0=height(x0,z0), y1=height(x1,z1)
    const a=[x0-u*w,y0+top,z0-v*w], b=[x0+u*w,y0+top,z0+v*w]
    const c=[x1+u*w,y1+top,z1+v*w], d=[x1-u*w,y1+top,z1-v*w]
    const low=([x,y,z])=>[x,y+bottom-top,z]
    const e=low(a), f=low(b), g=low(c), h=low(d)
    out.push(...a,...b,...d, ...b,...c,...d, ...b,...f,...c, ...c,...f,...g, ...a,...d,...e, ...d,...h,...e)
  }
  for (const s of cell.items) {
    if (s.kind==='rail') {
      for (const side of [-1,1]) beam(items.rail,s,side*.755,.0375,.012,.146)
    } else beam(items.tie,s,0,.117,-.045,.065)
  }
  for (const [key,colour,style] of [['rail',0xa9aca9,6],['tie',0x55473d,19]]) {
    if (!items[key].length) continue
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(items[key],3))
    g.computeVertexNormals()
    const m=new THREE.Mesh(g,material(colour,style))
    m.name='Vermessung '+key+' '+cell.ox+'/'+cell.oz
    group.add(m)
  }
  return group
}

export function drawWays({THREE,root,material,height,ways}) {
  const cells=segments(ways)
  let lastX=Infinity, lastZ=Infinity
  function updateWays(x,z) {
    if (Math.abs(lastX-x)+Math.abs(lastZ-z)<8) return
    lastX=x; lastZ=z
    for (const c of cells) {
      const dx=Math.max(0,c.ox-x,x-c.ox-100)
      const dz=Math.max(0,c.oz-z,z-c.oz-100)
      if (dx*dx+dz*dz < 100*100 && !c.group) {
        c.group=details(THREE,c,height,material)
        root.add(c.group)
      } else if (dx*dx+dz*dz > 125*125 && c.group) {
        root.remove(c.group)
        for (const child of c.group.children) child.geometry.dispose()
        c.group=null
      }
    }
  }
  updateWays.surface=surfaceFactory(THREE,ways)
  return updateWays
}

import {bahnhofMarken} from './bahnhofwest.js'
import {stadtPaint} from './staedtli.js'
import {tankPaint} from './tankstellen.js'
import {paintOuterRoads} from './roadpaint.js'
import {zoneSigns} from './outskirtpaint.js'
import {entranceSigns,prioritySigns} from './fiechtenpaint.js'
import {siloZones,siloPriority} from './silopaint.js'
import {pitches} from './pitches.js'

// Bodenmarkierungen Huttwil. Lage aus SWISSIMAGE 2024 ©swisstopo,
// Strichbreiten und Schriftformen für den FEHLDRUCK-Druck in Metern gesetzt.
const weiss = 0xeae6ce, gelb = 0xf4c636, blau = 0x6599c8, rot = 0xc56454, dunkel = 0x333632
const mix = ([x,z], [u,v], t) => [x + (u-x)*t, z + (v-z)*t]
const length = ([x,z], [u,v]) => Math.hypot(u-x, v-z)

// An jeder Gitterlinie und NW–SO-Diagonale schneiden, damit auch eine
// lange Linie im Gefälle vollständig auf den 1-m-Dreiecken aufliegt.
const coord = ([x,z], axis) => axis === 0 ? x : axis === 1 ? z : x-z
function project(points, out, height, axis = 0) {
  for (; axis < 3; axis++) {
    const values = points.map(p => coord(p, axis))
    const lo = Math.floor(Math.min(...values) + 1e-6) + 1
    const hi = Math.ceil(Math.max(...values) - 1e-6) - 1
    if (lo > hi) continue
    const cut = Math.floor((lo + hi) / 2), left = [], right = []
    for (let i = 0; i < points.length; ++i) {
      const j = (i + 1) % points.length, a = values[i] - cut, b = values[j] - cut
      if (a <= 0) left.push(points[i])
      if (a >= 0) right.push(points[i])
      if (a*b < 0) {
        const p = mix(points[i], points[j], a / (a-b))
        left.push(p)
        right.push(p)
      }
    }
    project(left, out, height, axis)
    project(right, out, height, axis)
    return
  }
  const emit = ([x,z]) => out.push(x, height(x,z)+.027, z)
  const a = points[0]
  for (let k = 2; k < points.length; k++) {
    const b = points[k-1], c = points[k]
    const area = (b[1]-a[1])*(c[0]-a[0]) - (b[0]-a[0])*(c[1]-a[1])
    if (Math.abs(area) < 1e-7) continue
    emit(a)
    emit(area > 0 ? b : c)
    emit(area > 0 ? c : b)
  }
}

// Strichschrift. Die Breite folgt der Fahrtrichtung der jeweiligen Zufahrt.
const glyphs = {
  B: '63012543 45876', U: '0367852', S: '210345876',
  T: '012 147', O: '012587630', P: '63012543', Z: '012678',
  N: '6082', E: '2103678 345',
  C: '2103678', H: '036 258 345', L: '03678', K: '036 238', W: '06482'
}

// Die länglichen Tempo-30-Schablonen haben runde Köpfe und eine
// schmalere Laufweite als STOP und ZONE. Die Kanten der Farbstreifen
// teilen sich an jeder Biegung denselben Schnittpunkt.
function stencil(shift,line,closed=false) {
  const normal=([x,z],[u,v])=>{
    const k=1/Math.hypot(u-x,v-z)
    return [(z-v)*k,(u-x)*k]
  }
  const n=line.length
  const edges=line.map(([x,z],i)=>{
    const a=line[(i+n-1)%n],b=line[(i+1)%n],p=line[i]
    const left=closed||i>0?normal(a,p):normal(p,b)
    const right=closed||i<n-1?normal(p,b):left
    const k=.036/(1+left[0]*right[0]+left[1]*right[1])
    const dx=k*(left[0]+right[0]),dz=k*(left[1]+right[1])
    return [[x+shift+dx,z+dz],[x+shift-dx,z-dz]]
  })
  if(closed)edges.push(edges[0])
  return edges
}
const thirty=[
  stencil(-.192,[[-.122,.281],[-.117,.372],[-.091,.424],[-.053,.454],[.007,.461],
    [.07,.445],[.107,.402],[.123,.332],[.123,.156],[.107,.084],[.073,.036],[.019,.008],[-.042,.008]]),
  stencil(-.192,[[-.042,.008],[.019,.008],[.08,-.024],[.113,-.078],[.126,-.153],[.126,-.324],
    [.112,-.393],[.076,-.441],[.024,-.46],[-.043,-.457],[-.093,-.425],[-.117,-.367],[-.122,-.286]]),
  stencil(.192,[[-.125,.31],[-.111,.39],[-.074,.44],[0,.462],[.074,.44],[.111,.39],[.125,.31],
    [.125,-.31],[.111,-.39],[.074,-.44],[0,-.462],[-.074,-.44],[-.111,-.39],[-.125,-.31]],true)
]

// Kreisinsel am Bahnhof. Der Betonkranz folgt dem geneigten Gelände.
// Die Lage der Pfosten ist dem Luftbild entnommen, die Höhe angenähert.
function island(THREE, root, material, height, ground) {
  const cx=-396.1, cz=-225.7, concrete=[], stone=[], metal=[], reflector=[]
  function band(out,r1,h1,r2,h2, x=cx,z=cz, n=96, level) {
    const point=(r,h,t) => {
      const u=x+r*Math.cos(t), v=z+r*Math.sin(t)
      return [u, (level ?? height(u,v))+h, v]
    }
    let a=point(r1,h1,0), d=point(r2,h2,0)
    for (let i=1; i<=n; ++i) {
      const t=i*Math.PI*2/n
      const b=point(r1,h1,t), c=point(r2,h2,t)
      out.push(...a,...c,...b)
      if (r2) out.push(...a,...d,...c)
      a=b
      d=c
    }
  }
  const apron = .062 // über den Randsteinen des Vermessungslayers
  band(stone,7,-.03,7,apron)
  band(stone,7,apron,6.92,apron)
  for (let i=0; i<4; ++i) band(concrete,6.92-i*.675,apron,6.92-(i+1)*.675,apron)
  band(stone,4.22,apron,4.22,.116)
  band(concrete,4.22,.116,4.09,.13)
  for (let i=8; i>0; --i) band(stone,4.09*i/8,.13,4.09*(i-1)/8,.13)
  for (let i=0; i<12; ++i) {
    const t=.09+i*Math.PI/6, x=cx+Math.cos(t)*3.93, z=cz+Math.sin(t)*3.93
    const level=height(x,z)
    const rim=(out,r1,h1,r2,h2)=>band(out,r1,h1,r2,h2,x,z,12,level)
    rim(metal,.12,.09,.12,.18)
    rim(metal,.12,.18,.084,.21)
    rim(metal,.084,.21,.084,.72)
    rim(reflector,.084,.72,.084,.82)
    rim(metal,.084,.82,.084,.92)
    rim(metal,.084,.92,.062,.94)
    rim(metal,.062,.94,0,.94)
    ground?.post(x,z,.115)
  }
  for (const [points,tint,style] of [[concrete,0xaea99e,5],[stone,0x7c7668,3],[metal,0x2a3032,6],[reflector,weiss,12]]) {
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(points,3))
    g.computeVertexNormals()
    const mesh=new THREE.Mesh(g,material(tint,style))
    mesh.name='Bahnhofkreisel'
    root.add(mesh)
  }
}

// Die Vermessung und das Orthofoto stammen aus verschiedenen Jahren.
// Strassenfarbe an den Belagsgrenzen beschneiden. Nur am Bahnübergang
// und bei der gelben Schraffur am Schulweg liegen Linien auf Sonderflächen.
function clipPaint(points,colour,cover,height) {
  if (!cover) return points
  const out = []
  function printable(x,z) {
    const type=cover(x,z)
    if (type==='rail') return x>-469 && x< -439 && z>-278 && z< -239
    if (type==='walk') return colour===gelb && x>44 && x<85 && z>-88 && z< -77
    return type==='road'||type==='parking'||type==='bus'||type==='paved'||type==='yard'
  }
  function point(x,z,y) {
    x=Math.fround(x)
    z=Math.fround(z)
    return {x,y,z,ok:printable(x,z)}
  }
  const mid=(a,b)=>point((a.x+b.x)/2,(a.z+b.z)/2)
  const level=p=>p.y??(p.y=height(p.x,p.z)+.027)
  const emit=p=>out.push(p.x,level(p),p.z)
  function triangle(a,b,c,depth) {
    const x=(a.x+b.x+c.x)/3,z=(a.z+b.z+c.z)/3
    const inside=printable(x,z)
    if (!inside && !a.ok && !b.ok && !c.ok) return
    const ab=mid(a,b),bc=mid(b,c),ca=mid(c,a)
    // Auch ein Grundriss vollständig auf Asphalt kann einen kleinen
    // Höhensprung am Randstein schneiden. Dort weiter unterteilen.
    if (inside && a.ok && b.ok && c.ok && ab.ok && bc.ok && ca.ok &&
        Math.abs((level(a)+level(b)+level(c))/3-height(x,z)-.027)<.016) {
      emit(a);emit(b);emit(c)
    } else if (depth) {
      triangle(a,ab,ca,depth-1)
      triangle(ab,b,bc,depth-1)
      triangle(ca,bc,c,depth-1)
      triangle(ab,bc,ca,depth-1)
    }
  }
  const vertex=i=>point(points[i],points[i+2],points[i+1])
  for(let i=0;i<points.length;i+=9) triangle(vertex(i),vertex(i+3),vertex(i+6),4)
  return out
}

export function drawMarkings(model) {
  const {THREE,root,material,height,ground,ways}=model
  zoneSigns(model,[...entranceSigns,...siloZones])
  prioritySigns(model,siloPriority)
  pitches(model,project)
  island(THREE, root, material, height, ground)
  // Parkplätze, Rinnen und Rasengitter bringen eigene Druckfarben mit.
  const inks = new Map()
  function fill(points,colour=weiss) {
    if (!inks.has(colour)) inks.set(colour,[])
    project(points,inks.get(colour),height)
  }
  function stroke(a,b,width=.12,colour=weiss) {
    const len = length(a,b)
    if (len < .001) return
    const u = (b[1]-a[1]) * width/(2*len), v = (a[0]-b[0]) * width/(2*len)
    fill([[a[0]+u,a[1]+v],[b[0]+u,b[1]+v],[b[0]-u,b[1]-v],[a[0]-u,a[1]-v]],colour)
  }
  function path(points,width,colour) {
    for (let i=1; i<points.length; ++i) stroke(points[i-1],points[i],width,colour)
  }
  function dashed(a,b,dash=.5,gap=.5,colour=weiss,width=.12) {
    const len=length(a,b)
    for (let d=0; d<len; d+=dash+gap) stroke(mix(a,b,d/len),mix(a,b,Math.min(1,(d+dash)/len)),width,colour)
  }
  function zebra(a,b,count,span=3) {
    const len = length(a,b), dx = (b[1]-a[1])/len*span*.5, dz = (a[0]-b[0])/len*span*.5
    for (let i=0; i<count; ++i) {
      const [x,z]=mix(a,b,i/(count-1))
      stroke([x-dx,z-dz],[x+dx,z+dz],.5,gelb)
    }
  }
  function yieldLine(a,b,count) {
    const len=length(a,b), dx=(b[0]-a[0])/len, dz=(b[1]-a[1])/len
    for (let i=0; i<count; ++i) {
      const [x,z]=mix(a,b,(i+.5)/count)
      fill([[x-dx*.25,z-dz*.25],[x+dx*.25,z+dz*.25],[x-dz*.64,z+dx*.64]])
    }
  }
  function arrow(a,b) {
    const len=length(a,b), u=(b[0]-a[0])/len, v=(b[1]-a[1])/len
    const [x,z]=b
    stroke(a,b,.17)
    for (const edge of [-.45,.45]) {
      fill([b,[x-u*2.35-v*edge,z-v*2.35+u*edge],[x-u*1.62,z-v*1.62]])
    }
  }
  // Warnzeichen in zwei Druckfarben ohne übereinanderliegende Flächen.
  function warning(a,b,c,kind) {
    const outer=[a,b,c], centre=mix(mix(a,b,.5),c,1/3)
    const inner=outer.map(p=>mix(centre,p,kind==='school'?.776:.63))
    for(let i=0;i<3;i++){
      const j=(i+1)%3
      fill([outer[i],outer[j],inner[j],inner[i]],rot)
    }
    if(kind!=='school')return fill(inner)

    // Das Kindersignal auf dem Dornackerweg ist in Fahrtrichtung
    // gestreckt. Die schwarzen Flächen aus dem weissen Dreieck
    // ausschneiden, damit beim Gehen keine zweite Farbschicht flackert.
    const at=([u,h])=>new THREE.Vector2(
      (inner[0][0]+inner[1][0])*(1-h)*.5+(inner[1][0]-inner[0][0])*u*.5+inner[2][0]*h,
      (inner[0][1]+inner[1][1])*(1-h)*.5+(inner[1][1]-inner[0][1])*u*.5+inner[2][1]*h)
    const head=(x,y,r)=>Array.from({length:10},(_,i)=>
      [x+Math.cos(i*Math.PI/5)*r,y+Math.sin(i*Math.PI/5)*r*.28])
    const cut=[
      head(-.127,.65,.112),
      [[-.225,.58],[-.071,.58],[.024,.436],[.115,.385],[.067,.331],[-.054,.386],
       [-.146,.295],[-.017,.192],[.012,.066],[-.115,.066],[-.146,.165],[-.296,.236],
       [-.384,.158],[-.627,.061],[-.759,.08],[-.487,.209],[-.352,.368],[-.291,.495],
       [-.427,.376],[-.491,.419],[-.338,.555]],
      head(.27,.494,.102),
      [[.173,.424],[.342,.424],[.424,.341],[.575,.256],[.512,.218],[.382,.303],
       [.456,.21],[.675,.098],[.559,.078],[.321,.169],[.243,.233],[.19,.166],
       [.168,.073],[.066,.07],[.08,.191],[.144,.298],[.133,.36]]
    ].map(r=>r.map(at))
    const triangle=inner.map(([x,z])=>new THREE.Vector2(x,z))
    const paint=(ring,holes,ink)=>{
      const points=[ring,...holes].flat().map(p=>[p.x,p.y])
      for(const face of THREE.ShapeUtils.triangulateShape(ring,holes))fill(face.map(i=>points[i]),ink)
    }
    paint(triangle,cut,weiss)
    for(const r of cut)paint(r,[],dunkel)
  }
  function parking(a,b,c,count,ink=blau,outline='closed') {
    if(outline==='unmarked')return
    const d=[c[0]+b[0]-a[0],c[1]+b[1]-a[1]]
    if (outline==='closed'||outline==='joined') {
      stroke(a,b,.12,ink)
      stroke(c,d,.12,ink)
    }
    // Die erste Trennlinie gehört bei benachbarten Feldern zur vorherigen Reihe.
    const first=outline==='joined'||outline==='adjacent'?1:0
    for (let i=first; i<=count; i++) {
      const start=mix(a,b,i/count), end=mix(c,d,i/count)
      if (outline!=='corners' && outline!=='front') stroke(start,end,.12,ink)
      else {
        const leg=(outline==='front'?.51:.41)/length(a,b), inward=.35/length(a,c)
        for(const [from,to,p,q] of [[a,b,start,end],[c,d,end,start]]) {
          stroke(mix(from,to,Math.max(0,i/count-leg)),mix(from,to,Math.min(1,i/count+leg)),.1,ink)
          stroke(p,mix(p,q,inward),.1,ink)
          if(outline==='front')break
        }
      }
    }
  }
  function text(label,[x,z],facing,size,ink=weiss,width=size) {
    const len=length([x,z],facing), u=(facing[0]-x)/len, v=(facing[1]-z)/len
    if(label==='30') {
      const place=([r,h])=>[x+(u*h-v*r)*size,z+(v*h+u*r)*size]
      for(const shape of thirty) {
        for(let i=1;i<shape.length;i++){
          const [a,b]=shape[i-1], [c,d]=shape[i]
          fill([place(a),place(b),place(d),place(c)],ink)
        }
      }
      return
    }
    for (let i=0; i<label.length; ++i) {
      const point = n => {
        const right=((i-(label.length-1)/2)*.47+(n%3-1)*.145)*width
        const up=(1-Math.floor(n/3))*.46*size
        return [x-v*right+u*up,z+u*right+v*up]
      }
      for (const line of glyphs[label[i]].split(' ')) path([...line].map(point),Math.min(size,width)*.086,ink)
    }
  }

  layout({stroke,path,dashed,zebra,yieldLine,arrow,parking,text,warning})

  // Genau eine Geometrie je Druckfarbe für den gesamten Abschnitt.
  for (const [colour, points] of inks) {
    const g = new THREE.BufferGeometry()
    const paint=clipPaint(points,colour,ways?.cover,height)
    g.setAttribute('position', new THREE.Float32BufferAttribute(paint, 3))
    g.computeVertexNormals()
    const quelle=material(colour,12),ink=quelle.clone()
    // Geometrieversatz separat, Licht- und Wetterwerte mit dem Ort teilen.
    ink.uniforms=quelle.uniforms
    ink.polygonOffset = true
    ink.polygonOffsetFactor = -1
    ink.polygonOffsetUnits = -1
    const mesh = new THREE.Mesh(g, ink)
    mesh.name = 'Strassenmarkierung'
    root.add(mesh)
  }
}


// Für die ausgeschnittenen Buchten und ihre Farbe dieselben Ecken verwenden
// wie für die weissen, blauen und gelben Parkfeldmarkierungen.
export function parkingSurfaces(paint=layout){
 const areas=[]
 const noop=()=>{}
 function parking(a,b,c,count,ink=blau){
   const u=b[0]-a[0],v=b[1]-a[1],p=c[0]-a[0],q=c[1]-a[1]
   const cross=u*q-v*p
   const pad=.18*Math.hypot(p,q)/Math.abs(cross)
   const depth=.18*Math.hypot(u,v)/Math.abs(cross)
   const point=(i,j)=>[a[0]+i*u+j*p,a[1]+i*v+j*q]
   const pts=[point(-pad,-depth),point(1+pad,-depth),point(1+pad,1+depth),point(-pad,1+depth)]
   if(cross<0)pts.reverse()
   areas.push({type:'parking',rings:[pts.flat()],count,blue:ink===blau})
 }
 paint({stroke:noop,path:noop,dashed:noop,zebra:noop,yieldLine:noop,arrow:noop,parking,text:noop,warning:noop,weiss,gelb,blau})
 return areas
}
export function layout({stroke,path,dashed,zebra,yieldLine,arrow,parking,text,warning}){
  // Bahnübergang westlich des Bahnhofplatzes
  dashed([-551.88,-257.5],[-510.75,-249.62],4,2)
  stroke([-510.75,-249.75],[-485.62,-245])
  stroke([-510.75,-249.88],[-511.5,-246.62],.45)
  stroke([-539.38,-251.25],[-540.25,-246.88])
  dashed([-544.11,-252.34],[-539.38,-251.25])
  yieldLine([-458.27,-263.73],[-455.9,-269.85],9)
  yieldLine([-455.9,-269.85],[-451.15,-274.85],9)
  path([[-458.27,-263.6],[-461,-248.12],[-461.62,-247.38],[-462.5,-246.88],[-464,-246.62],[-467.75,-247.12]],.18)
  yieldLine([-462.88,-246.25],[-455.88,-245],9)
  dashed([-447.38,-276.62],[-454.38,-267.75],1,.7)
  stroke([-456.62,-268],[-454.25,-266.62],.42)
  path([[-454.25,-266.62],[-455.38,-264.5],[-455.88,-262.5],[-456.12,-258.62]])
  path([[-450.76,-265.26],[-451.79,-262.15],[-452.14,-259.03],[-451.68,-256.35],[-450.51,-253.89],[-448.63,-251.76],[-446.06,-249.93],[-443.32,-248.59]],.18,gelb)
  path([[-450.16,-265.05],[-451.18,-262.01],[-451.50,-259.04],[-451.07,-256.54],[-449.98,-254.22],[-448.20,-252.22],[-445.74,-250.46],[-443.03,-249.18]],.15,gelb)
  zebra([-443.96,-247.18],[-445.13,-245.55],3)
  dashed([-485.62,-245],[-447.83,-237.58],1,1)
  dashed([-466.75,-243.88],[-448.15,-240.22],1,1)

  // Bahnhofkreisel. Verkehrsinseln zwischen den beiden Hälften der Übergänge.
  zebra([-446.47,-242.66],[-446.91,-240.71],3)
  zebra([-447.91,-237.79],[-448.31,-235.82],3)
  stroke([-439.1,-241.6],[-440,-238.5],.5)
  stroke([-436.4,-244.5],[-437.4,-241.4],.44)
  stroke([-441.2,-242.3],[-433.4,-240.8],.14)
  dashed([-429.5,-239.9],[-418.8,-237.5],2,4)
  dashed([-435.1,-237.6],[-424.4,-235.4],1,1)
  yieldLine([-408.9,-229.6],[-409.4,-225.2],6)
  dashed([-407.4,-232.2],[-405.5,-234.9])
  dashed([-405.5,-234.9],[-402.5,-236.9])
  yieldLine([-388.1,-235.45],[-393.7,-237.95],8)
  yieldLine([-382.8,-225.4],[-383.2,-228.4],4)
  yieldLine([-383.2,-228.4],[-384.1,-230.9],3)
  yieldLine([-396.7,-212.65],[-390.7,-213.35],8)
  dashed([-405.5,-216.3],[-401.7,-213.8])
  dashed([-385,-217.3],[-382.5,-222])
  dashed([-386.9,-235.8],[-384.2,-231.8])
  stroke([-387.9,-236.3],[-386.7,-237.8],.27)
  parking([-384.9,-245.7],[-376.2,-245.6],[-385,-240.9],3,gelb)
  parking([-365.9,-230.2],[-354,-228.2],[-366.2,-228.2],2,weiss)
  zebra([-349,-223.4],[-350,-220.4],4)
  zebra([-350.5,-218.6],[-351.1,-216.6],3)
  stroke([-348.2,-228.1],[-348.6,-224.4],.17)
  stroke([-348.7,-228.1],[-349.1,-224.4],.17)
  zebra([-404.36,-207.65],[-401.62,-206.29],4)
  zebra([-398.9,-205.6],[-396.1,-204.5],4)

  // Südliche Zufahrt und Einmündung
  dashed([-400.75,-202.06],[-414.08,-181.18],1,1.1)
  dashed([-414.08,-181.18],[-421.94,-169.97],1,1.1)
  dashed([-421.94,-169.97],[-429.67,-161.12],1,1.1)
  dashed([-404.11,-200.38],[-418.27,-178.63],1,1.1)
  dashed([-418.27,-178.63],[-429.38,-162.62],1,1.15)
  yieldLine([-423.02,-163.7],[-416.4,-172.2],14)
  dashed([-422.78,-163.7],[-429,-154.38])
  dashed([-429.38,-162.62],[-442.25,-148.25],1,1.4)
  dashed([-443.38,-145.75],[-455.75,-134],4,2)
  zebra([-413.89,-163.69],[-416.36,-160.43],5)
  zebra([-418.12,-158.42],[-418.84,-155.61],4)
  path([[-423,-163.12],[-421.75,-163.38],[-420.5,-163.12],[-418.25,-161],[-419,-159.5],[-421.25,-160.62],[-423,-163.12]],.19)
  stroke([-415.84,-160.79],[-412.3,-159.32],.27)
  dashed([-411.84,-158.37],[-396.88,-155.92],1,1)
  dashed([-396.88,-155.92],[-353.88,-149.21],3,6)

  // Busplatz, Kurzzeitparkplätze und Tempo-30-Zone
  stroke([-344,-241.5],[-345.5,-230.8],.17)
  stroke([-343.5,-241.4],[-345,-230.9],.17)
  dashed([-344.6,-233],[-345.4,-227.9],.72,3.6)
  stroke([-345.1,-233],[-344.1,-232.9])
  stroke([-345.9,-227.9],[-344.9,-227.8])
  dashed([-342,-232.6],[-342.8,-227.5],.72,3.6)
  stroke([-342.5,-232.6],[-341.5,-232.5])
  stroke([-343.3,-227.5],[-342.3,-227.4])
  dashed([-339.4,-232.2],[-340.2,-227.1],.72,3.6)
  stroke([-339.9,-232.2],[-338.9,-232.1])
  stroke([-340.7,-227.1],[-339.7,-227])
  dashed([-336.8,-231.8],[-337.6,-226.7],.72,3.6)
  stroke([-337.3,-231.8],[-336.3,-231.7])
  stroke([-338.1,-226.7],[-337.1,-226.6])
  stroke([-331.8,-231.3],[-332.6,-226.3])
  arrow([-344.9,-228.1],[-341.6,-227.5])
  arrow([-340.7,-227.5],[-337.2,-226.9])
  stroke([-331.3,-226.1],[-331.1,-227.1],.14,gelb)
  stroke([-330.9,-228.1],[-330.7,-229.1],.14,gelb)
  stroke([-330.4,-230.2],[-330.2,-231.2],.14,gelb)
  stroke([-330,-232.1],[-329.8,-233.1],.14,gelb)
  stroke([-329.5,-234.1],[-329.1,-235],.14,gelb)
  stroke([-328.7,-235.9],[-328.2,-236.8],.14,gelb)
  stroke([-327.5,-237.6],[-326.9,-238.3],.14,gelb)
  stroke([-326.1,-238.9],[-325.3,-239.4],.14,gelb)
  stroke([-324.4,-239.9],[-323.4,-240.3],.14,gelb)
  stroke([-322.5,-240.5],[-321.6,-240.7],.14,gelb)
  text('BUS',[-323.9,-233.1],[-326.3,-228.7],1.7,gelb)
  yieldLine([-325.9,-224.5],[-331.2,-225.8],7)
  yieldLine([-320.8,-238.7],[-318.6,-235.6],5)
  parking([-323.9,-222.7],[-314.3,-219.9],[-324.4,-221],2,weiss)
  // Die beiden Leitlinien laufen am blauen Zonenbalken zusammen.
  dashed([-347.8,-220.38],[-333.07,-218.49],1,1)
  dashed([-333.07,-218.49],[-312.76,-212.17],1,1)
  dashed([-348.69,-218.64],[-312.54,-211.57],1,1)
  stroke([-309.98,-214.74],[-311.52,-208.16],.92,blau)
  text('ZONE',[-304.1,-208.7],[-302.4,-208.3],1.24)
  text('30',[-306.1,-209.1],[-304.1,-208.7],1.94)
  parking([-322.5,-205.9],[-324.3,-194.5],[-326.9,-206.6],5,gelb)
  parking([-317.3,-205.4],[-319.6,-190.3],[-312.5,-204.3],6,gelb)
  stroke([-290.7,-212.9],[-284.5,-211.6],.11,gelb)

  // Ausfahrt, Haltelinie und Parkplätze entlang der Bahnhofstrasse
  yieldLine([-231.7,-198.6],[-238.1,-199.9],9)
  dashed([-231.6,-198.6],[-220.7,-196.4])
  stroke([-231.6,-198.6],[-230,-201.1])
  stroke([-229.5,-201.9],[-228.8,-202.9])
  dashed([-250,-195.8],[-239.4,-193.6])
  stroke([-239.4,-193.6],[-232.5,-192.2],.42)
  stroke([-239.4,-193.6],[-240.3,-191.2])
  text('STOP',[-238.7,-190.1],[-237.4,-193],1.18)
  text('ZONE',[-242.6,-179.6],[-241.2,-183.6],1.18)
  text('30',[-243.2,-177.7],[-241.6,-181.7],1.95)
  stroke([-248.5,-176.9],[-242.5,-174.6],.48)
  parking([-208.8,-196.6],[-203.9,-195.9],[-209,-194.8],1)
  parking([-200,-195],[-190.2,-193.3],[-200.3,-193.3],2)
  parking([-186.2,-192.9],[-176.3,-191.4],[-186.4,-191.2],2)
  parking([-172.25,-190.88],[-162.38,-189.75],[-172.5,-189.12],2)
  parking([-158.38,-189.88],[-148.38,-189],[-158.5,-188],2)
  parking([-167,-181.12],[-182,-182.25],[-167.12,-179.38],3)
  parking([-87.75,-180.5],[-78,-181.25],[-87.62,-178.88],2)
  parking([-29.12,-185.12],[-19.25,-185.62],[-29,-183.5],2)
  parking([-15.25,-186],[-0.12,-187.12],[-15.12,-184.25],3)
  parking([-177.62,-233],[-136.38,-222.25],[-178.12,-230.62],7,gelb)

  // Einmündung ins Städtli
  text('30',[73.75,-216.38],[69.38,-219.75],1.98)
  arrow([116.25,-168.12],[119.25,-161.12])
  parking([54.25,-223.5],[68.12,-218.12],[52.88,-219.62],6,gelb)

  // Südwestseite des Brunnenplatzes
  parking([136.75,-144.75],[143.88,-142.12],[138.12,-139.25],3)
  parking([149.25,-140.12],[156.5,-137.75],[150.38,-134.75],3)
  parking([146.88,-125.12],[152.5,-117.12],[151.5,-125.75],4,gelb)
  dashed([181.38,-82.88],[185.25,-74.12],.45,.5)

  // Brunnenplatz und Kirche. Schrägparkfelder und drei Richtungspfeile.
  arrow([194.2,-136.5],[196.4,-142.6])
  arrow([210.3,-137.2],[208,-131.2])
  arrow([195,-126.7],[201.2,-124.5])
  parking([191.6,-151.3],[187.7,-140.3],[195.1,-147],5)
  parking([187.7,-140.3],[186.8,-137.5],[191.2,-136],1,gelb)
  parking([215.4,-142.4],[210.9,-130],[218.7,-138.1],5)
  path([[200.2,-148.2],[193.6,-129.5],[203.4,-125.9],[210.4,-144.7]],.10)
  path([[191.5,-135.8],[190.6,-133.6],[189.6,-132.4],[188,-131.7],[186.4,-131.6],[185.3,-131.8]],.17)
  path([[209,-125.7],[209.5,-124.1],[210.5,-122.9],[211.8,-122.2],[212.7,-122]],.16)
  yieldLine([209.7,-123.05],[203.7,-125.25],9)
  parking([216.9,-121.8],[231.4,-116.7],[216.4,-120.1],3)

  // Östlicher Städtlieingang und Seitenstrassen
  zebra([259.89,-135],[258.44,-131.22],5)
  yieldLine([284.33,-128.82],[273.33,-132.04],15)
  stroke([284.22,-128.71],[285,-131.67])
  stroke([285.44,-132.56],[285.78,-133.67])
  dashed([261.11,-128.89],[271.56,-125])
  yieldLine([271.67,-125.15],[279.56,-122.71],10)
  stroke([271.67,-125.15],[270.67,-122.33])
  stroke([270.33,-121.56],[269.78,-120.44])
  text('30',[263.89,-111.22],[262.56,-107.78],2.03)
  arrow([250,-103.33],[252.89,-102])
  arrow([247.67,-101.22],[248.56,-97.89])
  dashed([248.67,-102.33],[251.33,-99.22])
  yieldLine([251.42,-99.01],[245.2,-93.46],11)
  yieldLine([249.44,-88.22],[256.22,-94.44],12)
  stroke([249.67,-88.67],[252.33,-87.22])
  dashed([265.56,-83],[273.44,-82.67])
  text('30',[269.89,-81.67],[272.89,-81.56],1.93)
  parking([312.78,-127.33],[322.78,-127.56],[312.78,-125.44],2)
  parking([324.78,-128],[329.78,-128.22],[324.89,-126.22],1)
  dashed([308.33,-118.33],[326,-118.44])
  yieldLine([326,-118.44],[336.44,-119.78],14)
  path([[326,-118.44],[326.78,-115.44],[328.78,-112.89],[331.44,-110.89],[334.89,-109.67]])

  bahnhofMarken({parking})
  stadtPaint({stroke,blau})
  tankPaint({stroke,dashed,gelb})
  paintOuterRoads({stroke,path,dashed,zebra,yieldLine,arrow,parking,text,warning,weiss,gelb,blau})
}

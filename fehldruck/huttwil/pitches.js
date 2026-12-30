import {basketball} from './basketball.js'
// Sportanlage Dornackerweg. Ecken und Linien aus SWISSIMAGE 2024
// ©swisstopo. Die verschiebbaren Tore stehen hier in Spielposition.
// Pfostenhöhen, Netzmaschen und Höhe des Ballfangs sind angenähert.
const chalk=0xf1edd8, net=0xc7cbb5, steel=0x525d5d, mesh=0x485552

// Nur die Seiten und die Rückwand des Tornetzes versperren den Weg.
function barrier(ground,[x,z],[u,v]) {
  const k=.03/Math.hypot(u-x,v-z), a=(v-z)*k, b=(x-u)*k
  ground.block([x+a,z+b,u+a,v+b,u-a,v-b,x-a,z-b])
}

function goal({kit,ground,height},at,span,h,depth) {
  const [x,z]=at(0,0), top=height(x,z)+h+.05
  const under=(u,v)=>height(...at(u,v))+.035
  const point=(u,v,y)=>{const [a,b]=at(u,v);return [a,y,b]}
  const wire=(a,b,w=.014,c=net)=>kit.wire(...a,...b,w,c,w<.025?'box':'tube')
  const base=(u,v)=>point(u,v,under(u,v))
  const ridge=v=>point(depth*.48,v,top-.1)
  const bottom=v=>base(depth,v)
  const across=Math.round(span*2/.19), rows=Math.round(h/.19)
  for(const v of [-span,span]) {
    ground.post(...at(0,v),.065)
    barrier(ground,at(0,v),at(depth,v))
    wire(point(0,v,under(0,v)-.1),point(0,v,top),.11,chalk)
    wire(point(0,v,top),ridge(v),.052,chalk)
    wire(ridge(v),bottom(v),.045,chalk)
    wire(base(0,v),bottom(v),.06,chalk)
  }
  barrier(ground,at(depth,-span),at(depth,span))
  wire(point(0,-span,top),point(0,span,top),.11,chalk)
  wire(bottom(-span),bottom(span),.06,chalk)
  wire(ridge(-span),ridge(span),.025)
  for(let i=1;i<across;i++) {
    const v=span*(2*i/across-1)
    wire(point(0,v,top),ridge(v))
    wire(ridge(v),bottom(v))
  }
  for(let i=1;i<rows;i++) {
    const t=i/rows, d=depth*(1-.52*t)
    const back=v=>point(d,v,under(depth,v)*(1-t)+(top-.1)*t)
    wire(back(-span),back(span))
    for(const v of [-span,span])wire(point(0,v,under(0,v)*(1-t)+top*t),back(v))
  }
  for(let d=.19;d<depth;d+=.19) {
    const t=Math.min(1,(1-d/depth)/.52)
    const y=v=>t<1?under(depth,v)*(1-t)+(top-.1)*t:top-.1*d/(depth*.48)
    for(const v of [-span,span])wire(base(d,v),point(d,v,y(v)))
    if(t===1)wire(point(d,-span,y(-span)),point(d,span,y(span)))
  }
}

// Nordseite längs der Strasse. Die Einzelfelder folgen dem Gefälle
// zwischen den Stützen, die Bänke haben separate Durchgänge.
function ballStop({kit,ground,height},start,end) {
  const count=Math.ceil((end-start)/4), h=4.2
  const at=x=>[x,78.53+(x-392.3)*46.04/87.8]
  const foot=x=>height(...at(x))
  function point(x,y){const [a,b]=at(x);return [a,y,b]}
  for(let i=0;i<=count;i++) {
    const x=start+(end-start)*i/count, y=foot(x)
    ground.post(...at(x),.065)
    kit.wire(...point(x,y-.09),...point(x,y+h+.04),.091,steel)
    if(!i)continue
    const prev=start+(end-start)*(i-1)/count, py=foot(prev)
    barrier(ground,at(prev),at(x))
    for(let r=0;r<=14;r++) {
      const v=.06+(h-.06)*r/14
      kit.wire(...point(prev,py+v),...point(x,y+v),r===14||!r ? .032 : .011,mesh,'box')
    }
    const cols=Math.round((x-prev)*1.13/.31)
    for(let j=1;j<cols;j++) {
      const a=prev+(x-prev)*j/cols, b=py+(y-py)*j/cols
      kit.wire(...point(a,b+.06),...point(a,b+h),.011,mesh,'box')
    }
  }
}

export function pitches(model,project) {
  const {THREE,root,material,height}=model, points=[]
  function field(x,z,dx,dz,width,full) {
    // Lokales Koordinatensystem ab Mitte der westlichen Torlinie.
    const length=Math.hypot(dx,dz), c=dx/length,s=dz/length, edge=width/2
    const at=(u,v)=>[x+c*u-s*(v+edge),z+s*u+c*(v+edge)]
    const paint=poly=>project(poly.map(([u,v])=>at(u,v)),points,height)
    const half=full ? .061 : .052
    const box=(a,b,d,e)=>paint([[a,b],[d,b],[d,e],[a,e]])
    const across=(u,v,w)=>box(u-half,v,u+half,w)
    const along=(u,v,w)=>box(u,w-half,v,w+half)
    function arc(u,v,r,from,to) {
      const count=Math.ceil((to-from)*Math.sqrt(r)*6)
      const p=(r,t)=>[u+Math.cos(t)*r,v+Math.sin(t)*r]
      for(let i=0;i<count;i++) {
        const a=from+(to-from)*i/count,b=from+(to-from)*(i+1)/count
        paint([p(r-half,a),p(r-half,b),p(r+half,b),p(r+half,a)])
      }
    }
    const spot=(u,v,r)=>paint(Array.from({length:16},(_,i)=>[u+r*Math.cos(i*Math.PI/8),v+r*Math.sin(i*Math.PI/8)]))
    along(0,length,-edge)
    along(0,length,edge)
    across(length/2,-edge,edge)
    if(full) {
      arc(length/2,0,9.15,0,2*Math.PI)
      along(length/2-.98,length/2+.98,0)
      spot(length/2,0,.19)
      // Technische Zonen vor den beiden Unterständen an der Nordseite.
      for(const a of [31.6,50.6]) {
        for(const u of [a,a+7.5])across(u,-edge-2.8,-edge-1.2)
        along(a,a+7.5,-edge-1.2)
      }
    }
    for(const side of [1,-1]) {
      const line=side===1?0:length
      const into=d=>line+side*d
      across(line,-edge-half,edge+half)
      function area(depth,w) {
        across(into(depth),-w,w)
        for(const v of [-w,w])along(line,into(depth),v)
      }
      if(full) {
        area(16.5,20.16)
        area(5.5,9.16)
        const centre=side===1?0:Math.PI, angle=Math.acos(5.5/9.15)
        arc(into(11),0,9.15,centre-angle,centre+angle)
        spot(into(11),0,.15)
        for(const v of [-1,1]) {
          arc(line,v*edge,1,centre+Math.min(0,-v*side)*Math.PI/2,centre+Math.max(0,-v*side)*Math.PI/2)
          along(-side*.18+line,-side*.7+line,v*(edge-10.15))
        }
      } else area(12,14.5)
      if(model.kit&&model.ground)goal(model,(d,v)=>at(into(-d),v),full?3.71:2.55,full?2.44:2,full?1.95:1.56)
    }
  }
  field(392.7,82.9,83.9,44,56.27,true)
  field(267.9,86.6,69.1,-11,52.1,false)
  basketball(model,project,points)
  if(model.kit&&model.ground) {
    for(const [start,end] of [[392.3,422.56],[427.78,439.88],[445.16,480.1]])ballStop(model,start,end)
  }
  const geometry=new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3))
  geometry.computeVertexNormals()
  const lines=new THREE.Mesh(geometry,material(chalk,12))
  lines.name='Spielfeldlinien'
  root.add(lines)
}

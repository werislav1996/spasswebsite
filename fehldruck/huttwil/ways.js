import {kontaktlicht} from './bodenkontakt.js'
import {gleisplan,bettanteil,oberkante} from './gleisplan.js'
import {waldtinte,wiesentinte} from './waldboden.js'
import {fahrspuren,strassendruck} from './strassenbelag.js'
import {schienenLuecke} from './luzernbruecke.js'
import {paintBushof} from './bushof.js'
import {paintBahnNord} from './ribimatteNord.js'
import {paintPerron} from './perronweg.js'
import {contains} from './ground.js'
// Amtliche Vermessung vereinfacht © Amt für Geoinformation des Kantons Bern.
// Die gleichen Umrisse dienen dem Ortsplan und der begehbaren 3D-Welt.
import {loadWater,joinWater,printWater} from './water.js'
import {wiesenbach} from './footbridges.js'
import {embedded,paintPanels,unterPlatte,einlage} from './bahnuebergaenge.js'
import {fusswege,paintPath} from './pfade.js'
import {paintTrails} from './hangwege.js'
import {trackLevel} from './langenthal.js'
import {paintSports} from './sportsground.js'
import {loadLandscape,layers,makeSurfaceIndex} from './landscape.js'
export {sidewalks} from './sidewalks.js'
const palette = {
  garden:'#79a052', field:'#93a55b', crop:'#ab9a5b', grove:'#507445', yard:'#a3937a', patio:'#c2ad92',
  turf:'#54813d',trackred:'#a45946',court:'#b96a52',runout:'#c7b998',grit:'#a89e8b',
  blaubelag:'#63777a',altbelag:'#8a8981',splitt:'#8a8981',parkfeld:'#767672',insel:'#73784a',apron:'#bcb2a0',drive:'#827e73', gravel:'#b8aa8c', slabs:'#c7bba6',
  forest:'#456448', water:'#518f9a', paved:'#928b7d', parking:'#67696a', bus:'#4f555a',
  rail:'#806c5b', path:'#a89974', road:'#414851', walk:'#aaa595',
  island:'#d4c9a8', platform:'#a69b88'
}

export async function loadWays() {
  const [ways,land,hydro]=await Promise.all([survey(),loadLandscape(),loadWater()])
  joinWater(ways,hydro)
  ways.land=land
  ways.layers=layers(ways)
  ways.cover=makeSurfaceIndex(ways.layers)
  ways.trails=fusswege(ways.areas,ways.cover)
  ways.belag=fahrspuren(ways)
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
    const shapes=rings.map(line)
    // Luzernstrasse 76a. Zwischen zwei gestrichelten Linien liegt im
    // Luftbild 2024 und im Strassenbild 2023 ebener Asphalt. Den
    // vermessenen Ring als Fahrbahn behandeln, damit er im Ortsplan,
    // beim Zeichnen und beim Gehen dieselbe Fläche bildet.
    if(type==='island'&&contains(shapes[0],1369.5,-286.8))type='road'
    return {type,rings:shapes}
  })
  return {source:data.source, areas, tracks:data.tracks.map(line), curbs:data.curbs.map(line)}
}

// In einer Kachel überlagern wir die Farbe unmittelbar auf dem Höhenraster.
// So folgt jede Strassenkante auch beim Wechsel der Terrainauflösung exakt
// dem Boden. Der Überstand von zwei Metern vermeidet Nähte beim Filtern.
const size=200, margin=2, span=size+2*margin
// In der Vermessung endet die Fahrbahnfläche oft an einer Einmündung
// mitten auf der Strasse. Ein gemeinsames Kantenpaar bekommt Asphalt
// bis zur Nachbarfläche, ohne eine Rinne quer zur Fahrtrichtung.
export function roadSeams(areas){
  const first=new Map(),cuts=new Map()
  function omit(r,i){
    if(!cuts.has(r))cuts.set(r,new Set())
    cuts.get(r).add(i)
  }
  for(const {type,rings} of areas)if(type==='road')for(const r of rings){
    for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){
      const x=r[j],z=r[j+1],u=r[i],v=r[i+1]
      if(x===u&&z===v)continue
      const key=(x<u||x===u&&z<v?[x,z,u,v]:[u,v,x,z]).join('/')
      const seen=first.get(key)
      if(!seen)first.set(key,{r,i})
      else if(seen.r!==r){omit(seen.r,seen.i);omit(r,i)}
    }
  }
  return cuts
}
function atlas(ways) {
  const cells = new Map(),cuts=roadSeams(ways.layers??ways.areas)
  function add(type, rings, closed, surface, water) {
    let x1=Infinity,z1=Infinity,x2=-Infinity,z2=-Infinity
    const path=new Path2D()
    const border=type==='road'&&rings.some(r=>cuts.has(r))?new Path2D():path
    for (const ring of rings) {
      if(border!==path){
        const seams=cuts.get(ring)
        border.moveTo(ring.at(-2),ring.at(-1))
        for(let i=0;i<ring.length;i+=2){
          if(seams?.has(i))border.moveTo(ring[i],ring[i+1])
          else border.lineTo(ring[i],ring[i+1])
        }
      }
      path.moveTo(ring[0],ring[1])
      for (let i=0;i<ring.length;i+=2) {
        const x=ring[i],z=ring[i+1]
        if (i) path.lineTo(x,z)
        x1=Math.min(x1,x); x2=Math.max(x2,x)
        z1=Math.min(z1,z); z2=Math.max(z2,z)
      }
      if (closed) path.closePath()
    }
    // Mähbahnen orientieren sich an der längsten Parzellenkante.
    let angle=0,length=0
    if(type==='crop'||type==='field'||type==='paved'){
      const r=rings[0]
      let area=0
      for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){
        const x=r[i]-r[j],z=r[i+1]-r[j+1],d=x*x+z*z
        area+=r[i]*r[j+1]-r[j]*r[i+1]
        if(d>length){length=d;angle=Math.atan2(z,x)}
      }
      if(type==='paved'&&!surface&&Math.abs(area)>380)surface='splitt'
    }
    const trail=type==='path'?ways.trails?.get(rings[0]):undefined
    const record={type,path,trail,border,surface,water,angle,variant:Math.abs(Math.round(x1*3.7+z1*13.1))%6}
    for (let x=size*Math.floor((x1-margin)/size);x<=x2+margin;x+=size) {
      for (let z=size*Math.floor((z1-margin)/size);z<=z2+margin;z+=size) {
        const key=x+'/'+z
        if (!cells.has(key)) cells.set(key,[])
        cells.get(key).push(record)
      }
    }
  }
  for (const {type,rings,surface,water} of ways.layers??ways.areas) add(type,rings,true,surface,water)
  // Der Verschnitt erfolgt einmal pro Kachel und ausschliesslich auf
  // den Strassenflächen. Ein Überstand von 10 m hält alle Anschnitte
  // der Fahrspuren bei gleichzeitiger Verkleinerung deckungsgleich.
  for(const spur of ways.belag?.spuren??[]){
    for(let x=size*Math.floor((spur.x-10)/size);x<=spur.x+10;x+=size){
      for(let z=size*Math.floor((spur.z-10)/size);z<=spur.z+10;z+=size){
        const ort=cells.get(x+'/'+z)
        if(ort)(ort.spuren??=[]).push(spur)
      }
    }
  }
  for(const ort of cells.values()){
    if(!ort.spuren)continue
    const region=new Path2D()
    let zuletzt=-1
    for(const [i,record] of ort.entries())if(record.type==='road'){
      region.addPath(record.path)
      zuletzt=i
    }
    if(zuletzt>=0)ort.splice(zuletzt+1,0,{type:'belag',path:region})
  }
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
  for (const {path,trail,border,type,variant,surface,water,angle} of records) {
    if(type==='belag'){
      if(pixels>=512){
        ctx.save()
        ctx.clip(path,'evenodd')
        strassendruck(ctx,records.spuren,pixels)
        ctx.restore()
      }
      continue
    }
    if(trail){paintPath(ctx,path,trail);continue}
    if(water){printWater(ctx,path,water);continue}
    if (type==='track') {
      stroke(path,2.85,'#756453')
      stroke(path,1.58,'#36383b')
      stroke(path,1.25,'#756453')
    } else {
      if(!surface&&(type==='garden'||type==='yard'||type==='road'||type==='parking'||type==='bus')){
        if(border!==path)stroke(path,.31,palette.road)
        stroke(border,type==='road'?.34:.21,type==='road'?'#cfc7b0':'#736f5d')
      }
      ctx.fillStyle=type==='field'?fields[variant]:type==='garden'?lawns[variant]:palette[surface??type]
      ctx.fill(path,'evenodd')
      if(type==='field'||type==='crop'){
        ctx.save()
        ctx.clip(path,'evenodd')
        const s=Math.sin(angle),c=Math.cos(angle)
        const step=type==='crop'?2.9:5.28+variant*.52
        // Gemeinsamer Ursprung über alle Geländekacheln hinweg.
        const centre=(oz+size/2)*c-(ox+size/2)*s
        ctx.rotate(angle)
        const mid=(ox+size/2)*c+(oz+size/2)*s
        for(let i=Math.floor((centre-span)/step);i*step<centre+span;i++){
          ctx.fillStyle='rgba(242,218,134,.065)'
          ctx.fillRect(mid-span,i*step,span*2,step*.48)
          if(type==='crop'){
            ctx.fillStyle='rgba(77,65,35,.17)'
            ctx.fillRect(mid-span,i*step,span*2,.16)
            ctx.fillRect(mid-span,i*step+.65,span*2,.142)
          }
        }
        ctx.restore()
      }
      if(surface==='splitt'||surface==='parkfeld'){
        ctx.save()
        ctx.clip(path,'evenodd')
        stroke(border,.84,'#777369')
        stroke(border,.42,'#999587')
        stroke(border,.118,'#595951')
        ctx.restore()
      }
      if(type==='road'||type==='bus'){
        ctx.save()
        ctx.clip(path,'evenodd')
        stroke(border,.49,'#666967')
        stroke(border,.12,'#393c3b')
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
  paintPerron(ctx,ox-margin,oz-margin,span)
  paintBushof(ctx,ox-margin,oz-margin,span)
  paintBahnNord(ctx,ox-margin,oz-margin,span)
  paintTrails(ctx,ox-margin,oz-margin,span)
  wiesenbach(ctx,ox-margin,oz-margin,span)
  paintPanels(ctx,ox-margin,oz-margin,span)
  paintSports(ctx,ox-margin,oz-margin,span)
  return canvas
}

// Die Druckschraffuren des Weltmaterials bleiben erhalten. Die Grundfarben
// unterscheiden Asphalt, Pflaster, Gras und Wasser auch in niedrigeren Mipmaps.
const land = `
  c=texture2D(wayPrint,(world.xz-wayOrigin)/${span}.).rgb;
  if(c.b>c.r+.269 && c.r<.315) mode=44.;
  // Am gefilterten Ufersaum die Strömungsdaten nicht als blaue
  // Asphaltfarbe ausgeben. Feuchter Kies schliesst an den Bewuchs an.
  else if(c.b>c.r+.087){c=mix(vec3(.376,.398,.321),vec3(.355,.428,.267),smoothstep(.31,.56,c.g));mode=4.;}
  else if(distance(c,vec3(.271,.392,.282))<.015){${waldtinte}}
  else if(c.r>.46&&c.g-c.r>.009&&c.g-c.r<.12&&c.g>c.b+.166){${wiesentinte}}
  else if(distance(c,vec3(.329,.506,.239))<.018) mode=42.;
  else if(c.r>c.g+.224 && c.g>c.b+.041) mode=43.;
  else if(distance(c,vec3(.659,.620,.545))<.019||distance(c,vec3(.78,.725,.596))<.017) mode=41.;
  else if(distance(c,vec3(.78,.733,.651))<.018||distance(c,vec3(.737,.698,.627))<.015) mode=39.;
  else if(distance(c,vec3(.722,.667,.549))<.018) mode=41.;
  else if(distance(c,vec3(.761,.678,.573))<.019) mode=39.;
  else if(distance(c,vec3(.639,.576,.478))<.019) mode=40.;
  else if(distance(c,vec3(.541,.537,.506))<.014||distance(c,vec3(.463,.463,.447))<.014) mode=47.;
  // Naturbeläge und Mischfarben am Wiesensaum haben keine Plattenfugen.
  else if(c.r>c.g+.058 && c.g>c.b+.107 && c.r<.84) mode=49.;
  else if(c.g>c.r+.08 && c.g>c.b && c.r>.38) mode=38.;
  else if(c.g>c.r+.009 && c.g>c.b) mode=23.;
  else if(c.g>c.b+.18 && c.r<c.g+.074) mode=38.;
  // Auf Strassen bleiben Flicken und Gebrauchsspuren im Farbdruck.
  // Die unregelmässige Körnung folgt beim Kachelwechsel der Welt.
  else if(c.b>c.r+.018 && c.r<.437){
    vec2 q=world.xz;
    float sicht=1.-smoothstep(6.,41.,distance(cameraPosition,world));
    c*=.915+.132*belag(q*.36)+.053*belag(q*1.73);
    c+=vec3(.076,.071,.065)*(hash(floor(q*24.))-.5)*sicht;
    mode=4.;
  }
  else if(c.b>c.r+.01 || c.r<.55) mode=4.;
  else mode=5.;
`

function surfaceFactory(THREE,ways,kontakt) {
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
        ...grass.uniforms,...kontakt?.uniforms,
        wayPrint:{value:texture},
        wayOrigin:{value:new THREE.Vector2(ox-margin,oz-margin)}
      },
      vertexShader:grass.vertexShader,
      fragmentShader:'uniform sampler2D wayPrint;\nuniform vec2 wayOrigin;\n'+
        (kontakt?kontaktlicht:'')+
        grass.fragmentShader.replace('// Oberflaechen',land+(kontakt?'if(mode!=44.)c*=bodenlicht(world.xz);':''))
    })
    m.addEventListener('dispose',()=>texture.dispose())
    return m
  }
}

// Detailkörper nur im Nahbereich. Die Gleislinie der Vermessung ist eine
// Mittelachse, die beiden Schienen stehen auf 1.435 m lichter Spurweite.
function segments(ways) {
  const {zweige}=gleisplan(ways)
  const cells=new Map()
  function segment(kind,x,z,dx,dz,spur) {
    const ox=Math.floor(x/100)*100, oz=Math.floor(z/100)*100
    const key=ox+'/'+oz
    if (!cells.has(key)) cells.set(key,{ox,oz,items:[],group:null})
    cells.get(key).items.push({kind,x,z,dx,dz,spur})
  }
  function path(line) {
    const aeste=zweige.get(line)
    function weiche(x){
      if(!aeste)return
      for(const w of aeste)if((x-w.x)*w.dir>=0&&(w.ende-x)*w.dir>0){
        const d=w.abstand(x)
        if(d!==undefined)return {d,ast:w.ast.line===line}
      }
    }
    // An der Doppelweiche geht aus dem ersten Stamm ein zweiter
    // Zweig hervor. Eine einzige Schwelle reicht unter alle drei Gleise.
    function schwelle(x,u){
      if(!aeste)return [0,0]
      let lo=0,hi=0
      const aktiv=w=>(x-w.x)*w.dir>=0&&(w.ende-x)*w.dir>0
      for(const w of aeste){
        if(!aktiv(w))continue
        if(w.ast.line===line)return
        const p=w.stamm.bei(x)
        if(!p)continue
        function erweitern(ast){
          const q=ast.bei(x)
          if(!q)return
          const d=(q.z-p.z)*p.dx*Math.sign(u)
          lo=Math.min(lo,d)
          hi=Math.max(hi,d)
          for(const weiter of zweige.get(ast.line)??[]){
            if(weiter!==w&&aktiv(weiter)&&weiter.ast!==ast&&weiter.stamm.weiter===ast.line)
              erweitern(weiter.ast)
          }
        }
        erweitern(w.ast)
      }
      return [lo,hi]
    }
    let tie=.31
    for (let i=2;i<line.length;i+=2) {
      const x=line[i-2], z=line[i-1]
      const dx=line[i]-x, dz=line[i+1]-z, length=Math.hypot(dx,dz)
      if (length<.001) continue
      const n=Math.ceil(length)
      for (let j=0;j<n;j++){
        const a=x+dx*j/n
        const f=weiche(a+dx*.5/n)
        // Der Zweig beginnt an der Zunge, nicht als doppelte Schiene.
        if(f?.ast&&Math.abs(f.d)<.064)continue
        segment('rail',a,z+dz*j/n,dx/n,dz/n,f)
      }
      const u=dx/length, v=dz/length
      for (;tie<length;tie+=.64) {
        if(unterPlatte(x+u*tie,z+v*tie))continue
        const span=schwelle(x+u*tie,u)
        if(!span)continue
        const w=2.56+span[1]-span[0],t=1.28+span[1]
        segment('tie',x+u*tie-v*t,z+v*tie+u*t,v*w,-u*w)
      }
      tie-=length
    }
  }
  for (const line of ways.tracks) path(line)
  path(schienenLuecke)
  return [...cells.values()]
}

function details(THREE,cell,height,material) {
  const group=new THREE.Group()
  const items={tie:[],rail:[],steg:[],fuss:[],klammer:[]}
  // Oberseite und beide Längsseiten des Profils folgen dem Boden.
  function beam(out,{x,z,dx,dz},offset,w,bottom,top) {
    const scale=1/Math.hypot(dx,dz)
    const u=-dz*scale, v=dx*scale
    const x0=x+u*offset, z0=z+v*offset
    const x1=x0+dx, z1=z0+dz
    const y=(x,z)=>{
      const h=trackLevel(height,x,z)-embedded(x,z)*.132
      const w=bettanteil(x,z)
      return h+(oberkante-.146-h)*w
    }
    const y0=y(x0,z0),y1=y(x1,z1)
    const a=[x0-u*w,y0+top,z0-v*w], b=[x0+u*w,y0+top,z0+v*w]
    const c=[x1+u*w,y1+top,z1+v*w], d=[x1-u*w,y1+top,z1-v*w]
    const low=([x,y,z])=>[x,y+bottom-top,z]
    const e=low(a), f=low(b), g=low(c), h=low(d)
    out.push(...a,...b,...d, ...b,...c,...d, ...b,...f,...c, ...c,...f,...g, ...a,...d,...e, ...d,...h,...e)
    if(out===items.tie||out===items.klammer)out.push(...a,...e,...b,...b,...e,...f,...c,...g,...d,...d,...g,...h)
  }
  for (const s of cell.items) {
    const bahnhof=s.x> -528&&s.x<48&&s.z> -290&&s.z< -235
    if (s.kind==='rail') {
      // Enger abtasten, wo die Schiene nur noch 14 mm über dem Belag
      // liegt. So folgt auch die Querneigung dem Fahrbahnraster.
      const n=embedded(s.x+s.dx*.5,s.z+s.dz*.5)>0?5:1
      for(let j=0;j<n;j++){
        const piece=n===1?s:{x:s.x+s.dx*j/n,z:s.z+s.dz*j/n,dx:s.dx/n,dz:s.dz/n}
        for(const side of [-1,1]){
          if(!bahnhof){beam(items.rail,piece,side*.755,.0375,.012,.146);continue}
          const zunge=s.spur?.ast?Math.min(1,Math.abs(s.spur.d)/.35):1
          beam(items.fuss,piece,side*.755,.075,.058,.078)
          beam(items.steg,piece,side*.755,.015,.078,.122)
          beam(items.rail,piece,side*.755,.0375*zunge,.119,.146)
        }
      }
    } else{
      beam(items.tie,s,0,.117,-.045,.065)
      if(bahnhof&&Math.hypot(s.dx,s.dz)<2.57)for(const d of [-1,1])for(const f of [-1,1]){
        const t=.5+(.755*d+.115*f-.034)/2.56
        beam(items.klammer,{x:s.x+t*s.dx,z:s.z+t*s.dz,dx:s.dx*.068/2.56,dz:s.dz*.068/2.56},0,.053,.063,.096)
      }
    }
  }
  Object.assign(items,einlage(cell,height))
  for (const [key,colour,style] of [['rail',0xa9aca9,6],['tie',0x55473d,19],['fuss',0x654e41,0],['steg',0x83624e,0],['klammer',0x413a35,0],['gummi',0x424746,4],['fuge',0x222221,0]]) {
    if (!items[key]?.length) continue
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(items[key],3))
    g.computeVertexNormals()
    const m=new THREE.Mesh(g,material(colour,style))
    m.name='Vermessung '+key+' '+cell.ox+'/'+cell.oz
    group.add(m)
  }
  return group
}

export function drawWays({THREE,root,material,height,ways,kontakt}) {
  const cells=segments(ways)
  let lastX=Infinity, lastZ=Infinity
  function updateWays(x,z,luft) {
    if (!luft && Math.abs(lastX-x)+Math.abs(lastZ-z)<8) return
    lastX=luft?Infinity:x; lastZ=z
    for (const c of cells) {
      const dx=Math.max(0,c.ox-x,x-c.ox-100)
      const dz=Math.max(0,c.oz-z,z-c.oz-100)
      if (dx*dx+dz*dz < 100*100 && !c.group) {
        const bauen=()=>{
          c.group=details(THREE,c,height,material)
          root.add(c.group)
        }
        if (!luft) bauen()
        else if (luft.stufe || dx*dx+dz*dz < luft.vorlauf**2) luft.merken(Math.hypot(dx,dz)+65,bauen)
      } else if (dx*dx+dz*dz > 125*125 && c.group) {
        root.remove(c.group)
        for (const child of c.group.children) child.geometry.dispose()
        c.group=null
      }
    }
  }
  updateWays.surface=surfaceFactory(THREE,ways,kontakt)
  return updateWays
}

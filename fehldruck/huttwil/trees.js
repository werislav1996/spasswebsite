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

function positions(ways,ground,trees,footEdge) {
  const forms=ways.land?.forms
  if(forms&&forms.central!==trees.length)throw Error('Huttwil · Kronenprofile passen nicht zum Baumbestand')
  const groups=new Map()
  let state=954
  function random(){
    state=(Math.imul(state,1664525)+1013904223)>>>0
    return state/4294967296
  }
  function add(x,z,h,forest,profile,kind) {
    if(westGarden(x,z,1.26)||byGarage(x,z,1)||atAhorn(x,z,1)||atOststeg(x,z,2.65)||atHolzplatz(x,z,1.75)||atWestbruecke(x,z,2.65)||atBaechPark(x,z,1.6))return
    if (ground.occupied(x,z,1)) return
    const ox=Math.floor(x/200)*200, oz=Math.floor(z/200)*200
    const key=ox+'/'+oz
    if (!groups.has(key)) groups.set(key,{ox,oz,items:[],lod:0,mesh:null})
    if(!kind&&!forest){
      if(x> -294&&x< -155&&z> -380&&z< -355&&h>8&&x%3< -1.52)kind='weide'
      if(x> -175&&x<12&&z>115-.2*x-32&&z<165-.2*x&&h<10.5)kind=(x+z)%5<.82?'bluete':'obst'
      if(Math.hypot(x-630.25,z+66.25)<1.1){h=8.3;kind='weide'}
    }
    const tree=treeForm(x,z,h,forest,profile,kind)
    const edge=footEdge(x,z,Math.min(3,tree.r*1.4))
    if(edge)tree.edge=edge
    groups.get(key).items.push(tree)
  }

  const inside=cover(ways.areas,-1000,-1000,2000,2000,1)
  for (const [i,[e,s,H]] of trees.entries()) {
    const x=e/4, z=s/4, h=H/4, k=inside(x,z)
    if (k>110 && h>3 && h<42) add(x,z,h,k>240,forms?.profiles[i])
  }

  // Jede ausgewertete Luftbildkachel hat eigene Kronen. Wälder nur
  // jenseits der tatsächlich abgedeckten Quadrate ergänzen.
  const outside=cover(ways.areas,-3200,-2400,6000,5200,2)
  const scanned=new Set(ways.land?.tiles.map(([i,j])=>i*16+j))
  if(ways.land){
    for(const [i,[e,s,H]] of ways.land.crowns.entries()){
      const x=e/4,z=s/4,h=H/4,k=outside(x,z)
      if(k>110&&h>3&&h<42)add(x,z,h,k>240,forms?.profiles[forms.central+i])
    }
  }
  for (let i=-3194;i<2797;i+=10) {
    for (let j=-2394;j<2797;j+=10) {
      const x=i+6*random()-3, z=j+6*random()-3
      if (scanned.has(Math.floor(x/1000)*16+Math.floor(z/1000))||Math.abs(x)<1000&&Math.abs(z)<1000) continue
      if (outside(x,z)>248) add(x,z,9+16*random(),true)
    }
  }
  // Uferbereich und die kleinen Solitäre, die der Höhenfilter auslässt.
  for(const [x,z,h,k] of [[-248.1,-365.66,4.38,'obst'],[-277.85,-359.32,4.67,'bluete'],
    [-216.9,-350.65,5.18,'weide'],[-223.43,-346.92,4.94,'linde'],[-156.58,-336.53,5.14,'birke'],
    [-179.25,-359.94,5.53,'buche'],[-281.89,-323.71,4.43,'bluete'],[-343.85,-113.55,6.84,'linde'],
    [-337.14,-138.27,4.32,'birke'],[-107.25,135.25,3.89,'obst'],[616.09,-67.2,5.4,'linde'],
    [695.42,-89.49,6.28,'linde'],[698.41,-90.26,8.54,'birke'],[701.21,-86.84,8.92,'birke'],
    [704.33,-90.64,7.1,'linde'],[707.41,-88.45,5.43,'linde']]){
    if(ways.cover(x,z)==='garden'||ways.cover(x,z)==='field')add(x,z,h,false,0,k)
  }
  return [...groups.values()]
}

// Feste Variation pro Standort. Die Entfernung beeinflusst nur die Auflösung.
// Die Profile geben halbe Meter, Breite der oberen Krone und Tonwert vor.
const tones={
 fichte:[0x244b40,0x305943,0x416445,0x49705a],
 tanne:[0x2e5050,0x366052,0x46715d,0x557764],
 buche:[0x39583c,0x46703c,0x648336,0x789442],
 linde:[0x446139,0x587739,0x748d40,0x90a44e],
 birke:[0x546f44,0x6c8b4d,0x80994e,0x9aab54],
 pappel:[0x355947,0x447350,0x618246,0x859650],
 obst:[0x496541,0x537837,0x718943,0x8b9c49],
 weide:[0x507254,0x658659,0x759653,0x94a853],
 bluete:[0xb67476,0xcd8589,0xe4b2b0,0xead3b8]
}
const colour=(c,q)=>Math.min(255,Math.round((c>>16)*q))<<16|
 Math.min(255,Math.round((c>>8&255)*q))<<8|Math.min(255,Math.round((c&255)*q))

export function treeForm(x,z,h,forest,profile,kind){
 let s=Math.imul(Math.round(x*4),73856093)^Math.imul(Math.round(z*4),19349663)
 function rand(){
   s^=s<<13;s^=s>>>17;s^=s<<5
   return (s>>>0)/4294967296
 }
 const tone=profile?profile>>6:Math.floor(rand()*(forest?3:4))
 const shoulder=profile?(profile>>4)&3:Math.floor(rand()*4)
 const roll=rand(),shape=rand(),width=profile?(profile&15)/2:0
 const narrow=shoulder===0||shoulder===1&&width<h*.22
 const conifer=h>6&&(forest?roll<(narrow?.88:tone===0?.69:.24):roll<(narrow?.56:.065))
 if(!kind){
   if(conifer)kind=shape>.65?'tanne':'fichte'
   else if(!forest&&h<8.2)kind=roll<.093?'bluete':roll<.69?'obst':'linde'
   else if(!forest&&h>10.5&&narrow)kind='pappel'
   else kind=shape<.19?'birke':shape<.55?'linde':'buche'
 }
 const fir=kind==='fichte'||kind==='tanne'
 const slim=kind==='pappel'
 const old=kind==='obst'||kind==='bluete'
 const radius=h*(slim?.122:fir?.174:old?.362:kind==='birke'?.213:.273)*(.91+rand()*.23)
 // Geschlossener Wald liefert häufig nur eine Untergrenze der Kronenbreite.
 const estimate=width?radius*.45+.55*Math.max(radius*.63,Math.min(radius*1.42,width)):radius
 const r=Math.min(slim?2.74:fir?4.92:6.45,estimate)
 const tint=colour(tones[kind][tone],.915+rand()*.165)
 const bark=kind==='birke'?0xc8bfaa:fir?0x594639:old?0x614732:0x695441
 return {x,z,h,r,kind,fir,slim,old,tint,bark,phase:rand()*Math.PI*2,aspect:.76+.23*rand(),fork:rand()}
}

// Ein Puffer pro Kachel. Vier normalisierte Bytes je Eckpunkt statt eines
// eigenen Materials und Zeichenaufrufs pro Laubfarbe. Eigene Flächennormalen.
export function treeGeometry(THREE,items,height,lod){
 const xyz=[],col=[]
 function tri(a,b,c,t,m=32){
   xyz.push(...a,...b,...c)
   const r=t>>16,g=t>>8&255,v=t&255
   col.push(r,g,v,m,r,g,v,m,r,g,v,m)
 }
 function limb(a,b,w,v,t,n){
   const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
   const d=Math.hypot(dx,dz)||1,L=Math.hypot(dx,dy,dz)
   const ca=dx||dz?dx/d:1,sa=dz/d
   let p,q
   for(let i=0;i<=n;i++){
     const u=i*Math.PI*2/n,X=Math.cos(u),Z=Math.sin(u)
     const x=X*ca*dy/L-Z*sa,y=-X*Math.hypot(dx,dz)/L,z=X*sa*dy/L+Z*ca
     const A=[a[0]+x*w,a[1]+y*w,a[2]+z*w],B=[b[0]+x*v,b[1]+y*v,b[2]+z*v]
     if(i){tri(p,q,A,t,19);tri(A,q,B,t,19)}
     p=A;q=B
   }
 }
 for(const {x,z,h,r,kind,fir,slim,old,tint,bark,phase,aspect,fork,edge} of items){
   const y=height(x,z),near=lod===3,far=lod===1
   const point=(a,v,d)=>[x+r*d*Math.cos(a),y+h*v,z+r*aspect*d*Math.sin(a)]
   const lean=point(phase,.58,.08),root=[x,y-.51,z]
   const w=Math.max(.076,Math.min(.362,h*(slim?.012:old?.021:.016)))
   // Im 2-m-Raster kann die Basis eines dicken Stamms noch in den
   // Weg reichen. Nur den Fuss zurücksetzen, die Kronenspitze bleibt.
   if(edge&&edge.d<w+.11){
     root[0]+=(w+.11-edge.d)*edge.nx
     root[2]+=(w+.11-edge.d)*edge.nz
     root[1]=height(root[0],root[2])-.51
   }
   const clearance=edge?height(x-edge.nx*edge.d,z-edge.nz*edge.d)+2.5:0
   function prune(p){
     edge.prune(p,Math.max(0,p[1]-clearance)*2)
   }
   if(!far||!fir)limb(root,lean,w,w*.64,bark,near?7:3)
   // Versetzte, geschlossene Kronen mit dunkler Unterseite und hellerer Spitze.
   function tuft(a,offset,lo,hi,width,t,n,cone=false){
     const [X,,Z]=point(a,0,offset)
     const tip=[X+.115*width*r*Math.cos(a),y+h*hi,Z+.105*width*r*Math.sin(a)]
     const foot=[X,y+h*lo,Z],bottom=colour(t,.838),bright=colour(t,1.074)
     if(edge)prune(foot)
     const radius=r*width
     let p,q
     for(let j=0;j<=n;j++){
       const i=j%n,u=a+i*Math.PI*2/n
       const R=radius*(1+.12*Math.cos(2.47*i+a))
       const dx=R*Math.cos(u),dz=R*Math.sin(u)*aspect
       const v=.043*Math.sin(a+i*2.61)
       const A=[X+dx,y+h*(lo+(hi-lo)*((cone?.136:.376)+v)),Z+dz]
       const B=cone?A:[X+dx*.81,y+h*(lo+(hi-lo)*(.753-v)),Z+dz*.81]
       if(edge){
         prune(A)
         if(!cone)prune(B)
       }
       if(j){
         tri(A,foot,p,bottom)
         if(!cone){tri(p,q,A,t);tri(A,q,B,t)}
         tri(q,tip,B,bright)
       }
       p=A;q=B
     }
   }
   if(fir){
     const count=far?2:near?(kind==='tanne'?4:6):3
     const low=kind==='tanne'?.22:.108
     for(let i=0;i<count;i++){
       const f=i/count
       tuft(phase+2.4*i,.064*f,low+(.92-low)*f,
          Math.min(1,low+(.92-low)*f+(.942-low)*1.65/count+.058),
          (1-.815*f)*(i===0?.942:1),colour(tint,.86+.28*f),far?4:near?8:5,true)
     }
     continue
   }
   const weep=kind==='weide',birch=kind==='birke'
   const base=slim?.195:old?.315:weep?.235:.31+.08*fork
   tuft(phase,.082,base,1,far?.966:slim?.86:.753,tint,far?4:near?8:5)
   if(far)continue
   const count=near?(weep?8:slim?4:5+Math.round(fork*2)):3
   for(let i=0;i<count;i++){
     const a=phase+2.39996*i,ratio=(fork+i*.382)%1
     const d=(slim?.31:.555)+ratio*.094
     const lo=weep?.079+ratio*.211:base-.058+ratio*(slim?.352:.19)
     const hi=Math.min(.976,(weep?.721:.76)+ratio*.237)
     if(near)limb(point(phase,old?.228:.294+.067*ratio,.037),point(a,(lo+hi)*.5,d),w*.55,w*.17,bark,4)
     const tone=colour(tint,.82+ratio*.33)
     tuft(a,d,lo,hi,(weep?.41:.435)+.087*(1-ratio),tone,near?6:4)
     if(near&&(birch||weep||old)){
       const c=old&&kind!=='bluete'&&ratio>.83?0xd8d2a6:colour(tone,1.097)
       tuft(a-.185,d+.157,weep?.056+ratio*.084:lo+.055,hi-.055,.258,c,5)
     }
   }
 }
 const g=new THREE.BufferGeometry()
 g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3))
 g.setAttribute('laub',new THREE.BufferAttribute(new Uint8Array(col),4,true))
 g.computeVertexNormals()
 return g
}

export function drawTrees({THREE,root,material,height,ways,ground,trees,footEdge}){
 const groups=positions(ways,ground,trees,footEdge),ink=material(0xffffff,48)
 let lastX=Infinity,lastZ=Infinity
 return function updateTrees(x,z){
   if(Math.abs(x-lastX)+Math.abs(z-lastZ)<12)return
   lastX=x;lastZ=z
   for(const g of groups){
     const d=Math.hypot(Math.max(0,g.ox-x,x-g.ox-200),Math.max(0,g.oz-z,z-g.oz-200))
     const lod=d>(g.lod?1060:1000)?0:d<(g.lod===3?112:86)?3:d>=(g.lod>=2?271:245)?1:2
     if(g.lod===lod)continue
     if(g.mesh){
       root.remove(g.mesh)
       g.mesh.geometry.dispose()
       g.mesh=null
     }
     if(lod){
       g.mesh=new THREE.Mesh(treeGeometry(THREE,g.items,height,lod),ink)
       g.mesh.name='Bäume '+g.ox+'/'+g.oz
       g.mesh.layers.enable(2)
       root.add(g.mesh)
     }
     g.lod=lod
   }
 }
}

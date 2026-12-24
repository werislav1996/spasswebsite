// Ein dynamischer Puffer für die flache Fächerfläche und die aufsteigenden
// Zungen. Weltpunkte bleiben in der Richtung ihres Ausstosses. Die Handkamera
// liefert nur den Ansatz auf der ersten Armlänge.
import {add,angle,clamp,clear,len,vec} from './space.js'
import {flameSpeed,flameTrail,flameVector} from './wirkung.js'
import {worldBlend} from './fokus.js'
const T=globalThis.THREE
const vertexShader=`
 attribute vec4 fire;
 varying vec4 shape;
 void main(){
   shape=fire;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`
const fragmentShader=`
 varying vec4 shape;
 void main(){
   float x=shape.x, turn=shape.y, age=shape.z, layer=shape.w;
   float sheet=step(layer,0.);
   float gust=sin(turn+4.*x)+.45*sin(2.4*turn-8.*x)+.27*sin(4.1*turn+11.*x);
   float u=abs(x+.095*gust);
   float rim=1.-smoothstep(.56,1.,u+.07*gust);
   float fleck=.52+.21*gust+.14*sin(5.*turn+15.*x);
   float heart=(1.-smoothstep(.03,.56,u))*(1.-.59*age);
   float strength=mix(layer,.53,sheet);
   float heat=clamp(.92*heart+.64*fleck+.14-.49*age-.16*sheet,0.,1.);
   vec3 tint=mix(vec3(.98,.15,.015),vec3(1.,.56,.035),smoothstep(.11,.58,heat));
   tint=mix(tint,vec3(1.,.95,.54),smoothstep(.56,.96,heat));
   tint=mix(tint,vec3(1.,1.,.91),smoothstep(.83,1.,heat)*heart);
   float alpha=rim*strength*(.19+.51*fleck+.5*heart)*(1.-smoothstep(.74,1.,age));
   gl_FragColor=vec4(tint,clamp(alpha,0.,.88));
 }`

export function flammenspur(root){
 // Pro Reihe höchstens elf Stützpunkte plus je zwei Ränder. Die zwei
 // zusätzlichen Reihen pro Front reservieren Platz für auslaufende Enden.
 const n=7*14*11
 const geometry=new T.BufferGeometry()
 const positions=new T.BufferAttribute(new Float32Array(n*3*3),3).setUsage(T.DynamicDrawUsage)
 const fire=new T.BufferAttribute(new Float32Array(n*3*4),4).setUsage(T.DynamicDrawUsage)
 const index=new T.BufferAttribute(new Uint16Array(n*12),1).setUsage(T.DynamicDrawUsage)
 geometry.setAttribute('position',positions);geometry.setAttribute('fire',fire)
 geometry.setIndex(index);geometry.setDrawRange(0,0)
 const material=new T.ShaderMaterial({vertexShader,fragmentShader,transparent:true,side:T.DoubleSide,depthWrite:false})
 material.forceSinglePass=true
 const jet=new T.Mesh(geometry,material)
 jet.name='Flammenwerfer · Kern und Flammenzungen';jet.frustumCulled=false
 jet.visible=false;jet.renderOrder=2;root.add(jet)
 let count,used
 function vertex(p,side,phase,age,level){
  positions.setXYZ(count,p.x,p.y,p.z)
  fire.setXYZW(count,side,phase,age,level)
  return count++
 }
 function quad(a,b,c,d){
  const ix=index.array
  ix[used++]=a;ix[used++]=b;ix[used++]=c
  ix[used++]=b;ix[used++]=d;ix[used++]=c
 }
 jet.update=(s,options,outlet,frac)=>{
  jet.visible=false
  if(!s.fireWaves?.length)return
  count=used=0
  const t=s.t+(clamp(worldBlend(s,frac))-1)/120
  let prev=null
  function draw(q,row,d,attached){
   const n=q.stops.length,mid=(n-1)/2,age=clamp(d/q.range)
   const up=vec(row.yaw,row.pitch+Math.PI/2)
   const phase=d*3.26-53*t,reach=attached?clamp(1-d/1.65)**2:0
   const points=[]
   const join=prev&&prev.row.alt===row.alt&&Math.abs(prev.row.born-row.born)<.009&&
    Math.abs(angle(prev.row.yaw-row.yaw))<.15&&Math.abs(prev.row.pitch-row.pitch)<.15
   for(let j=0;j<n;j++){
    const v=flameVector(row,j),stop=row.stops[j]
    if(d>stop+.175)continue
    const r=Math.min(stop,d),side=(j-mid)/mid
    const p=add(row.origin,v,r)
    if(reach){
     p.x+=(outlet.x-row.origin.x)*reach
     p.y+=(outlet.y-row.origin.y)*reach
     p.z+=(outlet.z-row.origin.z)*reach
    }
    const drift=q.alt?Math.sin(3.73*j+1.4)+.49*Math.sin(8.12*j):0
    const wave=phase+side*3.4+drift
    const w=(.034+.047*r)*(1-.59*age**3)
    const h=w*(.34*Math.sin(wave)+.17*Math.sin(wave*1.69)+.63*age)
    p.y+=h*clamp(r/.35)
    const before=join&&prev.points[j],left=points[j-1]
    const linked=before&&len(before.p,p)<.9&&clear(s,before.p,p,.002)
    const entry=points[j]={p,linked,at:vertex(p,side,phase,age,0)}
    // Vor und hinter einer Kante enden die Streifen unabhängig voneinander.
    entry.across=left&&clear(s,left.p,p,.002)
    if(linked&&left?.linked&&entry.across&&before.across)
     quad(prev.points[j-1].at,before.at,left.at,entry.at)
    if(j!==mid&&(!q.alt&&Math.abs(j-mid)!==2||options.low&&j%2))continue
    const size=w*(j===mid?1.6:1.02+.19*drift)*(.93+.27*Math.sin(wave*1.63+side))
    const hot=j===mid?1:q.alt?.49+.12*drift:.42
    const a=add(p,up,-.79*size),b=add(p,up,size)
    // Etwas Drall gibt den aufrechten Zungen auch von hinten eine Breite.
    const twist=(.67*Math.sin(wave*.49)+.25*side)*size
    a.x-=twist*Math.cos(row.yaw);a.z-=twist*Math.sin(row.yaw)
    b.x+=twist*Math.cos(row.yaw);b.z+=twist*Math.sin(row.yaw)
    entry.lo=vertex(a,-1,wave,age,hot)
    entry.hi=vertex(b,1,wave,age,hot)
    if(linked&&before.lo!=null)quad(before.lo,before.hi,entry.lo,entry.hi)
   }
   prev={row,points}
  }
  for(const q of s.fireWaves){
   const rows=flameTrail(q)||[q],last=rows.at(-1)
   const attached=outlet&&(q.version===3?s.t-q.born<.12&&s.w.slots[s.w.slot]?.under?.active&&s.w.slots[s.w.slot].support==='flamme':s.w.ignite<=q.born)
   for(const row of rows)draw(q,row,Math.max(0,(t-row.born)*flameSpeed),attached)
   const tail=(t-last.born)*flameSpeed
   if(rows.length===1&&!attached&&tail>0){
    draw(q,last,Math.max(0,tail-.35),false)
    draw(q,last,Math.max(0,tail-.7),false)
   }
  }
  if(!used)return
  geometry.setDrawRange(0,used)
  positions.needsUpdate=fire.needsUpdate=index.needsUpdate=true
  jet.visible=true
 }
 return jet
}

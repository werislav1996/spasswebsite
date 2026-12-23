// Jedes Massiv hat eigene Grate und Geröllrinnen. Die äussere Silhouette
// und die verschneiten Flanken verwenden dieselben Dreiecke.
import {standort} from './swiss-varianten.js'
const gebirge=new WeakMap()
export function felsen(k,x,y,z,w,h,d,schnee=false){
 if(!gebirge.has(k))gebirge.set(k,{pos:[],farbe:[]})
 const {pos,farbe}=gebirge.get(k)
 let saat=standort(x,z,y)
 const S=17,rand=()=>((saat=Math.imul(saat,1664525)+1013904223>>>0)/4294967296),dx=(rand()-.5)*.23,dz=(rand()-.5)*.23,zipfel=1+rand()*.26
 const grat=Array.from({length:S},(_,i)=>[2*Math.PI*(i+rand()*.5)/S,.82+rand()*.19,rand()-.5])
 const ring=[[0,1],[.32,.95],[.62,.72],[.82,.48],[.94,.27],[1,0]].map(([t,r],j)=>grat.map(([a,f,u])=>{
  const R=r*f*(.97+rand()*.077)
  return [x+w*(t*dx+Math.cos(a)*R*.5),y+h*zipfel*(j===0?-.16:r?t+u*.167:1),z+d*(dz*t+Math.sin(a)*R*.5)]
 }))
 function dreieck(a,b,c,j){
  const v=a.map((p,i)=>b[i]-p),p=a.map((q,i)=>c[i]-q),ax=v[1]*p[2]-v[2]*p[1],ay=v[2]*p[0]-v[0]*p[2],az=v[0]*p[1]-v[1]*p[0]
  const l=Math.hypot(ax,ay,az)||1,steile=Math.abs(ay/l),sonne=(ax*.36+ay*.61+az*.44)/l
  const eis=schnee&&(j===4||j>=2&&steile+.15*rand()+.126*(j-2)>.61)
  const grund=eis?[.88,.921,.963]:j<=1&&!schnee?[.287,.384,.339]:[.407,.422,.446]
  const hell=.834+rand()*.127+sonne*.181
  pos.push(...a,...b,...c)
  for(let n=0;n<3;n++)farbe.push(grund[0]*hell,grund[1]*hell,grund[2]*hell)
 }
 for(let j=0;j<ring.length-1;j++)for(let i=0;i<S;i++){
  const a=ring[j][i],b=ring[j][(i+1)%S],c=ring[j+1][(i+1)%S],e=ring[j+1][i]
  dreieck(a,e,b,j)
  if(j!==4)dreieck(b,e,c,j)
 }
}
export function geologie(root,k,c){
 const data=gebirge.get(k)
 if(!data)return
 const T=globalThis.THREE,g=new T.BufferGeometry(),f=c.fog
 g.setAttribute('position',new T.Float32BufferAttribute(data.pos,3))
 g.setAttribute('farbe',new T.Float32BufferAttribute(data.farbe,3))
 const mat=new T.ShaderMaterial({
  side:T.DoubleSide,
  uniforms:{nebel:{value:new T.Vector3((f>>16)/255,(f>>8&255)/255,(f&255)/255)},weite:{value:c.weite}},
  vertexShader:'attribute vec3 farbe;varying vec3 col;varying vec3 p;void main(){col=farbe;p=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 col;varying vec3 p;uniform vec3 nebel;uniform float weite;void main(){float grau=fract(sin(dot(floor(p*1.9),vec3(85.9,176.54,39.11)))*3724.37);float f=smoothstep(weite*.081,weite,distance(p,cameraPosition));gl_FragColor=vec4(mix(col*(.977+.05*grau),nebel,f),1.);}'
 })
 root.add(new T.Mesh(g,mat));gebirge.delete(k)
}

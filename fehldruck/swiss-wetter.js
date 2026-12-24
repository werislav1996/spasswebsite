import {roehren} from './swiss-roehren.js'

// Horizont und Flächen benutzen denselben Einfallswinkel. Der vierte Wert
// beschreibt den sichtbaren Sonnenanteil, nicht die Helligkeit des Bodens.
const himmel=[
 [-.36,.47,-.81,.09],[.71,.31,-.51,.08],[-.32,.28,.9,.06],[.55,.43,.72,.08],
 [.83,.045,-.47,.24],[.91,.1,.34,.63],[.84,.24,-.51,.82],[.56,.48,-.42,.08],
 [-.57,.62,.34,.76],[-.73,.39,-.48,.045],[.78,.083,.6,.31],[.67,.53,-.41,.89],[.67,.32,.69,.64]
]
export function einfall(n){
 const [x,y,z,licht]=himmel[n-1],l=Math.hypot(x,y,z)
 return {richtung:[x/l,y/l,z/l],licht}
}

// Nur tatsächlich gedeckte Flächen sperren Niederschlag. Bei geneigten
// Tunneldecken folgt die Oberkante entlang der Längsachse dem Gefälle.
export function dachfelder(m){
 const felder=[]
 const dach=(x,y,z,w,d,a=0,steigung=0)=>{
  const c=Math.cos(a),s=Math.sin(a)
  if(![x,y,z,w,d,a,steigung].every(Number.isFinite)||w<=0||d<=0)return
  felder.push({x,z,oben:y,halb:w/2+.08,tief:d/2+.08,c,s,steigung})
 }
 for(const r of m.rooms)if(r.inside)dach(r.x,r.y+r.h,r.z,r.w,r.d)
 for(const r of m.schutz||[])dach(r.x,r.y+r.h/2,r.z,r.w,r.d)
 for(const b of roehren(m))if(b.kind==='Tunneldecke'){
  const [x,y,z,w,h,d]=b.form
  dach(x,y+h/2,z,w,d*Math.cos(b.neigung),b.winkel,-Math.tan(b.neigung))
 }
 return felder
}
export function ueberdacht(felder,x,y,z){
 return felder.some(f=>{
  const dx=x-f.x,dz=z-f.z,l=dx*f.s+dz*f.c
  return Math.abs(dx*f.c-dz*f.s)<=f.halb&&Math.abs(l)<=f.tief&&y<=f.oben+l*f.steigung
 })
}
export function wetterFelder(m){
 const felder=dachfelder(m)
 const lage=[],form=[]
 for(const f of felder){
  lage.push(f.x,f.z,f.oben,f.steigung)
  form.push(f.c,f.s,f.halb,f.tief)
 }
 return {anzahl:felder.length,lage:new Float32Array(lage),form:new Float32Array(form)}
}

export const niederschlag=`
uniform float u, kabine;
uniform vec3 wind, strich;
uniform vec4 lage[ANZAHL], form[ANZAHL];
varying float a;
void main(){
 vec3 delta=vec3(38.,24.,38.);
 vec3 p=position+wind*u;
 vec3 h=p-mod(float(gl_VertexID),2.)*strich;
 vec3 versatz=floor((h-cameraPosition)/delta+.5)*delta;
 h-=versatz;p-=versatz;
 float r=length(cameraPosition-h);
 a=.49*smoothstep(.8+kabine,4.+kabine,r)*(1.-smoothstep(13.,18.,r));
 // Beide Enden eines Tropfens erhalten dieselbe Entscheidung.
 for(int i=0;i<ANZAHL;i++){
  vec2 v=h.xz-lage[i].xy;
  float l=dot(v,form[i].yx);
  if(abs(l)<=form[i].w && abs(v.x*form[i].x-v.y*form[i].y)<=form[i].z &&
     h.y+strich.y<=lage[i].z+l*lage[i].w){a=0.;break;}
 }
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`

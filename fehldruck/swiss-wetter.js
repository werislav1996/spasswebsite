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

// Periode, Versatz, Mindest- und Höchstniederschlag, Windrichtung,
// mittlere Windgeschwindigkeit und Talnebel. Indizes sind Karten-IDs.
const lagen=[
 [104,.43,.12,.91,.72,1.45,.25], // Zürich
 [124,.21,0,.72,1.91,2.45,.21],  // Kloten
 [119,.38,.11,.87,.37,1.86,.46], // Mittelland
 [94,.51,.22,1,2.15,1.18,.37],   // Meggen
 [134,.13,0,.56,2.85,1.51,.43],  // Reuss
 [155,.28,0,.47,.08,2.31,.28],   // Vierwaldstättersee
 [97,.22,0,.71,1.62,2.98,.35],   // Schöllenen
 [112,.37,.06,.68,2.41,1.87,.49],// Réduit
 [91,.45,.23,1,.19,2.27,.53],    // Oberalp
 [115,.32,0,.89,-.62,2.13,.2],   // Schattenried
 [111,.24,0,.62,-.94,2.36,.29],  // Thun
 [153,.07,0,.38,2.91,1.72,.2],   // Bern
 [98,.31,0,.82,1.24,2.62,.36]    // Adlerauge
]
const tau=Math.PI*2
export function wetterlage(n,t){
 const [dauer,beginn,min,max,richtung,v,dunst]=lagen[n-1]
 const zeit=t/dauer+beginn,phase=zeit%1,a=phase*tau
 const front=.5-.5*Math.cos(a)
 const wolken=.09+.79*front+.075*Math.sin(2*a+.42*n)
 const nass=Math.max(0,(front-.32)/.68)
 const menge=min+(max-min)*nass*nass*(3-2*nass)
 const nebel=dunst*(.6+.36*Math.sin(a-.7))+.5*menge
 // Analytisch integrierter Windweg. Damit springt bei einer Böe oder
 // einem geladenen Spielstand kein Tropfen um einen ganzen Block weiter.
 const w=tau/dauer,f=.81+n*.029,b=.53+n*.011
 const c=Math.cos(richtung),s=Math.sin(richtung)
 const druck=1-.51*Math.cos(a)+.23*Math.sin(f*t),quer=.38*Math.sin(b*t)
 const weg=t-.51*Math.sin(a)/w-.23*Math.cos(f*t)/f,seit=-.38*Math.cos(b*t)/b
 const sturm=[1,3,4,10].includes(n),alter=(phase-.53)*dauer
 const schnee=n===8||n===9||n===13
 return {dauer,phase,wolken,nebel,menge,schnee,
  wind:v*druck,vx:v*(c*druck-s*quer),vz:v*(s*druck+c*quer),
  x:v*(c*weg-s*seit),z:v*(s*weg+c*seit),
  aufhellung:sturm&&alter>=0&&alter<1.8?Math.sin(Math.PI*alter/1.8)**2:0,
  donner:sturm&&alter>=2.7&&alter<3.15?Math.floor(zeit):null}
}

export const niederschlag=`
uniform float u, kabine, dichte;
uniform vec3 drift, strich;
uniform vec4 lage[ANZAHL], form[ANZAHL];
varying float a;
void main(){
 vec3 delta=vec3(38.,24.,38.);
 vec3 h=position+drift;
 #ifdef SCHNEE
  h.x+=.39*sin(u*1.42+position.z);
  h.z+=.3*cos(u*1.78+position.x);
 #endif
 h-=floor((h-cameraPosition)/delta+.5)*delta;
 vec3 p=h+mod(float(gl_VertexID),2.)*strich;
 float r=length(cameraPosition-h);
 a=dichte*smoothstep(.8+kabine,4.+kabine,r)*(1.-smoothstep(13.,18.,r));
 // Beide Enden eines Tropfens erhalten dieselbe Entscheidung.
 for(int i=0;i<ANZAHL;i++){
  vec2 v=h.xz-lage[i].xy;
  float l=dot(v,form[i].yx);
  if(abs(l)<=form[i].w && abs(v.x*form[i].x-v.y*form[i].y)<=form[i].z &&
     h.y+strich.y<=lage[i].z+l*lage[i].w){a=0.;break;}
 }
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`

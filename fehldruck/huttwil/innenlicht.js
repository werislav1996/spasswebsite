import {raster} from '../druckbogen.js'

// Die fünf Standorte liegen mehrere hundert Meter auseinander. Nur der
// nahe Eingang wird aus Wand, Schaufenster, Sockel und Geländemodell
// gemeinsam ausgespart. Alle übrigen Fassaden behalten ihr Fernmodell.
export function portal(T){
 const feld=()=>({value:new T.Vector4(0,0,0,0)})
 return {bezug:feld(),tuer:feld(),halle:feld(),anbau:feld()}
}

const lage=`
uniform vec4 bezug,tuer,halle,anbau;
vec2 lokal(vec3 p){
 vec2 v=p.xz-bezug.xy;
 return vec2(dot(v,bezug.zw),dot(v,vec2(bezug.w,-bezug.z)));
}
`
export const durchgang=lage+`
bool raumteil(vec2 p,vec4 r){
 return p.x>r.x&&p.x<r.y&&p.y>max(r.z,.075)&&p.y<r.w;
}
bool ausgespart(vec3 p){
 float y=p.y-tuer.x;
 if(tuer.y==0.||y<-.05||y>tuer.w)return false;
 vec2 q=lokal(p);
 if(abs(q.x)<tuer.y&&q.y>-.74&&q.y<.42&&y<tuer.z)return true;
 return raumteil(q,halle)||raumteil(q,anbau);
}
`

// Eine kleine Abstandskarte pro Raum hält die Schatten unter Gestellen,
// Sitzmöbeln und Maschinen fest, auch wenn das Haus die Sonne abdeckt.
export function bodenschatten(T,r){
 const n=384,dichte=n/64,data=new Uint8Array(n*n).fill(255)
 const rand=(v,a)=>Math.max(0,Math.min(n,Math.round((v+a)*dichte)))
 for(const {x,d,w,t,c,s} of r.moebel){
   const u=Math.abs(c)*w+Math.abs(s)*t+.78,v=Math.abs(c)*t+Math.abs(s)*w+.78
   for(let z=rand(d-v,4);z<rand(d+v,4);z++)for(let i=rand(x-u,46);i<rand(x+u,46);i++){
     const a=(i+.5)/dichte-46-x,b=(z+.5)/dichte-4-d
     const dx=Math.max(0,Math.abs(c*a+s*b)-w),dz=Math.max(0,Math.abs(c*b-s*a)-t)
     const f=Math.sqrt(dx*dx+dz*dz),k=z*n+i
     data[k]=Math.min(data[k],Math.round(255-116*Math.max(0,1-f/.77)**2))
   }
 }
 const tex=new T.DataTexture(data,n,n,T.RedFormat)
 tex.minFilter=tex.magFilter=T.LinearFilter
 tex.needsUpdate=true
 return tex
}

// Das gedruckte Korn und die Schraffur bleiben im Raum erhalten. Der
// Lichteinfall nimmt von der Schwelle bis unter die Deckenfelder ab.
export const innenfarbe=`
varying vec3 world,norm;
varying vec4 dye,printUV;
varying vec2 rim;
uniform sampler2D sheet,schatten;
${raster}
${lage}
void main(){
 float mode=floor(dye.a+.5);
 vec3 c=dye.rgb;
 if(mode==1.){
   vec4 marke=texture2D(sheet,printUV.xy);
   if(marke.a<.43)discard;
   gl_FragColor=vec4(marke.rgb,1.);
   return;
 }
 vec3 n=normalize(norm);
 vec2 p=lokal(world);
 float y=world.y-tuer.x;
 float alpha=1.;
 float d=length(cameraPosition-world);
 float fade=1.-smoothstep(9.,37.,d);
 vec2 uv=abs(n.y)>.72?p:vec2(dot(p,vec2(-bezug.w*n.x+bezug.z*n.z,bezug.z*n.x+bezug.w*n.z)),y);
 float k=dot(n,vec3(-.38,.76,.48));
 float licht=k<-.55?.72:k<-.08?.785:k<.28?.87:k<.64?.96:1.;
 if(mode==8.){
   if(!gl_FrontFacing)discard;
   float band=rule((uv.x-.33*y)*.8,.048);
   alpha=.15+.12*band+.23*pow(1.-abs(dot(normalize(world-cameraPosition),n)),2.);
   c+=.24*band;
 }else if(mode==60.||mode==61.){
   vec2 q=p/(mode==60.?.59:3.86);
   c*=.97+.045*hash(floor(q));
   c*=1.-(mode==60.?.18:.14)*max(rule(q.x,.004),rule(q.y,.002));
   c+=.036*(belag(p*1.4)-.5);
 }else if(mode==19.){
   c*=.94+.13*belag(uv*vec2(1.5,49.))+.08*rule(uv.y*46.,.015);
 }else if(mode==6.){
   c*=1.-.19*rule(uv.y*5.,.025);
 }
 if(mode==12.)licht=1.;
 else{
   vec2 e=min(rim,1.-rim)/max(vec2(.000001),fwidth(rim));
   c*=.53+.47*smoothstep(.0,1.11,min(e.x,e.y));
   if(y<.78&&p.y>.0){
     float a=texture2D(schatten,(p+vec2(46.,4.))/64.).r;
     licht*=mix(a,1.,smoothstep(0.,.78,y));
   }
   if(mode==60.||mode==61.){
     float bord=min(min(p.x-halle.x,halle.y-p.x),halle.w-p.y);
     if(bord>0.)licht*=.73+.27*smoothstep(.0,.55,bord);
   }
   float entree=1.-smoothstep(.0,5.,length(p*vec2(1.35,1.)));
   licht+=.104*entree+.036*cos(p.x*1.6)*cos(p.y*1.22);
   float hatch=clamp((1.08-licht)*1.86,0.,1.)*fade;
   c*=1.-.42*hatch*rule((uv.x+uv.y)*12.5,.089)-.27*hatch*hatch*rule((uv.x-uv.y)*15.3,.045);
   c+=.038*(hash(floor(uv*114.))-.48)*fade;
 }
 gl_FragColor=vec4(c*licht,alpha);
}
`
